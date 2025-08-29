CREATE OR REPLACE PROCEDURE MES1.MES_SMT_CHECK_STENCIL (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     CLOB,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Created by Tuan Tran 2024/05/07-------------------------
    T_IN_DATA   JSON;
    T_EXIT      EXCEPTION;
BEGIN
    RES := 'NG';
    T_IN_DATA := JSON (IN_DATA);

    OPEN RES_TABLE FOR SELECT 'NO TABLE RETURN' MESSAGE FROM DUAL;

    IF IN_EVENT = 'GET_STENCIL_DATA_NO_LOG'
    THEN
        OPEN RES_TABLE FOR
            SELECT ROWNUM,
                   A.STENCIL_SN,
                   A.LINE_NAME,
                   A.WO,
                   A.USE_TIMES,
                   A.START_TIME,
                   A.START_EMP,
                   B.LOCATION,
                   B.LIMIT_WASH_TIME,
                   CEIL (
                         B.LIMIT_WASH_TIME
                       - (((SYSDATE - A.START_TIME) * 24) * 60))    TIME
              FROM MES4.R_STENCIL_WIP A, MES1.C_STENCIL_BASE B
             WHERE A.STENCIL_SN = B.STENCIL_SN;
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
               'EXCEPTION MES1.MES_SMT_CHECK_STENCIL: '
            || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
        ROLLBACK;
END;
/
