CREATE OR REPLACE PROCEDURE AP.LABEL_TRACKING (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     VARCHAR2,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Create by Simba 2024/08/01--------------------------
    Q_IN_DATA      JSON;
    Q_LABEL_NAME   VARCHAR2 (200);
    Q_PATH_NAME    VARCHAR2 (2);
    Q_MENU_CODE    VARCHAR2 (30);
    Q_EMP_NO       VARCHAR2 (20);
    Q_VAR_NAME     VARCHAR2 (200);
    Q_MD5          VARCHAR2 (30);
    Q_VAR_FLAG     VARCHAR2 (30);
    Q_VAR_REG      VARCHAR2 (500);
    Q_VAR_WEB      VARCHAR2 (500);
    Q_STATUS       VARCHAR2 (10);
    Q_ROLE         VARCHAR2 (20);
    Q_MAIL_SUBJECT VARCHAR2 (500);
    Q_MAIL_TO    VARCHAR2 (1000);
    Q_MAIL_ID VARCHAR2 (100);
    Q_MAIL_CONTENT CLOB;
    Q_COUNT        INT;
    Q_EXIT         EXCEPTION;
BEGIN
    RES := 'NG';

    OPEN RES_TABLE FOR SELECT 'QA_UNLOCK NO TABLE RETURN' MESSAGE FROM DUAL;

    IF IN_EVENT = 'SEARCH_LABEL_ONLINE'
    THEN
        Q_EMP_NO := IN_DATA;

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM EUSER A, SFIS1.C_MES_PRIVILEGE B
         WHERE     A.LOGONNAME = B.EMP_NO
               AND MENU_CODE LIKE '%label_tracking%'
               AND A.LOGONNAME = Q_EMP_NO
               AND MENU_CODE <> 'label_tracking';

        IF Q_COUNT = 0
        THEN
            RES := 'EMPLOYEE NO PERMISSION!';
            RAISE Q_EXIT;
        END IF;

        SELECT MENU_CODE
          INTO Q_MENU_CODE
          FROM EUSER A, SFIS1.C_MES_PRIVILEGE B
         WHERE     A.LOGONNAME = B.EMP_NO
               AND A.LOGONNAME = Q_EMP_NO
               AND MENU_CODE LIKE 'label_tracking%'
               AND MENU_CODE <> 'label_tracking'
               AND ROWNUM = 1;

        OPEN RES_TABLE FOR
              SELECT ROWNUM                ORD,
                     MD5,
                     UPPER (LABEL_NAME)    LABEL_NAME,
                     DECODE (PATH_INDEX,
                             '0', 'Box',
                             '1', 'Carton',
                             '3', 'Shipout',
                             '4', 'LabelPrint',
                             '5', 'Te_label',
                             'Local')      TYPE,
                     PATH_INDEX,
                     INPUT_DATE,
                     SFIS                  AS PE,
                     PD                    AS PE_LEADER,
                     DATA3                 AS PQE,
                     IPQC                 AS IPQC,
                     CASE
                         WHEN STATUS1 = '2' THEN 'Reject'
                         WHEN STATUS1 = '1' THEN 'Online'
                         ELSE 'Waiting'
                     END                   AS STATUS
                FROM (  SELECT *
                          FROM SFIS1.C_LABEL_WIP_T
                         WHERE LABEL_NAME LIKE LOWER ('%%')
                      ORDER BY INPUT_DATE DESC)
            ORDER BY INPUT_DATE DESC;

        RES := 'OK#' || UPPER (SUBSTR (Q_MENU_CODE, 16));
    ELSIF IN_EVENT = 'SEARCH_LABEL_HISTORY'
    THEN
        OPEN RES_TABLE FOR   SELECT UPPER (LABEL_NAME)     LABEL_NAME,
                                    MD5,
                                    LABEL_PATH,
                                    INPUT_DATE             START_TIME,
                                    ''                     END_TIME,
                                    ''                     TRACKING,
                                    'DIFF'                 DIFFERENT
                               FROM SFISM4.R_LABEL_T
                           ORDER BY START_TIME ASC;

        RES := 'OK  SEARCH_LABEL_HISTORY';
    ELSIF IN_EVENT = 'SEARCH_LABEL_BY_MD5'
    THEN
        OPEN RES_TABLE FOR
            SELECT MD5,
                   LABEL_NAME,
                   DECODE (PATH_INDEX,
                           '0', 'Box',
                           '1', 'Carton',
                           '3', 'Shipout',
                           '4', 'LabelPrint',
                           '5', 'Te_label',
                           'Local')    TYPE,
                   PATH_INDEX
              FROM SFIS1.C_LABEL_WIP_T
             WHERE MD5 = IN_DATA;

        RES := 'OK  SEARCH_LABEL_BY_MD5';
    ELSIF IN_EVENT = 'SEARCH_SIGN_STATUS' THEN
        OPEN RES_TABLE FOR
        SELECT MD5 LABEL_MD5,
           UPPER (LABEL_NAME)    LABEL_NAME,
           DECODE (PATH_INDEX,
                   '0', 'Box',
                   '1', 'Carton',
                   '3', 'Shipout',
                   '4', 'LabelPrint',
                   '5', 'Te_label',
                   'Local')      TYPE,
               PATH_INDEX,
               INPUT_DATE,
               SFIS PE,
               SFIST PE_TIME,
               PD PE_LEADER,
               PDT PE_LEADER_TIME,
               DATA3 PQE,
               DATA4 PQE_TIME,
               IPQC IPQC,            
               IPQCT IPQC_TIME
          FROM SFIS1.C_LABEL_WIP_T
         WHERE MD5 = IN_DATA;
        RES := 'OK  SEARCH_SIGN_STATUS';
    ELSIF IN_EVENT = 'SEARCH_INFO_BY_MD5'
    THEN
        OPEN RES_TABLE FOR
            SELECT A.NAME,
                   A.TYPE,
                   A.LEFT,
                   A.TOP,
                   A.DATA,
                   (SELECT COUNT (1)
                      FROM SFIS1.C_LABEL_CONFIG_T
                     WHERE     (LABEL_NAME, PATH_NAME) IN
                                   (SELECT LABEL_NAME,
                                           LABEL_PATH
                                      FROM SFISM4.R_LABEL_T
                                     WHERE MD5 = A.MD5)
                           AND VAR_NAME = A.NAME)            COVERAGE,
                   (SELECT BAR
                      FROM SFISM4.R_LABEL_BARCODE_T
                     WHERE MD5 = A.MD5 AND NAME = A.NAME
                    UNION
                    SELECT DATA1
                      FROM SFISM4.R_LABEL_TEXT_T
                     WHERE MD5 = A.MD5 AND NAME = A.NAME)    TYPECODE,
                   (SELECT VAR_REG
                      FROM SFIS1.C_LABEL_CONFIG_T
                     WHERE     (LABEL_NAME, PATH_NAME) IN
                                   (SELECT LABEL_NAME, LABEL_PATH
                                      FROM SFISM4.R_LABEL_T
                                     WHERE MD5 = A.MD5)
                           AND VAR_NAME = A.NAME
                           AND A.TYPE = 'Text'
                           AND FLAG = 'LINKBARCODE'
                           AND ROWNUM = 1)                   VAR_REG
              FROM (SELECT MD5,
                           NAME,
                           'Text'     TYPE,
                           LEFT,
                           TOP,
                           DATA
                      FROM SFISM4.R_LABEL_TEXT_T
                     WHERE MD5 = IN_DATA
                    UNION
                    SELECT MD5,
                           NAME,
                           DECODE (BAR, 'Datamatrix', 'Qrcode', 'Qrcode', 'Qrcode', 'Barcode'),
                           LEFT,
                           TOP,
                           DATA
                      FROM SFISM4.R_LABEL_BARCODE_T
                     WHERE MD5 = IN_DATA) A;

        RES := 'OK  SEARCH_INFO_BY_MD5';
    ELSIF IN_EVENT = 'SEARCH_DOCUMENT'
    THEN
        OPEN RES_TABLE FOR
              SELECT ROW_NUMBER () OVER (ORDER BY EDIT_TIME DESC)     AS NO,
                     VALUE1                                           DOCUMENT,
                     VALUE1                                           DOWNLOAD
                FROM SFIS1.C_MES_CONFIG
               WHERE MENU_CODE = 'LABEL_TRACKING' AND FLAG = 'Y'
            ORDER BY EDIT_TIME DESC;

        RES := 'OK  SEARCH_LABEL_HISTORY';
    ELSIF IN_EVENT = 'DETAIL_LABEL'
    THEN
        Q_IN_DATA := JSON (IN_DATA);
        Q_LABEL_NAME := JSON_EXT.GET_STRING (Q_IN_DATA, 'LABEL_NAME');
        --Q_LABEL_NAME := '1';
        Q_PATH_NAME := JSON_EXT.GET_STRING (Q_IN_DATA, 'PATH_NAME');
        Q_VAR_NAME := JSON_EXT.GET_STRING (Q_IN_DATA, 'VAR_NAME');

        OPEN RES_TABLE FOR
            SELECT UPPER (LABEL_NAME)     AS LB_NAME,
                   PATH_NAME,
                   VAR_NAME,
                   VAR_REG,
                   MEMO,
                   WEB,
                   FLAG                   
              FROM SFIS1.C_LABEL_CONFIG_T
             WHERE     UPPER (LABEL_NAME) = UPPER (Q_LABEL_NAME)
                   AND PATH_NAME = Q_PATH_NAME
                   AND VAR_NAME = Q_VAR_NAME;

        RES := 'OK  DETAIL_LABEL';
    ELSIF IN_EVENT = 'SEARCH_BARCODE_NAME'
    THEN
        Q_IN_DATA := JSON (IN_DATA);
        Q_MD5 := JSON_EXT.GET_STRING (Q_IN_DATA, 'MD5');

        OPEN RES_TABLE FOR SELECT *
                             FROM SFISM4.R_LABEL_BARCODE_T
                            WHERE MD5 = Q_MD5;

        RES := 'OK  SEARCH_BARCODE_NAME';
    ELSIF IN_EVENT = 'COUNT_LABEL_CONFIG_BY_NAME'
    THEN
        Q_IN_DATA := JSON (IN_DATA);
        Q_LABEL_NAME := JSON_EXT.GET_STRING (Q_IN_DATA, 'LABEL_NAME');
        Q_PATH_NAME := JSON_EXT.GET_STRING (Q_IN_DATA, 'PATH_NAME');
        Q_VAR_NAME := JSON_EXT.GET_STRING (Q_IN_DATA, 'VAR_NAME');
        Q_VAR_FLAG := JSON_EXT.GET_STRING (Q_IN_DATA, 'VAR_FLAG');

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM SFIS1.C_LABEL_CONFIG_T
         WHERE     UPPER (LABEL_NAME) = UPPER (Q_LABEL_NAME)
               AND PATH_NAME = Q_PATH_NAME
               AND VAR_NAME = Q_VAR_NAME
               AND FLAG = Q_VAR_FLAG;

        IF Q_COUNT = 0
        THEN
            RES := 'NO DATA';
            RAISE Q_EXIT;
        END IF;

        RES := 'OK  COUNT_LABEL_CONFIG_BY_NAME';
    ELSIF IN_EVENT = 'INSERT_LABEL_CONFIG'
    THEN
        Q_IN_DATA := JSON (IN_DATA);
        Q_LABEL_NAME := JSON_EXT.GET_STRING (Q_IN_DATA, 'LABEL_NAME');
        Q_PATH_NAME := JSON_EXT.GET_STRING (Q_IN_DATA, 'PATH_NAME');
        Q_VAR_NAME := JSON_EXT.GET_STRING (Q_IN_DATA, 'VAR_NAME');
        Q_VAR_FLAG := JSON_EXT.GET_STRING (Q_IN_DATA, 'VAR_FLAG');
        Q_VAR_REG := JSON_EXT.GET_STRING (Q_IN_DATA, 'VAR_REG');
        Q_VAR_WEB := JSON_EXT.GET_STRING (Q_IN_DATA, 'VAR_WEB');
        Q_VAR_REG := REPLACE(Q_VAR_REG, '#', '\');
        INSERT INTO SFIS1.C_LABEL_CONFIG_T (LABEL_NAME,
                                            PATH_NAME,
                                            VAR_NAME,
                                            VAR_REG,
                                            WEB,
                                            FLAG)
             VALUES (LOWER (Q_LABEL_NAME),
                     Q_PATH_NAME,
                     Q_VAR_NAME,
                     Q_VAR_REG,
                     Q_VAR_WEB,
                     Q_VAR_FLAG);

        RES := 'OK  INSERT_LABEL_CONFIG';
    ELSIF IN_EVENT = 'UPDATE_LABEL_CONFIG'
    THEN
        Q_IN_DATA := JSON (IN_DATA);
        Q_LABEL_NAME := JSON_EXT.GET_STRING (Q_IN_DATA, 'LABEL_NAME');
        Q_PATH_NAME := JSON_EXT.GET_STRING (Q_IN_DATA, 'PATH_NAME');
        Q_VAR_NAME := JSON_EXT.GET_STRING (Q_IN_DATA, 'VAR_NAME');
        Q_VAR_FLAG := JSON_EXT.GET_STRING (Q_IN_DATA, 'VAR_FLAG');
        Q_VAR_REG := JSON_EXT.GET_STRING (Q_IN_DATA, 'VAR_REG');
        Q_VAR_WEB := JSON_EXT.GET_STRING (Q_IN_DATA, 'VAR_WEB');
         Q_VAR_REG := REPLACE(Q_VAR_REG, '#', '\');

        UPDATE SFIS1.C_LABEL_CONFIG_T
           SET VAR_REG = Q_VAR_REG, WEB = Q_VAR_WEB
         WHERE     LABEL_NAME = LOWER (Q_LABEL_NAME)
               AND PATH_NAME = Q_PATH_NAME
               AND VAR_NAME = Q_VAR_NAME
               AND FLAG = Q_VAR_FLAG;

        RES := 'OK  UPDATE_LABEL_CONFIG';
    ELSIF IN_EVENT = 'CONFIG_LABEL' THEN
        Q_IN_DATA := JSON (IN_DATA);
        Q_LABEL_NAME := JSON_EXT.GET_STRING (Q_IN_DATA, 'LABEL_NAME');
        Q_PATH_NAME := JSON_EXT.GET_STRING (Q_IN_DATA, 'PATH_NAME');
        Q_VAR_NAME := JSON_EXT.GET_STRING (Q_IN_DATA, 'VAR_NAME');
        Q_VAR_FLAG := JSON_EXT.GET_STRING (Q_IN_DATA, 'VAR_FLAG');
        Q_VAR_REG := JSON_EXT.GET_STRING (Q_IN_DATA, 'VAR_REG');
        Q_VAR_WEB := JSON_EXT.GET_STRING (Q_IN_DATA, 'VAR_WEB');
        Q_VAR_REG := REPLACE(Q_VAR_REG, '#', '\');

         SELECT COUNT (*)
          INTO Q_COUNT
          FROM SFIS1.C_LABEL_CONFIG_T
         WHERE     UPPER (LABEL_NAME) = UPPER (Q_LABEL_NAME)
               AND PATH_NAME = Q_PATH_NAME
               AND VAR_NAME = Q_VAR_NAME
               AND FLAG = Q_VAR_FLAG;
        IF Q_COUNT > 0 THEN
            UPDATE SFIS1.C_LABEL_CONFIG_T
               SET VAR_REG = Q_VAR_REG, WEB = Q_VAR_WEB
             WHERE     LABEL_NAME = LOWER (Q_LABEL_NAME)
                   AND PATH_NAME = Q_PATH_NAME
                   AND VAR_NAME = Q_VAR_NAME
                   AND FLAG = Q_VAR_FLAG;
        ELSE
            INSERT INTO SFIS1.C_LABEL_CONFIG_T (LABEL_NAME,
                                            PATH_NAME,
                                            VAR_NAME,
                                            VAR_REG,
                                            WEB,
                                            FLAG)
             VALUES (LOWER (Q_LABEL_NAME),
                     Q_PATH_NAME,
                     Q_VAR_NAME,
                     Q_VAR_REG,
                     Q_VAR_WEB,
                     Q_VAR_FLAG);
        END IF;

        RES := 'OK  CONFIG_LABEL';
    ELSIF IN_EVENT = 'SIGN' THEN
        Q_IN_DATA := JSON (IN_DATA);
        Q_MD5 := JSON_EXT.GET_STRING (Q_IN_DATA, 'MD5');
        Q_STATUS := JSON_EXT.GET_STRING (Q_IN_DATA, 'STATUS');
        Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
        Q_ROLE := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROLE');
        IF Q_STATUS = 'PASS' THEN
            Q_STATUS := 1;
        ELSE
            Q_STATUS := 2;
        END IF;
        IF Q_ROLE = 'PE' THEN
            UPDATE SFIS1.C_LABEL_WIP_T SET SFIS = Q_STATUS, SFIST = SYSDATE, SFISE = Q_EMP_NO WHERE MD5 = Q_MD5;
            Q_MAIL_TO := 'mason.gh.yang@mail.foxconn.com';
        ELSIF Q_ROLE = 'PE_LEADER' THEN
            UPDATE SFIS1.C_LABEL_WIP_T SET PD = Q_STATUS, PDT = SYSDATE, PDE = Q_EMP_NO WHERE MD5 = Q_MD5;
            Q_MAIL_TO := 'thupham.sq.fan@mail.foxconn.com, norah.sh.ruan@mail.foxconn.com';
        ELSIF Q_ROLE = 'PQE' THEN
            UPDATE SFIS1.C_LABEL_WIP_T SET DATA3 = Q_STATUS, DATA4 = TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS'), DATA5 = Q_EMP_NO WHERE MD5 = Q_MD5;
            Q_MAIL_TO := 'bts-vn-qc@mail.foxconn.com';
        ELSE
            UPDATE SFIS1.C_LABEL_WIP_T SET IPQC = Q_STATUS, IPQCT = SYSDATE, IPQCE = Q_EMP_NO WHERE MD5 = Q_MD5;
            Q_MAIL_TO := 'callie.ws.wu@mail.foxconn.com, bts-vn-qc@mail.foxconn.com, mason.gh.yang@mail.foxconn.com, xiang.ss.ruan@mail.foxconn.com, thupham.sq.fan@mail.foxconn.com, norah.sh.ruan@mail.foxconn.com';
        END IF;       
        
        Q_MAIL_SUBJECT := '[Label Tracking] You have label [' || Q_LABEL_NAME || ']';
        Q_MAIL_CONTENT := 'Dear sir, '  || CHR(13) || CHR(10) ||
                            'You have label on the system need to check' || CHR(13) || CHR(10) ||
                            'Please check the link : https://sfc-cloud-cns.myfiinet.com/mes/' || CHR(13) || CHR(10) ||
                            'Thanks!';
        
        IF Q_STATUS = 2 THEN
            Q_MAIL_TO := 'callie.ws.wu@mail.foxconn.com, bts-vn-qc@mail.foxconn.com, mason.gh.yang@mail.foxconn.com, xiang.ss.ruan@mail.foxconn.com, thupham.sq.fan@mail.foxconn.com, norah.sh.ruan@mail.foxconn.com';
            UPDATE SFIS1.C_LABEL_WIP_T SET STATUS1 = 2 WHERE MD5 = Q_MD5;
        END IF;
        
        SELECT LABEL_NAME INTO Q_LABEL_NAME  FROM SFIS1.C_LABEL_WIP_T A WHERE MD5 = Q_MD5;

        
        SELECT TO_CHAR (SYSDATE, 'YYYYMMDDHH24MISS') INTO Q_MAIL_ID FROM DUAL;

        INSERT INTO SFISM4.R_MAIL_AUTO (MAIL_ID,
                                        MAIL_TYPE,
                                        MAIL_TO,
                                        MAIL_CC,
                                        MAIL_SUBJECT,
                                        MAIL_CONTENT_TEXT,
                                        MAIL_FLAG,
                                        MAIL_DATE,
                                        MAIL_PROGRAM)
                 VALUES (
                            Q_MAIL_ID,
                            'TEXT',
                            Q_MAIL_TO,
                            '',
                            Q_MAIL_SUBJECT,
                            Q_MAIL_CONTENT,
                            '0',
                            SYSDATE,
                            'LABEL_TRACKING');
                                    
        OPEN RES_TABLE FOR
        SELECT MD5 LABEL_MD5,
           UPPER (LABEL_NAME)    LABEL_NAME,
           DECODE (PATH_INDEX,
                   '0', 'Box',
                   '1', 'Carton',
                   '3', 'Shipout',
                   '4', 'LabelPrint',
                   '5', 'Te_label',
                   'Local')      TYPE,
               PATH_INDEX,
               INPUT_DATE,
               SFIS PE,
               SFIST PE_TIME,
               PD PE_LEADER,
               PDT PE_LEADER_TIME,
               DATA3 PQE,
               DATA4 PQE_TIME,
               IPQC IPQC,            
               IPQCT IPQC_TIME
          FROM SFIS1.C_LABEL_WIP_T
         WHERE MD5 = Q_MD5;
        RES := 'OK  SIGN';
    ELSE
        RES := 'NO EVENT, PLEASE CALL IT CHECK!';
        RAISE Q_EXIT;
    END IF;

    COMMIT;
EXCEPTION
    WHEN Q_EXIT
    THEN
        ROLLBACK;
    WHEN OTHERS
    THEN
        RES :=
               'EXCEPTION AP.LABEL_TRACKING:'
            || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
        ROLLBACK;
END;