CREATE OR REPLACE PROCEDURE AP.ENCODING_RULES (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     VARCHAR2,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    Q_IN_DATA       JSON;
    Q_ACTION        VARCHAR (20);
    Q_ROUTE_ID      SFCCONFIG.SFCPARTCODE.ROUTEID%TYPE;
    Q_CATEGORY      SFCCONFIG.SFCPARTCODE.CATEGORY%TYPE;
    Q_KEY_STRING    SFCCONFIG.SFCPARTCODE.KEYSTRING%TYPE;
    Q_LENGTH        SFCCONFIG.SFCPARTCODE.LENGTH%TYPE;
    Q_VENDOR_CODE   SFCCONFIG.SFCPARTCODE.VENDORCODE%TYPE;
    Q_DESCRIPTION   SFCCONFIG.SFCPARTCODE.DESCRIPTION%TYPE;
    Q_VALID         SFCCONFIG.SFCPARTCODE.VALID%TYPE;
    Q_CANCEL        SFCCONFIG.SFCPARTCODE.CANCEL%TYPE;
    Q_EMP_NO        VARCHAR (20);
    Q_ROWID         VARCHAR (50);
    Q_IP_CLIENT     VARCHAR2 (50);
    Q_ACTION_DESC   SFISM4.R_MES_LOG.ACTION_DESC%TYPE;
    Q_FROM_EXCEL    VARCHAR2 (3);
    Q_COUNT         NUMBER;
    Q_LANGUAGE      VARCHAR2 (50);
    Q_EXIT          EXCEPTION;
BEGIN
    ------------- CREATE BY NCT -----------------
    RES := 'NG';
    Q_IN_DATA := JSON (IN_DATA);

    OPEN RES_TABLE FOR SELECT 'ENCODING_RULES NO TABLE RETURN' MESSAGE FROM DUAL;

    CASE IN_EVENT
        WHEN 'SEARCH_ENCODING_RULES'
        THEN
            Q_ACTION := JSON_EXT.GET_STRING (Q_IN_DATA, 'ACTION');

            IF Q_ACTION = 'SEARCH_RULE'
            THEN
                Q_ROUTE_ID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROUTE_ID');

                OPEN RES_TABLE FOR
                    SELECT ROWIDTOCHAR (ROWID)     AS "RADIO",
                           A.*,
                           ROWIDTOCHAR (ROWID)     ACTION
                      FROM SFCCONFIG.SFCPARTCODE A
                     WHERE ROUTEID = Q_ROUTE_ID;
            ELSIF Q_ACTION = 'ROWID'
            THEN
                Q_ROWID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROWID');

                OPEN RES_TABLE FOR SELECT A.*
                                     FROM SFCCONFIG.SFCPARTCODE A
                                    WHERE ROWID = Q_ROWID;
            ELSIF Q_ACTION = 'ALL'
            THEN
                OPEN RES_TABLE FOR
                    SELECT *
                      FROM (  SELECT ROWIDTOCHAR (ROWID)     AS "RADIO",
                                     A.*,
                                     ROWIDTOCHAR (ROWID)     ACTION
                                FROM SFCCONFIG.SFCPARTCODE A
                            ORDER BY LASTEDITDT DESC)
                     WHERE ROWNUM < 201;
            ELSE
                RES :=
                    'NO ACTION IN SEARCH_ENCODING_RULES, PLEASE CALL IT CHECK!';
                RAISE Q_EXIT;
            END IF;

            RES := 'OK SEARCH_ENCODING_RULES';
        WHEN 'ENCODING_RULES_INSERT'
        THEN
            Q_CATEGORY := JSON_EXT.GET_STRING (Q_IN_DATA, 'CATEGORY');
            Q_KEY_STRING := JSON_EXT.GET_STRING (Q_IN_DATA, 'KEY_STRING');
            Q_ROUTE_ID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROUTE_ID');
            Q_LENGTH := JSON_EXT.GET_STRING (Q_IN_DATA, 'LENGTH');
            Q_VENDOR_CODE := JSON_EXT.GET_STRING (Q_IN_DATA, 'VENDOR_CODE');
            Q_DESCRIPTION := JSON_EXT.GET_STRING (Q_IN_DATA, 'DESCRIPTION');
            Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
            Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');
            Q_FROM_EXCEL := JSON_EXT.GET_STRING (Q_IN_DATA, 'FROM_EXCEL');
            Q_LANGUAGE := JSON_EXT.GET_STRING (Q_IN_DATA, 'LANGUAGE');

            SELECT COUNT (*)
              INTO Q_COUNT
              FROM SFCCONFIG.SFCPARTCODE
             WHERE     ROUTEID = Q_ROUTE_ID
                   AND CATEGORY = Q_CATEGORY
                   AND KEYSTRING = Q_KEY_STRING;

            IF Q_COUNT > 0
            THEN
                RES := AP.FNC_GET_MESSAGE_BY_EC(Q_LANGUAGE,'BTSSFC00084');
                --RES := 'THE DATA YOU WANT TO ADD ALREADY EXISTS';
                RAISE Q_EXIT;
            ELSE
                Q_ACTION_DESC :=
                       Q_CATEGORY
                    || ';'
                    || Q_KEY_STRING
                    || ';'
                    || Q_ROUTE_ID
                    || ';'
                    || Q_LENGTH
                    || ';'
                    || Q_VENDOR_CODE
                    || ';'
                    || Q_DESCRIPTION
                    || ';'
                    || 1
                    || ';'
                    || 0
                    || ';'
                    || Q_EMP_NO
                    || ';'
                    || SYSDATE
                    || ';'
                    || Q_EMP_NO
                    || ';'
                    || SYSDATE;

                INSERT INTO SFCCONFIG.SFCPARTCODE (CATEGORY,
                                                   KEYSTRING,
                                                   ROUTEID,
                                                   LENGTH,
                                                   VENDORCODE,
                                                   DESCRIPTION,
                                                   VALID,
                                                   CANCEL,
                                                   CREATEBY,
                                                   CREATEDATE,
                                                   LASTEDITBY,
                                                   LASTEDITDT)
                     VALUES (Q_CATEGORY,
                             Q_KEY_STRING,
                             Q_ROUTE_ID,
                             Q_LENGTH,
                             Q_VENDOR_CODE,
                             Q_DESCRIPTION,
                             1,
                             0,
                             Q_EMP_NO,
                             SYSDATE,
                             Q_EMP_NO,
                             SYSDATE);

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
                                 'ENCODING_RULES_INSERT',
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
                                 'ENCODING_RULES_INSERT_FROM_EXCEL',
                                 Q_ACTION_DESC,
                                 SYSDATE);
                END IF;

                RES := 'OK ENCODING_RULES_INSERT';
            END IF;
        WHEN 'ENCODING_RULES_UPDATE'
        THEN
            Q_CATEGORY := JSON_EXT.GET_STRING (Q_IN_DATA, 'CATEGORY');
            Q_KEY_STRING := JSON_EXT.GET_STRING (Q_IN_DATA, 'KEY_STRING');
            Q_ROUTE_ID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROUTE_ID');
            Q_LENGTH := JSON_EXT.GET_STRING (Q_IN_DATA, 'LENGTH');
            Q_VENDOR_CODE := JSON_EXT.GET_STRING (Q_IN_DATA, 'VENDOR_CODE');
            Q_DESCRIPTION := JSON_EXT.GET_STRING (Q_IN_DATA, 'DESCRIPTION');
            Q_VALID := JSON_EXT.GET_STRING (Q_IN_DATA, 'VALID');
            Q_CANCEL := JSON_EXT.GET_STRING (Q_IN_DATA, 'CANCEL');
            Q_ROWID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROWID');
            Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
            Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');


            SELECT    CATEGORY
                   || ';'
                   || KEYSTRING
                   || ';'
                   || ROUTEID
                   || ';'
                   || LENGTH
                   || ';'
                   || VENDORCODE
                   || ';'
                   || DESCRIPTION
                   || ';'
                   || VALID
                   || ';'
                   || CANCEL
                   || ';'
                   || LASTEDITBY
                   || ';'
                   || LASTEDITDT
              INTO Q_ACTION_DESC
              FROM SFCCONFIG.SFCPARTCODE
             WHERE ROWID = Q_ROWID;

            UPDATE SFCCONFIG.SFCPARTCODE
               SET CATEGORY = Q_CATEGORY,
                   KEYSTRING = Q_KEY_STRING,
                   ROUTEID = Q_ROUTE_ID,
                   LENGTH = Q_LENGTH,
                   VENDORCODE = Q_VENDOR_CODE,
                   DESCRIPTION = Q_DESCRIPTION,
                   VALID = Q_VALID,
                   CANCEL = Q_CANCEL,
                   LASTEDITBY = Q_EMP_NO,
                   LASTEDITDT = SYSDATE
             WHERE ROWID = Q_ROWID;

            Q_ACTION_DESC :=
                   Q_ACTION_DESC
                || '-->'
                || Q_CATEGORY
                || ';'
                || Q_KEY_STRING
                || ';'
                || Q_ROUTE_ID
                || ';'
                || Q_LENGTH
                || ';'
                || Q_VENDOR_CODE
                || ';'
                || Q_DESCRIPTION
                || ';'
                || Q_VALID
                || ';'
                || Q_CANCEL
                || ';'
                || Q_EMP_NO
                || ';'
                || SYSDATE;

            INSERT INTO SFISM4.R_MES_LOG (EMP_NO,
                                          PRG_NAME,
                                          IP_CLIENT,
                                          ACTION_TYPE,
                                          ACTION_DESC,
                                          TIME)
                 VALUES (Q_EMP_NO,
                         'CLOUD_MES_WEB',
                         Q_IP_CLIENT,
                         'ENCODING_RULES_UPDATE',
                         Q_ACTION_DESC,
                         SYSDATE);

            RES := 'OK UPDATE_ENCODING_RULES';
        WHEN 'ENCODING_RULES_DELETE'
        THEN
            Q_ROWID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROWID');
            Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
            Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');

            SELECT    CATEGORY
                   || ';'
                   || KEYSTRING
                   || ';'
                   || ROUTEID
                   || ';'
                   || LENGTH
                   || ';'
                   || VENDORCODE
                   || ';'
                   || DESCRIPTION
                   || ';'
                   || VALID
                   || ';'
                   || CANCEL
                   || ';'
                   || LASTEDITBY
                   || ';'
                   || LASTEDITDT
              INTO Q_ACTION_DESC
              FROM SFCCONFIG.SFCPARTCODE
             WHERE ROWID = Q_ROWID;

            DELETE SFCCONFIG.SFCPARTCODE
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
                         'ENCODING_RULES_DELETE',
                         Q_ACTION_DESC,
                         SYSDATE);

            RES := 'OK DELETE_ENCODING_RULES';
        WHEN 'CHECK_DUP'
        THEN
            Q_CATEGORY := JSON_EXT.GET_STRING (Q_IN_DATA, 'CATEGORY');
            Q_KEY_STRING := JSON_EXT.GET_STRING (Q_IN_DATA, 'KEY_STRING');
            Q_ROUTE_ID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROUTE_ID');
            Q_LANGUAGE := JSON_EXT.GET_STRING (Q_IN_DATA, 'LANGUAGE');

            SELECT COUNT (*)
              INTO Q_COUNT
              FROM SFCCONFIG.SFCPARTCODE
             WHERE     ROUTEID = Q_ROUTE_ID
                   AND CATEGORY = Q_CATEGORY
                   AND KEYSTRING = Q_KEY_STRING;

            IF Q_COUNT > 0
            THEN
                RES := AP.FNC_GET_MESSAGE_BY_EC(Q_LANGUAGE,'BTSSFC00084');
                RAISE Q_EXIT;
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
        RES :=
               'EXCEPTION AP.ENCODING_RULES:'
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
                     'ENCODING_RULES',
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
/