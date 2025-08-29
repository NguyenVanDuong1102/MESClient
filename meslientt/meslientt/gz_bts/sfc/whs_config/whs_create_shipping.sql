CREATE OR REPLACE PROCEDURE AP.WHS_CREATE_SHIPPING (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     VARCHAR2,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    Q_IN_DATA        JSON;
    Q_COUNT          NUMBER;
    Q_TO_NO          SFCRUNTIME.R_TO_HEAD.TO_NO%TYPE;
    Q_TO_NO_LIST     CLOB;
    Q_DATE_FROM      VARCHAR2 (50);
    Q_SO             VARCHAR2 (50);
    Q_LANGUAGE       VARCHAR2 (10);
    Q_DATE_TO        VARCHAR2 (50);
    Q_ORDER_NO       VARCHAR2 (50);
    Q_PALLET_QTY     VARCHAR2 (10);
    Q_CARTON_QTY     VARCHAR2 (10);
    Q_SHIP_DATE      VARCHAR2 (50);
    Q_STRING_QUERY   VARCHAR2 (4000);
    Q_CAR_NO         SFCRUNTIME.SHIPMENTNOTICE.CARID%TYPE;
    Q_CONTAINER_NO   SFCRUNTIME.SHIPMENTNOTICE.CARNUMBER%TYPE;
    Q_LOGISTIC_NO    SFCRUNTIME.SHIPMENTNOTICE.LOGISTICNUMBER%TYPE;
    Q_DRIVER_NAME    SFCRUNTIME.SHIPMENTNOTICE.DRIVERNAME%TYPE;
    Q_PHONE_NO       SFCRUNTIME.SHIPMENTNOTICE.DRIVERCONTACT%TYPE;

    Q_EMP_NO         SFCCONFIG.EUSER.LOGONNAME%TYPE;
    Q_IP_CLIENT      VARCHAR2 (50);
    Q_ACTION_DESC    SFISM4.R_MES_LOG.ACTION_DESC%TYPE;
    Q_ACTION         VARCHAR2 (50);
    Q_EXIT           EXCEPTION;
BEGIN
    RES := 'NG';

    BEGIN
        Q_IN_DATA := JSON (IN_DATA);
    EXCEPTION
        WHEN OTHERS
        THEN
            Q_IN_DATA :=
                JSON (
                    REPLACE (REPLACE (IN_DATA, CHR (10), ''), CHR (13), ''));
    END;



    OPEN RES_TABLE FOR
        SELECT 'WHS_CREATE_SHIPPING NO TABLE RETURN' MESSAGE FROM DUAL;

    CASE IN_EVENT
        WHEN 'SEARCH'
        THEN
            Q_ACTION := JSON_EXT.GET_STRING (Q_IN_DATA, 'ACTION');

            CASE Q_ACTION
                WHEN 'SEARCH_TO'
                THEN
                    Q_TO_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'TO_NO');
                    Q_DATE_FROM :=
                        JSON_EXT.GET_STRING (Q_IN_DATA, 'DATE_FROM');
                    Q_DATE_TO := JSON_EXT.GET_STRING (Q_IN_DATA, 'DATE_TO');

                    Q_STRING_QUERY :=
                        'SELECT TO_NO AS "SELECT",TO_NO TONO, TO_CHAR(TO_CREATETIME, ''YYYY/MM/DD HH24:MI:SS'') CREATETIME, '''' SHIPADDRESS
                         FROM R_TO_HEAD A
                         WHERE     1 = 1
                            AND TO_CREATETIME > TRUNC (SYSDATE) - 90
                            AND TO_NO NOT IN (SELECT DATA2
                                              FROM SFCRUNTIME.PDA_TEMP_DATA
                                              WHERE FUCTIONNAME = ''WHS_MAPPING_ORDER'')';

                    IF Q_TO_NO <> '' OR Q_TO_NO IS NOT NULL
                    THEN
                        Q_STRING_QUERY :=
                               Q_STRING_QUERY
                            || ' AND TO_NO ='''
                            || Q_TO_NO
                            || '''';
                    END IF;

                    IF Q_DATE_FROM <> '' OR Q_DATE_FROM IS NOT NULL
                    THEN
                        Q_STRING_QUERY :=
                               Q_STRING_QUERY
                            || ' AND TO_CREATETIME >= TO_DATE('''
                            || Q_DATE_FROM
                            || ''', ''YYYY/MM/DD'')';
                    END IF;

                    IF Q_DATE_TO <> '' OR Q_DATE_TO IS NOT NULL
                    THEN
                        Q_STRING_QUERY :=
                               Q_STRING_QUERY
                            || ' AND TO_CREATETIME <= TO_DATE('''
                            || Q_DATE_TO
                            || ''', ''YYYY/MM/DD'')';
                    END IF;

                    Q_STRING_QUERY :=
                        Q_STRING_QUERY || 'ORDER BY TO_CREATETIME DESC';

                    OPEN RES_TABLE FOR Q_STRING_QUERY;
                WHEN 'SEARCH_ORDER'
                THEN
                    Q_TO_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'TO_NO');

                    SELECT COUNT (*)
                      INTO Q_COUNT
                      FROM SFCRUNTIME.PDA_TEMP_DATA
                     WHERE     FUCTIONNAME = 'WHS_MAPPING_ORDER'
                           AND DATA2 = Q_TO_NO;

                    IF Q_COUNT = 0
                    THEN
                        RES := 'NO DATA';
                        RAISE Q_EXIT;
                    ELSE
                        -- 13/09/24 NCT FIX EXCEPTION IF IT HAS MORE THAN 1 DATA1 IN PDA_TEMP_DATA

                        --SELECT DATA1
                        --INTO Q_ORDER_NO
                        --FROM SFCRUNTIME.PDA_TEMP_DATA
                        --WHERE     FUCTIONNAME = 'WHS_MAPPING_ORDER'
                        --AND DATA2 = Q_TO_NO;

                        OPEN RES_TABLE FOR
                              SELECT A.ORDERNO                       AS "SELECT",
                                     A.ORDERNO,
                                     A.TONO,
                                     A.SHIPDATE,
                                     COUNT (DISTINCT C.PALLET_NO)    PALLETQTY,
                                     COUNT (DISTINCT C.CARTON_NO)    CARTONQTY
                                FROM (SELECT DATA1     ORDERNO,
                                             DATA2     TONO,
                                             DATA3     SHIPDATE
                                        FROM SFCRUNTIME.PDA_TEMP_DATA
                                       WHERE     FUCTIONNAME =
                                                 'WHS_MAPPING_ORDER'
                                             AND DATA1 IN
                                                     (SELECT DATA1
                                                        FROM SFCRUNTIME.PDA_TEMP_DATA
                                                       WHERE     FUCTIONNAME =
                                                                 'WHS_MAPPING_ORDER'
                                                             AND DATA2 =
                                                                 Q_TO_NO)) A
                                     LEFT OUTER JOIN R_TO_DETAIL B
                                         ON A.TONO = B.TO_NO
                                     LEFT OUTER JOIN R_SHIPPING_DETAIL C
                                         ON B.DN_NO = C.DN_NO
                            GROUP BY A.ORDERNO, A.TONO, A.SHIPDATE;
                    END IF;
                WHEN 'LOAD_ORDER_NO'
                THEN
                    Q_ORDER_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'ORDER_NO');

                    OPEN RES_TABLE FOR
                          SELECT A.ORDERNO,
                                 A.TONO,
                                 A.SHIPDATE,
                                 COUNT (DISTINCT C.PALLET_NO)     PALLETQTY,
                                 COUNT (DISTINCT C.CARTON_NO)     CARTONQTY
                            FROM (SELECT DATA1     ORDERNO,
                                         DATA2     TONO,
                                         DATA3     SHIPDATE
                                    FROM SFCRUNTIME.PDA_TEMP_DATA
                                   WHERE     FUCTIONNAME = 'WHS_MAPPING_ORDER'
                                         AND DATA1 = Q_ORDER_NO) A
                                 LEFT OUTER JOIN R_TO_DETAIL B
                                     ON A.TONO = B.TO_NO
                                 LEFT OUTER JOIN R_SHIPPING_DETAIL C
                                     ON B.DN_NO = C.DN_NO
                        GROUP BY A.ORDERNO, A.TONO, A.SHIPDATE;
                WHEN 'SEARCH_CAR_INFOR'
                THEN
                    Q_ORDER_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'ORDER_NO');

                    OPEN RES_TABLE FOR
                        SELECT A.SHIPDATE           SHIP_DATE,
                               A.CARID              CAR_NO,
                               A.CARNUMBER          CONTAINER_NO,
                               A.LOGISTICNUMBER     LOGISTIC_NO,
                               A.DRIVERNAME         DRIVER_NAME,
                               A.DRIVERCONTACT      PHONE_NO
                          FROM SFCRUNTIME.SHIPMENTNOTICE A
                         WHERE SHIPORDERNO = Q_ORDER_NO;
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
        WHEN 'DELETE_INSERT_PDA'
        THEN
            Q_ORDER_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'ORDER_NO');
            Q_TO_NO_LIST := JSON_EXT.GET_STRING (Q_IN_DATA, 'TO_NO');
            Q_SHIP_DATE := JSON_EXT.GET_STRING (Q_IN_DATA, 'SHIP_DATE');
            Q_PALLET_QTY := JSON_EXT.GET_STRING (Q_IN_DATA, 'PALLET_QTY');
            Q_CARTON_QTY := JSON_EXT.GET_STRING (Q_IN_DATA, 'CARTON_QTY');
            Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
            Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');

            DELETE SFCRUNTIME.PDA_TEMP_DATA
             WHERE FUCTIONNAME = 'WHS_MAPPING_ORDER' AND DATA1 = Q_ORDER_NO;

            FOR I IN 1 .. REGEXP_COUNT (Q_TO_NO_LIST, ',') + 1
            LOOP
                Q_TO_NO :=
                    REGEXP_SUBSTR (Q_TO_NO_LIST,
                                   '[^,]+',
                                   1,
                                   I);

                INSERT INTO SFCRUNTIME.PDA_TEMP_DATA (FUCTIONNAME,
                                                      EMPNO,
                                                      DATA1,
                                                      DATA2,
                                                      DATA3,
                                                      DATA4,
                                                      DATA5,
                                                      DATA6)
                     VALUES ('WHS_MAPPING_ORDER',
                             Q_EMP_NO,
                             Q_ORDER_NO,
                             Q_TO_NO,
                             Q_SHIP_DATE,
                             Q_PALLET_QTY,
                             Q_CARTON_QTY,
                             TO_CHAR (SYSDATE, 'YYYY/MM/DD HH24:MI:SS'));

                Q_ACTION_DESC :=
                       'ORDERNO: '
                    || Q_ORDER_NO
                    || ', TONO: '
                    || Q_TO_NO
                    || ', SHIPDATE: '
                    || Q_SHIP_DATE
                    || ', PALLET_QTY: '
                    || Q_PALLET_QTY
                    || ', CARTON_QTY: '
                    || Q_CARTON_QTY;

                INSERT INTO SFISM4.R_MES_LOG (EMP_NO,
                                              PRG_NAME,
                                              IP_CLIENT,
                                              ACTION_TYPE,
                                              ACTION_DESC,
                                              TIME)
                     VALUES (Q_EMP_NO,
                             'CLOUD_MES_WEB',
                             Q_IP_CLIENT,
                             'WHS_CREATE_SHIPPING_DELETE_INSERT_PDA',
                             Q_ACTION_DESC,
                             SYSDATE);
            END LOOP;

            RES := 'OK INSERT_DELETE_PDA';
        WHEN 'MODIFY_SHIPMENT'
        THEN
            Q_ORDER_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'ORDER_NO');
            Q_SHIP_DATE := JSON_EXT.GET_STRING (Q_IN_DATA, 'SHIP_DATE');
            Q_CAR_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'CAR_NO');
            Q_CONTAINER_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'CONTAINER_NO');
            Q_LOGISTIC_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'LOGISTIC_NO');
            Q_DRIVER_NAME := JSON_EXT.GET_STRING (Q_IN_DATA, 'DRIVER_NAME');
            Q_PHONE_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'PHONE_NO');
            Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
            Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');

            SELECT COUNT (*)
              INTO Q_COUNT
              FROM SFCRUNTIME.SHIPMENTNOTICE
             WHERE SHIPORDERNO = Q_ORDER_NO;

            IF Q_COUNT > 0
            THEN
                SELECT    SHIPORDERNO
                       || ', '
                       || SHIPDATE
                       || ', '
                       || CARID
                       || ', '
                       || CARNUMBER
                       || ', '
                       || LOGISTICNUMBER
                       || ', '
                       || DRIVERNAME
                       || ', '
                       || DRIVERCONTACT
                  INTO Q_ACTION_DESC
                  FROM SFCRUNTIME.SHIPMENTNOTICE
                 WHERE SHIPORDERNO = Q_ORDER_NO;

                UPDATE SFCRUNTIME.SHIPMENTNOTICE
                   SET SHIPDATE = Q_SHIP_DATE,
                       CARID = Q_CAR_NO,
                       CARNUMBER = Q_CONTAINER_NO,
                       LOGISTICNUMBER = Q_LOGISTIC_NO,
                       DRIVERNAME = Q_DRIVER_NAME,
                       DRIVERCONTACT = Q_PHONE_NO,
                       LASTEDITDT = SYSDATE,
                       LASTEDITBY = Q_EMP_NO
                 WHERE SHIPORDERNO = Q_ORDER_NO;

                Q_ACTION_DESC :=
                       Q_ACTION_DESC
                    || '-->'
                    || Q_ORDER_NO
                    || ', '
                    || Q_SHIP_DATE
                    || ', '
                    || Q_CAR_NO
                    || ', '
                    || Q_CONTAINER_NO
                    || ', '
                    || Q_LOGISTIC_NO
                    || ', '
                    || Q_DRIVER_NAME
                    || ', '
                    || Q_PHONE_NO;

                INSERT INTO SFISM4.R_MES_LOG (EMP_NO,
                                              PRG_NAME,
                                              IP_CLIENT,
                                              ACTION_TYPE,
                                              ACTION_DESC,
                                              TIME)
                     VALUES (Q_EMP_NO,
                             'CLOUD_MES_WEB',
                             Q_IP_CLIENT,
                             'WHS_CREATE_SHIPPING_UPDATE_SHIPMENT',
                             Q_ACTION_DESC,
                             SYSDATE);
            ELSE
                INSERT INTO SFCRUNTIME.SHIPMENTNOTICE (SHIPORDERNO,
                                                       SHIPDATE,
                                                       CARID,
                                                       CARNUMBER,
                                                       LOGISTICNUMBER,
                                                       DRIVERNAME,
                                                       DRIVERCONTACT,
                                                       LASTEDITDT,
                                                       LASTEDITBY,
                                                       ORDERSTATUS)
                     VALUES (Q_ORDER_NO,
                             Q_SHIP_DATE,
                             Q_CAR_NO,
                             Q_CONTAINER_NO,
                             Q_LOGISTIC_NO,
                             Q_DRIVER_NAME,
                             Q_PHONE_NO,
                             SYSDATE,
                             Q_EMP_NO,
                             '0');

                Q_ACTION_DESC :=
                       Q_ORDER_NO
                    || ', '
                    || Q_SHIP_DATE
                    || ', '
                    || Q_CAR_NO
                    || ', '
                    || Q_CONTAINER_NO
                    || ', '
                    || Q_LOGISTIC_NO
                    || ', '
                    || Q_DRIVER_NAME
                    || ', '
                    || Q_PHONE_NO;

                INSERT INTO SFISM4.R_MES_LOG (EMP_NO,
                                              PRG_NAME,
                                              IP_CLIENT,
                                              ACTION_TYPE,
                                              ACTION_DESC,
                                              TIME)
                     VALUES (Q_EMP_NO,
                             'CLOUD_MES_WEB',
                             Q_IP_CLIENT,
                             'WHS_CREATE_SHIPPING_INSERT_SHIPMENT',
                             Q_ACTION_DESC,
                             SYSDATE);
            END IF;

            RES := 'OK MODIFY_SHIPMENT';
            --------------------------------------------------------------- add by oggy 26/11/2024 ------------------------------------------------------------------------
        WHEN 'DELETE_SO'
        THEN
            Q_IN_DATA := JSON (IN_DATA);
            Q_LANGUAGE := JSON_EXT.GET_STRING (Q_IN_DATA, 'LANGUAGE');
            Q_SO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SO_NO');

            IF Q_SO = '' OR Q_SO IS NULL
            THEN
                RES := 'SO IS NULL!';
                RAISE Q_EXIT;
            END IF;

            SELECT COUNT (*)
              INTO Q_COUNT
              FROM SFCRUNTIME.SHIPMENTNOTICE
             WHERE SHIPORDERNO = Q_SO;

            IF Q_COUNT = 0
            THEN
                RES := AP.FNC_GET_MESSAGE_BY_EC (Q_LANGUAGE, 'BTSSFC00145');
                RAISE Q_EXIT;
            ELSE
                SELECT ORDERSTATUS
                  INTO Q_COUNT
                  FROM SFCRUNTIME.SHIPMENTNOTICE
                 WHERE SHIPORDERNO = Q_SO;

                IF Q_COUNT <> '0'
                THEN
                    RES :=
                        AP.FNC_GET_MESSAGE_BY_EC (Q_LANGUAGE, 'BTSSFC00143');
                    RAISE Q_EXIT;
                ELSE
                    SELECT COUNT (*)
                      INTO Q_COUNT
                      FROM SFCRUNTIME.PDA_TEMP_DATA A, R_DN_DETAIL B
                     WHERE        A.DATA3 = B.DN_NO
                              AND REAL_QTY > 0
                              AND DATA12 = Q_SO;

                    IF Q_COUNT > 0
                    THEN
                        RES :=
                            AP.FNC_GET_MESSAGE_BY_EC (Q_LANGUAGE,
                                                      'BTSSFC00142');
                        RAISE Q_EXIT;
                    ELSE
                        DELETE FROM SFCRUNTIME.SHIPMENTNOTICE
                              WHERE SHIPORDERNO = Q_SO;

                        DELETE FROM
                            SFCRUNTIME.PDA_TEMP_DATA
                              WHERE     FUCTIONNAME = 'WHS_SHIPPING_SERVICE'
                                    AND DATA12 = Q_SO;
                        
                        DELETE FROM
                            SFCRUNTIME.PDA_TEMP_DATA
                              WHERE     FUCTIONNAME = 'WHS_MAPPING_ORDER'
                                    AND DATA1 = Q_SO;
                        COMMIT;
                    END IF;
                END IF;

                RES := 'OK ' || IN_EVENT;
            END IF;
            --------------------------------------------------------------- end by oggy 26/11/2024 ------------------------------------------------------------------------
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
               'EXCEPTION AT AP.WHS_CREATE_SHIPPING: '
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
                     'WHS_CREATE_SHIPPING',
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