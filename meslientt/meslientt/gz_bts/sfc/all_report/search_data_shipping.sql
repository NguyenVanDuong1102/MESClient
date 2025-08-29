CREATE OR REPLACE PROCEDURE AP.MES_ORDER_MAPPING_DETAIL (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     VARCHAR2,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    Q_IN_DATA   JSON;
    Q_ACTION    VARCHAR (20);
    Q_ROWID     VARCHAR (20);
    Q_EMP_NO    VARCHAR (20);
    Q_ORDER_NO  VARCHAR (100);
    Q_EXIT      EXCEPTION;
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
                                                     'yyyy/MM/dd HH24:MI:SS')
                                               - TO_DATE (
                                                     CHECKDNTIME,
                                                     'yyyy/MM/dd HH24:MI:SS'))
                                         * 24,
                                         2))
                             ELSE
                                 'PENDING'
                         END                      TRUCK_TIME,
                         ''                       IMAGE,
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
                                                   'yyyy/MM/dd HH24:MI:SS')
                                              UPLOADTIME,
                                          S.LASTEDITBY
                                     FROM SFCRUNTIME.SHIPMENTNOTICE S),
                              DATA_CHECKDN
                              AS
                                  (  SELECT A.DATA1                              ORDERNO,
                                            TO_CHAR (MIN (B.DN_STARTTIME),
                                                     'yyyy/MM/dd HH24:MI:SS')    CHECKDNTIME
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
                                                     'yyyy/MM/dd HH24:MI:SS')    IMAGEUPLOADTIME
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
                                                                  'yyyy/MM/dd HH24:MI:SS')    FINISHCHECKDNTIME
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
                                      WHERE fuctionname = 'WHS_SHIPPING_SERVICE'
                                   GROUP BY data12)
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
                ORDER BY TO_DATE (CREATETIME, 'yyyy/MM/dd HH24:MI:SS') DESC;

            RES := 'OK SEARCH_TOTAL_INFOR';
        WHEN 'SEARCH_ORDER_DETAIL'
        THEN
            Q_ROWID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROWID');

            SELECT SHIPORDERNO
              INTO Q_ORDER_NO
              FROM SFCRUNTIME.SHIPMENTNOTICE
             WHERE ROWID = Q_ROWID;

            OPEN RES_TABLE FOR
                WITH
                    DATA_TOTAL
                    AS
                        (SELECT a.DATA1         ORDERNO,
                                a.data2         TONO,
                                t.DN_NO,
                                d.DN_ITEM_NO,
                                d.P_NO,
                                d.P_NO_QTY,
                                d.REAL_QTY,
                                ''              SAP_DOC,
                                E.SEND_DATE     SAPTIME,
                                E.RESULT1       SAP_MESSAGE
                           FROM SFCRUNTIME.PDA_TEMP_DATA  a,
                                r_to_detail               t,
                                r_dn_detail               d,
                                H_SAP_PGI_EXCEPTION       E
                          WHERE     a.FUCTIONNAME = 'WHS_MAPPING_ORDER'
                                AND a.DATA1 = Q_ORDER_NO
                                AND a.data2 = t.TO_NO(+)
                                AND t.DN_NO = d.DN_NO(+)
                                AND e.dn_no = d.dn_no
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
                                            r_dn_detail    D,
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
                 WHERE A.DN_no = B.DN_NO;

            RES := 'OK SEARCH_ORDER_DETAIL';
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
        RES := 'EXCEPTION:' || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
        ROLLBACK;
END;
/