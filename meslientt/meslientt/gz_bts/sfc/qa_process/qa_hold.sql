CREATE OR REPLACE PROCEDURE AP.QA_HOLD (IN_EVENT    IN     VARCHAR2,
                                        IN_DATA     IN     VARCHAR2,
                                        RES            OUT VARCHAR2,
                                        RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Create by Simba 2024/03/30--------------------------
    Q_IN_DATA        JSON;
    Q_TYPE_CONTROL   VARCHAR2 (50);
    Q_INPUT          VARCHAR2 (50);
    Q_SKUNO          SFCRUNTIME.MFWORKORDER.SKUNO%TYPE;
    Q_EMP_NO         VARCHAR2 (20);
    Q_WORKORDERNO    SFCRUNTIME.MFWORKORDER.WORKORDERNO%TYPE;
    Q_STATION        SFCRUNTIME.MFWORKSTATUS.CURRENTEVENT%TYPE;
    Q_TYPE_STATION   VARCHAR2 (50);
    Q_LIST_STATION   VARCHAR2 (500);
    Q_REASON         VARCHAR2 (300);
    Q_SYSSERIALNO    SFCRUNTIME.MFWORKSTATUS.SYSSERIALNO%TYPE;
    Q_LIST_SSN       CLOB;
    Q_COUNT          NUMBER;
    Q_QTY            INT;
    Q_CTR_NO         VARCHAR2 (30);
    Q_LANGUAGE       VARCHAR2 (20);  
    Q_EXIT           EXCEPTION;
BEGIN
    RES := 'NG';

   

    IF IN_EVENT = 'GET_CTR_NO'
    THEN
        IF IN_DATA = 'BY_WO'
        THEN
            SELECT COUNT (*)
              INTO Q_COUNT
              FROM (  SELECT CTRNO
                        FROM SFCCONTROLRUN
                       WHERE LEFT (RIGHT (CTRNO, 11), 8) =
                             TO_CHAR (SYSDATE, 'yyyymmdd')
                    ORDER BY RIGHT (CTRNO, 11) DESC)
             WHERE ROWNUM = 1;

            IF Q_COUNT = 0
            THEN
                Q_CTR_NO :=
                    'CRW-' || TRIM (TO_CHAR (SYSDATE, 'yyyymmdd')) || '001';
            ELSE
                SELECT CTRNO
                  INTO Q_CTR_NO
                  FROM (  SELECT CTRNO
                            FROM SFCCONTROLRUN
                           WHERE LEFT (RIGHT (CTRNO, 11), 8) =
                                 TO_CHAR (SYSDATE, 'yyyymmdd')
                        ORDER BY RIGHT (CTRNO, 11) DESC)
                 WHERE ROWNUM = 1;

                Q_CTR_NO :=
                       'CRW-'
                    || TRIM (TO_CHAR (SYSDATE, 'yyyymmdd'))
                    || TRIM (TO_CHAR (TRIM (Right (Q_CTR_NO, 3) + 1), '000'));
            END IF;
        ELSE
            SELECT COUNT (*)
              INTO Q_COUNT
              FROM (  SELECT CTRNO
                        FROM SFCCONTROLRUN
                       WHERE LEFT (RIGHT (CTRNO, 11), 8) =
                             TO_CHAR (SYSDATE, 'yyyymmdd')
                    ORDER BY RIGHT (CTRNO, 11) DESC)
             WHERE ROWNUM = 1;

            IF Q_COUNT = 0
            THEN
                Q_CTR_NO :=
                    'CRS-' || TRIM (TO_CHAR (SYSDATE, 'yyyymmdd')) || '001';
            ELSE
                SELECT CTRNO
                  INTO Q_CTR_NO
                  FROM (  SELECT CTRNO
                            FROM SFCCONTROLRUN
                           WHERE LEFT (RIGHT (CTRNO, 11), 8) =
                                 TO_CHAR (SYSDATE, 'yyyymmdd')
                        ORDER BY RIGHT (CTRNO, 11) DESC)
                 WHERE ROWNUM = 1;

                Q_CTR_NO :=
                       'CRS-'
                    || TRIM (TO_CHAR (SYSDATE, 'yyyymmdd'))
                    || TRIM (TO_CHAR (TRIM (Right (Q_CTR_NO, 3) + 1), '000'));
            END IF;
        END IF;

        RES := 'OK GET CRTNO';

        OPEN RES_TABLE FOR SELECT Q_CTR_NO CTR_NO FROM DUAL;
    ELSIF IN_EVENT = 'CHECK_WO'
    THEN
        OPEN RES_TABLE FOR SELECT 'QA_HOLD CHECK_WO NO TABLE RETURN' MESSAGE FROM DUAL;
        
        Q_IN_DATA := JSON (IN_DATA);
        Q_WORKORDERNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'WORKORDERNO');
        Q_LANGUAGE := JSON_EXT.GET_STRING (Q_IN_DATA, 'LANGUAGE');
        
        SELECT COUNT (*)
          INTO Q_COUNT
          FROM MFWORKORDER
         WHERE WORKORDERNO = Q_WORKORDERNO;

        IF Q_COUNT = 0
        THEN
            RES := AP.FNC_GET_MESSAGE_BY_EC(Q_LANGUAGE, 'BTSSFC00009'); 
            RAISE Q_EXIT;
        END IF;

