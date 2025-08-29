CREATE OR REPLACE PROCEDURE MES1.IT_USER_NEW (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     CLOB,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Created by Tuan Tran 2024/05/25-------------------------
    T_IN_DATA             JSON;
    T_COUNT               NUMBER;
    T_ACTION_DESC         MES4.R_MES_LOG.ACTION_DESC%TYPE;
    T_IP_CLIENT           VARCHAR2 (50 BYTE);
    T_ROWID               VARCHAR2 (50 BYTE);
    T_EMP_NO              MES1.C_EMP.EMP_NO%TYPE;
    T_EMP_NAME            MES1.C_EMP.EMP_NAME%TYPE;
    T_DPT_NAME            MES1.C_EMP.DPT_NAME%TYPE;
    T_EMP_PASSWORD        MES1.C_EMP.EMP_PASSWORD%TYPE;
    T_EMAIL               MES1.C_EMP.EMAIL%TYPE;
    T_EDIT_EMP            MES1.C_EMP.EDIT_EMP%TYPE;
    T_FLOOR               MES1.C_EMP.FLOOR%TYPE;
    T_PASSWORD2           MES1.C_EMP.PASSWORD2%TYPE;
    T_HASH_PWD            MES1.C_EMP.HASH_PWD%TYPE;
    T_EMP_TEMP            MES1.C_EMP.EMP_NO%TYPE;
    T_SOURCE_USER         MES1.C_EMP.EMP_NO%TYPE;
    T_TARGET_USER         VARCHAR2 (1000);
    T_PERMISSION_TABLE    VARCHAR2 (20);
    T_PERMISSION_INSERT   CLOB;
    T_PERMISSION_DELETE   CLOB;
    T_MENU_CODE           MES1.C_MES_MENU.MENU_CODE%TYPE;
    T_LIST_ACCOUNT        VARCHAR2 (1000);
    T_LOGON_NAME          MES1.C_EMP.EMP_NO%TYPE;
    T_COUNT_PERMISSION    NUMBER;
    T_MAIL_ID             MES4.R_MAIL_AUTO.MAIL_ID%TYPE;
    T_MAIL_SUBJECT        MES4.R_MAIL_AUTO.MAIL_SUBJECT%TYPE;
    T_MAIL_TO             MES4.R_MAIL_AUTO.MAIL_TO%TYPE;
    T_MAIL_CC             MES4.R_MAIL_AUTO.MAIL_CC%TYPE;
    T_MAIL_CONTENT_HTML   MES4.R_MAIL_AUTO.MAIL_CONTENT_HTML%TYPE;
    T_REASON              VARCHAR2 (300);
    T_EXIT                EXCEPTION;
    T_EXIT_LOOP           EXCEPTION;

    CURSOR GET_EMAIL_ADDRESS (C_EMPNO IN VARCHAR2)
    IS
        SELECT EMAIL
          FROM MES1.C_EMP
         WHERE EMP_NO = C_EMPNO;
BEGIN
    RES := 'NG';
    T_IN_DATA := JSON (IN_DATA);

    OPEN RES_TABLE FOR SELECT 'NO TABLE RETURN' MESSAGE FROM DUAL;

    IF IN_EVENT = 'GET_LIST_USER'
    THEN
        OPEN RES_TABLE FOR   SELECT ROWIDTOCHAR (ROWID) ACTION, A.*
                               FROM MES1.C_EMP A
                              WHERE A.LOCK_STATUS = 0
                           ORDER BY EDIT_TIME DESC;
    ELSIF IN_EVENT = 'ADD_NEW_USER'
    THEN
        T_EMP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'EMP_NO');
        T_EMP_NAME := JSON_EXT.GET_STRING (T_IN_DATA, 'EMP_NAME');
        T_DPT_NAME := JSON_EXT.GET_STRING (T_IN_DATA, 'DPT_NAME');
        T_EMP_PASSWORD := JSON_EXT.GET_STRING (T_IN_DATA, 'EMP_PASSWORD');
        T_EMAIL := JSON_EXT.GET_STRING (T_IN_DATA, 'EMAIL');
        T_EDIT_EMP := JSON_EXT.GET_STRING (T_IN_DATA, 'EDIT_EMP');
        T_FLOOR := 'BTS-GZ';
        T_PASSWORD2 := MES1.GET_ENCODE (T_EMP_PASSWORD);
        T_IP_CLIENT := JSON_EXT.GET_STRING (T_IN_DATA, 'IP_CLIENT');

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES1.C_EMP
         WHERE EMP_NO = T_EMP_NO;

        IF T_COUNT > 0
        THEN
            RES := 'USER ALREADY EXISTS ON THE SYSTEM.';
            RAISE T_EXIT;
        END IF;

        INSERT INTO MES1.C_EMP (EMP_NO,
                                EMP_NAME,
                                DPT_NAME,
                                EMP_PASSWORD,
                                EMAIL,
                                EDIT_TIME,
                                EDIT_EMP,
                                FLOOR,
                                PASSWORD2,
                                HASH_PWD)
             VALUES (T_EMP_NO,
                     T_EMP_NAME,
                     T_DPT_NAME,
                     T_EMP_PASSWORD,
                     T_EMAIL,
                     SYSDATE,
                     T_EDIT_EMP,
                     T_FLOOR,
                     T_PASSWORD2,
                     MES1.HASH_PASSWORD (T_EMP_PASSWORD));

        T_ACTION_DESC :=
               T_EMP_NO
            || '; '
            || T_EMP_NAME
            || '; '
            || T_DPT_NAME
            || '; '
            || T_EMP_PASSWORD
            || '; '
            || T_EMAIL
            || '; '
            || SYSDATE
            || '; '
            || T_EDIT_EMP
            || '; '
            || T_FLOOR
            || '; '
            || T_PASSWORD2;

        INSERT INTO MES4.R_MES_LOG (EMP_NO,
                                    PRG_NAME,
                                    IP_CLIENT,
                                    ACTION_TYPE,
                                    ACTION_DESC,
                                    TIME)
             VALUES (T_EDIT_EMP,
                     'CLOUD_MES_WEB',
                     T_IP_CLIENT,
                     IN_EVENT,
                     T_ACTION_DESC,
                     SYSDATE);
    ELSIF IN_EVENT = 'GET_USER_BY_ROWID'
    THEN
        T_ROWID := JSON_EXT.GET_STRING (T_IN_DATA, 'ROW_ID');

        OPEN RES_TABLE FOR SELECT EMP_NO,
                                  EMP_NAME,
                                  DPT_NAME,
                                  EMP_PASSWORD,
                                  EMAIL,
                                  FLOOR
                             FROM MES1.C_EMP
                            WHERE ROWID = T_ROWID;
    ELSIF IN_EVENT = 'EDIT_USER'
    THEN
        T_ROWID := JSON_EXT.GET_STRING (T_IN_DATA, 'ROW_ID');
        T_EMP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'EMP_NO');
        T_EMP_NAME := JSON_EXT.GET_STRING (T_IN_DATA, 'EMP_NAME');
        T_DPT_NAME := JSON_EXT.GET_STRING (T_IN_DATA, 'DPT_NAME');
        T_EMP_PASSWORD := JSON_EXT.GET_STRING (T_IN_DATA, 'EMP_PASSWORD');
        T_EMAIL := JSON_EXT.GET_STRING (T_IN_DATA, 'EMAIL');
        T_EDIT_EMP := JSON_EXT.GET_STRING (T_IN_DATA, 'EDIT_EMP');
        T_FLOOR := JSON_EXT.GET_STRING (T_IN_DATA, 'FLOOR');
        T_PASSWORD2 := MES1.GET_ENCODE (T_EMP_PASSWORD);
        T_IP_CLIENT := JSON_EXT.GET_STRING (T_IN_DATA, 'IP_CLIENT');

        SELECT    EMP_NO
               || '; '
               || EMP_NAME
               || '; '
               || DPT_NAME
               || '; '
               || EMP_PASSWORD
               || '; '
               || EMAIL
               || '; '
               || EDIT_TIME
               || '; '
               || EDIT_EMP
               || '; '
               || FLOOR
               || '; '
               || PASSWORD2
               || '; '
               || HASH_PWD
          INTO T_ACTION_DESC
          FROM MES1.C_EMP
         WHERE ROWID = T_ROWID;

        UPDATE MES1.C_EMP
           SET EMP_NO = T_EMP_NO,
               EMP_NAME = T_EMP_NAME,
               DPT_NAME = T_DPT_NAME,
               EMP_PASSWORD = T_EMP_PASSWORD,
               EMAIL = T_EMAIL,
               EDIT_TIME = SYSDATE,
               EDIT_EMP = T_EDIT_EMP,
               FLOOR = T_FLOOR,
               PASSWORD2 = T_PASSWORD2,
               HASH_PWD = MES1.HASH_PASSWORD (T_EMP_PASSWORD)
         WHERE ROWID = T_ROWID;

        T_ACTION_DESC :=
               T_ACTION_DESC
            || ' --> '
            || T_EMP_NO
            || '; '
            || T_EMP_NAME
            || '; '
            || T_DPT_NAME
            || '; '
            || T_EMP_PASSWORD
            || '; '
            || T_EMAIL
            || '; '
            || SYSDATE
            || '; '
            || T_EDIT_EMP
            || '; '
            || T_FLOOR
            || '; '
            || T_PASSWORD2;

        INSERT INTO MES4.R_MES_LOG (EMP_NO,
                                    PRG_NAME,
                                    IP_CLIENT,
                                    ACTION_TYPE,
                                    ACTION_DESC,
                                    TIME)
             VALUES (T_EDIT_EMP,
                     'CLOUD_MES_WEB',
                     T_IP_CLIENT,
                     IN_EVENT,
                     T_ACTION_DESC,
                     SYSDATE);
    ELSIF IN_EVENT = 'DELETE_USER'
    THEN
        T_ROWID := JSON_EXT.GET_STRING (T_IN_DATA, 'ROW_ID');
        T_EDIT_EMP := JSON_EXT.GET_STRING (T_IN_DATA, 'EDIT_EMP');
        T_IP_CLIENT := JSON_EXT.GET_STRING (T_IN_DATA, 'IP_CLIENT');

        SELECT    EMP_NO
               || '; '
               || EMP_NAME
               || '; '
               || DPT_NAME
               || '; '
               || EMP_PASSWORD
               || '; '
               || EMAIL
               || '; '
               || EDIT_TIME
               || '; '
               || EDIT_EMP
               || '; '
               || FLOOR
               || '; '
               || LAST_CHANGE_PASSWORD_TIME
               || '; '
               || ERROR_FLAG
               || '; '
               || ERROR_TIME
               || '; '
               || PASSWORD2
               || '; '
               || HASH_PWD
          INTO T_ACTION_DESC
          FROM MES1.C_EMP
         WHERE ROWID = T_ROWID;

        DELETE MES1.C_EMP
         WHERE ROWID = T_ROWID;

        INSERT INTO MES4.R_MES_LOG (EMP_NO,
                                    PRG_NAME,
                                    IP_CLIENT,
                                    ACTION_TYPE,
                                    ACTION_DESC,
                                    TIME)
             VALUES (T_EDIT_EMP,
                     'CLOUD_MES_WEB',
                     T_IP_CLIENT,
                     IN_EVENT,
                     T_ACTION_DESC,
                     SYSDATE);
    ELSIF IN_EVENT = 'COPY_PERMISSION'
    THEN
        T_SOURCE_USER := JSON_EXT.GET_STRING (T_IN_DATA, 'SOURCE_USER');
        T_TARGET_USER := JSON_EXT.GET_STRING (T_IN_DATA, 'TARGET_USER');
        T_PERMISSION_TABLE :=
            JSON_EXT.GET_STRING (T_IN_DATA, 'PERMISSION_TABLE');
        T_EMP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'LOGIN_EMP');
        T_IP_CLIENT := JSON_EXT.GET_STRING (T_IN_DATA, 'IP_CLIENT');

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES1.C_EMP
         WHERE EMP_NO = T_SOURCE_USER;

        IF T_COUNT = 0
        THEN
            RES :=
                   'SOURCE USER ('
                || T_SOURCE_USER
                || ') DOES NOT EXIST ON SYSTEM.';
            RAISE T_EXIT;
        END IF;

        FOR I IN 1 .. REGEXP_COUNT (T_TARGET_USER, '[^;]+')
        LOOP
            T_EMP_TEMP :=
                REGEXP_SUBSTR (T_TARGET_USER,
                               '[^;]+',
                               1,
                               I);

            SELECT COUNT (*)
              INTO T_COUNT
              FROM MES1.C_EMP
             WHERE EMP_NO = T_EMP_TEMP;

            IF T_COUNT = 0
            THEN
                RES :=
                       'TARGET USER ('
                    || T_EMP_TEMP
                    || ') DOES NOT EXIST ON SYSTEM. PLEASE ADD FIRST.';
                RAISE T_EXIT;
            END IF;
        END LOOP;

        IF T_PERMISSION_TABLE = 'MES1.C_MES_PRIVILEGE'
        THEN
            FOR I IN 1 .. REGEXP_COUNT (T_TARGET_USER, '[^;]+')
            LOOP
                T_EMP_TEMP :=
                    REGEXP_SUBSTR (T_TARGET_USER,
                                   '[^;]+',
                                   1,
                                   I);

                INSERT INTO MES1.C_MES_PRIVILEGE (EMP_NO,
                                                  MENU_CODE,
                                                  FAVORITES,
                                                  EDIT_TIME,
                                                  EDIT_EMP)
                    SELECT T_EMP_TEMP,
                           MENU_CODE,
                           NULL,
                           SYSDATE,
                           T_EMP_NO
                      FROM MES1.C_MES_PRIVILEGE
                     WHERE     EMP_NO = T_SOURCE_USER
                           AND MENU_CODE NOT IN (SELECT MENU_CODE
                                                   FROM MES1.C_MES_PRIVILEGE
                                                  WHERE EMP_NO = T_EMP_TEMP);
            END LOOP;
        ELSIF T_PERMISSION_TABLE = 'MES1.C_AP_CONFIG'
        THEN
            FOR I IN 1 .. REGEXP_COUNT (T_TARGET_USER, '[^;]+')
            LOOP
                T_EMP_TEMP :=
                    REGEXP_SUBSTR (T_TARGET_USER,
                                   '[^;]+',
                                   1,
                                   I);

                INSERT INTO MES1.C_AP_CONFIG (AP_NAME,
                                              FUNCTION_NAME,
                                              EMP_NO,
                                              EDIT_TIME,
                                              EDIT_EMP)
                    SELECT DISTINCT AP_NAME,
                                    FUNCTION_NAME,
                                    T_EMP_TEMP,
                                    SYSDATE,
                                    T_EMP_NO
                      FROM MES1.C_AP_CONFIG
                     WHERE     EMP_NO = T_SOURCE_USER
                           AND (AP_NAME, FUNCTION_NAME) NOT IN
                                   (SELECT AP_NAME, FUNCTION_NAME
                                      FROM MES1.C_AP_CONFIG
                                     WHERE EMP_NO = T_EMP_TEMP);
            END LOOP;
        END IF;

        T_ACTION_DESC :=
               T_SOURCE_USER
            || ' --> '
            || T_TARGET_USER
            || ' --> '
            || T_PERMISSION_TABLE;

        INSERT INTO MES4.R_MES_LOG (EMP_NO,
                                    PRG_NAME,
                                    IP_CLIENT,
                                    ACTION_TYPE,
                                    ACTION_DESC,
                                    TIME)
             VALUES (T_EMP_NO,
                     'CLOUD_MES_WEB',
                     T_IP_CLIENT,
                     IN_EVENT,
                     T_ACTION_DESC,
                     SYSDATE);
    ELSIF IN_EVENT = 'GET_LIST_PERMISSION'
    THEN
        T_ROWID := JSON_EXT.GET_STRING (T_IN_DATA, 'ROW_ID');
        T_PERMISSION_TABLE :=
            JSON_EXT.GET_STRING (T_IN_DATA, 'PERMISSION_TABLE');

        IF T_PERMISSION_TABLE = 'MES1.C_MES_PRIVILEGE'
        THEN
            SELECT COUNT (*)
              INTO T_COUNT
              FROM MES1.C_EMP
             WHERE ROWID = T_ROWID;

            IF T_COUNT = 0
            THEN
                RES := 'ROWID DOES NOT EXIST.';
                RAISE T_EXIT;
            END IF;

            SELECT EMP_NO
              INTO T_EMP_NO
              FROM MES1.C_EMP
             WHERE ROWID = T_ROWID;

            OPEN RES_TABLE FOR
                  SELECT *
                    FROM (WITH
                              PRIVILEGE_DATA
                              AS
                                  (SELECT DISTINCT MENU_CODE
                                     FROM MES1.C_MES_PRIVILEGE
                                    WHERE EMP_NO = T_EMP_NO),
                              OTHER_MENU_CODE
                              AS
                                  (SELECT DISTINCT MENU_CODE
                                     FROM MES1.C_MES_PRIVILEGE
                                    WHERE MENU_CODE NOT IN
                                              (SELECT DISTINCT MENU_CODE
                                                 FROM MES1.C_MES_MENU))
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
                                FROM MES1.C_MES_MENU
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
        ELSIF T_PERMISSION_TABLE = 'MES1.C_AP_CONFIG'
        THEN
            OPEN RES_TABLE FOR   SELECT DISTINCT (FUNCTION_NAME), AP_NAME
                                   FROM MES1.C_AP_CONFIG
                               ORDER BY AP_NAME, FUNCTION_NAME;
        END IF;
    ELSIF IN_EVENT = 'EDIT_PERMISSION'
    THEN
        T_ROWID := JSON_EXT.GET_STRING (T_IN_DATA, 'ROWID');
        T_PERMISSION_INSERT :=
            JSON_EXT.GET_STRING (T_IN_DATA, 'PERMISSION_INSERT');
        T_PERMISSION_DELETE :=
            JSON_EXT.GET_STRING (T_IN_DATA, 'PERMISSION_DELETE');
        T_EMP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'LOGIN_EMP');
        T_IP_CLIENT := JSON_EXT.GET_STRING (T_IN_DATA, 'IP_CLIENT');

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES1.C_EMP
         WHERE ROWID = T_ROWID;

        IF T_COUNT = 0
        THEN
            RES := 'ROWID DOES NOT EXIST.';
            RAISE T_EXIT;
        END IF;

        SELECT EMP_NO
          INTO T_EMP_TEMP
          FROM MES1.C_EMP
         WHERE ROWID = T_ROWID;

        -- INSERT PERMISSION
        IF T_PERMISSION_INSERT IS NOT NULL OR T_PERMISSION_INSERT <> ''
        THEN
           <<INSERT_LOOP>>
            FOR I IN 1 .. REGEXP_COUNT (T_PERMISSION_INSERT, ',') + 1
            LOOP
                BEGIN
                    T_MENU_CODE :=
                        REGEXP_SUBSTR (T_PERMISSION_INSERT,
                                       '[^,]+',
                                       1,
                                       I);

                    SELECT COUNT (*)
                      INTO T_COUNT
                      FROM MES1.C_MES_PRIVILEGE
                     WHERE MENU_CODE = T_MENU_CODE AND EMP_NO = T_EMP_TEMP;

                    IF T_COUNT = 0
                    THEN
                        INSERT INTO MES1.C_MES_PRIVILEGE (EMP_NO,
                                                          MENU_CODE,
                                                          EDIT_TIME,
                                                          EDIT_EMP)
                             VALUES (T_EMP_TEMP,
                                     T_MENU_CODE,
                                     SYSDATE,
                                     T_EMP_NO);
                    END IF;
                EXCEPTION
                    WHEN OTHERS
                    THEN
                        RES :=
                               'ERROR WHEN INSERT '
                            || T_MENU_CODE
                            || ': '
                            || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
                        EXIT INSERT_LOOP;
                END;
            END LOOP;
        END IF;

        -- DELETE PERMISSION
        IF T_PERMISSION_DELETE IS NOT NULL OR T_PERMISSION_DELETE <> ''
        THEN
           <<DELETE_LOOP>>
            FOR J IN 1 .. REGEXP_COUNT (T_PERMISSION_DELETE, ',') + 1
            LOOP
                BEGIN
                    T_MENU_CODE :=
                        REGEXP_SUBSTR (T_PERMISSION_DELETE,
                                       '[^,]+',
                                       1,
                                       J);

                    SELECT COUNT (*)
                      INTO T_COUNT
                      FROM MES1.C_MES_PRIVILEGE
                     WHERE MENU_CODE = T_MENU_CODE AND EMP_NO = T_EMP_TEMP;

                    IF T_COUNT > 0
                    THEN
                        DELETE MES1.C_MES_PRIVILEGE
                         WHERE     EMP_NO = T_EMP_TEMP
                               AND MENU_CODE = T_MENU_CODE;
                    END IF;
                EXCEPTION
                    WHEN OTHERS
                    THEN
                        RES :=
                               'ERROR WHEN DELETE '
                            || T_MENU_CODE
                            || ': '
                            || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
                        EXIT DELETE_LOOP;
                END;
            END LOOP;
        END IF;
    ELSIF IN_EVENT = 'GET_USER_CONFIRM'
    THEN
        OPEN RES_TABLE FOR
              SELECT ROWIDTOCHAR (ROWID) ACTION, A.EMP_NO AS "SELECT", A.*
                FROM MES1.C_EMP A
               WHERE A.LOCK_STATUS = 1
            ORDER BY EDIT_TIME DESC;
    ELSIF IN_EVENT = 'APPROVAL_ACCOUNT'
    THEN
        T_LIST_ACCOUNT := JSON_EXT.GET_STRING (T_IN_DATA, 'ACCOUNT');
        T_EMP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'EMP_NO');
        T_IP_CLIENT := JSON_EXT.GET_STRING (T_IN_DATA, 'IP_CLIENT');

        T_ACTION_DESC := 'DEFINE';
        T_COUNT_PERMISSION := 0;
        T_MAIL_CC := 'cpe-vnit-bts@mail.foxconn.com';
        RES := '';

       <<LOOP_APPROVAL_ACCOUNT>>
        FOR I IN 1 .. REGEXP_COUNT (T_LIST_ACCOUNT, ',') + 1
        LOOP
            BEGIN
                T_LOGON_NAME :=
                    REGEXP_SUBSTR (T_LIST_ACCOUNT,
                                   '[^,]+',
                                   1,
                                   I);

                UPDATE MES1.C_EMP
                   SET LOCK_STATUS = 0,
                       EDIT_TIME = SYSDATE,
                       EDIT_EMP = T_EMP_NO
                 WHERE EMP_NO = T_LOGON_NAME;

                --ADD PERMISISON FOR NEW ACCOUNT

                SELECT COUNT (A.EMP_NO)
                  INTO T_COUNT
                  FROM MES1.C_MES_PRIVILEGE  A
                       LEFT JOIN MES1.C_MES_MENU B
                           ON A.MENU_CODE = B.MENU_CODE
                 WHERE INSTR (B.DEPT, 'ALL') > 0 AND A.EMP_NO = T_LOGON_NAME;

                IF T_COUNT > 0
                THEN
                    DELETE MES1.C_MES_PRIVILEGE
                     WHERE     EMP_NO = T_LOGON_NAME
                           AND MENU_CODE IN
                                   (SELECT A.MENU_CODE
                                      FROM MES1.C_MES_PRIVILEGE  A
                                           LEFT JOIN MES1.C_MES_MENU B
                                               ON A.MENU_CODE = B.MENU_CODE
                                     WHERE INSTR (B.DEPT, 'ALL') > 0);
                END IF;

                INSERT INTO MES1.C_MES_PRIVILEGE
                    (  SELECT T_LOGON_NAME     AS EMP_NO,
                              A.MENU_CODE,
                              ''               AS FAVORITES,
                              SYSDATE          AS EDIT_TIME,
                              T_EMP_NO         AS EDIT_EMP
                         FROM MES1.C_MES_PRIVILEGE A
                              LEFT JOIN MES1.C_MES_MENU B
                                  ON A.MENU_CODE = B.MENU_CODE
                        WHERE INSTR (B.DEPT, 'ALL') > 0
                     GROUP BY A.MENU_CODE);

                -- INSERT MAIL_AUTO TO SEND MAIL
                T_MAIL_ID :=
                       TO_CHAR (SYSDATE, 'YYYYMMDDHH24MI')
                    || TO_CHAR ((EXTRACT (SECOND FROM SYSTIMESTAMP) * 1000));

                OPEN GET_EMAIL_ADDRESS (T_LOGON_NAME);

                FETCH GET_EMAIL_ADDRESS INTO T_MAIL_TO;

                -- IF HAVE EMAIL ADDRESS THEN SEND MAIL FOR USER
                IF T_MAIL_TO IS NOT NULL
                THEN
                    T_MAIL_SUBJECT :=
                           '[REGISTER ACCOUNT] '
                        || T_LOGON_NAME
                        || ' has been registered successfully';
                    T_MAIL_CONTENT_HTML :=
                           '<html>
                                <body>
                                    <p>Dear '
                        || T_LOGON_NAME
                        || ',<br /><br />
                                        Your account has been approved by IT engineer.<br />
                                        Please access Cloud MES 3.0 web following the link below to check your account status. <br />
                                        <a href=''https://allparts-cloud-cns.myfiinet.com/mes'' target=''_blank''>https://allparts-cloud-cns.myfiinet.com/mes</a><br/>
                                    </p>
                                </body>
                            </html>';

                    INSERT INTO MES4.R_MAIL_AUTO (MAIL_ID,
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
                         VALUES (T_MAIL_ID,
                                 'HTML',
                                 T_MAIL_TO,
                                 T_MAIL_CC,
                                 T_MAIL_SUBJECT,
                                 '',
                                 T_MAIL_CONTENT_HTML,
                                 'IT_',
                                 '0',
                                 SYSDATE,
                                 'CONFIRM_ACCOUNT');
                END IF;

                CLOSE GET_EMAIL_ADDRESS;

                IF T_ACTION_DESC = 'DEFINE'
                THEN
                    T_ACTION_DESC := T_LOGON_NAME;
                ELSE
                    T_ACTION_DESC := T_ACTION_DESC || ', ' || T_LOGON_NAME;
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
                        || T_LOGON_NAME
                        || ': '
                        || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
                    RAISE T_EXIT;
            END;
        END LOOP;

        -- WRITE LOG
        IF T_ACTION_DESC <> 'DEFINE'
        THEN
            T_ACTION_DESC := 'APPROVED ACCOUNT: ' || T_ACTION_DESC;

            INSERT INTO MES4.R_MES_LOG (EMP_NO,
                                        PRG_NAME,
                                        IP_CLIENT,
                                        ACTION_TYPE,
                                        ACTION_DESC,
                                        TIME)
                 VALUES (T_EMP_NO,
                         'CLOUD_MES_WEB',
                         T_IP_CLIENT,
                         'IT_USER_APPROVAL_ACCOUNT',
                         T_ACTION_DESC,
                         SYSDATE);
        END IF;
    ELSIF IN_EVENT = 'REJECT_ACCOUNT'
    THEN
        T_LIST_ACCOUNT := JSON_EXT.GET_STRING (T_IN_DATA, 'ACCOUNT');
        T_REASON := JSON_EXT.GET_STRING (T_IN_DATA, 'REASON');
        T_EMP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'EMP_NO');
        T_IP_CLIENT := JSON_EXT.GET_STRING (T_IN_DATA, 'IP_CLIENT');

        T_ACTION_DESC := 'DEFINE';
        --        T_COUNT := REGEXP_COUNT (T_LIST_ACCOUNT, ',') + 1;
        T_MAIL_CC := 'cpe-vnit-bts@mail.foxconn.com';
        RES := '';

       <<LOOP_REJECTED_ACCOUNT>>
        FOR I IN 1 .. REGEXP_COUNT (T_LIST_ACCOUNT, ',') + 1
        LOOP
            BEGIN
                T_LOGON_NAME :=
                    REGEXP_SUBSTR (T_LIST_ACCOUNT,
                                   '[^,]+',
                                   1,
                                   I);

                -- INSERT MAIL_AUTO TO SEND MAIL
                T_MAIL_ID :=
                       TO_CHAR (SYSDATE, 'YYYYMMDDHH24MI')
                    || TO_CHAR ((EXTRACT (SECOND FROM SYSTIMESTAMP) * 1000));

                OPEN GET_EMAIL_ADDRESS (T_LOGON_NAME);

                FETCH GET_EMAIL_ADDRESS INTO T_MAIL_TO;

                -- IF HAVE EMAIL ADDRESS THEN SEND MAIL FOR USER
                IF T_MAIL_TO IS NOT NULL
                THEN
                    T_MAIL_SUBJECT :=
                           '[REGISTER ACCOUNT] '
                        || T_LOGON_NAME
                        || ' has been rejected';
                    T_MAIL_CONTENT_HTML :=
                           '<html>
                                <body>
                                    <p>Dear '
                        || T_LOGON_NAME
                        || ',<br /><br />
                                        Your account has been rejected by IT engineer.<br />
                                        Reason: '
                        || T_REASON
                        || ' <br />
                                        If you have any question, please call 535-30615 or send email to cpe-vnit-bts@mail.foxconn.com
                                    </p>
                                </body>
                            </html>';

                    INSERT INTO MES4.R_MAIL_AUTO (MAIL_ID,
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
                         VALUES (T_MAIL_ID,
                                 'HTML',
                                 T_MAIL_TO,
                                 T_MAIL_CC,
                                 T_MAIL_SUBJECT,
                                 '',
                                 T_MAIL_CONTENT_HTML,
                                 'IT_',
                                 '0',
                                 SYSDATE,
                                 'CONFIRM_ACCOUNT');

                    DELETE MES1.C_EMP
                     WHERE EMP_NO = T_LOGON_NAME;

                    DELETE MES1.C_MES_PRIVILEGE
                     WHERE EMP_NO = T_LOGON_NAME;
                ELSE
                    IF GET_EMAIL_ADDRESS%ISOPEN
                    THEN
                        CLOSE GET_EMAIL_ADDRESS;
                    END IF;

                    RES :=
                           T_LOGON_NAME
                        || ' DOES NOT HAVE EMAIL ADDRESS, PLEASE SET EMAIL FOR THIS ACCOUNT BEFORE REJECT!';
                    RAISE T_EXIT_LOOP;
                END IF;

                CLOSE GET_EMAIL_ADDRESS;

                IF T_ACTION_DESC = 'DEFINE'
                THEN
                    T_ACTION_DESC := T_LOGON_NAME;
                ELSE
                    T_ACTION_DESC := T_ACTION_DESC || ', ' || T_LOGON_NAME;
                END IF;
            EXCEPTION
                WHEN T_EXIT_LOOP
                THEN
                    RAISE T_EXIT;
                WHEN OTHERS
                THEN
                    IF GET_EMAIL_ADDRESS%ISOPEN
                    THEN
                        CLOSE GET_EMAIL_ADDRESS;
                    END IF;

                    RES :=
                           'ERROR WHEN REJECT '
                        || T_LOGON_NAME
                        || ': '
                        || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
                    --EXIT LOOP_REJECTED_ACCOUNT;
                    RAISE T_EXIT;
            END;
        END LOOP;

        -- WRITE LOG
        IF T_ACTION_DESC <> 'DEFINE'
        THEN
            T_ACTION_DESC :=
                   'REJECT ACCOUNT: '
                || T_ACTION_DESC
                || '; REASON: '
                || T_REASON;

            INSERT INTO MES4.R_MES_LOG (EMP_NO,
                                        PRG_NAME,
                                        IP_CLIENT,
                                        ACTION_TYPE,
                                        ACTION_DESC,
                                        TIME)
                 VALUES (T_EMP_NO,
                         'CLOUD_MES_WEB',
                         T_IP_CLIENT,
                         'IT_USER_REJECT_ACCOUNT',
                         T_ACTION_DESC,
                         SYSDATE);
        END IF;
    ELSE
        RES := 'IN_EVENT DOES NOT EXIST. PLEASE CALL IT CHECK!';
        RAISE T_EXIT;
    END IF;

    RES := 'OK ' || IN_EVENT;

    COMMIT;
EXCEPTION
    WHEN T_EXIT
    THEN
        ROLLBACK;
    WHEN OTHERS
    THEN
        RES :=
            'EXCEPTION MES1.IT_USER: ' || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
        ROLLBACK;
END;
/
