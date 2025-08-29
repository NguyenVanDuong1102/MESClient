/* Formatted on 9/20/2024 9:15:07 AM (QP5 v5.391) */
CREATE OR REPLACE PROCEDURE AP.LABEL_MANAGE (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     CLOB,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------CREATE BY NGUYEN VAN DUONG 2024/01/11--------------------------
    Q_IN_DATA                   JSON;
    Q_ACTION                    VARCHAR2 (20 BYTE);
    Q_SFIS                      NUMBER (10);
    Q_PD                        NUMBER (10);
    Q_IPQC                      NUMBER (10);
    Q_PQE                       NUMBER (10);
    Q_CHECKPRINT                NUMBER (10);
    Q_TYPE_CHECK                NUMBER (10);
    Q_LABEL_NAME                VARCHAR2 (100 BYTE);
    Q_TYPE_MAIL                 VARCHAR2 (20 BYTE);
    Q_MAIL_CONTENT              VARCHAR2 (1000 BYTE);
    Q_MD5                       VARCHAR2 (20 BYTE);
    Q_LABEL_STATUS              VARCHAR2 (20 BYTE);
    Q_LINK_LABELTRACKING        VARCHAR2 (1000 BYTE);
    Q_MAILLIST                  VARCHAR2 (1000 BYTE);
    Q_LABEL_INDEX               VARCHAR2 (10 BYTE);
    Q_VARNAME                   VARCHAR2 (25 BYTE);
    Q_VARVALUE                  VARCHAR2 (2500 BYTE);
    Q_FOMULANAME                VARCHAR2 (25 BYTE);
    Q_FOMULAEXPS                VARCHAR2 (1000 BYTE);
    Q_FOMULAVALUE               VARCHAR2 (2500 BYTE);
    Q_BARCODE_NAME              VARCHAR2 (25 BYTE);
    Q_BARCODE_LEFT              VARCHAR2 (38 BYTE);
    Q_BARCODE_TOP               VARCHAR2 (38 BYTE);
    Q_BARCODE_VAR               VARCHAR2 (50 BYTE);
    Q_BARCODE_BAR               VARCHAR2 (50 BYTE);
    Q_BARCODE_DATA              VARCHAR2 (2500 BYTE);
    Q_BARCODE_DATA1             VARCHAR2 (50 BYTE);
    Q_BARCODE_PRINTTABLE        VARCHAR2 (200 BYTE);
    Q_TEXT_NAME                 VARCHAR2 (25 BYTE);
    Q_TEXT_TOP                  VARCHAR2 (38 BYTE);
    Q_TEXT_LEFT                 VARCHAR2 (38 BYTE);
    Q_TEXT_VAR                  VARCHAR2 (60 BYTE);
    Q_TEXT_DATA                 VARCHAR2 (2500 BYTE);
    Q_TEXT_DATA1                VARCHAR2 (50 BYTE);
    Q_LANGUAGE                  VARCHAR2 (20 BYTE); 
    Q_LIST_VARNAME              CLOB;
    Q_LIST_VARVALUE             CLOB;
    Q_LIST_FOMULANAME           CLOB;
    Q_LIST_FOMULAEXPS           CLOB;
    Q_LIST_FOMULAVALUE          CLOB;
    Q_LIST_BARCODE_NAME         CLOB;
    Q_LIST_BARCODE_LEFT         CLOB;
    Q_LIST_BARCODE_TOP          CLOB;
    Q_LIST_BARCODE_VAR          CLOB;
    Q_LIST_BARCODE_BAR          CLOB;
    Q_LIST_BARCODE_DATA         CLOB;
    Q_LIST_BARCODE_DATA1        CLOB;
    Q_LIST_BARCODE_PRINTTABLE   CLOB;
    Q_LIST_TEXT_NAME            CLOB;
    Q_LIST_TEXT_TOP             CLOB;
    Q_LIST_TEXT_LEFT            CLOB;
    Q_LIST_TEXT_VAR             CLOB;
    Q_LIST_TEXT_DATA            CLOB;
    Q_LIST_TEXT_DATA1           CLOB;
    Q_LASTEDITBY                VARCHAR2 (20 BYTE);
    Q_COUNT                     INT;
    Q_IP_CLIENT                 VARCHAR2 (25 BYTE);
    Q_ACTION_DESC               SFISM4.R_MES_LOG.ACTION_DESC%TYPE;
    Q_ACTION_TYPE               SFISM4.R_MES_LOG.ACTION_TYPE%TYPE;
    Q_EXIT                      EXCEPTION;
BEGIN
    RES := 'NG';

    Q_IN_DATA := JSON (IN_DATA);

    OPEN RES_TABLE FOR SELECT 'NO TABLE RETURN' MESSAGE FROM DUAL;

    IF IN_EVENT = 'SEND_MAIL'
    THEN
        Q_LABEL_NAME := JSON_EXT.GET_STRING (Q_IN_DATA, 'LABEL_NAME');

        Q_TYPE_MAIL := JSON_EXT.GET_STRING (Q_IN_DATA, 'TYPE_MAIL');

        SELECT SERVER_DIR
          INTO Q_LINK_LABELTRACKING
          FROM SFISM4.AMS_SERVER
         WHERE     SERVER_ALIAS = 'URL_LABEL_TRACKING'
               AND SERVER_STATUS = 'WEB_LABEL';

        IF Q_TYPE_MAIL = 'UPLOAD'
        THEN
            Q_MAIL_CONTENT :=
                   'Dear All,'
                || CHR (10)
                || 'Label '
                || Q_LABEL_NAME
                || ' uploaded to server done.'
                || CHR (10)
                || 'Please login to Label Tracking system check ( '
                || Q_LINK_LABELTRACKING
                || '  )!'
                || CHR (10)
                || 'Thanks you!';
        ELSIF Q_TYPE_MAIL = 'ONLINE'
        THEN
            Q_MAIL_CONTENT :=
                   'Dear All,'
                || CHR (10)
                || 'Label '
                || Q_LABEL_NAME
                || ' Online Success.'
                || CHR (10)
                || 'Please note !'
                || CHR (10)
                || 'Thanks you！';
        END IF;

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM SFIS1.C_CUSTOMER_FTP_ACCOUNT_T
         WHERE CUSTOMER_CODE = 'SFIS_AMS' AND ROWNUM = 1;

        IF Q_COUNT > 0
        THEN
            SELECT EMAIL_LIST
              INTO Q_MAILLIST
              FROM SFIS1.C_CUSTOMER_FTP_ACCOUNT_T
             WHERE CUSTOMER_CODE = 'SFIS_AMS' AND ROWNUM = 1;

            INSERT INTO SFISM4.R_MAIL_AUTO (MAIL_ID,
                                            MAIL_TYPE,
                                            MAIL_TO,
                                            MAIL_CC,
                                            MAIL_BCC,
                                            MAIL_SUBJECT,
                                            MAIL_CONTENT_TEXT,
                                            MAIL_FLAG,
                                            MAIL_DATE,
                                            MAIL_PROGRAM)
                     VALUES (
                                TO_CHAR (SYSTIMESTAMP, 'YYYYMMDDHH24MISSFF3'),
                                'TEXT',
                                Q_MAILLIST,
                                '',
                                '',
                                   Q_TYPE_MAIL
                                || ' label '
                                || Q_LABEL_NAME
                                || ' need check!!!',
                                Q_MAIL_CONTENT,
                                '0',
                                SYSDATE,
                                'LABEL_MANAGE');
        END IF;

        RES := 'OK SEND_MAIL';
    ELSIF IN_EVENT = 'CHECK_MD5'
    THEN
        Q_MD5 := JSON_EXT.GET_STRING (Q_IN_DATA, 'MD5');

        Q_LABEL_NAME := JSON_EXT.GET_STRING (Q_IN_DATA, 'LABEL_NAME');

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM SFIS1.C_LABEL_WIP_T
         WHERE UPPER (LABEL_NAME) = UPPER (Q_LABEL_NAME) AND MD5 = Q_MD5;

        IF Q_COUNT > 0
        THEN
            RES := 'NG';
        ELSE
            RES := 'OK CHECK MD5';
        END IF;
    ELSIF IN_EVENT = 'CHECK_LABEL_STATUS'
    THEN
        OPEN RES_TABLE FOR
            SELECT *
              FROM SFIS1.C_LABEL_WIP_T T
             WHERE T.INPUT_DATE =
                   (SELECT MAX (INPUT_DATE)
                      FROM SFIS1.C_LABEL_WIP_T
                     WHERE UPPER (LABEL_NAME) = UPPER (T.LABEL_NAME));

        RES := 'OK CHECK LABEL STATUS';
    ELSIF IN_EVENT = 'CHECK_LABEL_ONLINE'
    THEN
        Q_LABEL_NAME := JSON_EXT.GET_STRING (Q_IN_DATA, 'LABELNAME');

        Q_ACTION := JSON_EXT.GET_STRING (Q_IN_DATA, 'ACTION');

        Q_LABEL_INDEX := JSON_EXT.GET_STRING (Q_IN_DATA, 'LABELINDEX');

        Q_TYPE_CHECK := JSON_EXT.GET_STRING (Q_IN_DATA, 'TYPECHECK');

        Q_LASTEDITBY := JSON_EXT.GET_STRING (Q_IN_DATA, 'LASTEDITBY');

        Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');

        Q_ACTION_TYPE := 'LABEL_MANAGE';

        Q_ACTION_DESC := JSON_EXT.GET_STRING (Q_IN_DATA, 'ACTION_DESC');
        
        Q_LANGUAGE := JSON_EXT.GET_STRING (Q_IN_DATA, 'LANGUAGE');

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM SFIS1.C_LABEL_WIP_T
         WHERE     UPPER (LABEL_NAME) = UPPER (Q_LABEL_NAME)
               AND PATH_INDEX = Q_LABEL_INDEX
               AND SFIS = '1'
               AND PD = '1'
               AND IPQC = '1'
               AND DATA3 = '1';

        IF Q_COUNT = 0
        THEN
            RES :=
                'LABEL ' || Q_LABEL_NAME || ' HAS NOT PASS LABEL_TRACKING!';

            RAISE Q_EXIT;
        END IF;

        IF Q_TYPE_CHECK = 1
        THEN
            SELECT COUNT (*)
              INTO Q_COUNT
              FROM SFIS1.C_LABEL_CONFIG_T
             WHERE UPPER (LABEL_NAME) = UPPER (Q_LABEL_NAME);

            IF Q_COUNT = 0
            THEN
                RES :=
                    AP.FNC_GET_MESSAGE_BY_EC(Q_LANGUAGE, 'BTSSFC00100'); 

                RAISE Q_EXIT;
            ELSE
                IF (Q_ACTION = 'CHECK')
                THEN
                    OPEN RES_TABLE FOR
                        SELECT VAR_NAME, WEB, FLAG
                          FROM SFIS1.C_LABEL_CONFIG_T
                         WHERE UPPER (LABEL_NAME) = UPPER (Q_LABEL_NAME);
                ELSE
                    SELECT SFIS,
                           PD,
                           DATA3,
                           DATA2
                      INTO Q_SFIS,
                           Q_PD,
                           Q_PQE,
                           Q_IPQC
                      FROM SFIS1.C_LABEL_WIP_T
                     WHERE     UPPER (LABEL_NAME) = UPPER (Q_LABEL_NAME)
                           AND PATH_INDEX = Q_LABEL_INDEX;

                    IF Q_SFIS = ''
                    THEN
                        RES := 'PE NOT CONFIRM. PLEASE CALL PE CONFIRM!';

                        RAISE Q_EXIT;
                    ELSIF Q_SFIS = '2'
                    THEN
                        RES := 'PE NOT PASS LABEL. PLEASE CALL PE CONFIRM!';

                        RAISE Q_EXIT;
                    ELSIF Q_PD = ''
                    THEN
                        RES :=
                            'PE LEADER NOT CONFIRM. PLEASE CALL PE LEADER CONFIRM!';

                        RAISE Q_EXIT;
                    ELSIF Q_PD = '2'
                    THEN
                        RES :=
                            'PE LEADER NOT PASS LABEL. PLEASE CALL PE LEADER CONFIRM!';

                        RAISE Q_EXIT;
                    ELSIF Q_PQE = ''
                    THEN
                        RES :=
                            'PQE NOT CONFIRM PRINT LABEL. PLEASE CALL PQE CONFIRM!';

                        RAISE Q_EXIT;
                    ELSIF Q_PQE = '2'
                    THEN
                        RES :=
                            'PQE NOT PASS PRINT LABEL. PLEASE CALL PQE CONFIRM!';

                        RAISE Q_EXIT;
                    ELSIF Q_IPQC = ''
                    THEN
                        RES :=
                            'IPQC NOT CONFIRM PRINT LABEL. PLEASE CALL IPQC CONFIRM!';

                        RAISE Q_EXIT;
                    ELSIF Q_IPQC = '2'
                    THEN
                        RES :=
                            'IPQC NOT PASS PRINT LABEL. PLEASE CALL IPQC CONFIRM!';

                        RAISE Q_EXIT;
                    END IF;

                    UPDATE SFIS1.C_LABEL_WIP_T
                       SET DATA2 = '1'
                     WHERE     UPPER (LABEL_NAME) = UPPER (Q_LABEL_NAME)
                           AND PATH_INDEX = Q_LABEL_INDEX;
                END IF;
            END IF;
        END IF;

        UPDATE SFIS1.C_LABEL_WIP_T
           SET STATUS1 = '1'
         WHERE     STATUS1 = '0'
               AND UPPER (LABEL_NAME) = UPPER (Q_LABEL_NAME)
               AND PATH_INDEX = Q_LABEL_INDEX;

        INSERT INTO SFISM4.R_MES_LOG (EMP_NO,
                                      PRG_NAME,
                                      IP_CLIENT,
                                      ACTION_TYPE,
                                      ACTION_DESC,
                                      TIME)
             VALUES (Q_LASTEDITBY,
                     'CLOUD_MES_WEB',
                     Q_IP_CLIENT,
                     Q_ACTION_TYPE,
                     Q_ACTION_DESC,
                     SYSDATE);

        RES := 'OK ONLINE LABEL';
    ELSIF IN_EVENT = 'UPLOAD'
    THEN
        Q_LABEL_NAME := JSON_EXT.GET_STRING (Q_IN_DATA, 'LABELNAME');

        Q_LABEL_INDEX := JSON_EXT.GET_STRING (Q_IN_DATA, 'LABELINDEX');

        Q_MD5 := JSON_EXT.GET_STRING (Q_IN_DATA, 'MD5');

        Q_LIST_VARNAME := JSON_EXT.GET_STRING (Q_IN_DATA, 'VARNAME');

        Q_LIST_VARVALUE := JSON_EXT.GET_STRING (Q_IN_DATA, 'VARVALUE');

        Q_LIST_FOMULANAME := JSON_EXT.GET_STRING (Q_IN_DATA, 'FOMULANAME');

        Q_LIST_FOMULAEXPS := JSON_EXT.GET_STRING (Q_IN_DATA, 'FOMULAEXPS');

        Q_LIST_FOMULAVALUE := JSON_EXT.GET_STRING (Q_IN_DATA, 'FOMULAVALUE');

        Q_LIST_BARCODE_NAME :=
            JSON_EXT.GET_STRING (Q_IN_DATA, 'BARCODE_NAME');

        Q_LIST_BARCODE_LEFT :=
            JSON_EXT.GET_STRING (Q_IN_DATA, 'BARCODE_LEFT');

        Q_LIST_BARCODE_TOP := JSON_EXT.GET_STRING (Q_IN_DATA, 'BARCODE_TOP');

        Q_LIST_BARCODE_VAR := JSON_EXT.GET_STRING (Q_IN_DATA, 'BARCODE_VAR');

        Q_LIST_BARCODE_BAR := JSON_EXT.GET_STRING (Q_IN_DATA, 'BARCODE_BAR');

        Q_LIST_BARCODE_DATA :=
            JSON_EXT.GET_STRING (Q_IN_DATA, 'BARCODE_DATA');

        Q_LIST_BARCODE_DATA1 :=
            JSON_EXT.GET_STRING (Q_IN_DATA, 'BARCODE_DATA1');

        Q_LIST_BARCODE_PRINTTABLE :=
            JSON_EXT.GET_STRING (Q_IN_DATA, 'BARCODE_PRINTTABLE');

        Q_LIST_TEXT_NAME := JSON_EXT.GET_STRING (Q_IN_DATA, 'TEXT_NAME');

        Q_LIST_TEXT_TOP := JSON_EXT.GET_STRING (Q_IN_DATA, 'TEXT_TOP');

        Q_LIST_TEXT_LEFT := JSON_EXT.GET_STRING (Q_IN_DATA, 'TEXT_LEFT');

        Q_LIST_TEXT_VAR := JSON_EXT.GET_STRING (Q_IN_DATA, 'TEXT_VAR');

        Q_LIST_TEXT_DATA := JSON_EXT.GET_STRING (Q_IN_DATA, 'TEXT_DATA');

        Q_LIST_TEXT_DATA1 := JSON_EXT.GET_STRING (Q_IN_DATA, 'TEXT_DATA1');

        Q_LASTEDITBY := JSON_EXT.GET_STRING (Q_IN_DATA, 'LASTEDITBY');

        Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');

        Q_ACTION_TYPE := 'LABEL_MANAGE';

        Q_ACTION_DESC := JSON_EXT.GET_STRING (Q_IN_DATA, 'ACTION_DESC');

        DELETE FROM SFIS1.C_LABEL_WIP_T
              WHERE MD5 = Q_MD5 AND PATH_INDEX = Q_LABEL_INDEX;

        INSERT INTO SFIS1.C_LABEL_WIP_T (MD5,
                                         LABEL_NAME,
                                         PATH_INDEX,
                                         INPUT_DATE,
                                         STATUS1)
             VALUES (Q_MD5,
                     LOWER (Q_LABEL_NAME),
                     Q_LABEL_INDEX,
                     SYSDATE,
                     '0');

        DELETE FROM SFISM4.R_LABEL_TEXT_T
              WHERE MD5 = Q_MD5;

        DELETE FROM SFISM4.R_LABEL_BARCODE_T
              WHERE MD5 = Q_MD5;

        DELETE FROM SFISM4.R_LABEL_FORMULA_T
              WHERE MD5 = Q_MD5;

        DELETE FROM SFISM4.R_LABEL_VAR_T
              WHERE MD5 = Q_MD5;

        DELETE FROM SFIS1.C_LABEL_CONFIG_T
              WHERE UPPER (LABEL_NAME) = UPPER (Q_LABEL_NAME);

        INSERT INTO SFISM4.R_LABEL_T (MD5,
                                      LABEL_NAME,
                                      LABEL_PATH,
                                      INPUT_DATE)
             VALUES (Q_MD5,
                     LOWER (Q_LABEL_NAME),
                     Q_LABEL_INDEX,
                     SYSDATE);

        FOR I IN 1 .. REGEXP_COUNT (Q_LIST_VARNAME, ',')
        LOOP
            Q_VARNAME :=
                REGEXP_SUBSTR (Q_LIST_VARNAME,
                               '[^,]+',
                               1,
                               I);

            Q_VARVALUE :=
                REGEXP_SUBSTR (Q_LIST_VARVALUE,
                               '[^,]+',
                               1,
                               I);

            INSERT INTO SFISM4.R_LABEL_VAR_T (MD5,
                                              NAME,
                                              DATA,
                                              DATA2)
                 VALUES (Q_MD5,
                         NVL (NULLIF (Q_VARNAME, 'NULL'), ''),
                         NVL (NULLIF (Q_VARVALUE, 'NULL'), ''),
                         Q_LABEL_INDEX);
        END LOOP;

        FOR I IN 1 .. REGEXP_COUNT (Q_LIST_FOMULANAME, ',')
        LOOP
            Q_FOMULANAME :=
                REGEXP_SUBSTR (Q_LIST_FOMULANAME,
                               '[^,]+',
                               1,
                               I);

            Q_FOMULAEXPS :=
                REGEXP_SUBSTR (Q_LIST_FOMULAEXPS,
                               '[^,]+',
                               1,
                               I);

            Q_FOMULAVALUE :=
                REGEXP_SUBSTR (Q_LIST_FOMULAVALUE,
                               '[^,]+',
                               1,
                               I);

            Q_FOMULAEXPS := REPLACE (Q_FOMULAEXPS, 'Chr (10)', CHR (10));

            Q_FOMULAVALUE := REPLACE (Q_FOMULAVALUE, 'Chr (10)', CHR (10));

            INSERT INTO SFISM4.R_LABEL_FORMULA_T (MD5,
                                                  NAME,
                                                  EXPR,
                                                  DATA,
                                                  DATA2)
                 VALUES (Q_MD5,
                         NVL (NULLIF (Q_FOMULANAME, 'NULL'), ''),
                         NVL (NULLIF (Q_FOMULAEXPS, 'NULL'), ''),
                         NVL (NULLIF (Q_FOMULAVALUE, 'NULL'), ''),
                         Q_LABEL_INDEX);
        END LOOP;

        FOR I IN 1 .. REGEXP_COUNT (Q_LIST_BARCODE_NAME, ',')
        LOOP
            Q_BARCODE_NAME :=
                REGEXP_SUBSTR (Q_LIST_BARCODE_NAME,
                               '[^,]+',
                               1,
                               I);

            Q_BARCODE_LEFT :=
                REGEXP_SUBSTR (Q_LIST_BARCODE_LEFT,
                               '[^,]+',
                               1,
                               I);

            Q_BARCODE_TOP :=
                REGEXP_SUBSTR (Q_LIST_BARCODE_TOP,
                               '[^,]+',
                               1,
                               I);

            Q_BARCODE_VAR :=
                REGEXP_SUBSTR (Q_LIST_BARCODE_VAR,
                               '[^,]+',
                               1,
                               I);

            Q_BARCODE_BAR :=
                REGEXP_SUBSTR (Q_LIST_BARCODE_BAR,
                               '[^,]+',
                               1,
                               I);

            Q_BARCODE_DATA :=
                REGEXP_SUBSTR (Q_LIST_BARCODE_DATA,
                               '[^,]+',
                               1,
                               I);

            Q_BARCODE_DATA1 :=
                REGEXP_SUBSTR (Q_LIST_BARCODE_DATA1,
                               '[^,]+',
                               1,
                               I);

            Q_BARCODE_PRINTTABLE :=
                REGEXP_SUBSTR (Q_LIST_BARCODE_PRINTTABLE,
                               '[^,]+',
                               1,
                               I);

            Q_BARCODE_DATA := REPLACE (Q_BARCODE_DATA, 'Chr (10)', CHR (10));

            IF Q_BARCODE_PRINTTABLE = 0
            THEN
                DELETE SFISM4.R_LABEL_BARCODE_T
                 WHERE UPPER (NAME) = UPPER (Q_BARCODE_NAME) AND MD5 = Q_MD5;
            END IF;

            INSERT INTO SFISM4.R_LABEL_BARCODE_T (MD5,
                                                  NAME,
                                                  LEFT,
                                                  TOP,
                                                  VAR,
                                                  BAR,
                                                  DATA,
                                                  DATA1,
                                                  DATA2)
                 VALUES (Q_MD5,
                         NVL (NULLIF (Q_BARCODE_NAME, 'NULL'), ''),
                         NVL (NULLIF (Q_BARCODE_LEFT, 'NULL'), ''),
                         NVL (NULLIF (Q_BARCODE_TOP, 'NULL'), ''),
                         NVL (NULLIF (Q_BARCODE_VAR, 'NULL'), ''),
                         NVL (NULLIF (Q_BARCODE_BAR, 'NULL'), ''),
                         NVL (NULLIF (Q_BARCODE_DATA, 'NULL'), ''),
                         NVL (NULLIF (Q_BARCODE_DATA1, 'NULL'), ''),
                         NVL (NULLIF (Q_LABEL_INDEX, 'NULL'), ''));
        END LOOP;

        FOR I IN 1 .. REGEXP_COUNT (Q_LIST_TEXT_NAME, ',')
        LOOP
            Q_TEXT_NAME :=
                REGEXP_SUBSTR (Q_LIST_TEXT_NAME,
                               '[^,]+',
                               1,
                               I);

            Q_TEXT_LEFT :=
                REGEXP_SUBSTR (Q_LIST_TEXT_LEFT,
                               '[^,]+',
                               1,
                               I);

            Q_TEXT_TOP :=
                REGEXP_SUBSTR (Q_LIST_TEXT_TOP,
                               '[^,]+',
                               1,
                               I);

            Q_TEXT_VAR :=
                REGEXP_SUBSTR (Q_LIST_TEXT_VAR,
                               '[^,]+',
                               1,
                               I);

            Q_TEXT_DATA :=
                REGEXP_SUBSTR (Q_LIST_TEXT_DATA,
                               '[^,]+',
                               1,
                               I);

            Q_TEXT_DATA1 :=
                REGEXP_SUBSTR (Q_LIST_TEXT_DATA1,
                               '[^,]+',
                               1,
                               I);

            DELETE SFISM4.R_LABEL_TEXT_T
             WHERE UPPER (NAME) = UPPER (Q_TEXT_NAME) AND MD5 = Q_MD5;

            INSERT INTO SFISM4.R_LABEL_TEXT_T (MD5,
                                               NAME,
                                               LEFT,
                                               TOP,
                                               VAR,
                                               DATA,
                                               DATA1,
                                               DATA2)
                 VALUES (Q_MD5,
                         NVL (NULLIF (Q_TEXT_NAME, 'NULL'), ''),
                         NVL (NULLIF (Q_TEXT_LEFT, 'NULL'), ''),
                         NVL (NULLIF (Q_TEXT_TOP, 'NULL'), ''),
                         NVL (NULLIF (Q_TEXT_VAR, 'NULL'), ''),
                         NVL (NULLIF (Q_TEXT_DATA, 'NULL'), ''),
                         NVL (NULLIF (Q_TEXT_DATA1, 'NULL'), ''),
                         NVL (NULLIF (Q_LABEL_INDEX, 'NULL'), ''));
        END LOOP;

        RES := 'OK UPLOAD';

        INSERT INTO SFISM4.R_MES_LOG (EMP_NO,
                                      PRG_NAME,
                                      IP_CLIENT,
                                      ACTION_TYPE,
                                      ACTION_DESC,
                                      TIME)
             VALUES (Q_LASTEDITBY,
                     'CLOUD_MES_WEB',
                     Q_IP_CLIENT,
                     Q_ACTION_TYPE,
                     Q_ACTION_DESC,
                     SYSDATE);

        RES := 'OK UPLOAD';
    ELSIF IN_EVENT = 'DELETE'
    THEN
        Q_LABEL_NAME := JSON_EXT.GET_STRING (Q_IN_DATA, 'LABELNAME');

        Q_LABEL_INDEX := JSON_EXT.GET_STRING (Q_IN_DATA, 'LABELINDEX');

        Q_LABEL_STATUS := JSON_EXT.GET_STRING (Q_IN_DATA, 'LABELSTATUS');

        Q_LASTEDITBY := JSON_EXT.GET_STRING (Q_IN_DATA, 'LASTEDITBY');

        Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');

        Q_ACTION_TYPE := 'LABEL_MANAGE';

        Q_ACTION_DESC := JSON_EXT.GET_STRING (Q_IN_DATA, 'ACTION_DESC');

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM SFIS1.C_LABEL_WIP_T
         WHERE     PATH_INDEX = Q_LABEL_INDEX
               AND UPPER (LABEL_NAME) = UPPER (Q_LABEL_NAME);

        IF Q_COUNT = 0
        THEN
            RES := 'OK DELETE';

            RAISE Q_EXIT;
        END IF;

        SELECT MD5
          INTO Q_MD5
          FROM SFIS1.C_LABEL_WIP_T
         WHERE     PATH_INDEX = Q_LABEL_INDEX
               AND UPPER (LABEL_NAME) = UPPER (Q_LABEL_NAME);

        DELETE FROM SFIS1.C_LABEL_WIP_T
              WHERE PATH_INDEX = Q_LABEL_INDEX AND MD5 = Q_MD5;

        DELETE FROM SFISM4.R_LABEL_BARCODE_T
              WHERE MD5 = Q_MD5;

        DELETE FROM SFISM4.R_LABEL_TEXT_T
              WHERE MD5 = Q_MD5;

        DELETE FROM SFISM4.R_LABEL_FORMULA_T
              WHERE MD5 = Q_MD5;

        DELETE FROM SFISM4.R_LABEL_VAR_T
              WHERE MD5 = Q_MD5;

        DELETE FROM SFISM4.R_LABEL_T
              WHERE MD5 = Q_MD5;

        IF Q_LABEL_STATUS = 'WAIT_CONFIRM'
        THEN
            DELETE FROM SFIS1.C_LABEL_CONFIG_T
                  WHERE UPPER (LABEL_NAME) = UPPER (Q_LABEL_NAME);
        END IF;

        INSERT INTO SFISM4.R_MES_LOG (EMP_NO,
                                      PRG_NAME,
                                      IP_CLIENT,
                                      ACTION_TYPE,
                                      ACTION_DESC,
                                      TIME)
             VALUES (Q_LASTEDITBY,
                     'CLOUD_MES_WEB',
                     Q_IP_CLIENT,
                     Q_ACTION_TYPE,
                     Q_ACTION_DESC,
                     SYSDATE);

        RES := 'OK DELETE';
    END IF;

    COMMIT;
EXCEPTION
    WHEN Q_EXIT
    THEN
        ROLLBACK;
    WHEN OTHERS
    THEN
        RES :=
               'EXCEPTION AP.LABEL_MANAGE:'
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
                     'LABEL_MANAGE',
                     'IN_DATA',
                     'JSON',
                     'PE_LABEL_MANAGE',
                     SYSDATE,
                     'IP_ADDRESS',
                     'IT001',
                     RES,
                     'IT',
                     'IT',
                     0,
                     0);
END;
/
