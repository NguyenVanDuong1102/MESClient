CREATE OR REPLACE PROCEDURE MES1.KIT_LCR_CONFIG (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     CLOB,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    T_IN_DATA          JSON;
    T_COUNT            NUMBER;
    T_EMP_NO           VARCHAR2 (20);
    T_ROWID            VARCHAR2 (50 BYTE);
    T_IP_CLIENT        VARCHAR2 (50 BYTE);
    T_MODEL_NAME       MES1.C_LCR_BASE.DATA1%TYPE;
    T_CUST_KP_NO       MES1.C_LCR_BASE.CUST_KP_NO%TYPE;
    T_STANDARD_VALUE   MES1.C_LCR_BASE.STANDARD_VALUE%TYPE;
    T_MAX_VALUE        MES1.C_LCR_BASE.MAX_VALUE%TYPE;
    T_MIN_VALUE        MES1.C_LCR_BASE.MIN_VALUE%TYPE;
    T_KP_NO_UNIT       MES1.C_LCR_BASE.KP_NO_UNIT%TYPE;
    T_KP_TEST_TYPE     MES1.C_LCR_BASE.DATA2%TYPE;
    T_ACTION_DESC      MES4.R_MES_LOG.ACTION_DESC%TYPE;

    T_EXIT             EXCEPTION;
BEGIN
    RES := 'NG';
    T_IN_DATA := JSON (IN_DATA);

    OPEN RES_TABLE FOR SELECT 'NO TABLE RETURN' MASSAGE FROM DUAL;

    IF IN_EVENT = 'GET_DATA'
    THEN
        OPEN RES_TABLE FOR   SELECT ROWIDTOCHAR (ROWID)     ACTION,
                                    DATA1                   AS MODEL_NAME,
                                    CUST_KP_NO,
                                    STANDARD_VALUE,
                                    MAX_VALUE,
                                    MIN_VALUE,
                                    KP_NO_UNIT,
                                    DATA2                   AS KP_TEST_TYPE,
                                    CREATE_TIME,
                                    EMP_NO
                               FROM MES1.C_LCR_BASE
                           ORDER BY CREATE_TIME DESC;
    ELSIF IN_EVENT = 'ADD_CONFIG'
    THEN
        T_MODEL_NAME := JSON_EXT.GET_STRING (T_IN_DATA, 'MODEL_NAME');
        T_CUST_KP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'CUST_KP_NO');
        T_STANDARD_VALUE := JSON_EXT.GET_STRING (T_IN_DATA, 'STANDARD_VALUE');
        T_MAX_VALUE := JSON_EXT.GET_STRING (T_IN_DATA, 'MAX_VALUE');
        T_MIN_VALUE := JSON_EXT.GET_STRING (T_IN_DATA, 'MIN_VALUE');
        T_KP_NO_UNIT := JSON_EXT.GET_STRING (T_IN_DATA, 'KP_NO_UNIT');
        T_KP_TEST_TYPE := JSON_EXT.GET_STRING (T_IN_DATA, 'KP_TEST_TYPE');
        T_EMP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'EMP_NO');

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES1.C_LCR_BASE
         WHERE CUST_KP_NO = T_CUST_KP_NO;

        IF T_COUNT > 0
        THEN
            RES := 'DATA ALREADY EXISTS, PLEASE CHECK!';
            RAISE T_EXIT;
        END IF;

        INSERT INTO MES1.C_LCR_BASE (DATA1,
                                     CUST_KP_NO,
                                     STANDARD_VALUE,
                                     MAX_VALUE,
                                     MIN_VALUE,
                                     KP_NO_UNIT,
                                     DATA2,
                                     CREATE_TIME,
                                     EMP_NO)
             VALUES (T_MODEL_NAME,
                     T_CUST_KP_NO,
                     T_STANDARD_VALUE,
                     T_MAX_VALUE,
                     T_MIN_VALUE,
                     T_KP_NO_UNIT,
                     T_KP_TEST_TYPE,
                     SYSDATE,
                     T_EMP_NO);

        SELECT    'ADD => '
               || DATA1
               || ': '
               || CUST_KP_NO
               || ': '
               || STANDARD_VALUE
               || '; '
               || MAX_VALUE
               || '; '
               || MIN_VALUE
               || '; '
               || KP_NO_UNIT
               || '; '
               || DATA2
          INTO T_ACTION_DESC
          FROM MES1.C_LCR_BASE
         WHERE CUST_KP_NO = T_CUST_KP_NO;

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
    ELSIF IN_EVENT = 'GET_DATA_BY_ROWID'
    THEN
        T_ROWID := JSON_EXT.GET_STRING (T_IN_DATA, 'ROW_ID');

        OPEN RES_TABLE FOR SELECT DATA1     AS MODEL_NAME,
                                  CUST_KP_NO,
                                  STANDARD_VALUE,
                                  MAX_VALUE,
                                  MIN_VALUE,
                                  KP_NO_UNIT,
                                  EMP_NO,
                                  DATA2     AS KP_TEST_TYPE
                             FROM MES1.C_LCR_BASE
                            WHERE ROWID = T_ROWID;
    ELSIF IN_EVENT = 'GET_KP_NO_UNIT_DATA'
    THEN
        OPEN RES_TABLE FOR SELECT DISTINCT KP_NO_UNIT
                             FROM MES1.C_LCR_BASE;
    ELSIF IN_EVENT = 'GET_KP_TEST_TYPE_DATA'
    THEN
        OPEN RES_TABLE FOR SELECT DISTINCT DATA2
                             FROM MES1.C_LCR_BASE
                            WHERE DATA2 IS NOT NULL;
    ELSIF IN_EVENT = 'EDIT_CONFIG'
    THEN
        T_MODEL_NAME := JSON_EXT.GET_STRING (T_IN_DATA, 'MODEL_NAME');
        T_STANDARD_VALUE := JSON_EXT.GET_STRING (T_IN_DATA, 'STANDARD_VALUE');
        T_MAX_VALUE := JSON_EXT.GET_STRING (T_IN_DATA, 'MAX_VALUE');
        T_MIN_VALUE := JSON_EXT.GET_STRING (T_IN_DATA, 'MIN_VALUE');
        T_KP_NO_UNIT := JSON_EXT.GET_STRING (T_IN_DATA, 'KP_NO_UNIT');
        T_KP_TEST_TYPE := JSON_EXT.GET_STRING (T_IN_DATA, 'KP_TEST_TYPE');
        T_EMP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'EMP_NO');
        T_IP_CLIENT := JSON_EXT.GET_STRING (T_IN_DATA, 'IP_CLIENT');
        T_ROWID := JSON_EXT.GET_STRING (T_IN_DATA, 'ROW_ID');


        SELECT    'UPDATE => '
               || DATA1
               || '; '
               || CUST_KP_NO
               || '; '
               || STANDARD_VALUE
               || '; '
               || MAX_VALUE
               || '; '
               || MIN_VALUE
               || '; '
               || KP_NO_UNIT
               || '; '
               || DATA2
          INTO T_ACTION_DESC
          FROM MES1.C_LCR_BASE
         WHERE ROWID = T_ROWID AND ROWNUM = 1;



        UPDATE MES1.C_LCR_BASE
           SET DATA1 = T_MODEL_NAME,
               STANDARD_VALUE = T_STANDARD_VALUE,
               MAX_VALUE = T_MAX_VALUE,
               MIN_VALUE = T_MIN_VALUE,
               KP_NO_UNIT = T_KP_NO_UNIT,
               DATA2 = T_KP_TEST_TYPE,
               EMP_NO = T_EMP_NO
         WHERE ROWID = T_ROWID;

        T_ACTION_DESC :=
               T_ACTION_DESC
            || ' --> NEW: '
            || T_MODEL_NAME
            || '; '
            || T_STANDARD_VALUE
            || '; '
            || T_MAX_VALUE
            || '; '
            || T_MIN_VALUE
            || '; '
            || T_KP_NO_UNIT
            || '; '
            || T_KP_TEST_TYPE;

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

        SELECT    'DELETE => '
               || DATA1
               || ': '
               || CUST_KP_NO
               || ': '
               || STANDARD_VALUE
               || '; '
               || MAX_VALUE
               || '; '
               || MIN_VALUE
               || '; '
               || KP_NO_UNIT
               || '; '
               || DATA2
          INTO T_ACTION_DESC
          FROM MES1.C_LCR_BASE
         WHERE ROWID = T_ROWID;

        DELETE FROM MES1.C_LCR_BASE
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

    RES := 'OK' || IN_EVENT;

    COMMIT;
EXCEPTION
    WHEN T_EXIT
    THEN
        ROLLBACK;
    WHEN OTHERS
    THEN
        RES :=
               'EXCEPTION MES1.KIT_LCR_CONFIG: '
            || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
        ROLLBACK;
END;
/

