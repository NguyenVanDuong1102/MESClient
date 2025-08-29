CREATE OR REPLACE PROCEDURE AP.IT_SECURITY (IN_EVENT    IN     VARCHAR2,
                                            IN_DATA     IN     VARCHAR2,
                                            RES            OUT VARCHAR2,
                                            RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------CREATE BY HIEU BUI 2025/02/28--------------------------
    Q_IN_DATA        JSON;
    Q_COUNT          NUMBER;
    Q_COUNT_MODIFY   NUMBER;
    Q_ACTION         VARCHAR2 (20 BYTE);
    Q_ROWID          VARCHAR2 (30 BYTE);
    Q_EMP_NO         VARCHAR2 (20 BYTE);
    Q_IP_CLIENT      VARCHAR2 (50 BYTE);
    Q_OFF_CHECK      NUMBER;
    Q_ACTION_DESC    SFISM4.R_MES_LOG.ACTION_DESC%TYPE;
    Q_LIST_ROWID     VARCHAR2 (4000 BYTE);
    Q_MES_TYPE       SFIS1.C_MES_CONFIG.MES_TYPE%TYPE;
    Q_IP_ADD         SFIS1.C_MES_CONFIG.MENU_CODE%TYPE;
    Q_NOTE           SFIS1.C_MES_CONFIG.VALUE1%TYPE;
    Q_EXIT           EXCEPTION;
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
                SELECT ROWIDTOCHAR (A.ROWID)                           CHECKBOX,
                       MES_TYPE,
                       MENU_CODE                                       IP,
                       FUNCTION_NAME,
                       FLAG,
                       VALUE1                                          NOTE,
                       EDIT_EMP,
                       TO_CHAR (EDIT_TIME, 'DD/MM/YYYY HH24:MI:SS')    EDIT_TIME
                  FROM SFIS1.C_MES_CONFIG A
                 WHERE FUNCTION_NAME = 'CHECK_SECURITY';
        ELSIF Q_ACTION = 'ROWID'
        THEN
            Q_ROWID := JSON_EXT.Get_string (Q_IN_DATA, 'ITEM');

            OPEN RES_TABLE FOR
                SELECT ROWIDTOCHAR (A.ROWID)                           CHECKBOX,
                       MES_TYPE,
                       MENU_CODE                                       IP,
                       FUNCTION_NAME,
                       FLAG,
                       VALUE1                                          NOTE,
                       EDIT_EMP,
                       TO_CHAR (EDIT_TIME, 'DD/MM/YYYY HH24:MI:SS')    EDIT_TIME
                  FROM SFIS1.C_MES_CONFIG A
                 WHERE ROWID = Q_ROWID;
        ELSIF Q_ACTION = 'IP'
        THEN
            Q_IP_CLIENT := JSON_EXT.Get_string (Q_IN_DATA, 'IP');

            OPEN RES_TABLE FOR
                SELECT ROWIDTOCHAR (A.ROWID)                           CHECKBOX,
                       MES_TYPE,
                       MENU_CODE                                       IP,
                       FUNCTION_NAME,
                       FLAG,
                       VALUE1                                          NOTE,
                       EDIT_EMP,
                       TO_CHAR (EDIT_TIME, 'DD/MM/YYYY HH24:MI:SS')    EDIT_TIME
                  FROM SFIS1.C_MES_CONFIG A
                 WHERE     MENU_CODE = Q_IP_CLIENT
                       AND FUNCTION_NAME = 'CHECK_SECURITY';
        ELSE
            RES := 'IN EVENT SEARCH: NO ACTION VALID! CALL IT CHECK!';
            RAISE Q_EXIT;
        END IF;

        RES := 'OK SEARCH ' || Q_ACTION;
    ELSIF IN_EVENT = 'INSERT'
    THEN
        Q_EMP_NO := JSON_EXT.Get_string (Q_IN_DATA, 'EMP_NO');

        Q_MES_TYPE := JSON_EXT.Get_string (Q_IN_DATA, 'MES_TYPE');

        Q_IP_ADD := JSON_EXT.Get_string (Q_IN_DATA, 'IP_ADD');

        Q_NOTE := JSON_EXT.Get_string (Q_IN_DATA, 'NOTE');

        Q_IP_CLIENT := JSON_EXT.Get_string (Q_IN_DATA, 'IP_CLIENT');

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM SFIS1.C_MES_CONFIG
         WHERE     MENU_CODE = Q_IP_ADD
               AND MES_TYPE = Q_MES_TYPE
               AND FUNCTION_NAME = 'CHECK_SECURITY';

        IF (Q_COUNT > 0)
        THEN
            RES := Q_MES_TYPE || '-' || Q_IP_ADD || ' ALREADY EXIST!';
            RAISE Q_EXIT;
        END IF;

        INSERT INTO SFIS1.C_MES_CONFIG
             VALUES (Q_MES_TYPE,
                     Q_IP_ADD,
                     'CHECK_SECURITY',
                     'Y',
                     Q_NOTE,
                     '',
                     '',
                     Q_EMP_NO,
                     SYSDATE);

        Q_ACTION_DESC :=
               Q_MES_TYPE
            || ';'
            || Q_IP_ADD
            || ';CHECK_SECURITY;Y;'
            || Q_NOTE
            || ';'
            || TO_CHAR (SYSDATE, 'DD/MM/YYYY HH24:MI:SS');

        INSERT INTO SFISM4.R_MES_LOG (EMP_NO,
                                      PRG_NAME,
                                      IP_CLIENT,
                                      ACTION_TYPE,
                                      ACTION_DESC,
                                      TIME)
             VALUES (Q_EMP_NO,
                     'CLOUD_MES_WEB',
                     Q_IP_CLIENT,
                     'IT_SECURITY_INSERT',
                     Q_ACTION_DESC,
                     SYSDATE);

        RES := 'OK ADD CHECK SECURITY FOR ' || Q_MES_TYPE || '-' || Q_IP_ADD;
    ELSIF IN_EVENT = 'MODIFY'
    THEN
        Q_EMP_NO := JSON_EXT.Get_string (Q_IN_DATA, 'EMP_NO');

        Q_MES_TYPE := JSON_EXT.Get_string (Q_IN_DATA, 'MES_TYPE');

        Q_LIST_ROWID := JSON_EXT.Get_string (Q_IN_DATA, 'ROWID');

        Q_NOTE := JSON_EXT.Get_string (Q_IN_DATA, 'NOTE');

        Q_OFF_CHECK :=
            TO_NUMBER (JSON_EXT.Get_string (Q_IN_DATA, 'OFF_CHECK'));

        Q_IP_CLIENT := JSON_EXT.Get_string (Q_IN_DATA, 'IP_CLIENT');

        IF Q_LIST_ROWID IS NULL OR Q_LIST_ROWID = ''
        THEN
            RES := 'LIST_ROWID is null. Please check!';
            RAISE Q_EXIT;
        END IF;

        Q_COUNT_MODIFY := REGEXP_COUNT (Q_LIST_ROWID, ',') + 1;

       <<LOOP_MODIFY_ROWID>>
        FOR I IN 1 .. REGEXP_COUNT (Q_LIST_ROWID, ',') + 1
        LOOP
            Q_ROWID :=
                REGEXP_SUBSTR (Q_LIST_ROWID,
                               '[^,]+',
                               1,
                               I);

            UPDATE SFIS1.C_MES_CONFIG
               SET EDIT_TIME = SYSDATE + Q_OFF_CHECK, VALUE1 = Q_NOTE
             WHERE ROWID = Q_ROWID;

            Q_ACTION_DESC :=
                   Q_MES_TYPE
                || ';'
                || Q_IP_ADD
                || ';CHECK_SECURITY;Y;'
                || Q_NOTE
                || ';'
                || Q_OFF_CHECK
                || ' Days';

            INSERT INTO SFISM4.R_MES_LOG (EMP_NO,
                                          PRG_NAME,
                                          IP_CLIENT,
                                          ACTION_TYPE,
                                          ACTION_DESC,
                                          TIME)
                 VALUES (Q_EMP_NO,
                         'CLOUD_MES_WEB',
                         Q_IP_CLIENT,
                         'IT_SECURITY_MODIFY',
                         Q_ACTION_DESC,
                         SYSDATE);
        END LOOP;



        RES := 'OK OFF CHECK ' || Q_COUNT_MODIFY;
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
