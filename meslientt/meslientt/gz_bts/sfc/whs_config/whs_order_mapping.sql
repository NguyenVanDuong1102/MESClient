CREATE OR REPLACE PROCEDURE AP.WHS_ORDER_MAPPING (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     VARCHAR2,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    Q_IN_DATA        JSON;
    Q_ROWID          VARCHAR (20);
    Q_ORDER_NO       SFCRUNTIME.SHIPMENTNOTICE.SHIPORDERNO%TYPE;
    Q_DN_NO          SFCRUNTIME.R_TO_DETAIL.DN_NO%TYPE;
    Q_DATE_FROM      SFCRUNTIME.SHIPMENTNOTICE.SHIPDATE%TYPE;
    Q_DATE_TO        SFCRUNTIME.SHIPMENTNOTICE.SHIPDATE%TYPE;
    Q_SKUNO          VARCHAR (50);
    Q_PALLET_NO      SFCRUNTIME.R_SHIPPING_DETAIL.PALLET_NO%TYPE;
    Q_LOGISTIC_NO    SFCRUNTIME.SHIPMENTNOTICE.LOGISTICNUMBER%TYPE;
    Q_STRING_QUERY   VARCHAR2 (10000);
    Q_EXIT           EXCEPTION;
BEGIN
    RES := 'NG';
    Q_IN_DATA := JSON (IN_DATA);

    OPEN RES_TABLE FOR SELECT 'NO TABLE RETURN' MESSAGE FROM DUAL;

    CASE IN_EVENT
        WHEN 'SEARCH_TOTAL_INFOR'
        THEN
            OPEN RES_TABLE FOR
                  SELECT DISTINCT
                         ORDERNO,
                         DETAIL,
                         SHIPDATE                 ORDER_TIME,
                         CARNUMBER                CONTAINER_NO,
                         NVL (TOTAL_PALLET, 0)    TOTAL_PALLET,
                         LOGISTICNUMBER           LOGISTIC_NO,
                         CARID                    CONTAINER_NUMBER,
                         DRIVERNAME               DRIVER_NAME,
                         DRIVERCONTACT            DRIVER_CONTACT,
                         CREATETIME               CREATE_TIME,
                         FINISHCHECKDNTIME        FINISH_TIME,
                         CASE
                             WHEN FINISHCHECKDNTIME IS NULL
                             THEN
                                 'PENDING'
                             ELSE
                                 TO_CHAR (
                                     ROUND (
                                           ABS (
                                                 TO_DATE (
                                                     FINISHCHECKDNTIME,
                                                     'yyyy/MM/dd HH24:MI:SS')
                                               - TO_DATE (
                                                     CREATETIME,
                                                     'yyyy/MM/dd HH24:MI:SS'))
                                         * 24,
                                         2))
                         END                      ORDER_PENDING_TIME,
                         UPLOADTIME,
                         CASE
                             WHEN FINISHCHECKDNTIME IS NULL
                             THEN
                                 'PENDING'
                             ELSE
                                 TO_CHAR (
                                     ROUND (
                                           ABS (
                                                 TO_DATE (
                                                     FINISHCHECKDNTIME,
                                                     'yyyy/MM/dd HH24:MI:SS')
                                               - TO_DATE (
                                                     UPLOADTIME,
                                                     'yyyy/MM/dd HH24:MI:SS'))
                                         * 24,
                                         2))
                         END                      SHIPPING_PENDING,
                         CHECKDNTIME              CHECKDN_TIME,
                         IMAGEUPLOADTIME          IMAGE_UPLOAD_TIME,
                         CASE
                             WHEN     IMAGEUPLOADTIME IS NOT NULL
                                  AND CHECKDNTIME IS NOT NULL
                             THEN
                                 TO_CHAR (
                                     ROUND (
                                           ABS (
                                                 TO_DATE (
                                                     IMAGEUPLOADTIME,
                                                     'YYYY/MM/DD HH24:MI:SS')
                                               - TO_DATE (
                                                     CHECKDNTIME,
                                                     'YYYY/MM/DD HH24:MI:SS'))
                                         * 24,
                                         2))
                             ELSE
                                 'PENDING'
                         END                      TRUCK_TIME,
                         ORDERNO                  IMAGE,
                         CASE
                             WHEN CREATETIME IS NOT NULL AND UPLOADTIME IS NULL
                             THEN
                                 'CREATE ORDER'
                             WHEN     UPLOADTIME IS NOT NULL
                                  AND CHECKDNTIME IS NULL
                             THEN
                                 'TRUCK UPLOAD'
                             WHEN     CHECKDNTIME IS NOT NULL
                                  AND IMAGEUPLOADTIME IS NULL
                             THEN
                                 'WAIT SHIPPING'
                             WHEN IMAGEUPLOADTIME IS NOT NULL
                             THEN
                                 'SHIPPED'
                             ELSE
                                 'PENDING'
                         END                      STATUS
                    FROM (WITH
                              DATA_MAPPING
                              AS
                                  (SELECT DATA1     ORDERNO,
                                          DATA2     TONO,
                                          DATA6     CREATETIME
                                     FROM SFCRUNTIME.PDA_TEMP_DATA
                                    WHERE FUCTIONNAME = 'WHS_MAPPING_ORDER'),
                              DATA_SHIPPMENT
                              AS
                                  (SELECT S.SHIPORDERNO
                                              ORDERNO,
                                          ROWIDTOCHAR (ROWID)
                                              DETAIL,
                                          S.SHIPDATE,
                                          S.CARID,
                                          S.CARNUMBER,
                                          S.LOGISTICNUMBER,
                                          S.DRIVERNAME,
                                          S.DRIVERCONTACT,
                                          S.PALLETQTY,
                                          S.CARTONQTY,
                                          TO_CHAR (S.LASTEDITDT,
                                                   'YYYY/MM/DD HH24:MI:SS')
                                              UPLOADTIME,
                                          S.LASTEDITBY
                                     FROM SFCRUNTIME.SHIPMENTNOTICE S),
                              DATA_CHECKDN
                              AS
                                  (  SELECT A.DATA1                              ORDERNO,
                                            TO_CHAR (MIN (B.DN_STARTTIME),
                                                     'YYYY/MM/DD HH24:MI:SS')    CHECKDNTIME
                                       FROM SFCRUNTIME.PDA_TEMP_DATA A,
                                            R_TO_DETAIL           B
                                      WHERE     A.DATA2 = B.TO_NO
                                            AND A.FUCTIONNAME =
                                                'WHS_MAPPING_ORDER'
                                   GROUP BY A.DATA1),
                              UPLOAD_IMAGE
                              AS
                                  (  SELECT CARNO                                ORDERNO,
                                            TO_CHAR (MAX (LASTEDITDT),
                                                     'YYYY/MM/DD HH24:MI:SS')    IMAGEUPLOADTIME
                                       FROM SFCRUNTIME.CARIMAGE
                                   GROUP BY CARNO),
                              FINISH_TIME
                              AS
                                  (  SELECT ORDERNO,
                                            FINISHCHECKDNTIME    TIMETEMP,
                                            CASE
                                                WHEN SUM (DN_STATUS) = 0
                                                THEN
                                                    FINISHCHECKDNTIME
                                                ELSE
                                                    NULL
                                            END                  FINISHCHECKDNTIME
                                       FROM (SELECT A.DATA1    ORDERNO,
                                                    B.TO_NO,
                                                    B.DN_NO,
                                                    C.FINISHCHECKDNTIME,
                                                    CASE
                                                        WHEN B.DN_ENDTIME IS NULL
                                                        THEN
                                                            1
                                                        ELSE
                                                            0
                                                    END        DN_STATUS
                                               FROM SFCRUNTIME.PDA_TEMP_DATA A,
                                                    R_TO_DETAIL           B,
                                                    (  SELECT A.DATA1                         ORDERNO,
                                                              TO_CHAR (
                                                                  MAX (
                                                                      B.DN_ENDTIME),
                                                                  'YYYY/MM/DD HH24:MI:SS')    FINISHCHECKDNTIME
                                                         FROM SFCRUNTIME.PDA_TEMP_DATA
                                                              A,
                                                              R_TO_DETAIL B
                                                        WHERE     A.DATA2 = B.TO_NO
                                                              AND A.FUCTIONNAME =
                                                                  'WHS_MAPPING_ORDER'
                                                     GROUP BY A.DATA1) C
                                              WHERE     A.DATA2 = B.TO_NO(+)
                                                    AND A.DATA1 = C.ORDERNO
                                                    AND A.FUCTIONNAME =
                                                        'WHS_MAPPING_ORDER')
                                   GROUP BY ORDERNO, FINISHCHECKDNTIME),
                              TOTAL_PALLET
                              AS
                                  (  SELECT DATA12            ORDERNO,
                                            COUNT (DATA5)     TOTAL_PALLET
                                       FROM SFCRUNTIME.PDA_TEMP_DATA
                                      WHERE FUCTIONNAME = 'WHS_SHIPPING_SERVICE'
                                   GROUP BY DATA12)
                          SELECT A.*,
                                 B.DETAIL,
                                 B.SHIPDATE,
                                 B.CARID,
                                 B.CARNUMBER,
                                 B.LOGISTICNUMBER,
                                 B.DRIVERNAME,
                                 B.DRIVERCONTACT,
                                 B.PALLETQTY,
                                 B.CARTONQTY,
                                 B.UPLOADTIME,
                                 B.LASTEDITBY,
                                 C.CHECKDNTIME,
                                 E.FINISHCHECKDNTIME,
                                 D.IMAGEUPLOADTIME,
                                 F.TOTAL_PALLET
                            FROM DATA_MAPPING  A,
                                 DATA_SHIPPMENT B,
                                 DATA_CHECKDN  C,
                                 UPLOAD_IMAGE  D,
                                 FINISH_TIME   E,
                                 TOTAL_PALLET  F
                           WHERE     A.ORDERNO = B.ORDERNO(+)
                                 AND A.ORDERNO = C.ORDERNO(+)
                                 AND A.ORDERNO = D.ORDERNO(+)
                                 AND A.ORDERNO = E.ORDERNO(+)
                                 AND A.ORDERNO = F.ORDERNO(+))
                ORDER BY TO_DATE (CREATETIME, 'YYYY/MM/DD HH24:MI:SS') DESC;

            RES := 'OK SEARCH_TOTAL_INFOR';
        WHEN 'SEARCH_ORDER_DETAIL'
        THEN
            Q_ROWID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROWID');

            BEGIN
                SELECT SHIPORDERNO
                  INTO Q_ORDER_NO
                  FROM SFCRUNTIME.SHIPMENTNOTICE
                 WHERE ROWID = Q_ROWID;
            EXCEPTION
                WHEN OTHERS
                THEN
                    Q_ORDER_NO := ' ';
            END;

            OPEN RES_TABLE FOR
                WITH
                    DATA_TOTAL
                    AS
                        (SELECT A.DATA1         ORDERNO,
                                A.DATA2         TONO,
                                T.DN_NO,
                                T.DN_NO         DETAIL, --CLICK THIS COLUNM TO GET DN_NO FOR SHOW DN DETAIL FUNCTION
                                D.DN_ITEM_NO,
                                D.P_NO,
                                D.P_NO_QTY,
                                D.REAL_QTY,
                                ''              SAP_DOC,
                                E.SEND_DATE     SAPTIME,
                                E.RESULT1       SAP_MESSAGE
                           FROM SFCRUNTIME.PDA_TEMP_DATA  A,
                                R_TO_DETAIL               T,
                                R_DN_DETAIL               D,
                                H_SAP_PGI_EXCEPTION       E
                          WHERE     A.FUCTIONNAME = 'WHS_MAPPING_ORDER'
                                AND A.DATA1 = Q_ORDER_NO
                                AND A.DATA2 = T.TO_NO(+)
                                AND T.DN_NO = D.DN_NO(+)
                                AND E.DN_NO = D.DN_NO
                                AND E.RFC_CODE = 'ZRFC_SFC_NSG_0024'),
                    DETAIL_DN
                    AS
                        (  SELECT DN_NO,
                                  SUM (
                                      CASE
                                          WHEN CARTON_QTY = PALLETUOM THEN 1
                                          ELSE 0
                                      END)    FULL_PALLET,
                                  SUM (
                                      CASE
                                          WHEN CARTON_QTY < PALLETUOM THEN 1
                                          ELSE 0
                                      END)    NOT_ENOUGH
                             FROM (  SELECT /*+INDEX (S IX_R_SHIPPING_DETAIL_1)*/
                                            S.DN_NO,
                                            S.PALLET_NO,
                                            D.P_NO,
                                            COUNT (DISTINCT S.CARTON_NO)
                                                CARTON_QTY,
                                            C.PALLETUOM
                                       FROM R_SHIPPING_DETAIL S,
                                            R_DN_DETAIL    D,
                                            SFCCODELIKE    C
                                      WHERE     S.DN_NO = D.DN_NO
                                            AND D.P_NO = C.SKUNO
                                            --AND C.CATEGORY = 'MODEL'
                                            AND S.DN_NO IN (SELECT DISTINCT DN_NO
                                                              FROM DATA_TOTAL)
                                   GROUP BY S.DN_NO,
                                            S.PALLET_NO,
                                            D.P_NO,
                                            C.PALLETUOM)
                         GROUP BY DN_NO)
                SELECT A.*,
                       B.FULL_PALLET + B.NOT_ENOUGH     PALLETQTY,
                       '0'                              PALLET_NOT_ENOUGH
                  FROM DATA_TOTAL A, DETAIL_DN B
                 WHERE A.DN_NO = B.DN_NO;

            RES := 'OK SEARCH_ORDER_DETAIL';
        WHEN 'SEARCH_DN_DETAIL'
        THEN
            Q_ROWID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ORDER_NO');
            Q_DN_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'DN_NO');

            BEGIN
                SELECT SHIPORDERNO
                  INTO Q_ORDER_NO
                  FROM SFCRUNTIME.SHIPMENTNOTICE
                 WHERE ROWID = Q_ROWID;
            EXCEPTION
                WHEN OTHERS
                THEN
                    Q_ORDER_NO := ' ';
            END;

            OPEN RES_TABLE FOR
                WITH
                    DATA_TOTAL
                    AS
                        (SELECT A.DATA1             ORDER_NO,
                                A.DATA2             TO_NO,
                                T.DN_NO,
                                D.DN_ITEM_NO,
                                D.P_NO,
                                D.P_NO_QTY,
                                D.REAL_QTY,
                                ''                  PALLETQTY,
                                ''                  PALLET_NOT_ENOUGH,
                                ''                  SAP_DOC,
                                T.NN_DN_ENDTIME     SAPTIME,
                                D.DNENDTIME         SHIPPING_TIME,
                                ''                  SAP_MESSAGE
                           FROM SFCRUNTIME.PDA_TEMP_DATA  A,
                                R_TO_DETAIL               T,
                                R_DN_DETAIL               D
                          WHERE     A.FUCTIONNAME = 'WHS_MAPPING_ORDER'
                                AND A.DATA1 = Q_ORDER_NO
                                AND A.DATA2 = T.TO_NO(+)
                                AND T.DN_NO = D.DN_NO(+)),
                    DATA_DETAIL_DN
                    AS
                        (  SELECT /*+INDEX (S IX_R_SHIPPING_DETAIL_1)*/
                                  DN_NO,
                                  PALLET_NO,
                                  COUNT (DISTINCT P_SN)          QTY,
                                  COUNT (DISTINCT CARTON_NO)     CARTON_QTY
                             FROM R_SHIPPING_DETAIL S
                            WHERE DN_NO = Q_DN_NO AND DN_ITEM_NO = '000010'
                         GROUP BY DN_NO, PALLET_NO)
                SELECT A.ORDER_NO,
                       A.TO_NO,
                       A.DN_NO,
                       A.P_NO,
                       B.PALLET_NO,
                       B.QTY,
                       B.CARTON_QTY,
                       A.SHIPPING_TIME
                  FROM DATA_TOTAL A, DATA_DETAIL_DN B
                 WHERE A.DN_NO = B.DN_NO;

            RES := 'OK SEARCH_DN_DETAIL';
        WHEN 'SEARCH'
        THEN
            Q_ORDER_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'ORDER_NO');
            Q_DN_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'TO_DN_NO');
            Q_DATE_FROM := JSON_EXT.GET_STRING (Q_IN_DATA, 'DATE_FROM');
            Q_DATE_TO := JSON_EXT.GET_STRING (Q_IN_DATA, 'DATE_TO');
            Q_SKUNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SKUNO');
            Q_PALLET_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'PALLET_NO');
            Q_LOGISTIC_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'LOGISTIC_NO');

            Q_STRING_QUERY :=
                'SELECT DISTINCT ORDERNO,DETAIL, ORDERTIME ORDER_TIME, CONTAINERNO CONTAINER_NO, NVL(TOTAL_PALLET, 0) TOTAL_PALLET, LOGISTICNO LOGISTIC_NO, CONTAINERNUMBER CONTAINER_NUMBER, DRIVERNAME DRIVER_NAME,
                                  DRIVERCONTACT DRIVER_CONTACT, CREATETIME CREATE_TIME, FINISHTIME FINISH_TIME, 
                                  ORDERPENDINGTIME ORDER_PENDING_TIME, UPLOADTIME, SHIPPINGPENDING SHIPPING_PENDING, CHECKDNTIME CHECKDN_TIME, IMAGEUPLOADTIME IMAGE_UPLOAD_TIME, 
                                  TRUCKTIME TRUCK_TIME, IMAGE, STATUS, SAP_DOC, SAPTIME, SAP_MESSAGE FROM (
                            SELECT   * FROM (
                            WITH DATA_TOTAL AS
                             (SELECT *
                                FROM (SELECT ORDERNO,
                                DETAIL,
                               ORDERTIME,
                               CONTAINERNO,
                                DRIVERNAME,
                                  DRIVERCONTACT,
                               LOGISTICNO,
                               CONTAINERNUMBER,
                               CREATETIME,
                               FINISHTIME,
                               CASE
                                 WHEN FINISHTIME IS NULL THEN ''PENDING''
                                 ELSE TO_CHAR(ROUND(ABS(FINISHTIME - CREATETIME) * 24, 2))
                               END ORDERPENDINGTIME,
                               UPLOADTIME,
                               CASE
                                 WHEN FINISHTIME IS NULL THEN ''PENDING''
                                 ELSE TO_CHAR(ROUND(ABS(FINISHTIME - UPLOADTIME) * 24, 2))
                               END SHIPPINGPENDING,
                               CHECKDNTIME,
                               IMAGEUPLOADTIME,
                               CASE
                                 WHEN IMAGEUPLOADTIME IS NOT NULL
                                      AND CHECKDNTIME IS NOT NULL THEN TO_CHAR(ROUND(ABS(IMAGEUPLOADTIME - CHECKDNTIME) * 24, 2))
                                 ELSE ''PENDING''
                               END TRUCKTIME,
                               ORDERNO  IMAGE,
                               ''''  STATUS
                        FROM   (SELECT DISTINCT A.DATA1                                   ORDERNO,
                                                S.DETAIL,                                
                                                A.DATA6                                   ORDERTIME,
                                                B.CARNUMBER                               CONTAINERNO,
                                                B.LOGISTICNUMBER                          LOGISTICNO,
                                                B.CARID                                   CONTAINERNUMBER,
                                               DRIVERNAME,
                                                DRIVERCONTACT,
                                                TO_DATE(A.DATA6, ''YYYY/MM/DD HH24:MI:SS'') CREATETIME,
                                                S.FINISHTIME,
                                                B.SHIPDATE,
                                                B.LASTEDITDT                              UPLOADTIME,
                                                C.CHECKDNTIME,
                                                I.IMAGEUPLOADTIME
                                FROM   SFCRUNTIME.PDA_TEMP_DATA A,
                                       SFCRUNTIME.SHIPMENTNOTICE B,
                                       (SELECT A.DATA1             ORDERNO,
                                               MIN(B.DN_STARTTIME) CHECKDNTIME
                                        FROM   SFCRUNTIME.PDA_TEMP_DATA A,
                                               R_TO_DETAIL B
                                        WHERE  A.DATA2 = B.TO_NO
                                               AND A.FUCTIONNAME = ''WHS_MAPPING_ORDER''
                                        GROUP  BY A.DATA1) C,
                                       (SELECT SHIPORDERNO    ORDERNO,
                                       ACTUALSHIPDATE FINISHTIME,
                                               ROWIDTOCHAR(ROWID) DETAIL
                                        FROM   SFCRUNTIME.SHIPMENTNOTICE) S,
                                       (SELECT CARNO           ORDERNO,
                                               MAX(LASTEDITDT) IMAGEUPLOADTIME
                                        FROM   SFCRUNTIME.CARIMAGE
                                        GROUP  BY CARNO) I
                                WHERE  A.FUCTIONNAME = ''WHS_MAPPING_ORDER''
                                       AND A.DATA1 = B.SHIPORDERNO(+)
                                       AND A.DATA1 = S.ORDERNO(+)
                                       AND A.DATA1 = C.ORDERNO(+)
                                       AND A.DATA1 = I.ORDERNO(+)))),
                            DATA_TODN AS
                             (SELECT/*+INDEX(T IX_R_TO_DETAIL) INDEX()*/ DISTINCT A.DATA1 ORDERNO,
                                             A.DATA2 TONO,
                                             T.DN_NO,
                                             D.DN_ITEM_NO,
                                             E.PALLET_NO,
                                             '''' PALLETQTY,
                                             '''' PALLET_NOT_ENOUGH,
                                             '''' SAP_DOC,
                                             T.NN_DN_ENDTIME SAPTIME,
                                             '''' SAP_MESSAGE
                                             FROM SFCRUNTIME.PDA_TEMP_DATA A, R_TO_DETAIL T, R_DN_DETAIL D,R_SHIPPING_DETAIL E
                                       WHERE A.FUCTIONNAME = ''WHS_MAPPING_ORDER''
                                         AND A.DATA2 = T.TO_NO(+)
                                         AND T.DN_NO = D.DN_NO(+)
                                         AND D.DN_NO =E.DN_NO (+)),
                                         TOTAL_PALLET AS (SELECT COUNT(DATA5) TOTAL_PALLET, DATA12 ORDERNO FROM SFCRUNTIME.PDA_TEMP_DATA WHERE FUCTIONNAME = ''WHS_SHIPPING_SERVICE'' GROUP BY DATA12)       
                            SELECT A.*,
                                   B.TONO,
                                   B.DN_NO,
                                   B.DN_ITEM_NO,                               
                                   B.SAP_DOC,
                                   B.SAPTIME,
                                   B.SAP_MESSAGE,
                                   B.PALLET_NO,
                                   C.TOTAL_PALLET
                              FROM DATA_TOTAL A, DATA_TODN B, TOTAL_PALLET C
                             WHERE A.ORDERNO = B.ORDERNO(+)
                                AND A.ORDERNO = C.ORDERNO(+)))
                            WHERE 1=1';

            IF Q_ORDER_NO <> '' OR Q_ORDER_NO IS NOT NULL
            THEN
                Q_STRING_QUERY :=
                       Q_STRING_QUERY
                    || ' AND ORDERNO = '''
                    || Q_ORDER_NO
                    || '''';
            END IF;

            IF Q_DN_NO <> '' OR Q_DN_NO IS NOT NULL
            THEN
                Q_STRING_QUERY :=
                       Q_STRING_QUERY
                    || ' AND (TONO = '''
                    || Q_DN_NO
                    || ''' OR DN_NO = '''
                    || Q_DN_NO
                    || ''')';
            END IF;

            IF Q_DATE_FROM <> '' OR Q_DATE_FROM IS NOT NULL
            THEN
                Q_STRING_QUERY :=
                       Q_STRING_QUERY
                    || ' AND TO_DATE(ORDERTIME, ''YYYY/MM/DD HH24:MI:SS'') >= TO_DATE ('''
                    || Q_DATE_FROM
                    || ''',''YYYY/MM/DD HH24:MI:SS'')';
            END IF;

            IF Q_DATE_TO <> '' OR Q_DATE_TO IS NOT NULL
            THEN
                Q_STRING_QUERY :=
                       Q_STRING_QUERY
                    || ' AND TO_DATE(ORDERTIME, ''YYYY/MM/DD HH24:MI:SS'') <= TO_DATE ('''
                    || Q_DATE_TO
                    || ''',''YYYY/MM/DD HH24:MI:SS'')';
            END IF;

            IF Q_PALLET_NO <> '' OR Q_PALLET_NO IS NOT NULL
            THEN
                Q_STRING_QUERY :=
                       Q_STRING_QUERY
                    || ' AND PALLET_NO = '''
                    || Q_PALLET_NO
                    || '''';
            END IF;

            IF Q_LOGISTIC_NO <> '' OR Q_LOGISTIC_NO IS NOT NULL
            THEN
                Q_STRING_QUERY :=
                       Q_STRING_QUERY
                    || ' AND LOGISTICNO = '''
                    || Q_LOGISTIC_NO
                    || '''';
            END IF;

            Q_STRING_QUERY :=
                   Q_STRING_QUERY
                || ' ORDER BY TO_DATE(CREATETIME,''YYYY/MM/DD HH24:MI:SS'') DESC';

            OPEN RES_TABLE FOR Q_STRING_QUERY;

            RES := 'OK SEARCH';
        WHEN 'SEARCH_IMAGE'
        THEN
            Q_ORDER_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'ORDER_NO');

            OPEN RES_TABLE FOR
                SELECT CARNO ORDERNO, FILENAME, FILEATTACH1 FILEATTACH
                  FROM SFCRUNTIME.CARIMAGE
                 WHERE CARNO = Q_ORDER_NO;

            RES := 'OK SEARCH IMAGE';
        ELSE
            RES := 'NO EVENT, PLEASE CALL IT CHECK!';
            RAISE Q_EXIT;
    END CASE;
EXCEPTION
    WHEN Q_EXIT
    THEN
        ROLLBACK;
    WHEN OTHERS
    THEN
        RES := 'EXCEPTION IN AP.WHS_ORDER_MAPPING:' || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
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
                     'WHS_ORDER_MAPPING',
                     'DATA_JSON',
                     'JSON',
                     'WHS CONFIG',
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