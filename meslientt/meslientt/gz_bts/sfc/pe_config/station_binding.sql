CREATE OR REPLACE PROCEDURE AP.STATION_BINDING (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     VARCHAR2,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    Q_IN_DATA         JSON;
    Q_ACTION          VARCHAR (20);
    Q_ROUTE_ID        SFCCONFIG.SFCROUTECATEGORY.ROUTEID%TYPE;
    Q_EVENT_POINT     SFCCONFIG.SFCROUTECATEGORY.EVENTPOINT%TYPE;
    Q_EVENT_SEQNO     SFCCONFIG.SFCROUTECATEGORY.EVENTSEQNO%TYPE;
    Q_PROD_CATEGORY   SFCCONFIG.SFCROUTECATEGORY.PRODCATEGORY%TYPE;
    Q_SEQNO           SFCCONFIG.SFCROUTECATEGORY.SEQNO%TYPE;
    Q_SCAN_LENGTH     SFCCONFIG.SFCROUTECATEGORY.SCANLENGTH%TYPE;
    Q_EMP_NO          VARCHAR (20);
    Q_ROWID           VARCHAR (50);
    Q_IP_CLIENT       VARCHAR2 (50);
    Q_ACTION_DESC     SFISM4.R_MES_LOG.ACTION_DESC%TYPE;
    Q_FROM_EXCEL      VARCHAR2 (3);
    Q_COUNT           NUMBER;
    Q_LANGUAGE        VARCHAR2 (50);
    Q_EXIT            EXCEPTION;    
BEGIN
    ------------- CREATE BY NCT -----------------
    RES := 'NG';
    Q_IN_DATA := JSON (IN_DATA);

    OPEN RES_TABLE FOR SELECT 'STATION_BINDING NO TABLE RETURN' MESSAGE FROM DUAL;

    CASE IN_EVENT
        WHEN 'SEARCH_STATION_BINDING'
        THEN
            Q_ACTION := JSON_EXT.GET_STRING (Q_IN_DATA, 'ACTION');

            IF Q_ACTION = 'SEARCH_BINDING'
            THEN
                Q_ROUTE_ID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROUTE_ID');

                OPEN RES_TABLE FOR
                    SELECT ROWIDTOCHAR (ROWID)     RADIO,
                           A.*,
                           ROWIDTOCHAR (ROWID)     ACTION
                      FROM SFCCONFIG.SFCROUTECATEGORY A
                     WHERE ROUTEID = Q_ROUTE_ID;
            ELSIF Q_ACTION = 'ROWID'
            THEN
                Q_ROWID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROWID');

                OPEN RES_TABLE FOR SELECT A.*
                                     FROM SFCCONFIG.SFCROUTECATEGORY A
                                    WHERE ROWID = Q_ROWID;
            ELSIF Q_ACTION = 'ALL'
            THEN
                OPEN RES_TABLE FOR
                    SELECT ROWIDTOCHAR (ROWID)     RADIO,
                                     A.*,
                                     ROWIDTOCHAR (ROWID)     ACTION
                                FROM SFCCONFIG.SFCROUTECATEGORY A
                                ORDER BY A.ROUTEID, A.PRODCATEGORY;
                   
            ELSE
                RES :=
                    'NO ACTION IN SEARCH_STATION_BINDING, PLEASE CALL IT CHECK!';
                RAISE Q_EXIT;
            END IF;

            RES := 'OK SEARCH_STATION_BINDING';
        WHEN 'STATION_BINDING_INSERT'
        THEN
            Q_EVENT_POINT := JSON_EXT.GET_STRING (Q_IN_DATA, 'EVENT_POINT');
            Q_EVENT_SEQNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EVENT_SEQNO');
            Q_ROUTE_ID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROUTE_ID');
            Q_PROD_CATEGORY :=
                JSON_EXT.GET_STRING (Q_IN_DATA, 'PROD_CATEGORY');
            Q_SEQNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SEQNO');
            Q_SCAN_LENGTH := JSON_EXT.GET_STRING (Q_IN_DATA, 'SCAN_LENGTH');
            Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
            Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');
            Q_FROM_EXCEL := JSON_EXT.GET_STRING (Q_IN_DATA, 'FROM_EXCEL');
            Q_LANGUAGE := JSON_EXT.GET_STRING (Q_IN_DATA, 'LANGUAGE');

            SELECT COUNT (*)
              INTO Q_COUNT
              FROM SFCCONFIG.SFCROUTECATEGORY
             WHERE     ROUTEID = Q_ROUTE_ID
                   AND EVENTPOINT = Q_EVENT_POINT
                   AND PRODCATEGORY = Q_PROD_CATEGORY;

            IF Q_COUNT > 0
            THEN
                RES := AP.FNC_GET_MESSAGE_BY_EC (Q_LANGUAGE, 'BTSSFC00084');
                RAISE Q_EXIT;
            ELSE
                INSERT INTO SFCCONFIG.SFCROUTECATEGORY (ROUTEID,
                                                        EVENTPOINT,
                                                        EVENTSEQNO,
                                                        PRODCATEGORY,
                                                        SEQNO,
                                                        DISABLED,
                                                        SCANLENGTH,
                                                        SCANTYPE,
                                                        SCALEFACTOR,
                                                        OPTIONCATEGORY,
                                                        UNITOFSCAN)
                     VALUES (Q_ROUTE_ID,
                             Q_EVENT_POINT,
                             Q_EVENT_SEQNO,
                             Q_PROD_CATEGORY,
                             Q_SEQNO,
                             0,
                             Q_SCAN_LENGTH,
                             'PCBASNO',
                             1,
                             0,
                             1);

                Q_ACTION_DESC :=
                       Q_ROUTE_ID
                    || ';'
                    || Q_EVENT_POINT
                    || ';'
                    || Q_EVENT_SEQNO
                    || ';'
                    || Q_PROD_CATEGORY
                    || ';'
                    || Q_SEQNO
                    || ';'
                    || 0
                    || ';'
                    || Q_SCAN_LENGTH
                    || ';PCBASNO;'
                    || 1
                    || ';'
                    || 0
                    || ';'
                    || 1;

                IF Q_FROM_EXCEL = 'NO'
                THEN
                    INSERT INTO SFISM4.R_MES_LOG (EMP_NO,
                                                  PRG_NAME,
                                                  IP_CLIENT,
                                                  ACTION_TYPE,
                                                  ACTION_DESC,
                                                  TIME)
                         VALUES (Q_EMP_NO,
                                 'CLOUD_MES_WEB',
                                 Q_IP_CLIENT,
                                 'STATION_BINDING_INSERT',
                                 Q_ACTION_DESC,
                                 SYSDATE);
                ELSE
                    INSERT INTO SFISM4.R_MES_LOG (EMP_NO,
                                                  PRG_NAME,
                                                  IP_CLIENT,
                                                  ACTION_TYPE,
                                                  ACTION_DESC,
                                                  TIME)
                         VALUES (Q_EMP_NO,
                                 'CLOUD_MES_WEB',
                                 Q_IP_CLIENT,
                                 'STATION_BINDING_INSERT_FROM_EXCEL',
                                 Q_ACTION_DESC,
                                 SYSDATE);
                END IF;

                RES := 'OK INSERT_STATION_BINDING';
            END IF;
        WHEN 'STATION_BINDING_UPDATE'
        THEN
            Q_EVENT_POINT := JSON_EXT.GET_STRING (Q_IN_DATA, 'EVENT_POINT');
            Q_EVENT_SEQNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EVENT_SEQNO');
            Q_ROUTE_ID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROUTE_ID');
            Q_PROD_CATEGORY :=
                JSON_EXT.GET_STRING (Q_IN_DATA, 'PROD_CATEGORY');
            Q_SEQNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SEQNO');
            Q_SCAN_LENGTH := JSON_EXT.GET_STRING (Q_IN_DATA, 'SCAN_LENGTH');
            Q_ROWID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROWID');
            Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
            Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');

            SELECT    ROUTEID
                   || ';'
                   || EVENTPOINT
                   || ';'
                   || EVENTSEQNO
                   || ';'
                   || PRODCATEGORY
                   || ';'
                   || SEQNO
                   || ';'
                   || SCANLENGTH
              INTO Q_ACTION_DESC
              FROM SFCCONFIG.SFCROUTECATEGORY
             WHERE ROWID = Q_ROWID;

            UPDATE SFCCONFIG.SFCROUTECATEGORY
               SET ROUTEID = Q_ROUTE_ID,
                   EVENTPOINT = Q_EVENT_POINT,
                   EVENTSEQNO = Q_EVENT_SEQNO,
                   PRODCATEGORY = Q_PROD_CATEGORY,
                   SEQNO = Q_SEQNO,
                   SCANLENGTH = Q_SCAN_LENGTH
             WHERE ROWID = Q_ROWID;

            Q_ACTION_DESC :=
                   Q_ACTION_DESC
                || '-->'
                || Q_ROUTE_ID
                || ';'
                || Q_EVENT_POINT
                || ';'
                || Q_EVENT_SEQNO
                || ';'
                || Q_PROD_CATEGORY
                || ';'
                || Q_SEQNO
                || ';'
                || Q_SCAN_LENGTH;

            INSERT INTO SFISM4.R_MES_LOG (EMP_NO,
                                          PRG_NAME,
                                          IP_CLIENT,
                                          ACTION_TYPE,
                                          ACTION_DESC,
                                          TIME)
                 VALUES (Q_EMP_NO,
                         'CLOUD_MES_WEB',
                         Q_IP_CLIENT,
                         'STATION_BINDING_UPDATE',
                         Q_ACTION_DESC,
                         SYSDATE);

            RES := 'OK STATION_BINDING_UPDATE';
        WHEN 'STATION_BINDING_DELETE'
        THEN
            Q_ROWID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROWID');
            Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
            Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');

            SELECT    ROUTEID
                   || ';'
                   || EVENTPOINT
                   || ';'
                   || EVENTSEQNO
                   || ';'
                   || PRODCATEGORY
                   || ';'
                   || SEQNO
                   || ';'
                   || DISABLED
                   || ';'
                   || SCANLENGTH
                   || ';'
                   || SCANTYPE
                   || ';'
                   || SCALEFACTOR
                   || ';'
                   || OPTIONCATEGORY
                   || ';'
                   || UNITOFSCAN
              INTO Q_ACTION_DESC
              FROM SFCCONFIG.SFCROUTECATEGORY
             WHERE ROWID = Q_ROWID;

            DELETE SFCCONFIG.SFCROUTECATEGORY
             WHERE ROWID = Q_ROWID;

            INSERT INTO SFISM4.R_MES_LOG (EMP_NO,
                                          PRG_NAME,
                                          IP_CLIENT,
                                          ACTION_TYPE,
                                          ACTION_DESC,
                                          TIME)
                 VALUES (Q_EMP_NO,
                         'CLOUD_MES_WEB',
                         Q_IP_CLIENT,
                         'STATION_BINDING_DELETE',
                         Q_ACTION_DESC,
                         SYSDATE);

            RES := 'OK STATION_BINDING_DELETE';
        WHEN 'CHECK_DUP'
        THEN
            Q_EVENT_POINT := JSON_EXT.GET_STRING (Q_IN_DATA, 'EVENT_POINT');
            Q_ROUTE_ID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROUTE_ID');
            Q_PROD_CATEGORY :=
                JSON_EXT.GET_STRING (Q_IN_DATA, 'PROD_CATEGORY');
            Q_LANGUAGE := JSON_EXT.GET_STRING (Q_IN_DATA, 'LANGUAGE');

            SELECT COUNT (*)
              INTO Q_COUNT
              FROM SFCCONFIG.SFCROUTECATEGORY
             WHERE     ROUTEID = Q_ROUTE_ID
                   AND EVENTPOINT = Q_EVENT_POINT
                   AND PRODCATEGORY = Q_PROD_CATEGORY;

            IF Q_COUNT > 0
            THEN
                RES := AP.FNC_GET_MESSAGE_BY_EC (Q_LANGUAGE, 'BTSSFC00084');
            ELSE
                RES := 'OK NO DATA DUPLICATE';
            END IF;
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
        RES := 'EXCEPTION: ' || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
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
                     'STATION_BINDING',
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