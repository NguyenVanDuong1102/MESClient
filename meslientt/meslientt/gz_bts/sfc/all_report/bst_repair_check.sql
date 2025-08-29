CREATE OR REPLACE PROCEDURE AP.SEARCH_DATA_LINK (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     VARCHAR2,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    Q_IN_DATA       JSON;
    
    Q_KEYPART_NO    SFCRUNTIME.MFSYSCSERIAL.CSERIALNO%TYPE;
    Q_DATE_TO       VARCHAR2 (25);
    Q_DATE_FROM     VARCHAR2 (25);
    Q_EVENT_POINT   SFCRUNTIME.MFSYSCSERIAL.EVENTPOINT%TYPE;
    
    Q_ACTION        VARCHAR2 (50);   
    Q_EXIT          EXCEPTION;
BEGIN
    RES := 'NG';
    Q_IN_DATA := JSON (IN_DATA);

    OPEN RES_TABLE FOR SELECT 'NO TABLE RETURN' MESSAGE FROM DUAL;

    CASE IN_EVENT
        WHEN 'SEARCH'
        THEN
            Q_ACTION := JSON_EXT.GET_STRING (Q_IN_DATA, 'ACTION');

            CASE Q_ACTION
                WHEN 'ALL_EVENT_POINT'
                THEN
                    OPEN RES_TABLE FOR
                        SELECT 'ALL' AS EVENTPOINT FROM SFCROUTEDEFB
                        UNION
                          SELECT DISTINCT EVENTPOINT
                            FROM SFCROUTEDEFB
                        GROUP BY EVENTPOINT;
                WHEN 'DATA_LINK'
                THEN
                    Q_KEYPART_NO :=
                        JSON_EXT.GET_STRING (Q_IN_DATA, 'KEYPART_NO');
                    Q_DATE_FROM :=
                        JSON_EXT.GET_STRING (Q_IN_DATA, 'DATE_FROM');
                    Q_DATE_TO := JSON_EXT.GET_STRING (Q_IN_DATA, 'DATE_TO');
                    Q_EVENT_POINT :=
                        JSON_EXT.GET_STRING (Q_IN_DATA, 'EVENT_POINT');

                    IF Q_EVENT_POINT = 'ALL'
                    THEN
                        OPEN RES_TABLE FOR
                              SELECT *
                                FROM MFSYSCSERIAL
                               WHERE     CSERIALNO LIKE Q_KEYPART_NO || '%'
                                     AND LASTEDITDT >=
                                         TO_DATE (Q_DATE_FROM,
                                                  'YYYY/MM/DD HH24:MI:SS')
                                     AND LASTEDITDT <=
                                         TO_DATE (Q_DATE_TO,
                                                  'YYYY/MM/DD HH24:MI:SS')
                            ORDER BY LASTEDITDT DESC;
                    ELSE
                        OPEN RES_TABLE FOR
                            SELECT *
                                FROM MFSYSCSERIAL
                               WHERE     CSERIALNO LIKE Q_KEYPART_NO || '%'
                                     AND LASTEDITDT >=
                                         TO_DATE (Q_DATE_FROM,
                                                  'YYYY/MM/DD HH24:MI:SS')
                                     AND LASTEDITDT <=
                                         TO_DATE (Q_DATE_TO,
                                                  'YYYY/MM/DD HH24:MI:SS')
                                     AND EVENTPOINT = Q_EVENT_POINT
                            ORDER BY LASTEDITDT DESC;
                    END IF;
                ELSE
                    RES := 'NO ACTION IN SEARCH EVENT, PLEASE CALL IT CHECK!';
                    RAISE Q_EXIT;
            END CASE;

            RES := 'OK SEARCH';       
        ELSE
            RES := 'NO EVENT, PLEASE CALL IT CHECK!';
    END CASE;
EXCEPTION
    WHEN Q_EXIT
    THEN
        ROLLBACK;
    WHEN OTHERS
    THEN
        RES :=
               'EXCEPTION AP.SEARCH_DATA_LINK:'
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
                     'SEARCH_DATA_LINK',
                     'DATA_JSON',
                     'JSON',
                     'ALL REPORT',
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