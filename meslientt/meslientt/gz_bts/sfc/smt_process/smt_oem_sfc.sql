CREATE OR REPLACE PROCEDURE AP.SMT_OEM_SFC (IN_EVENT    IN     VARCHAR2,
                                            IN_DATA     IN     VARCHAR2,
                                            RES            OUT VARCHAR2,
                                            RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Create by Simba 2024/04/16--------------------------
    Q_IN_DATA       JSON;
    Q_SYSSERIALNO   VARCHAR2 (20);
    Q_EMP_NO        VARCHAR2 (20);
    Q_WORKORDERNO   VARCHAR2 (20);
    Q_SKUNO         VARCHAR2 (30);
    Q_OEM_SKUNO     VARCHAR2 (30);
    Q_STATION       VARCHAR2 (30);
    Q_TYPE          VARCHAR2 (20);
    Q_TEMP_SN       VARCHAR2 (20);
    Q_FACTORYID     VARCHAR2 (10);
    Q_ROUTE_ID      VARCHAR2 (30);
    Q_LANGUAGE      VARCHAR2 (10);
    Q_SEQNO         NUMBER;
    Q_LIST_SN       CLOB;
    Q_COUNT         INT;
    Q_EXIT          EXCEPTION;
BEGIN
    RES := 'NG';

    OPEN RES_TABLE FOR SELECT 'SMT_OEM_SFC NO TABLE RETURN' MESSAGE FROM DUAL;

    IF IN_EVENT = 'CHECK_WO'
    THEN
        Q_IN_DATA := JSON (IN_DATA);
        Q_WORKORDERNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'WORKORDERNO');
        Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
        Q_LANGUAGE := JSON_EXT.GET_STRING (Q_IN_DATA, 'LANGUAGE');

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM MFWORKORDER
         WHERE WORKORDERNO = Q_WORKORDERNO;

        IF Q_COUNT = 0
        THEN
            RES := AP.FNC_GET_MESSAGE_BY_EC (Q_LANGUAGE, 'BTSSFC00009');
            RAISE Q_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM MFWORKORDER
         WHERE WORKORDERNO = Q_WORKORDERNO AND CLOSED = '1';

        IF Q_COUNT > 0
        THEN
            RES := AP.FNC_GET_MESSAGE_BY_EC (Q_LANGUAGE, 'BTSSFC00068');
            RAISE Q_EXIT;
        END IF;

          SELECT COUNT (*)
            INTO Q_COUNT
            FROM SFCROUTEDEFB
           WHERE     ROUTEID =
                     (SELECT ROUTEID
                        FROM MFWORKORDER
                       WHERE WORKORDERNO = Q_WORKORDERNO AND ROWNUM = 1)
                 AND EVENTSEQNO <> '10'
        ORDER BY EVENTSEQNO;

        IF Q_COUNT = 0
        THEN
            RES := AP.FNC_GET_MESSAGE_BY_EC (Q_LANGUAGE, 'BTSSFC00094');
            RAISE Q_EXIT;
        END IF;

        OPEN RES_TABLE FOR
              SELECT EVENTPOINT
                FROM SFCROUTEDEFB
               WHERE     ROUTEID =
                         (SELECT ROUTEID
                            FROM MFWORKORDER
                           WHERE WORKORDERNO = Q_WORKORDERNO AND ROWNUM = 1)
                     AND EVENTSEQNO <> '10'
            ORDER BY EVENTSEQNO;

        RES := 'OK OEM_CHECK_WO';
    ELSIF IN_EVENT = 'CHECK_SN'
    THEN
        Q_IN_DATA := JSON (IN_DATA);
        Q_WORKORDERNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'WORKORDERNO');
        Q_SYSSERIALNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SYSSERIALNO');
        Q_STATION := JSON_EXT.GET_STRING (Q_IN_DATA, 'STATION');
        Q_TYPE := JSON_EXT.GET_STRING (Q_IN_DATA, 'TYPE');
        Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
        Q_LANGUAGE := JSON_EXT.GET_STRING (Q_IN_DATA, 'LANGUAGE');

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM MFWORKORDER
         WHERE WORKORDERNO = Q_WORKORDERNO;

        IF Q_COUNT = 0
        THEN
            RES := AP.FNC_GET_MESSAGE_BY_EC (Q_LANGUAGE, 'BTSSFC00009');
            RAISE Q_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM MFWORKORDER
         WHERE WORKORDERNO = Q_WORKORDERNO AND CLOSED = '1';

        IF Q_COUNT > 0
        THEN
            RES := AP.FNC_GET_MESSAGE_BY_EC (Q_LANGUAGE, 'BTSSFC00068');
            RAISE Q_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM MFWORKSTATUS
         WHERE SYSSERIALNO = Q_SYSSERIALNO;

        IF Q_COUNT > 0
        THEN
            RES := AP.FNC_GET_MESSAGE_BY_EC (Q_LANGUAGE, 'BTSSFC00110');
            RAISE Q_EXIT;
        END IF;



        SELECT FACTORYID, SKUNO, ROUTEID
          INTO Q_FACTORYID, Q_SKUNO, Q_ROUTE_ID
          FROM MFWORKORDER
         WHERE WORKORDERNO = Q_WORKORDERNO;


        SELECT COUNT (*)
          INTO Q_COUNT
          FROM MFWORKORDERSPACE
         WHERE     WORKORDERNO = Q_WORKORDERNO
               AND SYSSERIALNO >= '*PCBA'
               AND SYSSERIALNO <= '*PCBA-99999999'
               AND ROWNUM = 1;

        IF Q_COUNT = 0
        THEN
            RES := 'PE - SN RANGE IS FULL!';
            RAISE Q_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM SFCROUTEDEFB
         WHERE ROUTEID = Q_ROUTE_ID AND NEXTEVENTPOINT = Q_STATION;

        IF Q_COUNT = 0
        THEN
            RES := 'SMT - EVENTNAME ERROR!';
            RAISE Q_EXIT;
        END IF;

        SELECT MIN (SYSSERIALNO)
          INTO Q_TEMP_SN
          FROM MFWORKORDERSPACE
         WHERE     WORKORDERNO = Q_WORKORDERNO
               AND SYSSERIALNO <= '*PCBA-99999999';

        SELECT SYSSERIALNO, SEQNO
          INTO Q_TEMP_SN, Q_SEQNO
          FROM MFWORKORDERSPACE
         WHERE     WORKORDERNO = Q_WORKORDERNO
               AND SYSSERIALNO >= '*PCBA'
               AND SYSSERIALNO <= '*PCBA-99999999'
               AND ROWNUM = 1;

        --        IF Q_TYPE = 'SHANGHAI' THEN
        --            RES := 'THE FUNCTION CAN NOT USE!';
        --            RAISE Q_EXIT;
        --            SELECT COUNT(*) INTO Q_COUNT FROM MFWORKSTATUS@SHBTSSFC WHERE SYSSERIALNO = Q_SYSSERIALNO;
        --
        --            IF Q_COUNT = 0 THEN
        --                RES := 'SMT - SN IS NOT EXIST IN SHANGHAI SYSTEM';
        --                RAISE Q_EXIT;
        --            END IF;
        --            SELECT SKUNO INTO Q_OEM_SKUNO FROM MFWORKORDER@SHBTSSFC WHERE WORKORDERNO = (SELECT WORKORDERNO FROM MFWORKSTATUS@SHBTSSFC WHERE SYSSERIALNO = Q_SYSSERIALNO);
        --            IF LENGTH(Q_OEM_SKUNO) = 8 THEN
        --                SELECT SKUNO || SKUVERSION INTO Q_OEM_SKUNO FROM MFWORKORDER@SHBTSSFC WHERE WORKORDERNO = (SELECT WORKORDERNO FROM MFWORKSTATUS@SHBTSSFC WHERE SYSSERIALNO = Q_SYSSERIALNO);
        --            ELSE
        --                 SELECT SKUNO INTO Q_OEM_SKUNO FROM MFWORKORDER@SHBTSSFC WHERE WORKORDERNO = (SELECT WORKORDERNO FROM MFWORKSTATUS@SHBTSSFC WHERE SYSSERIALNO = Q_SYSSERIALNO);
        --            END IF;
        --
        --            IF Q_SKUNO <> Q_OEM_SKUNO THEN
        --                RES := 'SMT - SFC SKUNO <> SHANGHAI SKUNO ('|| Q_SKUNO ||' <> '|| Q_OEM_SKUNO ||')';
        --                RAISE Q_EXIT;
        --            END IF;
        IF SUBSTR (Q_SYSSERIALNO, 1, 2) IN ('DH', 'AY', 'AE')
        THEN
            RES :=
                'SMT - FORMAT (DH, AY, AE) CAN NOT INSERT TO SFC BY THIS PROGRAM!';
            RAISE Q_EXIT;
        END IF;

        UPDATE MFWORKORDERSPACE
           SET SYSSERIALNO = Q_SYSSERIALNO
         WHERE WORKORDERNO = Q_WORKORDERNO AND SYSSERIALNO = Q_TEMP_SN;

        INSERT INTO MFWORKSTATUS (SYSSERIALNO,
                                  WORKORDERNO,
                                  FACTORYID,
                                  BUILDNO,
                                  ROUTEID,
                                  PACKED,
                                  COMPLETED,
                                  SHIPPED,
                                  REPAIRHELD,
                                  CURRENTEVENT,
                                  NEXTEVENT,
                                  QUITED,
                                  PRODUCTSTATUS,
                                  RESEATCOUNT,
                                  RESEAT,
                                  LASTEDITBY,
                                  LASTEDITDT,
                                  STOCKSTATUS,
                                  PRODUCTIONLINE)
             VALUES (Q_SYSSERIALNO,
                     Q_WORKORDERNO,
                     Q_FACTORYID,
                     Q_SEQNO,
                     Q_ROUTE_ID,
                     0,
                     0,
                     0,
                     0,
                     'START',
                     Q_STATION,
                     0,
                     'FRESH',
                     0,
                     0,
                     Q_EMP_NO,
                     SYSDATE,
                     '0',
                     'OEM_SFC');

        INSERT INTO MFSYSEVENT (SYSSERIALNO,
                                EVENTNAME,
                                SCANDATETIME,
                                FACTORYID,
                                PRODUCTIONLINE,
                                SHIFT,
                                SCANBY,
                                PRODUCTSTATUS,
                                SKUNO,
                                WORKORDERNO,
                                ORGSYSSERIALNO,
                                EVENTPASS,
                                EVENTFAIL)
             VALUES (Q_SYSSERIALNO,
                     'START',
                     SYSDATE,
                     Q_FACTORYID,
                     'OEM_SFC',
                     'SHIFT 1',
                     Q_EMP_NO,
                     'FRESH',
                     Q_SKUNO,
                     Q_WORKORDERNO,
                     Q_SYSSERIALNO,
                     1,
                     0);

        RES := 'OK OEM_CHECK_SN';
    ELSIF IN_EVENT = 'IMPORT_EXCEL'
    THEN
        Q_IN_DATA := JSON (IN_DATA);
        Q_WORKORDERNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'WORKORDERNO');
        Q_LIST_SN := JSON_EXT.GET_STRING (Q_IN_DATA, 'LIST_SN');
        Q_STATION := JSON_EXT.GET_STRING (Q_IN_DATA, 'EVENTNAME');
        Q_TYPE := JSON_EXT.GET_STRING (Q_IN_DATA, 'TYPE');
        Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
        Q_LANGUAGE := JSON_EXT.GET_STRING (Q_IN_DATA, 'LANGUAGE');


        SELECT COUNT (*)
          INTO Q_COUNT
          FROM MFWORKORDER
         WHERE WORKORDERNO = Q_WORKORDERNO;

        IF Q_COUNT = 0
        THEN
            RES := AP.FNC_GET_MESSAGE_BY_EC (Q_LANGUAGE, 'BTSSFC00009');
            RAISE Q_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM MFWORKORDER
         WHERE WORKORDERNO = Q_WORKORDERNO AND CLOSED = '1';

        IF Q_COUNT > 0
        THEN
            RES := AP.FNC_GET_MESSAGE_BY_EC (Q_LANGUAGE, 'BTSSFC00068');
            RAISE Q_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM MFWORKORDER
         WHERE WORKORDERNO = Q_WORKORDERNO AND JOBSTARTED = '0';

        IF Q_COUNT > 0
        THEN
            RES := AP.FNC_GET_MESSAGE_BY_EC (Q_LANGUAGE, 'BTSSFC00052');
            RAISE Q_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM SFCROUTEDEFB
         WHERE     ROUTEID = (SELECT ROUTEID
                                FROM MFWORKORDER
                               WHERE WORKORDERNO = Q_WORKORDERNO)
               AND NEXTEVENTPOINT = Q_STATION;

        IF Q_COUNT = 0
        THEN
            RES := 'SMT - EVENTNAME ERROR!';
            RAISE Q_EXIT;
        END IF;

          SELECT COUNT (*)
            INTO Q_COUNT
            FROM SFCROUTEDEFB
           WHERE     ROUTEID =
                     (SELECT ROUTEID
                        FROM MFWORKORDER
                       WHERE WORKORDERNO = Q_WORKORDERNO AND ROWNUM = 1)
                 AND EVENTSEQNO <> '10'
        ORDER BY EVENTSEQNO;

        IF Q_COUNT = 0
        THEN
            RES := AP.FNC_GET_MESSAGE_BY_EC (Q_LANGUAGE, 'BTSSFC00094');
            RAISE Q_EXIT;
        END IF;

        FOR I IN 1 .. REGEXP_COUNT (Q_LIST_SN, ',') + 1
        LOOP
            Q_SYSSERIALNO :=
                REGEXP_SUBSTR (Q_LIST_SN,
                               '[^,]+',
                               1,
                               I);

            SELECT COUNT (*)
              INTO Q_COUNT
              FROM MFWORKSTATUS
             WHERE SYSSERIALNO = Q_SYSSERIALNO;

            IF Q_COUNT > 0
            THEN
                RES := AP.FNC_GET_MESSAGE_BY_EC (Q_LANGUAGE, 'BTSSFC00110');
                GOTO SFCRETURN;
            END IF;



            SELECT FACTORYID, SKUNO, ROUTEID
              INTO Q_FACTORYID, Q_SKUNO, Q_ROUTE_ID
              FROM MFWORKORDER
             WHERE WORKORDERNO = Q_WORKORDERNO;


            SELECT COUNT (*)
              INTO Q_COUNT
              FROM MFWORKORDERSPACE
             WHERE     WORKORDERNO = Q_WORKORDERNO
                   AND SYSSERIALNO >= '*PCBA'
                   AND SYSSERIALNO <= '*PCBA-99999999'
                   AND ROWNUM = 1;

            IF Q_COUNT = 0
            THEN
                RES := 'PE - SN RANGE IS FULL!';
                GOTO SFCRETURN;
            END IF;



            SELECT MIN (SYSSERIALNO)
              INTO Q_TEMP_SN
              FROM MFWORKORDERSPACE
             WHERE     WORKORDERNO = Q_WORKORDERNO
                   AND SYSSERIALNO <= '*PCBA-99999999';

            SELECT SYSSERIALNO, SEQNO
              INTO Q_TEMP_SN, Q_SEQNO
              FROM MFWORKORDERSPACE
             WHERE     WORKORDERNO = Q_WORKORDERNO
                   AND SYSSERIALNO >= '*PCBA'
                   AND SYSSERIALNO <= '*PCBA-99999999'
                   AND ROWNUM = 1;

            IF Q_TYPE = 'SHANGHAI'
            THEN
                RES := 'THE FUNCTION CAN NOT USE';
                RAISE Q_EXIT;
            --            SELECT COUNT(*) INTO Q_COUNT FROM MFWORKSTATUS@SHBTSSFC WHERE SYSSERIALNO = Q_SYSSERIALNO;
            --
            --            IF Q_COUNT = 0 THEN
            --                RES := 'SMT - SN IS NOT EXIST IN SHANGHAI SYSTEM';
            --                RAISE Q_EXIT;
            --            END IF;
            --
            --            IF LENGTH(Q_OEM_SKUNO) = 8 THEN
            --                SELECT SKUNO || SKUVERSION INTO Q_OEM_SKUNO FROM MFWORKORDER WHERE WORKORDERNO = (SELECT WORKORDERNO FROM MFWORKSTATUS@SHBTSSFC WHERE SYSSERIALNO = Q_SYSSERIALNO);
            --            ELSE
            --                 SELECT SKUNO INTO Q_OEM_SKUNO FROM MFWORKORDER WHERE WORKORDERNO = (SELECT WORKORDERNO FROM MFWORKSTATUS@SHBTSSFC WHERE SYSSERIALNO = Q_SYSSERIALNO);
            --            END IF;
            --
            --            IF Q_SKUNO <> Q_OEM_SKUNO THEN
            --                RES := 'SMT - SFC SKUNO <> SHANGHAI SKUNO ('|| Q_SKUNO ||' <> '|| Q_OEM_SKUNO ||')';
            --                RAISE Q_EXIT;
            --            END IF;
            ELSE
                IF SUBSTR (Q_SYSSERIALNO, 1, 2) IN ('DH', 'AY', 'AE')
                THEN
                    RES :=
                        'SMT - FORMAT (DH, AY, AE) CAN NOT INSERT TO SFC BY THIS PROGRAM!';
                    RAISE Q_EXIT;
                END IF;
            END IF;

            UPDATE MFWORKORDERSPACE
               SET SYSSERIALNO = Q_SYSSERIALNO
             WHERE WORKORDERNO = Q_WORKORDERNO AND SYSSERIALNO = Q_TEMP_SN;

            INSERT INTO MFWORKSTATUS (SYSSERIALNO,
                                      WORKORDERNO,
                                      FACTORYID,
                                      BUILDNO,
                                      ROUTEID,
                                      PACKED,
                                      COMPLETED,
                                      SHIPPED,
                                      REPAIRHELD,
                                      CURRENTEVENT,
                                      NEXTEVENT,
                                      QUITED,
                                      PRODUCTSTATUS,
                                      RESEATCOUNT,
                                      RESEAT,
                                      LASTEDITBY,
                                      LASTEDITDT,
                                      STOCKSTATUS,
                                      PRODUCTIONLINE)
                 VALUES (Q_SYSSERIALNO,
                         Q_WORKORDERNO,
                         Q_FACTORYID,
                         Q_SEQNO,
                         Q_ROUTE_ID,
                         0,
                         0,
                         0,
                         0,
                         'START',
                         Q_STATION,
                         0,
                         'FRESH',
                         0,
                         0,
                         Q_EMP_NO,
                         SYSDATE,
                         '0',
                         'OEM_SFC');

            INSERT INTO MFSYSEVENT (SYSSERIALNO,
                                    EVENTNAME,
                                    SCANDATETIME,
                                    FACTORYID,
                                    PRODUCTIONLINE,
                                    SHIFT,
                                    SCANBY,
                                    PRODUCTSTATUS,
                                    SKUNO,
                                    WORKORDERNO,
                                    ORGSYSSERIALNO,
                                    EVENTPASS,
                                    EVENTFAIL)
                 VALUES (Q_SYSSERIALNO,
                         'START',
                         SYSDATE,
                         Q_FACTORYID,
                         'OEM_SFC',
                         'SHIFT 1',
                         Q_EMP_NO,
                         'FRESH',
                         Q_SKUNO,
                         Q_WORKORDERNO,
                         Q_SYSSERIALNO,
                         1,
                         0);

           <<SFCRETURN>>
            RES := 'NEXT';
        END LOOP;

        RES := 'OK IMPORT EXCEL';

        OPEN RES_TABLE FOR
            SELECT ROW_NUMBER () OVER (ORDER BY LASTEDITDT DESC) AS NO, A.*
              FROM (SELECT SYSSERIALNO,
                           A.WORKORDERNO,
                           SKUNO,
                           A.FACTORYID,
                           BUILDNO,
                           CURRENTEVENT,
                           NEXTEVENT,
                           A.LASTEDITBY,
                           A.LASTEDITDT
                      FROM R107 A, R105 B
                     WHERE     A.WORKORDERNO = Q_WORKORDERNO
                           AND A.WORKORDERNO = B.WORKORDERNO) A;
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
               'EXCEPTION AP.SMT_OEM_SFC:'
            || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
        ROLLBACK;
END;
/