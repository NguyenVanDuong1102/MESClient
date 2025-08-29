CREATE OR REPLACE PROCEDURE AP.LOGIN_REGISTRATION (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     VARCHAR2,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
    IS
    Q_IN_DATA             JSON;
    Q_ACTION              VARCHAR (50);

    Q_EMP_NO              SFIS1.C_EMP.EMP_NO%TYPE;
    Q_ID_MANAGER          SFIS1.C_EMP.EMP_NO%TYPE;
    Q_PASSWORD            SFIS1.C_EMP.EMP_PASSWORD%TYPE;
    Q_EMP_NAME            SFIS1.C_EMP.EMP_NAME%TYPE;
    Q_NAME_MANAGER        SFIS1.C_EMP.EMP_NAME%TYPE;
    Q_EMAIL               SFIS1.C_EMP.EMAIL%TYPE;
    Q_EMAIL_MANAGER       SFIS1.C_EMP.EMAIL%TYPE;
    Q_DEPARTMENT          SFIS1.C_EMP.DPT_NAME%TYPE;
    Q_PERMISSION          VARCHAR2 (100);
    Q_MAIL_ID             SFISM4.R_MAIL_AUTO.MAIL_ID%TYPE;
    Q_MAIL_TO             SFISM4.R_MAIL_AUTO.MAIL_TO%TYPE;
    Q_MAIL_CC             SFISM4.R_MAIL_AUTO.MAIL_CC%TYPE;
    Q_MAIL_SUBJECT        SFISM4.R_MAIL_AUTO.MAIL_SUBJECT%TYPE;
    Q_MAIL_CONTENT_TEXT   SFISM4.R_MAIL_AUTO.MAIL_CONTENT_TEXT%TYPE;
    Q_MAIL_CONTENT_HTML   SFISM4.R_MAIL_AUTO.MAIL_CONTENT_HTML%TYPE;
    Q_MENU_CODE           SFIS1.C_MES_PRIVILEGE.MENU_CODE%TYPE;
    Q_NOTE                VARCHAR2 (300);

    Q_IP_CLIENT           SFISM4.R_MES_LOG.IP_CLIENT%TYPE;
    Q_ACTION_DESC         SFISM4.R_MES_LOG.ACTION_DESC%TYPE;
    Q_COUNT               NUMBER;
    Q_EXIT                EXCEPTION;
/***************************CREATED BY NCT***************************/
BEGIN
    RES := 'NG';
    Q_IN_DATA := JSON (IN_DATA);
    Q_MAIL_TO := 'cpe-vnit-bts@mail.foxconn.com';
    Q_MAIL_CC := '';

    OPEN RES_TABLE FOR
        SELECT 'LOGIN_REGISTRATION NO TABLE RETURN' MESSAGE FROM DUAL;

    CASE IN_EVENT
        WHEN 'SEARCH'
            THEN
                Q_ACTION := JSON_EXT.GET_STRING (Q_IN_DATA, 'ACTION');

                IF Q_ACTION = 'SEARCH_PERMISSION'
                THEN
                    Q_DEPARTMENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'DEPARTMENT');

                    SELECT COUNT (*)
                    INTO Q_COUNT
                    FROM SFIS1.C_MES_CONFIG
                    WHERE     FUNCTION_NAME = Q_DEPARTMENT
                      AND MES_TYPE = 'GROUP_PRIVILEGE'
                      AND FLAG = 'Y';

                    IF Q_COUNT = 0 -- If dpt doesn't exist in config, get Other OP permission
                    THEN
                        Q_DEPARTMENT := 'OTHERS';
                    END IF;

                    OPEN RES_TABLE FOR
                        SELECT MENU_CODE, FUNCTION_NAME
                        FROM SFIS1.C_MES_CONFIG
                        WHERE     FUNCTION_NAME = Q_DEPARTMENT
                          AND MES_TYPE = 'GROUP_PRIVILEGE'
                          AND FLAG = 'Y'
                        ORDER BY VALUE1;
                ELSIF Q_ACTION = 'ALL_ACCOUNT'
                THEN
                    OPEN RES_TABLE FOR SELECT DISTINCT EMP_NO
                                       FROM SFIS1.C_EMP
                                       WHERE LOCK_STATUS = '0';
                ELSE
                    RES := 'NO ACTION, PLEASE CALL IT CHECK!';
                    RAISE Q_EXIT;
                END IF;
        WHEN 'CREATE_ACCOUNT'
            THEN
                Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
                Q_PASSWORD := JSON_EXT.GET_STRING (Q_IN_DATA, 'PASSWORD');
                Q_EMP_NAME := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NAME');
                Q_EMAIL := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMAIL');
                Q_DEPARTMENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'DEPARTMENT');
                Q_PERMISSION := JSON_EXT.GET_STRING (Q_IN_DATA, 'PERMISSION');
                Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');
                Q_ID_MANAGER := JSON_EXT.GET_STRING (Q_IN_DATA, 'ID_MANAGER');
                Q_EMAIL_MANAGER :=
                        JSON_EXT.GET_STRING (Q_IN_DATA, 'EMAIL_MANAGER');
                Q_NAME_MANAGER := JSON_EXT.GET_STRING (Q_IN_DATA, 'NAME_MANAGER');
                Q_NOTE := JSON_EXT.GET_STRING (Q_IN_DATA, 'NOTE');

                --CHECK EXIST ACCOUNT
                SELECT COUNT (*)
                INTO Q_COUNT
                FROM SFIS1.C_EMP
                WHERE EMP_NO = Q_EMP_NO;

                IF Q_COUNT > 0
                THEN
                    RES := 'ACCOUNT ALREADY EXISTED ON THE SYSTEM';
                    RAISE Q_EXIT;
                ELSE
                    --DELETE OLD DATA TO ADD NEW ROLE IN AMS---MODIFIED BY NCT-05/07/2024
                    DELETE SFIS1.R_USER_APPLY_RECORD
                    WHERE EMP_NO = Q_EMP_NO;

                    INSERT INTO SFIS1.C_EMP
                    VALUES (Q_EMP_NO,
                            Q_EMP_NAME,
                            Q_DEPARTMENT,
                            SFIS1.HASH_PASSWORD (Q_PASSWORD),
                            Q_EMAIL,
                            SYSDATE,
                            Q_EMP_NO,
                            NULL,
                            NULL,
                            '3',
                            Q_PERMISSION,
                            Q_ID_MANAGER);



                    INSERT INTO SFISM4.R_MES_LOG (EMP_NO,
                                                  PRG_NAME,
                                                  IP_CLIENT,
                                                  ACTION_TYPE,
                                                  ACTION_DESC,
                                                  TIME)
                    VALUES (Q_EMP_NO,
                            'CLOUD_MES_WEB',
                            Q_IP_CLIENT,
                            'LOGIN_REGISTRATION',
                            Q_PERMISSION,
                            SYSDATE);

                    INSERT INTO SFISM4.R_MES_LOG (EMP_NO,
                                                  PRG_NAME,
                                                  IP_CLIENT,
                                                  ACTION_TYPE,
                                                  ACTION_DESC,
                                                  TIME)
                    VALUES (Q_EMP_NO,
                            'LIST_CONFIRM_0',
                            Q_EMP_NO,
                            'APPROVED',
                            Q_NOTE,
                            SYSDATE);

                    INSERT INTO SFISM4.R_MES_LOG (EMP_NO,
                                                  PRG_NAME,
                                                  IP_CLIENT,
                                                  ACTION_TYPE,
                                                  ACTION_DESC,
                                                  TIME)
                    VALUES (Q_EMP_NO,
                            'LIST_CONFIRM_1',
                            Q_ID_MANAGER,
                            'WAITING',
                            NULL,
                            NULL);

                    INSERT INTO SFISM4.R_MES_LOG (EMP_NO,
                                                  PRG_NAME,
                                                  IP_CLIENT,
                                                  ACTION_TYPE,
                                                  ACTION_DESC,
                                                  TIME)
                    VALUES (Q_EMP_NO,
                            'LIST_CONFIRM_2',
                            'V0980352',
                            'WAITING',
                            NULL,
                            NULL);

                    INSERT INTO SFISM4.R_MES_LOG (EMP_NO,
                                                  PRG_NAME,
                                                  IP_CLIENT,
                                                  ACTION_TYPE,
                                                  ACTION_DESC,
                                                  TIME)
                    VALUES (Q_EMP_NO,
                            'LIST_CONFIRM_3',
                            'V1061831',
                            'WAITING',
                            NULL,
                            NULL);

                    -- SEND MAIL TO USER'S MANAGER
                    Q_MAIL_ID :=
                            TO_CHAR (SYSDATE, 'YYYYMMDDHH24MI')
                                || TO_CHAR ((EXTRACT (SECOND FROM SYSTIMESTAMP) * 1000));
                    Q_MAIL_SUBJECT :=
                            '[REGISTER ACCOUNT] New Account: '
                                || Q_EMP_NO
                                || ' has been registered, waiting for approve';
                    Q_MAIL_CONTENT_TEXT := '';
                    Q_MAIL_CONTENT_HTML :=
                            '<html>
     <head>
     </head>
     <body>
         <p>Dear '
                                || Q_NAME_MANAGER
                                || ',<br /><br />
        Please confirm new account on SFC system. Information as table below: <br />
    </p>
    <table align=''middle'' bgColor=''white'' style=''border-collapse:collapse''>
        <thead bgColor=teal style='' color: black;''>
            <tr align=''middle'' style=''color: black; font: bold 18px aria; padding: auto; border: 1px solid black;''>
                <td width=auto style=''color: black; font: bold 18px aria; padding: auto; border: 1px solid black;''><b>EMP_NO</b></td>
                <td width=auto style=''color: black; font: bold 18px aria; padding: auto; border: 1px solid black;''><b>FULL NAME</b></td>
                <td width=auto style=''color: black; font: bold 18px aria; padding: auto; border: 1px solid black;''><b>EMAIL</b></td>
                <td width=auto style=''color: black; font: bold 18px aria; padding: auto; border: 1px solid black;''><b>DEPARTMENT</b></td>
                <td width=auto style=''color: black; font: bold 18px aria; padding: auto; border: 1px solid black;''><b>PERMISSION GROUP</b></td>
            </tr>
        </thead>
        <tbody>
            <tr align=''middle'' style=''font: 16px aria;''>
                <td width=auto style=''border:1px solid black''>'
                                || Q_EMP_NO
                                || '</td>
                <td width=auto style=''border:1px solid black''>'
                                || Q_EMP_NAME
                                || '</td>
                <td width=auto style=''border:1px solid black''>'
                                || Q_EMAIL
                                || '</td>
                <td width=auto style=''border:1px solid black''>'
                                || Q_DEPARTMENT
                                || '</td>
                <td width=auto style=''border:1px solid black''>'
                                || Q_PERMISSION
                                || '</td>
            </tr>
        </tbody>
    </table>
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
                            Q_EMAIL_MANAGER,
                            Q_MAIL_CC,
                            Q_MAIL_SUBJECT,
                            Q_MAIL_CONTENT_TEXT,
                            Q_MAIL_CONTENT_HTML,
                            'IT_',
                            '0',
                            SYSDATE,
                            'LOGIN_REGISTRATION');
                END IF;
        WHEN 'CHECK_REGISTER'
            THEN
                Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');

                --DELETE CONFIRMATION HIS IF ACCOUNT HAS BEEN DELETED IN C_EMP
                SELECT COUNT (*)
                INTO Q_COUNT
                FROM SFIS1.C_EMP
                WHERE EMP_NO = Q_EMP_NO;

                IF Q_COUNT = 0
                THEN
                    DELETE SFISM4.R_MES_LOG
                    WHERE EMP_NO = Q_EMP_NO AND PRG_NAME LIKE 'LIST_CONFIRM%';

                    COMMIT;
                END IF;

                SELECT COUNT (*)
                INTO Q_COUNT
                FROM SFIS1.C_EMP  A
                         JOIN SFISM4.R_MES_LOG B ON A.EMP_NO = B.EMP_NO
                WHERE A.EMP_NO = Q_EMP_NO AND B.PRG_NAME LIKE 'LIST_CONFIRM%';

                IF Q_COUNT = 0
                THEN
                    RES := 'NEVER REGISTERED AN ACCOUNT';
                    RAISE Q_EXIT;
                END IF;
        WHEN 'SEARCH_ACCOUNT_INFOR'
            THEN
                Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');

                SELECT COUNT (*)
                INTO Q_COUNT
                FROM SFIS1.C_EMP
                WHERE EMP_NO = Q_EMP_NO;

                IF Q_COUNT = 0
                THEN
                    RES := 'Wrong employee ID';
                    RAISE Q_EXIT;
                END IF;

                OPEN RES_TABLE FOR
                    SELECT A.EMP_NO,
                           A.EMP_NAME,
                           A.EMP_PASSWORD,
                           A.DPT_NAME,
                           A.EMAIL,
                           B.ACTION_DESC     PER_GROUP,
                           C.ACTION_DESC     NOTE
                    FROM SFIS1.C_EMP  A
                             JOIN SFISM4.R_MES_LOG B ON A.EMP_NO = B.EMP_NO
                             JOIN SFISM4.R_MES_LOG C ON A.EMP_NO = C.EMP_NO
                    WHERE     A.EMP_NO = Q_EMP_NO
                      AND C.PRG_NAME = 'LIST_CONFIRM_0'
                      AND B.ACTION_TYPE = 'LOGIN_REGISTRATION'
                      AND B.TIME =
                          (SELECT MAX (TIME)
                           FROM SFISM4.R_MES_LOG
                           WHERE     EMP_NO = A.EMP_NO
                             AND ACTION_TYPE = 'LOGIN_REGISTRATION');

                RES := 'OK SEARCH_ACCOUNT_INFOR';
        WHEN 'SEARCH_CONFIRMATION_HIS'
            THEN
                Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');

                SELECT COUNT (*)
                INTO Q_COUNT
                FROM SFIS1.C_EMP
                WHERE EMP_NO = Q_EMP_NO;

                IF Q_COUNT = 0
                THEN
                    RES := 'Wrong employee ID';
                    RAISE Q_EXIT;
                END IF;

                SELECT COUNT (*)
                INTO Q_COUNT
                FROM SFISM4.R_MES_LOG
                WHERE EMP_NO = Q_EMP_NO AND PRG_NAME LIKE 'LIST_CONFIRM%';

                IF Q_COUNT < 4  --Khong co luu trinh ky hoac luu trinh ky bi thieu
                THEN
                    RES := 'Cannot find confirmation history';
                    RAISE Q_EXIT;
                END IF;

                OPEN RES_TABLE FOR
                    SELECT CASE A.PRG_NAME
                               WHEN 'LIST_CONFIRM_0' THEN 'User submit request'
                               WHEN 'LIST_CONFIRM_1' THEN 'Manager approve'
                               WHEN 'LIST_CONFIRM_2' THEN 'IT Manager approve'
                               ELSE 'IT Engineer approve'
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
                             JOIN SFIS1.C_EMP B ON A.IP_CLIENT = B.EMP_NO
                    WHERE     A.EMP_NO = Q_EMP_NO
                      AND A.PRG_NAME LIKE 'LIST_CONFIRM%'
                    ORDER BY A.PRG_NAME;

                RES := 'OK SEARCH_CONFIRMATION_HIS';
        WHEN 'SEARCH_ALL_DEPT'
            THEN
                OPEN RES_TABLE FOR
                    SELECT DISTINCT FUNCTION_NAME     DEPT
                    FROM SFIS1.C_MES_CONFIG
                    WHERE     MES_TYPE = 'GROUP_PRIVILEGE'
                      AND FLAG = 'Y'
                      AND FUNCTION_NAME <> 'OTHERS'
                    ORDER BY FUNCTION_NAME;
        WHEN 'CHECK_EXISTED_ACCOUNT'
            THEN
                Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');

                SELECT COUNT (*)
                INTO Q_COUNT
                FROM SFIS1.C_EMP
                WHERE EMP_NO = Q_EMP_NO AND LOCK_STATUS = '0';

                IF Q_COUNT > 0
                THEN
                    RES :=
                            'This account has been registered. Please login to use website Cloud MES 3.0!';
                    RAISE Q_EXIT;
                END IF;
        WHEN 'RESUBMIT'
            THEN
                Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
                Q_EMP_NAME := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NAME');
                Q_EMAIL := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMAIL');
                Q_DEPARTMENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'DEPARTMENT');
                Q_PERMISSION := JSON_EXT.GET_STRING (Q_IN_DATA, 'PERMISSION');
                Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');
                Q_NOTE := JSON_EXT.GET_STRING (Q_IN_DATA, 'NOTE');

                --CHO KY LAI TU DAU

                -- GET ACCOUNT REJECT
                SELECT COUNT (*)
                INTO Q_COUNT
                FROM SFISM4.R_MES_LOG
                WHERE     EMP_NO = Q_EMP_NO
                  AND PRG_NAME LIKE 'LIST_CONFIRM%'
                  AND ACTION_TYPE = 'REJECTED';
        ELSE
            RES := 'NO EVENT, PLEASE CALL IT CHECK!';
            RAISE Q_EXIT;
        END CASE;

    RES := 'OK ' || IN_EVENT;
EXCEPTION
    WHEN Q_EXIT
        THEN
            ROLLBACK;
    WHEN OTHERS
        THEN
            RES :=
                    'EXCEPTION AP.LOGIN_REGISTRATION:'
                        || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
            ROLLBACK;
END;
/