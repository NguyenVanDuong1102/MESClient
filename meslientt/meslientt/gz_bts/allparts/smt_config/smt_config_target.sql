CREATE OR REPLACE PROCEDURE MES1.SMT_CONFIG_TARGET (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     CLOB,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    T_IN_DATA        JSON;
    T_COUNT          NUMBER;
    T_EMP_NO         VARCHAR2 (20);
    T_ROWID          VARCHAR2 (50 BYTE);
    T_IP_CLIENT      VARCHAR2 (50 BYTE);
    T_MODEL_NAME     MES1.C_UPH_CONFIG.P_NO%TYPE;
    T_LINE_NAME      MES1.C_UPH_CONFIG.STATION%TYPE;
    T_STATION        MES1.C_UPH_CONFIG.STATION%TYPE;
    T_OLD_UPH        MES1.C_UPH_CONFIG.UPH%TYPE;
    T_TARGET_VALUE   MES1.C_UPH_CONFIG.UPH%TYPE;
    T_ACTION_DESC    MES4.R_MES_LOG.ACTION_DESC%TYPE;

    T_EXIT           EXCEPTION;
BEGIN
    RES := 'NG';
    T_IN_DATA := JSON (IN_DATA);

    OPEN RES_TABLE FOR SELECT 'NO TABLE RETURN' MASSAGE FROM DUAL;

    IF IN_EVENT = 'GET_DATA'
    THEN
        OPEN RES_TABLE FOR
              SELECT ROWIDTOCHAR (ROWID)
                         ACTION,
                     P_NO
                         AS MODEL_NAME,
                     STATION
                         AS LINE_NAME,
                     DECODE (P_VERSION, 'T', 'AOI4', 'AOI2')
                         AS STATION,
                     UPH
                         AS TARGET_VALUE,
                     TO_CHAR (EDIT_TIME, 'YYYY/MM/DD HH24:MI:SS')
                         EDIT_TIME,
                     EDIT_EMP
                FROM MES1.C_UPH_CONFIG
            ORDER BY EDIT_TIME DESC;
    ELSIF IN_EVENT = 'GET_MODEL_NAME'
    THEN
        OPEN RES_TABLE FOR   SELECT DISTINCT P_NO     MODEL_NAME
                               FROM MES1.C_PRODUCT_CONFIG
                           ORDER BY P_NO;
    ELSIF IN_EVENT = 'GET_LINE_NAME'
    THEN
        OPEN RES_TABLE FOR   SELECT DISTINCT LINE_NAME
                               FROM MES1.C_SMO_SCADA
                           ORDER BY LINE_NAME;
    ELSIF IN_EVENT = 'ADD_CONFIG'
    THEN
        T_MODEL_NAME := JSON_EXT.GET_STRING (T_IN_DATA, 'MODEL_NAME');
        T_LINE_NAME := JSON_EXT.GET_STRING (T_IN_DATA, 'LINE_NAME');
        T_STATION := JSON_EXT.GET_STRING (T_IN_DATA, 'STATION');
        T_TARGET_VALUE := JSON_EXT.GET_STRING (T_IN_DATA, 'TARGET_VALUE');
        T_EMP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'EMP_NO');
        T_IP_CLIENT := JSON_EXT.GET_STRING (T_IN_DATA, 'IP_CLIENT');

        IF T_MODEL_NAME = '' OR T_MODEL_NAME IS NULL
        THEN
            RES := 'MODEL NAME IS NULL, PLS CHECK AGAIN!';
            RAISE T_EXIT;
        END IF;

        IF T_STATION = '' OR T_STATION IS NULL
        THEN
            RES := 'STATION IS NULL, PLS CHECK AGAIN!';
            RAISE T_EXIT;
        END IF;

        IF T_TARGET_VALUE = '' OR T_TARGET_VALUE IS NULL
        THEN
            RES := 'TARGET VALUE IS NULL, PLS CHECK AGAIN!';
            RAISE T_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES1.C_UPH_CONFIG
         WHERE P_NO = T_MODEL_NAME;

        IF T_COUNT > 0
        THEN
            RES := 'MODEL ALREADY EXISTS, PLEASE CHECK!';
            RAISE T_EXIT;
        END IF;

        INSERT INTO MES1.C_UPH_CONFIG (P_NO,
                                       P_VERSION,
                                       STATION,
                                       UPH,
                                       EDIT_TIME,
                                       EDIT_EMP)
             VALUES (T_MODEL_NAME,
                     T_STATION,
                     T_LINE_NAME,
                     T_TARGET_VALUE,
                     SYSDATE,
                     T_EMP_NO);

        SELECT    'ADD TARGET CONFIG => '
               || P_NO
               || ': '
               || P_VERSION
               || ': '
               || STATION
               || '; '
               || UPH
          INTO T_ACTION_DESC
          FROM MES1.C_UPH_CONFIG
         WHERE P_NO = T_MODEL_NAME;

        INSERT INTO MES4.R_MES_LOG (EMP_NO,
                                    PRG_NAME,
                                    IP_CLIENT,
                                    ACTION_TYPE,
                                    ACTION_DESC,
                                    TIME)
             VALUES (T_EMP_NO,
                     'CLOUD_MES_WEB',
                     T_IP_CLIENT,
                     'SMT_CONFIG_TARGET',
                     T_ACTION_DESC,
                     SYSDATE);
    ELSIF IN_EVENT = 'GET_DATA_BY_ROWID'
    THEN
        T_ROWID := JSON_EXT.GET_STRING (T_IN_DATA, 'ROW_ID');

        IF T_ROWID = '' OR T_ROWID IS NULL
        THEN
            RES := 'ROW ID IS NULL, PLS CHECK AGAIN!';
            RAISE T_EXIT;
        END IF;

        OPEN RES_TABLE FOR
            SELECT P_NO
                       AS MODEL_NAME,
                   STATION
                       AS LINE_NAME,
                   DECODE (P_VERSION, 'T', 'AOI4', 'AOI2')
                       AS STATION,
                   UPH
                       AS TARGET_VALUE,
                   EDIT_TIME,
                   EDIT_EMP
              FROM MES1.C_UPH_CONFIG
             WHERE ROWID = T_ROWID;
    ELSIF IN_EVENT = 'EDIT_CONFIG'
    THEN
        T_TARGET_VALUE := JSON_EXT.GET_STRING (T_IN_DATA, 'TARGET_VALUE');
        T_EMP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'EMP_NO');
        T_IP_CLIENT := JSON_EXT.GET_STRING (T_IN_DATA, 'IP_CLIENT');
        T_ROWID := JSON_EXT.GET_STRING (T_IN_DATA, 'ROW_ID');

        IF T_TARGET_VALUE = '' OR T_TARGET_VALUE IS NULL
        THEN
            RES := 'TARGET VALUE IS NULL, PLS CHECK AGAIN!';
            RAISE T_EXIT;
        END IF;

        IF T_ROWID = '' OR T_ROWID IS NULL
        THEN
            RES := 'ROW ID IS NULL, PLS CHECK AGAIN!';
            RAISE T_EXIT;
        END IF;

        SELECT P_NO,
               P_VERSION,
               STATION,
               UPH
          INTO T_MODEL_NAME,
               T_LINE_NAME,
               T_STATION,
               T_OLD_UPH
          FROM MES1.C_UPH_CONFIG
         WHERE ROWID = T_ROWID;

        UPDATE MES1.C_UPH_CONFIG
           SET UPH = T_TARGET_VALUE, EDIT_TIME = SYSDATE, EDIT_EMP = T_EMP_NO
         WHERE ROWID = T_ROWID;

        INSERT INTO MES4.R_MES_LOG (EMP_NO,
                                    PRG_NAME,
                                    IP_CLIENT,
                                    ACTION_TYPE,
                                    ACTION_DESC,
                                    TIME)
                 VALUES (
                            T_EMP_NO,
                            'CLOUD_MES_WEB',
                            T_IP_CLIENT,
                            'SMT_CONFIG_TARGET',
                               'UPDATE => P_NO: '
                            || T_MODEL_NAME
                            || ', P_VERSION: '
                            || T_LINE_NAME
                            || ', STATION: '
                            || T_STATION
                            || ', OLD UPH: '
                            || T_OLD_UPH
                            || ' => NEW UPH: '
                            || T_TARGET_VALUE,
                            SYSDATE);
    ELSIF IN_EVENT = 'DELETE_CONFIG'
    THEN
        T_EMP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'EMP_NO');
        T_IP_CLIENT := JSON_EXT.GET_STRING (T_IN_DATA, 'IP_CLIENT');
        T_ROWID := JSON_EXT.GET_STRING (T_IN_DATA, 'ROW_ID');

        IF T_ROWID = '' OR T_ROWID IS NULL
        THEN
            RES := 'ROW ID IS NULL, PLS CHECK AGAIN!';
            RAISE T_EXIT;
        END IF;

        SELECT    'DELETE => '
               || P_NO
               || ': '
               || P_VERSION
               || ': '
               || STATION
               || '; '
               || UPH
          INTO T_ACTION_DESC
          FROM MES1.C_UPH_CONFIG
         WHERE ROWID = T_ROWID;

        DELETE FROM MES1.C_UPH_CONFIG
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
                     'SMT_CONFIG_TARGET',
                     T_ACTION_DESC,
                     SYSDATE);
    ELSE
        RES := 'IN_EVENT DOES NOT EXIST. PLEASE CALL IT CHECK!';
        RAISE T_EXIT;
    END IF;

    RES := 'OK' || IN_EVENT;

    COMMIT;
EXCEPTION
    WHEN T_EXIT
    THEN
        ROLLBACK;
    WHEN OTHERS
    THEN
        RES :=
               'EXCEPTION MES1.SMT_CONFIG_TARGET: '
            || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
        ROLLBACK;
END;
/
