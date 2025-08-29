CREATE OR REPLACE PROCEDURE AP.WHS_INVENTORY_REPORT (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     VARCHAR2,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    Q_IN_DATA         JSON;
    Q_LOCATION        SFCRUNTIME.WHS_STOCK_STATUS.NOTEID%TYPE;
    Q_ALL_INVENTORY   VARCHAR2 (6);
    Q_COUNT           NUMBER;
    Q_FLAG_OK         PLS_INTEGER := 0;
    Q_EMP_NO          SFCCONFIG.EUSER.LOGONNAME%TYPE;
    Q_IP_CLIENT       VARCHAR2 (50);
    Q_ACTION_DESC     SFISM4.R_MES_LOG.ACTION_DESC%TYPE;
    Q_ACTION          VARCHAR2 (50);
    Q_LANG            VARCHAR2 (20);
    Q_EXIT            EXCEPTION;
BEGIN
    RES := 'NG';
    Q_IN_DATA := JSON (IN_DATA);

    OPEN RES_TABLE FOR
        SELECT 'WHS_INVENTORY_REPORT NO TABLE RETURN' MESSAGE FROM DUAL;

    CASE IN_EVENT
        WHEN 'SEARCH'
        THEN
            Q_ACTION := JSON_EXT.GET_STRING (Q_IN_DATA, 'ACTION');

            CASE Q_ACTION
                WHEN 'SEARCH_ALL_LOCATION'
                THEN
                    OPEN RES_TABLE FOR
                        SELECT ROW_NUMBER () OVER (ORDER BY LOCATION)
                                   AS STT,
                               RACKID,
                               LOCATION,
                               PALLETQTY
                                   AS MAXQTY,
                               DESCRIPTION,
                               DATA1,
                               DATA2
                          FROM SFCRUNTIME.WHS_STOCK_CONFIG
                         WHERE RACKID = 'WHS-1F';
                WHEN 'SEARCH_TOTAL'
                THEN
                    Q_LOCATION := JSON_EXT.GET_STRING (Q_IN_DATA, 'LOCATION');
                    Q_ALL_INVENTORY := JSON_EXT.GET_STRING (Q_IN_DATA, 'ALL');

                    IF UPPER (Q_ALL_INVENTORY) = 'FALSE'
                    THEN
                        OPEN RES_TABLE FOR
                              SELECT ROW_NUMBER () OVER (ORDER BY A.LOCATION)
                                         AS STT_TOTAL,
                                     A.LOCATION
                                         AS PALLET_NO,
                                     B.NOTEID
                                         AS LOCATION
                                FROM MFWORKSTATUS               A,
                                     SFCRUNTIME.WHS_STOCK_STATUS B
                               WHERE     A.LOCATION = B.PALLETSN
                                     AND A.COMPLETED = '1'
                                     AND A.PACKED = '1'
                                     AND A.SHIPPED = '0'
                                     AND A.FACTORYID IN ('VNEB', 'VNER')
                                     AND A.NEXTEVENT = 'JOBFINISH'
                                     AND B.NOTEID = Q_LOCATION
                            GROUP BY A.LOCATION, B.NOTEID;
                    ELSE
                        OPEN RES_TABLE FOR
                              SELECT ROW_NUMBER () OVER (ORDER BY A.LOCATION)
                                         AS STT_TOTAL,
                                     A.LOCATION
                                         AS PALLET_NO,
                                     B.NOTEID
                                         AS LOCATION
                                FROM MFWORKSTATUS               A,
                                     SFCRUNTIME.WHS_STOCK_STATUS B
                               WHERE     A.LOCATION = B.PALLETSN
                                     AND A.COMPLETED = '1'
                                     AND A.PACKED = '1'
                                     AND A.SHIPPED = '0'
                                     AND A.FACTORYID IN ('VNEB', 'VNER')
                                     AND A.NEXTEVENT = 'JOBFINISH'
                            GROUP BY A.LOCATION, B.NOTEID;
                    END IF;
                WHEN 'SEARCH_MISSING'
                THEN
                    Q_LOCATION := JSON_EXT.GET_STRING (Q_IN_DATA, 'LOCATION');
                    Q_ALL_INVENTORY := JSON_EXT.GET_STRING (Q_IN_DATA, 'ALL');

                    IF UPPER (Q_ALL_INVENTORY) = 'FALSE'
                    THEN
                        OPEN RES_TABLE FOR
                              SELECT ROW_NUMBER () OVER (ORDER BY PALLETSN)
                                         AS STT_MISSING,
                                     PALLETSN
                                         AS PALLET_NO,
                                     C.SKUNO,
                                     CURRENTEVENT
                                         AS STATION,
                                     NOTEID
                                         AS LOCATION
                                FROM MFWORKSTATUS               A,
                                     SFCRUNTIME.WHS_STOCK_STATUS B,
                                     MFWORKORDER                C
                               WHERE     A.LOCATION = B.PALLETSN
                                     AND A.WORKORDERNO = C.WORKORDERNO
                                     AND A.COMPLETED = '1'
                                     AND A.PACKED = '1'
                                     AND A.SHIPPED = '0'
                                     AND A.FACTORYID IN ('VNEB', 'VNER')
                                     AND A.NEXTEVENT = 'JOBFINISH'
                                     AND A.LOCATION NOT IN
                                             (SELECT DATA1
                                                FROM SFCRUNTIME.PDA_TEMP_DATA
                                               WHERE FUCTIONNAME =
                                                     'WHS_DAILY_INVENTORY')
                                     AND NOTEID = Q_LOCATION
                            GROUP BY PALLETSN,
                                     NOTEID,
                                     CURRENTEVENT,
                                     SKUNO;
                    ELSE
                        OPEN RES_TABLE FOR
                              SELECT ROW_NUMBER () OVER (ORDER BY PALLETSN)
                                         AS STT_MISSING,
                                     PALLETSN
                                         AS PALLET_NO,
                                     C.SKUNO,
                                     NEXTEVENT
                                         AS STATION,
                                     NOTEID
                                         AS LOCATION
                                FROM MFWORKSTATUS               A,
                                     SFCRUNTIME.WHS_STOCK_STATUS B,
                                     MFWORKORDER                C
                               WHERE     A.LOCATION = B.PALLETSN
                                     AND A.WORKORDERNO = C.WORKORDERNO
                                     AND A.COMPLETED = '1'
                                     AND A.PACKED = '1'
                                     AND A.SHIPPED = '0'
                                     AND A.FACTORYID IN ('VNEB', 'VNER')
                                     AND A.NEXTEVENT = 'JOBFINISH'
                                     AND A.LOCATION NOT IN
                                             (SELECT DATA1
                                                FROM SFCRUNTIME.PDA_TEMP_DATA
                                               WHERE FUCTIONNAME =
                                                     'WHS_DAILY_INVENTORY')
                            GROUP BY PALLETSN,
                                     NOTEID,
                                     NEXTEVENT,
                                     SKUNO;
                    END IF;
                WHEN 'SEARCH_SCANNED'
                THEN
                    Q_LOCATION := JSON_EXT.GET_STRING (Q_IN_DATA, 'LOCATION');
                    Q_ALL_INVENTORY := JSON_EXT.GET_STRING (Q_IN_DATA, 'ALL');

                    IF UPPER (Q_ALL_INVENTORY) = 'FALSE'
                    THEN
                        OPEN RES_TABLE FOR
                            SELECT ROW_NUMBER () OVER (ORDER BY DATA1)
                                       AS STT_SCANNED,
                                   DATA1
                                       AS PALLET_NO,
                                   DATA4
                                       AS QTY,
                                   DATA3
                                       AS SKUNO,
                                   DATA2
                                       AS LOCATION,
                                   DATA9
                                       AS DATETIME
                              FROM SFCRUNTIME.PDA_TEMP_DATA
                             WHERE     FUCTIONNAME = 'WHS_DAILY_INVENTORY'
                                   AND DATA2 = Q_LOCATION;
                    ELSE
                        OPEN RES_TABLE FOR
                            SELECT ROW_NUMBER () OVER (ORDER BY DATA1)
                                       AS STT_SCANNED,
                                   DATA1
                                       AS PALLET_NO,
                                   DATA4
                                       AS QTY,
                                   DATA3
                                       AS SKUNO,
                                   DATA2
                                       AS LOCATION,
                                   DATA9
                                       AS DATETIME
                              FROM SFCRUNTIME.PDA_TEMP_DATA
                             WHERE FUCTIONNAME = 'WHS_DAILY_INVENTORY';
                    END IF;
                WHEN 'SEARCH_STATISTICS'
                THEN
                    OPEN RES_TABLE FOR
                        SELECT *
                          FROM (  SELECT ROW_NUMBER () OVER (ORDER BY DATETIME)
                                             AS STT,
                                         TOTAL,
                                         MISSING,
                                         SCANNED,
                                         TO_CHAR (DATETIME,
                                                  'YYYY-MM-DD HH24:MI:SS')
                                             DATETIME,
                                         STATUS
                                    FROM AP.R_TOTAL_INVENTORY
                                ORDER BY DATETIME DESC)
                         WHERE ROWNUM <= 22;
                ELSE
                    RES := 'NO ACTION IN SEARCH EVENT, PLEASE CALL IT CHECK!';
                    RAISE Q_EXIT;
            END CASE;

            RES := 'OK SEARCH';
        WHEN 'FINISH'
        THEN
            SELECT COUNT (*)
              INTO Q_COUNT
              FROM (  SELECT ROW_NUMBER () OVER (ORDER BY PALLETSN)
                                 AS STT_MISSING,
                             PALLETSN
                                 AS PALLET_NO,
                             C.SKUNO,
                             NEXTEVENT
                                 AS STATION,
                             NOTEID
                                 AS LOCATION
                        FROM MFWORKSTATUS               A,
                             SFCRUNTIME.WHS_STOCK_STATUS B,
                             MFWORKORDER                C
                       WHERE     A.LOCATION = B.PALLETSN
                             AND A.WORKORDERNO = C.WORKORDERNO
                             AND A.COMPLETED = '1'
                             AND A.PACKED = '1'
                             AND A.SHIPPED = '0'
                             AND A.FACTORYID IN ('VNEB', 'VNER')
                             AND A.NEXTEVENT = 'JOBFINISH'
                             AND A.LOCATION NOT IN
                                     (SELECT DATA1
                                        FROM SFCRUNTIME.PDA_TEMP_DATA
                                       WHERE FUCTIONNAME =
                                             'WHS_DAILY_INVENTORY')
                    GROUP BY PALLETSN,
                             NOTEID,
                             NEXTEVENT,
                             SKUNO);

            IF Q_COUNT = 0
            THEN
                SELECT COUNT (*)
                  INTO Q_COUNT
                  FROM SFCRUNTIME.PDA_TEMP_DATA
                 WHERE     FUCTIONNAME = 'WHS_DAILY_INVENTORY'
                       AND DATA1 NOT IN
                               (SELECT PALLET_NO
                                  FROM (  SELECT ROW_NUMBER ()
                                                     OVER (ORDER BY A.LOCATION)
                                                     AS STT_TOTAL,
                                                 A.LOCATION
                                                     AS PALLET_NO,
                                                 B.NOTEID
                                                     AS LOCATION
                                            FROM MFWORKSTATUS               A,
                                                 SFCRUNTIME.WHS_STOCK_STATUS B
                                           WHERE     A.LOCATION = B.PALLETSN
                                                 AND A.COMPLETED = '1'
                                                 AND A.PACKED = '1'
                                                 AND A.SHIPPED = '0'
                                                 AND A.FACTORYID IN
                                                         ('VNEB', 'VNER')
                                                 AND A.NEXTEVENT = 'JOBFINISH'
                                        GROUP BY A.LOCATION, B.NOTEID));

                IF Q_COUNT = 0
                THEN
                    SELECT COUNT (*)
                      INTO Q_COUNT
                      FROM (  SELECT ROW_NUMBER () OVER (ORDER BY A.LOCATION)
                                         AS STT_TOTAL,
                                     A.LOCATION
                                         AS PALLET_NO,
                                     B.NOTEID
                                         AS LOCATION
                                FROM MFWORKSTATUS               A,
                                     SFCRUNTIME.WHS_STOCK_STATUS B
                               WHERE     A.LOCATION = B.PALLETSN
                                     AND A.COMPLETED = '1'
                                     AND A.PACKED = '1'
                                     AND A.SHIPPED = '0'
                                     AND A.FACTORYID IN ('VNEB', 'VNER')
                                     AND A.NEXTEVENT = 'JOBFINISH'
                            GROUP BY A.LOCATION, B.NOTEID)
                     WHERE PALLET_NO NOT IN
                               (SELECT DATA1
                                  FROM SFCRUNTIME.PDA_TEMP_DATA
                                 WHERE FUCTIONNAME = 'WHS_DAILY_INVENTORY');

                    IF Q_COUNT = 0
                    THEN
                        SELECT COUNT (*)
                          INTO Q_COUNT
                          FROM (  SELECT DATA1, COUNT (DATA1) AS CO
                                    FROM SFCRUNTIME.PDA_TEMP_DATA
                                   WHERE FUCTIONNAME = 'WHS_DAILY_INVENTORY'
                                GROUP BY DATA1)
                         WHERE CO > '1';

                        IF Q_COUNT = 0
                        THEN
                            Q_FLAG_OK := 1;
                        ELSE
                            Q_FLAG_OK := 0;
                        END IF;
                    ELSE
                        Q_FLAG_OK := 0;
                    END IF;
                ELSE
                    Q_FLAG_OK := 0;
                END IF;
            ELSE
                Q_FLAG_OK := 0;
            END IF;

            IF Q_FLAG_OK = 1
            THEN
                INSERT INTO AP.R_TOTAL_INVENTORY
                    SELECT TOTAL,
                           MISSING,
                           SCANNED,
                           SYSDATE     AS DATETIME,
                           'OK'        AS STATUS
                      FROM (SELECT TOTAL, MISSING, X.NEED
                              FROM (SELECT COUNT (*) AS TOTAL, 'NEED' AS NEED
                                      FROM (  SELECT ROW_NUMBER ()
                                                         OVER (
                                                             ORDER BY
                                                                 A.LOCATION)
                                                         AS STT_TOTAL,
                                                     A.LOCATION
                                                         AS PALLET_NO,
                                                     B.NOTEID
                                                         AS LOCATION
                                                FROM MFWORKSTATUS A,
                                                     SFCRUNTIME.WHS_STOCK_STATUS
                                                     B
                                               WHERE     A.LOCATION =
                                                         B.PALLETSN
                                                     AND A.COMPLETED = '1'
                                                     AND A.PACKED = '1'
                                                     AND A.SHIPPED = '0'
                                                     AND A.FACTORYID IN
                                                             ('VNEB', 'VNER')
                                                     AND A.NEXTEVENT =
                                                         'JOBFINISH'
                                            GROUP BY A.LOCATION, B.NOTEID)) X
                                   FULL OUTER JOIN
                                   (SELECT COUNT (*)     AS MISSING,
                                           'NEED'        AS NEED
                                      FROM (  SELECT ROW_NUMBER ()
                                                         OVER (
                                                             ORDER BY PALLETSN)
                                                         AS STT_MISSING,
                                                     PALLETSN
                                                         AS PALLET_NO,
                                                     C.SKUNO,
                                                     NEXTEVENT
                                                         AS STATION,
                                                     NOTEID
                                                         AS LOCATION
                                                FROM MFWORKSTATUS A,
                                                     SFCRUNTIME.WHS_STOCK_STATUS
                                                     B,
                                                     MFWORKORDER C
                                               WHERE     A.LOCATION =
                                                         B.PALLETSN
                                                     AND A.WORKORDERNO =
                                                         C.WORKORDERNO
                                                     AND A.COMPLETED = '1'
                                                     AND A.PACKED = '1'
                                                     AND A.SHIPPED = '0'
                                                     AND A.FACTORYID IN
                                                             ('VNEB', 'VNER')
                                                     AND A.NEXTEVENT =
                                                         'JOBFINISH'
                                                     AND A.LOCATION NOT IN
                                                             (SELECT DATA1
                                                                FROM SFCRUNTIME.PDA_TEMP_DATA
                                                               WHERE FUCTIONNAME =
                                                                     'WHS_DAILY_INVENTORY')
                                            GROUP BY PALLETSN,
                                                     NOTEID,
                                                     NEXTEVENT,
                                                     SKUNO)) Y
                                       ON X.NEED = Y.NEED) U
                           FULL OUTER JOIN
                           (SELECT COUNT (*) AS SCANNED, 'NEED' AS NEED
                              FROM (SELECT ROW_NUMBER ()
                                               OVER (ORDER BY DATA1)
                                               AS STT_SCANNED,
                                           DATA1
                                               AS PALLET_NO,
                                           DATA4
                                               AS QTY,
                                           DATA3
                                               AS SKUNO,
                                           DATA2
                                               AS LOCATION,
                                           DATA9
                                               AS DATETIME
                                      FROM SFCRUNTIME.PDA_TEMP_DATA
                                     WHERE FUCTIONNAME =
                                           'WHS_DAILY_INVENTORY')) V
                               ON U.NEED = V.NEED;
            ELSE
                INSERT INTO AP.R_TOTAL_INVENTORY
                    SELECT TOTAL,
                           MISSING,
                           SCANNED,
                           SYSDATE     AS DATETIME,
                           'FALL'      AS STATUS
                      FROM (SELECT TOTAL, MISSING, X.NEED
                              FROM (SELECT COUNT (*) AS TOTAL, 'NEED' AS NEED
                                      FROM (  SELECT ROW_NUMBER ()
                                                         OVER (
                                                             ORDER BY
                                                                 A.LOCATION)
                                                         AS STT_TOTAL,
                                                     A.LOCATION
                                                         AS PALLET_NO,
                                                     B.NOTEID
                                                         AS LOCATION
                                                FROM MFWORKSTATUS A,
                                                     SFCRUNTIME.WHS_STOCK_STATUS
                                                     B
                                               WHERE     A.LOCATION =
                                                         B.PALLETSN
                                                     AND A.COMPLETED = '1'
                                                     AND A.PACKED = '1'
                                                     AND A.SHIPPED = '0'
                                                     AND A.FACTORYID IN
                                                             ('VNEB', 'VNER')
                                                     AND A.NEXTEVENT =
                                                         'JOBFINISH'
                                            GROUP BY A.LOCATION, B.NOTEID)) X
                                   FULL OUTER JOIN
                                   (SELECT COUNT (*)     AS MISSING,
                                           'NEED'        AS NEED
                                      FROM (  SELECT ROW_NUMBER ()
                                                         OVER (
                                                             ORDER BY PALLETSN)
                                                         AS STT_MISSING,
                                                     PALLETSN
                                                         AS PALLET_NO,
                                                     C.SKUNO,
                                                     NEXTEVENT
                                                         AS STATION,
                                                     NOTEID
                                                         AS LOCATION
                                                FROM MFWORKSTATUS A,
                                                     SFCRUNTIME.WHS_STOCK_STATUS
                                                     B,
                                                     MFWORKORDER C
                                               WHERE     A.LOCATION =
                                                         B.PALLETSN
                                                     AND A.WORKORDERNO =
                                                         C.WORKORDERNO
                                                     AND A.COMPLETED = '1'
                                                     AND A.PACKED = '1'
                                                     AND A.SHIPPED = '0'
                                                     AND A.FACTORYID IN
                                                             ('VNEB', 'VNER')
                                                     AND A.NEXTEVENT =
                                                         'JOBFINISH'
                                                     AND A.LOCATION NOT IN
                                                             (SELECT DATA1
                                                                FROM SFCRUNTIME.PDA_TEMP_DATA
                                                               WHERE FUCTIONNAME =
                                                                     'WHS_DAILY_INVENTORY')
                                            GROUP BY PALLETSN,
                                                     NOTEID,
                                                     NEXTEVENT,
                                                     SKUNO)) Y
                                       ON X.NEED = Y.NEED) U
                           FULL OUTER JOIN
                           (SELECT COUNT (*) AS SCANNED, 'NEED' AS NEED
                              FROM (SELECT ROW_NUMBER ()
                                               OVER (ORDER BY DATA1)
                                               AS STT_SCANNED,
                                           DATA1
                                               AS PALLET_NO,
                                           DATA4
                                               AS QTY,
                                           DATA3
                                               AS SKUNO,
                                           DATA2
                                               AS LOCATION,
                                           DATA9
                                               AS DATETIME
                                      FROM SFCRUNTIME.PDA_TEMP_DATA
                                     WHERE FUCTIONNAME =
                                           'WHS_DAILY_INVENTORY')) V
                               ON U.NEED = V.NEED;
            END IF;

            RES := 'OK FINISH';
        WHEN 'SETUP'
        THEN
            Q_LOCATION := JSON_EXT.GET_STRING (Q_IN_DATA, 'NEW_LOCATION');
            Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
            Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');
            Q_LANG := JSON_EXT.GET_STRING (Q_IN_DATA, 'LANGUAGE');

            SELECT COUNT (*)
              INTO Q_COUNT
              FROM SFCRUNTIME.WHS_STOCK_CONFIG
             WHERE LOCATION = Q_LOCATION;

            IF Q_COUNT > 0
            THEN
                RES := AP.FNC_GET_MESSAGE_BY_EC (Q_LANG, 'BTSSFC00106');
            ELSE
                Q_ACTION_DESC := 'SETUP NEW LOCATION: ' || Q_LOCATION;

                INSERT INTO SFCRUNTIME.WHS_STOCK_CONFIG (RACKID,
                                                         LOCATION,
                                                         PALLETQTY,
                                                         DESCRIPTION,
                                                         DATA1,
                                                         DATA2)
                     VALUES ('WHS-1F',
                             Q_LOCATION,
                             '99',
                             '',
                             '',
                             '');

                INSERT INTO SFISM4.R_MES_LOG (EMP_NO,
                                              PRG_NAME,
                                              IP_CLIENT,
                                              ACTION_TYPE,
                                              ACTION_DESC,
                                              TIME)
                     VALUES (Q_EMP_NO,
                             'CLOUD_MES_WEB',
                             Q_IP_CLIENT,
                             'WHS_INVENTORY_REPORT_SETUP_NEW_LOCATION',
                             Q_ACTION_DESC,
                             SYSDATE);

                RES := 'OK SETUP';
            END IF;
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
               'EXCEPTION AP.WHS_INVENTORY_REPORT:'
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
                     'WHS_INVENTORY_REPORT',
                     'DATA_JSON',
                     'JSON',
                     'WHS REPORT',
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