--        SELECT COUNT (*)
--          INTO Q_COUNT
--          FROM MFWORKORDER
--         WHERE WORKORDERNO = IN_DATA AND CLOSED = '1';
--
--        IF Q_COUNT > 0
--        THEN
--            RES := 'PC - THE WO IS CLOSED!';
--            RAISE Q_EXIT;
--        END IF;

          SELECT COUNT (*)
            INTO Q_COUNT
            FROM MFWORKSTATUS A, MFWORKORDER B
           WHERE     SHIPPED = '0'
                 AND A.WORKORDERNO = Q_WORKORDERNO
                 AND A.WORKORDERNO = B.WORKORDERNO
                 AND PARENTSN IS NULL
        ORDER BY SYSSERIALNO;

        IF Q_COUNT = 0
        THEN
            RES := 'QA - NO DATA FOUND!';
            RAISE Q_EXIT;
        END IF;

        OPEN RES_TABLE FOR
              SELECT C.EVENTPOINT, A.SKUNO
                FROM MFWORKORDER A
                     LEFT OUTER JOIN SFCCODELIKE B ON A.SKUNO = B.SKUNO
                     LEFT OUTER JOIN SFCROUTEDEFB C ON B.SFCROUTE = C.ROUTEID
               WHERE A.WORKORDERNO = Q_WORKORDERNO
            ORDER BY EVENTSEQNO;

        RES := 'OK CRT_CHECK_WO';
    ELSIF IN_EVENT = 'CHECK_SSN'
    THEN  
        OPEN RES_TABLE FOR SELECT 'QA_HOLD CHECK_SSN NO TABLE RETURN' MESSAGE FROM DUAL;
        Q_IN_DATA := JSON (IN_DATA);
        Q_SYSSERIALNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SYSSERIALNO');
        Q_LANGUAGE := JSON_EXT.GET_STRING (Q_IN_DATA, 'LANGUAGE');
        
        SELECT COUNT (*)
          INTO Q_COUNT
          FROM MFWORKSTATUS
         WHERE SYSSERIALNO = Q_SYSSERIALNO;

        IF Q_COUNT = 0
        THEN
            RES := AP.FNC_GET_MESSAGE_BY_EC(Q_LANGUAGE, 'BTSSFC00006');
            RAISE Q_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM MFWORKSTATUS
         WHERE SYSSERIALNO = Q_SYSSERIALNO AND PARENTSN IS NOT NULL;

        IF Q_COUNT > 0
        THEN
            RES := AP.FNC_GET_MESSAGE_BY_EC(Q_LANGUAGE, 'BTSSFC00088');
            RAISE Q_EXIT;
        END IF;

