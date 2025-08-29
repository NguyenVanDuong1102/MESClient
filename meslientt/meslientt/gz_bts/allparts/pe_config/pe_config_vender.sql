CREATE OR REPLACE PROCEDURE MES1.PE_CONFIG_VENDER (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     CLOB,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Created by Tuan Tran 2024/09/22------------------------
    T_IN_DATA          JSON;
    T_COUNT            NUMBER;
    T_ROWID            VARCHAR2 (50 BYTE);
    T_IP_CLIENT        VARCHAR2 (50 BYTE);
    T_VENDER_CODE      VARCHAR2 (20);
    T_VENDER_NAME      VARCHAR2 (80);
    T_VENDER_NAME_EN   VARCHAR2 (80);
    T_EMP_NO           VARCHAR2 (20);
    T_ACTION_DESC      MES4.R_MES_LOG.ACTION_DESC%TYPE;
    T_EXIT             EXCEPTION;
BEGIN
    RES := 'NG';
    T_IN_DATA := JSON (IN_DATA);

    OPEN RES_TABLE FOR SELECT 'NO TABLE RETURN' MESSAGE FROM DUAL;

    IF IN_EVENT = 'GET_DATA'
    THEN
        OPEN RES_TABLE FOR   SELECT A.*, ROWIDTOCHAR (ROWID) ACTION
                               FROM MES1.C_VENDER_CONFIG@BTSSFC A
                           ORDER BY VENDER_CODE;
    ELSIF IN_EVENT = 'ADD_CONFIG'
    THEN
        T_VENDER_CODE := JSON_EXT.GET_STRING (T_IN_DATA, 'VENDER_CODE');
        T_VENDER_NAME := JSON_EXT.GET_STRING (T_IN_DATA, 'VENDER_NAME');
        T_VENDER_NAME_EN := JSON_EXT.GET_STRING (T_IN_DATA, 'VENDER_NAME_EN');
        T_EMP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'EMP_NO');

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES1.C_VENDER_CONFIG@BTSSFC
         WHERE    VENDER_CODE = T_VENDER_CODE
               OR VENDER_NAME = T_VENDER_NAME
               OR VENDER_NAME_EN = T_VENDER_NAME_EN;

        IF T_COUNT > 0
        THEN
            RES := 'DATA ALREADY EXISTS, PLEASE CHECK!';
            RAISE T_EXIT;
        END IF;

        INSERT INTO MES1.C_VENDER_CONFIG@BTSSFC (VENDER_CODE,
                                                 VENDER_NAME,
                                                 VENDER_NAME_EN,
                                                 EDIT_EMP)
             VALUES (T_VENDER_CODE,
                     T_VENDER_NAME,
                     T_VENDER_NAME_EN,
                     T_EMP_NO);
    ELSIF IN_EVENT = 'GET_DATA_BY_ROWID'
    THEN
        T_ROWID := JSON_EXT.GET_STRING (T_IN_DATA, 'ROW_ID');

        OPEN RES_TABLE FOR SELECT VENDER_CODE, VENDER_NAME, VENDER_NAME_EN
                             FROM MES1.C_VENDER_CONFIG@BTSSFC
                            WHERE ROWID = T_ROWID;
    ELSIF IN_EVENT = 'EDIT_CONFIG'
    THEN
        T_VENDER_CODE := JSON_EXT.GET_STRING (T_IN_DATA, 'VENDER_CODE');
        T_VENDER_NAME := JSON_EXT.GET_STRING (T_IN_DATA, 'VENDER_NAME');
        T_VENDER_NAME_EN := JSON_EXT.GET_STRING (T_IN_DATA, 'VENDER_NAME_EN');
        T_EMP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'EMP_NO');
        T_IP_CLIENT := JSON_EXT.GET_STRING (T_IN_DATA, 'IP_CLIENT');
        T_ROWID := JSON_EXT.GET_STRING (T_IN_DATA, 'ROW_ID');

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES1.C_VENDER_CONFIG@BTSSFC
         WHERE VENDER_NAME = T_VENDER_NAME;

        IF T_COUNT > 0
        THEN
            RES := 'VENDER_NAME ALREADY EXISTS, PLEASE CHECK!';
            RAISE T_EXIT;
        END IF;

        SELECT    VENDER_CODE
               || '; '
               || VENDER_NAME
               || '; '
               || VENDER_NAME_EN
               || '; '
               || EDIT_TIME
               || '; '
               || EDIT_EMP
          INTO T_ACTION_DESC
          FROM MES1.C_VENDER_CONFIG@BTSSFC
         WHERE ROWID = T_ROWID;

        UPDATE MES1.C_VENDER_CONFIG@BTSSFC
           SET VENDER_NAME = T_VENDER_NAME,
               VENDER_NAME_EN = T_VENDER_NAME_EN,
               VENDER_CODE = T_VENDER_CODE,
               EDIT_TIME = SYSDATE,
               EDIT_EMP = T_EMP_NO
         WHERE ROWID = T_ROWID;

        T_ACTION_DESC :=
               T_ACTION_DESC
            || ' --> '
            || T_VENDER_CODE
            || '; '
            || T_VENDER_NAME
            || '; '
            || T_VENDER_NAME_EN
            || '; '
            || SYSDATE
            || '; '
            || T_EMP_NO;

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
    ELSIF IN_EVENT = 'DELETE_CONFIG'
    THEN
        T_EMP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'EMP_NO');
        T_IP_CLIENT := JSON_EXT.GET_STRING (T_IN_DATA, 'IP_CLIENT');
        T_ROWID := JSON_EXT.GET_STRING (T_IN_DATA, 'ROW_ID');

        SELECT    VENDER_CODE
               || '; '
               || VENDER_NAME
               || '; '
               || VENDER_NAME_EN
               || '; '
               || EDIT_TIME
               || '; '
               || EDIT_EMP
          INTO T_ACTION_DESC
          FROM MES1.C_VENDER_CONFIG@BTSSFC
         WHERE ROWID = T_ROWID;

        DELETE MES1.C_VENDER_CONFIG@BTSSFC
         WHERE ROWID = T_ROWID;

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
               'EXCEPTION MES1.PE_CONFIG_VENDER:'
            || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
        ROLLBACK;
END;
/
