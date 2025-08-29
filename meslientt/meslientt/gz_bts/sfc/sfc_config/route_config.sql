CREATE OR REPLACE PROCEDURE AP.ROUTE_CONFIG (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     VARCHAR2,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    Q_IN_DATA            JSON;
    Q_ACTION             VARCHAR (20);
    Q_ROWID              VARCHAR (50);
    Q_EMP_NO             VARCHAR (20);
    Q_IP_CLIENT          VARCHAR (50);
    Q_ACTION_DESC        SFISM4.R_MES_LOG.ACTION_DESC%TYPE;
    Q_COUNT              NUMBER;

    Q_ROUTE_ID           SFCCONFIG.SFCROUTEDEFB.ROUTEID%TYPE;
    Q_NEW_ROUTE_ID       SFCCONFIG.SFCROUTEDEFB.ROUTEID%TYPE;
    Q_EVENT_POINT        SFCCONFIG.SFCROUTEDEFB.EVENTPOINT%TYPE;
    Q_EVENT_SEQNO        SFCCONFIG.SFCROUTEDEFB.EVENTSEQNO%TYPE;
    Q_EVENT_FEATURE      SFCCONFIG.SFCROUTEDEFB.EVENTFEATURE%TYPE;
    Q_EVENT_DESC         SFCCONFIG.SFCROUTEDEFB.EVENTDESC%TYPE;
    Q_BY_PASS            SFCCONFIG.SFCROUTEDEFB.BYPASSROUTE%TYPE;
    Q_NEXT_EVENT_POINT   SFCCONFIG.SFCROUTEDEFB.NEXTEVENTPOINT%TYPE;
    Q_RR_EVENT_POINT     SFCCONFIG.SFCROUTEDEFB.RREVENTPOINT%TYPE;
    Q_NOT_CHECK_FINISH   SFCCONFIG.SFCROUTEDEFB.NOTCHECKFINISH%TYPE;
    Q_VIRTUAL_STATION    SFCCONFIG.SFCROUTEDEFB.VIRTUALSTATION%TYPE;

    Q_STATION_DELETE     VARCHAR (500);
    Q_COMMA_POSITION     NUMBER;

    Q_EXIT               EXCEPTION;
BEGIN
    RES := 'NG';
    Q_IN_DATA := JSON (IN_DATA);

    OPEN RES_TABLE FOR SELECT 'NO TABLE RETURN' MESSAGE FROM DUAL;

    CASE IN_EVENT
        WHEN 'SEARCH_ROUTE'
        THEN
            Q_ACTION := JSON_EXT.GET_STRING (Q_IN_DATA, 'ACTION');

            IF (Q_ACTION = 'ALL_ROUTE_ID')
            THEN
                OPEN RES_TABLE FOR SELECT DISTINCT ROUTEID
                                     FROM SFCCONFIG.SFCROUTEDEFB;
            ELSIF Q_ACTION = 'BY_ROUTE_ID'
            THEN
                Q_ROUTE_ID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROUTE_ID');

                OPEN RES_TABLE FOR   SELECT ROUTEID,
                                            EVENTPOINT,
                                            EVENTSEQNO,
                                            EVENTFEATURE,
                                            EVENTDESC,
                                            BYPASSROUTE,
                                            NEXTEVENTPOINT,
                                            NOTCHECKFINISH,
                                            RREVENTPOINT,
                                            VIRTUALSTATION
                                       FROM SFCCONFIG.SFCROUTEDEFB
                                      WHERE ROUTEID = Q_ROUTE_ID
                                   ORDER BY EVENTSEQNO;
            ELSIF Q_ACTION = 'ALL_STATION'
            THEN
                OPEN RES_TABLE FOR   SELECT DISTINCT EVENTPOINT
                                       FROM SFCROUTEDEFB
                                   ORDER BY EVENTPOINT;
            ELSIF Q_ACTION = 'SEARCH_STATION_INFOR'
            THEN
                Q_ROUTE_ID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROUTE_ID');
                Q_EVENT_POINT :=
                    JSON_EXT.GET_STRING (Q_IN_DATA, 'EVENT_POINT');

                OPEN RES_TABLE FOR
                    SELECT ROUTEID,
                           EVENTPOINT,
                           EVENTSEQNO,
                           EVENTFEATURE,
                           EVENTDESC,
                           RREVENTPOINT,
                           NOTCHECKFINISH
                      FROM SFCROUTEDEFB
                     WHERE     ROUTEID = Q_ROUTE_ID
                           AND EVENTPOINT = Q_EVENT_POINT
                           AND ROWNUM = 1;
            ELSE
                RES := 'NO ACTION IN EVENT SEARCH_ROUTE';
            END IF;

            RES := 'OK SEARCH_ROUTE';
        WHEN 'DELETE_ROUTE'
        THEN
            Q_ROUTE_ID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROUTE_ID');
            Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
            Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');

            DELETE SFCCONFIG.SFCROUTEDEFB
             WHERE ROUTEID = Q_ROUTE_ID;

            INSERT INTO SFISM4.R_MES_LOG (EMP_NO,
                                          PRG_NAME,
                                          IP_CLIENT,
                                          ACTION_TYPE,
                                          ACTION_DESC,
                                          TIME)
                 VALUES (Q_EMP_NO,
                         'CLOUD_MES_WEB',
                         Q_IP_CLIENT,
                         'ROUTE_CONFIG_DELETE',
                         Q_ROUTE_ID,
                         SYSDATE);

            RES := 'OK DELETE_ROUTE';
        WHEN 'COPY_ROUTE'
        THEN
            Q_ROUTE_ID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROUTE_ID');
            Q_NEW_ROUTE_ID := JSON_EXT.GET_STRING (Q_IN_DATA, 'NEW_ROUTE_ID');
            Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
            Q_ACTION_DESC := Q_ROUTE_ID || '-->' || Q_NEW_ROUTE_ID;

            INSERT INTO SFCCONFIG.SFCROUTEDEFB
                SELECT Q_NEW_ROUTE_ID     AS ROUTEID,
                       EVENTPOINT,
                       EVENTSEQNO,
                       EVENTFEATURE,
                       EVENTDESC,
                       ADDINDATE,
                       ADDINBY,
                       BYPASSROUTE,
                       COLLECTCOUNT,
                       DISABLED,
                       NEXTEVENTPOINT,
                       PRIOREVENTPOINT,
                       SCRIPTUPLOAD,
                       FAILCODEUPLOAD,
                       FROMEVENTPOINT,
                       REALFAILCODE,
                       NOSTATUSCHECK,
                       RREVENTPOINT,
                       LASTEDITBY,
                       LASTEDITDT,
                       NOTCHECKFINISH,
                       PASSONLY,
                       AUTOPASSBYTESTCHECKDATA,
                       VIRTUALSTATION
                  FROM SFCCONFIG.SFCROUTEDEFB
                 WHERE ROUTEID = Q_ROUTE_ID;

            INSERT INTO SFISM4.R_MES_LOG (EMP_NO,
                                          PRG_NAME,
                                          IP_CLIENT,
                                          ACTION_TYPE,
                                          ACTION_DESC,
                                          TIME)
                 VALUES (Q_EMP_NO,
                         'CLOUD_MES_WEB',
                         Q_IP_CLIENT,
                         'ROUTE_CONFIG_COPY',
                         Q_ACTION_DESC,
                         SYSDATE);

            RES := 'OK COPY_ROUTE';
        WHEN 'SAVE_STATION'
        THEN
            Q_ROUTE_ID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROUTE_ID');
            Q_EVENT_POINT := JSON_EXT.GET_STRING (Q_IN_DATA, 'EVENT_POINT');
            Q_EVENT_SEQNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EVENT_SEQNO');
            Q_EVENT_FEATURE :=
                JSON_EXT.GET_STRING (Q_IN_DATA, 'EVENT_FEATURE');
            Q_BY_PASS := JSON_EXT.GET_STRING (Q_IN_DATA, 'BY_PASS');
            Q_EVENT_DESC := JSON_EXT.GET_STRING (Q_IN_DATA, 'EVENT_DESC');
            Q_NEXT_EVENT_POINT :=
                JSON_EXT.GET_STRING (Q_IN_DATA, 'NEXT_EVENT_POINT');
            Q_RR_EVENT_POINT :=
                JSON_EXT.GET_STRING (Q_IN_DATA, 'RR_EVENT_POINT');
            Q_NOT_CHECK_FINISH :=
                JSON_EXT.GET_STRING (Q_IN_DATA, 'NOT_CHECK_FINISH');
            Q_VIRTUAL_STATION :=
                JSON_EXT.GET_STRING (Q_IN_DATA, 'VIRTUAL_STATION');
            Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
            Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');
            Q_ACTION_DESC := '';

            --DELETE EXIST ROUTE ID
            SELECT COUNT (*)
              INTO Q_COUNT
              FROM SFCCONFIG.SFCROUTEDEFB
             WHERE ROUTEID = Q_ROUTE_ID AND EVENTPOINT = Q_EVENT_POINT;

            IF Q_COUNT > 0
            THEN
                SELECT    ROUTEID
                       || ';'
                       || EVENTPOINT
                       || ';'
                       || EVENTSEQNO
                       || ';'
                       || EVENTFEATURE
                       || ';'
                       || EVENTDESC
                       || ';'
                       || ADDINDATE
                       || ';'
                       || ADDINBY
                       || ';'
                       || BYPASSROUTE
                       || ';'
                       || COLLECTCOUNT
                       || ';'
                       || DISABLED
                       || ';'
                       || NEXTEVENTPOINT
                       || ';'
                       || SCRIPTUPLOAD
                       || ';'
                       || FAILCODEUPLOAD
                       || ';'
                       || REALFAILCODE
                       || ';'
                       || NOSTATUSCHECK
                       || ';'
                       || RREVENTPOINT
                       || ';'
                       || LASTEDITBY
                       || ';'
                       || LASTEDITDT
                       || ';'
                       || NOTCHECKFINISH
                       || ';'
                       || PASSONLY
                       || ';'
                       || AUTOPASSBYTESTCHECKDATA
                       || ';'
                       || VIRTUALSTATION
                  INTO Q_ACTION_DESC
                  FROM SFCCONFIG.SFCROUTEDEFB
                 WHERE ROUTEID = Q_ROUTE_ID AND EVENTPOINT = Q_EVENT_POINT;

                DELETE SFCCONFIG.SFCROUTEDEFB
                 WHERE ROUTEID = Q_ROUTE_ID AND EVENTPOINT = Q_EVENT_POINT;
            ELSE
                Q_ACTION_DESC := 'ADD NEW';
            END IF;

            --NEW DATA
            Q_ACTION_DESC :=
                   Q_ACTION_DESC
                || ' => '
                || Q_ROUTE_ID
                || ';'
                || Q_EVENT_POINT
                || ';'
                || Q_EVENT_SEQNO
                || ';'
                || Q_EVENT_FEATURE
                || ';'
                || Q_EVENT_DESC
                || ';'
                || SYSDATE
                || ';'
                || Q_EMP_NO
                || ';'
                || Q_BY_PASS
                || ';1;0;'
                || Q_NEXT_EVENT_POINT
                || ';0;0;0;0;'
                || Q_RR_EVENT_POINT
                || ';'
                || Q_EMP_NO
                || ';'
                || SYSDATE
                || ';'
                || Q_NOT_CHECK_FINISH
                || ';0;0;'
                || Q_VIRTUAL_STATION;

            INSERT INTO SFCCONFIG.SFCROUTEDEFB (ROUTEID,
                                                EVENTPOINT,
                                                EVENTSEQNO,
                                                EVENTFEATURE,
                                                EVENTDESC,
                                                ADDINDATE,
                                                ADDINBY,
                                                BYPASSROUTE,
                                                COLLECTCOUNT,
                                                DISABLED,
                                                NEXTEVENTPOINT,
                                                SCRIPTUPLOAD,
                                                FAILCODEUPLOAD,
                                                REALFAILCODE,
                                                NOSTATUSCHECK,
                                                RREVENTPOINT,
                                                LASTEDITBY,
                                                LASTEDITDT,
                                                NOTCHECKFINISH,
                                                PASSONLY,
                                                AUTOPASSBYTESTCHECKDATA,
                                                VIRTUALSTATION)
                 VALUES (Q_ROUTE_ID,
                         Q_EVENT_POINT,
                         Q_EVENT_SEQNO,
                         Q_EVENT_FEATURE,
                         Q_EVENT_DESC,
                         SYSDATE,
                         Q_EMP_NO,
                         Q_BY_PASS,
                         1,
                         0,
                         Q_NEXT_EVENT_POINT,
                         0,
                         0,
                         0,
                         0,
                         Q_RR_EVENT_POINT,
                         Q_EMP_NO,
                         SYSDATE,
                         Q_NOT_CHECK_FINISH,
                         0,
                         0,
                         Q_VIRTUAL_STATION);

            INSERT INTO SFISM4.R_MES_LOG (EMP_NO,
                                          PRG_NAME,
                                          IP_CLIENT,
                                          ACTION_TYPE,
                                          ACTION_DESC,
                                          TIME)
                 VALUES (Q_EMP_NO,
                         'CLOUD_MES_WEB',
                         Q_IP_CLIENT,
                         'ROUTE_CONFIG_SAVE_STATION',
                         Q_ACTION_DESC,
                         SYSDATE);

            RES := 'OK SAVE_STATION';
        WHEN 'DELETE_OLD_STATION'
        THEN
            Q_ROUTE_ID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROUTE_ID');
            Q_STATION_DELETE :=
                JSON_EXT.GET_STRING (Q_IN_DATA, 'OLD_STATION');
            Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
            Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');
            Q_COMMA_POSITION := INSTR (Q_STATION_DELETE, ',');

            IF Q_COMMA_POSITION > 0
            THEN
                FOR I IN 1 .. REGEXP_COUNT (Q_STATION_DELETE, ',') + 1
                LOOP
                    Q_EVENT_POINT :=
                        REGEXP_SUBSTR (Q_STATION_DELETE,
                                       '[^,]+',
                                       1,
                                       I);

                    SELECT COUNT (*)
                      INTO Q_COUNT
                      FROM SFCCONFIG.SFCROUTEDEFB
                     WHERE     ROUTEID = Q_ROUTE_ID
                           AND EVENTPOINT = Q_EVENT_POINT;

                    IF Q_COUNT > 0
                    THEN
                        DELETE FROM
                            SFCCONFIG.SFCROUTEDEFB
                              WHERE     ROUTEID = Q_ROUTE_ID
                                    AND EVENTPOINT = Q_EVENT_POINT;
                    END IF;
                END LOOP;

                RES := Q_EVENT_POINT;
            ELSE
                SELECT COUNT (*)
                  INTO Q_COUNT
                  FROM SFCCONFIG.SFCROUTEDEFB
                 WHERE ROUTEID = Q_ROUTE_ID AND EVENTPOINT = Q_STATION_DELETE;

                IF Q_COUNT > 0
                THEN
                    DELETE FROM
                        SFCCONFIG.SFCROUTEDEFB
                          WHERE     ROUTEID = Q_ROUTE_ID
                                AND EVENTPOINT = Q_STATION_DELETE;
                END IF;
            END IF;

            INSERT INTO SFISM4.R_MES_LOG (EMP_NO,
                                          PRG_NAME,
                                          IP_CLIENT,
                                          ACTION_TYPE,
                                          ACTION_DESC,
                                          TIME)
                 VALUES (Q_EMP_NO,
                         'CLOUD_MES_WEB',
                         Q_IP_CLIENT,
                         'ROUTE_CONFIG_DELETE_OLD_STATION',
                         Q_STATION_DELETE,
                         SYSDATE);

            RES := 'OK DELETE_OLD_STATION';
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
        RES := 'EXCEPTION AP.ROUTE_CONFIG: ' || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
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
                     'ROUTE_CONFIG',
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