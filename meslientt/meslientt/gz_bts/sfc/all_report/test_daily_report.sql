CREATE OR REPLACE PROCEDURE AP.TEST_DAILY_REPORT (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     VARCHAR2,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    Q_IN_DATA         JSON;
    Q_STATION         VARCHAR2 (20);
    Q_PERIOD          VARCHAR2 (10);
    Q_DATE            VARCHAR2 (50);
    Q_SKUNO           SFCCONFIG.SFCCODELIKE.SKUNO%TYPE;
    Q_WO              SFCRUNTIME.MFWORKORDER.WORKORDERNO%TYPE;
    Q_POST_DATE       SFCRUNTIME.SFCYIELDRATEDETAIL.POSTDATE%TYPE;
    Q_TYPE            VARCHAR2 (20);
    Q_DAY             VARCHAR (2);
    Q_MONTH           VARCHAR (2);
    Q_YEAR            VARCHAR (4);
    Q_STRQUERY        CLOB;
    Q_NUMBER_PERIOD   NUMBER; 
    Q_ACTION          VARCHAR2 (100);   
    Q_EXIT            EXCEPTION;
BEGIN
    RES := 'NG';
    Q_IN_DATA := JSON (IN_DATA);

    OPEN RES_TABLE FOR SELECT 'NO TABLE RETURN' MESSAGE FROM DUAL;

    CASE IN_EVENT
        WHEN 'SEARCH'
        THEN
            Q_ACTION := JSON_EXT.GET_STRING (Q_IN_DATA, 'ACTION');

            CASE Q_ACTION
                WHEN 'GET_ALL_SKUNO'
                THEN
                    OPEN RES_TABLE FOR SELECT DISTINCT SKUNO
                                         FROM SFCCONFIG.SFCCODELIKE;
                ELSE
                    RES := 'NO ACTION IN EVENT SEARCH, PLEASE CALL IT CHECK!';
                    RAISE Q_EXIT;
            END CASE;

            RES := 'OK SEARCH';
        WHEN 'SEARCH_DATA_PASS'
        THEN
            Q_STATION := JSON_EXT.GET_STRING (Q_IN_DATA, 'STATION');
            Q_PERIOD := JSON_EXT.GET_STRING (Q_IN_DATA, 'PERIOD');
            Q_SKUNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SKUNO');
            Q_DATE := JSON_EXT.GET_STRING (Q_IN_DATA, 'DATE');
            Q_TYPE := JSON_EXT.GET_STRING (Q_IN_DATA, 'TYPE');

            CASE Q_TYPE
                WHEN 'FRESH'
                THEN
                    CASE
                        WHEN Q_PERIOD = '7' OR Q_PERIOD = '30'
                        THEN
                            Q_NUMBER_PERIOD := TO_NUMBER (Q_PERIOD);
                            Q_STRQUERY :=
                                   'WITH TOTAL_DATA AS (  SELECT A.SKUNO,C.CODENAME,B.EVENTPOINT STATION FROM R105 A JOIN SFCRUNTIME.SFCYIELDRATEDETAIL B ON A.WORKORDERNO = B.WORKORDERNO JOIN SFCCODELIKE C ON A.SKUNO = C.SKUNO WHERE     TO_CHAR (POSTDATE) >= TO_CHAR (SYSDATE - '
                                || (Q_NUMBER_PERIOD - 1)
                                || ',''YYYY-MM-DD'') AND EVENTPOINT = '''
                                || Q_STATION
                                || ''' AND TOTALFRESHBUILD > 0 GROUP BY A.SKUNO, C.CODENAME,  B.EVENTPOINT ORDER BY A.SKUNO)';


                            FOR Q_INDEX IN 0 .. Q_NUMBER_PERIOD - 1
                            LOOP
                                BEGIN
                                    Q_STRQUERY :=
                                           Q_STRQUERY
                                        || ', DAY'
                                        || (Q_NUMBER_PERIOD - Q_INDEX)
                                        || '_DATA AS (SELECT A.SKUNO, ROUND ((SUM (B.TOTALFRESHPASS) * 100 / SUM (B.TOTALFRESHBUILD)), 2) || ''%''  PASS FROM R105 A JOIN SFCRUNTIME.SFCYIELDRATEDETAIL B ON A.WORKORDERNO = B.WORKORDERNO JOIN SFCCODELIKE C ON A.SKUNO = C.SKUNO WHERE TO_CHAR (POSTDATE) = TO_CHAR (SYSDATE - '
                                        || (Q_INDEX)
                                        || ',''YYYY-MM-DD'')  AND EVENTPOINT = '''
                                        || Q_STATION
                                        || ''' AND B.TOTALFRESHBUILD > 0 GROUP BY A.SKUNO ORDER BY A.SKUNO)';
                                EXCEPTION
                                    WHEN OTHERS
                                    THEN
                                        RES :=
                                            DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
                                        RAISE Q_EXIT;
                                END;
                            END LOOP;

                            Q_STRQUERY :=
                                   Q_STRQUERY
                                || ' SELECT A.CODENAME,A.SKUNO,A.STATION';

                            FOR Q_INDEX IN 1 .. Q_NUMBER_PERIOD
                            LOOP
                                Q_STRQUERY :=
                                       Q_STRQUERY
                                    || ',D'
                                    || Q_INDEX
                                    || '.PASS DAY'
                                    || Q_INDEX;
                            END LOOP;

                            Q_STRQUERY := Q_STRQUERY || ' FROM TOTAL_DATA A ';

                            FOR Q_INDEX IN 1 .. Q_NUMBER_PERIOD
                            LOOP
                                Q_STRQUERY :=
                                       Q_STRQUERY
                                    || 'FULL JOIN DAY'
                                    || Q_INDEX
                                    || '_DATA D'
                                    || Q_INDEX
                                    || ' ON A.SKUNO = D'
                                    || Q_INDEX
                                    || '.SKUNO ';
                            END LOOP;

                            IF Q_SKUNO = 'ALL'
                            THEN
                                Q_STRQUERY :=
                                       Q_STRQUERY
                                    || ' GROUP BY A.CODENAME,A.SKUNO,A.STATION';
                            ELSE
                                Q_STRQUERY :=
                                       Q_STRQUERY
                                    || ' WHERE A.SKUNO = '''
                                    || Q_SKUNO
                                    || ''' GROUP BY A.CODENAME,A.SKUNO,A.STATION';
                            END IF;

                            FOR Q_INDEX IN 1 .. Q_NUMBER_PERIOD
                            LOOP
                                Q_STRQUERY :=
                                    Q_STRQUERY || ',D' || Q_INDEX || '.PASS ';
                            END LOOP;

                            Q_STRQUERY := Q_STRQUERY || ' ORDER BY A.SKUNO';

                            --RES:= Q_STRQUERY;
                            --RAISE Q_EXIT;

                            OPEN RES_TABLE FOR Q_STRQUERY;
                        ELSE
                            Q_STRQUERY :=
                                'SELECT A.SKUNO,
                                           C.CODENAME,
                                            B.EVENTPOINT    STATION,
                                            ROUND (
                                                (  SUM (B.TOTALFRESHPASS)
                                                 * 100
                                                 / SUM (B.TOTALFRESHBUILD)),
                                                2)
                                            || ''%''          DAY1
                                            FROM R105 A
                                         JOIN SFCRUNTIME.SFCYIELDRATEDETAIL B
                                             ON A.WORKORDERNO = B.WORKORDERNO
                                         JOIN SFCCODELIKE C ON A.SKUNO = C.SKUNO
                                            WHERE TO_CHAR (POSTDATE) = ';

                            IF Q_PERIOD = 'NOW'
                            THEN
                                Q_STRQUERY :=
                                       Q_STRQUERY
                                    || ' TO_CHAR (SYSDATE, ''YYYY-MM-DD'')';
                            ELSIF Q_PERIOD = '1'
                            THEN
                                Q_STRQUERY :=
                                    Q_STRQUERY || '''' || Q_DATE || '''';
                            END IF;

                            IF Q_SKUNO = 'ALL'
                            THEN
                                Q_STRQUERY :=
                                       Q_STRQUERY
                                    || ' AND EVENTPOINT = '''
                                    || Q_STATION
                                    || ''' AND TOTALFRESHBUILD > 0
                                    GROUP BY A.SKUNO, C.CODENAME, B.EVENTPOINT
                                    ORDER BY A.SKUNO ';
                            ELSE
                                Q_STRQUERY :=
                                       Q_STRQUERY
                                    || ' AND EVENTPOINT = '''
                                    || Q_STATION
                                    || ''' AND TOTALFRESHBUILD > 0
                                 AND A.SKUNO = '''
                                    || Q_SKUNO
                                    || ''' GROUP BY A.SKUNO, C.CODENAME, B.EVENTPOINT
                                 ORDER BY A.SKUNO';
                            END IF;

                            OPEN RES_TABLE FOR Q_STRQUERY;
                    END CASE;
                ELSE
                    CASE
                        WHEN Q_PERIOD = '7' OR Q_PERIOD = '30'
                        THEN
                            Q_NUMBER_PERIOD := TO_NUMBER (Q_PERIOD);
                            Q_STRQUERY :=
                                   'WITH TOTAL_DATA AS (  SELECT A.SKUNO,C.CODENAME,B.EVENTPOINT STATION FROM R105 A JOIN SFCRUNTIME.SFCYIELDRATEDETAIL B ON A.WORKORDERNO = B.WORKORDERNO JOIN SFCCODELIKE C ON A.SKUNO = C.SKUNO WHERE     TO_CHAR (POSTDATE) >= TO_CHAR (SYSDATE - '
                                || (Q_NUMBER_PERIOD - 1)
                                || ',''YYYY-MM-DD'') AND EVENTPOINT = '''
                                || Q_STATION
                                || ''' AND TOTALREWORKBUILD > 0 GROUP BY A.SKUNO, C.CODENAME,  B.EVENTPOINT ORDER BY A.SKUNO)';


                            FOR Q_INDEX IN 0 .. Q_NUMBER_PERIOD - 1
                            LOOP
                                BEGIN
                                    Q_STRQUERY :=
                                           Q_STRQUERY
                                        || ', DAY'
                                        || (Q_NUMBER_PERIOD - Q_INDEX)
                                        || '_DATA AS (SELECT A.SKUNO, ROUND ((SUM (B.TOTALREWORKPASS) * 100 / SUM (B.TOTALREWORKBUILD)), 2) || ''%''  PASS FROM R105 A JOIN SFCRUNTIME.SFCYIELDRATEDETAIL B ON A.WORKORDERNO = B.WORKORDERNO JOIN SFCCODELIKE C ON A.SKUNO = C.SKUNO WHERE TO_CHAR (POSTDATE) = TO_CHAR (SYSDATE - '
                                        || (Q_INDEX)
                                        || ',''YYYY-MM-DD'')  AND EVENTPOINT = '''
                                        || Q_STATION
                                        || ''' AND B.TOTALREWORKBUILD > 0 GROUP BY A.SKUNO ORDER BY A.SKUNO)';
                                EXCEPTION
                                    WHEN OTHERS
                                    THEN
                                        RES :=
                                            DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
                                        RAISE Q_EXIT;
                                END;
                            END LOOP;

                            Q_STRQUERY :=
                                   Q_STRQUERY
                                || ' SELECT A.CODENAME,A.SKUNO,A.STATION';

                            FOR Q_INDEX IN 1 .. Q_NUMBER_PERIOD
                            LOOP
                                Q_STRQUERY :=
                                       Q_STRQUERY
                                    || ',D'
                                    || Q_INDEX
                                    || '.PASS DAY'
                                    || Q_INDEX;
                            END LOOP;

                            Q_STRQUERY := Q_STRQUERY || ' FROM TOTAL_DATA A ';

                            FOR Q_INDEX IN 1 .. Q_NUMBER_PERIOD
                            LOOP
                                Q_STRQUERY :=
                                       Q_STRQUERY
                                    || 'FULL JOIN DAY'
                                    || Q_INDEX
                                    || '_DATA D'
                                    || Q_INDEX
                                    || ' ON A.SKUNO = D'
                                    || Q_INDEX
                                    || '.SKUNO ';
                            END LOOP;

                            IF Q_SKUNO = 'ALL'
                            THEN
                                Q_STRQUERY :=
                                       Q_STRQUERY
                                    || ' GROUP BY A.CODENAME,A.SKUNO,A.STATION';
                            ELSE
                                Q_STRQUERY :=
                                       Q_STRQUERY
                                    || ' WHERE A.SKUNO = '''
                                    || Q_SKUNO
                                    || ''' GROUP BY A.CODENAME,A.SKUNO,A.STATION';
                            END IF;

                            FOR Q_INDEX IN 1 .. Q_NUMBER_PERIOD
                            LOOP
                                Q_STRQUERY :=
                                    Q_STRQUERY || ',D' || Q_INDEX || '.PASS ';
                            END LOOP;

                            Q_STRQUERY := Q_STRQUERY || ' ORDER BY A.SKUNO';

                            --RES:= Q_STRQUERY;
                            --RAISE Q_EXIT;

                            OPEN RES_TABLE FOR Q_STRQUERY;
                        ELSE
                            Q_STRQUERY :=
                                'SELECT A.SKUNO,
                                           C.CODENAME,
                                            B.EVENTPOINT    STATION,
                                            ROUND (
                                                (  SUM (B.TOTALREWORKPASS)
                                                 * 100
                                                 / SUM (B.TOTALREWORKBUILD)),
                                                2)
                                            || ''%''          DAY1
                                            FROM R105 A
                                         JOIN SFCRUNTIME.SFCYIELDRATEDETAIL B
                                             ON A.WORKORDERNO = B.WORKORDERNO
                                         JOIN SFCCODELIKE C ON A.SKUNO = C.SKUNO
                                            WHERE TO_CHAR (POSTDATE) = ';

                            IF Q_PERIOD = 'NOW'
                            THEN
                                Q_STRQUERY :=
                                       Q_STRQUERY
                                    || ' TO_CHAR (SYSDATE, ''YYYY-MM-DD'')';
                            ELSIF Q_PERIOD = '1'
                            THEN
                                Q_STRQUERY :=
                                    Q_STRQUERY || '''' || Q_DATE || '''';
                            END IF;

                            IF Q_SKUNO = 'ALL'
                            THEN
                                Q_STRQUERY :=
                                       Q_STRQUERY
                                    || ' AND EVENTPOINT = '''
                                    || Q_STATION
                                    || ''' AND TOTALREWORKBUILD > 0
                                    GROUP BY A.SKUNO, C.CODENAME, B.EVENTPOINT
                                    ORDER BY A.SKUNO ';
                            ELSE
                                Q_STRQUERY :=
                                       Q_STRQUERY
                                    || ' AND EVENTPOINT = '''
                                    || Q_STATION
                                    || ''' AND TOTALREWORKBUILD > 0
                                 AND A.SKUNO = '''
                                    || Q_SKUNO
                                    || ''' GROUP BY A.SKUNO, C.CODENAME, B.EVENTPOINT
                                 ORDER BY A.SKUNO';
                            END IF;

                            OPEN RES_TABLE FOR Q_STRQUERY;
                    END CASE;
            END CASE;

            RES := 'OK SEARCH_DATA_PASS';
        WHEN 'SEARCH_DATA_CHART'
        THEN
            Q_STATION := JSON_EXT.GET_STRING (Q_IN_DATA, 'STATION');
            Q_PERIOD := JSON_EXT.GET_STRING (Q_IN_DATA, 'PERIOD');
            Q_SKUNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SKUNO');
            Q_DATE := JSON_EXT.GET_STRING (Q_IN_DATA, 'DATE');
            Q_TYPE := JSON_EXT.GET_STRING (Q_IN_DATA, 'TYPE');

            CASE Q_TYPE
                WHEN 'FRESH'
                THEN
                    IF Q_PERIOD <> '1'
                    THEN
                        IF Q_PERIOD = 'NOW'
                        THEN
                            Q_PERIOD := '0';
                        END IF;

                        OPEN RES_TABLE FOR
                              SELECT SUBSTR (A.POSTDATE, 6)      POSTDATE,
                                     SUM (A.TOTALFRESHBUILD)     TOTAL,
                                     SUM (A.TOTALFRESHFAIL)      FAIL
                                FROM SFCRUNTIME.SFCYIELDRATEDETAIL A
                                     JOIN R105 B
                                         ON A.WORKORDERNO = B.WORKORDERNO
                               WHERE     TO_CHAR (POSTDATE) BETWEEN TO_CHAR (
                                                                          SYSDATE
                                                                        - TO_NUMBER (
                                                                              Q_PERIOD),
                                                                        'YYYY-MM-DD')
                                                                AND TO_CHAR (
                                                                        SYSDATE,
                                                                        'YYYY-MM-DD')
                                     AND EVENTPOINT = Q_STATION
                                     AND SKUNO = Q_SKUNO
                                     AND A.TOTALFRESHBUILD > 0
                            GROUP BY A.POSTDATE
                            ORDER BY POSTDATE;
                    ELSE
                        OPEN RES_TABLE FOR
                              SELECT SUBSTR (A.POSTDATE, 6)      POSTDATE,
                                     SUM (A.TOTALFRESHBUILD)     TOTAL,
                                     SUM (A.TOTALFRESHFAIL)      FAIL
                                FROM SFCRUNTIME.SFCYIELDRATEDETAIL A
                                     JOIN R105 B
                                         ON A.WORKORDERNO = B.WORKORDERNO
                               WHERE     TO_CHAR (POSTDATE) = Q_DATE
                                     AND EVENTPOINT = Q_STATION
                                     AND SKUNO = Q_SKUNO
                                     AND A.TOTALFRESHBUILD > 0
                            GROUP BY A.POSTDATE
                            ORDER BY POSTDATE;
                    END IF;
                ELSE
                    IF Q_PERIOD <> '1'
                    THEN
                        IF Q_PERIOD = 'NOW'
                        THEN
                            Q_PERIOD := '0';
                        END IF;

                        OPEN RES_TABLE FOR
                              SELECT SUBSTR (A.POSTDATE, 6)       POSTDATE,
                                     SUM (A.TOTALREWORKBUILD)     TOTAL,
                                     SUM (A.TOTALREWORKFAIL)      FAIL
                                FROM SFCRUNTIME.SFCYIELDRATEDETAIL A
                                     JOIN R105 B
                                         ON A.WORKORDERNO = B.WORKORDERNO
                               WHERE     TO_CHAR (POSTDATE) BETWEEN TO_CHAR (
                                                                          SYSDATE
                                                                        - TO_NUMBER (
                                                                              Q_PERIOD),
                                                                        'YYYY-MM-DD')
                                                                AND TO_CHAR (
                                                                        SYSDATE,
                                                                        'YYYY-MM-DD')
                                     AND EVENTPOINT = Q_STATION
                                     AND SKUNO = Q_SKUNO
                                     AND A.TOTALREWORKBUILD > 0
                            GROUP BY A.POSTDATE
                            ORDER BY POSTDATE;
                    ELSE
                        OPEN RES_TABLE FOR
                              SELECT SUBSTR (A.POSTDATE, 6)       POSTDATE,
                                     SUM (A.TOTALREWORKBUILD)     TOTAL,
                                     SUM (A.TOTALREWORKFAIL)      FAIL
                                FROM SFCRUNTIME.SFCYIELDRATEDETAIL A
                                     JOIN R105 B
                                         ON A.WORKORDERNO = B.WORKORDERNO
                               WHERE     TO_CHAR (POSTDATE) = Q_DATE
                                     AND EVENTPOINT = Q_STATION
                                     AND SKUNO = Q_SKUNO
                                     AND A.TOTALREWORKBUILD > 0
                            GROUP BY A.POSTDATE
                            ORDER BY POSTDATE;
                    END IF;
            END CASE;

            RES := 'OK SEARCH_DATA_CHART';
        WHEN 'SEARCH_DATA_WO'
        THEN
            Q_STATION := JSON_EXT.GET_STRING (Q_IN_DATA, 'STATION');
            Q_PERIOD := JSON_EXT.GET_STRING (Q_IN_DATA, 'PERIOD');
            Q_SKUNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SKUNO');
            Q_DATE := JSON_EXT.GET_STRING (Q_IN_DATA, 'DATE');
            Q_TYPE := JSON_EXT.GET_STRING (Q_IN_DATA, 'TYPE');

            CASE Q_TYPE
                WHEN 'FRESH'
                THEN
                    IF Q_PERIOD <> '1'
                    THEN
                        IF Q_PERIOD = 'NOW'
                        THEN
                            Q_PERIOD := '0';
                        END IF;

                        OPEN RES_TABLE FOR
                              SELECT B.SKUNO,
                                     A.POSTDATE,
                                     A.EVENTPOINT                         STATION,
                                     A.PRODUCTIONLINE,
                                     A.SHIFT,
                                     A.WORKORDERNO,
                                     A.TOTALFRESHBUILD                    TOTAL,
                                     A.TOTALFRESHPASS                     PASS,
                                     A.TOTALFRESHFAIL                     FAIL,
                                     A.LASTEDITBY,
                                     TO_CHAR (A.LASTEDITDT,
                                              'YYYY/MM/DD HH24:MI:SS')    LASTEDITDT
                                FROM SFCRUNTIME.SFCYIELDRATEDETAIL A
                                     JOIN R105 B
                                         ON A.WORKORDERNO = B.WORKORDERNO
                               WHERE     TO_CHAR (POSTDATE) BETWEEN TO_CHAR (
                                                                          SYSDATE
                                                                        - TO_NUMBER (
                                                                              Q_PERIOD),
                                                                        'YYYY-MM-DD')
                                                                AND TO_CHAR (
                                                                        SYSDATE,
                                                                        'YYYY-MM-DD')
                                     AND EVENTPOINT = Q_STATION
                                     AND SKUNO = Q_SKUNO
                                     AND A.TOTALFRESHBUILD > 0
                            ORDER BY POSTDATE, A.WORKORDERNO, SHIFT;
                    ELSE
                        OPEN RES_TABLE FOR
                              SELECT B.SKUNO,
                                     A.POSTDATE,
                                     A.EVENTPOINT                         STATION,
                                     A.PRODUCTIONLINE,
                                     A.SHIFT,
                                     A.WORKORDERNO,
                                     A.TOTALFRESHBUILD                    TOTAL,
                                     A.TOTALFRESHPASS                     PASS,
                                     A.TOTALFRESHFAIL                     FAIL,
                                     A.LASTEDITBY,
                                     TO_CHAR (A.LASTEDITDT,
                                              'YYYY/MM/DD HH24:MI:SS')    LASTEDITDT
                                FROM SFCRUNTIME.SFCYIELDRATEDETAIL A
                                     JOIN R105 B
                                         ON A.WORKORDERNO = B.WORKORDERNO
                               WHERE     TO_CHAR (POSTDATE) = Q_DATE
                                     AND EVENTPOINT = Q_STATION
                                     AND SKUNO = Q_SKUNO
                                     AND A.TOTALFRESHBUILD > 0
                            ORDER BY POSTDATE, A.WORKORDERNO, SHIFT;
                    END IF;
                ELSE
                    IF Q_PERIOD <> '1'
                    THEN
                        IF Q_PERIOD = 'NOW'
                        THEN
                            Q_PERIOD := '0';
                        END IF;

                        OPEN RES_TABLE FOR
                              SELECT B.SKUNO,
                                     A.POSTDATE,
                                     A.EVENTPOINT                         STATION,
                                     A.PRODUCTIONLINE,
                                     A.SHIFT,
                                     A.WORKORDERNO,
                                     A.TOTALREWORKBUILD                    TOTAL,
                                     A.TOTALREWORKPASS                     PASS,
                                     A.TOTALREWORKFAIL                     FAIL,
                                     A.LASTEDITBY,
                                     TO_CHAR (A.LASTEDITDT,
                                              'YYYY/MM/DD HH24:MI:SS')    LASTEDITDT
                                FROM SFCRUNTIME.SFCYIELDRATEDETAIL A
                                     JOIN R105 B
                                         ON A.WORKORDERNO = B.WORKORDERNO
                               WHERE     TO_CHAR (POSTDATE) BETWEEN TO_CHAR (
                                                                          SYSDATE
                                                                        - TO_NUMBER (
                                                                              Q_PERIOD),
                                                                        'YYYY-MM-DD')
                                                                AND TO_CHAR (
                                                                        SYSDATE,
                                                                        'YYYY-MM-DD')
                                     AND EVENTPOINT = Q_STATION
                                     AND SKUNO = Q_SKUNO
                                     AND A.TOTALREWORKBUILD > 0
                            ORDER BY POSTDATE, A.WORKORDERNO, SHIFT;
                    ELSE
                        OPEN RES_TABLE FOR
                              SELECT B.SKUNO,
                                     A.POSTDATE,
                                     A.EVENTPOINT                         STATION,
                                     A.PRODUCTIONLINE,
                                     A.SHIFT,
                                     A.WORKORDERNO,
                                     A.TOTALREWORKBUILD                    TOTAL,
                                     A.TOTALREWORKPASS                     PASS,
                                     A.TOTALREWORKFAIL                     FAIL,
                                     A.LASTEDITBY,
                                     TO_CHAR (A.LASTEDITDT,
                                              'YYYY/MM/DD HH24:MI:SS')    LASTEDITDT
                                FROM SFCRUNTIME.SFCYIELDRATEDETAIL A
                                     JOIN R105 B
                                         ON A.WORKORDERNO = B.WORKORDERNO
                               WHERE     TO_CHAR (POSTDATE) = Q_DATE
                                     AND EVENTPOINT = Q_STATION
                                     AND SKUNO = Q_SKUNO
                                     AND A.TOTALREWORKBUILD > 0
                            ORDER BY POSTDATE, A.WORKORDERNO, SHIFT;
                    END IF;
            END CASE;

            RES := 'OK SEARCH_DATA_WO';
        WHEN 'SEARCH_DATA_SN'
        THEN
            Q_STATION := JSON_EXT.GET_STRING (Q_IN_DATA, 'STATION');
            Q_TYPE := JSON_EXT.GET_STRING (Q_IN_DATA, 'TYPE');
            Q_WO := JSON_EXT.GET_STRING (Q_IN_DATA, 'WO');
            Q_POST_DATE := JSON_EXT.GET_STRING (Q_IN_DATA, 'POST_DATE'); --YYYY-MM-DD
            Q_YEAR := SUBSTR (Q_POST_DATE, 1, 4);
            Q_MONTH := SUBSTR (Q_POST_DATE, 6, 2);
            Q_DAY := SUBSTR (Q_POST_DATE, 9, 2);

            OPEN RES_TABLE FOR
                  SELECT WORKORDERNO,
                         SYSSERIALNO,
                         TO_CHAR (SCANDATETIME, 'MM/DD/YYYY HH24:MI:SS')
                             SCANTIME,
                         PRODUCTIONLINE,
                         SHIFT,
                         PRODUCTSTATUS,
                         EVENTPASS,
                         EVENTFAIL
                    FROM R117
                   WHERE     WORKORDERNO = Q_WO
                         AND EVENTNAME = Q_STATION
                         AND PRODUCTSTATUS = Q_TYPE
                         AND SCANDATETIME BETWEEN TO_DATE (
                                                         Q_MONTH
                                                      || '/'
                                                      || Q_DAY
                                                      || '/'
                                                      || Q_YEAR
                                                      || ' 07:31:00',
                                                      'MM/DD/YYYY HH24:MI:SS')
                                              AND TO_DATE (
                                                         Q_MONTH
                                                      || '/'
                                                      || TO_CHAR (
                                                             TO_NUMBER (
                                                                 Q_DAY + 1))
                                                      || '/'
                                                      || Q_YEAR
                                                      || ' 07:30:00',
                                                      'MM/DD/YYYY HH24:MI:SS')
                ORDER BY SCANDATETIME, SYSSERIALNO;

            RES := 'OK SEARCH_DATA_SN';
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
               'EXCEPTION AP.TEST_DAILY_REPORT: '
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
                     'TEST_DAILY_REPORT',
                     'DATA_JSON',
                     'JSON',
                     'ALL_REPORT',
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