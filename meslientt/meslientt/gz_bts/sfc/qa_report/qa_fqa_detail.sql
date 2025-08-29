CREATE OR REPLACE PROCEDURE AP.QA_FQA_DETAIL (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     VARCHAR2,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Create by Simba 2023/12/14--------------------------
    Q_IN_DATA          JSON;
    Q_ACTION           VARCHAR2 (20 BYTE);
    Q_COUNT            INT;
    Q_WO_QTY           INT;
    Q_NEED_CHECK_QTY   INT;
    Q_MISSING_QTY      INT;
    Q_PASS_FQA_QTY     INT;
    Q_CURRENT_PROD_QTY INT;
    Q_WO               VARCHAR2 (20 BYTE);
    Q_SN               VARCHAR2 (30 BYTE);
    Q_START_TIME       VARCHAR2 (50 BYTE);
    Q_END_TIME         VARCHAR2 (50 BYTE);
    Q_LANGUAGE         VARCHAR2 (20 BYTE);

    Q_EXIT             EXCEPTION;
BEGIN
    RES := 'NG';
    Q_IN_DATA := JSON (IN_DATA);

    OPEN RES_TABLE FOR SELECT 'QA_FQA_DETAIL NO TABLE RETURN' MESSAGE FROM DUAL;

    IF IN_EVENT = 'FQA_DETAIL_SEARCH'
    THEN
        Q_ACTION := JSON_EXT.GET_STRING (Q_IN_DATA, 'ACTION');
        
        IF Q_ACTION IS NULL
        THEN
             OPEN RES_TABLE FOR SELECT 'FQA_DETAIL_SEARCH NO TABLE RETURN' MESSAGE FROM DUAL;
            RES :=
                'IN_EVENT = FUNCTION_MANAGE_SEARCH => IN_DATA DO NOT HAVE ACTION. PLEASE CALL IT CHECK!';
            RAISE Q_EXIT;
        ELSIF Q_ACTION = 'ALL'
        THEN
            OPEN RES_TABLE FOR
                SELECT ROW_NUMBER () OVER (ORDER BY A.SCANDATETIME DESC)
                           AS NO,
                       A.*
                  FROM (  SELECT B.CODENAME,
                                 A.WORKORDERNO,
                                 A.SKUNO,
                                 A.SYSSERIALNO,
                                 A.EVENTNAME,
                                 A.PRODUCTSTATUS,
                                 A.SCANBY,
                                 NICKNAME,
                                 A.SCANDATETIME
                            FROM MFSYSEVENT A, SFCCODELIKE B, EUSER C
                           WHERE     A.EVENTNAME = 'FQA'
                                 AND A.SKUNO = B.SKUNO
                                 AND SCANBY = LOGONNAME
                        ORDER BY A.SCANDATETIME DESC) A
                 WHERE ROWNUM <= 1000;
        ELSIF Q_ACTION = 'SEARCH_BY_SN'
        THEN
            Q_SN := JSON_EXT.GET_STRING (Q_IN_DATA, 'SN');

            OPEN RES_TABLE FOR
                SELECT ROW_NUMBER () OVER (ORDER BY A.SCANDATETIME DESC)
                           AS NO,
                       A.*
                  FROM (  SELECT B.CODENAME,
                                 A.WORKORDERNO,
                                 A.SKUNO,
                                 A.SYSSERIALNO,
                                 A.EVENTNAME,
                                  A.PRODUCTSTATUS,
                                 A.SCANBY,
                                 NICKNAME,
                                 A.SCANDATETIME
                            FROM MFSYSEVENT A, SFCCODELIKE B, EUSER C
                           WHERE     A.EVENTNAME = 'FQA'
                                 AND SCANBY = LOGONNAME
                                 AND A.SKUNO = B.SKUNO
                                 AND (   WORKORDERNO = Q_SN
                                      OR WORKORDERNO =
                                         (SELECT WORKORDERNO
                                            FROM MFWORKSTATUS
                                           WHERE SYSSERIALNO = Q_SN))
                        ORDER BY A.SCANDATETIME DESC) A
                 WHERE ROWNUM <= 3000;
        ELSIF Q_ACTION = 'SEARCH_BY_TIME'
        THEN
            Q_START_TIME := JSON_EXT.GET_STRING (Q_IN_DATA, 'START_TIME');
            Q_END_TIME := JSON_EXT.GET_STRING (Q_IN_DATA, 'END_TIME');

            SELECT COUNT (*)
              INTO Q_COUNT
              FROM MFSYSEVENT A, SFCCODELIKE B
             WHERE     A.EVENTNAME = 'FQA'
                   AND A.SKUNO = B.SKUNO
                   AND SCANDATETIME BETWEEN TO_DATE (Q_START_TIME,
                                                     'YYYY-MM-DD HH24:MI')
                                        AND TO_DATE (Q_END_TIME,
                                                     'YYYY-MM-DD HH24:MI');

            IF Q_COUNT = 0
            THEN
                RES := 'NO DATA!';
                RAISE Q_EXIT;
            END IF;

            OPEN RES_TABLE FOR
                  SELECT B.CODENAME,
                         A.WORKORDERNO,
                         A.SKUNO,
                         A.SYSSERIALNO,
                         A.EVENTNAME,
                          A.PRODUCTSTATUS,
                         A.SCANBY,
                         NICKNAME,
                         A.SCANDATETIME
                    FROM MFSYSEVENT A, SFCCODELIKE B, EUSER C
                   WHERE     A.EVENTNAME = 'FQA'
                         AND SCANBY = LOGONNAME
                         AND A.SKUNO = B.SKUNO
                         AND SCANDATETIME BETWEEN TO_DATE (
                                                      Q_START_TIME,
                                                      'YYYY/MM/DD HH24:MI:SS')
                                              AND TO_DATE (
                                                      Q_END_TIME,
                                                      'YYYY/MM/DD HH24:MI:SS')
                ORDER BY SCANDATETIME DESC;
        ELSIF Q_ACTION = 'SEARCH_AQL'
        THEN
            Q_SN := JSON_EXT.GET_STRING (Q_IN_DATA, 'SN');
            Q_LANGUAGE := JSON_EXT.GET_STRING (Q_IN_DATA, 'LANGUAGE');

            SELECT COUNT (*)
              INTO Q_COUNT
              FROM MFWORKORDER
             WHERE    WORKORDERNO = Q_SN
                   OR WORKORDERNO = (SELECT WORKORDERNO
                                       FROM MFWORKSTATUS
                                      WHERE SYSSERIALNO = Q_SN);

            IF Q_COUNT = 0
            THEN
                RES := AP.FNC_GET_MESSAGE_BY_EC(Q_LANGUAGE, 'BTSSFC00009');
                RAISE Q_EXIT;
            END IF;

            SELECT WORKORDERQTY, WORKORDERNO
              INTO Q_WO_QTY, Q_WO
              FROM MFWORKORDER
             WHERE    WORKORDERNO = Q_SN
                   OR WORKORDERNO = (SELECT WORKORDERNO
                                       FROM MFWORKSTATUS
                                      WHERE SYSSERIALNO = Q_SN);

            SELECT COUNT (*)
              INTO Q_COUNT
              FROM MFWORKORDER A, SFCROUTEDEFB B
             WHERE     A.ROUTEID = B.ROUTEID
                   AND B.EVENTPOINT = 'FQA'
                   AND B.BYPASSROUTE = '1'
                   AND WORKORDERNO = Q_WO;

            IF Q_COUNT = 0
            THEN
                Q_NEED_CHECK_QTY := Q_WO_QTY;
            ELSE
                Q_NEED_CHECK_QTY := AP.GET_STANDARD_OF_AQL (Q_WO_QTY, '1.0');
            END IF;

            SELECT COUNT (DISTINCT SYSSERIALNO)
              INTO Q_PASS_FQA_QTY
              FROM MFSYSEVENT
             WHERE WORKORDERNO = Q_WO AND EVENTNAME = 'FQA';

            IF Q_NEED_CHECK_QTY > Q_PASS_FQA_QTY
            THEN
                Q_MISSING_QTY := Q_NEED_CHECK_QTY - Q_PASS_FQA_QTY;
            ELSE
                Q_MISSING_QTY := 0;
            END IF;

            SELECT SYSSERIALNO INTO Q_SN FROM MFWORKSTATUS where WORKORDERNO = Q_WO AND ROWNUM = 1;
            -- Get current number of pieces processed (PASSED at FQA or beyond)
            SELECT COUNT (*)
              INTO Q_CURRENT_PROD_QTY
              FROM MFWORKSTATUS
             WHERE     WORKORDERNO = Q_WO
                   AND CURRENTEVENT IN
                           (SELECT EVENTPOINT
                              FROM SFCROUTEDEFB
                             WHERE     EVENTSEQNO >=
                                       (SELECT EVENTSEQNO
                                          FROM SFCROUTEDEFB
                                         WHERE     ROUTEID =
                                                   (SELECT ROUTEID
                                                      FROM MFWORKSTATUS
                                                     WHERE SYSSERIALNO =
                                                           Q_SN)
                                               AND EVENTPOINT = 'FQA'
                                               AND ROWNUM = 1)
                                   AND ROUTEID =
                                       (SELECT ROUTEID
                                          FROM MFWORKSTATUS
                                         WHERE SYSSERIALNO = Q_SN))
                   AND ROUTEID = (SELECT ROUTEID
                                    FROM MFWORKSTATUS
                                   WHERE SYSSERIALNO = Q_SN);
            
            OPEN RES_TABLE FOR
                SELECT Q_WO_QTY             WO_QTY,
                       Q_NEED_CHECK_QTY     NEED_CHECK_QTY,
                       Q_PASS_FQA_QTY       PASS_FQA_QTY,
                       Q_MISSING_QTY        MISSING_QTY,
                       Q_CURRENT_PROD_QTY   CURRENT_PROD_QTY
                  FROM DUAL;
        END IF;

        RES := 'OK  FQA_DETAIL_SEARCH';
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
               'EXCEPTION AP.QA_FQA_DETAIL:'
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
                     'QA_FQA_DETAIL',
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