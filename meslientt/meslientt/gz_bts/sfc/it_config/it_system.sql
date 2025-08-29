CREATE OR REPLACE PROCEDURE AP.IT_SYSTEM (IN_EVENT  IN VARCHAR2,
                                          IN_DATA   IN VARCHAR2,
                                          RES       OUT VARCHAR2,
                                          RES_TABLE OUT SYS_REFCURSOR)
IS
  ------------------CREATE BY JACKIE THAN 2023/09/16--------------------------
  Q_IN_DATA          JSON;
  Q_COUNT            NUMBER;
  Q_ACTION           VARCHAR2 (20 BYTE);
  Q_ROWID            VARCHAR2 (20 BYTE);
  Q_EMP_NO           VARCHAR2 (20 BYTE);
  Q_IP_CLIENT        VARCHAR2 (50 BYTE);
  Q_ACTION_DESC      SFISM4.R_MES_LOG.ACTION_DESC%TYPE;
  Q_MENU_TYPE        SFIS1.C_MES_MENU.MENU_TYPE%TYPE;
  Q_MENU_CODE        SFIS1.C_MES_MENU.MENU_CODE%TYPE;
  Q_MENU_GROUP       SFIS1.C_MES_MENU.MENU_GROUP%TYPE;
  Q_MENU_NAME        SFIS1.C_MES_MENU.MENU_NAME%TYPE;
  Q_MENU_PATH        SFIS1.C_MES_MENU.MENU_PATH%TYPE;
  Q_DESCRIPTION      SFIS1.C_MES_MENU.DESCRIPTION%TYPE;
  Q_MENU_LEVEL       SFIS1.C_MES_MENU.MENU_LEVEL%TYPE;
  Q_MENU_SORT        SFIS1.C_MES_MENU.MENU_SORT%TYPE;
  Q_FLAG             SFIS1.C_MES_MENU.FLAG%TYPE;
  Q_ICON             SFIS1.C_MES_MENU.ICON%TYPE;
  Q_BACKGROUND_COLOR SFIS1.C_MES_MENU.BACKGROUND_COLOR%TYPE;
  Q_DEPT             SFIS1.C_MES_MENU.DEPT%TYPE;
  Q_EXIT EXCEPTION;
