CREATE OR REPLACE PROCEDURE MES1.SMT_CHECK_FEEDER (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     CLOB,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Created by Oliver 2024/09/26-------------------------
    T_IN_DATA   JSON;
    T_FEEDER    VARCHAR2 (50);
    T_COUNT     NUMBER;
    T_EXIT      EXCEPTION;
BEGIN
    RES := 'NG';

    OPEN RES_TABLE FOR SELECT 'NO TABLE RETURN' MESSAGE FROM DUAL;

    IF IN_EVENT = 'SEARCH_ALL'
    THEN
        OPEN RES_TABLE FOR   SELECT WO,
                                    FEEDER_NO,
                                    FEEDER_TYPE,
                                    STATION,
                                    P_NO,
                                    P_VERSION,
                                    STATION_FLAG,
                                    SLOT_NO,
                                    SMT_CODE,
                                    EMP_NO,
                                    WORK_TIME,
                                    PROCESS_FLAG
                               FROM MES4.R_STATION_WIP
                              WHERE FEEDER_NO IS NOT NULL
                           ORDER BY WORK_TIME DESC;
    ELSIF IN_EVENT = 'SEARCH_FEEDER'
    THEN
        T_IN_DATA := JSON (IN_DATA);
        T_FEEDER := JSON_EXT.GET_STRING (T_IN_DATA, 'FEEDER');

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_STATION_WIP
         WHERE FEEDER_NO = T_FEEDER;

        IF T_COUNT > 0
        THEN
            OPEN RES_TABLE FOR SELECT WO,
                                      FEEDER_NO,
                                      FEEDER_TYPE,
                                      STATION,
                                      P_NO,
                                      P_VERSION,
                                      STATION_FLAG,
                                      SLOT_NO,
                                      SMT_CODE,
                                      EMP_NO,
                                      WORK_TIME,
                                      PROCESS_FLAG
                                 FROM MES4.R_STATION_WIP
                                WHERE FEEDER_NO = T_FEEDER;
        ELSE
            RES := 'HAVE NOT FEEDER NO. PLEASE CALL IT CHECK!';
            RAISE T_EXIT;
        END IF;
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
               'EXCEPTION MES1.SMT_CHECK_FEEDER: '
            || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
        ROLLBACK;
END;
/
