CREATE OR REPLACE PROCEDURE AP.IT_USER (IN_EVENT    IN     VARCHAR2,
                                        IN_DATA     IN     VARCHAR2,
                                        RES            OUT VARCHAR2,
                                        RES_TABLE      OUT SYS_REFCURSOR)
IS
    /* ============================CREATE BY NCT=========================*/
    /* ============================LAST EDIT BY NCT-16/05/2024: IMPROVE EDIT PERMISISONS, ADD PERMISISONS IN EPERMISSION TABLE=========================*/
    Q_IN_DATA             JSON;
    Q_COUNT               NUMBER;
    Q_ACTION              VARCHAR2 (20 BYTE);
    Q_ROWID               VARCHAR2 (50 BYTE);
    Q_EDIT_EMP            SFIS1.C_EMP.EDIT_EMP%TYPE;
    Q_IP_CLIENT           VARCHAR2 (50 BYTE);
    Q_PERMISSION_TABLE    VARCHAR2 (50 BYTE);
    Q_ACTION_DESC         SFISM4.R_MES_LOG.ACTION_DESC%TYPE;
    Q_COUNT_PER_OK        NUMBER;
    Q_COUNT_PER           NUMBER;
    Q_MENU_CODE           SFIS1.C_MES_MENU.MENU_CODE%TYPE;
    Q_EMP_NO              SFIS1.C_EMP.EMP_NO%TYPE;
    Q_EMP_PASSWORD        SFIS1.C_EMP.EMP_PASSWORD%TYPE;
    Q_EMP_NAME            SFIS1.C_EMP.EMP_NAME%TYPE;
    Q_EMAIL               SFIS1.C_EMP.EMAIL%TYPE;
    Q_DPT_NAME            SFIS1.C_EMP.DPT_NAME%TYPE;
    Q_LOCK_STATUS         SFIS1.C_EMP.LOCK_STATUS%TYPE;

    Q_MAIL_ID             SFISM4.R_MAIL_AUTO.MAIL_ID%TYPE;
    Q_MAIL_TO             SFISM4.R_MAIL_AUTO.MAIL_TO%TYPE;
    Q_MAIL_CC             SFISM4.R_MAIL_AUTO.MAIL_CC%TYPE;
    Q_MAIL_SUBJECT        SFISM4.R_MAIL_AUTO.MAIL_SUBJECT%TYPE;
    Q_MAIL_CONTENT_TEXT   SFISM4.R_MAIL_AUTO.MAIL_CONTENT_TEXT%TYPE;
    Q_MAIL_CONTENT_HTML   SFISM4.R_MAIL_AUTO.MAIL_CONTENT_HTML%TYPE;

    Q_USER_SOURCE         VARCHAR2 (50);
    Q_USER_TARGET         VARCHAR2 (1000);
    Q_LIST_ACCOUNT        VARCHAR2 (1000);
    Q_COUNT_PERMISSION    NUMBER;
    Q_REASON              VARCHAR2 (300);

    Q_PERMISSION_INSERT   CLOB;
    Q_PERMISSION_DELETE   CLOB;
    Q_EXIT                EXCEPTION;

    CURSOR COUNT_PERMISSION (C_EMP_NO IN VARCHAR2)
    IS
        SELECT MENU_CODE
          FROM SFIS1.C_MES_PRIVILEGE
         WHERE EMP_NO = C_EMP_NO AND ROWNUM = 1;

    CURSOR GET_EMAIL_ADDRESS (C_EMP_NO IN VARCHAR2)
    IS
        SELECT EMAIL
          FROM SFIS1.C_EMP
         WHERE EMP_NO = C_EMP_NO;