BEGIN
    RES := 'NG';

    Q_IN_DATA := Json (IN_DATA);

    OPEN RES_TABLE FOR
      SELECT 'NO TABLE RETURN' MESSAGE
      FROM   DUAL;

    ----------------NCT CHANGE FORMAT IN_DATA WITH JSON  14/11/23----------------------
    IF IN_EVENT = 'FUNCTION_MANAGE_SEARCH' THEN
      Q_ACTION := JSON_EXT.Get_string (Q_IN_DATA, 'ACTION');

      IF Q_ACTION IS NULL THEN
        RES := 'IN_EVENT = FUNCTION_MANAGE_SEARCH => IN_DATA DO NOT HAVE ACTION. PLEASE CALL IT CHECK!';

        RAISE Q_EXIT;
      ELSIF Q_ACTION = 'ALL' THEN
        OPEN RES_TABLE FOR
          SELECT MENU_TYPE,
                 MENU_CODE,
                 MENU_GROUP,
                 MENU_NAME,
                 MENU_PATH,
                 DESCRIPTION,
                 MENU_LEVEL,
                 MENU_SORT,
                 FLAG,
                 To_char(EDIT_TIME, 'DD/MM/YYYY HH24:MI:SS') EDIT_TIME,
                 EDIT_EMP,
                 ICON,
                 BACKGROUND_COLOR,
                 DEPT,
                 Rowidtochar (ROWID)                         ACTION
          FROM   SFIS1.C_MES_MENU A
          ORDER  BY MENU_GROUP,
                    MENU_LEVEL,
                    MENU_SORT;
      ELSIF Q_ACTION = 'ROWID' THEN
        Q_ROWID := JSON_EXT.Get_string (Q_IN_DATA, 'ITEM');

        OPEN RES_TABLE FOR
          SELECT A.*,
                 Rowidtochar (ROWID) ACTION
          FROM   SFIS1.C_MES_MENU A
          WHERE  ROWID = Q_ROWID;
      ELSIF Q_ACTION = 'MENU_NAME' THEN
        Q_MENU_NAME := JSON_EXT.Get_string (Q_IN_DATA, 'ITEM');

        OPEN RES_TABLE FOR
          SELECT A.*,
                 Rowidtochar (ROWID) ACTION
          FROM   SFIS1.C_MES_MENU A
          WHERE  MENU_NAME LIKE '%'
                                || Q_MENU_NAME
                                || '%';
      ELSIF Q_ACTION = 'MENU_GROUP' THEN
        OPEN RES_TABLE FOR
          SELECT DISTINCT MENU_GROUP
          FROM   SFIS1.C_MES_MENU
          ORDER  BY MENU_GROUP;
      ELSIF Q_ACTION = 'MAX_MENU_SORT' THEN
        Q_MENU_GROUP := JSON_EXT.Get_string (Q_IN_DATA, 'MENU_GROUP');

        OPEN RES_TABLE FOR
          SELECT Nvl (MAX (MENU_SORT), 0) MAX
          FROM   SFIS1.C_MES_MENU
          WHERE  MENU_GROUP = Q_MENU_GROUP
                 AND MENU_LEVEL = 2;
      END IF;

      RES := 'OK FUNCTION_MANAGE_SEARCH';
    ELSIF IN_EVENT = 'FUNCTION_MANAGE_INSERT' THEN
      Q_EMP_NO := JSON_EXT.Get_string (Q_IN_DATA, 'EMP_NO');

      Q_MENU_TYPE := JSON_EXT.Get_string (Q_IN_DATA, 'MENU_TYPE');

      Q_MENU_CODE := JSON_EXT.Get_string (Q_IN_DATA, 'MENU_CODE');

      Q_MENU_PATH := JSON_EXT.Get_string (Q_IN_DATA, 'MENU_PATH');

      Q_MENU_GROUP := JSON_EXT.Get_string (Q_IN_DATA, 'MENU_GROUP');

      Q_MENU_NAME := JSON_EXT.Get_string (Q_IN_DATA, 'MENU_NAME');

      Q_DESCRIPTION := JSON_EXT.Get_string (Q_IN_DATA, 'DESCRIPTION');

      Q_MENU_LEVEL := JSON_EXT.Get_string (Q_IN_DATA, 'MENU_LEVEL');

      Q_MENU_SORT := JSON_EXT.Get_string (Q_IN_DATA, 'MENU_SORT');

      Q_ICON := JSON_EXT.Get_string (Q_IN_DATA, 'ICON');

      Q_BACKGROUND_COLOR := JSON_EXT.Get_string (Q_IN_DATA, 'BACKGROUND_COLOR');

      Q_DEPT := JSON_EXT.Get_string (Q_IN_DATA, 'DEPT');

      Q_IP_CLIENT := JSON_EXT.Get_string (Q_IN_DATA, 'IP_CLIENT');

      SELECT COUNT (*)
      INTO   Q_COUNT
      FROM   SFIS1.C_MES_MENU
      WHERE  MENU_CODE = Q_MENU_CODE;

      IF( Q_COUNT > 0 ) THEN
        RES := 'NO ! FILE HTML (MENU_PATH) ALREADY EXIST!';

        RAISE Q_EXIT;
      END IF;

      INSERT INTO SFIS1.C_MES_MENU
                  (MENU_TYPE,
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
      VALUES      (Q_MENU_TYPE,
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

      Q_ACTION_DESC := Q_MENU_TYPE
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

      INSERT INTO SFISM4.R_MES_LOG
                  (EMP_NO,
                   PRG_NAME,
                   IP_CLIENT,
                   ACTION_TYPE,
                   ACTION_DESC,
                   TIME)
      VALUES      (Q_EMP_NO,
                   'CLOUD_MES_WEB',
                   Q_IP_CLIENT,
                   'FUNCTION_MANAGE_INSERT',
                   Q_ACTION_DESC,
                   SYSDATE);

      RES := 'OK FUNCTION_MANAGE_INSERT';
    ELSIF IN_EVENT = 'FUNCTION_MANAGE_UPDATE' THEN
      Q_ROWID := JSON_EXT.Get_string (Q_IN_DATA, 'ROWID');

      Q_MENU_TYPE := JSON_EXT.Get_string (Q_IN_DATA, 'MENU_TYPE');

      Q_MENU_CODE := JSON_EXT.Get_string (Q_IN_DATA, 'MENU_CODE');

      Q_MENU_GROUP := JSON_EXT.Get_string (Q_IN_DATA, 'MENU_GROUP');

      Q_MENU_NAME := JSON_EXT.Get_string (Q_IN_DATA, 'MENU_NAME');

      Q_MENU_PATH := JSON_EXT.Get_string (Q_IN_DATA, 'MENU_PATH');

      Q_DESCRIPTION := JSON_EXT.Get_string (Q_IN_DATA, 'DESCRIPTION');

      Q_MENU_LEVEL := JSON_EXT.Get_string (Q_IN_DATA, 'MENU_LEVEL');

      Q_MENU_SORT := JSON_EXT.Get_string (Q_IN_DATA, 'MENU_SORT');

      Q_FLAG := JSON_EXT.Get_string (Q_IN_DATA, 'FLAG');

      Q_ICON := JSON_EXT.Get_string (Q_IN_DATA, 'ICON');

      Q_BACKGROUND_COLOR := JSON_EXT.Get_string (Q_IN_DATA, 'BACKGROUND_COLOR');

      Q_DEPT := JSON_EXT.Get_string (Q_IN_DATA, 'DEPT');

      Q_EMP_NO := JSON_EXT.Get_string (Q_IN_DATA, 'EMP_NO');

      Q_IP_CLIENT := JSON_EXT.Get_string (Q_IN_DATA, 'IP_CLIENT');

      SELECT MENU_TYPE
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
      INTO   Q_ACTION_DESC
      FROM   SFIS1.C_MES_MENU
      WHERE  ROWID = Q_ROWID;

      /*
         EMP_ADD: BUI XUAN HIEU
         FEATURE: UPDATE DATA IN MES_PRIVILEGE WHEN CHANGE MENU_CODE
         TIME: 17/6/2024
      */
      UPDATE SFIS1.C_MES_PRIVILEGE
      SET    MENU_CODE = Q_MENU_CODE
      WHERE  MENU_CODE IN (SELECT MENU_CODE
                           FROM   SFIS1.C_MES_MENU
                           WHERE  ROWID = Q_ROWID);

      --END ADD
      UPDATE SFIS1.C_MES_MENU
      SET    MENU_TYPE = Q_MENU_TYPE,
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
      WHERE  ROWID = Q_ROWID;

      Q_ACTION_DESC := Q_ACTION_DESC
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

      INSERT INTO SFISM4.R_MES_LOG
                  (EMP_NO,
                   PRG_NAME,
                   IP_CLIENT,
                   ACTION_TYPE,
                   ACTION_DESC,
                   TIME)
      VALUES      (Q_EMP_NO,
                   'CLOUD_MES_WEB',
                   Q_IP_CLIENT,
                   'FUNCTION_MANAGE_UPDATE',
                   Q_ACTION_DESC,
                   SYSDATE);

      RES := 'OK FUNCTION_MANAGE_UPDATE';
    ELSIF IN_EVENT = 'FUNCTION_MANAGE_DELETE' THEN
      Q_EMP_NO := JSON_EXT.Get_string (Q_IN_DATA, 'EMP_NO');

      Q_IP_CLIENT := JSON_EXT.Get_string (Q_IN_DATA, 'IP_CLIENT');

      Q_ROWID := JSON_EXT.Get_string (Q_IN_DATA, 'ROWID');

      SELECT MENU_TYPE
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
      INTO   Q_ACTION_DESC
      FROM   SFIS1.C_MES_MENU
      WHERE  ROWID = Q_ROWID;
      
       delete SFIS1.C_MES_PRIVILEGE
      WHERE  MENU_CODE IN (SELECT MENU_CODE
                           FROM   SFIS1.C_MES_MENU
                           WHERE  ROWID = Q_ROWID);

      DELETE SFIS1.C_MES_MENU
      WHERE  ROWID = Q_ROWID;

      INSERT INTO SFISM4.R_MES_LOG
                  (EMP_NO,
                   PRG_NAME,
                   IP_CLIENT,
                   ACTION_TYPE,
                   ACTION_DESC,
                   TIME)
      VALUES      (Q_EMP_NO,
                   'CLOUD_MES_WEB',
                   Q_IP_CLIENT,
                   'FUNCTION_MANAGE_DELETE',
                   Q_ACTION_DESC,
                   SYSDATE);

      RES := 'OK FUNCTION_MANAGE_DELETE';
    ELSE
      RES := 'NO EVENT, PLEASE CALL IT CHECK!';

      RAISE Q_EXIT;
    END IF;

    COMMIT;
EXCEPTION
  WHEN Q_EXIT THEN
             ROLLBACK; WHEN OTHERS THEN
             RES := 'EXCEPTION AP.IT_SYSTEM:'
                    || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;

             ROLLBACK;
END;