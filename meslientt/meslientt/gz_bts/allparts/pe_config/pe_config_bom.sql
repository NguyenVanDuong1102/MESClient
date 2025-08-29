CREATE OR REPLACE PROCEDURE MES1.PE_CONFIG_BOM (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     CLOB,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Created by Tuan Tran 2024/09/22------------------------
    T_IN_DATA         JSON;
    T_COUNT           NUMBER;
    T_ROWID           VARCHAR2 (50 BYTE);
    T_IP_CLIENT       VARCHAR2 (50 BYTE);
    T_SKUNO           VARCHAR2 (20);
    T_SKUNO_VERSION   VARCHAR2 (20);
    T_STATION         VARCHAR2 (20);
    T_CUST_KP_NO      VARCHAR2 (20);
    T_STANDARD_QTY    VARCHAR2 (20);
    T_EMP_NO          VARCHAR2 (20);
    T_ACTION_DESC     MES4.R_MES_LOG.ACTION_DESC%TYPE;
    T_EXIT            EXCEPTION;
BEGIN
    RES := 'NG';
    T_IN_DATA := JSON (IN_DATA);

    OPEN RES_TABLE FOR SELECT 'NO TABLE RETURN' MESSAGE FROM DUAL;

    IF IN_EVENT = 'GET_DATA'
    THEN
        OPEN RES_TABLE FOR   SELECT P_NO                    AS SKUNO,
                                    P_VERSION               AS VERSION,
                                    STATION,
                                    CUST_KP_NO,
                                    QTY,
                                    EDIT_TIME,
                                    EDIT_EMP,
                                    ROWIDTOCHAR (ROWID)     ACTION
                               FROM MES1.C_PRODUCT_BOM_CONFIG@BTSSFC
                           ORDER BY P_NO,
                                    P_VERSION,
                                    STATION,
                                    CUST_KP_NO;
    ELSIF IN_EVENT = 'ADD_CONFIG'
    THEN
        T_SKUNO := JSON_EXT.GET_STRING (T_IN_DATA, 'SKUNO');
        T_SKUNO_VERSION := JSON_EXT.GET_STRING (T_IN_DATA, 'SKUNO_VERSION');
        T_STATION := JSON_EXT.GET_STRING (T_IN_DATA, 'STATION');
        T_CUST_KP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'CUST_KP_NO');
        T_STANDARD_QTY := JSON_EXT.GET_STRING (T_IN_DATA, 'STANDARD_QTY');
        T_EMP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'EMP_NO');

        SELECT COUNT (*)
          INTO T_COUNT
          FROM SFCCODELIKE@BTSSFC
         WHERE SKUNO = T_SKUNO AND VERSION = T_SKUNO_VERSION;

        IF T_COUNT = 0
        THEN
            RES :=
                'SKUNO AND SKUNO VERSION DO NOT EXISTS IN [PE MODEL INFORMATION]. PLEASE CALL PE CHECK!';
            RAISE T_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES1.C_CUST_KP_CODE@BTSSFC
         WHERE CUST_KP_NO = T_CUST_KP_NO;

        IF T_COUNT = 0
        THEN
            RES :=
                'CUST_KP_NO DOES NOT EXISTS IN [PE CONFIG CUSTKP]. PLEASE CALL PE CHECK!';
            RAISE T_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES1.C_PRODUCT_BOM_CONFIG@BTSSFC
         WHERE     P_NO = T_SKUNO
               AND P_VERSION = T_SKUNO_VERSION
               AND STATION = T_STATION
               AND CUST_KP_NO = T_CUST_KP_NO;

        IF T_COUNT > 0
        THEN
            RES := 'DATA ALREADY EXISTS, PLEASE CHECK!';
            RAISE T_EXIT;
        END IF;

        INSERT INTO MES1.C_PRODUCT_BOM_CONFIG@BTSSFC (P_NO,
                                                      P_VERSION,
                                                      STATION,
                                                      CUST_KP_NO,
                                                      QTY,
                                                      SIDE,
                                                      EDIT_EMP,
                                                      EDIT_TIME)
             VALUES (T_SKUNO,
                     T_SKUNO_VERSION,
                     T_STATION,
                     T_CUST_KP_NO,
                     T_STANDARD_QTY,
                     '1',
                     T_EMP_NO,
                     SYSDATE);
    ELSIF IN_EVENT = 'GET_DATA_BY_ROWID'
    THEN
        T_ROWID := JSON_EXT.GET_STRING (T_IN_DATA, 'ROW_ID');

        OPEN RES_TABLE FOR SELECT P_NO          AS SKUNO,
                                  P_VERSION     AS VERSION,
                                  STATION,
                                  CUST_KP_NO,
                                  QTY
                             FROM MES1.C_PRODUCT_BOM_CONFIG@BTSSFC
                            WHERE ROWID = T_ROWID;
    ELSIF IN_EVENT = 'EDIT_CONFIG'
    THEN
        T_STANDARD_QTY := JSON_EXT.GET_STRING (T_IN_DATA, 'STANDARD_QTY');
        T_EMP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'EMP_NO');
        T_IP_CLIENT := JSON_EXT.GET_STRING (T_IN_DATA, 'IP_CLIENT');
        T_ROWID := JSON_EXT.GET_STRING (T_IN_DATA, 'ROW_ID');

        SELECT    P_NO
               || '; '
               || P_VERSION
               || '; '
               || STATION
               || '; '
               || CUST_KP_NO
               || '; '
               || QTY
               || '; '
               || SIDE
               || '; '
               || EDIT_EMP
               || '; '
               || EDIT_TIME
          INTO T_ACTION_DESC
          FROM MES1.C_PRODUCT_BOM_CONFIG@BTSSFC
         WHERE ROWID = T_ROWID;

        UPDATE MES1.C_PRODUCT_BOM_CONFIG@BTSSFC
           SET QTY = T_STANDARD_QTY, EDIT_EMP = T_EMP_NO, EDIT_TIME = SYSDATE
         WHERE ROWID = T_ROWID;

        T_ACTION_DESC := T_ACTION_DESC || ' --> NEW QTY = ' || T_STANDARD_QTY;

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

        SELECT    P_NO
               || '; '
               || P_VERSION
               || '; '
               || STATION
               || '; '
               || CUST_KP_NO
               || '; '
               || QTY
               || '; '
               || SIDE
               || '; '
               || EDIT_EMP
               || '; '
               || EDIT_TIME
          INTO T_ACTION_DESC
          FROM MES1.C_PRODUCT_BOM_CONFIG@BTSSFC
         WHERE ROWID = T_ROWID;

        DELETE MES1.C_PRODUCT_BOM_CONFIG@BTSSFC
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
               'EXCEPTION MES1.PE_CONFIG_BOM:'
            || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
        ROLLBACK;
END;
/
