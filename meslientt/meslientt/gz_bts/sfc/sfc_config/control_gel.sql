CREATE OR REPLACE PROCEDURE AP.CONTROL_GEL (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     VARCHAR2,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Create by Simba 2024/01/30--------------------------
    Q_IN_DATA       JSON;
    Q_ACTION        VARCHAR2 (20 BYTE);
    Q_ROWID         VARCHAR2 (20 BYTE);
    Q_EMP_NO        VARCHAR2 (20 BYTE);
    Q_IP_CLIENT     VARCHAR2 (25 BYTE);
    Q_COUNT         INT;
    Q_ACTION_DESC   SFISM4.R_MES_LOG.ACTION_DESC%TYPE;
    Q_SKUNO         VARCHAR2 (30 BYTE);
    Q_STATION       VARCHAR2 (20 BYTE);
    Q_OVER_TIME       VARCHAR2 (5 BYTE);
    Q_STATUS       VARCHAR2 (1 BYTE);

    Q_EXIT          EXCEPTION;
BEGIN
    RES := 'NG';
    Q_IN_DATA := JSON (IN_DATA);

    OPEN RES_TABLE FOR SELECT 'NO TABLE RETURN' MESSAGE FROM DUAL;

    IF IN_EVENT = 'CONTROL_GEL_SEARCH'
    THEN
        Q_ACTION := JSON_EXT.GET_STRING (Q_IN_DATA, 'ACTION');

        IF Q_ACTION IS NULL
        THEN
            RES :=
                'IN_EVENT = CONTROL_GEL_SEARCH => IN_DATA DO NOT HAVE ACTION. PLEASE CALL IT CHECK!';
            RAISE Q_EXIT;
        ELSIF Q_ACTION = 'ALL'
        THEN
            OPEN RES_TABLE FOR
           SELECT ROWIDTOCHAR (ROWID)                              AS "RADIO",
               ROW_NUMBER () OVER (ORDER BY EDIT_TIME DESC)     AS NO,
               FUNCTION_VALUE2                                  SKUNO,
               FUNCTION_VALUE1                                  STATION,
               FUNCTION_OBJECT                                  OVER_TIME,
               DATA4                                            STATUS,
               EDIT_EMP,
               EDIT_TIME,
               ROWIDTOCHAR (ROWID)                              ACTION
              FROM MES1.C_PROGRAM_PARAMETER
             WHERE FUNCTION_NAME = 'CHECK_GEL_24H' ORDER BY EDIT_TIME DESC;
        ELSIF Q_ACTION = 'ROWID'
        THEN
            Q_ROWID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ITEM');

            OPEN RES_TABLE FOR
                  SELECT FUNCTION_VALUE2                                  SKUNO,
                       FUNCTION_VALUE1                                  STATION,
                       FUNCTION_OBJECT                                  OVER_TIME,
                       DATA4                                            STATUS,
                       EDIT_EMP,
                       EDIT_TIME,
                       ROWIDTOCHAR (ROWID)                              ACTION
                      FROM MES1.C_PROGRAM_PARAMETER
                   WHERE ROWID = Q_ROWID;
        ELSIF Q_ACTION = 'SEARCH_ONE'
        THEN
            Q_SKUNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SKUNO');

            OPEN RES_TABLE FOR
                  SELECT ROWIDTOCHAR (ROWID)
                             AS "RADIO",
                         ROW_NUMBER () OVER (ORDER BY EDIT_TIME DESC)
                             AS NO,
                          FUNCTION_VALUE2                                  SKUNO,
                       FUNCTION_VALUE1                                  STATION,
                       FUNCTION_OBJECT                                  OVER_TIME,
                       DATA4                                            STATUS,
                       EDIT_EMP,
                       EDIT_TIME,
                       ROWIDTOCHAR (ROWID)                              ACTION
                      FROM MES1.C_PROGRAM_PARAMETER
                   WHERE FUNCTION_VALUE2 = Q_SKUNO
                ORDER BY EDIT_TIME DESC;
        END IF;

        RES := 'OK  CONTROL_GEL_SEARCH';
    ELSIF IN_EVENT = 'CONTROL_GEL_INSERT'
    THEN
        Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
        Q_SKUNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SKUNO');
        Q_STATION := JSON_EXT.GET_STRING (Q_IN_DATA, 'STATION');
        Q_OVER_TIME := JSON_EXT.GET_STRING (Q_IN_DATA, 'OVER_TIME');
        Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM MES1.C_PROGRAM_PARAMETER
         WHERE     FUNCTION_VALUE2 = Q_SKUNO;

        IF Q_COUNT <> 0
        THEN
            RES := 'DATA ALREADY EXIST. PLEASE CHECK AGAIN!';
            RAISE Q_EXIT;
        END IF;

        INSERT INTO MES1.C_PROGRAM_PARAMETER (PROGRAM_TYPE,
                                      PROGRAM_NAME,
                                      FUNCTION_NAME,
                                      FUNCTION_OBJECT,
                                      FUNCTION_VALUE1,
                                      FUNCTION_VALUE2,
                                      EDIT_EMP,
                                      EDIT_TIME,
                                      DATA4)
         VALUES ('SFC',
                 'SFC_CONFIG',
                 'CHECK_GEL_24H',
                 Q_OVER_TIME,
                 Q_STATION,
                 Q_SKUNO,
                 Q_EMP_NO,
                 SYSDATE,
                 'Y');

        Q_ACTION_DESC :=
               Q_EMP_NO
            || ';'
            || Q_SKUNO
            || ';'
            || Q_STATION
            || ';'
            || Q_OVER_TIME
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
                     'CONTROL_GEL_INSERT',
                     Q_ACTION_DESC,
                     SYSDATE);

        RES := 'OK CONTROL_GEL_INSERT';
    ELSIF IN_EVENT = 'CONTROL_GEL_UPDATE'
    THEN
        Q_ROWID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROWID');
        Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
        Q_SKUNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SKUNO');
        Q_STATION := JSON_EXT.GET_STRING (Q_IN_DATA, 'STATION');
        Q_OVER_TIME := JSON_EXT.GET_STRING (Q_IN_DATA, 'OVER_TIME');
        Q_STATUS := JSON_EXT.GET_STRING (Q_IN_DATA, 'STATUS');
        Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');

        SELECT    FUNCTION_VALUE2
               || ';'
               || FUNCTION_VALUE1
               || ';'
               || FUNCTION_OBJECT
               || ';'
               || DATA4
          INTO Q_ACTION_DESC
          FROM MES1.C_PROGRAM_PARAMETER
         WHERE ROWID = Q_ROWID;

        Q_ACTION_DESC :=
               Q_ACTION_DESC
            || ' --> '
            || Q_SKUNO
            || ';'
            || Q_STATION
            || ';'
            || Q_OVER_TIME
            || ';'
            || Q_STATUS;

        UPDATE MES1.C_PROGRAM_PARAMETER
           SET FUNCTION_VALUE2 = Q_SKUNO,
               FUNCTION_VALUE1 = Q_STATION,
               FUNCTION_OBJECT = Q_OVER_TIME,
               DATA4 = Q_STATUS,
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
                     'CONTROL_GEL_UPDATE',
                     Q_ACTION_DESC,
                     SYSDATE);

        RES := 'OK CONTROL_GEL_UPDATE';
    ELSIF IN_EVENT = 'CONTROL_GEL_DELETE'
    THEN
        Q_ROWID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROWID');
        Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
        Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');

        SELECT    FUNCTION_VALUE2
               || ';'
               || FUNCTION_VALUE1
               || ';'
               || FUNCTION_OBJECT
               || ';'
               || DATA4
          INTO Q_ACTION_DESC
          FROM MES1.C_PROGRAM_PARAMETER
         WHERE ROWID = Q_ROWID;

        DELETE MES1.C_PROGRAM_PARAMETER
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
                     'CONTROL_GEL_DELETE',
                     Q_ACTION_DESC,
                     SYSDATE);

        RES := 'OK CONTROL_GEL_DELETE';
        
--    ELSIF IN_EVENT = 'CHECK_DUP'
--    THEN        
--        Q_CATEGORY := JSON_EXT.GET_STRING (Q_IN_DATA, 'CATEGORY');
--        Q_SKUNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SKUNO');        
--        Q_KPS_SKUNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'KPS_SKUNO');
--        
--        SELECT COUNT (*)
--          INTO Q_COUNT
--          FROM SFCCONFIG.C_KEYPARTS_SETTING
--         WHERE     CATEGORY = Q_CATEGORY
--               AND SKUNO = Q_SKUNO
--               AND KPS_SKUNO = Q_KPS_SKUNO;
--               
--        IF Q_COUNT > 0 
--        THEN
--            RES:='DATA ALREADY EXIST. PLEASE CHECK AGAIN!';
--        ELSE    
--            RES:= 'OK NO DATA DUPLICATE';
--        END IF;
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
               'EXCEPTION AP.CONTROL_GEL:'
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
                     'CONTROL_GEL',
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