--        SELECT COUNT (*)
--          INTO Q_COUNT
--          FROM MFWORKSTATUS A, MFWORKORDER B
--         WHERE     SYSSERIALNO = IN_DATA
--               AND A.WORKORDERNO = B.WORKORDERNO
--               AND CLOSED = '1';
--
--        IF Q_COUNT > 0
--        THEN
--            RES := 'PC - THE WO IS CLOSED!';
--            RAISE Q_EXIT;
--        END IF;

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM MFWORKSTATUS
         WHERE SYSSERIALNO = Q_SYSSERIALNO AND SHIPPED = 1;

        IF Q_COUNT > 0
        THEN
            RES := AP.FNC_GET_MESSAGE_BY_EC(Q_LANGUAGE, 'BTSSFC00004');
            RAISE Q_EXIT;
        END IF;

        OPEN RES_TABLE FOR
              SELECT B.SYSSERIALNO     AS SYSSERIALNO,
                     A.ROUTEID         AS ROUTEID,
                     A.EVENTPOINT      AS EVENTPOINT,
                     A.EVENTSEQNO      AS EVENTSEQNO
                FROM SFCROUTEDEFB A, MFWORKSTATUS B
               WHERE     A.ROUTEID = B.ROUTEID
                     AND B.SYSSERIALNO = Q_SYSSERIALNO
                     AND A.ROUTEID IN
                             (SELECT A.ROUTEID
                                FROM MFWORKSTATUS A, MFWORKORDER B
                               WHERE     A.ROUTEID = B.ROUTEID
                                     AND A.SYSSERIALNO = Q_SYSSERIALNO)
                     AND EVENTPOINT <> 'SMTLOADING'
            ORDER BY EVENTSEQNO;

        RES := 'OK CHECK SSN';
    ELSIF IN_EVENT = 'GET_EVENTPOINT'
    THEN
        Q_IN_DATA := JSON (IN_DATA);
        Q_TYPE_CONTROL := JSON_EXT.GET_STRING (Q_IN_DATA, 'TYPE_CONTROL');
        Q_INPUT := JSON_EXT.GET_STRING (Q_IN_DATA, 'INPUT');

        IF Q_TYPE_CONTROL = 'BY_WO'
        THEN
            OPEN RES_TABLE FOR
                  SELECT C.EVENTPOINT, A.SKUNO
                    FROM MFWORKORDER A
                         LEFT OUTER JOIN SFCCODELIKE B ON A.SKUNO = B.SKUNO
                         LEFT OUTER JOIN SFCROUTEDEFB C
                             ON B.SFCROUTE = C.ROUTEID
                   WHERE A.WORKORDERNO = Q_INPUT
                ORDER BY EVENTSEQNO;
        ELSE
            OPEN RES_TABLE FOR
                  SELECT B.SYSSERIALNO     AS SYSSERIALNO,
                         A.ROUTEID         AS ROUTEID,
                         A.EVENTPOINT      AS EVENTPOINT,
                         A.EVENTSEQNO      AS EVENTSEQNO
                    FROM SFCROUTEDEFB A, MFWORKSTATUS B
                   WHERE     A.ROUTEID = B.ROUTEID
                         AND B.SYSSERIALNO = Q_INPUT
                         AND A.ROUTEID IN
                                 (SELECT A.ROUTEID
                                    FROM MFWORKSTATUS A, MFWORKORDER B
                                   WHERE     A.ROUTEID = B.ROUTEID
                                         AND A.SYSSERIALNO = Q_INPUT)
                         AND EVENTPOINT <> 'SMTLOADING'
                ORDER BY EVENTSEQNO;
        END IF;

        RES := 'OK CTR_GET_EVENTPOINT ' || Q_TYPE_CONTROL || Q_INPUT;
    ELSIF IN_EVENT = 'CTR_SAVE_DATA'
    THEN
         OPEN RES_TABLE FOR SELECT 'QA_HOLD CTR_SAVE_DATA NO TABLE RETURN' MESSAGE FROM DUAL;
        Q_IN_DATA := JSON (IN_DATA);
        Q_TYPE_CONTROL := JSON_EXT.GET_STRING (Q_IN_DATA, 'TYPE_CONTROL');
        Q_CTR_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'CTR_NO');
        Q_SKUNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SKUNO');
        Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
        Q_WORKORDERNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'WORKORDERNO');
        Q_TYPE_STATION := JSON_EXT.GET_STRING (Q_IN_DATA, 'TYPE_STATION');
        Q_SYSSERIALNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SYSSERIALNO');
        Q_LIST_STATION := JSON_EXT.GET_STRING (Q_IN_DATA, 'LIST_STATION');
        Q_LIST_SSN := JSON_EXT.GET_STRING (Q_IN_DATA, 'LIST_SSN');
        Q_REASON := JSON_EXT.GET_STRING (Q_IN_DATA, 'REASON');

        --        Q_TYPE_CONTROL := 'BY_WO';
        --        Q_CTR_NO := 'CRW-20240404001';
        --        Q_EMP_NO := 'V1017527';
        --        Q_WORKORDERNO := '002690001649';
        --        Q_TYPE_STATION := 'RIGHTPOINT';
        --        Q_LIST_STATION := 'CARTON';
        --        Q_REASON := 'ABC';

        IF Q_TYPE_CONTROL = 'BY_WO'
        THEN
            SELECT SKUNO
              INTO Q_SKUNO
              FROM MFWORKORDER
             WHERE WORKORDERNO = Q_WORKORDERNO;

            SELECT COUNT (*)
              INTO Q_QTY
              FROM MFWORKSTATUS
             WHERE     WORKORDERNO = Q_WORKORDERNO
                   AND PARENTSN IS NULL
                   AND SHIPPED = '0';

            SELECT COUNT (*)
              INTO Q_COUNT
              FROM SFCCONTROLRUN
             WHERE CTRNO = Q_CTR_NO;

            IF Q_COUNT > 0
            THEN
                RES := 'QA - THE CTRNO ALREADY EXIST!';
                RAISE Q_EXIT;
            END IF;

            INSERT INTO SFCCONTROLRUN
                 VALUES (Q_CTR_NO,
                         Q_REASON,
                         Q_SKUNO,
                         Q_QTY,
                         Q_EMP_NO,
                         SYSDATE,
                         1,
                         0,
                         Q_WORKORDERNO);


            FOR GET_DATA
                IN (SELECT SYSSERIALNO
                      FROM MFWORKSTATUS
                     WHERE     WORKORDERNO = Q_WORKORDERNO
                           AND PARENTSN IS NULL
                           AND SHIPPED = '0')
            LOOP
                IF Q_TYPE_STATION = 'RIGHTPOINT'
                THEN
                   <<INSERT_LOOP>>
                    FOR I IN 1 .. REGEXP_COUNT (Q_LIST_STATION, ',') + 1
                    LOOP
                        BEGIN
                            Q_STATION :=
                                REGEXP_SUBSTR (Q_LIST_STATION,
                                               '[^,]+',
                                               1,
                                               I);

                            --                            SELECT COUNT (*)
                            --                              INTO Q_COUNT
                            --                              FROM SFCROUTEDEFB  A,
                            --                                   (SELECT *
                            --                                      FROM SFCROUTEDEFB
                            --                                     WHERE     ROUTEID =
                            --                                               (SELECT ROUTEID
                            --                                                  FROM MFWORKSTATUS
                            --                                                 WHERE SYSSERIALNO =
                            --                                                       GET_DATA.SYSSERIALNO)
                            --                                           AND EVENTPOINT = Q_STATION) B
                            --                             WHERE     A.ROUTEID =
                            --                                       (SELECT ROUTEID
                            --                                          FROM MFWORKSTATUS
                            --                                         WHERE SYSSERIALNO =
                            --                                               GET_DATA.SYSSERIALNO)
                            --                                   AND A.EVENTPOINT =
                            --                                       (SELECT NEXTEVENT
                            --                                          FROM MFWORKSTATUS
                            --                                         WHERE SYSSERIALNO =
                            --                                               GET_DATA.SYSSERIALNO)
                            --                                   AND A.ROUTEID = B.ROUTEID
                            --                                   AND A.EVENTSEQNO <= B.EVENTSEQNO;
                            INSERT INTO SFCCONTROLRUN_DTL (CTRNO,
                                                           CTRSN,
                                                           WORKORDERNO,
                                                           STATION,
                                                           STATUS,
                                                           LOCKBY,
                                                           LOCKDATE)
                                 VALUES (Q_CTR_NO,
                                         GET_DATA.SYSSERIALNO,
                                         Q_WORKORDERNO,
                                         Q_STATION,
                                         '0',
                                         Q_EMP_NO,
                                         SYSDATE);
                        EXCEPTION
                            WHEN OTHERS
                            THEN
                                RES :=
                                       'ERROR WHEN INSERT '
                                    || GET_DATA.SYSSERIALNO
                                    || ': '
                                    || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
                                EXIT INSERT_LOOP;
                        END;
                    END LOOP;
                ELSE
                    INSERT INTO SFCCONTROLRUN_HOLD (CTRNO,
                                                    SKUNO,
                                                    SYSSERIALNO,
                                                    HOLDFLAG,
                                                    HOLDBY,
                                                    LASTEDITDATE)
                         VALUES (Q_CTR_NO,
                                 Q_SKUNO,
                                 GET_DATA.SYSSERIALNO,
                                 '2',
                                 Q_EMP_NO,
                                 SYSDATE);
                END IF;

                UPDATE MFWORKSTATUS
                   SET PARENTSN = Q_CTR_NO
                 WHERE SYSSERIALNO = GET_DATA.SYSSERIALNO;
            END LOOP;
        ELSE
            SELECT COUNT (*)
              INTO Q_COUNT
              FROM SFCCONTROLRUN
             WHERE CTRNO = Q_CTR_NO;

            IF Q_COUNT > 0
            THEN
                RES := 'QA - THE CTRNO ALREADY EXIST!';
                RAISE Q_EXIT;
            END IF;

            INSERT INTO SFCCONTROLRUN
                 VALUES (Q_CTR_NO,
                         Q_REASON,
                         Q_SKUNO,
                         Q_QTY,
                         Q_EMP_NO,
                         SYSDATE,
                         2,
                         0,
                         '');


            FOR I IN 1 .. REGEXP_COUNT (Q_LIST_SSN, ',') + 1
            LOOP
                Q_SYSSERIALNO :=
                    REGEXP_SUBSTR (Q_LIST_SSN,
                                   '[^,]+',
                                   1,
                                   I);

                SELECT COUNT (*)
                  INTO Q_COUNT
                  FROM MFWORKSTATUS
                 WHERE     SYSSERIALNO = Q_SYSSERIALNO
                       AND PARENTSN IS NULL
                       AND SHIPPED = '0';

                IF Q_COUNT > 0
                THEN
                    SELECT SKUNO, A.WORKORDERNO
                      INTO Q_SKUNO, Q_WORKORDERNO
                      FROM MFWORKSTATUS A, MFWORKORDER B
                     WHERE     A.WORKORDERNO = B.WORKORDERNO
                           AND SYSSERIALNO = Q_SYSSERIALNO;

                    IF Q_TYPE_STATION = 'RIGHTPOINT'
                    THEN
                       <<INSERT_LOOP>>
                        FOR I IN 1 .. REGEXP_COUNT (Q_LIST_STATION, ',') + 1
                        LOOP
                            BEGIN
                                Q_STATION :=
                                    REGEXP_SUBSTR (Q_LIST_STATION,
                                                   '[^,]+',
                                                   1,
                                                   I);

                                --                                SELECT COUNT (*)
                                --                                  INTO Q_COUNT
                                --                                  FROM SFCROUTEDEFB  A,
                                --                                       (SELECT *
                                --                                          FROM SFCROUTEDEFB
                                --                                         WHERE     ROUTEID =
                                --                                                   (SELECT ROUTEID
                                --                                                      FROM MFWORKSTATUS
                                --                                                     WHERE SYSSERIALNO =
                                --                                                           Q_SYSSERIALNO)
                                --                                               AND EVENTPOINT = Q_STATION) B
                                --                                 WHERE     A.ROUTEID =
                                --                                           (SELECT ROUTEID
                                --                                              FROM MFWORKSTATUS
                                --                                             WHERE SYSSERIALNO =
                                --                                                   Q_SYSSERIALNO)
                                --                                       AND A.EVENTPOINT =
                                --                                           (SELECT NEXTEVENT
                                --                                              FROM MFWORKSTATUS
                                --                                             WHERE SYSSERIALNO =
                                --                                                   Q_SYSSERIALNO)
                                --                                       AND A.ROUTEID = B.ROUTEID
                                --                                       AND A.EVENTSEQNO <= B.EVENTSEQNO;


                                INSERT INTO SFCCONTROLRUN_DTL (CTRNO,
                                                               CTRSN,
                                                               WORKORDERNO,
                                                               STATION,
                                                               STATUS,
                                                               LOCKBY,
                                                               LOCKDATE)
                                     VALUES (Q_CTR_NO,
                                             Q_SYSSERIALNO,
                                             Q_WORKORDERNO,
                                             Q_STATION,
                                             '0',
                                             Q_EMP_NO,
                                             SYSDATE);
                            EXCEPTION
                                WHEN OTHERS
                                THEN
                                    RES :=
                                           'ERROR WHEN INSERT '
                                        || Q_SYSSERIALNO
                                        || ': '
                                        || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
                                    EXIT INSERT_LOOP;
                            END;
                        END LOOP;
                    ELSE
                        INSERT INTO SFCCONTROLRUN_HOLD (CTRNO,
                                                        SKUNO,
                                                        SYSSERIALNO,
                                                        HOLDFLAG,
                                                        HOLDBY,
                                                        LASTEDITDATE)
                             VALUES (Q_CTR_NO,
                                     Q_SKUNO,
                                     Q_SYSSERIALNO,
                                     '2',
                                     Q_EMP_NO,
                                     SYSDATE);
                    END IF;

                    UPDATE MFWORKSTATUS
                       SET PARENTSN = Q_CTR_NO
                     WHERE SYSSERIALNO = Q_SYSSERIALNO;
                END IF;
            END LOOP;

            UPDATE SFCCONTROLRUN
               SET SKUNO = Q_SKUNO, SERNO = Q_WORKORDERNO
             WHERE CTRNO = Q_CTR_NO;
        END IF;

        IF Q_TYPE_STATION = 'RIGHTPOINT'
        THEN
            OPEN RES_TABLE FOR
                SELECT A.CTRNO,
                       REASON,
                       SKUNO,
                       WORKORDERNO,
                       CTRSN,
                       STATION,
                       LOCKBY,
                       LOCKDATE
                  FROM SFCCONTROLRUN A, SFCCONTROLRUN_DTL B
                 WHERE A.CTRNO = Q_CTR_NO AND A.CTRNO = B.CTRNO;
        ELSE
            OPEN RES_TABLE FOR
                SELECT A.CTRNO,
                       REASON,
                       A.SKUNO,
                       SERNO     WORKORDERNO,
                       SYSSERIALNO,
                       HOLDBY,
                       B.LASTEDITDATE
                  FROM SFCCONTROLRUN A, SFCCONTROLRUN_HOLD B
                 WHERE A.CTRNO = Q_CTR_NO AND A.CTRNO = B.CTRNO;
        END IF;

        RES := 'OK CTR_SAVE_DATA';
    ELSIF IN_EVENT = 'TEST_API'
    THEN
        RES := 'OK';
    ELSE
        RES := 'NO EVENT, PLEASE CALL IT CHECK!';
        RAISE Q_EXIT;
    END IF;
EXCEPTION
    WHEN Q_EXIT
    THEN
        ROLLBACK;
    WHEN OTHERS
    THEN
        ROLLBACK;
        RES := 'EXCEPTION AP.QA_HOLD:' || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
END;
/

