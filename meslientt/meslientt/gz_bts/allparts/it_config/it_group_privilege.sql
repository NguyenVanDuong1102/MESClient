CREATE OR REPLACE PROCEDURE AP.IT_GROUP_PRIVILEGE (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     VARCHAR2,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------CREATE BY HIEU BUI 2025/04/09--------------------------
    Q_IN_DATA             JSON;
    Q_COUNT               NUMBER;
    Q_ACTION              VARCHAR2 (20 BYTE);
    Q_ROWID               VARCHAR2 (30 BYTE);
    Q_EMP_NO              VARCHAR2 (20 BYTE);
    Q_EMP_ADD             VARCHAR2 (20 BYTE);
    Q_IP_CLIENT           VARCHAR2 (50 BYTE);
    Q_ACTION_DESC         SFISM4.R_MES_LOG.ACTION_DESC%TYPE;
    Q_ACTION_TYPE         SFISM4.R_MES_LOG.ACTION_TYPE%TYPE;
    Q_MES_TYPE            SFIS1.C_MES_CONFIG.MES_TYPE%TYPE;
    Q_IP_ADD              SFIS1.C_MES_CONFIG.MENU_CODE%TYPE;
    Q_MENU_CODE           SFIS1.C_MES_MENU.MENU_CODE%TYPE;
    H_GROUP_NAME          SFIS1.C_MES_CONFIG.MENU_CODE%TYPE;
    H_BU                  SFIS1.C_MES_CONFIG.MENU_CODE%TYPE;
    H_ROLE                SFIS1.C_MES_CONFIG.VALUE1%TYPE;

    Q_PERMISSION_INSERT   CLOB;
    Q_PERMISSION_DELETE   CLOB;
    Q_EXIT                EXCEPTION;
BEGIN
    RES := 'NG';

    Q_IN_DATA := Json (IN_DATA);

    OPEN RES_TABLE FOR SELECT 'NO TABLE RETURN' MESSAGE FROM DUAL;

    IF IN_EVENT = 'SEARCH'
    THEN
        Q_ACTION := JSON_EXT.Get_string (Q_IN_DATA, 'ACTION');

        IF Q_ACTION IS NULL
        THEN
            RES :=
                'IN_EVENT = IT_SECURITY_SEARCH => IN_DATA DO NOT HAVE ACTION. PLEASE CALL IT CHECK!';

            RAISE Q_EXIT;
        ELSIF Q_ACTION = 'ALL'
        THEN
            OPEN RES_TABLE FOR
                SELECT ROWIDTOCHAR (A.ROWID)                           ACTION,
                       MENU_CODE                                       GROUP_NAME,
                       FUNCTION_NAME                                   BU,
                       EDIT_EMP,
                       TO_CHAR (EDIT_TIME, 'DD/MM/YYYY HH24:MI:SS')    EDIT_TIME
                  FROM SFIS1.C_MES_CONFIG A
                 WHERE MES_TYPE = 'GROUP_PRIVILEGE';
        ELSIF Q_ACTION = 'BU'
        THEN
            OPEN RES_TABLE FOR SELECT DISTINCT FUNCTION_NAME
                                 FROM SFIS1.C_MES_CONFIG A
                                WHERE MES_TYPE = 'GROUP_PRIVILEGE';
        ELSIF Q_ACTION = 'ROWID_PRIVILEGE'
        THEN
            Q_ROWID := JSON_EXT.Get_string (Q_IN_DATA, 'ROWID');

            SELECT COUNT (*)
              INTO Q_COUNT
              FROM SFIS1.C_MES_CONFIG
             WHERE ROWID = Q_ROWID;

            IF Q_COUNT > 0
            THEN
                SELECT MENU_CODE
                  INTO H_GROUP_NAME
                  FROM SFIS1.C_MES_CONFIG
                 WHERE ROWID = Q_ROWID;

                OPEN RES_TABLE FOR
                      SELECT *
                        FROM (WITH
                                  PRIVILEGE_DATA
                                  AS
                                      (SELECT DISTINCT MENU_CODE
                                         FROM SFIS1.C_MES_PRIVILEGE
                                        WHERE EMP_NO = H_GROUP_NAME),
                                  PRIVILEGE_STATION
                                  AS
                                      (SELECT DISTINCT
                                              FUNCTION_NAME     MENU_CODE
                                         FROM SFIS1.C_MES_CONFIG
                                        WHERE     MES_TYPE = 'TERMINAL'
                                              AND MENU_CODE = 'STATION_NAME'
                                              AND FLAG = 'Y'),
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
                                    FROM OTHER_MENU_CODE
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
                                    FROM PRIVILEGE_STATION)
                    ORDER BY MENU_TYPE,
                             MENU_GROUP,
                             MENU_LEVEL,
                             MENU_SORT,
                             MENU_CODE;

                RES := 'OK SEARCH_ALL_PRIVILEGE';
            ELSE
                RES := 'ROWID IS INCORECT. PLEASE CHECK!';
                RAISE Q_EXIT;
            END IF;
        ELSE
            RES := 'IN EVENT SEARCH: NO ACTION VALID! CALL IT CHECK!';
            RAISE Q_EXIT;
        END IF;

        RES := 'OK SEARCH ' || Q_ACTION;
    ELSIF IN_EVENT = 'INSERT'
    THEN
        Q_EMP_NO := JSON_EXT.Get_string (Q_IN_DATA, 'EMP_NO');

        H_BU := JSON_EXT.Get_string (Q_IN_DATA, 'BU');

        H_ROLE := JSON_EXT.Get_string (Q_IN_DATA, 'ROLE');

        Q_IP_CLIENT := JSON_EXT.Get_string (Q_IN_DATA, 'IP_CLIENT');

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM SFIS1.C_MES_CONFIG
         WHERE     FUNCTION_NAME = H_BU
               AND VALUE1 = H_ROLE
               AND MES_TYPE = 'GROUP_PRIVILEGE';

        IF (Q_COUNT > 0)
        THEN
            RES := 'THIS ROLE ALREADY EXIST!';
            RAISE Q_EXIT;
        END IF;

        CASE H_ROLE
            WHEN '0'
            THEN
                H_GROUP_NAME := H_BU || ' OP';
            WHEN '1'
            THEN
                H_GROUP_NAME := H_BU || ' Engineer';
            WHEN '2'
            THEN
                H_GROUP_NAME := H_BU || ' Leader';
            WHEN '3'
            THEN
                H_GROUP_NAME := H_BU || ' Manager';
        END CASE;

        INSERT INTO SFIS1.C_MES_CONFIG
             VALUES ('GROUP_PRIVILEGE',
                     H_GROUP_NAME,
                     H_BU,
                     'Y',
                     H_ROLE,
                     '',
                     '',
                     Q_EMP_NO,
                     SYSDATE);

        Q_ACTION_DESC := H_BU || ';' || H_GROUP_NAME || ';' || H_ROLE;

        INSERT INTO SFISM4.R_MES_LOG (EMP_NO,
                                      PRG_NAME,
                                      IP_CLIENT,
                                      ACTION_TYPE,
                                      ACTION_DESC,
                                      TIME)
             VALUES (Q_EMP_NO,
                     'CLOUD_MES_WEB',
                     Q_IP_CLIENT,
                     'IT_GROUP_PRIVILEGE_ADD_ROLE',
                     Q_ACTION_DESC,
                     SYSDATE);

        RES := 'OK ADD CHECK SECURITY FOR ' || Q_MES_TYPE || '-' || Q_IP_ADD;
    ELSIF IN_EVENT = 'MODIFY'
    THEN
        Q_ROWID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROWID');
        Q_PERMISSION_INSERT :=
            JSON_EXT.GET_STRING (Q_IN_DATA, 'PERMISSION_INSERT');
        Q_PERMISSION_DELETE :=
            JSON_EXT.GET_STRING (Q_IN_DATA, 'PERMISSION_DELETE');
        Q_EMP_ADD := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
        Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');
        RES := 'STOP';


        SELECT COUNT (*)
          INTO Q_COUNT
          FROM SFIS1.C_MES_CONFIG
         WHERE ROWID = Q_ROWID;

        IF Q_COUNT > 0
        THEN
            SELECT MENU_CODE
              INTO Q_EMP_NO
              FROM SFIS1.C_MES_CONFIG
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
                                         Q_EMP_ADD);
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
                RES := 'OK MODIFY PRIVILEGE SUCCESSFUL';
            END IF;
        ELSE
            RES := 'WRONG ROWID IN C_EMP TABLE';
        END IF;
    ELSIF IN_EVENT = 'DELETE'
    THEN
        Q_ROWID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROWID');
        Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
        Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM SFIS1.C_MES_CONFIG
         WHERE ROWID = Q_ROWID;

        IF Q_COUNT = 0
        THEN
            RES := 'ROWID IS INVALID! PLS CHECK';
            RAISE Q_EXIT;
        END IF;

        SELECT MENU_CODE || ';' || FUNCTION_NAME
          INTO Q_ACTION_DESC
          FROM SFIS1.C_MES_CONFIG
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
                     'IT_GROUP_PRIVILEGE_DELETE_ROLE',
                     Q_ACTION_DESC,
                     SYSDATE);

        DELETE FROM SFIS1.C_MES_CONFIG
              WHERE ROWID = Q_ROWID;
        RES := 'OK DELETE ROLE';       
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
            'EXCEPTION AP.IT_SYSTEM:' || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;

        ROLLBACK;
END;
/
