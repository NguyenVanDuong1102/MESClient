CREATE OR REPLACE PROCEDURE MES1.SMT_MANAGEBT (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     CLOB,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Created by Tuan Tran 2024/01/30-------------------------
    T_IN_DATA        JSON;
    T_COUNT          NUMBER;
    T_EXIT           EXCEPTION;
    T_P_SN           VARCHAR2 (20);
    T_PROCESS_FLAG   VARCHAR2 (20);
BEGIN
    RES := 'NG';
    T_IN_DATA := JSON (IN_DATA);

    OPEN RES_TABLE FOR SELECT 'NO TABLE RETURN' MESSAGE FROM DUAL;

    IF IN_EVENT = 'GET_AUTOSCAN_DATA'
    THEN
        T_P_SN := JSON_EXT.GET_STRING (T_IN_DATA, 'P_SN');
        T_PROCESS_FLAG := JSON_EXT.GET_STRING (T_IN_DATA, 'PROCESS_FLAG');

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_TR_PRODUCT_DETAIL
         WHERE P_SN = T_P_SN AND PROCESS_FLAG = T_PROCESS_FLAG;

        IF T_COUNT = 0
        THEN
            RES := 'NO DATA.';
            RAISE T_EXIT;
        END IF;

        OPEN RES_TABLE FOR
            SELECT *
              FROM MES4.R_TR_PRODUCT_DETAIL
             WHERE P_SN = T_P_SN AND PROCESS_FLAG = T_PROCESS_FLAG;
    ELSIF IN_EVENT = 'GET_KPNO_ERROR'
    THEN
          SELECT COUNT (*)
            INTO T_COUNT
            FROM MES4.R_JOB_RECORD
           WHERE CATEGORY = 'KPNO_ERROR' AND WORK_TIME > SYSDATE - 2
        ORDER BY WORK_TIME DESC;

        IF T_COUNT = 0
        THEN
            RES := 'NO DATA.';
            RAISE T_EXIT;
        END IF;

        OPEN RES_TABLE FOR
              SELECT *
                FROM MES4.R_JOB_RECORD
               WHERE CATEGORY = 'KPNO_ERROR' AND WORK_TIME > SYSDATE - 2
            ORDER BY WORK_TIME DESC;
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
               'EXCEPTION MES1.SMT_MANAGEBT: '
            || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
        ROLLBACK;
END;
/
