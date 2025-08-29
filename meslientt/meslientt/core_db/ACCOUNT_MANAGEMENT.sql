CREATE OR REPLACE PROCEDURE AP.ACCOUNT_MANAGEMENT (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     VARCHAR2,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    V_EMP_NO                 SFIS1.C_EMP.EMP_NO%TYPE;
    V_ACTION_DESC            SFISM4.R_MES_LOG.ACTION_DESC%TYPE;
    V_IP_CLIENT              SFISM4.R_MES_LOG.IP_CLIENT%TYPE;
    V_LIST_ACCOUNT           VARCHAR2 (200);
    V_LIST_ACCOUNT_SUCCESS   VARCHAR2 (200);
    V_NOTE                   VARCHAR2 (300);
    V_PRG_NAME               SFISM4.R_MES_LOG.PRG_NAME%TYPE;
    V_NEXT_PRG               SFISM4.R_MES_LOG.PRG_NAME%TYPE;
    V_LOCK_STATUS            SFIS1.C_EMP.LOCK_STATUS%TYPE;
    V_NEXT_EMP               SFIS1.C_EMP.EMP_NO%TYPE;
    V_ACCOUNT                SFIS1.C_EMP.EMP_NO%TYPE;
    V_IT_ENGINEER            SFIS1.C_EMP.EMP_NO%TYPE;
    Q_MAIL_ID                SFISM4.R_MAIL_AUTO.MAIL_ID%TYPE;
    Q_MAIL_TO                SFISM4.R_MAIL_AUTO.MAIL_TO%TYPE;
    Q_MAIL_CC                SFISM4.R_MAIL_AUTO.MAIL_CC%TYPE;
    Q_MAIL_SUBJECT           SFISM4.R_MAIL_AUTO.MAIL_SUBJECT%TYPE;
    Q_MAIL_CONTENT_TEXT      SFISM4.R_MAIL_AUTO.MAIL_CONTENT_TEXT%TYPE;
    Q_MAIL_CONTENT_HTML      SFISM4.R_MAIL_AUTO.MAIL_CONTENT_HTML%TYPE;
    V_COUNT_ACC              NUMBER;
    V_COUNT                  NUMBER;
    V_MESS                   VARCHAR2 (3000);
    V_EXIT                   EXCEPTION;
/***************************CREATED BY NCT***************************/
BEGIN
    RES := 'NG';

    OPEN RES_TABLE FOR SELECT 'NO TABLE RETURN' MESSAGE FROM DUAL;

    CASE IN_EVENT
        WHEN 'SEARCH_WAITING_CONFIRM_DATA'
        THEN
            V_EMP_NO := TRIM (SUBSTR (IN_DATA, 1, 10));

            OPEN RES_TABLE FOR
                  SELECT DISTINCT
                         A.EMP_NO
                             AS "SELECT",
                         A.EMP_NO,
                         EMP_NAME,
                         DPT_NAME
                             DEPARTMENT,
                         EMAIL,
                         TO_CHAR (EDIT_TIME, 'YYYY/MM/DD HH24:MI:SS')
                             EDIT_TIME,
                         A.EMP_NO
                             APPROVAL,
                         A.EMP_NO
                             AS "REJECT"
                    FROM SFIS1.C_EMP A
                         JOIN SFISM4.R_MES_LOG B
                             ON     A.EMP_APPROVAL = B.IP_CLIENT
                                AND A.EMP_NO = B.EMP_NO
                   WHERE     A.EMP_APPROVAL = V_EMP_NO
                         AND A.LOCK_STATUS <> 0
                         AND B.ACTION_TYPE = 'WAITING'
                ORDER BY EDIT_TIME DESC;

            RES :=
                   'OK SEARCH_WAITING_CONFIRM_DATA'
                || V_EMP_NO
                || 'END'
                || V_COUNT;
        WHEN 'SEARCH_ACCOUNT_INFOR'
        THEN
            V_EMP_NO := TRIM (SUBSTR (IN_DATA, 1, 10));

            SELECT COUNT (*)
              INTO V_COUNT
              FROM (SELECT * FROM SFIS1.C_EMP
                    UNION
                    SELECT * FROM SFIS1.H_EMP);

            IF V_COUNT = 0
            THEN
                RES := 'This account does not exist in system';
                RAISE V_EXIT;
            END IF;

            OPEN RES_TABLE FOR
                SELECT EMP_NO,
                       EMP_NAME,
                       DPT_NAME,
                       EMAIL,
                       EMP_ROLES                  MENU_NAME,
                       (SELECT ACTION_DESC
                          FROM SFISM4.R_MES_LOG
                         WHERE     PRG_NAME = 'LIST_CONFIRM_0'
                               AND EMP_NO = A.EMP_NO
                               AND IP_CLIENT = A.EMP_NO
                               AND ROWNUM = 1)    NOTE
                  FROM (SELECT *
                          FROM SFIS1.C_EMP
                         WHERE EMP_NO NOT IN (SELECT EMP_NO FROM SFIS1.H_EMP)
                        UNION
                        SELECT *
                          FROM SFIS1.H_EMP
                         WHERE EMP_NO NOT IN (SELECT EMP_NO FROM SFIS1.C_EMP))
                       A
                 WHERE EMP_NO = V_EMP_NO;

            RES := 'OK SEARCH_ACCOUNT_INFOR';
        WHEN 'SEARCH_CONFIRMATION_HIS'
        THEN
            V_EMP_NO := TRIM (SUBSTR (IN_DATA, 1, 10));

            SELECT COUNT (*)
              INTO V_COUNT
              FROM SFISM4.R_MES_LOG
             WHERE EMP_NO = V_EMP_NO AND PRG_NAME LIKE 'LIST_CONFIRM%';

            IF V_COUNT < 4  --Khong co luu trinh ky hoac luu trinh ky bi thieu
            THEN
                RES :=
                    'Cannot find confirmation history because this account has been registed before 2024/10/01';

                RAISE V_EXIT;
            END IF;

            SELECT COUNT (*)
              INTO V_COUNT
              FROM (SELECT * FROM SFIS1.C_EMP
                    UNION
                    SELECT * FROM SFIS1.H_EMP);

            IF V_COUNT = 0
            THEN
                RES := 'This account does not exist in system';

                RAISE V_EXIT;
            END IF;

            OPEN RES_TABLE FOR
                WITH
                    ALL_ACCOUNT
                    AS
                        (SELECT *
                           FROM SFIS1.C_EMP
                          WHERE EMP_NO NOT IN
                                    (SELECT EMP_NO FROM SFIS1.H_EMP)
                         UNION
                         SELECT *
                           FROM SFIS1.H_EMP
                          WHERE EMP_NO NOT IN
                                    (SELECT EMP_NO FROM SFIS1.C_EMP))
                  SELECT CASE A.PRG_NAME
                             WHEN 'LIST_CONFIRM_0' THEN 'User Submit Request'
                             WHEN 'LIST_CONFIRM_1' THEN 'Manager Approve'
                             WHEN 'LIST_CONFIRM_2' THEN 'IT Manager Approve'
                             ELSE 'IT Engineer Approve'
                         END
                             POSITION,
                         A.IP_CLIENT
                             EMPID,
                            B.EMP_NAME
                         || DECODE (B.EMAIL, NULL, '', '**' || B.EMAIL)
                             AS "NAME / EMAIL",
                         A.ACTION_TYPE
                             STATUS,
                         TO_CHAR (A.TIME, 'YYYY/MM/DD HH24:MI:SS')
                             CONFIRM_TIME,
                         A.ACTION_DESC
                             NOTE
                    FROM SFISM4.R_MES_LOG A
                         JOIN ALL_ACCOUNT B ON A.IP_CLIENT = B.EMP_NO
                   WHERE     A.EMP_NO = V_EMP_NO
                         AND A.PRG_NAME LIKE 'LIST_CONFIRM%'
                ORDER BY A.PRG_NAME;

            RES := 'OK SEARCH_CONFIRMATION_HIS';
        WHEN 'APPROVE_ACCOUNT'
        THEN
            V_EMP_NO := TRIM (SUBSTR (IN_DATA, 1, 20));

            V_LIST_ACCOUNT := TRIM (SUBSTR (IN_DATA, 21, 200));

            V_IP_CLIENT := TRIM (SUBSTR (IN_DATA, 221, 20));

            V_NOTE := TRIM (SUBSTR (IN_DATA, 241, 300));

            V_IT_ENGINEER := TRIM (SUBSTR (IN_DATA, 541));

            SELECT COUNT (*)
              INTO V_COUNT
              FROM SFIS1.C_EMP
             WHERE EMP_NO = V_EMP_NO AND LOCK_STATUS = '0';

            IF     V_COUNT = 0
               AND (   V_EMP_NO LIKE 'F%'
                    OR V_EMP_NO LIKE 'V%'
                    OR V_EMP_NO LIKE 'A%')
            THEN
                RES := 'Wrong Employee ID';

                RAISE V_EXIT;
            END IF;

            IF V_LIST_ACCOUNT IS NULL OR V_LIST_ACCOUNT = ''
            THEN
                RES := 'Account to approve is null. Please call IT to check!';

                RAISE V_EXIT;
            END IF;

            V_COUNT_ACC := REGEXP_COUNT (V_LIST_ACCOUNT, ',') + 1;

           <<LOOP_APPROVE_ACCOUNT>>
            FOR I IN 1 .. REGEXP_COUNT (V_LIST_ACCOUNT, ',') + 1
            LOOP
                BEGIN
                    V_ACCOUNT :=
                        REGEXP_SUBSTR (V_LIST_ACCOUNT,
                                       '[^,]+',
                                       1,
                                       I);

                    -- CHECK V_ACCOUNT IN C_EMP TABLE
                    SELECT COUNT (*)
                      INTO V_COUNT
                      FROM SFIS1.C_EMP
                     WHERE EMP_NO = V_ACCOUNT;

                    IF V_COUNT = 0
                    THEN
                        V_MESS :=
                               'Wrong account ('
                            || V_ACCOUNT
                            || '). Cannot approve, please call IT check!';

                        EXIT LOOP_APPROVE_ACCOUNT;
                    END IF;

                    SELECT COUNT (*)
                      INTO V_COUNT
                      FROM SFISM4.R_MES_LOG
                     WHERE     EMP_NO = V_ACCOUNT
                           AND PRG_NAME LIKE 'LIST_CONFIRM%';

                    IF V_COUNT < 4 --Khong co luu trinh ky hoac luu trinh ky bi thieu
                    THEN
                        V_MESS :=
                               'Cannot find confirmation history of account: '
                            || V_ACCOUNT;

                        EXIT LOOP_APPROVE_ACCOUNT;
                    END IF;

                    --Get next emp and lock status
                    SELECT PRG_NAME
                      INTO V_PRG_NAME
                      FROM SFISM4.R_MES_LOG
                     WHERE     EMP_NO = V_ACCOUNT
                           AND IP_CLIENT = V_EMP_NO
                           AND PRG_NAME LIKE 'LIST_CONFIRM%'
                           AND ACTION_TYPE = 'WAITING'
                           AND PRG_NAME =
                               (SELECT MIN (PRG_NAME)
                                  FROM SFISM4.R_MES_LOG
                                 WHERE     EMP_NO = V_ACCOUNT
                                       AND IP_CLIENT = V_EMP_NO
                                       AND PRG_NAME LIKE 'LIST_CONFIRM%'
                                       AND ACTION_TYPE = 'WAITING');

                    CASE V_PRG_NAME
                        WHEN 'LIST_CONFIRM_0'
                        THEN
                            V_NEXT_PRG := 'LIST_CONFIRM_1';

                            V_LOCK_STATUS := '3';
                        WHEN 'LIST_CONFIRM_1'
                        THEN
                            V_NEXT_PRG := 'LIST_CONFIRM_2';

                            V_LOCK_STATUS := '2';
                        WHEN 'LIST_CONFIRM_2'
                        THEN
                            V_NEXT_PRG := 'LIST_CONFIRM_3';

                            V_LOCK_STATUS := '1';
                        WHEN 'LIST_CONFIRM_3'
                        THEN
                            V_LOCK_STATUS := '0';

                            V_NEXT_PRG := NULL;
                        ELSE
                            V_NEXT_PRG := V_PRG_NAME;

                            SELECT LOCK_STATUS
                              INTO V_LOCK_STATUS
                              FROM SFIS1.C_EMP
                             WHERE EMP_NO = V_ACCOUNT;
                    END CASE;

                    -- Get next emp
                    IF V_NEXT_PRG = 'LIST_CONFIRM_3'            -- IT ENGINEER
                    THEN
                        IF V_IT_ENGINEER IS NULL OR V_IT_ENGINEER = ''
                        THEN
                            RES :=
                                'Cannot get EMP ID of IT engineer, please refresh page and choose IT engineer again!';

                            RAISE V_EXIT;
                        END IF;

                        V_NEXT_EMP := V_IT_ENGINEER;

                        -- SET EMP_ID FOR IT ENGINEER
                        UPDATE SFISM4.R_MES_LOG
                           SET IP_CLIENT = V_NEXT_EMP
                         WHERE     EMP_NO = V_ACCOUNT
                               AND PRG_NAME = 'LIST_CONFIRM_3'
                               AND ACTION_TYPE = 'WAITING';
                    ELSE
                        SELECT COUNT (*)
                          INTO V_COUNT
                          FROM SFISM4.R_MES_LOG
                         WHERE     EMP_NO = V_ACCOUNT
                               AND PRG_NAME = V_NEXT_PRG
                               AND ROWNUM = 1;

                        IF V_COUNT > 0
                        THEN
                            SELECT IP_CLIENT
                              INTO V_NEXT_EMP
                              FROM SFISM4.R_MES_LOG
                             WHERE     EMP_NO = V_ACCOUNT
                                   AND PRG_NAME = V_NEXT_PRG
                                   AND ROWNUM = 1;
                        END IF;
                    END IF;

                    UPDATE SFIS1.C_EMP
                       SET EMP_APPROVAL = V_NEXT_EMP,
                           LOCK_STATUS = V_LOCK_STATUS,
                           EDIT_EMP = V_EMP_NO
                     WHERE EMP_NO = V_ACCOUNT AND EMP_APPROVAL = V_EMP_NO;

                    UPDATE SFISM4.R_MES_LOG
                       SET ACTION_TYPE = 'APPROVED',
                           ACTION_DESC = V_NOTE,
                           TIME = SYSDATE
                     WHERE     EMP_NO = V_ACCOUNT
                           AND IP_CLIENT = V_EMP_NO
                           AND PRG_NAME = V_PRG_NAME;

                    -- INSERT MAIL_AUTO TO SEND MAIL
                    Q_MAIL_ID :=
                           TO_CHAR (SYSDATE, 'YYYYMMDDHH24MI')
                        || TO_CHAR (
                               (EXTRACT (SECOND FROM SYSTIMESTAMP) * 1000));

                    --check if process finish or not
                    IF V_LOCK_STATUS = 0
                    THEN
                        UPDATE SFIS1.R_USER_APPLY_RECORD
                           SET EMP_NO = '#' || EMP_NO
                         WHERE EMP_NO = V_ACCOUNT;

                        INSERT INTO SFIS1.R_USER_APPLY_RECORD
                            SELECT EMP_NO,
                                   NULL               PASSWORD,
                                   DPT_NAME           DEPARTMENT,
                                   NULL               MAILBOX,
                                   EMP_ROLES          ROLES,
                                   'N'                AMS_ACCOUNT_ADDED,
                                   'N'                AMS_ROLE_ADDED,
                                   SYSDATE            EDITTIME,
                                   'SFC_VNFH_BTS'     SITE_TYPE,
                                   'Y'                IT_APPROVED,
                                   NULL               DATA1,
                                   NULL               DATA2
                              FROM SFIS1.C_EMP
                             WHERE EMP_NO = V_ACCOUNT;

                        -- Add privilege
                        INSERT INTO SFIS1.C_MES_PRIVILEGE
                            SELECT V_ACCOUNT     EMP_NO,
                                   MENU_CODE,
                                   FAVORITES,
                                   SYSDATE       EDIT_TIME,
                                   V_EMP_NO      EDIT_EMP
                              FROM SFIS1.C_MES_PRIVILEGE
                             WHERE     EMP_NO =
                                       (SELECT    SUBSTR (
                                                      EMP_ROLES,
                                                      1,
                                                        INSTR (EMP_ROLES,
                                                               ' ')
                                                      - 1)
                                               || '_'
                                               || DECODE (
                                                      SUBSTR (
                                                          EMP_ROLES,
                                                            INSTR (EMP_ROLES,
                                                                   ' ')
                                                          + 1),
                                                      'OP', '0',
                                                      'Engineer', '1',
                                                      'Leader', '2',
                                                      '3')    EMP
                                          FROM SFIS1.C_EMP
                                         WHERE EMP_NO = V_ACCOUNT)
                                   AND MENU_CODE NOT IN
                                           (SELECT MENU_CODE
                                              FROM SFIS1.C_MES_PRIVILEGE
                                             WHERE EMP_NO = V_ACCOUNT);

                        SELECT NVL (EMAIL, 'cpe-vnit-bts@mail.foxconn.com')
                          INTO Q_MAIL_TO
                          FROM SFIS1.C_EMP
                         WHERE EMP_NO = V_ACCOUNT;

                        Q_MAIL_SUBJECT :=
                               '[BTS-GZ: REGISTER SFC ACCOUNT] '
                            || V_ACCOUNT
                            || ' has been registered successfully';

                        Q_MAIL_CONTENT_TEXT := '';

                        Q_MAIL_CONTENT_HTML :=
                               '<html>
                                    <body>
                                        <p>Dear '
                            || V_ACCOUNT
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
                    ELSE
                        -- GET EMAIL FOR NEXT PERSON
                        SELECT COUNT (*)
                          INTO V_COUNT
                          FROM SFIS1.C_EMP
                         WHERE EMP_NO = V_NEXT_EMP;

                        IF V_COUNT > 0
                        THEN
                            SELECT NVL (EMAIL,
                                        'cpe-vnit-bts@mail.foxconn.com')
                              INTO Q_MAIL_TO
                              FROM SFIS1.C_EMP
                             WHERE EMP_NO = V_NEXT_EMP;

                            --SEND MAIL
                            Q_MAIL_SUBJECT :=
                                '[BTS-GZ: REGISTER SFC ACCOUNT] Account confirmation notice';

                            Q_MAIL_CONTENT_TEXT := '';

                            Q_MAIL_CONTENT_HTML :=
                                   '<html>
                                        <body>
                                            <p>Dear '
                                || V_NEXT_EMP
                                || ',<br /><br />
                                                There is an account is waiting you approve.<br />
                                                Please access Account Management feature in Cloud MES 3.0 web following the link below to check account information and approve. <br />
                                                <a href=''https://sfc-cloud-cns.myfiinet.com/mes?DIRECT=account_management'' target=''_blank''>https://sfc-cloud-cns.myfiinet.com/mes?DIRECT=account_management</a><br/>
                                            </p>
                                        </body>
                                    </html>';

                            INSERT INTO SFISM4.R_MAIL_AUTO (
                                            MAIL_ID,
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
                    END IF;

                    V_LIST_ACCOUNT_SUCCESS :=
                        V_LIST_ACCOUNT_SUCCESS || ',' || V_ACCOUNT;

                    V_COUNT := I;
                EXCEPTION
                    WHEN OTHERS
                    THEN
                        V_MESS := DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;

                        EXIT LOOP_APPROVE_ACCOUNT;
                END;
            END LOOP;

            --SAVE LOG
            IF V_LIST_ACCOUNT_SUCCESS IS NOT NULL
            THEN
                RES :=
                       'OK Approve '
                    || V_COUNT
                    || '/'
                    || V_COUNT_ACC
                    || ' account(s) successfully.';

                IF V_MESS IS NOT NULL AND V_MESS <> ''
                THEN
                    RES :=
                           RES
                        || ' Error when approving account '
                        || V_ACCOUNT
                        || ' : '
                        || V_MESS;
                END IF;

                V_ACTION_DESC :=
                       'LIST ACCOUNT: '
                    || V_LIST_ACCOUNT_SUCCESS
                    || '; NOTE: '
                    || V_NOTE;

                INSERT INTO SFISM4.R_MES_LOG (EMP_NO,
                                              PRG_NAME,
                                              IP_CLIENT,
                                              ACTION_TYPE,
                                              ACTION_DESC,
                                              TIME)
                     VALUES (V_EMP_NO,
                             'CLOUD_MES_WEB',
                             V_IP_CLIENT,
                             'ACCOUNT_MANAGEMENT_APPROVE',
                             V_ACTION_DESC,
                             SYSDATE);
            ELSE
                RES := V_MESS;
            END IF;
        WHEN 'REJECT_ACCOUNT'
        THEN
            V_EMP_NO := TRIM (SUBSTR (IN_DATA, 1, 20));

            V_LIST_ACCOUNT := TRIM (SUBSTR (IN_DATA, 21, 200));

            V_IP_CLIENT := TRIM (SUBSTR (IN_DATA, 221, 20));

            V_NOTE := TRIM (SUBSTR (IN_DATA, 241));

            IF V_LIST_ACCOUNT IS NULL OR V_LIST_ACCOUNT = ''
            THEN
                RES := 'Account to approve is null. Please call IT to check!';

                RAISE V_EXIT;
            END IF;

            V_COUNT_ACC := REGEXP_COUNT (V_LIST_ACCOUNT, ',') + 1;

           <<LOOP_REJECT_ACCOUNT>>
            FOR I IN 1 .. REGEXP_COUNT (V_LIST_ACCOUNT, ',') + 1
            LOOP
                BEGIN
                    V_ACCOUNT :=
                        REGEXP_SUBSTR (V_LIST_ACCOUNT,
                                       '[^,]+',
                                       1,
                                       I);

                    -- CHECK V_ACCOUNT IN C_EMP TABLE
                    SELECT COUNT (*)
                      INTO V_COUNT
                      FROM SFIS1.C_EMP
                     WHERE EMP_NO = V_ACCOUNT;

                    IF V_COUNT = 0
                    THEN
                        V_MESS :=
                               'Wrong account ('
                            || V_ACCOUNT
                            || '). Cannot approve, please call IT check!';

                        EXIT LOOP_REJECT_ACCOUNT;
                    END IF;

                    SELECT COUNT (*)
                      INTO V_COUNT
                      FROM SFISM4.R_MES_LOG
                     WHERE     EMP_NO = V_ACCOUNT
                           AND PRG_NAME LIKE 'LIST_CONFIRM%';

                    IF V_COUNT < 4 --Khong co luu trinh ky hoac luu trinh ky bi thieu
                    THEN
                        V_MESS :=
                               'Cannot find confirmation history of account: '
                            || V_ACCOUNT;

                        EXIT LOOP_REJECT_ACCOUNT;
                    END IF;

                    SELECT COUNT (*)
                      INTO V_COUNT
                      FROM SFISM4.R_MES_LOG
                     WHERE     EMP_NO = V_ACCOUNT
                           AND PRG_NAME LIKE 'LIST_CONFIRM%'
                           AND ACTION_TYPE = 'WAITING'
                           AND IP_CLIENT = V_EMP_NO;

                    IF V_COUNT = 0               -- WRONG EMP_NO WAITTING SIGN
                    THEN
                        SELECT    'The confirmation person of account '
                               || V_ACCOUNT
                               || ' is '
                               || IP_CLIENT
                               || '! Not you!'
                          INTO V_MESS
                          FROM SFISM4.R_MES_LOG
                         WHERE     EMP_NO = V_ACCOUNT
                               AND PRG_NAME LIKE 'LIST_CONFIRM%'
                               AND ACTION_TYPE = 'WAITING';

                        EXIT LOOP_REJECT_ACCOUNT;
                    END IF;

                    --REJECT
                    UPDATE SFISM4.R_MES_LOG
                       SET ACTION_TYPE = 'REJECTED',
                           ACTION_DESC = V_NOTE,
                           TIME = SYSDATE
                     WHERE     EMP_NO = V_ACCOUNT
                           AND PRG_NAME LIKE 'LIST_CONFIRM%'
                           AND ACTION_TYPE = 'WAITING'
                           AND IP_CLIENT = V_EMP_NO;

                    --SEND MAIL REJECT FOR USER
                    Q_MAIL_ID :=
                           TO_CHAR (SYSDATE, 'YYYYMMDDHH24MI')
                        || TO_CHAR (
                               (EXTRACT (SECOND FROM SYSTIMESTAMP) * 1000));

                    SELECT NVL (EMAIL, 'CPE-VNIT-BTS@MAIL.FOXCONN.COM')
                      INTO Q_MAIL_TO
                      FROM SFIS1.C_EMP
                     WHERE EMP_NO = V_ACCOUNT;

                    --SEND MAIL
                    Q_MAIL_SUBJECT :=
                           '[BTS-GZ: REGISTER SFC ACCOUNT] '
                        || V_ACCOUNT
                        || ' has been REJECTED';

                    Q_MAIL_CONTENT_TEXT := '';

                    Q_MAIL_CONTENT_HTML :=
                           '<html>
                                <body>
                                    <p>Dear '
                        || V_ACCOUNT
                        || ',<br /><br />
                                        Your account has been rejected by '
                        || V_EMP_NO
                        || '.<br />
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
                                 'REJECT_ACCOUNT');

                    V_LIST_ACCOUNT_SUCCESS :=
                        V_LIST_ACCOUNT_SUCCESS || ',' || V_ACCOUNT;

                    V_COUNT := I;
                EXCEPTION
                    WHEN OTHERS
                    THEN
                        V_MESS := DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;

                        EXIT LOOP_REJECT_ACCOUNT;
                END;
            END LOOP;

            --SAVE LOG
            IF V_LIST_ACCOUNT_SUCCESS IS NOT NULL
            THEN
                RES :=
                       'OK Reject '
                    || V_COUNT
                    || '/'
                    || V_COUNT_ACC
                    || ' account(s) successfully.';

                IF V_MESS IS NOT NULL AND V_MESS <> ''
                THEN
                    RES :=
                           RES
                        || ' Error when approving account '
                        || V_ACCOUNT
                        || ' : '
                        || V_MESS;
                END IF;

                V_ACTION_DESC :=
                       'LIST ACCOUNT: '
                    || V_LIST_ACCOUNT_SUCCESS
                    || '; NOTE: '
                    || V_NOTE;

                INSERT INTO SFISM4.R_MES_LOG (EMP_NO,
                                              PRG_NAME,
                                              IP_CLIENT,
                                              ACTION_TYPE,
                                              ACTION_DESC,
                                              TIME)
                     VALUES (V_EMP_NO,
                             'CLOUD_MES_WEB',
                             V_IP_CLIENT,
                             'ACCOUNT_MANAGEMENT_REJECT',
                             V_ACTION_DESC,
                             SYSDATE);
            ELSE
                RES := V_MESS;
            END IF;
        WHEN 'SEARCH_LIST_CONFIRMED'
        THEN
            V_EMP_NO := TRIM (SUBSTR (IN_DATA, 1, 20));

            OPEN RES_TABLE FOR
                  SELECT EMP_NO,
                         EMP_NAME,
                         DPT_NAME
                             DEPARTMENT,
                         EMAIL,
                         TO_CHAR (EDIT_TIME, 'YYYY/MM/DD HH24:MI:SS')
                             CONFIRMED_TIME,
                         'TRUE'
                             APPROVAL,
                         ''
                             REJECT,
                         ''
                             STATUS
                    FROM SFIS1.C_EMP
                   WHERE EMP_NO IN
                             (SELECT DISTINCT EMP_NO
                                FROM SFISM4.R_MES_LOG
                               WHERE     IP_CLIENT = V_EMP_NO
                                     AND PRG_NAME LIKE 'LIST_CONFIRM%'
                                     AND PRG_NAME > 'LIST_CONFIRM_0')
                ORDER BY EDIT_TIME DESC;

            RES := 'OK SEARCH_LIST_CONFIRMED';
        WHEN 'SEARCH_APPROVAL_HISTORY'
        THEN
            V_EMP_NO := TRIM (SUBSTR (IN_DATA, 1, 20));

            OPEN RES_TABLE FOR
                  SELECT    'MES'
                         || TO_CHAR (EDIT_TIME, 'YYMMDDHH24MI')
                         || RPAD (SUBSTR (EMP_NO, 2), 7, '1')    DOC_NO,
                         EMP_NO,
                         EMP_NAME,
                         DPT_NAME,
                         CASE
                             WHEN LOCK_STATUS = 0
                             THEN
                                 'Active'
                             WHEN LOCK_STATUS IN (1, 2, 3)
                             THEN
                                 'Waiting approval'
                             WHEN LOCK_STATUS = 4
                             THEN
                                 'Locked'
                             ELSE
                                 'Inactive'
                         END                                     AS STATUS
                    FROM (SELECT EMP_NO,
                                 EMP_NAME,
                                 DPT_NAME,
                                 EDIT_TIME,
                                 LOCK_STATUS
                            FROM SFIS1.C_EMP
                           WHERE EMP_NO NOT IN (SELECT EMP_NO FROM SFIS1.H_EMP)
                          UNION
                          SELECT EMP_NO,
                                 EMP_NAME,
                                 DPT_NAME,
                                 EDIT_TIME,
                                 '9'     LOCK_STATUS
                            FROM SFIS1.H_EMP
                           WHERE EMP_NO NOT IN (SELECT EMP_NO FROM SFIS1.C_EMP))
                   WHERE    EMP_NO = V_EMP_NO
                         OR (SELECT COUNT (*)
                               FROM SFIS1.C_EMP
                              WHERE EMP_NO = V_EMP_NO AND DPT_NAME LIKE '%IT%') >=
                            1
                ORDER BY DOC_NO DESC;

            RES := 'OK SEARCH_APPROVAL_HISTORY';
        WHEN 'SEARCH_IT_ENGINEER'
        THEN
            V_EMP_NO := TRIM (SUBSTR (IN_DATA, 1, 20));

            SELECT COUNT (*)
              INTO V_COUNT
              FROM SFIS1.C_EMP
             WHERE EMP_NO = V_EMP_NO AND LOCK_STATUS = '0';

            IF V_COUNT = 0
            THEN
                RES := 'Wrong Employee ID';

                RAISE V_EXIT;
            END IF;

            -- IF HAVE IT MANAGER CONFIG IN MES_CONFIG, GET LIST IT ENGINEER
            SELECT COUNT (*)
              INTO V_COUNT
              FROM SFIS1.C_MES_CONFIG
             WHERE     MES_TYPE = 'CLOUD_MES_WEB'
                   AND MENU_CODE = 'IT_MANAGER'
                   AND FUNCTION_NAME = V_EMP_NO;

            IF V_COUNT > 0
            THEN
                OPEN RES_TABLE FOR
                      SELECT EMP_NO, EMP_NAME
                        FROM SFIS1.C_EMP
                       WHERE     DPT_NAME = 'IT'
                             AND LOCK_STATUS = '0'
                             AND EMAIL IS NOT NULL
                             AND EMP_NO <> V_EMP_NO
                    ORDER BY EMP_NO;

                RES := 'OK_IS_IT_MANAGER';
            ELSE
                RES := 'OK SEARCH_IT_ENGINEER';
            END IF;
        ELSE
            RES := 'NO EVENT, PLEASE CALL IT CHECK!';
    END CASE;
EXCEPTION
    WHEN V_EXIT
    THEN
        ROLLBACK;
    WHEN OTHERS
    THEN
        RES :=
               'EXCEPTION AP.ACCOUNT_MANAGEMENT:'
            || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;

        ROLLBACK;
END;
/

