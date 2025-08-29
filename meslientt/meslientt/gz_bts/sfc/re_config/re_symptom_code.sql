CREATE OR REPLACE PROCEDURE AP.RE_SYMPTOM_CODE (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     VARCHAR2,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    Q_IN_DATA         JSON;
    Q_ACTION          VARCHAR (20);
    Q_ROWID           VARCHAR (20);
    Q_EMP_NO          VARCHAR (20);
    Q_LANGUAGE        VARCHAR (20);
    Q_SYMPTOM_NAME    SFCCONFIG.SFCFAILURESYMPTOMINFO.SYMPTOMNAME%TYPE;
    Q_SYMPTOM_DESC1   SFCCONFIG.SFCFAILURESYMPTOMINFO.SYMPTOMDESC1%TYPE;
    Q_SYMPTOM_DESC2   SFCCONFIG.SFCFAILURESYMPTOMINFO.SYMPTOMDESC2%TYPE;
    Q_COUNT           NUMBER;
    Q_IP_CLIENT       SFISM4.R_MES_LOG.IP_CLIENT%TYPE;
    Q_ACTION_DESC     SFISM4.R_MES_LOG.ACTION_DESC%TYPE;
    Q_EXIT            EXCEPTION;
BEGIN
    RES := 'NG';
    Q_IN_DATA := JSON (IN_DATA);

    OPEN RES_TABLE FOR SELECT 'RE_SYMPTOM_CODE NO TABLE RETURN' MESSAGE FROM DUAL;

    CASE IN_EVENT
        WHEN 'FAILURE_CODE_SEARCH'
        THEN
            Q_ACTION := JSON_EXT.GET_STRING (Q_IN_DATA, 'ACTION');

            IF Q_ACTION IS NULL
            THEN
                RES := 'NO ACTION FAILURE_CODE_SEARCH';
                RAISE Q_EXIT;
            ELSIF Q_ACTION = 'ALL'
            THEN
                OPEN RES_TABLE FOR   SELECT A.*, ROWIDTOCHAR (ROWID) ACTION
                                       FROM SFCCONFIG.SFCFAILURESYMPTOMINFO A
                                      WHERE ROWNUM <= 500
                                   ORDER BY A.LASTEDITDT DESC;
            ELSIF Q_ACTION = 'ROWID'
            THEN
                Q_ROWID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROWID');

                OPEN RES_TABLE FOR
                    SELECT A.SYMPTOMNAME, A.SYMPTOMDESC1, A.SYMPTOMDESC2
                      FROM SFCCONFIG.SFCFAILURESYMPTOMINFO A
                     WHERE ROWID = Q_ROWID;
            ELSIF Q_ACTION = 'SEARCH_ONE'
            THEN
                Q_SYMPTOM_NAME :=
                    JSON_EXT.GET_STRING (Q_IN_DATA, 'SYMPTOM_NAME');

                OPEN RES_TABLE FOR
                      SELECT A.*, ROWIDTOCHAR (ROWID) ACTION
                        FROM SFCCONFIG.SFCFAILURESYMPTOMINFO A
                       WHERE     A.SYMPTOMNAME = Q_SYMPTOM_NAME
                    ORDER BY A.LASTEDITDT DESC;
            END IF;

            RES := 'OK FAILURE_CODE_SEARCH';
        WHEN 'FAILURE_CODE_UPDATE'
        THEN
            Q_SYMPTOM_DESC1 :=
                JSON_EXT.GET_STRING (Q_IN_DATA, 'SYMPTOM_DESC1');
            Q_SYMPTOM_DESC2 :=
                JSON_EXT.GET_STRING (Q_IN_DATA, 'SYMPTOM_DESC2');
            Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
            Q_ROWID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROWID');
            Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');

            SELECT SYMPTOMNAME || ': ' || SYMPTOMDESC1 || ';' || SYMPTOMDESC2
              INTO Q_ACTION_DESC
              FROM SFCCONFIG.SFCFAILURESYMPTOMINFO
             WHERE ROWID = Q_ROWID;

            UPDATE SFCCONFIG.SFCFAILURESYMPTOMINFO
               SET SYMPTOMDESC1 = Q_SYMPTOM_DESC1,
                   SYMPTOMDESC2 = Q_SYMPTOM_DESC2,
                   LASTEDITBY = Q_EMP_NO,
                   LASTEDITDT = SYSDATE
             WHERE ROWID = Q_ROWID;

            Q_ACTION_DESC :=
                   Q_ACTION_DESC
                || '==>'
                || Q_SYMPTOM_DESC1
                || ';'
                || Q_SYMPTOM_DESC2;

            INSERT INTO SFISM4.R_MES_LOG (EMP_NO,
                                          PRG_NAME,
                                          IP_CLIENT,
                                          ACTION_TYPE,
                                          ACTION_DESC,
                                          TIME)
                 VALUES (Q_EMP_NO,
                         'CLOUD_MES_WEB',
                         Q_IP_CLIENT,
                         'RE_SYMPTOM_CODE_UPDATE',
                         Q_ACTION_DESC,
                         SYSDATE);

            RES := 'OK FAILURE_CODE_UPDATE';
        WHEN 'FAILURE_CODE_INSERT'
        THEN
            Q_SYMPTOM_NAME := JSON_EXT.GET_STRING (Q_IN_DATA, 'SYMPTOM_NAME');
            Q_SYMPTOM_DESC1 :=
                JSON_EXT.GET_STRING (Q_IN_DATA, 'SYMPTOM_DESC1');
            Q_SYMPTOM_DESC2 :=
                JSON_EXT.GET_STRING (Q_IN_DATA, 'SYMPTOM_DESC2');
            Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
            Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');
            Q_LANGUAGE := JSON_EXT.GET_STRING (Q_IN_DATA, 'LANGUAGE');

            SELECT COUNT (*)
              INTO Q_COUNT
              FROM SFCCONFIG.SFCFAILURESYMPTOMINFO
             WHERE SYMPTOMNAME = Q_SYMPTOM_NAME;

            IF Q_COUNT > 0
            THEN
                RES :=
                    AP.FNC_GET_MESSAGE_BY_EC(Q_LANGUAGE, 'BTSSFC00084');
            ELSE
                Q_ACTION_DESC :=
                       Q_SYMPTOM_NAME
                    || ';'
                    || Q_SYMPTOM_DESC1
                    || ';'
                    || Q_SYMPTOM_DESC2;

                INSERT INTO SFCCONFIG.SFCFAILURESYMPTOMINFO (SYMPTOMNAME,
                                                             SYMPTOMDESC1,
                                                             SYMPTOMDESC2,
                                                             LASTEDITBY,
                                                             LASTEDITDT)
                     VALUES (Q_SYMPTOM_NAME,
                             Q_SYMPTOM_DESC1,
                             Q_SYMPTOM_DESC2,
                             Q_EMP_NO,
                             SYSDATE);

                INSERT INTO SFISM4.R_MES_LOG (EMP_NO,
                                              PRG_NAME,
                                              IP_CLIENT,
                                              ACTION_TYPE,
                                              ACTION_DESC,
                                              TIME)
                     VALUES (Q_EMP_NO,
                             'CLOUD_MES_WEB',
                             Q_IP_CLIENT,
                             'RE_SYMPTOM_CODE_INSERT',
                             Q_ACTION_DESC,
                             SYSDATE);

                RES := 'OK FAILURE_CODE_INSERT';
            END IF;
        WHEN 'FAILURE_CODE_DELETE'
        THEN
            Q_ROWID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROWID');
            Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
            Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');

            SELECT    SYMPTOMNAME
                   || ';'
                   || SYMPTOMDESC1
                   || ';'
                   || SYMPTOMDESC2
                   || ';'
                   || LASTEDITBY
                   || ';'
                   || LASTEDITDT
              INTO Q_ACTION_DESC
              FROM SFCCONFIG.SFCFAILURESYMPTOMINFO
             WHERE ROWID = Q_ROWID;

            DELETE SFCCONFIG.SFCFAILURESYMPTOMINFO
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
                         'RE_SYMPTOM_CODE_DELETE',
                         Q_ACTION_DESC,
                         SYSDATE);

            RES := 'OK FAILURE_CODE_DELETE';
        ELSE
            RES := 'NO EVENT, PLEASE CALL IT CHECK!';
            RAISE Q_EXIT;
    END CASE;
EXCEPTION
    WHEN Q_EXIT
    THEN
        ROLLBACK;
    WHEN OTHERS
    THEN
        RES :=
               'EXCEPTION IN AP.RE_SYMPTOM_CODE:'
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
                     'RE_SYMPTOM_CODE',
                     'DATA_JSON',
                     'JSON',
                     'RE CONFIG',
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

