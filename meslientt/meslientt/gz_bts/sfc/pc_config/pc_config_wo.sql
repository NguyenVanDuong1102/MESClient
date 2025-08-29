CREATE OR REPLACE PROCEDURE AP.PC_CONFIG_WO_NEW (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     VARCHAR2,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    --------------CREATE BY NCT 2023/11/20------------------
    Q_IN_DATA           JSON;
    Q_ACTION            VARCHAR (50 BYTE);
    Q_SKUNO             SFCRUNTIME.MFWORKORDER.SKUNO%TYPE;
    Q_SKUNAME           SFCRUNTIME.MFWORKORDER.SKUNAME%TYPE;
    Q_VERSION           SFCRUNTIME.MFWORKORDER.SKUVERSION%TYPE;
    Q_STEP              VARCHAR (10);
    Q_WORK_ORDER        SFCRUNTIME.MFWORKORDER.WORKORDERNO%TYPE;
    Q_WO_TYPE           SFCRUNTIME.MFWORKORDER.WORKORDERTYPE%TYPE;
    Q_ROUTE_ID          SFCRUNTIME.MFWORKORDER.ROUTEID%TYPE;
    Q_COUNT             NUMBER;
    Q_RELEASED          SFCRUNTIME.MFWORKORDER.RELEASED%TYPE;
    Q_FACTORY_ID        SFCRUNTIME.MFWORKORDER.FACTORYID%TYPE;
    Q_SOFTWARE          SFCRUNTIME.MFWORKORDER.SOFTWARE%TYPE;
    Q_EMP_NO            VARCHAR (20);
    Q_WO_QTY            SFCRUNTIME.MFWORKORDER.WORKORDERQTY%TYPE;
    Q_DESCRIPTION       VARCHAR (20);
    Q_WOKR_ROUTE_TYPE   SFCRUNTIME.MFWORKORDER.WORKROUTETYPE%TYPE;
    Q_PRODUCTION_LINE   SFCRUNTIME.MFWORKLAYOUT.PRODUCTIONLINE%TYPE;
    Q_SHIFT             SFCRUNTIME.MFWORKLAYOUT.SHIFT%TYPE;
    Q_TARGET_QTY        SFCRUNTIME.MFWORKLAYOUT.TARGETQTY%TYPE;
    Q_ROWID             VARCHAR (50);
    Q_MESSAGE           VARCHAR2 (100);
    Q_IP_CLIENT         VARCHAR2 (20);
    Q_PLANT             VARCHAR2 (20);
    Q_LANG              VARCHAR2 (20);
    Q_ACTION_DESC       SFISM4.R_MES_LOG.ACTION_DESC%TYPE;
    Q_EXIT              EXCEPTION;
BEGIN
    RES := 'NG';
    Q_IN_DATA := JSON (IN_DATA);

    OPEN RES_TABLE FOR
        SELECT 'PC_CONFIG_WO NO TABLE RETURN' MESSAGE FROM DUAL;

    CASE IN_EVENT
        WHEN 'WO_MANAGE_SEARCH'
        THEN
            Q_ACTION := JSON_EXT.GET_STRING (Q_IN_DATA, 'ACTION');

            IF Q_ACTION IS NULL
            THEN
                RES := 'NO ACTION WO_MANAGE_SEARCH';
                RAISE Q_EXIT;
            ELSIF Q_ACTION = 'ALL'
            THEN
                SELECT COUNT (*)
                  INTO Q_COUNT
                  FROM SFCCONFIG.SFB_FILE A
                 WHERE     (TRIM (A.SFB01)) NOT IN
                               (SELECT WORKORDERNO
                                  FROM MFWORKORDER
                                 WHERE JOBSTARTED = 1 OR CLOSED = 1)
                       AND A.SFB01 NOT LIKE '0025%';

                IF Q_COUNT > 0
                THEN
                    OPEN RES_TABLE FOR
                          SELECT A.SFB01                         AS "WORK_ORDER_NO",
                                 NVL (
                                     (SELECT PLANT
                                        FROM MFWORKORDERDETAIL
                                       WHERE WORKORDERNO =
                                             A.SFB01),
                                     'VNEB')                     PLANT,
                                 A.SFB04                         AS STATUS,
                                 A.SFB05                         AS SKUNO,
                                 A.SFB07                         AS VERSION,
                                 A.SFB08                         AS ORDER_QTY,
                                 TO_CHAR (
                                     A.SFB13,
                                     'YYYY/MM/DD hh24:mi-ss')    AS STARTDATE,
                                 ROWIDTOCHAR (ROWID)             AS ACTION
                            FROM SFCCONFIG.SFB_FILE A
                           WHERE     (TRIM (A.SFB01)) NOT IN
                                         (SELECT WORKORDERNO
                                            FROM MFWORKORDER
                                           WHERE JOBSTARTED = 1 OR CLOSED = 1)
                                 AND A.SFB01 NOT LIKE '0025%'
                        ORDER BY STARTDATE;
                ELSE
                    OPEN RES_TABLE FOR
                        SELECT 'NO DATA AVAILABLE IN TABLE!'     MESSAGE
                          FROM DUAL;
                END IF;
            ELSIF Q_ACTION = 'SEARCH_INFOR_SKUNO'
            THEN
                Q_SKUNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SKUNO');
                Q_WORK_ORDER :=
                    JSON_EXT.GET_STRING (Q_IN_DATA, 'WORKORDERNO');

                SELECT COUNT (*)
                  INTO Q_COUNT
                  FROM MFWORKORDERDETAIL
                 WHERE WORKORDERNO = Q_WORK_ORDER;

                IF Q_COUNT = 0
                THEN
                    Q_PLANT := 'VNEB';
                ELSE
                    SELECT PLANT
                      INTO Q_PLANT
                      FROM MFWORKORDERDETAIL
                     WHERE WORKORDERNO = Q_WORK_ORDER;
                END IF;

                OPEN RES_TABLE FOR SELECT *
                                     FROM SFCCODELIKE
                                    WHERE SKUNO = Q_SKUNO AND PLANT = Q_PLANT;
            ELSIF Q_ACTION = 'SEARCH_EVENTPOINT'
            THEN
                Q_SKUNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SKUNO');

                OPEN RES_TABLE FOR
                      SELECT A.EVENTPOINT
                        FROM SFCROUTEDEFB A, SFCCODELIKE B
                       WHERE A.ROUTEID = B.SFCROUTE AND B.SKUNO = Q_SKUNO
                    ORDER BY A.EVENTSEQNO;
            ELSIF Q_ACTION = 'SEARCH_PRODUCTION_LINE'
            THEN
                OPEN RES_TABLE FOR   SELECT PRODUCTIONLINE
                                       FROM MFWORKCENTER
                                   ORDER BY PRODUCTIONLINE;
            ELSIF Q_ACTION = 'SEARCH_KEYPART'
            THEN
                Q_WORK_ORDER := JSON_EXT.GET_STRING (Q_IN_DATA, 'WORK_ORDER');

                OPEN RES_TABLE FOR
                    SELECT PARTNO,
                           ORIGINALQTY,
                           KEYPART,
                           ROWIDTOCHAR (ROWID)     AS CATEGORYNAME,
                           PRODCATEGORYNAME
                      FROM MFWORKDETAIL
                     WHERE WORKORDERNO = Q_WORK_ORDER;
            ELSIF Q_ACTION = 'SEARCH_CATEGORY'
            THEN
                Q_ROUTE_ID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROUTE_ID');

                OPEN RES_TABLE FOR SELECT PRODCATEGORY
                                     FROM SFCROUTECATEGORY
                                    WHERE ROUTEID = Q_ROUTE_ID;
            ELSIF Q_ACTION = 'SEARCH_MFWORKORDER'
            THEN
                Q_WORK_ORDER := JSON_EXT.GET_STRING (Q_IN_DATA, 'WORK_ORDER');

                OPEN RES_TABLE FOR SELECT WORKORDERNO,
                                          FACTORYID,
                                          WORKORDERTYPE,
                                          SKUNO,
                                          SKUVERSION,
                                          WORKORDERQTY,
                                          LASTEDITBY,
                                          LASTEDITDT
                                     FROM MFWORKORDER
                                    WHERE WORKORDERNO = Q_WORK_ORDER;
            ELSIF Q_ACTION = 'SEARCH_MFWORKLAYOUT'
            THEN
                Q_WORK_ORDER := JSON_EXT.GET_STRING (Q_IN_DATA, 'WORK_ORDER');

                OPEN RES_TABLE FOR SELECT WORKORDERNO,
                                          FACTORYID,
                                          PRODUCTIONLINE,
                                          SHIFT,
                                          TARGETQTY,
                                          RELEASEBY,
                                          RELEASEDATE
                                     FROM MFWORKLAYOUT
                                    WHERE WORKORDERNO = Q_WORK_ORDER;
            ELSIF Q_ACTION = 'SEARCH_MFWORKDETAIL'
            THEN
                Q_WORK_ORDER := JSON_EXT.GET_STRING (Q_IN_DATA, 'WORK_ORDER');

                OPEN RES_TABLE FOR
                    SELECT WORKORDERNO,
                           PARENTPARTNO,
                           PARTNO,
                           VERSION,
                           REPLACETOPARTNO,
                           CATEGORYNAME,
                           PRODCATEGORYNAME
                      FROM MFWORKDETAIL
                     WHERE KEYPART = 1 AND WORKORDERNO = Q_WORK_ORDER;
            END IF;

            RES := 'OK WO MANAGE SEARCH';
        WHEN 'CONVERT_WO'
        THEN
            Q_STEP := JSON_EXT.GET_STRING (Q_IN_DATA, 'STEP');
            Q_WORK_ORDER := JSON_EXT.GET_STRING (Q_IN_DATA, 'WORK_ORDER');
            Q_WO_TYPE := JSON_EXT.GET_STRING (Q_IN_DATA, 'WO_TYPE');
            Q_FACTORY_ID := JSON_EXT.GET_STRING (Q_IN_DATA, 'FACTORY_ID');
            Q_VERSION := JSON_EXT.GET_STRING (Q_IN_DATA, 'VERSION');
            Q_SOFTWARE := JSON_EXT.GET_STRING (Q_IN_DATA, 'START_STATION');
            Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
            Q_WOKR_ROUTE_TYPE :=
                JSON_EXT.GET_STRING (Q_IN_DATA, 'WORK_ROUTE_TYPE');
            Q_ROUTE_ID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROUTE_ID');
            Q_WO_QTY := JSON_EXT.GET_STRING (Q_IN_DATA, 'WO_QTY');
            Q_DESCRIPTION := JSON_EXT.GET_STRING (Q_IN_DATA, 'DESCRIPTION');
            Q_SKUNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SKUNO');
            Q_SKUNAME := JSON_EXT.GET_STRING (Q_IN_DATA, 'SKUNAME');
            Q_PRODUCTION_LINE :=
                JSON_EXT.GET_STRING (Q_IN_DATA, 'PRODUCTION_LINE');
            Q_SHIFT := JSON_EXT.GET_STRING (Q_IN_DATA, 'SHIFT');
            Q_TARGET_QTY := JSON_EXT.GET_STRING (Q_IN_DATA, 'TARGET_QTY');
            Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');

            AP.WH_CONVERT_WO_SP (Q_MESSAGE,
                                 Q_STEP,
                                 Q_WORK_ORDER,
                                 Q_FACTORY_ID,
                                 '',
                                 '',
                                 Q_WO_TYPE,
                                 Q_SKUNO,
                                 Q_VERSION,
                                 Q_SKUNAME,
                                 Q_SKUNO,
                                 Q_SOFTWARE,
                                 Q_ROUTE_ID,
                                 Q_WO_QTY,
                                 Q_EMP_NO,
                                 Q_PRODUCTION_LINE,
                                 Q_SHIFT,
                                 Q_TARGET_QTY);

            IF SUBSTR (Q_MESSAGE, 1, 2) <> 'OK'
            THEN
                RES := Q_MESSAGE;
            ELSE
                IF Q_STEP = 'TC0010'
                THEN
                    Q_ACTION_DESC := 'CONVERT WO: ' || Q_WORK_ORDER;

                    INSERT INTO SFISM4.R_MES_LOG (EMP_NO,
                                                  PRG_NAME,
                                                  IP_CLIENT,
                                                  ACTION_TYPE,
                                                  ACTION_DESC,
                                                  TIME)
                         VALUES (Q_EMP_NO,
                                 'CLOUD_MES_WEB',
                                 Q_IP_CLIENT,
                                 'WO_MANAGE_CONVERT_WO',
                                 Q_ACTION_DESC,
                                 SYSDATE);
                END IF;

                RES := 'OK CONVERT_WO';
            END IF;
        WHEN 'UPDATE_WORKDETAIL'
        THEN
            SELECT COUNT (*)
              INTO Q_COUNT
              FROM SFCRUNTIME.MFWORKLAYOUT
             WHERE WORKORDERNO = Q_WORK_ORDER;

            IF Q_COUNT > 0
            THEN
                UPDATE MFWORKDETAIL
                   SET KEYPART = 0
                 WHERE WORKORDERNO = Q_WORK_ORDER;
            END IF;

            RES := 'OK UPDATE_WORKDETAIL';
        WHEN 'RELEASE_WO'
        THEN
            Q_ROWID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROWID');
            Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
            Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');
            Q_LANG := JSON_EXT.GET_STRING (Q_IN_DATA, 'LANGUAGE');

            SELECT COUNT (*)
              INTO Q_COUNT
              FROM MFWORKORDER
             WHERE WORKORDERNO = (SELECT SFB01
                                    FROM SFCCONFIG.SFB_FILE
                                   WHERE ROWID = Q_ROWID);

            IF Q_COUNT = 0
            THEN
                RES := AP.FNC_GET_MESSAGE_BY_EC (Q_LANG, 'BTSSFC00105');
                RAISE Q_EXIT;
            ELSE
                SELECT A.WORKORDERNO
                  INTO Q_WORK_ORDER
                  FROM MFWORKORDER A
                 WHERE A.WORKORDERNO = (SELECT SFB01
                                          FROM SFCCONFIG.SFB_FILE
                                         WHERE ROWID = Q_ROWID);

                UPDATE MFWORKORDER
                   SET RELEASED = 1,
                       RELEASEDDATE = SYSDATE,
                       LASTEDITBY = Q_EMP_NO,
                       LASTEDITDT = SYSDATE
                 WHERE WORKORDERNO = Q_WORK_ORDER;

                UPDATE MFWORKLAYOUT
                   SET RELEASED = 1,
                       RELEASEDATE = SYSDATE,
                       LASTEDITBY = Q_EMP_NO,
                       LASTEDITDT = SYSDATE
                 WHERE WORKORDERNO = Q_WORK_ORDER;

                Q_ACTION_DESC := 'RELEASE WO: ' || Q_WORK_ORDER;

                INSERT INTO SFISM4.R_MES_LOG (EMP_NO,
                                              PRG_NAME,
                                              IP_CLIENT,
                                              ACTION_TYPE,
                                              ACTION_DESC,
                                              TIME)
                     VALUES (Q_EMP_NO,
                             'CLOUD_MES_WEB',
                             Q_IP_CLIENT,
                             'WO_MANAGE_RELEASE_WO',
                             Q_ACTION_DESC,
                             SYSDATE);

                RES := 'OK UPDATE WORKORDER SUCCESSFUL!';
            END IF;
        WHEN 'CHECK_STATUS'
        THEN
            Q_WORK_ORDER := JSON_EXT.GET_STRING (Q_IN_DATA, 'WORK_ORDER');

            SELECT COUNT (WORKORDERNO)
              INTO Q_COUNT
              FROM MFWORKORDER
             WHERE RELEASED = 1 AND WORKORDERNO = Q_WORK_ORDER;

            IF Q_COUNT = 1
            THEN
                RES := 'RELEASED';
            ELSE
                SELECT COUNT (WORKORDERNO)
                  INTO Q_COUNT
                  FROM MFWORKORDER
                 WHERE WORKORDERNO = Q_WORK_ORDER;

                IF Q_COUNT = 1
                THEN
                    RES := 'CONVERTED';
                ELSE
                    RES := 'NOT CONVERTED YET';
                END IF;
            END IF;
        WHEN 'START_WO'
        THEN
            Q_ROWID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROWID');
            Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
            Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');
            Q_LANG := JSON_EXT.GET_STRING (Q_IN_DATA, 'LANGUAGE');

            --20/5/2024: Hieu add check status wo before get variable
            SELECT COUNT (*)
              INTO Q_COUNT
              FROM SFCCONFIG.SFB_FILE
             WHERE ROWID = Q_ROWID;

            IF Q_COUNT <= 0
            THEN
                RES := AP.FNC_GET_MESSAGE_BY_EC (Q_LANG, 'BTSSFC00105');
                RAISE Q_EXIT;
            END IF;

            --GET WO BY ROWID OF SFB_FILE TABLE
            SELECT A.WORKORDERNO, A.RELEASED
              INTO Q_WORK_ORDER, Q_RELEASED
              FROM MFWORKORDER A
             WHERE A.WORKORDERNO = (SELECT SFB01
                                      FROM SFCCONFIG.SFB_FILE
                                     WHERE ROWID = Q_ROWID);

            IF Q_RELEASED = 0
            THEN
                RES := 'PLEASE RELEASE WO BEFORE START';
            ELSE
                AP.WH_TRANS_WO_SP (RES, Q_WORK_ORDER, Q_EMP_NO);

                IF SUBSTR (RES, 1, 2) = 'OK'
                THEN
                    Q_ACTION_DESC := 'START WO: ' || Q_WORK_ORDER;

                    INSERT INTO SFISM4.R_MES_LOG (EMP_NO,
                                                  PRG_NAME,
                                                  IP_CLIENT,
                                                  ACTION_TYPE,
                                                  ACTION_DESC,
                                                  TIME)
                         VALUES (Q_EMP_NO,
                                 'CLOUD_MES_WEB',
                                 Q_IP_CLIENT,
                                 'WO_MANAGE_START_WO',
                                 Q_ACTION_DESC,
                                 SYSDATE);
                END IF;
            END IF;
        ELSE
            RES := 'NO EVENT, PLEASE CALL IT CHECK!';
            RAISE Q_EXIT;
    END CASE;

    COMMIT;
EXCEPTION
    WHEN Q_EXIT
    THEN
        ROLLBACK;
    WHEN OTHERS
    THEN
        RES :=
               'EXCEPTION AP.PC_CONFIG_WO:'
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
                     'PC_CONFIG_WO',
                     'DATA_JSON',
                     'JSON',
                     'PC CONFIG',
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
