CREATE OR REPLACE PROCEDURE SFIS1.MES_CORE (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     CLOB,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Created by Jackie Than 2023/09/16-------------------------
    Q_IN_DATA        JSON;
    Q_COUNT          NUMBER;
    Q_IP_CLIENT      VARCHAR2 (20 BYTE);
    Q_EMP_NO         VARCHAR2 (20 BYTE);
    Q_PWD            VARCHAR2 (100 BYTE);
    Q_MENU_TYPE      VARCHAR2 (100 BYTE);
    Q_MENU_CODE      VARCHAR2 (100 BYTE);
    Q_MENU_NAME      VARCHAR2 (100 BYTE);
    Q_FAVORITES      VARCHAR2 (100 BYTE);
    Q_APP_NAME       VARCHAR2 (100 BYTE);
    Q_MAC            VARCHAR2 (100 BYTE);
    Q_STATION_NAME   VARCHAR2 (100 BYTE);
    Q_EXIT           EXCEPTION;
BEGIN
    RES := 'ERROR';

    OPEN RES_TABLE FOR SELECT 'MES_CORE NO TABLE RETURN' MESSAGE FROM DUAL;

    IF IN_EVENT = 'LOGIN'
    THEN
        BEGIN
            Q_IN_DATA := JSON (IN_DATA);
            Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');
            Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
            Q_PWD := JSON_EXT.GET_STRING (Q_IN_DATA, 'PWD');
        EXCEPTION
            WHEN OTHERS
            THEN
                Q_IP_CLIENT := TRIM (SUBSTR (IN_DATA, 1, 20));
                Q_EMP_NO := TRIM (SUBSTR (IN_DATA, 21, 20));
                Q_PWD := TRIM (SUBSTR (IN_DATA, 41));
        END;

        IF Q_IP_CLIENT IS NULL
        THEN
            RES :=
                'IN_EVENT = LOGIN => IN_DATA NOT HAVE IP_CLIENT. PLEASE CALL IT CHECK!';
            RAISE Q_EXIT;
        END IF;

        IF Q_EMP_NO IS NULL
        THEN
            RES :=
                'IN_EVENT = LOGIN => IN_DATA NOT HAVE EMP_NO. PLEASE CALL IT CHECK!';
            RAISE Q_EXIT;
        END IF;

        IF Q_PWD IS NULL
        THEN
            RES :=
                'IN_EVENT = LOGIN => IN_DATA NOT HAVE PWD. PLEASE CALL IT CHECK!';
            RAISE Q_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM SFIS1.C_EMP
         WHERE     EMP_NO = Q_EMP_NO
               AND EMP_PASSWORD = SFIS1.HASH_PASSWORD (Q_PWD);

        IF Q_COUNT = 0
        THEN
            RES := 'USENAME OR PASSWORD INCORECT.';
            RAISE Q_EXIT;
        ELSE
            OPEN RES_TABLE FOR
                SELECT EMP_NO,
                       EMP_NAME,
                       Q_PWD     PWD,
                       EMAIL
                  FROM SFIS1.C_EMP
                 WHERE     EMP_NO = Q_EMP_NO
                       AND EMP_PASSWORD = SFIS1.HASH_PASSWORD (Q_PWD);

            INSERT INTO SFISM4.R_MES_LOG (EMP_NO,
                                          PRG_NAME,
                                          IP_CLIENT,
                                          ACTION_TYPE,
                                          TIME)
                 VALUES (Q_EMP_NO,
                         'CLOUD_MES_WEB',
                         Q_IP_CLIENT,
                         'LOGIN',
                         SYSDATE);
        END IF;
    ELSIF IN_EVENT = 'LOGIN_CMC_TERMINAL'
    THEN
        BEGIN
            Q_IN_DATA := JSON (IN_DATA);
            Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');
            Q_STATION_NAME := JSON_EXT.GET_STRING (Q_IN_DATA, 'STATION_NAME');
            Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
            Q_PWD := JSON_EXT.GET_STRING (Q_IN_DATA, 'PWD');
        EXCEPTION
            WHEN OTHERS
            THEN
                Q_IP_CLIENT := TRIM (SUBSTR (IN_DATA, 1, 20));
                Q_STATION_NAME := TRIM (SUBSTR (IN_DATA, 21, 100));
                Q_EMP_NO := TRIM (SUBSTR (IN_DATA, 121, 20));
                Q_PWD := TRIM (SUBSTR (IN_DATA, 141));
        END;

        IF Q_IP_CLIENT IS NULL
        THEN
            RES :=
                'IN_EVENT = LOGIN_CMC_TERMINAL => IN_DATA NOT HAVE IP_CLIENT. PLEASE CALL IT CHECK!';
            RAISE Q_EXIT;
        END IF;

        IF Q_STATION_NAME IS NULL
        THEN
            RES :=
                'IN_EVENT = LOGIN_CMC_TERMINAL => IN_DATA NOT HAVE STATION_NAME. PLEASE CALL IT CHECK!';
            RAISE Q_EXIT;
        END IF;

        IF Q_EMP_NO IS NULL
        THEN
            RES :=
                'IN_EVENT = LOGIN_CMC_TERMINAL => IN_DATA NOT HAVE EMP_NO. PLEASE CALL IT CHECK!';
            RAISE Q_EXIT;
        END IF;

        IF Q_PWD IS NULL
        THEN
            RES :=
                'IN_EVENT = LOGIN_CMC_TERMINAL => IN_DATA NOT HAVE PWD. PLEASE CALL IT CHECK!';
            RAISE Q_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM SFIS1.C_EMP
         WHERE EMP_NO = Q_EMP_NO;

        IF Q_COUNT = 0
        THEN
            RES := 'THE EMP_NO (' || Q_EMP_NO || ') NOT EXIST ON SFC SYSTEM.';
            RAISE Q_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM SFIS1.C_EMP
         WHERE     EMP_NO = Q_EMP_NO
               AND EMP_PASSWORD = SFIS1.HASH_PASSWORD (Q_PWD);

        IF Q_COUNT = 0
        THEN
            RES := 'PASSWORD INCORECT.';
            RAISE Q_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM SFIS1.C_EMP A, SFIS1.C_MES_PRIVILEGE B
         WHERE     A.EMP_NO = B.EMP_NO
               AND A.EMP_NO = Q_EMP_NO
               AND MENU_CODE = Q_STATION_NAME;

        IF Q_COUNT = 0
        THEN
            RES :=
                   'THE EMP_NO ('
                || Q_EMP_NO
                || ') DO NOT HAVE PRIVILEGE AT STATION ('
                || Q_STATION_NAME
                || ')';
            RAISE Q_EXIT;
        END IF;

        OPEN RES_TABLE FOR
            SELECT EMP_NO, EMP_NAME
              FROM SFIS1.C_EMP
             WHERE     EMP_NO = Q_EMP_NO
                   AND EMP_PASSWORD = SFIS1.HASH_PASSWORD (Q_PWD);

        INSERT INTO SFISM4.R_MES_LOG (EMP_NO,
                                      PRG_NAME,
                                      IP_CLIENT,
                                      ACTION_TYPE,
                                      ACTION_DESC,
                                      TIME)
             VALUES (Q_EMP_NO,
                     'CMC_TERMINAL',
                     Q_IP_CLIENT,
                     'LOGIN_CMC_TERMINAL',
                     Q_STATION_NAME,
                     SYSDATE);
    ELSIF IN_EVENT = 'LOGOUT'
    THEN
        BEGIN
            Q_IN_DATA := JSON (IN_DATA);
            Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');
            Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
        EXCEPTION
            WHEN OTHERS
            THEN
                Q_IP_CLIENT := TRIM (SUBSTR (IN_DATA, 1, 20));
                Q_EMP_NO := TRIM (SUBSTR (IN_DATA, 21));
        END;

        IF Q_IP_CLIENT IS NULL
        THEN
            RES :=
                'IN_EVENT = LOGOUT => IN_DATA NOT HAVE IP_CLIENT. PLEASE CALL IT CHECK!';
            RAISE Q_EXIT;
        END IF;

        IF Q_EMP_NO IS NULL
        THEN
            RES :=
                'IN_EVENT = LOGOUT => IN_DATA NOT HAVE EMP_NO. PLEASE CALL IT CHECK!';
            RAISE Q_EXIT;
        END IF;

        INSERT INTO SFISM4.R_MES_LOG (EMP_NO,
                                      PRG_NAME,
                                      IP_CLIENT,
                                      ACTION_TYPE,
                                      TIME)
             VALUES (Q_EMP_NO,
                     'CLOUD_MES_WEB',
                     Q_IP_CLIENT,
                     'LOGOUT',
                     SYSDATE);
    ELSIF IN_EVENT = 'GET_MENU'
    THEN
        BEGIN
            Q_IN_DATA := JSON (IN_DATA);
            Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
            Q_MENU_TYPE := JSON_EXT.GET_STRING (Q_IN_DATA, 'MENU_TYPE');
        EXCEPTION
            WHEN OTHERS
            THEN
                Q_EMP_NO := TRIM (SUBSTR (IN_DATA, 1, 20));
                Q_MENU_TYPE := TRIM (SUBSTR (IN_DATA, 21));
        END;

        IF Q_EMP_NO IS NULL
        THEN
            RES :=
                'IN_EVENT = GET_MENU => IN_DATA NOT HAVE EMP_NO. PLEASE CALL IT CHECK!';
            RAISE Q_EXIT;
        END IF;

        IF Q_MENU_TYPE IS NULL
        THEN
            RES :=
                'IN_EVENT = MENU_TYPE => IN_DATA NOT HAVE MENU_TYPE. PLEASE CALL IT CHECK!';
            RAISE Q_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM SFIS1.C_MES_MENU A, SFIS1.C_MES_PRIVILEGE B
         WHERE     FLAG = 'Y'
               AND A.MENU_CODE = B.MENU_CODE
               AND MENU_TYPE = Q_MENU_TYPE
               AND EMP_NO = Q_EMP_NO;

        IF Q_COUNT = 0
        THEN
            RES := 'YOU DO NOT HAVE PRIVILEGE ON MES SYSTEM.';
            RAISE Q_EXIT;
        END IF;

        OPEN RES_TABLE FOR
              SELECT DISTINCT A.MENU_CODE,
                              MENU_GROUP,
                              MENU_NAME,
                              MENU_PATH,
                              MENU_LEVEL,
                              MENU_SORT,
                              ICON,
                              BACKGROUND_COLOR,
                              FAVORITES
                FROM SFIS1.C_MES_MENU A, SFIS1.C_MES_PRIVILEGE B
               WHERE     FLAG = 'Y'
                     AND A.MENU_CODE = B.MENU_CODE
                     AND MENU_TYPE = Q_MENU_TYPE
                     AND EMP_NO = Q_EMP_NO
            ORDER BY MENU_GROUP, MENU_LEVEL, MENU_SORT;
    ELSIF IN_EVENT = 'MENU_FAVORITES'
    THEN
        BEGIN
            Q_IN_DATA := JSON (IN_DATA);
            Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');
            Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
            Q_FAVORITES := JSON_EXT.GET_STRING (Q_IN_DATA, 'FAVORITES');
            Q_MENU_CODE := JSON_EXT.GET_STRING (Q_IN_DATA, 'MENU_CODE');
        EXCEPTION
            WHEN OTHERS
            THEN
                Q_IP_CLIENT := TRIM (SUBSTR (IN_DATA, 1, 20));
                Q_EMP_NO := TRIM (SUBSTR (IN_DATA, 21, 20));
                Q_FAVORITES := TRIM (SUBSTR (IN_DATA, 41, 20));
                Q_MENU_CODE := TRIM (SUBSTR (IN_DATA, 61));
        END;

        IF Q_IP_CLIENT IS NULL
        THEN
            RES :=
                'IN_EVENT = MENU_FAVORITES => IN_DATA NOT HAVE IP_CLIENT. PLEASE CALL IT CHECK!';
            RAISE Q_EXIT;
        END IF;

        IF Q_EMP_NO IS NULL
        THEN
            RES :=
                'IN_EVENT = MENU_FAVORITES => IN_DATA NOT HAVE EMP_NO. PLEASE CALL IT CHECK!';
            RAISE Q_EXIT;
        END IF;

        IF Q_FAVORITES IS NULL
        THEN
            RES :=
                'IN_EVENT = MENU_FAVORITES => IN_DATA NOT HAVE FAVORITES. PLEASE CALL IT CHECK!';
            RAISE Q_EXIT;
        END IF;

        IF Q_MENU_CODE IS NULL
        THEN
            RES :=
                'IN_EVENT = MENU_FAVORITES => IN_DATA NOT HAVE MENU_CODE. PLEASE CALL IT CHECK!';
            RAISE Q_EXIT;
        END IF;

        UPDATE SFIS1.C_MES_PRIVILEGE
           SET FAVORITES = Q_FAVORITES, EDIT_TIME = SYSDATE
         WHERE EMP_NO = Q_EMP_NO AND MENU_CODE = Q_MENU_CODE;

        INSERT INTO SFISM4.R_MES_LOG (EMP_NO,
                                      PRG_NAME,
                                      IP_CLIENT,
                                      ACTION_TYPE,
                                      ACTION_DESC,
                                      TIME)
                 VALUES (
                            Q_EMP_NO,
                            'CLOUD_MES_WEB',
                            Q_IP_CLIENT,
                            DECODE (Q_FAVORITES,
                                    'Y', 'ADD MENU FAVORITES',
                                    'REMOVE MENU FAVORITES'),
                            'MENU_CODE: ' || Q_MENU_CODE,
                            SYSDATE);
    ELSIF IN_EVENT = 'USAGE_STATISTICS'
    THEN
        BEGIN
            Q_IN_DATA := JSON (IN_DATA);
            Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');
            Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
            Q_APP_NAME := JSON_EXT.GET_STRING (Q_IN_DATA, 'APP_NAME');
            Q_MENU_NAME := JSON_EXT.GET_STRING (Q_IN_DATA, 'MENU_NAME');
        EXCEPTION
            WHEN OTHERS
            THEN
                Q_IP_CLIENT := TRIM (SUBSTR (IN_DATA, 1, 20));
                Q_EMP_NO := TRIM (SUBSTR (IN_DATA, 21, 20));
                Q_APP_NAME := TRIM (SUBSTR (IN_DATA, 41, 20));
                Q_MENU_NAME := TRIM (SUBSTR (IN_DATA, 61));
        END;

        IF Q_IP_CLIENT IS NULL
        THEN
            RES :=
                'IN_EVENT = USAGE_STATISTICS => IN_DATA NOT HAVE IP_CLIENT. PLEASE CALL IT CHECK!';
            RAISE Q_EXIT;
        END IF;

        IF Q_EMP_NO IS NULL
        THEN
            RES :=
                'IN_EVENT = USAGE_STATISTICS => IN_DATA NOT HAVE EMP_NO. PLEASE CALL IT CHECK!';
            RAISE Q_EXIT;
        END IF;

        IF Q_APP_NAME IS NULL
        THEN
            RES :=
                'IN_EVENT = USAGE_STATISTICS => IN_DATA NOT HAVE APP_NAME. PLEASE CALL IT CHECK!';
            RAISE Q_EXIT;
        END IF;

        IF Q_MENU_NAME IS NULL
        THEN
            RES :=
                'IN_EVENT = USAGE_STATISTICS => IN_DATA NOT HAVE MENU_NAME. PLEASE CALL IT CHECK!';
            RAISE Q_EXIT;
        END IF;

        INSERT INTO SFISM4.R_MES_LOG (EMP_NO,
                                      PRG_NAME,
                                      IP_CLIENT,
                                      ACTION_TYPE,
                                      ACTION_DESC,
                                      TIME)
             VALUES (Q_EMP_NO,
                     Q_APP_NAME,
                     Q_IP_CLIENT,
                     IN_EVENT,
                     Q_MENU_NAME,
                     SYSDATE);
    ELSIF IN_EVENT = 'CHECK_SECURITY'
    THEN
        BEGIN
            Q_IN_DATA := JSON (IN_DATA);
            Q_MENU_TYPE := JSON_EXT.GET_STRING (Q_IN_DATA, 'MES_TYPE');
            Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');
        EXCEPTION
            WHEN OTHERS
            THEN
                Q_MENU_TYPE := TRIM (SUBSTR (IN_DATA, 1, 20));
                Q_IP_CLIENT := TRIM (SUBSTR (IN_DATA, 21));
        END;

        IF Q_MENU_TYPE IS NULL
        THEN
            RES :=
                'IN_EVENT = CHECK_SECURITY => IN_DATA NOT HAVE MES_TYPE. PLEASE CALL IT CHECK!';
            RAISE Q_EXIT;
        END IF;

        IF Q_IP_CLIENT IS NULL
        THEN
            Q_IP_CLIENT := 'LOGIN';
        END IF;

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM SFIS1.C_MES_CONFIG
         WHERE MENU_CODE = Q_IP_CLIENT AND FUNCTION_NAME = 'CHECK_SECURITY';

        IF Q_COUNT = 0
        THEN
            INSERT INTO SFIS1.C_MES_CONFIG (MES_TYPE,
                                            MENU_CODE,
                                            FUNCTION_NAME,
                                            FLAG,
                                            VALUE1,
                                            VALUE2,
                                            VALUE3,
                                            EDIT_EMP,
                                            EDIT_TIME)
                 VALUES (Q_MENU_TYPE,
                         Q_IP_CLIENT,
                         'CHECK_SECURITY',
                         'Y',
                         NULL,
                         NULL,
                         NULL,
                         'MES_CORE',
                         SYSDATE);

            COMMIT;
        END IF;

        IF Q_MENU_TYPE = 'WEB'
        THEN
            SELECT COUNT (*)
              INTO Q_COUNT
              FROM SFIS1.C_MES_CONFIG
             WHERE     MENU_CODE = Q_IP_CLIENT
                   AND FUNCTION_NAME = 'CHECK_SECURITY'
                   AND FLAG = 'Y'
                   AND (MES_TYPE = Q_MENU_TYPE OR MES_TYPE = 'ALL')
                   AND EDIT_TIME < SYSDATE;
        ELSE
            SELECT COUNT (*)
              INTO Q_COUNT
              FROM SFIS1.C_MES_CONFIG
             WHERE     MENU_CODE = Q_IP_CLIENT
                   AND FUNCTION_NAME = 'CHECK_SECURITY'
                   AND FLAG = 'Y'
                   AND (MES_TYPE = Q_MENU_TYPE OR MES_TYPE = 'ALL')
                   AND EDIT_TIME < SYSDATE;
        END IF;

        IF Q_COUNT = 0
        THEN
            RES := 'DO NOT NEED CHECK SECURITY.';
            RAISE Q_EXIT;
        END IF;
    ELSIF IN_EVENT = 'CHECK_MAC'
    THEN
        BEGIN
            Q_IN_DATA := JSON (IN_DATA);
            Q_MAC := JSON_EXT.GET_STRING (Q_IN_DATA, 'MAC');
            Q_MENU_TYPE := JSON_EXT.GET_STRING (Q_IN_DATA, 'MES_TYPE');
        EXCEPTION
            WHEN OTHERS
            THEN
                Q_MAC := TRIM (SUBSTR (IN_DATA, 1, 20));
                Q_MENU_TYPE := TRIM (SUBSTR (IN_DATA, 21));
        END;

        IF Q_MAC IS NULL
        THEN
            RES :=
                'IN_EVENT = CHECK_MAC => IN_DATA NOT HAVE MAC. PLEASE CALL IT CHECK!';
            RAISE Q_EXIT;
        END IF;

        IF Q_MENU_TYPE IS NULL
        THEN
            RES :=
                'IN_EVENT = CHECK_SECURITY => IN_DATA NOT HAVE MES_TYPE. PLEASE CALL IT CHECK!';
            RAISE Q_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM SFIS1.C_MES_CONFIG
         WHERE     MENU_CODE = 'MAC'
               AND FUNCTION_NAME = Q_MAC
               AND FLAG = 'Y'
               AND (MES_TYPE = Q_MENU_TYPE OR MES_TYPE = 'ALL');

        IF Q_COUNT = 0
        THEN
            RES :=
                   'THIS MAC ('
                || Q_MAC
                || ') NOT CONFIG ON MES SYSTEM. PLEASE SEND MAIL MAC INFO TO IT!';
            RAISE Q_EXIT;
        END IF;
    ELSE
        RES := 'IN_EVENT NOT EXIST. PLEASE CALL IT CHECK!';
        RAISE Q_EXIT;
    END IF;

    RES := 'OK ' || IN_EVENT;

    COMMIT;
EXCEPTION
    WHEN Q_EXIT
    THEN
        ROLLBACK;
    WHEN OTHERS
    THEN
        RES :=
               'EXCEPTION SFIS1.MES_CORE:'
            || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
        ROLLBACK;
END;
/

