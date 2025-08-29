CREATE OR REPLACE PROCEDURE AP.HISTORY_STATION (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     CLOB,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Create by Bui Xuan Hieu 2023/11/07--------------------------
    Q_IN_DATA      JSON;
    Q_COUNT        NUMBER;
    Q_SKUNO        SFCRUNTIME.MFSYSEVENT.SKUNO%TYPE;
    Q_WO           SFCRUNTIME.MFSYSEVENT.WORKORDERNO%TYPE;
    Q_EVENTPOINT   SFCCONFIG.SFCROUTEDEFB.EVENTPOINT%TYPE;
    Q_START_DATE   VARCHAR2 (40 BYTE);
    Q_END_DATE     VARCHAR2 (40 BYTE);
    Q_EXIT         EXCEPTION;
BEGIN
    RES := 'NG';
    Q_IN_DATA := JSON (IN_DATA);

    OPEN RES_TABLE FOR SELECT 'NO TABLE RETURN' MESSAGE FROM DUAL;

    IF IN_EVENT = 'FIND_DATA'
    THEN
        Q_SKUNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SKUNO');
        Q_WO := JSON_EXT.GET_STRING (Q_IN_DATA, 'WO');
        Q_START_DATE := JSON_EXT.GET_STRING (Q_IN_DATA, 'START_DATE');
        Q_END_DATE := JSON_EXT.GET_STRING (Q_IN_DATA, 'END_DATE');
        Q_EVENTPOINT := JSON_EXT.GET_STRING (Q_IN_DATA, 'EVENTPOINT');

        IF Q_WO IS NOT NULL
        THEN
            IF LENGTH (Q_WO) <> 12
            THEN
                OPEN RES_TABLE FOR
                    SELECT 'You input workorderno is error!'     MESSAGE
                      FROM DUAL;
            ELSE
                IF Q_EVENTPOINT <> 'ALL'
                THEN
                    OPEN RES_TABLE FOR
                          SELECT SYSSERIALNO,
                                 EVENTNAME,
                                 SCANDATETIME,
                                 FACTORYID,
                                 PRODUCTIONLINE,
                                 SHIFT,
                                 SCANBY,
                                 PRODUCTSTATUS,
                                 SKUNO,
                                 WORKORDERNO,
                                 EVENTPASS,
                                 EVENTFAIL
                            FROM MFSYSEVENT
                           WHERE     FACTORYID = 'VNEB'
                                 AND WORKORDERNO = Q_WO
                                 AND EVENTNAME = Q_EVENTPOINT
                                 AND SCANDATETIME >=
                                     TO_DATE (Q_START_DATE,
                                              'YYYY/MM/DD HH24:MI:SS')
                                 AND SCANDATETIME <=
                                     TO_DATE (Q_END_DATE,
                                              'YYYY/MM/DD HH24:MI:SS')
                        ORDER BY SYSSERIALNO DESC;
                ELSE
                    OPEN RES_TABLE FOR
                          SELECT SYSSERIALNO,
                                 EVENTNAME,
                                 SCANDATETIME,
                                 FACTORYID,
                                 PRODUCTIONLINE,
                                 SHIFT,
                                 SCANBY,
                                 PRODUCTSTATUS,
                                 SKUNO,
                                 WORKORDERNO,
                                 EVENTPASS,
                                 EVENTFAIL
                            FROM MFSYSEVENT
                           WHERE     FACTORYID = 'VNEB'
                                 AND WORKORDERNO = Q_WO
                                 AND SCANDATETIME >=
                                     TO_DATE (Q_START_DATE,
                                              'YYYY/MM/DD HH24:MI:SS')
                                 AND SCANDATETIME <=
                                     TO_DATE (Q_END_DATE,
                                              'YYYY/MM/DD HH24:MI:SS')
                        ORDER BY SYSSERIALNO DESC;
                END IF;
            END IF;
        ELSE
            IF Q_EVENTPOINT <> 'ALL'
                THEN
                    OPEN RES_TABLE FOR
                          SELECT SYSSERIALNO,
                                 EVENTNAME,
                                 SCANDATETIME,
                                 FACTORYID,
                                 PRODUCTIONLINE,
                                 SHIFT,
                                 SCANBY,
                                 PRODUCTSTATUS,
                                 SKUNO,
                                 WORKORDERNO,
                                 EVENTPASS,
                                 EVENTFAIL
                            FROM MFSYSEVENT
                           WHERE     FACTORYID = 'VNEB'
                                 AND SKUNO = Q_SKUNO
                                 AND EVENTNAME = Q_EVENTPOINT
                                 AND SCANDATETIME >=
                                     TO_DATE (Q_START_DATE,
                                              'YYYY/MM/DD HH24:MI:SS')
                                 AND SCANDATETIME <=
                                     TO_DATE (Q_END_DATE,
                                              'YYYY/MM/DD HH24:MI:SS')
                        ORDER BY SYSSERIALNO DESC;
                ELSE
                    OPEN RES_TABLE FOR
                          SELECT SYSSERIALNO,
                                 EVENTNAME,
                                 SCANDATETIME,
                                 FACTORYID,
                                 PRODUCTIONLINE,
                                 SHIFT,
                                 SCANBY,
                                 PRODUCTSTATUS,
                                 SKUNO,
                                 WORKORDERNO,
                                 EVENTPASS,
                                 EVENTFAIL
                            FROM MFSYSEVENT
                           WHERE     FACTORYID = 'VNEB'
                                 AND SKUNO = Q_SKUNO
                                 AND SCANDATETIME >=
                                     TO_DATE (Q_START_DATE,
                                              'YYYY/MM/DD HH24:MI:SS')
                                 AND SCANDATETIME <=
                                     TO_DATE (Q_END_DATE,
                                              'YYYY/MM/DD HH24:MI:SS')
                        ORDER BY SYSSERIALNO DESC;
                END IF;
        END IF;
        RES := 'OK FIND_ALL_STOCKIN_STATUS';
    ELSIF IN_EVENT = 'FIND_ALL_EVENTPOINT' 
    THEN   
        OPEN RES_TABLE FOR
        SELECT  'ALL' AS  EVENTPOINT	 FROM  DUAL UNION SELECT  DISTINCT EVENTPOINT FROM  SFCROUTEDEFB;
         RES := 'OK FIND_ALL_EVENTPOINT';
    ELSIF IN_EVENT = 'FIND_ALL_SKUNO' 
    THEN   
        OPEN RES_TABLE FOR
        SELECT SKUNO FROM SFCCODELIKE WHERE PARAM1 LIKE '%001%' ORDER BY SKUNO DESC;
         RES := 'OK FIND_ALL_SKUNO';     
    END IF;


    COMMIT;
EXCEPTION
    WHEN Q_EXIT
    THEN
        ROLLBACK;
    WHEN OTHERS
    THEN
        RES :=
               'EXCEPTION AP.HISTORY_STATION:'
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
                     'HISTORY_STATION',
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

