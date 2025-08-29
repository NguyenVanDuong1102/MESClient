CREATE OR REPLACE PROCEDURE MES1.SMT_KIT_REPORT (
    IN_DATA     IN     VARCHAR2,       -- Danh sách WO dạng: 'WO1,WO2,WO3,...'
    IN_EVENT    IN     VARCHAR2,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    WO_LIST         VARCHAR2 (4000);
    H_ACTION        VARCHAR2 (50);
    H_EXIT          EXCEPTION;
BEGIN
    OPEN RES_TABLE FOR
    SELECT 'NO_DATA_RETURN' FROM DUAL;
    
    IF IN_EVENT = 'SEARCH'
    THEN
        H_ACTION := TRIM (SUBSTR (IN_DATA, 1, 20));
        IF H_ACTION = 'WO'
        THEN
            OPEN RES_TABLE FOR
                SELECT DISTINCT WO
                  FROM MES4.R_WO_BASE
                  WHERE WO LIKE '002%' AND DOWNLOAD_TIME > SYSDATE - 180 order by WO desc;
        ELSIF H_ACTION = 'ALL'
        THEN
            -- Gán danh sách WO từ đầu vào
            WO_LIST := TRIM (SUBSTR (IN_DATA, 21));
            -- Kiểm tra dữ liệu đầu vào
            IF WO_LIST IS NULL OR WO_LIST = ''
            THEN
                RES := 'Error: WO_LIST is empty!';
                RETURN;
            END IF;

            OPEN RES_TABLE FOR
                WITH
                    WO_REQ
                    AS
                        (  SELECT MES1.GET_V_WO (WO)
                                      AS WO,
                                  CUST_KP_NO
                                      AS CPN,
                                  SUM (WO_REQUEST)
                                      AS REQUEST_QTY,
                                  SUM (SUM (WO_REQUEST))
                                      OVER (PARTITION BY CUST_KP_NO)
                                      AS ALL_REQUEST,
                                  COUNT (CUST_KP_NO)
                                      OVER (PARTITION BY CUST_KP_NO)
                                      INDEX_DUP,
                                  NVL (
                                      (SELECT CASE PART_TYPE
                                                  WHEN '0'
                                                  THEN
                                                      'Expensive material'
                                                  WHEN '1'
                                                  THEN
                                                      'Type-A material'
                                                  WHEN '2'
                                                  THEN
                                                      'BC material > 20NTD'
                                                  WHEN '3'
                                                  THEN
                                                      'BC material > 20NTD'
                                                  WHEN '4'
                                                  THEN
                                                      'BC material > 100NTD'
                                                  WHEN '5'
                                                  THEN
                                                      'COPY-IC'
                                                  WHEN '6'
                                                  THEN
                                                      'Machining material'
                                                  WHEN '7'
                                                  THEN
                                                      'Other material'
                                                  ELSE
                                                      'N/A'
                                              END
                                         FROM MES1.C_KITTING_STOCK_CONFIG
                                        WHERE     CUST_KP_NO = R.CUST_KP_NO
                                              AND ROWNUM = 1),
                                      'N/A')
                                      AS MATERIAL_TYPE
                             FROM MES4.R_WO_REQUEST R
                            WHERE     WO LIKE '002%'
                                  AND WO IN
                                          (    SELECT DISTINCT
                                                      REGEXP_SUBSTR (
                                                          '' || WO_LIST || '',
                                                          '[^,]+',
                                                          1,
                                                          LEVEL)
                                                 FROM DUAL
                                           CONNECT BY LEVEL <=
                                                        REGEXP_COUNT (
                                                            '' || WO_LIST || '',
                                                            ',')
                                                      + 1)
                         GROUP BY CUST_KP_NO, MES1.GET_V_WO (WO)),
                    APQ
                    AS
                        (SELECT CUST_KP_NO, ALLPART_QTY
                           FROM (  SELECT DISTINCT
                                          C.CUST_KP_NO,
                                          NVL (B.SAP_QTY, 0)
                                              SAP_QTY,
                                          NVL (B.INSPECT_QTY, 0)
                                              INSPECT_QTY,
                                          NVL (A.ALLPART_QTY, 0)
                                              ALLPART_QTY,
                                            NVL (B.SAP_QTY, 0)
                                          - NVL (A.ALLPART_QTY, 0)
                                              AS "DIFFERENCE_QTY",
                                          C.LOCATION,
                                          B.STOCK_LOCATION,
                                          D.EMP_NAME
                                              AS "EMP_NAME"
                                     FROM (  SELECT CUST_KP_NO,
                                                    SUM (EXT_QTY)    AS ALLPART_QTY
                                               FROM MES4.R_TR_SN
                                              WHERE     AREA = 'F-WHS'
                                                    AND LOCATION_FLAG = '0'
                                                    AND WORK_FLAG = '0'
                                                    AND EXT_QTY > 0
                                                    AND SUBSTR (TR_SN, 0, 1) IN
                                                            ('P', 'N', 'Q')
                                           GROUP BY CUST_KP_NO) A,
                                          (  SELECT STOCK_LOCATION,
                                                    CUST_KP_NO,
                                                    SUM (SAP_QTY)        AS SAP_QTY,
                                                    SUM (INSPECT_QTY)    AS INSPECT_QTY
                                               FROM MES4.R_SAP_STOCK
                                              WHERE     STOCK_LOCATION = 'BR0L'
                                                    AND PLANT = 'HUBA'
                                           GROUP BY STOCK_LOCATION, CUST_KP_NO)
                                          B,
                                          (SELECT EMP_NO, CUST_KP_NO, LOCATION
                                             FROM MES1.C_WHS_NAME_CUST
                                            WHERE     CONTROL_FLAG = '1'
                                                  AND FLOOR = 'F-AREA'
                                                  AND NOT (LENGTH (LOCATION)) >
                                                          3) C,
                                          MES1.C_EMP D
                                    WHERE     C.CUST_KP_NO = A.CUST_KP_NO(+)
                                          AND C.CUST_KP_NO = B.CUST_KP_NO(+)
                                          AND C.EMP_NO = D.EMP_NO(+)
                                 ORDER BY "EMP_NAME", CUST_KP_NO)
                          WHERE    ALLPART_QTY <> 0
                                OR SAP_QTY <> 0
                                OR INSPECT_QTY <> 0),
                    KQ
                    AS
                        (  SELECT BASE.CUST_KP_NO, BASE.INKITTING
                             FROM (  SELECT CUST_KP_NO,
                                            PART_TYPE,
                                            KEEPER_EMP,
                                            LOCATION,
                                            AREA,
                                              SUM (DECODE (STATUS, '0', QTY, 0))
                                            + SUM (DECODE (STATUS, '1', QTY, 0))
                                            + SUM (DECODE (STATUS, '1a', QTY, 0))
                                                INKITTING,
                                            SUM (DECODE (STATUS, '1b', QTY, 0))
                                                INWO,
                                            SUM (DECODE (STATUS, '1c', QTY, 0))
                                                INSTOCKING,
                                            SUM (
                                                DECODE (SUBSTR (STATUS, 1, 1),
                                                        '2', QTY,
                                                        0))
                                                LINEQTY,
                                            SUM (
                                                DECODE (SUBSTR (STATUS, 1, 1),
                                                        '8', QTY,
                                                        0))
                                                JUSTQTY
                                       FROM (SELECT RTS.CUST_KP_NO,
                                                    CKSC.PART_TYPE,
                                                    CKSC.KEEPER_EMP,
                                                    CKSC.LOCATION,
                                                    CKSC.AREA,
                                                    RTS.EXT_QTY            QTY,
                                                       RTS.LOCATION_FLAG
                                                    || RTS.KITTING_FLAG    STATUS
                                               FROM (SELECT *
                                                       FROM MES4.R_TR_SN
                                                      WHERE     1 = 1
                                                            AND AREA LIKE 'F%'
                                                            AND (   (    WORK_FLAG IN
                                                                             ('0',
                                                                              '2',
                                                                              '4')
                                                                     AND LOCATION_FLAG =
                                                                         '1'
                                                                     AND CUST_KP_NO NOT IN
                                                                             (SELECT KP_NO
                                                                                FROM MES1.C_SOLDER_BASE))
                                                                 OR (    WORK_FLAG IN
                                                                             ('0',
                                                                              '2',
                                                                              '4')
                                                                     AND LOCATION_FLAG =
                                                                         '8'
                                                                     AND CUST_KP_NO NOT IN
                                                                             (SELECT KP_NO
                                                                                FROM MES1.C_SOLDER_BASE))
                                                                 OR (    WORK_FLAG IN
                                                                             ('0',
                                                                              '4')
                                                                     AND LOCATION_FLAG =
                                                                         '2'
                                                                     AND END_TIME >
                                                                           SYSDATE
                                                                         - 15
                                                                     AND CUST_KP_NO NOT IN
                                                                             (SELECT KP_NO
                                                                                FROM MES1.C_SOLDER_BASE))
                                                                 OR (    WORK_FLAG IN
                                                                             ('0')
                                                                     AND LOCATION_FLAG IN
                                                                             ('0',
                                                                              '1')
                                                                     AND CUST_KP_NO IN
                                                                             (SELECT KP_NO
                                                                                FROM MES4.R_SOLDER_DETAIL
                                                                               WHERE     WORK_FLAG IN
                                                                                             ('0',
                                                                                              '1')
                                                                                     AND IN_KITTING_TIME
                                                                                             IS NULL))))
                                                    RTS,
                                                    (SELECT CUST_KP_NO,
                                                            PART_TYPE,
                                                            KEEPER_EMP,
                                                            LOCATION,
                                                            AREA
                                                       FROM MES1.C_KITTING_STOCK_CONFIG
                                                      WHERE     1 = 1
                                                            AND AREA LIKE 'F%')
                                                    CKSC
                                              WHERE RTS.CUST_KP_NO =
                                                    CKSC.CUST_KP_NO)
                                   GROUP BY CUST_KP_NO,
                                            PART_TYPE,
                                            KEEPER_EMP,
                                            LOCATION,
                                            AREA) BASE,
                                  MES1.C_EMP CE
                            WHERE BASE.KEEPER_EMP = CE.EMP_NO
                         ORDER BY CUST_KP_NO)
                  SELECT COUNT (WO) OVER (PARTITION BY CPN) COUNT_WO,
                         WO,
                         CPN,
                         NVL (MATERIAL_TYPE, 'N/A')     AS MATERIAL_TYPE,
                         REQUEST_QTY,
                         ALL_REQUEST,
                         NVL (INKITTING, 0)             AS INKITTING,
                         NVL (ALLPART_QTY, 0)           AS ALLPART_QTY
                    FROM (SELECT WO_REQ.WO,
                                 WO_REQ.CPN,
                                 WO_REQ.MATERIAL_TYPE,
                                 WO_REQ.ALL_REQUEST,
                                 KQ.INKITTING,
                                 APQ.ALLPART_QTY,
                                 WO_REQ.REQUEST_QTY
                            FROM WO_REQ
                                 LEFT JOIN APQ ON WO_REQ.CPN = APQ.CUST_KP_NO
                                 LEFT JOIN KQ ON WO_REQ.CPN = KQ.CUST_KP_NO)
                ORDER BY CPN;
        ELSE
            RES :=
                   'NO ACTION '
                || H_ACTION
                || ' IN EVENT SEARCH (MES1.SMT_KIT_REPORT), CALL IT CHECK!';
            RAISE H_EXIT;
        END IF;
    ELSE
        RES :=
               'NO EVENT '
            || IN_EVENT
            || ' IN MES1.SMT_KIT_REPORT, CALL IT CHECK!';
        RAISE H_EXIT;
    END IF;


    -- Trả về kết quả thành công
    RES := 'OK' || IN_EVENT;
EXCEPTION
    WHEN H_EXIT
    THEN
        ROLLBACK;
    WHEN OTHERS
    THEN
        RES := 'Error: ' || SQLERRM;
END;