BEGIN
    RES := 'NG';
    Q_IN_DATA := JSON (IN_DATA);

    OPEN RES_TABLE FOR SELECT 'IT_USER NO TABLE RETURN' MESSAGE FROM DUAL;

    IF IN_EVENT = 'USER_MANAGE_SEARCH'
    THEN
        Q_ACTION := JSON_EXT.GET_STRING (Q_IN_DATA, 'ACTION');

        IF Q_ACTION IS NULL
        THEN
            RES :=
                'IN_EVENT = USER_MANAGE_SEARCH => IN_DATA DO NOT HAVE ACTION. PLEASE CALL IT CHECK!';
            RAISE Q_EXIT;
        ELSIF Q_ACTION = 'ALL'
        THEN
            OPEN RES_TABLE FOR
                  SELECT ROW_NUMBER () OVER (ORDER BY A.EDIT_TIME DESC)
                             AS NO,
                         ROWIDTOCHAR (ROWID)
                             ACTION,
                         A.*
                    FROM SFIS1.C_EMP A
                   WHERE A.LOCK_STATUS <> '1'
                ORDER BY EDIT_TIME DESC;

            RES := 'OK USER_MANAGE_SEARCH';
        ELSIF Q_ACTION = 'ROWID'
        THEN
            Q_ROWID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ITEM');

            OPEN RES_TABLE FOR SELECT A.*, ROWIDTOCHAR (ROWID) ACTION
                                 FROM SFIS1.C_EMP A
                                WHERE ROWID = Q_ROWID;

            RES := 'OK USER_MANAGE_SEARCH';
        ELSIF Q_ACTION = 'ALL_PERMISSION'
        THEN
            Q_ROWID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROWID');

            SELECT COUNT (*)
              INTO Q_COUNT
              FROM SFIS1.C_EMP
             WHERE ROWID = Q_ROWID;

            IF Q_COUNT > 0
            THEN
                SELECT EMP_NO
                  INTO Q_EMP_NO
                  FROM SFIS1.C_EMP
                 WHERE ROWID = Q_ROWID;

                OPEN RES_TABLE FOR
                      SELECT *
                        FROM (WITH
                                  PRIVILEGE_DATA
                                  AS
                                      (SELECT DISTINCT MENU_CODE
                                         FROM SFIS1.C_MES_PRIVILEGE
                                        WHERE EMP_NO = Q_EMP_NO),
                                  OTHER_MENU_CODE
                                  AS
                                      (SELECT DISTINCT MENU_CODE
                                         FROM SFIS1.C_MES_PRIVILEGE
                                        WHERE MENU_CODE NOT IN
                                                  (SELECT DISTINCT MENU_CODE
                                                     FROM SFIS1.C_MES_MENU))
                                  SELECT    MENU_CODE
                                         || CASE
                                                WHEN MENU_CODE IN
                                                         (SELECT *
                                                            FROM PRIVILEGE_DATA)
                                                THEN
                                                    '#CHECKED'
                                                ELSE
                                                    '#UNCHECKED'
                                            END    ACTION,
                                         MENU_TYPE,
                                         MENU_CODE,
                                         MENU_GROUP,
                                         MENU_NAME,
                                         DESCRIPTION,
                                         MENU_LEVEL,
                                         MENU_SORT
                                    FROM SFIS1.C_MES_MENU
                                  UNION
                                  SELECT    MENU_CODE
                                         || CASE
                                                WHEN MENU_CODE IN
                                                         (SELECT *
                                                            FROM PRIVILEGE_DATA)
                                                THEN
                                                    '#CHECKED'
                                                ELSE
                                                    '#UNCHECKED'
                                            END            ACTION,
                                         'STATION'         MENU_TYPE,
                                         MENU_CODE,
                                         'PASS_STATION'    MENU_GROUP,
                                         MENU_CODE         MENU_NAME,
                                         ''                DESCRIPTION,
                                         1                 MENU_LEVEL,
                                         1                 MENU_SORT
                                    FROM OTHER_MENU_CODE)
                    ORDER BY MENU_TYPE,
                             MENU_GROUP,
                             MENU_LEVEL,
                             MENU_SORT,
                             MENU_CODE;

                RES := 'OK USER_MANAGE_SEARCH';
            ELSE
                RES := 'ID OF EMP IS INCORECT. PLEASE CALL IT CHECK!';
                RAISE Q_EXIT;
            END IF;
        ELSIF Q_ACTION = 'USER_PERMISSION'
        THEN
            Q_ROWID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROWID');

            Q_MENU_CODE := JSON_EXT.GET_STRING (Q_IN_DATA, 'MENU_CODE');

            SELECT COUNT (*)
              INTO Q_COUNT
              FROM SFIS1.C_MES_PRIVILEGE
             WHERE     MENU_CODE = Q_MENU_CODE
                   AND EMP_NO = (SELECT EMP_NO
                                   FROM C_EMP
                                  WHERE ROWID = Q_ROWID)
                   AND ROWNUM = 1;

            OPEN RES_TABLE FOR SELECT EMP_NO     PERMISSIONNAME
                                 FROM C_EMP
                                WHERE ROWID = Q_ROWID;

            IF Q_COUNT = 1
            THEN
                RES := 'OK-CHECKED';
            ELSE
                RES := 'OK-UNCHECKED';
            END IF;
        ELSIF Q_ACTION = 'SEACH_NEW_ACCOUNT'
        THEN
            OPEN RES_TABLE FOR   SELECT A.EMP_NO                AS "SELECT",
                                        A.EMP_NO,
                                        A.EMP_NAME              AS "FULL_NAME",
                                        A.DPT_NAME,
                                        A.EMP_PASSWORD,
                                        A.EMAIL,
                                        A.EDIT_TIME,
                                        A.EDIT_EMP,
                                        A.EMP_TYPE,
                                        A.FLOOR,
                                        A.LOCK_STATUS,
                                        ROWIDTOCHAR (ROWID)     ACTION
                                   FROM SFIS1.C_EMP A
                                  WHERE A.LOCK_STATUS = '1'
                               ORDER BY EMP_NO;

            RES := 'OK SEACH_NEW_ACCOUNT';
        ELSE
            RES :=
                'NO ACTION IN EVENT USER_MANAGE_SEARCH, PLEASE CALL IT CHECK!';
        END IF;
    ELSIF IN_EVENT = 'USER_MANAGE_UPDATE'
    THEN
        Q_ROWID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROWID');
        Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'LOGON_NAME');
        Q_EMP_NAME := JSON_EXT.GET_STRING (Q_IN_DATA, 'USER_NAME');
        Q_LOCK_STATUS := JSON_EXT.GET_STRING (Q_IN_DATA, 'DISABLED');
        Q_EMAIL := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMAIL');
        Q_DPT_NAME := JSON_EXT.GET_STRING (Q_IN_DATA, 'DEPARTMENT');
        Q_EDIT_EMP := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
        Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');

        SELECT    EMP_NO
               || ';'
               || EMP_NAME
               || ';'
               || DPT_NAME
               || ';'
               || EMAIL
               || ';'
               || EDIT_TIME
               || ';'
               || EDIT_EMP
               || ';'
               || EMP_TYPE
               || ';'
               || FLOOR
               || ';'
               || LOCK_STATUS
          INTO Q_ACTION_DESC
          FROM C_EMP
         WHERE ROWID = Q_ROWID;

        UPDATE SFIS1.C_EMP
           SET EMP_NO = Q_EMP_NO,
               EMP_NAME = Q_EMP_NAME,
               LOCK_STATUS = Q_LOCK_STATUS,
               EMAIL = Q_EMAIL,
               DPT_NAME = Q_DPT_NAME,
               EDIT_TIME = SYSDATE,
               EDIT_EMP = Q_EDIT_EMP
         WHERE ROWID = Q_ROWID;

        Q_ACTION_DESC :=
               Q_ACTION_DESC
            || '-->'
            || Q_EMP_NO
            || ';'
            || Q_EMP_NAME
            || ';'
            || Q_DPT_NAME
            || ';'
            || Q_EMAIL
            || ';'
            || SYSDATE
            || ';'
            || Q_EDIT_EMP
            || ';;;'
            || Q_LOCK_STATUS;

        INSERT INTO SFISM4.R_MES_LOG (EMP_NO,
                                      PRG_NAME,
                                      IP_CLIENT,
                                      ACTION_TYPE,
                                      ACTION_DESC,
                                      TIME)
             VALUES (Q_EDIT_EMP,
                     'CLOUD_MES_WEB',
                     Q_IP_CLIENT,
                     'IT_USER_UPDATE',
                     Q_ACTION_DESC,
                     SYSDATE);

        RES := 'OK USER_MANAGE_UPDATE';
    ELSIF IN_EVENT = 'USER_MANAGE_INSERT'
    THEN
        Q_EDIT_EMP := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
        Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');
        Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'LOGON_NAME');
        Q_EMP_PASSWORD := JSON_EXT.GET_STRING (Q_IN_DATA, 'PASSWORD');
        Q_EMP_NAME := JSON_EXT.GET_STRING (Q_IN_DATA, 'USER_NAME');
        Q_EMAIL := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMAIL');
        Q_DPT_NAME := JSON_EXT.GET_STRING (Q_IN_DATA, 'DEPARTMENT');

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM SFIS1.C_EMP
         WHERE EMP_NO = Q_EMP_NO;

        IF Q_COUNT > 0
        THEN
            RES := 'USER ALREADY EXISTS ON THE SYSTEM';
        ELSE
            --DELETE OLD DATA TO ADD NEW ROLE IN AMS---MODIFIED BY NCT-05/07/2024
            DELETE SFIS1.R_USER_APPLY_RECORD
             WHERE EMP_NO = Q_EMP_NO;

            INSERT INTO SFIS1.C_EMP (EMP_NO,
                                     EMP_NAME,
                                     DPT_NAME,
                                     EMP_PASSWORD,
                                     EMAIL,
                                     EDIT_TIME,
                                     EDIT_EMP,
                                     EMP_TYPE,
                                     FLOOR,
                                     LOCK_STATUS)
                 VALUES (Q_EMP_NO,
                         Q_EMP_NAME,
                         Q_DPT_NAME,
                         SFIS1.HASH_PASSWORD (Q_EMP_PASSWORD),
                         Q_EMAIL,
                         SYSDATE,
                         Q_EDIT_EMP,
                         NULL,
                         NULL,
                         '0');

            -- INSERT LOG
            Q_ACTION_DESC :=
                   Q_ACTION_DESC
                || '-->'
                || Q_EMP_NO
                || ';'
                || Q_EMP_NAME
                || ';'
                || Q_DPT_NAME
                || ';'
                || Q_EMP_PASSWORD
                || ';'
                || Q_EMAIL
                || ';'
                || SYSDATE
                || ';'
                || Q_EDIT_EMP
                || ';;;1';

            INSERT INTO SFISM4.R_MES_LOG (EMP_NO,
                                          PRG_NAME,
                                          IP_CLIENT,
                                          ACTION_TYPE,
                                          ACTION_DESC,
                                          TIME)
                 VALUES (Q_EDIT_EMP,
                         'CLOUD_MES_WEB',
                         Q_IP_CLIENT,
                         'IT_USER_INSERT',
                         Q_ACTION_DESC,
                         SYSDATE);

            RES := 'OK USER MANAGE INSERT';
        END IF;
    ELSIF IN_EVENT = 'USER_MANAGE_DELETE'
    THEN
        Q_EDIT_EMP := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
        Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');
        Q_ROWID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROWID');

        SELECT    EMP_NO
               || ';'
               || EMP_NAME
               || ';'
               || DPT_NAME
               || ';'
               || EMP_PASSWORD
               || ';'
               || EMAIL
               || ';'
               || EDIT_TIME
               || ';'
               || EDIT_EMP
               || ';'
               || EMP_TYPE
               || ';'
               || FLOOR
               || ';'
               || LOCK_STATUS
          INTO Q_ACTION_DESC
          FROM C_EMP
         WHERE ROWID = Q_ROWID;

        DELETE SFIS1.C_EMP
         WHERE ROWID = Q_ROWID;

        INSERT INTO SFISM4.R_MES_LOG (EMP_NO,
                                      PRG_NAME,
                                      IP_CLIENT,
                                      ACTION_TYPE,
                                      ACTION_DESC,
                                      TIME)
             VALUES (Q_EDIT_EMP,
                     'CLOUD_MES_WEB',
                     Q_IP_CLIENT,
                     'IT_USER_DELETE',
                     Q_ACTION_DESC,
                     SYSDATE);

        RES := 'OK USER MANAGE DELETE';
    ELSIF IN_EVENT = 'USER_MANAGE_EDIT_PERMISSION'
    THEN
        Q_ROWID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROWID');
        Q_PERMISSION_INSERT :=
            JSON_EXT.GET_STRING (Q_IN_DATA, 'PERMISSION_INSERT');
        Q_PERMISSION_DELETE :=
            JSON_EXT.GET_STRING (Q_IN_DATA, 'PERMISSION_DELETE');
        Q_EDIT_EMP := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
        Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');
        RES := 'STOP';


        SELECT COUNT (*)
          INTO Q_COUNT
          FROM C_EMP
         WHERE ROWID = Q_ROWID;

        IF Q_COUNT > 0
        THEN
            SELECT EMP_NO
              INTO Q_EMP_NO
              FROM C_EMP
             WHERE ROWID = Q_ROWID;

            Q_COUNT := 0;

            --CHECK LIST PERMISSION INSERT, IF NOT IN MES_PRIVILEGE THEN INSERT
            IF Q_PERMISSION_INSERT IS NOT NULL OR Q_PERMISSION_INSERT <> ''
            THEN
               <<INSERT_LOOP>>
                FOR I IN 1 .. REGEXP_COUNT (Q_PERMISSION_INSERT, ',') + 1
                LOOP
                    BEGIN
                        Q_MENU_CODE :=
                            REGEXP_SUBSTR (Q_PERMISSION_INSERT,
                                           '[^,]+',
                                           1,
                                           I);

                        SELECT COUNT (*)
                          INTO Q_COUNT
                          FROM SFIS1.C_MES_PRIVILEGE
                         WHERE MENU_CODE = Q_MENU_CODE AND EMP_NO = Q_EMP_NO;

                        IF Q_COUNT = 0
                        THEN
                            INSERT INTO SFIS1.C_MES_PRIVILEGE (EMP_NO,
                                                               MENU_CODE,
                                                               EDIT_TIME,
                                                               EDIT_EMP)
                                 VALUES (Q_EMP_NO,
                                         Q_MENU_CODE,
                                         SYSDATE,
                                         Q_EDIT_EMP);
                        END IF;
                    EXCEPTION
                        WHEN OTHERS
                        THEN
                            RES :=
                                   'ERROR WHEN INSERT '
                                || Q_MENU_CODE
                                || ': '
                                || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
                            EXIT INSERT_LOOP;
                    END;
                END LOOP;
            END IF;

            --CHECK LIST PERMISSION DELETE
            IF Q_PERMISSION_DELETE IS NOT NULL OR Q_PERMISSION_DELETE <> ''
            THEN
               <<DELETE_LOOP>>
                FOR J IN 1 .. REGEXP_COUNT (Q_PERMISSION_DELETE, ',') + 1
                LOOP
                    BEGIN
                        Q_MENU_CODE :=
                            REGEXP_SUBSTR (Q_PERMISSION_DELETE,
                                           '[^,]+',
                                           1,
                                           J);

                        SELECT COUNT (*)
                          INTO Q_COUNT
                          FROM SFIS1.C_MES_PRIVILEGE
                         WHERE MENU_CODE = Q_MENU_CODE AND EMP_NO = Q_EMP_NO;

                        IF Q_COUNT > 0
                        THEN
                            DELETE SFIS1.C_MES_PRIVILEGE
                             WHERE     EMP_NO = Q_EMP_NO
                                   AND MENU_CODE = Q_MENU_CODE;
                        END IF;
                    EXCEPTION
                        WHEN OTHERS
                        THEN
                            RES :=
                                   'ERROR WHEN DELETE '
                                || Q_MENU_CODE
                                || ': '
                                || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
                            EXIT DELETE_LOOP;
                    END;
                END LOOP;
            END IF;

            IF RES = 'STOP'
            THEN
                RES := 'OK USER_MANAGE_EDIT_PERMISSION';
            END IF;
        ELSE
            RES := 'WRONG ROWID IN C_EMP TABLE';
        END IF;
    ELSIF IN_EVENT = 'COPY_PERMISSION'
    THEN
        Q_USER_SOURCE := JSON_EXT.GET_STRING (Q_IN_DATA, 'USER_SOURCE');
        Q_USER_TARGET := JSON_EXT.GET_STRING (Q_IN_DATA, 'USER_TARGET');
        Q_EDIT_EMP := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
        Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');
        Q_PERMISSION_TABLE :=
            JSON_EXT.GET_STRING (Q_IN_DATA, 'PERMISSION_TABLE');


        --add povy permission for APS



        --CHECK EXIST USER SOURCE
        SELECT COUNT (*)
          INTO Q_COUNT
          FROM C_EMP
         WHERE EMP_NO = Q_USER_SOURCE;

        IF Q_COUNT = 0
        THEN
            RES := 'USER SOURCE NOT EXIST ON SYSTEM';
            RAISE Q_EXIT;
        END IF;

        Q_COUNT_PER_OK := 0;
        Q_COUNT_PER := 0;

        FOR I IN 1 .. REGEXP_COUNT (Q_USER_TARGET, ',') + 1
        LOOP
            Q_COUNT_PER := I;
            Q_EMP_NO :=
                REGEXP_SUBSTR (Q_USER_TARGET,
                               '[^,]+',
                               1,
                               I);

            --CHECK EXIST USER TARGET
            SELECT COUNT (*)
              INTO Q_COUNT
              FROM C_EMP
             WHERE EMP_NO = Q_EMP_NO;

            IF Q_COUNT = 0
            THEN
                RES := 'USER TARGET NOT EXIST ON SYSTEM';
                CONTINUE;
            END IF;

            --CHECK COUNT PERMISSION CAN COPY
            IF Q_PERMISSION_TABLE = 'SFIS1.C_MES_PRIVILEGE'
            THEN
                SELECT COUNT (*)
                  INTO Q_COUNT
                  FROM (SELECT MENU_CODE
                          FROM SFIS1.C_MES_PRIVILEGE
                         WHERE EMP_NO = Q_USER_SOURCE
                        MINUS
                        SELECT MENU_CODE
                          FROM SFIS1.C_MES_PRIVILEGE
                         WHERE EMP_NO = Q_EMP_NO);

                IF Q_COUNT > 0
                THEN
                    -- COPY PERMISSION
                    INSERT INTO SFIS1.C_MES_PRIVILEGE (EMP_NO,
                                                       MENU_CODE,
                                                       EDIT_TIME,
                                                       EDIT_EMP)
                        SELECT Q_EMP_NO       AS EMP_NO,
                               MENU_CODE,
                               SYSDATE        AS EDIT_TIME,
                               Q_EDIT_EMP     AS EDIT_EMP
                          FROM SFIS1.C_MES_PRIVILEGE
                         WHERE     MENU_CODE IN
                                       (SELECT MENU_CODE
                                          FROM SFIS1.C_MES_PRIVILEGE
                                         WHERE EMP_NO = Q_USER_SOURCE
                                        MINUS
                                        SELECT MENU_CODE
                                          FROM SFIS1.C_MES_PRIVILEGE
                                         WHERE EMP_NO = Q_EMP_NO)
                               AND EMP_NO = Q_USER_SOURCE;

                    -- INSERT USER SOURCE, USER TARGET, COUNT OF PERMISSION INTO LOG
                    Q_ACTION_DESC :=
                        Q_USER_SOURCE || ';' || Q_EMP_NO || ';' || Q_COUNT;

                    INSERT INTO SFISM4.R_MES_LOG (EMP_NO,
                                                  PRG_NAME,
                                                  IP_CLIENT,
                                                  ACTION_TYPE,
                                                  ACTION_DESC,
                                                  TIME)
                         VALUES (Q_EDIT_EMP,
                                 'CLOUD_MES_WEB',
                                 Q_IP_CLIENT,
                                 'IT_USER_COPY_PERMISSION',
                                 Q_ACTION_DESC,
                                 SYSDATE);

                    Q_COUNT_PER_OK := Q_COUNT_PER_OK + 1;
                ELSE
                    RES :=
                        'USER SOURCE NOT HAS ANY PERMISSION THAT COULD BE COPIED';
                    CONTINUE;
                END IF;
            END IF;
        END LOOP;

        RES :=
               'OK! '
            || Q_COUNT_PER_OK
            || '/'
            || Q_COUNT_PER
            || ' PERMISSIONS WERE COPIED SUCCESS';
    ELSIF IN_EVENT = 'APPROVAL_ACCOUNT'
    THEN
        Q_LIST_ACCOUNT := JSON_EXT.GET_STRING (Q_IN_DATA, 'ACCOUNT');
        Q_EDIT_EMP := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
        Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');

        Q_ACTION_DESC := 'DEFINE';
        Q_COUNT_PERMISSION := 0;
        Q_MAIL_CC := 'cpe-vnit-bts@mail.foxconn.com';
        RES := '';

       <<LOOP_APPROVAL_ACCOUNT>>
        FOR I IN 1 .. REGEXP_COUNT (Q_LIST_ACCOUNT, ',') + 1
        LOOP
            BEGIN
                Q_EMP_NO :=
                    REGEXP_SUBSTR (Q_LIST_ACCOUNT,
                                   '[^,]+',
                                   1,
                                   I);

                UPDATE SFIS1.C_EMP
                   SET LOCK_STATUS = 0,
                       EDIT_TIME = SYSDATE,
                       EDIT_EMP = Q_EDIT_EMP
                 WHERE EMP_NO = Q_EMP_NO;

                --ADD PERMISISON FOR NEW ACCOUNT

                SELECT COUNT (A.EMP_NO)
                  INTO Q_COUNT
                  FROM SFIS1.C_MES_PRIVILEGE  A
                       LEFT JOIN SFIS1.C_MES_MENU B
                           ON A.MENU_CODE = B.MENU_CODE
                 WHERE INSTR (B.DEPT, 'ALL') > 0 AND A.EMP_NO = Q_EMP_NO;

                IF Q_COUNT > 0
                THEN
                    DELETE SFIS1.C_MES_PRIVILEGE
                     WHERE     EMP_NO = Q_EMP_NO
                           AND MENU_CODE IN
                                   (SELECT A.MENU_CODE
                                      FROM SFIS1.C_MES_PRIVILEGE  A
                                           LEFT JOIN SFIS1.C_MES_MENU B
                                               ON A.MENU_CODE = B.MENU_CODE
                                     WHERE INSTR (B.DEPT, 'ALL') > 0);
                END IF;

                INSERT INTO SFIS1.C_MES_PRIVILEGE
                    (  SELECT Q_EMP_NO       AS EMP_NO,
                              A.MENU_CODE,
                              ''             AS FAVORITES,
                              SYSDATE        AS EDIT_TIME,
                              Q_EDIT_EMP     AS EDIT_EMP
                         FROM SFIS1.C_MES_PRIVILEGE A
                              LEFT JOIN SFIS1.C_MES_MENU B
                                  ON A.MENU_CODE = B.MENU_CODE
                        WHERE INSTR (B.DEPT, 'ALL') > 0
                     GROUP BY A.MENU_CODE);

                -- INSERT MAIL_AUTO TO SEND MAIL
                Q_MAIL_ID :=
                       TO_CHAR (SYSDATE, 'YYYYMMDDHH24MI')
                    || TO_CHAR ((EXTRACT (SECOND FROM SYSTIMESTAMP) * 1000));

                OPEN GET_EMAIL_ADDRESS (Q_EMP_NO);

                FETCH GET_EMAIL_ADDRESS INTO Q_MAIL_TO;

                -- IF HAVE EMAIL ADDRESS THEN SEND MAIL FOR USER
                IF GET_EMAIL_ADDRESS%FOUND
                THEN
                    Q_MAIL_SUBJECT :=
                           '[REGISTER ACCOUNT] '
                        || Q_EMP_NO
                        || ' has been registered successfully';
                    Q_MAIL_CONTENT_TEXT := '';
                    Q_MAIL_CONTENT_HTML :=
                           '<html>
                                <body>
                                    <p>Dear '
                        || Q_EMP_NO
                        || ',<br /><br />
                                        Your account has been approved by IT engineer.<br />
                                        Please access Cloud MES 3.0 web following the link below to check your account status. <br />
                                        <a href=''https://sfc-cloud-cns.myfiinet.com/mes'' target=''_blank''>https://sfc-cloud-cns.myfiinet.com/mes</a><br/>
                                    </p>
                                </body>
                            </html>';

                    INSERT INTO SFISM4.R_MAIL_AUTO (MAIL_ID,
                                                    MAIL_TYPE,
                                                    MAIL_TO,
                                                    MAIL_CC,
                                                    MAIL_SUBJECT,
                                                    MAIL_CONTENT_TEXT,
                                                    MAIL_CONTENT_HTML,
                                                    MAIL_ATTACH_NAME,
                                                    MAIL_FLAG,
                                                    MAIL_DATE,
                                                    MAIL_PROGRAM)
                         VALUES (Q_MAIL_ID,
                                 'HTML',
                                 Q_MAIL_TO,
                                 Q_MAIL_CC,
                                 Q_MAIL_SUBJECT,
                                 Q_MAIL_CONTENT_TEXT,
                                 Q_MAIL_CONTENT_HTML,
                                 'IT_',
                                 '0',
                                 SYSDATE,
                                 'APPROVAL_ACCOUNT');
                END IF;

                CLOSE GET_EMAIL_ADDRESS;

                IF Q_ACTION_DESC = 'DEFINE'
                THEN
                    Q_ACTION_DESC := Q_EMP_NO;
                ELSE
                    Q_ACTION_DESC := Q_ACTION_DESC || ', ' || Q_EMP_NO;
                END IF;
            EXCEPTION
                WHEN OTHERS
                THEN
                    IF GET_EMAIL_ADDRESS%ISOPEN
                    THEN
                        CLOSE GET_EMAIL_ADDRESS;
                    END IF;

                    RES :=
                           'ERROR WHEN APPROVE '
                        || Q_EMP_NO
                        || ': '
                        || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
                    RAISE Q_EXIT;
            END;
        END LOOP;

        -- WRITE LOG
        IF Q_ACTION_DESC <> 'DEFINE'
        THEN
            Q_ACTION_DESC := 'APPROVED ACCOUNT: ' || Q_ACTION_DESC;

            INSERT INTO SFISM4.R_MES_LOG (EMP_NO,
                                          PRG_NAME,
                                          IP_CLIENT,
                                          ACTION_TYPE,
                                          ACTION_DESC,
                                          TIME)
                 VALUES (Q_EDIT_EMP,
                         'CLOUD_MES_WEB',
                         Q_IP_CLIENT,
                         'IT_USER_APPROVAL_ACCOUNT',
                         Q_ACTION_DESC,
                         SYSDATE);

            RES := 'OK APPROVAL_ACCOUNT';
        END IF;
    ELSIF IN_EVENT = 'REJECT_ACCOUNT'
    THEN
        Q_LIST_ACCOUNT := JSON_EXT.GET_STRING (Q_IN_DATA, 'ACCOUNT');
        Q_REASON := JSON_EXT.GET_STRING (Q_IN_DATA, 'REASON');
        Q_EDIT_EMP := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
        Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');

        Q_ACTION_DESC := 'DEFINE';
        Q_COUNT := REGEXP_COUNT (Q_LIST_ACCOUNT, ',') + 1;
        Q_MAIL_CC := 'cpe-vnit-bts@mail.foxconn.com';
        RES := '';

       <<LOOP_REJECTED_ACCOUNT>>
        FOR I IN 1 .. REGEXP_COUNT (Q_LIST_ACCOUNT, ',') + 1
        LOOP
            BEGIN
                Q_EMP_NO :=
                    REGEXP_SUBSTR (Q_LIST_ACCOUNT,
                                   '[^,]+',
                                   1,
                                   I);

                -- INSERT MAIL_AUTO TO SEND MAIL
                Q_MAIL_ID :=
                       TO_CHAR (SYSDATE, 'YYYYMMDDHH24MI')
                    || TO_CHAR ((EXTRACT (SECOND FROM SYSTIMESTAMP) * 1000));

                OPEN GET_EMAIL_ADDRESS (Q_EMP_NO);

                FETCH GET_EMAIL_ADDRESS INTO Q_MAIL_TO;

                -- IF HAVE EMAIL ADDRESS THEN SEND MAIL FOR USER
                IF GET_EMAIL_ADDRESS%FOUND
                THEN
                    Q_MAIL_SUBJECT :=
                           '[REGISTER ACCOUNT] '
                        || Q_EMP_NO
                        || ' has been rejected';
                    Q_MAIL_CONTENT_TEXT := '';
                    Q_MAIL_CONTENT_HTML :=
                           '<html>
                                <body>
                                    <p>Dear '
                        || Q_EMP_NO
                        || ',<br /><br />
                                        Your account has been rejected by IT engineer.<br />
                                        Reason: '
                        || Q_REASON
                        || ' <br />
                                        If you have any question, please call 535-30615 or send email to cpe-vnit-bts@mail.foxconn.com
                                    </p>
                                </body>
                            </html>';

                    INSERT INTO SFISM4.R_MAIL_AUTO (MAIL_ID,
                                                    MAIL_TYPE,
                                                    MAIL_TO,
                                                    MAIL_CC,
                                                    MAIL_SUBJECT,
                                                    MAIL_CONTENT_TEXT,
                                                    MAIL_CONTENT_HTML,
                                                    MAIL_ATTACH_NAME,
                                                    MAIL_FLAG,
                                                    MAIL_DATE,
                                                    MAIL_PROGRAM)
                         VALUES (Q_MAIL_ID,
                                 'HTML',
                                 Q_MAIL_TO,
                                 Q_MAIL_CC,
                                 Q_MAIL_SUBJECT,
                                 Q_MAIL_CONTENT_TEXT,
                                 Q_MAIL_CONTENT_HTML,
                                 'IT_',
                                 '0',
                                 SYSDATE,
                                 'APPROVAL_ACCOUNT');

                    DELETE SFIS1.C_EMP
                     WHERE EMP_NO = Q_EMP_NO;
                END IF;

                CLOSE GET_EMAIL_ADDRESS;

                OPEN COUNT_PERMISSION (Q_EMP_NO);

                FETCH COUNT_PERMISSION INTO Q_MENU_CODE;

                IF COUNT_PERMISSION%FOUND
                THEN
                    DELETE SFIS1.C_MES_PRIVILEGE
                     WHERE EMP_NO = Q_EMP_NO;
                END IF;

                CLOSE COUNT_PERMISSION;

                Q_COUNT := Q_COUNT - 1;

                IF Q_ACTION_DESC = 'DEFINE'
                THEN
                    Q_ACTION_DESC := Q_EMP_NO;
                ELSE
                    Q_ACTION_DESC := Q_ACTION_DESC || ', ' || Q_EMP_NO;
                END IF;
            EXCEPTION
                WHEN OTHERS
                THEN
                    IF GET_EMAIL_ADDRESS%ISOPEN
                    THEN
                        CLOSE GET_EMAIL_ADDRESS;
                    ELSIF COUNT_PERMISSION%ISOPEN
                    THEN
                        CLOSE COUNT_PERMISSION;
                    END IF;

                    RES :=
                           'ERROR WHEN REJECT '
                        || Q_EMP_NO
                        || ': '
                        || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
                    --EXIT LOOP_REJECTED_ACCOUNT;
                    RAISE Q_EXIT;
            END;
        END LOOP;

        -- WRITE LOG
        IF Q_ACTION_DESC <> 'DEFINE'
        THEN
            Q_ACTION_DESC :=
                   'REJECT ACCOUNT: '
                || Q_ACTION_DESC
                || '; REASON: '
                || Q_REASON;

            INSERT INTO SFISM4.R_MES_LOG (EMP_NO,
                                          PRG_NAME,
                                          IP_CLIENT,
                                          ACTION_TYPE,
                                          ACTION_DESC,
                                          TIME)
                 VALUES (Q_EDIT_EMP,
                         'CLOUD_MES_WEB',
                         Q_IP_CLIENT,
                         'IT_USER_REJECT_ACCOUNT',
                         Q_ACTION_DESC,
                         SYSDATE);
        END IF;

        IF Q_COUNT = 0
        THEN
            RES := 'OK REJECT_ACCOUNT';
        END IF;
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
        RES := 'EXCEPTION AP.IT_USER:' || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
        ROLLBACK;
END;
/