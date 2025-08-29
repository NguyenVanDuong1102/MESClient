CREATE OR REPLACE PROCEDURE MES1.KIT_TR_TOOLROOM (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     CLOB,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Created by Tuan Tran 2024/10/02------------------------
    T_IN_DATA   JSON;
    T_COUNT     NUMBER;
    T_EMP_NO    VARCHAR2 (20);
    T_TRSN      VARCHAR2 (100);
    T_BD_NAME   VARCHAR2 (50);
    T_EXIT      EXCEPTION;
BEGIN
    RES := 'NG';
    T_IN_DATA := JSON (IN_DATA);

    OPEN RES_TABLE FOR SELECT 'NO TABLE RETURN' MESSAGE FROM DUAL;

    IF IN_EVENT = 'GET_CMB_DIVISION'
    THEN
        SELECT COUNT (*) INTO T_COUNT FROM MES1.C_DIVISION_CONFIG;

        IF T_COUNT = 0
        THEN
            RES := 'NO DIVISION CONFIG DATA!';
            RAISE T_EXIT;
        END IF;

        OPEN RES_TABLE FOR   SELECT DISTINCT BD_CODE, BD_NAME
                               FROM MES1.C_DIVISION_CONFIG
                           ORDER BY BD_NAME;
    ELSIF IN_EVENT = 'CHECKOUT_TRSN'
    THEN
        T_BD_NAME := JSON_EXT.GET_STRING (T_IN_DATA, 'BD_NAME');
        T_TRSN := JSON_EXT.GET_STRING (T_IN_DATA, 'TR_SN');
        T_EMP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'EMP_NO');

        MES1.CHECK_PASS_TRSN (T_TRSN,
                              T_BD_NAME,
                              T_EMP_NO,
                              RES,
                              RES_TABLE);

        IF UPPER (SUBSTR (RES, 1, 2)) <> 'OK'
        THEN
            RAISE T_EXIT;
        END IF;
    ELSIF IN_EVENT = 'RETURN_TRSN'
    THEN
        T_TRSN := JSON_EXT.GET_STRING (T_IN_DATA, 'TR_SN');
        T_EMP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'EMP_NO');

        MES1.TOOLROOM_RETURN_TRSN (T_TRSN,
                                   T_EMP_NO,
                                   RES,
                                   RES_TABLE);

        IF UPPER (SUBSTR (RES, 1, 2)) <> 'OK'
        THEN
            RAISE T_EXIT;
        END IF;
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
               'EXCEPTION MES1.KIT_TR_TOOLROOM:'
            || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
        ROLLBACK;
END;
/
