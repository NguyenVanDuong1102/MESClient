CREATE OR REPLACE PROCEDURE AP.ACCOUNT_SETTINGS (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     VARCHAR2,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    Q_IN_DATA       JSON;
    Q_EMP_NO        SFIS1.C_EMP.EMP_NO%TYPE;
    Q_EMP_NAME      SFIS1.C_EMP.EMP_NAME%TYPE;
    Q_EMAIL         SFIS1.C_EMP.EMAIL%TYPE;
    Q_DEPT          SFIS1.C_EMP.DPT_NAME%TYPE;

    Q_IP_CLIENT     SFISM4.R_MES_LOG.IP_CLIENT%TYPE;
    Q_ACTION        VARCHAR2 (50);
    Q_ACTION_DESC   SFISM4.R_MES_LOG.ACTION_DESC%TYPE;
    Q_COUNT         NUMBER;
    Q_EXIT          EXCEPTION;
BEGIN
    RES := 'NG';
    Q_IN_DATA := JSON (IN_DATA);

    OPEN RES_TABLE FOR
        SELECT 'ACCOUNT_SETTINGS NO TABLE RETURN' MESSAGE FROM DUAL;

    CASE IN_EVENT
        WHEN 'SEARCH'
        THEN
            Q_ACTION := JSON_EXT.GET_STRING (Q_IN_DATA, 'ACTION');

            CASE Q_ACTION
                WHEN 'GET_DATA_ACCOUNT'
                THEN
                    Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');

                    SELECT COUNT (*)
                      INTO Q_COUNT
                      FROM SFIS1.C_EMP
                     WHERE EMP_NO = Q_EMP_NO;

                    IF Q_COUNT = 0
                    THEN
                        RES := 'ACCOUNT DOES NOT EXISTS ON THE SYSTEM';
                        RAISE Q_EXIT;
                    ELSE
                        OPEN RES_TABLE FOR
                            SELECT EMP_NO,
                                   EMP_NAME,
                                   EMAIL,
                                   DPT_NAME,
                                   EDIT_EMP,
                                   TO_CHAR (EDIT_TIME,
                                            'YYYY/MM/DD HH24:MI:SS')    EDIT_TIME
                              FROM SFIS1.C_EMP
                             WHERE EMP_NO = Q_EMP_NO;
                    END IF;
                WHEN 'GET_NUMBER_LOGIN'
                THEN
                    Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');

                    OPEN RES_TABLE FOR
                          SELECT TO_CHAR (TIME, 'DD-MM')     AS "DAY",
                                 COUNT (TIME)                LOGIN_TIMES
                            FROM SFISM4.R_MES_LOG
                           WHERE     ACTION_TYPE = 'LOGIN'
                                 AND EMP_NO = Q_EMP_NO
                                 AND TIME BETWEEN SYSDATE - 6 AND SYSDATE
                        GROUP BY TO_CHAR (TIME, 'DD-MM')
                        ORDER BY TO_CHAR (TIME, 'DD-MM');
                WHEN 'GET_USAGE_MONTH'
                THEN
                    Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');

                    OPEN RES_TABLE FOR
                          SELECT ACTION_DESC NAME, COUNT (*) AS VALUE
                            FROM SFISM4.R_MES_LOG
                           WHERE     EMP_NO = Q_EMP_NO
                                 AND ACTION_TYPE = 'USAGE_STATISTICS'
                                 AND EXTRACT (YEAR FROM TIME) =
                                     EXTRACT (YEAR FROM SYSDATE)
                                 AND EXTRACT (MONTH FROM TIME) =
                                     EXTRACT (MONTH FROM SYSDATE)
                        GROUP BY ACTION_DESC
                        ORDER BY ACTION_DESC;
                WHEN 'GET_USAGE_YEAR'
                THEN
                    Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');

                    OPEN RES_TABLE FOR
                          SELECT TO_CHAR (TIME, 'MM')     AS NAME,
                                 COUNT (*)                AS VALUE
                            FROM SFISM4.R_MES_LOG
                           WHERE     EMP_NO = Q_EMP_NO
                                 AND ACTION_TYPE = 'USAGE_STATISTICS'
                                 AND EXTRACT (YEAR FROM TIME) =
                                     EXTRACT (YEAR FROM SYSDATE)
                        GROUP BY TO_CHAR (TIME, 'MM')
                        ORDER BY TO_CHAR (TIME, 'MM');
                WHEN 'GET_ONLINE_ACCOUNT'
                THEN
                    Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');

                    SELECT COUNT (DPT_NAME)
                      INTO Q_COUNT
                      FROM SFIS1.C_EMP
                     WHERE EMP_NO = Q_EMP_NO AND ROWNUM = 1;

                    IF Q_COUNT = 0
                    THEN
                        RES := 'YOU DONOT HAVE DEPARTMENT';
                        RAISE Q_EXIT;
                    ELSE
                        SELECT DPT_NAME
                          INTO Q_DEPT
                          FROM SFIS1.C_EMP
                         WHERE EMP_NO = Q_EMP_NO AND ROWNUM = 1;

                        OPEN RES_TABLE FOR
                            WITH
                                LOG_TABLE
                                AS
                                    (  SELECT B.EMP_NO,
                                              B.EMP_NAME,
                                              ACTION_TYPE,
                                              TO_CHAR (MAX (TIME),
                                                       'HH24:MI:SS')    LOG_TIME
                                         FROM SFISM4.R_MES_LOG A
                                              JOIN SFIS1.C_EMP B
                                                  ON A.EMP_NO = B.EMP_NO
                                        WHERE     DPT_NAME = Q_DEPT
                                              AND A.EMP_NO <> Q_EMP_NO
                                              AND (   ACTION_TYPE = 'LOGIN'
                                                   OR ACTION_TYPE = 'LOGOUT')
                                              AND TIME > SYSDATE - 1
                                     GROUP BY B.EMP_NO, B.EMP_NAME, ACTION_TYPE
                                     ORDER BY EMP_NO, MAX (TIME) DESC)
                            SELECT EMP_NO,
                                   EMP_NAME,
                                   ACTION_TYPE,
                                   LOG_TIME
                              FROM LOG_TABLE
                             WHERE (EMP_NO, LOG_TIME) IN
                                       (  SELECT EMP_NO,
                                                 MAX (LOG_TIME)    AS Last_Action_Time
                                            FROM LOG_TABLE
                                        GROUP BY EMP_NO);
                    END IF;
                WHEN 'GET_DEPT'
                THEN
                    Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');

                    OPEN RES_TABLE FOR
                        WITH
                            DEPARTMENT
                            AS
                                (SELECT DPT_NAME
                                   FROM SFIS1.C_EMP
                                  WHERE EMP_NO = Q_EMP_NO)
                          SELECT EMP_NO       EMP_NO,
                                 EMP_NAME     FULL_NAME,
                                 EMP_NAME,
                                 EMAIL
                            FROM C_EMP
                           WHERE     DPT_NAME =
                                     (SELECT DPT_NAME FROM DEPARTMENT)
                                 AND EMP_NO NOT LIKE '#%'
                                 AND EMP_NO NOT LIKE '*%'
                        ORDER BY EMP_NO;
                ELSE
                    RES := 'NO ACTION IN SEARCH EVENT, PLEASE CALL IT CHECK!';
                    RAISE Q_EXIT;
            END CASE;
        WHEN 'UPDATE_PROFILE_INFOR'
        THEN
            Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
            Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');
            Q_EMP_NAME := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NAME');
            Q_EMAIL := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMAIL');

            SELECT COUNT (*)
              INTO Q_COUNT
              FROM SFIS1.C_EMP
             WHERE EMP_NO = Q_EMP_NO;

            IF Q_COUNT = 0
            THEN
                RES := 'ACCOUNT DOES NOT EXISTS ON THE SYSTEM!';
                RAISE Q_EXIT;
            ELSE
                SELECT    EMP_NO
                       || ','
                       || EMP_NAME
                       || ','
                       || EMAIL
                  INTO Q_ACTION_DESC
                  FROM SFIS1.C_EMP
                 WHERE EMP_NO = Q_EMP_NO AND ROWNUM = 1;

                UPDATE SFIS1.C_EMP
                   SET EMP_NAME = Q_EMP_NAME,
                       EMAIL = Q_EMAIL,
                       EDIT_TIME = SYSDATE,
                       EDIT_EMP = Q_EMP_NO
                 WHERE EMP_NO = Q_EMP_NO;

                Q_ACTION_DESC :=
                       Q_ACTION_DESC
                    || '==>'
                    || Q_EMP_NO
                    || ','
                    || Q_EMP_NAME          
                    || ','
                    || Q_EMAIL;

                INSERT INTO SFISM4.R_MES_LOG (EMP_NO,
                                              PRG_NAME,
                                              IP_CLIENT,
                                              ACTION_TYPE,
                                              ACTION_DESC,
                                              TIME)
                     VALUES (Q_EMP_NO,
                             'CLOUD_MES_WEB',
                             Q_IP_CLIENT,
                             'ACCOUNT_SETTINGS_UPDATE_PROFILE',
                             Q_ACTION_DESC,
                             SYSDATE);
            END IF;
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
               'EXCEPTION AP.ACCOUNT_SETTINGS:'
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
                     'ACCOUNT_SETTINGS',
                     'DATA_JSON',
                     'JSON',
                     'USER TOOL',
                     SYSDATE,
                     SYS_CONTEXT ('USERENV', 'IP_ADDRESS'),
                     'IT001',
                     RES,
                     'IT',
                     'IT',
                     0,
                     0);
END;