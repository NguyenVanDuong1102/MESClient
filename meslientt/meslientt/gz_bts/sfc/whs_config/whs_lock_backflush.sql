/* Formatted on 07/05/2024 1:45:47 CH (QP5 v5.391) */
CREATE OR REPLACE PROCEDURE AP.WHS_LOCK_BACKFLUSH (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     VARCHAR2,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    Q_IN_DATA       JSON;
    Q_DATE_FROM     VARCHAR2 (50);
    Q_DATE_TO       VARCHAR2 (50);

    Q_EMP_NO        VARCHAR2 (20);
    Q_IP_CLIENT     VARCHAR2 (50);
    Q_ACTION_DESC   SFISM4.R_MES_LOG.ACTION_DESC%TYPE;
    Q_COUNT         NUMBER;
    Q_EXIT          EXCEPTION;
BEGIN
    RES := 'NG';
    Q_IN_DATA := JSON (IN_DATA);

    OPEN RES_TABLE FOR SELECT 'NO TABLE RETURN' MESSAGE FROM DUAL;

    CASE IN_EVENT
        WHEN 'SEARCH'
        THEN
            SELECT COUNT (*)
              INTO Q_COUNT
              FROM ECONTROLVALUE
             WHERE     CONTROLNAME = 'BACKFLUSH'
                   AND LEFT (TRIM (CONTROLVALUE), 19) <=
                       TO_CHAR (SYSDATE, 'YYYY-MM-DD HH24:MI:SS')
                   AND RIGHT (TRIM (CONTROLVALUE), 19) >=
                       TO_CHAR (SYSDATE, 'YYYY-MM-DD HH24:MI:SS');

            OPEN RES_TABLE FOR SELECT CONTROLVALUE
                                 FROM ECONTROLVALUE
                                WHERE CONTROLNAME = 'BACKFLUSH';

            RES := 'OK SEARCH#' || Q_COUNT;
        WHEN 'SAVE'
        THEN
            Q_DATE_FROM := JSON_EXT.GET_STRING (Q_IN_DATA, 'DATE_FROM');
            Q_DATE_TO := JSON_EXT.GET_STRING (Q_IN_DATA, 'DATE_TO');
            Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
            Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');

            SELECT COUNT (CONTROLVALUE)
              INTO Q_COUNT
              FROM ECONTROLVALUE
             WHERE CONTROLNAME = 'BACKFLUSH';

            IF Q_COUNT > 0
            THEN
                SELECT CONTROLVALUE
                  INTO Q_ACTION_DESC
                  FROM ECONTROLVALUE
                 WHERE CONTROLNAME = 'BACKFLUSH';
            END IF;

            UPDATE ECONTROLVALUE
               SET CONTROLVALUE = Q_DATE_FROM || '~' || Q_DATE_TO,
                   LUPBY = Q_EMP_NO,
                   LUPDATE = SYSDATE
             WHERE CONTROLNAME = 'BACKFLUSH';

            INSERT INTO R_SYSTEM_LOG_T
                 VALUES ('BACKFLUSH',
                         'BACKFLUSH',
                         'BACKFLUSH ',
                         Q_DATE_FROM || '~' || Q_DATE_TO,
                         SYSDATE);

            Q_ACTION_DESC :=
                Q_ACTION_DESC || '--->' || Q_DATE_FROM || '~' || Q_DATE_TO;

            INSERT INTO SFISM4.R_MES_LOG (EMP_NO,
                                          PRG_NAME,
                                          IP_CLIENT,
                                          ACTION_TYPE,
                                          ACTION_DESC,
                                          TIME)
                 VALUES (Q_EMP_NO,
                         'CLOUD_MES_WEB',
                         Q_IP_CLIENT,
                         'WHS_LOCK_BACKFLUSH',
                         Q_ACTION_DESC,
                         SYSDATE);

            RES := 'OK SAVE';
    END CASE;
EXCEPTION
    WHEN Q_EXIT
    THEN
        ROLLBACK;
    WHEN OTHERS
    THEN
        RES :=
               'EXCEPTION AP.WHS_LOCK_BACKFLUSH: '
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
                     'WHS_LOCK_BACKFLUSH',
                     'DATA_JSON',
                     'JSON',
                     'WHS CONFIG',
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
