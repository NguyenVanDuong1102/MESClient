CREATE OR REPLACE PROCEDURE MES1.PE_CONFIG_VENDER_KPRELATION (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     CLOB,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Created by Tuan Tran 2024/09/22------------------------
    T_IN_DATA       JSON;
    T_COUNT         NUMBER;
    T_ROWID         VARCHAR2 (50 BYTE);
    T_IP_CLIENT     VARCHAR2 (50 BYTE);
    T_CUST_KP_NO    VARCHAR2 (20);
    T_MFR_KP_NO     VARCHAR2 (80);
    T_MFR_CODE      VARCHAR2 (20);
    T_EMP_NO        VARCHAR2 (20);
    T_ACTION_DESC   MES4.R_MES_LOG.ACTION_DESC%TYPE;
    T_EXIT          EXCEPTION;
BEGIN
    RES := 'NG';
    T_IN_DATA := JSON (IN_DATA);

    OPEN RES_TABLE FOR SELECT 'NO TABLE RETURN' MESSAGE FROM DUAL;

    IF IN_EVENT = 'GET_DATA'
    THEN
        OPEN RES_TABLE FOR   SELECT A.*, ROWIDTOCHAR (ROWID) ACTION
                               FROM MES1.C_MFR_KP_RELATION@BTSSFC A
                           ORDER BY CUST_KP_NO;
    ELSIF IN_EVENT = 'GET_MFR_KP_NO'
    THEN
        T_MFR_CODE := JSON_EXT.GET_STRING (T_IN_DATA, 'MFR_CODE');

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES1.C_VENDER_CONFIG@BTSSFC
         WHERE VENDER_CODE = T_MFR_CODE;

        IF T_COUNT = 0
        THEN
            RES := 'VENDER_CODE DOES NOT EXISTS. PLEASE CHECK!';
            RAISE T_EXIT;
        END IF;

        OPEN RES_TABLE FOR SELECT VENDER_NAME
                             FROM MES1.C_VENDER_CONFIG@BTSSFC
                            WHERE VENDER_CODE = T_MFR_CODE;
    ELSIF IN_EVENT = 'ADD_CONFIG'
    THEN
        T_MFR_CODE := JSON_EXT.GET_STRING (T_IN_DATA, 'MFR_CODE');
        T_MFR_KP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'MFR_KP_NO');
        T_CUST_KP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'CUST_KP_NO');
        T_EMP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'EMP_NO');

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES1.C_CUST_KP_CODE@BTSSFC
         WHERE CUST_KP_NO = T_CUST_KP_NO;

        IF T_COUNT = 0
        THEN
            RES := 'CUST_KP_NO DOES NOT EXISTS. PLEASE CHECK!';
            RAISE T_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES1.C_VENDER_CONFIG@BTSSFC
         WHERE VENDER_CODE = T_MFR_CODE AND VENDER_NAME = T_MFR_KP_NO;

        IF T_COUNT = 0
        THEN
            RES := 'NO DATA VENDER_CONFIG. PLEASE CHECK!';
            RAISE T_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES1.C_MFR_KP_RELATION@BTSSFC
         WHERE     CUST_KP_NO = T_CUST_KP_NO
               AND MFR_KP_NO = T_MFR_KP_NO
               AND MFR_CODE = T_MFR_CODE;

        IF T_COUNT > 0
        THEN
            RES := 'DATA ALREADY EXISTS, PLEASE CHECK!';
            RAISE T_EXIT;
        END IF;

        INSERT INTO MES1.C_MFR_KP_RELATION@BTSSFC (CUST_KP_NO,
                                                   MFR_KP_NO,
                                                   MFR_CODE,
                                                   EDIT_EMP)
             VALUES (T_CUST_KP_NO,
                     T_MFR_KP_NO,
                     T_MFR_CODE,
                     T_EMP_NO);
    ELSIF IN_EVENT = 'GET_DATA_BY_ROWID'
    THEN
        T_ROWID := JSON_EXT.GET_STRING (T_IN_DATA, 'ROW_ID');

        OPEN RES_TABLE FOR SELECT CUST_KP_NO, MFR_KP_NO, MFR_CODE
                             FROM MES1.C_MFR_KP_RELATION@BTSSFC
                            WHERE ROWID = T_ROWID;
    ELSIF IN_EVENT = 'EDIT_CONFIG'
    THEN
        T_CUST_KP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'CUST_KP_NO');
        T_MFR_KP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'MFR_KP_NO');
        T_MFR_CODE := JSON_EXT.GET_STRING (T_IN_DATA, 'MFR_CODE');
        T_EMP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'EMP_NO');
        T_IP_CLIENT := JSON_EXT.GET_STRING (T_IN_DATA, 'IP_CLIENT');
        T_ROWID := JSON_EXT.GET_STRING (T_IN_DATA, 'ROW_ID');

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES1.C_CUST_KP_CODE@BTSSFC
         WHERE CUST_KP_NO = T_CUST_KP_NO;

        IF T_COUNT = 0
        THEN
            RES := 'CUST_KP_NO DOES NOT EXISTS. PLEASE CHECK!';
            RAISE T_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES1.C_VENDER_CONFIG@BTSSFC
         WHERE VENDER_CODE = T_MFR_CODE AND VENDER_NAME = T_MFR_KP_NO;

        IF T_COUNT = 0
        THEN
            RES := 'NO DATA VENDER_CONFIG. PLEASE CHECK!';
            RAISE T_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES1.C_MFR_KP_RELATION@BTSSFC
         WHERE     CUST_KP_NO = T_CUST_KP_NO
               AND MFR_KP_NO = T_MFR_KP_NO
               AND MFR_CODE = T_MFR_CODE;

        IF T_COUNT > 0
        THEN
            RES := 'DATA ALREADY EXISTS, PLEASE CHECK!';
            RAISE T_EXIT;
        END IF;

        SELECT    CUST_KP_NO
               || '; '
               || MFR_KP_NO
               || '; '
               || MFR_CODE
               || '; '
               || EDIT_TIME
               || '; '
               || EDIT_EMP
          INTO T_ACTION_DESC
          FROM MES1.C_MFR_KP_RELATION@BTSSFC
         WHERE ROWID = T_ROWID;

        UPDATE MES1.C_MFR_KP_RELATION@BTSSFC
           SET MFR_KP_NO = T_MFR_KP_NO,
               MFR_CODE = T_MFR_CODE,
               CUST_KP_NO = T_CUST_KP_NO,
               EDIT_TIME = SYSDATE,
               EDIT_EMP = T_EMP_NO
         WHERE ROWID = T_ROWID;

        T_ACTION_DESC :=
               T_ACTION_DESC
            || ' --> '
            || T_CUST_KP_NO
            || '; '
            || T_MFR_KP_NO
            || '; '
            || T_MFR_CODE
            || '; '
            || SYSDATE
            || '; '
            || T_EMP_NO;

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
               || MFR_KP_NO
               || '; '
               || MFR_CODE
               || '; '
               || EDIT_TIME
               || '; '
               || EDIT_EMP
          INTO T_ACTION_DESC
          FROM MES1.C_MFR_KP_RELATION@BTSSFC
         WHERE ROWID = T_ROWID;

        DELETE MES1.C_MFR_KP_RELATION@BTSSFC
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
               'EXCEPTION MES1.PE_CONFIG_VENDER_KPRELATION:'
            || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
        ROLLBACK;
END;
/
