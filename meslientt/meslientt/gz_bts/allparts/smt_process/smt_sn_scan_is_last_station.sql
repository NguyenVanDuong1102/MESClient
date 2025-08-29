CREATE OR REPLACE FUNCTION MES1.IS_LAST_STATION (T_STATION   IN VARCHAR2,
                                                 T_WO        IN VARCHAR2)
    RETURN VARCHAR2
IS
    ------------------Created by Tuan Tran 2024/09/08, use for SP: MES1.SMT_SN_SCAN-------------------------
    T_P_NO        VARCHAR2 (100);
    T_P_VERSION   VARCHAR2 (100);
    T_PTH_NO      VARCHAR2 (100);
    T_LINE        VARCHAR2 (10);

    CURSOR CUR_RSTMP IS
        SELECT P_NO, P_VERSION
          FROM MES4.R_WO_BASE
         WHERE WO = T_WO;

    CURSOR CUR_STATION_MAX_PTH IS
        SELECT DISTINCT STATION_NAME
          FROM MES1.C_STATION_KP
         WHERE     P_NO = T_P_NO
               AND P_VERSION = T_P_VERSION
               AND STATION_NAME IN
                       (SELECT MAX (STATION_NAME)
                          FROM MES1.C_STATION_KP
                         WHERE     P_NO = T_P_NO
                               AND P_VERSION = T_P_VERSION
                               AND STATION_NAME LIKE 'PTH%');

    CURSOR CUR_STATION_MAX_PTH2 IS
        SELECT DISTINCT STATION_NAME
          FROM MES1.C_STATION_KP
         WHERE     P_NO = T_P_NO
               AND P_VERSION = T_P_VERSION
               AND STATION_NAME IN
                       (SELECT MAX (STATION_NAME)
                          FROM MES1.C_STATION_KP
                         WHERE     P_NO = T_P_NO
                               AND P_VERSION = T_P_VERSION
                               AND STATION_NAME LIKE '%PTH%');

    CURSOR CUR_STATION_MAX_PTH_WITH_LINE IS
        SELECT DISTINCT STATION_NAME
          FROM MES1.C_STATION_KP
         WHERE     P_NO = T_P_NO
               AND P_VERSION = T_P_VERSION
               AND STATION_NAME IN
                       (SELECT MAX (STATION_NAME)
                          FROM MES1.C_STATION_KP
                         WHERE     P_NO = T_P_NO
                               AND P_VERSION = T_P_VERSION
                               AND STATION_NAME LIKE T_LINE || 'PTH%');
BEGIN
    OPEN CUR_RSTMP;

    FETCH CUR_RSTMP INTO T_P_NO, T_P_VERSION;

    CLOSE CUR_RSTMP;

    IF T_P_NO IS NULL OR T_P_VERSION IS NULL
    THEN
        T_P_NO := '';
        T_P_VERSION := '';
    END IF;

    IF SUBSTR (T_STATION, -4, 1) <> '6' AND SUBSTR (T_STATION, -4, 1) <> '7'
    THEN
        OPEN CUR_STATION_MAX_PTH;

        FETCH CUR_STATION_MAX_PTH INTO T_PTH_NO;

        CLOSE CUR_STATION_MAX_PTH;

        IF T_PTH_NO IS NULL
        THEN
            OPEN CUR_STATION_MAX_PTH2;

            FETCH CUR_STATION_MAX_PTH2 INTO T_PTH_NO;

            CLOSE CUR_STATION_MAX_PTH2;

            IF T_PTH_NO IS NOT NULL
            THEN
                T_PTH_NO := SUBSTR (T_PTH_NO, -1);
            ELSE
                T_PTH_NO := '';
            END IF;
        ELSE
            T_PTH_NO := SUBSTR (T_PTH_NO, 4);
        END IF;

        IF SUBSTR (T_STATION, -LENGTH (T_PTH_NO)) = T_PTH_NO
        THEN
            RETURN 'TRUE';
        ELSE
            RETURN 'FALSE';
        END IF;
    ELSE
        IF SUBSTR (T_STATION, -4, 1) = '6'
        THEN
            T_LINE := 'P4';
        ELSIF SUBSTR (T_STATION, -4, 1) = '7'
        THEN
            T_LINE := 'P5';
        END IF;

        OPEN CUR_STATION_MAX_PTH_WITH_LINE;

        FETCH CUR_STATION_MAX_PTH_WITH_LINE INTO T_PTH_NO;

        CLOSE CUR_STATION_MAX_PTH_WITH_LINE;

        IF T_PTH_NO IS NOT NULL
        THEN
            T_PTH_NO := SUBSTR (T_PTH_NO, 6);
        ELSE
            T_PTH_NO := '';
        END IF;

        IF SUBSTR (T_STATION, -LENGTH (T_PTH_NO)) = T_PTH_NO
        THEN
            RETURN 'TRUE';
        ELSE
            RETURN 'FALSE';
        END IF;
    END IF;
EXCEPTION
    WHEN OTHERS
    THEN
        ROLLBACK;
END;
/
