CREATE OR REPLACE PROCEDURE MES1.PE_CONFIG_CONTROL_RUN (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     CLOB,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Created by HIEU BUI 2025/04/24------------------------
    T_IN_DATA       JSON;
    T_COUNT         NUMBER;
    T_ROWID         VARCHAR2 (50 BYTE);
    T_IP_CLIENT     VARCHAR2 (50 BYTE);
    T_P_NO          VARCHAR2 (20);
    T_CUST_KP_NO    VARCHAR2 (80);
    T_MFR_NAME      VARCHAR2 (80);
    T_EMP_NO        VARCHAR2 (20);
    T_DATE_CODE     VARCHAR2 (20);
    T_ACTION_DESC   MES4.R_MES_LOG.ACTION_DESC%TYPE;
    T_EXIT          EXCEPTION;
BEGIN
    RES := 'NG';
    T_IN_DATA := JSON (IN_DATA);

    OPEN RES_TABLE FOR SELECT 'NO TABLE RETURN' MESSAGE FROM DUAL;

    IF IN_EVENT = 'GET_DATA'
    THEN
        OPEN RES_TABLE FOR
              SELECT ROW_NUMBER () OVER (ORDER BY A.EDIT_TIME DESC)
                         AS NO,
                     P_NO,
                     CUST_KP_NO,
                     MFR_NAME,
                     DATE_CODE,
                     TO_CHAR (EDIT_TIME, 'YYYY/MM/DD HH24:MI:SS')
                         EDIT_TIME,
                     EDIT_EMP,
                     ROWIDTOCHAR (ROWID)
                         ACTION
                FROM MES1.C_CONTROL_RUN A
            ORDER BY EDIT_TIME DESC;
    ELSIF IN_EVENT = 'ADD_CONFIG'
    THEN
        T_P_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'P_NO');
        T_CUST_KP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'CUST_KP_NO');
        T_MFR_NAME := JSON_EXT.GET_STRING (T_IN_DATA, 'MFR_NAME');
        T_EMP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'EMP_NO');
        T_IP_CLIENT := JSON_EXT.GET_STRING (T_IN_DATA, 'IP_CLIENT');
        T_DATE_CODE := JSON_EXT.GET_STRING (T_IN_DATA, 'DATE_CODE');
        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES1.C_CONTROL_RUN
         WHERE     P_NO = T_P_NO
               AND CUST_KP_NO = T_CUST_KP_NO
               AND MFR_NAME = T_MFR_NAME;

        IF T_COUNT > 0
        THEN
            RES := 'DATA ALREADY EXISTS, PLEASE CHECK!';
            RAISE T_EXIT;
        END IF;

        INSERT INTO MES1.C_CONTROL_RUN (P_NO,
                                        CUST_KP_NO,
                                        MFR_NAME,
                                        DATE_CODE,
                                        EDIT_EMP)
             VALUES (T_P_NO,
                     T_CUST_KP_NO,
                     T_MFR_NAME,
                     T_DATE_CODE,
                     T_EMP_NO);
        --SAVE LOG             
        SELECT    P_NO
               || '; '
               || CUST_KP_NO
               || '; '
               || MFR_NAME
               || '; '
               || DATE_CODE
          INTO T_ACTION_DESC
          FROM MES1.C_CONTROL_RUN
         WHERE P_NO = T_P_NO
               AND CUST_KP_NO = T_CUST_KP_NO
               AND MFR_NAME = T_MFR_NAME;
         INSERT INTO MES4.R_MES_LOG (EMP_NO,
                                    PRG_NAME,
                                    IP_CLIENT,
                                    ACTION_TYPE,
                                    ACTION_DESC,
                                    TIME)
             VALUES (T_EMP_NO,
                     'CLOUD_MES_WEB',
                     T_IP_CLIENT,
                     'PE CONFIG CONTROL RUN - ' || IN_EVENT,
                     T_ACTION_DESC,
                     SYSDATE);             
    ELSIF IN_EVENT = 'GET_DATA_BY_ROWID'
    THEN
        T_ROWID := JSON_EXT.GET_STRING (T_IN_DATA, 'ROW_ID');

        OPEN RES_TABLE FOR SELECT P_NO, CUST_KP_NO, MFR_NAME,DATE_CODE
                             FROM MES1.C_CONTROL_RUN
                            WHERE ROWID = T_ROWID;
    ELSIF IN_EVENT = 'EDIT_CONFIG'
    THEN
        T_P_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'P_NO');
        T_CUST_KP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'CUST_KP_NO');
        T_MFR_NAME := JSON_EXT.GET_STRING (T_IN_DATA, 'MFR_NAME');
        T_EMP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'EMP_NO');
        T_IP_CLIENT := JSON_EXT.GET_STRING (T_IN_DATA, 'IP_CLIENT');
        T_ROWID := JSON_EXT.GET_STRING (T_IN_DATA, 'ROW_ID');
        T_DATE_CODE := JSON_EXT.GET_STRING (T_IN_DATA, 'DATE_CODE');
        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES1.C_CONTROL_RUN
         WHERE     P_NO = T_P_NO
               AND CUST_KP_NO = T_CUST_KP_NO
               AND MFR_NAME = T_MFR_NAME;

        IF T_COUNT > 0
        THEN
            RES := 'DATA ALREADY EXISTS, PLEASE CHECK!';
            RAISE T_EXIT;
        END IF;


        SELECT    P_NO
               || '; '
               || CUST_KP_NO
               || '; '
               || MFR_NAME
               || '; '
               || DATE_CODE
          INTO T_ACTION_DESC
          FROM MES1.C_CONTROL_RUN
         WHERE ROWID = T_ROWID;

        UPDATE MES1.C_CONTROL_RUN
           SET CUST_KP_NO = T_CUST_KP_NO,
               MFR_NAME = T_MFR_NAME,
               P_NO = T_P_NO,
               DATE_CODE = T_DATE_CODE,
               EDIT_TIME = SYSDATE,
               EDIT_EMP = T_EMP_NO
         WHERE ROWID = T_ROWID;

        T_ACTION_DESC :=
               T_ACTION_DESC
            || ' --> '
            || T_P_NO
            || '; '
            || T_CUST_KP_NO
            || '; '
            || T_MFR_NAME
            || '; '
            || T_DATE_CODE;

        INSERT INTO MES4.R_MES_LOG (EMP_NO,
                                    PRG_NAME,
                                    IP_CLIENT,
                                    ACTION_TYPE,
                                    ACTION_DESC,
                                    TIME)
             VALUES (T_EMP_NO,
                     'CLOUD_MES_WEB',
                     T_IP_CLIENT,
                     'PE CONFIG CONTROL RUN - ' || IN_EVENT,
                     T_ACTION_DESC,
                     SYSDATE);
    ELSIF IN_EVENT = 'DELETE_CONFIG'
    THEN
        T_EMP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'EMP_NO');
        T_IP_CLIENT := JSON_EXT.GET_STRING (T_IN_DATA, 'IP_CLIENT');
        T_ROWID := JSON_EXT.GET_STRING (T_IN_DATA, 'ROW_ID');

        SELECT    P_NO
               || '; '
               || CUST_KP_NO
               || '; '
               || MFR_NAME
               || '; '
               || EDIT_TIME
               || '; '
               || EDIT_EMP
          INTO T_ACTION_DESC
          FROM MES1.C_CONTROL_RUN
         WHERE ROWID = T_ROWID;

        DELETE MES1.C_CONTROL_RUN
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
                     'PE CONFIG CONTROL RUN - ' || IN_EVENT,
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
               'EXCEPTION MES1.PE_CONFIG_CONTROL_RUN:'
            || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
        ROLLBACK;
END;
/