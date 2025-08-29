CREATE OR REPLACE PROCEDURE AP.PE_GROSS_WEIGHT (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     VARCHAR2,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Create by Simba 2024/11/18--------------------------
    Q_IN_DATA                JSON;
    Q_ACTION                 VARCHAR2 (20 BYTE);
    Q_ROWID                  VARCHAR2 (20 BYTE);
    Q_EMP_NO                 VARCHAR2 (20 BYTE);
    Q_IP_CLIENT              VARCHAR2 (25 BYTE);
    Q_COUNT                  INT;
    Q_ACTION_DESC            SFISM4.R_MES_LOG.ACTION_DESC%TYPE;
    Q_SKUNO                  VARCHAR2 (30 BYTE);
    Q_GROSS_WEIGHT           VARCHAR2 (30 BYTE);
    Q_DIMENSION              VARCHAR2 (30 BYTE);
    Q_TOLERANCE_PERCENTAGE   VARCHAR2 (5 BYTE);
    Q_STATUS                 VARCHAR2 (1 BYTE);
    Q_LANGUAGE               VARCHAR2 (10 BYTE);
    Q_EXIT                   EXCEPTION;
BEGIN
    RES := 'NG';
    Q_IN_DATA := JSON (IN_DATA);

    OPEN RES_TABLE FOR
        SELECT 'PE_RATIO_SAMPING NO TABLE RETURN' MESSAGE FROM DUAL;

    IF IN_EVENT = 'GROSS_WEIGHT_SEARCH'
    THEN
        Q_ACTION := JSON_EXT.GET_STRING (Q_IN_DATA, 'ACTION');

        IF Q_ACTION IS NULL
        THEN
            RES :=
                'IN_EVENT = GROSS_WEIGHT_SEARCH => IN_DATA DO NOT HAVE ACTION. PLEASE CALL IT CHECK!';
            RAISE Q_EXIT;
        ELSIF Q_ACTION = 'ALL'
        THEN
            OPEN RES_TABLE FOR
                  SELECT ROWIDTOCHAR (ROWID)
                             AS "RADIO",
                         ROW_NUMBER () OVER (ORDER BY EDIT_TIME DESC)
                             AS NO,
                         MENU_CODE
                             STATION,
                         FUNCTION_NAME
                             SKUNO,
                         VALUE1
                             GROSS_WEIGHT,
                         VALUE2 || '%'
                             TOLERANCE_PERCENTAGE,
                         VALUE1 - VALUE1 * VALUE2 / 100
                             MIN,
                         VALUE1 + VALUE1 * VALUE2 / 100
                             MAX,
                         VALUE3
                             DIMENSION,
                         FLAG
                             STATUS,
                         EDIT_EMP,
                         EDIT_TIME,
                         ROWIDTOCHAR (ROWID)
                             ACTION
                    FROM sfis1.c_mes_config
                   WHERE MES_TYPE = 'GROSS_WEIGHT'
                ORDER BY EDIT_TIME DESC;
        ELSIF Q_ACTION = 'ROWID'
        THEN
            Q_ROWID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ITEM');

            OPEN RES_TABLE FOR
                SELECT MENU_CODE                          STATION,
                       FUNCTION_NAME                      SKUNO,
                       VALUE1                             GROSS_WEIGHT,
                       VALUE2                             TOLERANCE_PERCENTAGE,
                       VALUE1 - VALUE1 * VALUE2 / 100     MIN,
                       VALUE1 + VALUE1 * VALUE2 / 100     MAX,
                       VALUE3                             DIMENSION,
                       FLAG                               STATUS,
                       EDIT_EMP,
                       EDIT_TIME,
                       ROWIDTOCHAR (ROWID)                ACTION
                  FROM SFIS1.C_MES_CONFIG
                 WHERE ROWID = Q_ROWID;
        ELSIF Q_ACTION = 'SEARCH_ONE'
        THEN
            Q_SKUNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SKUNO');

            OPEN RES_TABLE FOR
                  SELECT ROWIDTOCHAR (ROWID)
                             AS "RADIO",
                         ROW_NUMBER () OVER (ORDER BY EDIT_TIME DESC)
                             AS NO,
                         MENU_CODE
                             STATION,
                         FUNCTION_NAME
                             SKUNO,
                         VALUE1
                             GROSS_WEIGHT,
                         VALUE2
                             TOLERANCE_PERCENTAGE,
                         VALUE1 - VALUE1 * VALUE2 / 100
                             MIN,
                         VALUE1 + VALUE1 * VALUE2 / 100
                             MAX,
                         VALUE3
                             DIMENSION,
                         FLAG
                             STATUS,
                         EDIT_EMP,
                         EDIT_TIME,
                         ROWIDTOCHAR (ROWID)
                             ACTION
                    FROM SFIS1.C_MES_CONFIG
                   WHERE FUNCTION_NAME = Q_SKUNO AND MES_TYPE = 'GROSS_WEIGHT'
                ORDER BY EDIT_TIME DESC;
        END IF;

        RES := 'OK  GROSS_WEIGHT_SEARCH';
    ELSIF IN_EVENT = 'GROSS_WEIGHT_INSERT'
    THEN
        Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
        Q_SKUNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SKUNO');
        Q_GROSS_WEIGHT := JSON_EXT.GET_STRING (Q_IN_DATA, 'GROSS_WEIGHT');
        Q_TOLERANCE_PERCENTAGE :=
            JSON_EXT.GET_STRING (Q_IN_DATA, 'TOLERANCE_PERCENTAGE');
        Q_DIMENSION := JSON_EXT.GET_STRING (Q_IN_DATA, 'DIMENSION');
        Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');
        Q_LANGUAGE := JSON_EXT.GET_STRING (Q_IN_DATA, 'LANGUAGE');
        Q_TOLERANCE_PERCENTAGE := REPLACE (Q_TOLERANCE_PERCENTAGE, '%', '');

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM SFIS1.C_MES_CONFIG
         WHERE FUNCTION_NAME = Q_SKUNO AND MES_TYPE = 'GROSS_WEIGHT';

        IF Q_COUNT <> 0
        THEN
            RES := AP.FNC_GET_MESSAGE_BY_EC (Q_LANGUAGE, 'BTSSFC00084');
            RAISE Q_EXIT;
        END IF;

        INSERT INTO SFIS1.C_MES_CONFIG (MES_TYPE,
                                        MENU_CODE,
                                        FUNCTION_NAME,
                                        FLAG,
                                        VALUE1,
                                        VALUE2,
                                        VALUE3,
                                        EDIT_EMP,
                                        EDIT_TIME)
             VALUES ('GROSS_WEIGHT',
                     'CARTON',
                     Q_SKUNO,
                     'Y',
                     Q_GROSS_WEIGHT,
                     Q_TOLERANCE_PERCENTAGE,
                     Q_DIMENSION,
                     Q_EMP_NO,
                     SYSDATE);


        Q_ACTION_DESC :=
               Q_EMP_NO
            || ';'
            || Q_SKUNO
            || ';'
            || Q_GROSS_WEIGHT
            || ';'
            || Q_TOLERANCE_PERCENTAGE
            || ';'
            || Q_DIMENSION
            || ';'
            || Q_IP_CLIENT;

        INSERT INTO SFISM4.R_MES_LOG (EMP_NO,
                                      PRG_NAME,
                                      IP_CLIENT,
                                      ACTION_TYPE,
                                      ACTION_DESC,
                                      TIME)
             VALUES (Q_EMP_NO,
                     'CLOUD_MES_WEB',
                     Q_IP_CLIENT,
                     'GROSS_WEIGHT_INSERT',
                     Q_ACTION_DESC,
                     SYSDATE);

        RES := 'OK GROSS_WEIGHT_INSERT';
    ELSIF IN_EVENT = 'GROSS_WEIGHT_UPDATE'
    THEN
        Q_ROWID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROWID');
        Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
        Q_SKUNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SKUNO');
        Q_GROSS_WEIGHT := JSON_EXT.GET_STRING (Q_IN_DATA, 'GROSS_WEIGHT');
        Q_TOLERANCE_PERCENTAGE :=
            JSON_EXT.GET_STRING (Q_IN_DATA, 'TOLERANCE_PERCENTAGE');
        Q_DIMENSION := JSON_EXT.GET_STRING (Q_IN_DATA, 'DIMENSION');
        Q_STATUS := JSON_EXT.GET_STRING (Q_IN_DATA, 'STATUS');
        Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');

        SELECT    MENU_cODE
               || ';'
               || FUNCTION_NAME
               || ';'
               || VALUE1
               || ';'
               || VALUE2
               || ';'
               || VALUE3
               || ';'
               || FLAG
          INTO Q_ACTION_DESC
          FROM SFIS1.C_MES_CONFIG
         WHERE ROWID = Q_ROWID;

        Q_ACTION_DESC :=
               Q_ACTION_DESC
            || ' --> '
            || Q_SKUNO
            || ';'
            || Q_GROSS_WEIGHT
            || ';'
            || Q_TOLERANCE_PERCENTAGE
            || ';'
            || Q_DIMENSION
            || ';'
            || Q_STATUS;

        UPDATE SFIS1.C_MES_CONFIG
           SET VALUE1 = Q_GROSS_WEIGHT,
               VALUE2 = Q_TOLERANCE_PERCENTAGE,
               VALUE3 = Q_DIMENSION,
               FLAG = Q_STATUS,
               EDIT_EMP = Q_EMP_NO,
               EDIT_TIME = SYSDATE
         WHERE ROWID = Q_ROWID;

        INSERT INTO SFISM4.R_MES_LOG (EMP_NO,
                                      PRG_NAME,
                                      IP_CLIENT,
                                      ACTION_TYPE,
                                      ACTION_DESC,
                                      TIME)
             VALUES (Q_EMP_NO,
                     'CLOUD_MES_WEB',
                     Q_IP_CLIENT,
                     'GROSS_WEIGHT_UPDATE',
                     Q_ACTION_DESC,
                     SYSDATE);

        RES := 'OK GROSS_WEIGHT_UPDATE';

        OPEN RES_TABLE FOR
              SELECT ROWIDTOCHAR (ROWID)
                         AS "RADIO",
                     ROW_NUMBER () OVER (ORDER BY EDIT_TIME DESC)
                         AS NO,
                     MENU_CODE
                         STATION,
                     FUNCTION_NAME
                         SKUNO,
                     VALUE1
                         GROSS_WEIGHT,
                     VALUE2 || '%'
                         TOLERANCE_PERCENTAGE,
                     VALUE1 - VALUE1 * VALUE2 / 100
                         MIN,
                     VALUE1 + VALUE1 * VALUE2 / 100
                         MAX,
                     VALUE3
                         DIMENSION,
                     FLAG
                         STATUS,
                     EDIT_EMP,
                     EDIT_TIME,
                     ROWIDTOCHAR (ROWID)
                         ACTION
                FROM sfis1.c_mes_config
               WHERE MES_TYPE = 'GROSS_WEIGHT'
            ORDER BY EDIT_TIME DESC;
    ELSIF IN_EVENT = 'GROSS_WEIGHT_DELETE'
    THEN
        Q_ROWID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROWID');
        Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
        Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');

        SELECT    FUNCTION_NAME
               || ';'
               || VALUE1
               || ';'
               || VALUE2
               || ';'
               || VALUE3
               || ';'
               || FLAG
          INTO Q_ACTION_DESC
          FROM SFIS1.C_MES_CONFIG
         WHERE ROWID = Q_ROWID;

        DELETE SFIS1.C_MES_CONFIG
         WHERE ROWID = Q_ROWID;

        INSERT INTO SFISM4.R_MES_LOG (EMP_NO,
                                      PRG_NAME,
                                      IP_CLIENT,
                                      ACTION_TYPE,
                                      ACTION_DESC,
                                      TIME)
             VALUES (Q_EMP_NO,
                     'CLOUD_MES_WEB',
                     Q_IP_CLIENT,
                     'GROSS_WEIGHT_DELETE',
                     Q_ACTION_DESC,
                     SYSDATE);

        RES := 'OK GROSS_WEIGHT_DELETE';
    ELSE
        RES := 'NO EVENT, PLEASE CALL IT CHECK!';
        RAISE Q_EXIT;
    END IF;

    COMMIT;
EXCEPTION
    WHEN Q_EXIT
    THEN
        ROLLBACK;
    WHEN OTHERS
    THEN
        RES :=
               'EXCEPTION AP.GROSS_WEIGHT:'
            || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
        ROLLBACK;

        INSERT INTO SFISM4.R_ABNORMAL_DATA_T (RISK_LEVEL,
                                              PROGRAM_TYPE,
                                              PROGRAM_NAME,
                                              INPUT_DATA,
                                              DATA_TYPE,
                                              SECTION,
                                              IN_STATION_TIME,
                                              IP_ADDRESS,
                                              ERROR_CODE,
                                              ERROR_DESC,
                                              OWNER,
                                              EMP_NO,
                                              ROWS_EFFECTED,
                                              DB_SESSIONS)
             VALUES ('HIGH',
                     'CLOUD_MES_3.0',
                     'GROSS_WEIGHT',
                     'DATA_JSON',
                     'JSON',
                     'SFC_CONFIG',
                     SYSDATE,
                     SYS_CONTEXT ('USERENV', 'IP_ADDRESS'),
                     'IT001',
                     RES,
                     'IT',
                     'IT',
                     0,
                     0);
END;
/

