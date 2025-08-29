CREATE OR REPLACE PROCEDURE AP.SI_REWORK_SN (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     VARCHAR2,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    Q_IN_DATA       JSON;
    Q_ACTION        VARCHAR (20);

    Q_SN            SFCRUNTIME.MFWORKSTATUS.SYSSERIALNO%TYPE;
    Q_PACKED        SFCRUNTIME.MFWORKSTATUS.PACKED%TYPE;
    Q_SHIPPED       SFCRUNTIME.MFWORKSTATUS.SHIPPED%TYPE;
    Q_COMPLETED     SFCRUNTIME.MFWORKSTATUS.COMPLETED%TYPE;
    Q_NEXTEVENT     SFCRUNTIME.MFWORKSTATUS.NEXTEVENT%TYPE;
    Q_ROUTE_ID      SFCRUNTIME.MFWORKSTATUS.ROUTEID%TYPE;
    Q_STATION       VARCHAR (50);
    Q_EMP_NO        VARCHAR (20);
    Q_IP_CLIENT     VARCHAR2 (50);
    Q_ACTION_DESC   SFISM4.R_MES_LOG.ACTION_DESC%TYPE;
    Q_COUNT         NUMBER;
    Q_LANG          VARCHAR2 (20);
    Q_EXIT          EXCEPTION;
BEGIN
    RES := 'NG';
    Q_IN_DATA := JSON (IN_DATA);

    OPEN RES_TABLE FOR
        SELECT 'SI_REWORK_SN NO TABLE RETURN' MESSAGE FROM DUAL;

    CASE IN_EVENT
        WHEN 'SEARCH'
        THEN
            Q_ACTION := JSON_EXT.GET_STRING (Q_IN_DATA, 'ACTION');
            Q_LANG := JSON_EXT.GET_STRING (Q_IN_DATA, 'LANGUAGE');

            IF Q_ACTION = 'GET_SN_INFOR'
            THEN
                Q_SN := JSON_EXT.GET_STRING (Q_IN_DATA, 'SN');

                SELECT COUNT (*)
                  INTO Q_COUNT
                  FROM SFCRUNTIME.MFWORKSTATUS
                 WHERE SYSSERIALNO = Q_SN;

                IF Q_COUNT = 0
                THEN
                    RES := AP.FNC_GET_MESSAGE_BY_EC (Q_LANG, 'BTSSFC00006');
                    RAISE Q_EXIT;
                ELSE
                    SELECT PACKED,
                           SHIPPED,
                           COMPLETED,
                           NEXTEVENT
                      INTO Q_PACKED,
                           Q_SHIPPED,
                           Q_COMPLETED,
                           Q_NEXTEVENT
                      FROM SFCRUNTIME.MFWORKSTATUS
                     WHERE SYSSERIALNO = Q_SN;

                    IF Q_PACKED = 1
                    THEN
                        RES :=
                            AP.FNC_GET_MESSAGE_BY_EC (Q_LANG, 'BTSSFC00107');
                        RAISE Q_EXIT;
                    ELSIF Q_SHIPPED = 1
                    THEN
                        RES :=
                            AP.FNC_GET_MESSAGE_BY_EC (Q_LANG, 'BTSSFC00004');
                        RAISE Q_EXIT;
                    ELSIF Q_COMPLETED = 1 OR Q_NEXTEVENT = 'JOBFINISH'
                    THEN
                        RES :=
                            AP.FNC_GET_MESSAGE_BY_EC (Q_LANG, 'BTSSFC00007');
                        RAISE Q_EXIT;
                    ELSE
                        OPEN RES_TABLE FOR SELECT SYSSERIALNO,
                                                  WORKORDERNO,
                                                  BUILDNO,
                                                  ROUTEID,
                                                  PACKED,
                                                  PACKDATE,
                                                  COMPLETED,
                                                  COMPLETEDATE,
                                                  SHIPPED,
                                                  SHIPDATE,
                                                  REPAIRHELD,
                                                  CURRENTEVENT,
                                                  NEXTEVENT,
                                                  PRODUCTSTATUS,
                                                  LASTEDITBY,
                                                  LASTEDITDT,
                                                  LOCATION,
                                                  PRODUCTIONLINE
                                             FROM SFCRUNTIME.MFWORKSTATUS
                                            WHERE SYSSERIALNO = Q_SN;

                        RES := 'OK GET SN INFOR SUCCESS';
                    END IF;
                END IF;
            ELSIF Q_ACTION = 'GET_STATION'
            THEN
                Q_SN := JSON_EXT.GET_STRING (Q_IN_DATA, 'SN');

                OPEN RES_TABLE FOR
                      SELECT *
                        FROM SFCROUTEDEFB
                       WHERE     EVENTSEQNO <
                                 (SELECT EVENTSEQNO
                                    FROM SFCROUTEDEFB
                                   WHERE     EVENTPOINT IN
                                                 (SELECT DISTINCT NEXTEVENT
                                                    FROM MFWORKSTATUS
                                                   WHERE SYSSERIALNO = Q_SN)
                                         AND ROUTEID IN
                                                 (SELECT DISTINCT ROUTEID
                                                    FROM MFWORKSTATUS
                                                   WHERE SYSSERIALNO = Q_SN))
                             AND ROUTEID IN (SELECT DISTINCT ROUTEID
                                               FROM MFWORKSTATUS
                                              WHERE SYSSERIALNO = Q_SN)
                             AND BYPASSROUTE = '0'
                             AND VIRTUALSTATION = 'N'
                    ORDER BY 3;

                RES := 'OK GET_STATION';
            ELSE
                RES := 'NO ACTION, PLEASE CALL IT CHECK!';
                RAISE Q_EXIT;
            END IF;
        WHEN 'REWORK'
        THEN
            Q_SN := JSON_EXT.GET_STRING (Q_IN_DATA, 'SN');
            Q_ROUTE_ID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROUTE_ID');
            Q_STATION := JSON_EXT.GET_STRING (Q_IN_DATA, 'STATION');
            Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
            Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');

            SELECT COUNT (*)
              INTO Q_COUNT
              FROM SFCRUNTIME.MFSYSCSERIAL
             WHERE     SYSSERIALNO IN (SELECT SYSSERIALNO
                                         FROM MFWORKSTATUS
                                        WHERE SYSSERIALNO = Q_SN)
                   AND EVENTPOINT IN
                           (SELECT EVENTPOINT
                              FROM SFCROUTEDEFB
                             WHERE     ROUTEID = Q_ROUTE_ID
                                   AND EVENTSEQNO >=
                                       (SELECT EVENTSEQNO
                                          FROM SFCROUTEDEFB
                                         WHERE     ROUTEID = Q_ROUTE_ID
                                               AND EVENTPOINT = Q_STATION));

            Q_ACTION_DESC :=
                   Q_SN
                || ': DELETE '
                || Q_COUNT
                || ' KEYPART(S), ROUTEID: '
                || Q_ROUTE_ID;

            --DELETE KEYPART OF SN REWORK
            DELETE MFSYSCSERIAL
             WHERE     SYSSERIALNO IN (SELECT SYSSERIALNO
                                         FROM MFWORKSTATUS
                                        WHERE SYSSERIALNO = Q_SN)
                   AND EVENTPOINT IN
                           (SELECT EVENTPOINT
                              FROM SFCROUTEDEFB
                             WHERE     ROUTEID = Q_ROUTE_ID
                                   AND EVENTSEQNO >=
                                       (SELECT EVENTSEQNO
                                          FROM SFCROUTEDEFB
                                         WHERE     ROUTEID = Q_ROUTE_ID
                                               AND EVENTPOINT = Q_STATION));

            SELECT NEXTEVENT
              INTO Q_NEXTEVENT
              FROM SFCRUNTIME.MFWORKSTATUS
             WHERE SYSSERIALNO = Q_SN;

            Q_ACTION_DESC :=
                   Q_ACTION_DESC
                || ', OLD STATION: '
                || Q_NEXTEVENT
                || ', NEW STATION: '
                || Q_STATION;

            -- UPDATE R107
            UPDATE MFWORKSTATUS
               SET NEXTEVENT = Q_STATION,
                   LASTEDITDT = SYSDATE,
                   LASTEDITBY = Q_EMP_NO
             WHERE SYSSERIALNO = Q_SN;

            INSERT INTO SFISM4.R_MES_LOG (EMP_NO,
                                          PRG_NAME,
                                          IP_CLIENT,
                                          ACTION_TYPE,
                                          ACTION_DESC,
                                          TIME)
                 VALUES (Q_EMP_NO,
                         'CLOUD_MES_WEB',
                         Q_IP_CLIENT,
                         'REWORK_BY_SN',
                         Q_ACTION_DESC,
                         SYSDATE);

            RES := 'OK REWORK';
    END CASE;
EXCEPTION
    WHEN Q_EXIT
    THEN
        ROLLBACK;
    WHEN OTHERS
    THEN
        RES :=
               'EXCEPTION AP.REWORK_BY_SN:'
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
                     'SI_REWORK_SN',
                     'DATA_JSON',
                     'JSON',
                     'SI PROCESS',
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