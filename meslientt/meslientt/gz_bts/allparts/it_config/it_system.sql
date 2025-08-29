CREATE OR REPLACE PROCEDURE MES1.IT_SYSTEM (IN_EVENT    IN     VARCHAR2,
                                            IN_DATA     IN     VARCHAR2,
                                            RES            OUT VARCHAR2,
                                            RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Create by Jackie Than 2023/09/16--------------------------
    Q_IN_DATA            JSON;
    Q_COUNT              NUMBER;
    Q_ACTION             VARCHAR2 (20 BYTE);
    Q_ROWID              VARCHAR2 (20 BYTE);
    Q_EMP_NO             VARCHAR2 (20 BYTE);
    Q_IP_CLIENT          VARCHAR2 (50 BYTE);
    Q_ACTION_DESC        MES4.R_MES_LOG.ACTION_DESC%TYPE;
    Q_MENU_TYPE          MES1.C_MES_MENU.MENU_TYPE%TYPE;
    Q_MENU_CODE          MES1.C_MES_MENU.MENU_CODE%TYPE;
    Q_MENU_GROUP         MES1.C_MES_MENU.MENU_GROUP%TYPE;
    Q_MENU_NAME          MES1.C_MES_MENU.MENU_NAME%TYPE;
    Q_MENU_PATH          MES1.C_MES_MENU.MENU_PATH%TYPE;
    Q_DESCRIPTION        MES1.C_MES_MENU.DESCRIPTION%TYPE;
    Q_MENU_LEVEL         MES1.C_MES_MENU.MENU_LEVEL%TYPE;
    Q_MENU_SORT          MES1.C_MES_MENU.MENU_SORT%TYPE;
    Q_FLAG               MES1.C_MES_MENU.FLAG%TYPE;
    Q_ICON               MES1.C_MES_MENU.ICON%TYPE;
    Q_BACKGROUND_COLOR   MES1.C_MES_MENU.BACKGROUND_COLOR%TYPE;
    Q_DEPT               MES1.C_MES_MENU.DEPT%TYPE;
    Q_EXIT               EXCEPTION;
BEGIN
    RES := 'NG';
    Q_IN_DATA := JSON (IN_DATA);

    OPEN RES_TABLE FOR SELECT 'NO TABLE RETURN' MESSAGE FROM DUAL;

    IF IN_EVENT = 'IT_SYSTEM_SEARCH'
    THEN
        Q_ACTION := JSON_EXT.GET_STRING (Q_IN_DATA, 'ACTION');

        IF Q_ACTION IS NULL
        THEN
            RES :=
                'IN_EVENT = IT_SYSTEM_SEARCH => IN_DATA DO NOT HAVE ACTION. PLEASE CALL IT CHECK!';
            RAISE Q_EXIT;
        ELSIF Q_ACTION = 'ALL'
        THEN
            OPEN RES_TABLE FOR   SELECT ROWIDTOCHAR (ROWID) ACTION, A.*
                                   FROM MES1.C_MES_MENU A
                               ORDER BY MENU_GROUP, MENU_LEVEL, MENU_SORT;
        ELSIF Q_ACTION = 'ROWID'
        THEN
            Q_ROWID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ITEM');

            OPEN RES_TABLE FOR SELECT A.*, ROWIDTOCHAR (ROWID) ACTION
                                 FROM MES1.C_MES_MENU A
                                WHERE ROWID = Q_ROWID;
        ELSIF Q_ACTION = 'MENU_NAME'
        THEN
            Q_MENU_NAME := JSON_EXT.GET_STRING (Q_IN_DATA, 'ITEM');

            OPEN RES_TABLE FOR
                SELECT A.*, ROWIDTOCHAR (ROWID) ACTION
                  FROM MES1.C_MES_MENU A
                 WHERE MENU_NAME LIKE '%' || Q_MENU_NAME || '%';
        ELSIF Q_ACTION = 'MENU_GROUP'
        THEN
            OPEN RES_TABLE FOR   SELECT DISTINCT MENU_GROUP
                                   FROM MES1.C_MES_MENU
                               ORDER BY MENU_GROUP;
        ELSIF Q_ACTION = 'MAX_MENU_SORT'
        THEN
            Q_MENU_GROUP := JSON_EXT.GET_STRING (Q_IN_DATA, 'MENU_GROUP');
            Q_MENU_LEVEL := JSON_EXT.GET_STRING (Q_IN_DATA, 'MENU_LEVEL');
            Q_MENU_TYPE := JSON_EXT.GET_STRING (Q_IN_DATA, 'MENU_TYPE');

            IF Q_MENU_LEVEL = '1'
            THEN
                OPEN RES_TABLE FOR
                    SELECT NVL (MAX (MENU_SORT), 0) + 1     MAX
                      FROM MES1.C_MES_MENU
                     WHERE MENU_LEVEL = 1 AND MENU_TYPE = Q_MENU_TYPE;
            ELSE
                OPEN RES_TABLE FOR
                    SELECT NVL (MAX (MENU_SORT), 0) + 1     MAX
                      FROM MES1.C_MES_MENU
                     WHERE     MENU_GROUP = Q_MENU_GROUP
                           AND MENU_LEVEL = 2
                           AND MENU_TYPE = Q_MENU_TYPE;
            END IF;
        END IF;

        RES := 'OK IT_SYSTEM_SEARCH';
    ELSIF IN_EVENT = 'IT_SYSTEM_INSERT'
    THEN
        Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
        Q_MENU_TYPE := JSON_EXT.GET_STRING (Q_IN_DATA, 'MENU_TYPE');
        Q_MENU_CODE := JSON_EXT.GET_STRING (Q_IN_DATA, 'MENU_CODE');
        Q_MENU_PATH := JSON_EXT.GET_STRING (Q_IN_DATA, 'MENU_PATH');
        Q_MENU_GROUP := JSON_EXT.GET_STRING (Q_IN_DATA, 'MENU_GROUP');
        Q_MENU_NAME := JSON_EXT.GET_STRING (Q_IN_DATA, 'MENU_NAME');
        Q_DESCRIPTION := JSON_EXT.GET_STRING (Q_IN_DATA, 'DESCRIPTION');
        Q_MENU_LEVEL := JSON_EXT.GET_STRING (Q_IN_DATA, 'MENU_LEVEL');
        Q_MENU_SORT := JSON_EXT.GET_STRING (Q_IN_DATA, 'MENU_SORT');
        Q_ICON := JSON_EXT.GET_STRING (Q_IN_DATA, 'ICON');
        Q_BACKGROUND_COLOR :=
            JSON_EXT.GET_STRING (Q_IN_DATA, 'BACKGROUND_COLOR');
        Q_DEPT := JSON_EXT.GET_STRING (Q_IN_DATA, 'DEPARTMENT');
        Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM MES1.C_MES_MENU
         WHERE MENU_CODE = Q_MENU_CODE;

        IF Q_COUNT > 0
        THEN
            RES := 'THIS MENU CODE ALREADY EXISTS ON THE SYSTEM';
            RAISE Q_EXIT;
        END IF;

        IF Q_MENU_LEVEL = 1
        THEN
            SELECT COUNT (*)
              INTO Q_COUNT
              FROM MES1.C_MES_MENU
             WHERE MENU_GROUP = Q_MENU_GROUP;

            IF Q_COUNT > 0
            THEN
                RES :=
                    'THIS MENU GROUP ALREADY EXISTS WITH ANOTHER MENU LEVEL 1. PLEASE CREATE NEW MENU GROUP';
                RAISE Q_EXIT;
            END IF;
        END IF;

        INSERT INTO MES1.C_MES_MENU (MENU_TYPE,
                                     MENU_CODE,
                                     MENU_GROUP,
                                     MENU_NAME,
                                     MENU_PATH,
                                     DESCRIPTION,
                                     MENU_LEVEL,
                                     MENU_SORT,
                                     FLAG,
                                     EDIT_TIME,
                                     EDIT_EMP,
                                     ICON,
                                     BACKGROUND_COLOR,
                                     DEPT)
             VALUES (Q_MENU_TYPE,
                     Q_MENU_CODE,
                     Q_MENU_GROUP,
                     Q_MENU_NAME,
                     Q_MENU_PATH,
                     Q_DESCRIPTION,
                     Q_MENU_LEVEL,
                     Q_MENU_SORT,
                     'Y',
                     SYSDATE,
                     Q_EMP_NO,
                     Q_ICON,
                     Q_BACKGROUND_COLOR,
                     Q_DEPT);

        Q_ACTION_DESC :=
               Q_MENU_TYPE
            || ';'
            || Q_MENU_CODE
            || ';'
            || Q_MENU_GROUP
            || ';'
            || Q_MENU_NAME
            || ';'
            || Q_MENU_PATH
            || ';'
            || Q_DESCRIPTION
            || ';'
            || Q_MENU_LEVEL
            || ';'
            || Q_MENU_SORT
            || ';'
            || SYSDATE
            || ';'
            || Q_EMP_NO
            || ';'
            || Q_ICON
            || ';'
            || Q_BACKGROUND_COLOR
            || ';'
            || Q_DEPT;

        INSERT INTO MES4.R_MES_LOG (EMP_NO,
                                    PRG_NAME,
                                    IP_CLIENT,
                                    ACTION_TYPE,
                                    ACTION_DESC,
                                    TIME)
             VALUES (Q_EMP_NO,
                     'CLOUD_MES_WEB',
                     Q_IP_CLIENT,
                     'IT_SYSTEM_INSERT',
                     Q_ACTION_DESC,
                     SYSDATE);

        RES := 'OK IT_SYSTEM_INSERT';
    ELSIF IN_EVENT = 'IT_SYSTEM_UPDATE'
    THEN
        Q_ROWID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROWID');
        Q_MENU_TYPE := JSON_EXT.GET_STRING (Q_IN_DATA, 'MENU_TYPE');
        Q_MENU_GROUP := JSON_EXT.GET_STRING (Q_IN_DATA, 'MENU_GROUP');
        Q_MENU_CODE := JSON_EXT.GET_STRING (Q_IN_DATA, 'MENU_CODE');
        Q_MENU_NAME := JSON_EXT.GET_STRING (Q_IN_DATA, 'MENU_NAME');
        Q_MENU_PATH := JSON_EXT.GET_STRING (Q_IN_DATA, 'MENU_PATH');
        Q_DESCRIPTION := JSON_EXT.GET_STRING (Q_IN_DATA, 'DESCRIPTION');
        Q_MENU_LEVEL := JSON_EXT.GET_STRING (Q_IN_DATA, 'MENU_LEVEL');
        Q_MENU_SORT := JSON_EXT.GET_STRING (Q_IN_DATA, 'MENU_SORT');
        Q_FLAG := JSON_EXT.GET_STRING (Q_IN_DATA, 'FLAG');
        Q_ICON := JSON_EXT.GET_STRING (Q_IN_DATA, 'ICON');
        Q_BACKGROUND_COLOR :=
            JSON_EXT.GET_STRING (Q_IN_DATA, 'BACKGROUND_COLOR');
        Q_DEPT := JSON_EXT.GET_STRING (Q_IN_DATA, 'DEPARTMENT');
        Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');
        Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');

        -- IF NEW MENU CODE DIFFERENT FROM OLD MENU CODE, CHECK EXIST NEW MENU CODE
        SELECT DECODE (MENU_CODE, Q_MENU_CODE, 0, 1)
          INTO Q_COUNT
          FROM MES1.C_MES_MENU
         WHERE ROWID = Q_ROWID;

        IF Q_COUNT = 1
        THEN
            SELECT COUNT (*)
              INTO Q_COUNT
              FROM MES1.C_MES_MENU
             WHERE MENU_CODE = Q_MENU_CODE;

            IF Q_COUNT > 0
            THEN
                RES := 'THIS MENU CODE ALREADY EXISTS ON THE SYSTEM';
                RAISE Q_EXIT;
            END IF;
        END IF;

        SELECT    MENU_TYPE
               || ';'
               || MENU_CODE
               || ';'
               || MENU_GROUP
               || ';'
               || MENU_NAME
               || ';'
               || MENU_PATH
               || ';'
               || DESCRIPTION
               || ';'
               || MENU_LEVEL
               || ';'
               || MENU_SORT
               || ';'
               || FLAG
               || ';'
               || ICON
               || ';'
               || BACKGROUND_COLOR
               || ';'
               || DEPT
          INTO Q_ACTION_DESC
          FROM MES1.C_MES_MENU
         WHERE ROWID = Q_ROWID;

        UPDATE MES1.C_MES_MENU
           SET MENU_TYPE = Q_MENU_TYPE,
               MENU_CODE = Q_MENU_CODE,
               MENU_GROUP = Q_MENU_GROUP,
               MENU_NAME = Q_MENU_NAME,
               MENU_PATH = Q_MENU_PATH,
               DESCRIPTION = Q_DESCRIPTION,
               MENU_LEVEL = Q_MENU_LEVEL,
               MENU_SORT = Q_MENU_SORT,
               FLAG = Q_FLAG,
               EDIT_TIME = SYSDATE,
               EDIT_EMP = Q_EMP_NO,
               ICON = Q_ICON,
               BACKGROUND_COLOR = Q_BACKGROUND_COLOR,
               DEPT = Q_DEPT
         WHERE ROWID = Q_ROWID;

        Q_ACTION_DESC :=
               Q_ACTION_DESC
            || '-->'
            || Q_MENU_TYPE
            || ';'
            || Q_MENU_CODE
            || ';'
            || Q_MENU_GROUP
            || ';'
            || Q_MENU_NAME
            || ';'
            || Q_MENU_PATH
            || ';'
            || Q_DESCRIPTION
            || ';'
            || Q_MENU_LEVEL
            || ';'
            || Q_MENU_SORT
            || ';'
            || Q_FLAG
            || ';'
            || Q_ICON
            || ';'
            || Q_BACKGROUND_COLOR
            || ';'
            || Q_DEPT;

        INSERT INTO MES4.R_MES_LOG (EMP_NO,
                                    PRG_NAME,
                                    IP_CLIENT,
                                    ACTION_TYPE,
                                    ACTION_DESC,
                                    TIME)
             VALUES (Q_EMP_NO,
                     'CLOUD_MES_WEB',
                     Q_IP_CLIENT,
                     'IT_SYSTEM_UPDATE',
                     Q_ACTION_DESC,
                     SYSDATE);

        RES := 'OK IT_SYSTEM_UPDATE';
    ELSIF IN_EVENT = 'IT_SYSTEM_DELETE'
    THEN
        Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
        Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');
        Q_ROWID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROWID');

        SELECT    MENU_TYPE
               || ';'
               || MENU_CODE
               || ';'
               || MENU_GROUP
               || ';'
               || MENU_NAME
               || ';'
               || MENU_PATH
               || ';'
               || DESCRIPTION
               || ';'
               || MENU_LEVEL
               || ';'
               || MENU_SORT
               || ';'
               || FLAG
               || ';'
               || EDIT_TIME
               || ';'
               || EDIT_EMP
               || ';'
               || ICON
               || ';'
               || BACKGROUND_COLOR
               || ';'
               || DEPT
          INTO Q_ACTION_DESC
          FROM MES1.C_MES_MENU
         WHERE ROWID = Q_ROWID;

        DELETE MES1.C_MES_MENU
         WHERE ROWID = Q_ROWID;

        INSERT INTO MES4.R_MES_LOG (EMP_NO,
                                    PRG_NAME,
                                    IP_CLIENT,
                                    ACTION_TYPE,
                                    ACTION_DESC,
                                    TIME)
             VALUES (Q_EMP_NO,
                     'CLOUD_MES_WEB',
                     Q_IP_CLIENT,
                     'IT_SYSTEM_DELETE',
                     Q_ACTION_DESC,
                     SYSDATE);

        RES := 'OK IT_SYSTEM_DELETE';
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
               'EXCEPTION MES1.IT_SYSTEM:'
            || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
        ROLLBACK;
END;
/
