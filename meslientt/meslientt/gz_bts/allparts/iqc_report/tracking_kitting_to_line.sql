/* Formatted on 4/12/2024 1:23:00 PM (QP5 v5.391) */
CREATE OR REPLACE PROCEDURE AP.TUNING_FOR_HONGYU (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     CLOB,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Create by Bui Xuan Hieu 2023/11/07--------------------------
    Q_IN_DATA      JSON;
    Q_SN           SFCRUNTIME.MFSYSEVENT.SYSSERIALNO%TYPE;
    Q_TO_HUG       VARCHAR2 (40 BYTE);
    Q_START_DATE   VARCHAR2 (40 BYTE);
    Q_END_DATE     VARCHAR2 (40 BYTE);
    Q_EXIT         EXCEPTION;
BEGIN
    RES := 'NG';
    Q_IN_DATA := JSON (IN_DATA);

    OPEN RES_TABLE FOR SELECT 'NO TABLE RETURN' MESSAGE FROM DUAL;

    IF IN_EVENT = 'FIND_DATA'
    THEN
        Q_SN := JSON_EXT.GET_STRING (Q_IN_DATA, 'SN');
        Q_START_DATE := JSON_EXT.GET_STRING (Q_IN_DATA, 'START_DATE');
        Q_END_DATE := JSON_EXT.GET_STRING (Q_IN_DATA, 'END_DATE');
        Q_TO_HUG := JSON_EXT.GET_STRING (Q_IN_DATA, 'TO_HUG');

        IF Q_SN IS NOT NULL
        THEN
            OPEN RES_TABLE FOR
                SELECT SYSSERIALNO,
                       EVENTNAME,
                       TO_CHAR(SCANTIME,'MM/DD/YYYY HH:MI:SS AM') SCANTIME,
                       FACTORYID,
                       PRODUCTIONLINE,
                       SHIFT,
                       SCANBY,
                       PRODUCTSTATUS,
                       SKUNO,
                       WORKORDERNO,
                       ORGSYSSERIALNO,
                       EVENTPASS,
                       EVENTFAIL,
                       EMP,
                       TO_CHAR(START_TIME,'MM/DD/YYYY HH:MI:SS AM') START_TIME,
                       TO_CHAR(END_TIME,'MM/DD/YYYY HH:MI:SS AM') END_TIME,
                       COMPLETION_TIME,
                       STATION_NAME,
                       STATION_NO,
                       STATUS,
                       DN_CUSTOMER
                  FROM (SELECT SYSSERIALNO,
                               EVENTNAME,
                               SCANDATETIME     AS SCANTIME,
                               FACTORYID,
                               PRODUCTIONLINE,
                               SHIFT,
                               SCANBY,
                               PRODUCTSTATUS,
                               SKUNO,
                               WORKORDERNO,
                               ORGSYSSERIALNO,
                               EVENTPASS,
                               EVENTFAIL,
                               EMP,
                               START_TIME,
                               END_TIME,
                               COMPLETION_TIME,
                               STATION_NAME,
                               STATION_NO,
                               STATUS
                          FROM (SELECT *
                                  FROM MFSYSEVENT
                                 WHERE     EVENTNAME = 'TUNING1'
                                       AND EVENTPASS = '1'
                                       AND PRODUCTSTATUS = 'FRESH') A,
                               (SELECT SN,
                                       EMP,
                                       POSTDATE,
                                       START_TIME,
                                       END_TIME,
                                       ABS (
                                           ROUND (
                                                 (END_TIME - START_TIME)
                                               * 24
                                               * 60,
                                               2))    COMPLETION_TIME,
                                       STATION_NAME,
                                       STATION_NO,
                                       LINE,
                                       STATUS
                                  FROM CMC_FILETER_DATA
                                 WHERE     STATION_NAME = 'TUNING1'
                                       AND STATUS = 'PASS') B
                         WHERE     A.SYSSERIALNO = B.SN
                               AND A.SCANBY = B.EMP
                               AND A.SYSSERIALNO = Q_SN) U,
                       (SELECT M.P_SN, N.DN_CUSTOMER
                          FROM R_SHIPPING_DETAIL M, R_TO_DETAIL N
                         WHERE M.DN_NO = N.DN_NO) V
                 WHERE U.SYSSERIALNO = V.P_SN;
        ELSE
            IF Q_TO_HUG = '0'
            THEN
                OPEN RES_TABLE FOR
                    SELECT SYSSERIALNO,
                           EVENTNAME,
                           SCANTIME,
                           FACTORYID,
                           PRODUCTIONLINE,
                           SHIFT,
                           SCANBY,
                           PRODUCTSTATUS,
                           SKUNO,
                           WORKORDERNO,
                           ORGSYSSERIALNO,
                           EVENTPASS,
                           EVENTFAIL,
                           EMP,
                           TO_CHAR(START_TIME,'MM/DD/YYYY HH:MI:SS AM') START_TIME,
                           END_TIME,
                           COMPLETION_TIME,
                           STATION_NAME,
                           STATION_NO,
                           STATUS,
                           ''     DN_CUSTOMER
                      FROM (SELECT SYSSERIALNO,
                                   EVENTNAME,
                                   TO_CHAR (SCANDATETIME, 'YYYY-MM-DD')
                                       AS SCANTIME,
                                   FACTORYID,
                                   PRODUCTIONLINE,
                                   SHIFT,
                                   SCANBY,
                                   PRODUCTSTATUS,
                                   SKUNO,
                                   WORKORDERNO,
                                   ORGSYSSERIALNO,
                                   EVENTPASS,
                                   EVENTFAIL,
                                   EVENTSTARTTIME
                              FROM MFSYSEVENT
                             WHERE     EVENTNAME = 'TUNING1'
                                   AND SKUNO IN ('090123A.106',
                                                 '090228A.',
                                                 '090907A.',
                                                 '093489A.102',
                                                 '093548A.102',
                                                 '093562A.102',
                                                 '090123A.',
                                                 '090485A.101',
                                                 '091914A.101',
                                                 '088903A.103')
                                   AND EVENTPASS = '1'
                                   AND PRODUCTSTATUS = 'FRESH'
                                   AND SCANDATETIME >=
                                       TO_DATE (Q_START_DATE,
                                                'YYYY/MM/DD HH24:MI:SS')
                                   AND SCANDATETIME <=
                                       TO_DATE (Q_END_DATE,
                                                'YYYY/MM/DD HH24:MI:SS')) A,
                           (SELECT SN,
                                   EMP,
                                   POSTDATE,
                                   START_TIME,
                                   TO_CHAR (END_TIME, 'YYYY-MM-DD')
                                       AS END_TIME,
                                   ABS (
                                       ROUND (
                                           (END_TIME - START_TIME) * 24 * 60,
                                           2))
                                       COMPLETION_TIME,
                                   STATION_NAME,
                                   STATION_NO,
                                   LINE,
                                   STATUS
                              FROM CMC_FILETER_DATA
                             WHERE     STATION_NAME = 'TUNING1'
                                   AND STATUS = 'PASS') B
                     WHERE     A.SYSSERIALNO = B.SN
                           AND A.SCANBY = B.EMP
                           AND A.SCANTIME = B.END_TIME;
            ELSE
                OPEN RES_TABLE FOR
                    SELECT SYSSERIALNO,
                           EVENTNAME,
                           SCANTIME,
                           FACTORYID,
                           PRODUCTIONLINE,
                           SHIFT,
                           SCANBY,
                           PRODUCTSTATUS,
                           SKUNO,
                           WORKORDERNO,
                           ORGSYSSERIALNO,
                           EVENTPASS,
                           EVENTFAIL,
                           EMP,
                           TO_CHAR(START_TIME,'MM/DD/YYYY HH:MI:SS AM') START_TIME,
                           END_TIME,
                           COMPLETION_TIME,
                           STATION_NAME,
                           STATION_NO,
                           STATUS,
                           DN_CUSTOMER
                      FROM (SELECT SYSSERIALNO,
                                   EVENTNAME,
                                   SCANTIME,
                                   FACTORYID,
                                   PRODUCTIONLINE,
                                   SHIFT,
                                   SCANBY,
                                   PRODUCTSTATUS,
                                   SKUNO,
                                   WORKORDERNO,
                                   ORGSYSSERIALNO,
                                   EVENTPASS,
                                   EVENTFAIL,
                                   EMP,
                                   START_TIME,
                                   END_TIME,
                                   COMPLETION_TIME,
                                   STATION_NAME,
                                   STATION_NO,
                                   STATUS
                              FROM (SELECT SYSSERIALNO,
                                           EVENTNAME,
                                           TO_CHAR (SCANDATETIME,
                                                    'YYYY-MM-DD')
                                               AS SCANTIME,
                                           FACTORYID,
                                           PRODUCTIONLINE,
                                           SHIFT,
                                           SCANBY,
                                           PRODUCTSTATUS,
                                           SKUNO,
                                           WORKORDERNO,
                                           ORGSYSSERIALNO,
                                           EVENTPASS,
                                           EVENTFAIL,
                                           EVENTSTARTTIME
                                      FROM MFSYSEVENT
                                     WHERE     EVENTNAME = 'TUNING1'
                                           AND SKUNO IN ('090123A.106',
                                                         '090228A.',
                                                         '090907A.',
                                                         '093489A.102',
                                                         '093548A.102',
                                                         '093562A.102',
                                                         '090123A.',
                                                         '090485A.101',
                                                         '091914A.101',
                                                         '088903A.103')
                                           AND EVENTPASS = '1'
                                           AND PRODUCTSTATUS = 'FRESH'
                                           AND SCANDATETIME >=
                                               TO_DATE (
                                                   Q_START_DATE,
                                                   'YYYY/MM/DD HH24:MI:SS')
                                           AND SCANDATETIME <=
                                               TO_DATE (
                                                   Q_END_DATE,
                                                   'YYYY/MM/DD HH24:MI:SS'))
                                   A,
                                   (SELECT SN,
                                           EMP,
                                           POSTDATE,
                                           START_TIME,
                                           TO_CHAR (END_TIME, 'YYYY-MM-DD')
                                               AS END_TIME,
                                           ABS (
                                               ROUND (
                                                     (END_TIME - START_TIME)
                                                   * 24
                                                   * 60,
                                                   2))
                                               COMPLETION_TIME,
                                           STATION_NAME,
                                           STATION_NO,
                                           LINE,
                                           STATUS
                                      FROM CMC_FILETER_DATA
                                     WHERE     STATION_NAME = 'TUNING1'
                                           AND STATUS = 'PASS') B
                             WHERE     A.SYSSERIALNO = B.SN
                                   AND A.SCANBY = B.EMP
                                   AND A.SCANTIME = B.END_TIME) X,
                           (SELECT M.P_SN, N.DN_CUSTOMER
                              FROM R_SHIPPING_DETAIL M, R_TO_DETAIL N
                             WHERE M.DN_NO = N.DN_NO) Y
                     WHERE X.SYSSERIALNO = Y.P_SN;
            END IF;
        END IF;

        RES := 'OK FIND_ALL_DATA';
    END IF;


    COMMIT;
EXCEPTION
    WHEN Q_EXIT
    THEN
        ROLLBACK;
    WHEN OTHERS
    THEN
        RES :=
               'EXCEPTION AP.TUNNING_REPORT:'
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
                     'TUNING REPORT',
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
