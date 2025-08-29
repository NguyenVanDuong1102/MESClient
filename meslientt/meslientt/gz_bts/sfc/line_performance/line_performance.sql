CREATE OR REPLACE PROCEDURE AP.LINE_PERFORMANCE (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     VARCHAR2,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Create by Simba 2023/09/11-------------------------
    Q_IN_DATA     JSON;
    V_LINE_NAME   VARCHAR (20);
    Q_SECTION     VARCHAR (20);
    Q_EXIT        EXCEPTION;
BEGIN
    RES := 'FAIL';
    Q_IN_DATA := JSON (IN_DATA);

    OPEN RES_TABLE FOR SELECT 'NO TABLE RETURN' MESSAGE FROM DUAL;

    IF IN_EVENT = 'GET_LINE'
    THEN
        Q_SECTION := JSON_EXT.GET_STRING (Q_IN_DATA, 'SECTION');

        IF Q_SECTION = 'SMT'
        THEN
            OPEN RES_TABLE FOR
                SELECT 'ALL' LINE_NAME FROM DUAL
                UNION ALL
                SELECT *
                  FROM (  SELECT DISTINCT LINE_NAME
                            FROM C_GW28_CONFIG
                           WHERE     LINE_NAME LIKE 'F02S%'
                                 AND LENGTH (LINE_NAME) = 5
                        ORDER BY LINE_NAME);
        ELSIF Q_SECTION = 'SI'
        THEN
            OPEN RES_TABLE FOR
                SELECT 'ALL' LINE_NAME FROM DUAL
                UNION ALL
                SELECT *
                  FROM (  SELECT DISTINCT LINE_NAME
                            FROM C_GW28_CONFIG
                           WHERE     LINE_NAME LIKE 'F02S%'
                                 AND LENGTH (LINE_NAME) = 6
                        ORDER BY LINE_NAME);
        END IF;

        RES := 'OK GET_LINE';
    ELSIF IN_EVENT = 'LINE_PERFORMANCE'
    THEN
        V_LINE_NAME := JSON_EXT.GET_STRING (Q_IN_DATA, 'LINE_NAME');
        Q_SECTION := JSON_EXT.GET_STRING (Q_IN_DATA, 'SECTION');

        IF Q_SECTION = 'SMT'
        THEN
            IF V_LINE_NAME = 'ALL'
            THEN
                OPEN RES_TABLE FOR
                    SELECT *
                      FROM (WITH
                                DATA_TOTAL
                                AS
                                    (  SELECT DISTINCT
                                              A.PRODUCTIONLINE,
                                              EVENTNAME,
                                              A.SKUNO,
                                              B.WORKORDERNO,
                                              B.WORKORDERQTY,
                                              COUNT (DISTINCT SYSSERIALNO)
                                                  TOTAL_PASS,
                                              C.UPH,
                                              PROCESS_FLAG
                                         FROM MFSYSEVENT  A,
                                              MFWORKORDER B,
                                              (SELECT *
                                                 FROM (SELECT UPH,
                                                              SIDE
                                                                  PROCESS_FLAG,
                                                              P_NO,
                                                              DECODE (
                                                                  LI_NAME,
                                                                  'F02S10', 'F02SA',
                                                                  'F02S11', 'F02SB',
                                                                  LI_NAME)
                                                                  LINE,
                                                              ROW_NUMBER ()
                                                                  OVER (
                                                                      PARTITION BY P_NO,
                                                                                   LI_NAME
                                                                      ORDER BY
                                                                          A.EDITTIME DESC)
                                                                  AS ROWNUM1
                                                         FROM MES4.R_STANDARDTIME@VNPCAS
                                                              A,
                                                              MES1.C_LINE@VNPCAS
                                                              B
                                                        WHERE     A.BU_CODE =
                                                                  'BU0047'
                                                              AND A.SOBJECT =
                                                                  B.LI_CODE)
                                                WHERE ROWNUM1 = 1) C,
                                              SFCROUTEDEFB D
                                        WHERE     A.PRODUCTIONLINE LIKE 'F02S%'
                                              --AND EVENTNAME IN ('AOI2', 'AOI4')
                                              AND LENGTH (A.PRODUCTIONLINE) = 5
                                              AND A.PRODUCTIONLINE = C.LINE
                                              AND B.SKUNO = C.P_NO
                                              AND A.WORKORDERNO = B.WORKORDERNO
                                              AND B.CLOSED = 0
                                              AND B.ROUTEID = D.ROUTEID
                                              AND D.BYPASSROUTE = 0
                                              AND A.EVENTNAME = D.EVENTPOINT
                                              AND A.EVENTPASS = 1
                                              AND B.WORKORDERNO IN
                                                      (SELECT DISTINCT WO
                                                         FROM mes4.r_station_wip@BTSGZAPS
                                                        WHERE station LIKE
                                                                  '%F02%')
                                     GROUP BY EVENTNAME,
                                              A.PRODUCTIONLINE,
                                              A.SKUNO,
                                              B.WORKORDERNO,
                                              B.WORKORDERQTY,
                                              C.UPH,
                                              PROCESS_FLAG
                                       HAVING WORKORDERQTY <>
                                              COUNT (DISTINCT SYSSERIALNO)
                                     ORDER BY A.PRODUCTIONLINE)
                              SELECT A.PRODUCTIONLINE,
                                     A.EVENTNAME,
                                     A.SKUNO,
                                     A.WORKORDERNO,
                                     A.WORKORDERQTY,
                                     A.TOTAL_PASS,
                                     A.PROCESS_FLAG,
                                     (A.WORKORDERQTY - A.TOTAL_PASS)
                                         WIP,
                                     A.UPH,
                                     ROUND (60 / A.UPH * 60, 1)
                                         TIME,
                                     NVL (B.REAL_UPH, 0)
                                         ACTUAL_UPH,
                                     NVL (ROUND (60 / B.REAL_UPH * 60, 1), 0)
                                         ACTUAL_TIME,
                                     NVL (ROUND (B.REAL_UPH / A.UPH * 100, 1),
                                          0)
                                         PERFORMANCE,
                                     NVL (NG, '0')
                                         NG
                                FROM DATA_TOTAL A
                                     LEFT JOIN
                                     (  SELECT COUNT (SYSSERIALNO)     REAL_UPH,
                                               EVENTNAME,
                                               PRODUCTIONLINE,
                                               WORKORDERNO
                                          FROM MFSYSEVENT A
                                         WHERE     SCANDATETIME >=
                                                   SYSDATE - 1 / 24
                                               AND EVENTPASS = '1'
                                               AND EVENTNAME NOT IN
                                                       (SELECT EVENTPOINT
                                                          FROM SFCROUTEDEFB
                                                         WHERE BYPASSROUTE = 1)
                                      GROUP BY EVENTNAME,
                                               PRODUCTIONLINE,
                                               WORKORDERNO) B
                                         ON     A.WORKORDERNO = B.WORKORDERNO
                                            AND A.EVENTNAME = B.EVENTNAME
                                     LEFT JOIN
                                     (  SELECT COUNT (DISTINCT SYSSERIALNO)
                                                   NG,
                                               EVENTNAME,
                                               PRODUCTIONLINE,
                                               WORKORDERNO
                                          FROM MFSYSEVENT A
                                         WHERE     SCANDATETIME >=
                                                   SYSDATE - 1 / 24
                                               AND EVENTFAIL = '1'
                                               AND EVENTNAME NOT IN
                                                       (SELECT EVENTPOINT
                                                          FROM SFCROUTEDEFB
                                                         WHERE BYPASSROUTE = 1)
                                      GROUP BY EVENTNAME,
                                               PRODUCTIONLINE,
                                               WORKORDERNO) C
                                         ON     A.WORKORDERNO = C.WORKORDERNO
                                            AND A.EVENTNAME = C.EVENTNAME
                            ORDER BY PRODUCTIONLINE)
                     WHERE (   (EVENTNAME = 'AOI2' AND PROCESS_FLAG = 'B')
                            OR (EVENTNAME = 'AOI4' AND PROCESS_FLAG = 'T')
                            OR (EVENTNAME = 'AOI2' AND PROCESS_FLAG = 'B')
                            OR (EVENTNAME = 'AOI4' AND PROCESS_FLAG = 'T')
                            OR (    EVENTNAME = 'SMTLOADING'
                                AND PROCESS_FLAG = 'B')
                            OR (    EVENTNAME = 'SMTLOADING'
                                AND PROCESS_FLAG = 'B')
                            OR (    EVENTNAME = 'PWB_INPUT1'
                                AND PROCESS_FLAG = 'B')
                            OR (    EVENTNAME = 'PWB_INPUT2'
                                AND PROCESS_FLAG = 'T')
                            OR (EVENTNAME IN ('VIR',
                                              'PFT',
                                              'DEPANEL',
                                              'VI',
                                              'SMT_TU',
                                              'WS')));
            ELSE
                OPEN RES_TABLE FOR
                    SELECT *
                      FROM (WITH
                                DATA_TOTAL
                                AS
                                    (  SELECT DISTINCT
                                              A.PRODUCTIONLINE,
                                              EVENTNAME,
                                              A.SKUNO,
                                              B.WORKORDERNO,
                                              B.WORKORDERQTY,
                                              COUNT (DISTINCT SYSSERIALNO)
                                                  TOTAL_PASS,
                                              C.UPH,
                                              PROCESS_FLAG
                                         FROM MFSYSEVENT  A,
                                              MFWORKORDER B,
                                              (SELECT *
                                                 FROM (SELECT UPH,
                                                              SIDE
                                                                  PROCESS_FLAG,
                                                              P_NO,
                                                              DECODE (
                                                                  LI_NAME,
                                                                  'F02S10', 'F02SA',
                                                                  'F02S11', 'F02SB',
                                                                  LI_NAME)
                                                                  LINE,
                                                              ROW_NUMBER ()
                                                                  OVER (
                                                                      PARTITION BY P_NO,
                                                                                   LI_NAME
                                                                      ORDER BY
                                                                          A.EDITTIME DESC)
                                                                  AS ROWNUM1
                                                         FROM MES4.R_STANDARDTIME@VNPCAS
                                                              A,
                                                              MES1.C_LINE@VNPCAS
                                                              B
                                                        WHERE     A.BU_CODE =
                                                                  'BU0047'
                                                              AND A.SOBJECT =
                                                                  B.LI_CODE)
                                                WHERE ROWNUM1 = 1) C,
                                              SFCROUTEDEFB D
                                        WHERE     A.PRODUCTIONLINE =
                                                  V_LINE_NAME
                                              --AND EVENTNAME IN ('AOI2', 'AOI4')
                                              AND LENGTH (A.PRODUCTIONLINE) = 5
                                              AND A.PRODUCTIONLINE = C.LINE
                                              AND B.SKUNO = C.P_NO
                                              AND A.WORKORDERNO = B.WORKORDERNO
                                              AND B.CLOSED = 0
                                              AND B.ROUTEID = D.ROUTEID
                                              AND D.BYPASSROUTE = 0
                                              AND A.EVENTNAME = D.EVENTPOINT
                                              AND A.EVENTPASS = 1
                                              AND B.WORKORDERNO IN
                                                      (SELECT DISTINCT WO
                                                         FROM mes4.r_station_wip@BTSGZAPS
                                                        WHERE station LIKE
                                                                  '%F02%')
                                     GROUP BY EVENTNAME,
                                              A.PRODUCTIONLINE,
                                              A.SKUNO,
                                              B.WORKORDERNO,
                                              B.WORKORDERQTY,
                                              C.UPH,
                                              PROCESS_FLAG
                                       HAVING WORKORDERQTY <>
                                              COUNT (DISTINCT SYSSERIALNO)
                                     ORDER BY A.PRODUCTIONLINE)
                              SELECT A.PRODUCTIONLINE,
                                     A.EVENTNAME,
                                     A.SKUNO,
                                     A.WORKORDERNO,
                                     A.WORKORDERQTY,
                                     A.TOTAL_PASS,
                                     A.PROCESS_FLAG,
                                     (A.WORKORDERQTY - A.TOTAL_PASS)
                                         WIP,
                                     A.UPH,
                                     ROUND (60 / A.UPH * 60, 1)
                                         TIME,
                                     NVL (B.REAL_UPH, 0)
                                         ACTUAL_UPH,
                                     NVL (ROUND (60 / B.REAL_UPH * 60, 1), 0)
                                         ACTUAL_TIME,
                                     NVL (ROUND (B.REAL_UPH / A.UPH * 100, 1),
                                          0)
                                         PERFORMANCE,
                                     NVL (NG, '0')
                                         NG
                                FROM DATA_TOTAL A
                                     LEFT JOIN
                                     (  SELECT COUNT (SYSSERIALNO)     REAL_UPH,
                                               EVENTNAME,
                                               PRODUCTIONLINE,
                                               WORKORDERNO
                                          FROM MFSYSEVENT A
                                         WHERE     SCANDATETIME >=
                                                   SYSDATE - 1 / 24
                                               AND EVENTPASS = '1'
                                               AND EVENTNAME NOT IN
                                                       (SELECT EVENTPOINT
                                                          FROM SFCROUTEDEFB
                                                         WHERE BYPASSROUTE = 1)
                                      GROUP BY EVENTNAME,
                                               PRODUCTIONLINE,
                                               WORKORDERNO) B
                                         ON     A.WORKORDERNO = B.WORKORDERNO
                                            AND A.EVENTNAME = B.EVENTNAME
                                     LEFT JOIN
                                     (  SELECT COUNT (DISTINCT SYSSERIALNO)
                                                   NG,
                                               EVENTNAME,
                                               PRODUCTIONLINE,
                                               WORKORDERNO
                                          FROM MFSYSEVENT A
                                         WHERE     SCANDATETIME >=
                                                   SYSDATE - 1 / 24
                                               AND EVENTFAIL = '1'
                                               AND EVENTNAME NOT IN
                                                       (SELECT EVENTPOINT
                                                          FROM SFCROUTEDEFB
                                                         WHERE BYPASSROUTE = 1)
                                      GROUP BY EVENTNAME,
                                               PRODUCTIONLINE,
                                               WORKORDERNO) C
                                         ON     A.WORKORDERNO = C.WORKORDERNO
                                            AND A.EVENTNAME = C.EVENTNAME
                            ORDER BY PRODUCTIONLINE)
                     WHERE (   (EVENTNAME = 'AOI2' AND PROCESS_FLAG = 'B')
                            OR (EVENTNAME = 'AOI4' AND PROCESS_FLAG = 'T')
                            OR (EVENTNAME = 'AOI2' AND PROCESS_FLAG = 'B')
                            OR (EVENTNAME = 'AOI4' AND PROCESS_FLAG = 'T')
                            OR (    EVENTNAME = 'SMTLOADING'
                                AND PROCESS_FLAG = 'B')
                            OR (    EVENTNAME = 'SMTLOADING'
                                AND PROCESS_FLAG = 'B')
                            OR (    EVENTNAME = 'PWB_INPUT1'
                                AND PROCESS_FLAG = 'B')
                            OR (    EVENTNAME = 'PWB_INPUT2'
                                AND PROCESS_FLAG = 'T')
                            OR (EVENTNAME IN ('VIR',
                                              'PFT',
                                              'DEPANEL',
                                              'VI',
                                              'SMT_TU',
                                              'WS')));
            END IF;
        ELSIF Q_SECTION = 'SI'
        THEN
            IF V_LINE_NAME = 'ALL'
            THEN
                OPEN RES_TABLE FOR
                SELECT *
                          FROM (WITH
                                    DATA_TOTAL
                                    AS
                                        (  SELECT DISTINCT
                                                  A.PRODUCTIONLINE,
                                                  EVENTNAME,
                                                  A.SKUNO,
                                                  B.WORKORDERNO,
                                                  B.WORKORDERQTY,
                                                  COUNT (DISTINCT SYSSERIALNO)
                                                      TOTAL_PASS,
                                                  C.UPH,
                                                  PROCESS_FLAG
                                             FROM MFSYSEVENT  A,
                                                  MFWORKORDER B,
                                                  (SELECT *
                                                     FROM (SELECT UPH,
                                                                  SIDE                            PROCESS_FLAG,
                                                                  P_NO,
                                                                  DECODE (
                                                                      LI_NAME,
                                                                      'F02FM-Quasar', 'F02S08',
                                                                      'F02FM-ABI', 'F02S01',
                                                                      'F02FM-ABIA', 'F02S02',
                                                                      '?F02FM-ABIL2', 'F02S03',
                                                                      'F02FM-ASIB', 'F02S05',
                                                                      'F02FM-ASI', 'F02S06',
                                                                      '??F02FM-ASIA', 'F02S07',
                                                                      'F02FM-mMIMO', 'F02S10',
                                                                      'F02FM-Filter', 'F02S11',
                                                                      'F02FM-ASOE', 'F02S12',
                                                                      'F02FM-Megatron', 'F02S14',
                                                                      'F02FM-Galaxy', 'F02S15',
                                                                      'F02- MGT Filter', 'F02S16',
                                                                      LI_NAME)                    LINE,
                                                                  ROW_NUMBER ()
                                                                      OVER (
                                                                          PARTITION BY P_NO,
                                                                                       LI_NAME
                                                                          ORDER BY
                                                                              A.EDITTIME DESC)    AS ROWNUM1
                                                             FROM MES4.R_STANDARDTIME@VNPCAS
                                                                  A,
                                                                  MES1.C_LINE@VNPCAS B
                                                            WHERE     A.BU_CODE =
                                                                      'BU0047'
                                                                  AND A.SOBJECT =
                                                                      B.LI_CODE)
                                                    WHERE ROWNUM1 = 1) C,
                                                  SFCROUTEDEFB D
                                            WHERE     A.PRODUCTIONLINE LIKE 'F02S%'
                                                  --AND EVENTNAME IN ('AOI2', 'AOI4')
                                                  AND LENGTH (A.PRODUCTIONLINE) <> 5
                                                  AND A.PRODUCTIONLINE = C.LINE
                                                  AND B.SKUNO = C.P_NO
                                                  AND A.WORKORDERNO = B.WORKORDERNO
                                                  AND B.CLOSED = 0
                                                  AND B.ROUTEID = D.ROUTEID
                                                  AND D.BYPASSROUTE = 0
                                                  AND A.EVENTNAME = D.EVENTPOINT
                                                  AND B.WORKORDERNO IN
                                                          (SELECT DISTINCT WORKORDERNO
                                                             FROM SFCUPHRATEDETAIL
                                                            WHERE LASTEDITDT >
                                                                  SYSDATE - 1 / 6)
                                         GROUP BY EVENTNAME,
                                                  A.PRODUCTIONLINE,
                                                  A.SKUNO,
                                                  B.WORKORDERNO,
                                                  B.WORKORDERQTY,
                                                  C.UPH,
                                                  PROCESS_FLAG
                                           HAVING WORKORDERQTY <>
                                                  COUNT (DISTINCT SYSSERIALNO)
                                         ORDER BY A.PRODUCTIONLINE)
                                  SELECT A.PRODUCTIONLINE,
                                         A.EVENTNAME,
                                         A.SKUNO,
                                         A.WORKORDERNO,
                                         A.WORKORDERQTY,
                                         A.TOTAL_PASS,
                                         A.PROCESS_FLAG,
                                         (A.WORKORDERQTY - A.TOTAL_PASS)
                                             WIP,
                                         A.UPH,
                                         ROUND (60 / A.UPH * 60, 1)
                                             TIME,
                                         NVL (B.REAL_UPH, 0)
                                             ACTUAL_UPH,
                                         NVL (ROUND (60 / B.REAL_UPH * 60, 1), 0)
                                             ACTUAL_TIME,
                                         NVL (ROUND (B.REAL_UPH / A.UPH * 100, 1), 0)
                                             PERFORMANCE,
                                         NVL (NG, '0') NG
                                    FROM DATA_TOTAL A
                                         LEFT JOIN
                                         (  SELECT COUNT (SYSSERIALNO)     REAL_UPH,
                                                   EVENTNAME,
                                                   PRODUCTIONLINE,
                                                   WORKORDERNO
                                              FROM MFSYSEVENT A
                                             WHERE     SCANDATETIME >= SYSDATE - 1 / 24
                                                   AND EVENTNAME NOT IN
                                                           (SELECT EVENTPOINT
                                                              FROM SFCROUTEDEFB
                                                             WHERE BYPASSROUTE = 1)
                                          GROUP BY EVENTNAME,
                                                   PRODUCTIONLINE,
                                                   WORKORDERNO) B
                                             ON     A.WORKORDERNO = B.WORKORDERNO
                                                AND A.EVENTNAME = B.EVENTNAME
                                         LEFT JOIN
                                         (  SELECT COUNT (DISTINCT SYSSERIALNO)     NG,
                                                   EVENTNAME,
                                                   PRODUCTIONLINE,
                                                   WORKORDERNO
                                              FROM MFSYSEVENT A
                                             WHERE     SCANDATETIME >= SYSDATE - 1 / 24
                                                   AND EVENTFAIL = '1'
                                                   AND EVENTNAME NOT IN
                                                           (SELECT EVENTPOINT
                                                              FROM SFCROUTEDEFB
                                                             WHERE BYPASSROUTE = 1)
                                          GROUP BY EVENTNAME,
                                                   PRODUCTIONLINE,
                                                   WORKORDERNO) C
                                             ON     A.WORKORDERNO = C.WORKORDERNO
                                                AND A.EVENTNAME = C.EVENTNAME
                                ORDER BY PRODUCTIONLINE);
            ELSE
                OPEN RES_TABLE FOR
                SELECT *
                  FROM (WITH
                            DATA_TOTAL
                            AS
                                (  SELECT DISTINCT
                                          A.PRODUCTIONLINE,
                                          EVENTNAME,
                                          A.SKUNO,
                                          B.WORKORDERNO,
                                          B.WORKORDERQTY,
                                          COUNT (DISTINCT SYSSERIALNO)
                                              TOTAL_PASS,
                                          C.UPH,
                                          PROCESS_FLAG
                                     FROM MFSYSEVENT  A,
                                          MFWORKORDER B,
                                          (SELECT *
                                             FROM (SELECT UPH,
                                                          SIDE                            PROCESS_FLAG,
                                                          P_NO,
                                                          DECODE (
                                                              LI_NAME,
                                                              'F02FM-Quasar', 'F02S08',
                                                              'F02FM-ABI', 'F02S01',
                                                              'F02FM-ABIA', 'F02S02',
                                                              '?F02FM-ABIL2', 'F02S03',
                                                              'F02FM-ASIB', 'F02S05',
                                                              'F02FM-ASI', 'F02S06',
                                                              '??F02FM-ASIA', 'F02S07',
                                                              'F02FM-mMIMO', 'F02S10',
                                                              'F02FM-Filter', 'F02S11',
                                                              'F02FM-ASOE', 'F02S12',
                                                              'F02FM-Megatron', 'F02S14',
                                                              'F02FM-Galaxy', 'F02S15',
                                                              'F02- MGT Filter', 'F02S16',
                                                              LI_NAME)                    LINE,
                                                          ROW_NUMBER ()
                                                              OVER (
                                                                  PARTITION BY P_NO,
                                                                               LI_NAME
                                                                  ORDER BY
                                                                      A.EDITTIME DESC)    AS ROWNUM1
                                                     FROM MES4.R_STANDARDTIME@VNPCAS
                                                          A,
                                                          MES1.C_LINE@VNPCAS B
                                                    WHERE     A.BU_CODE =
                                                              'BU0047'
                                                          AND A.SOBJECT =
                                                              B.LI_CODE)
                                            WHERE ROWNUM1 = 1) C,
                                          SFCROUTEDEFB D
                                    WHERE     A.PRODUCTIONLINE = V_LINE_NAME
                                          --AND EVENTNAME IN ('AOI2', 'AOI4')
                                          AND LENGTH (A.PRODUCTIONLINE) <> 5
                                          AND A.PRODUCTIONLINE = C.LINE
                                          AND B.SKUNO = C.P_NO
                                          AND A.WORKORDERNO = B.WORKORDERNO
                                          AND B.CLOSED = 0
                                          AND B.ROUTEID = D.ROUTEID
                                          AND D.BYPASSROUTE = 0
                                          AND A.EVENTNAME = D.EVENTPOINT
                                          AND B.WORKORDERNO IN
                                                  (SELECT DISTINCT WORKORDERNO
                                                     FROM SFCUPHRATEDETAIL
                                                    WHERE LASTEDITDT >
                                                          SYSDATE - 1 / 6)
                                 GROUP BY EVENTNAME,
                                          A.PRODUCTIONLINE,
                                          A.SKUNO,
                                          B.WORKORDERNO,
                                          B.WORKORDERQTY,
                                          C.UPH,
                                          PROCESS_FLAG
                                   HAVING WORKORDERQTY <>
                                          COUNT (DISTINCT SYSSERIALNO)
                                 ORDER BY A.PRODUCTIONLINE)
                          SELECT A.PRODUCTIONLINE,
                                 A.EVENTNAME,
                                 A.SKUNO,
                                 A.WORKORDERNO,
                                 A.WORKORDERQTY,
                                 A.TOTAL_PASS,
                                 A.PROCESS_FLAG,
                                 (A.WORKORDERQTY - A.TOTAL_PASS)
                                     WIP,
                                 A.UPH,
                                 ROUND (60 / A.UPH * 60, 1)
                                     TIME,
                                 NVL (B.REAL_UPH, 0)
                                     ACTUAL_UPH,
                                 NVL (ROUND (60 / B.REAL_UPH * 60, 1), 0)
                                     ACTUAL_TIME,
                                 NVL (ROUND (B.REAL_UPH / A.UPH * 100, 1), 0)
                                     PERFORMANCE,
                                 NVL (NG, '0')
                            FROM DATA_TOTAL A
                                 LEFT JOIN
                                 (  SELECT COUNT (SYSSERIALNO)     REAL_UPH,
                                           EVENTNAME,
                                           PRODUCTIONLINE,
                                           WORKORDERNO
                                      FROM MFSYSEVENT A
                                     WHERE     SCANDATETIME >= SYSDATE - 1 / 24
                                           AND EVENTNAME NOT IN
                                                   (SELECT EVENTPOINT
                                                      FROM SFCROUTEDEFB
                                                     WHERE BYPASSROUTE = 1)
                                  GROUP BY EVENTNAME,
                                           PRODUCTIONLINE,
                                           WORKORDERNO) B
                                     ON     A.WORKORDERNO = B.WORKORDERNO
                                        AND A.EVENTNAME = B.EVENTNAME
                                 LEFT JOIN
                                 (  SELECT COUNT (DISTINCT SYSSERIALNO)     NG,
                                           EVENTNAME,
                                           PRODUCTIONLINE,
                                           WORKORDERNO
                                      FROM MFSYSEVENT A
                                     WHERE     SCANDATETIME >= SYSDATE - 1 / 24
                                           AND EVENTFAIL = '1'
                                           AND EVENTNAME NOT IN
                                                   (SELECT EVENTPOINT
                                                      FROM SFCROUTEDEFB
                                                     WHERE BYPASSROUTE = 1)
                                  GROUP BY EVENTNAME,
                                           PRODUCTIONLINE,
                                           WORKORDERNO) C
                                     ON     A.WORKORDERNO = C.WORKORDERNO
                                        AND A.EVENTNAME = C.EVENTNAME
                        ORDER BY PRODUCTIONLINE);
            END IF;
        END IF;

        RES := 'OK'; 
    END IF;

    COMMIT;
EXCEPTION
    WHEN Q_EXIT
    THEN
        ROLLBACK;
    WHEN OTHERS
    THEN
        RES :=
               'EXCEPTION AP.LINE_PERFORMANCE:'
            || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
        ROLLBACK;
END;
/