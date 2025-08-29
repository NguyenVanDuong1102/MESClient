CREATE OR REPLACE PROCEDURE MES1.IQC_MSD_CONFIG (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     CLOB,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Created by Tuan Tran 2024/07/11------------------------
    T_IN_DATA        JSON;
    T_COUNT          NUMBER;
    T_CUST_KP_NO     MES1.C_KP_TIME_CONTROL.CUST_KP_NO%TYPE;
    T_MFR_NAME       MES1.C_KP_TIME_CONTROL.MFR_NAME%TYPE;
    T_MFR_KP_NO      MES1.C_KP_TIME_CONTROL.MFR_KP_NO%TYPE;
    T_KP_LEVEL       MES1.C_KP_TIME_CONTROL.KP_LEVEL%TYPE;
    T_CONTROL_TIME   MES1.C_KP_TIME_CONTROL.CONTROL_TIME%TYPE;
    T_ROAST_TIME     MES1.C_KP_TIME_CONTROL.ROAST_TIME%TYPE;
    T_EMP_NO         MES1.C_KP_TIME_CONTROL.EDIT_EMP%TYPE;
    T_ACTION_DESC    MES4.R_MES_LOG.ACTION_DESC%TYPE;
    T_ROWID          VARCHAR2 (50 BYTE);
    T_IP_CLIENT      VARCHAR2 (50 BYTE);
    T_EXIT           EXCEPTION;
BEGIN
    RES := 'NG';
    T_IN_DATA := JSON (IN_DATA);

    OPEN RES_TABLE FOR SELECT 'NO TABLE RETURN' MESSAGE FROM DUAL;

    IF IN_EVENT = 'GET_LIST_MSD'
    THEN
        OPEN RES_TABLE FOR SELECT *
                             FROM (  SELECT CUST_KP_NO,
                                            MFR_NAME,
                                            MFR_KP_NO,
                                            KP_LEVEL,
                                            CONTROL_TIME,
                                            ROAST_TIME,
                                            EDIT_TIME,
                                            EDIT_EMP,
                                            ROWIDTOCHAR (ROWID)     ACTION
                                       FROM MES1.C_KP_TIME_CONTROL
                                   ORDER BY EDIT_TIME DESC)
                            WHERE ROWNUM <= 1000;
    ELSIF IN_EVENT = 'GET_CMB_MFR_NAME'
    THEN
        T_CUST_KP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'CUST_KP_NO');

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES1.C_ROHS_AGILE_KP
         WHERE CUST_KP_NO = T_CUST_KP_NO;

        IF T_COUNT = 0
        THEN
            RES := 'NO MFR_KP_NO DATA.';
            RAISE T_EXIT;
        END IF;

        OPEN RES_TABLE FOR   SELECT DISTINCT (MFR_NAME)
                               FROM MES1.C_ROHS_AGILE_KP
                              WHERE CUST_KP_NO = T_CUST_KP_NO
                           ORDER BY MFR_NAME;
    ELSIF IN_EVENT = 'GET_CMB_MFR_KP_NO'
    THEN
        T_CUST_KP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'CUST_KP_NO');
        T_MFR_NAME := JSON_EXT.GET_STRING (T_IN_DATA, 'MFR_NAME');

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES1.C_ROHS_AGILE_KP
         WHERE CUST_KP_NO = T_CUST_KP_NO;

        IF T_COUNT = 0
        THEN
            RES := 'NO MFR_KP_NO DATA.';
            RAISE T_EXIT;
        END IF;

        OPEN RES_TABLE FOR
              SELECT DISTINCT (MFR_KP_NO)
                FROM MES1.C_ROHS_AGILE_KP
               WHERE CUST_KP_NO = T_CUST_KP_NO AND MFR_NAME = T_MFR_NAME
            ORDER BY MFR_KP_NO;
    ELSIF IN_EVENT = 'ADD_CONFIG'
    THEN
        T_CUST_KP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'CUST_KP_NO');
        T_MFR_NAME := JSON_EXT.GET_STRING (T_IN_DATA, 'MFR_NAME');
        T_MFR_KP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'MFR_KP_NO');
        T_KP_LEVEL := JSON_EXT.GET_STRING (T_IN_DATA, 'KP_LEVEL');
        T_CONTROL_TIME := JSON_EXT.GET_STRING (T_IN_DATA, 'CONTROL_TIME');
        T_ROAST_TIME := JSON_EXT.GET_STRING (T_IN_DATA, 'ROAST_TIME');
        T_EMP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'EMP_NO');

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES1.C_KP_TIME_CONTROL
         WHERE     CUST_KP_NO = T_CUST_KP_NO
               AND MFR_KP_NO = T_MFR_KP_NO
               AND MFR_NAME = T_MFR_NAME;

        IF T_COUNT > 0
        THEN
            RES := 'DATA ALREADY EXISTS, PLEASE CHECK!';
            RAISE T_EXIT;
        END IF;

        INSERT INTO MES1.C_KP_TIME_CONTROL (CUST_KP_NO,
                                            MFR_KP_NO,
                                            MFR_NAME,
                                            KP_LEVEL,
                                            CONTROL_TIME,
                                            ROAST_TIME,
                                            EDIT_TIME,
                                            EDIT_EMP)
             VALUES (T_CUST_KP_NO,
                     T_MFR_KP_NO,
                     T_MFR_NAME,
                     T_KP_LEVEL,
                     T_CONTROL_TIME,
                     T_ROAST_TIME,
                     SYSDATE,
                     T_EMP_NO);
    ELSIF IN_EVENT = 'DELETE_CONFIG'
    THEN
        T_ROWID := JSON_EXT.GET_STRING (T_IN_DATA, 'ROW_ID');
        T_EMP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'LOGIN_EMP');
        T_IP_CLIENT := JSON_EXT.GET_STRING (T_IN_DATA, 'IP_CLIENT');

        SELECT    CUST_KP_NO
               || '; '
               || MFR_NAME
               || '; '
               || MFR_KP_NO
               || '; '
               || KP_FLAG
               || '; '
               || KP_LEVEL
               || '; '
               || CONTROL_TIME
               || '; '
               || ROAST_TIME
               || '; '
               || EDIT_TIME
               || '; '
               || EDIT_EMP
          INTO T_ACTION_DESC
          FROM MES1.C_KP_TIME_CONTROL
         WHERE ROWID = T_ROWID;

        DELETE MES1.C_KP_TIME_CONTROL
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
    ELSIF IN_EVENT = 'SEARCH_DATA'
    THEN
        T_CUST_KP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'TEXT_SEARCH');

        OPEN RES_TABLE FOR   SELECT CUST_KP_NO,
                                    MFR_NAME,
                                    MFR_KP_NO,
                                    KP_LEVEL,
                                    CONTROL_TIME,
                                    ROAST_TIME,
                                    EDIT_TIME,
                                    EDIT_EMP,
                                    ROWIDTOCHAR (ROWID)     ACTION
                               FROM MES1.C_KP_TIME_CONTROL
                              WHERE CUST_KP_NO LIKE '%' || T_CUST_KP_NO || '%'
                           ORDER BY CUST_KP_NO, MFR_NAME, MFR_KP_NO;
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
               'EXCEPTION MES1.IQC_MSD_CONFIG:'
            || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
        ROLLBACK;
END;
/
