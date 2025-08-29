CREATE OR REPLACE PROCEDURE AP.SYSTEM_STATUS_TRACKING (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     VARCHAR2,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Create by Simba 2023/12/08--------------------------
    Q_IN_DATA            JSON;
    Q_SYSSERIALNO        SFCRUNTIME.MFWORKSTATUS.SYSSERIALNO%TYPE;
    Q_WO                 SFCRUNTIME.MFWORKSTATUS.WORKORDERNO%TYPE;
    Q_EXIT               EXCEPTION;
BEGIN
    RES := 'NG';
    Q_IN_DATA := JSON (IN_DATA);

    OPEN RES_TABLE FOR SELECT 'NO TABLE RETURN' MESSAGE FROM DUAL;

    ----------------NCT CHANGE FORMAT IN_DATA WITH JSON  14/11/23----------------------

    IF IN_EVENT = 'SEARCH_R107'
    THEN
        Q_SYSSERIALNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SYSSERIALNO');

        IF Q_SYSSERIALNO = 'ALL'
        THEN
            OPEN RES_TABLE FOR
                SELECT ROW_NUMBER () OVER (ORDER BY A.LASTEDITDT DESC)
                           AS NO,
                       SYSSERIALNO,
                       A.WORKORDERNO,
                       SKUNO,
                       CURRENTEVENT,
                       NEXTEVENT,
                       A.FACTORYID,
                       A.ROUTEID
                           AS "ROUTEID_OF_WORKORDER",
                       PACKED,
                       PACKDATE,
                       COMPLETED,
                       COMPLETEDATE,
                       SHIPPED,
                       SHIPDATE,
                       REPAIRHELD,
                       PRODUCTSTATUS,
                       A.LASTEDITBY,
                       A.LASTEDITDT,
                       LOCATION,
                       PRODUCTIONLINE,
                       PARENTSN
                  FROM MFWORKSTATUS A, MFWORKORDER B
                 WHERE ROWNUM < 11 AND SUBSTR (SYSSERIALNO, 1, 2) = 'DH' AND A.WORKORDERNO = B.WORKORDERNO;
        ELSE
            OPEN RES_TABLE FOR
                SELECT ROW_NUMBER () OVER (ORDER BY A.LASTEDITDT DESC)
                           AS NO,
                        SYSSERIALNO,
                       A.WORKORDERNO,
                       SKUNO,
                       CURRENTEVENT,
                       NEXTEVENT,
                       A.FACTORYID,
                       A.ROUTEID
                           AS "ROUTEID_OF_WORKORDER",
                       PACKED,
                       PACKDATE,
                       COMPLETED,
                       COMPLETEDATE,
                       SHIPPED,
                       SHIPDATE,
                       REPAIRHELD,
                       PRODUCTSTATUS,
                       A.LASTEDITBY,
                       A.LASTEDITDT,
                       LOCATION,
                       PRODUCTIONLINE,
                       PARENTSN
                  FROM MFWORKSTATUS A, MFWORKORDER B
                 WHERE SYSSERIALNO = Q_SYSSERIALNO AND A.WORKORDERNO = B.WORKORDERNO;
        END IF;

        RES := 'OK SEARCH_R107';
    ELSIF IN_EVENT = 'SEARCH_KEYPART'
    THEN
        Q_SYSSERIALNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SYSSERIALNO');

        OPEN RES_TABLE FOR
            SELECT ROW_NUMBER () OVER (ORDER BY A.LASTEDITDT)
                           AS NO, A.SYSSERIALNO,
                   A.CSERIALNO,
                   A.EVENTPOINT,
                   A.PARTNO,
                   A.SEQNO,
                   A.CATEGORYNAME,
                   A.ORIGINALCSN,
                   A.LASTEDITBY,
                   A.LASTEDITDT
              FROM MFSYSCSERIAL A, MFWORKSTATUS B
             WHERE     A.SYSSERIALNO = B.SYSSERIALNO
                   AND A.SYSSERIALNO = Q_SYSSERIALNO;

        RES := 'OK SEARCH_KEYPART';
    ELSIF IN_EVENT = 'SEARCH_R117'
    THEN
        Q_SYSSERIALNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SYSSERIALNO');

        OPEN RES_TABLE FOR   SELECT ROW_NUMBER () OVER (ORDER BY A.SCANDATETIME)
                           AS NO,  A.SYSSERIALNO,
                                    A.EVENTNAME,
                                    CASE
                                        WHEN (SELECT TO_CHAR (
                                                         START_TIME,
                                                         'YYYY-MM-DD HH24:MI:SS')
                                                FROM CMC_FILETER_DATA
                                               WHERE     A.SCANDATETIME >=
                                                         START_TIME
                                                     AND A.SCANDATETIME <=
                                                         END_TIME
                                                     AND STATION_NAME =
                                                         A.EVENTNAME
                                                     AND SN = A.SYSSERIALNO)
                                                 IS NULL
                                        THEN
                                            TO_CHAR (A.SCANDATETIME,
                                                     'YYYY-MM-DD HH24:MI:SS')
                                        ELSE
                                            (SELECT TO_CHAR (
                                                        START_TIME,
                                                        'YYYY-MM-DD HH24:MI:SS')
                                               FROM CMC_FILETER_DATA
                                              WHERE     A.SCANDATETIME >=
                                                        START_TIME
                                                    AND A.SCANDATETIME <=
                                                        END_TIME
                                                    AND STATION_NAME =
                                                        A.EVENTNAME
                                                    AND SN = A.SYSSERIALNO)
                                    END    AS STARTTIME,
                                    CASE
                                        WHEN A.EVENTSTARTTIME IS NULL
                                        THEN
                                            TO_CHAR (A.SCANDATETIME,
                                                     'YYYY-MM-DD HH24:MI:SS')
                                        ELSE
                                            TO_CHAR (A.EVENTSTARTTIME,
                                                     'YYYY-MM-DD HH24:MI:SS')
                                    END    AS ENDTIME,
                                    A.PRODUCTIONLINE,
                                    A.SHIFT,
                                    A.SCANBY,
                                    A.SKUNO,
                                    A.WORKORDERNO,
                                    A.EVENTPASS
                               FROM MFSYSEVENT A
                              WHERE A.SYSSERIALNO = Q_SYSSERIALNO
                           ORDER BY A.SCANDATETIME;

        RES := 'OK SEARCH_R117';
    ELSIF IN_EVENT = 'SEARCH_REPAIR'
    THEN
        Q_SYSSERIALNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SYSSERIALNO');

        OPEN RES_TABLE FOR   SELECT  ROW_NUMBER () OVER (ORDER BY FAILUREDATE,FAILURETIME)
                           AS NO, SYSSERIALNO,
                                    FAILUREDATE,
                                    FAILURETIME,
                                    FAILUREEVENTPOINT,
                                    FAILURECODE,
                                    REPAIRED,
                                    REPAIRDATE,
                                    REPAIRTIME,
                                    REPAIRBY
                               FROM SFCREPAIRMAIN
                              WHERE SYSSERIALNO = Q_SYSSERIALNO
                           ORDER BY FAILUREDATE, FAILURETIME;

        RES := 'OK SEARCH_REPAIR';
    ELSIF IN_EVENT = 'SEARCH_BY_WO'
    THEN
        Q_WO := JSON_EXT.GET_STRING (Q_IN_DATA, 'WO');

        OPEN RES_TABLE FOR
                SELECT ROW_NUMBER () OVER (ORDER BY A.LASTEDITDT DESC)
                           AS NO,
                        SYSSERIALNO,
                       A.WORKORDERNO,
                       SKUNO,
                       CURRENTEVENT,
                       NEXTEVENT,
                       A.FACTORYID,
                       A.ROUTEID
                           AS "ROUTEID_OF_WORKORDER",
                       PACKED,
                       PACKDATE,
                       COMPLETED,
                       COMPLETEDATE,
                       SHIPPED,
                       SHIPDATE,
                       REPAIRHELD,
                       PRODUCTSTATUS,
                       A.LASTEDITBY,
                       A.LASTEDITDT,
                       LOCATION,
                       PRODUCTIONLINE,
                       PARENTSN
                  FROM MFWORKSTATUS A, MFWORKORDER B
                 WHERE A.WORKORDERNO = Q_WO AND A.WORKORDERNO = B.WORKORDERNO;

        RES := 'OK SEARCH_REPAIR';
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
            'EXCEPTION AP.MES_CORE:' || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
        ROLLBACK;
END;
/