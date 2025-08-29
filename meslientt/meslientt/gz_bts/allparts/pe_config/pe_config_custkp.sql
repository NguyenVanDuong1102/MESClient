CREATE OR REPLACE PROCEDURE MES1.PE_CONFIG_CUSTKP (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     CLOB,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Created by Tuan Tran 2024/09/22------------------------
    T_IN_DATA        JSON;
    T_COUNT          NUMBER;
    T_ROWID          VARCHAR2 (50 BYTE);
    T_IP_CLIENT      VARCHAR2 (50 BYTE);
    T_CUST_KP_NO     VARCHAR2 (20);
    T_CUST_KP_CODE   VARCHAR2 (20);
    T_CUST_KP_DESC   VARCHAR2 (80);
    T_KEYPART_FLAG   VARCHAR2 (20);
    T_EMP_NO         VARCHAR2 (20);
    T_ACTION_DESC    MES4.R_MES_LOG.ACTION_DESC%TYPE;
    T_EXIT           EXCEPTION;
BEGIN
    RES := 'NG';
    T_IN_DATA := JSON (IN_DATA);

    OPEN RES_TABLE FOR SELECT 'NO TABLE RETURN' MESSAGE FROM DUAL;

    IF IN_EVENT = 'GET_DATA'
    THEN
        OPEN RES_TABLE FOR   SELECT CUST_KP_NO,
                                    CUST_KP_CODE,
                                    CUST_KP_DESC,
                                    EDIT_TIME,
                                    EDIT_EMP,
                                    KEYPART_FLAG,
                                    ROWIDTOCHAR (ROWID)     ACTION
                               FROM MES1.C_CUST_KP_CODE@BTSSFC
                           ORDER BY CUST_KP_CODE;
    ELSIF IN_EVENT = 'ADD_CONFIG'
    THEN
        T_CUST_KP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'CUST_KP_NO');
        T_CUST_KP_CODE := JSON_EXT.GET_STRING (T_IN_DATA, 'CUST_KP_CODE');
        T_CUST_KP_DESC := JSON_EXT.GET_STRING (T_IN_DATA, 'CUST_KP_DESC');
        T_KEYPART_FLAG := JSON_EXT.GET_STRING (T_IN_DATA, 'KEYPART_FLAG');
        T_EMP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'EMP_NO');

        IF T_KEYPART_FLAG NOT IN ('0', '1', '3')
        THEN
            RES := 'KEYPART_FLAG IS NOT CORRECT. PLEASE CHECK!';
            RAISE T_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES1.C_CUST_KP_CODE@BTSSFC
         WHERE CUST_KP_CODE = T_CUST_KP_CODE OR CUST_KP_NO = T_CUST_KP_NO;

        IF T_COUNT > 0
        THEN
            RES := 'DATA ALREADY EXISTS, PLEASE CHECK!';
            RAISE T_EXIT;
        END IF;

        INSERT INTO MES1.C_CUST_KP_CODE@BTSSFC (CUST_KP_NO,
                                                CUST_KP_CODE,
                                                CUST_KP_DESC,
                                                EDIT_EMP,
                                                KEYPART_FLAG)
             VALUES (T_CUST_KP_NO,
                     T_CUST_KP_CODE,
                     T_CUST_KP_DESC,
                     T_EMP_NO,
                     T_KEYPART_FLAG);
    ELSIF IN_EVENT = 'GET_DATA_BY_ROWID'
    THEN
        T_ROWID := JSON_EXT.GET_STRING (T_IN_DATA, 'ROW_ID');

        OPEN RES_TABLE FOR SELECT CUST_KP_NO,
                                  CUST_KP_CODE,
                                  CUST_KP_DESC,
                                  KEYPART_FLAG
                             FROM MES1.C_CUST_KP_CODE@BTSSFC
                            WHERE ROWID = T_ROWID;
    ELSIF IN_EVENT = 'EDIT_CONFIG'
    THEN
        T_CUST_KP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'CUST_KP_NO');
        T_CUST_KP_CODE := JSON_EXT.GET_STRING (T_IN_DATA, 'CUST_KP_CODE');
        T_CUST_KP_DESC := JSON_EXT.GET_STRING (T_IN_DATA, 'CUST_KP_DESC');
        T_KEYPART_FLAG := JSON_EXT.GET_STRING (T_IN_DATA, 'KEYPART_FLAG');
        T_EMP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'EMP_NO');
        T_IP_CLIENT := JSON_EXT.GET_STRING (T_IN_DATA, 'IP_CLIENT');
        T_ROWID := JSON_EXT.GET_STRING (T_IN_DATA, 'ROW_ID');

        IF T_KEYPART_FLAG NOT IN ('0', '1', '3')
        THEN
            RES := 'KEYPART_FLAG IS NOT CORRECT. PLEASE CHECK!';
            RAISE T_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES1.C_CUST_KP_CODE@BTSSFC
         WHERE CUST_KP_CODE = T_CUST_KP_CODE OR CUST_KP_NO = T_CUST_KP_NO;

        IF T_COUNT > 0
        THEN
            RES := 'DATA ALREADY EXISTS, PLEASE CHECK!';
            RAISE T_EXIT;
        END IF;

        SELECT    CUST_KP_NO
               || '; '
               || CUST_KP_CODE
               || '; '
               || CUST_KP_DESC
               || '; '
               || EDIT_TIME
               || '; '
               || EDIT_EMP
               || '; '
               || KEYPART_FLAG
          INTO T_ACTION_DESC
          FROM MES1.C_CUST_KP_CODE@BTSSFC
         WHERE ROWID = T_ROWID;

        UPDATE MES1.C_CUST_KP_CODE@BTSSFC
           SET CUST_KP_NO = T_CUST_KP_NO,
               CUST_KP_CODE = T_CUST_KP_CODE,
               CUST_KP_DESC = T_CUST_KP_DESC,
               KEYPART_FLAG = T_KEYPART_FLAG,
               EDIT_TIME = SYSDATE,
               EDIT_EMP = T_EMP_NO
         WHERE ROWID = T_ROWID;

        T_ACTION_DESC :=
               T_ACTION_DESC
            || ' --> '
            || T_CUST_KP_NO
            || '; '
            || T_CUST_KP_CODE
            || '; '
            || T_CUST_KP_DESC
            || '; '
            || SYSDATE
            || '; '
            || T_EMP_NO
            || '; '
            || T_KEYPART_FLAG;

        INSERT INTO MES4.R_MES_LOG (EMP_NO,
                                    PRG_NAME,
                                    IP_CLIENT,
                                    ACTION_TYPE,
                                    ACTION_DESC,
                                    TIME)
             VALUES (T_EMP_NO,
                     'CLOUD_MES_WEB',
                     T_IP_CLIENT,
                     IN_EVENT,
                     T_ACTION_DESC,
                     SYSDATE);
    ELSIF IN_EVENT = 'DELETE_CONFIG'
    THEN
        T_EMP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'EMP_NO');
        T_IP_CLIENT := JSON_EXT.GET_STRING (T_IN_DATA, 'IP_CLIENT');
        T_ROWID := JSON_EXT.GET_STRING (T_IN_DATA, 'ROW_ID');

        SELECT    CUST_KP_NO
               || '; '
               || CUST_KP_CODE
               || '; '
               || CUST_KP_DESC
               || '; '
               || EDIT_TIME
               || '; '
               || EDIT_EMP
               || '; '
               || FIFO_FLAG
               || '; '
               || KEYPART_FLAG
          INTO T_ACTION_DESC
          FROM MES1.C_CUST_KP_CODE@BTSSFC
         WHERE ROWID = T_ROWID;

        DELETE MES1.C_CUST_KP_CODE@BTSSFC
         WHERE ROWID = T_ROWID;

        INSERT INTO MES4.R_MES_LOG (EMP_NO,
                                    PRG_NAME,
                                    IP_CLIENT,
                                    ACTION_TYPE,
                                    ACTION_DESC,
                                    TIME)
             VALUES (T_EMP_NO,
                     'CLOUD_MES_WEB',
                     T_IP_CLIENT,
                     IN_EVENT,
                     T_ACTION_DESC,
                     SYSDATE);
    ELSE
        RES := 'IN_EVENT DOES NOT EXIST. PLEASE CALL IT CHECK!';
        RAISE T_EXIT;
    END IF;

    RES := 'OK ' || IN_EVENT;

    COMMIT;
EXCEPTION
    WHEN T_EXIT
    THEN
        ROLLBACK;
    WHEN OTHERS
    THEN
        RES :=
               'EXCEPTION MES1.PE_CONFIG_CUSTKP:'
            || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
        ROLLBACK;
END;
/
