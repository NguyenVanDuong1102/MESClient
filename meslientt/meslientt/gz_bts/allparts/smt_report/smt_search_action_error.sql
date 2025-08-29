CREATE OR REPLACE PROCEDURE MES1.SMT_SEARCH_ACTION_ERROR (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     VARCHAR2,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
----------------- CREATE BY NCT 08/11/2024 ------------------------
IS
    V_TIME            VARCHAR2 (10);
    V_PERIOD          VARCHAR2 (100);
    V_ACTION          MES4.R_ABNORMAL_DATA_T.SECTION%TYPE;
    V_EMP_ID          MES4.R_ABNORMAL_DATA_T.EMP_NO%TYPE;
    V_START_DATE      DATE;
    V_END_DATE        DATE;
    V_IS_FIRST_TIME   VARCHAR2 (5);
    V_LANG            VARCHAR2 (20);
    V_COUNT           NUMBER;
    V_EXIT            EXCEPTION;
BEGIN
    RES := 'NG';

    OPEN RES_TABLE FOR SELECT 'NO DATA' MESSAGE FROM DUAL;

    --V_IN_DATA := JSON (IN_DATA);

    CASE IN_EVENT
        WHEN 'GET_ALL_ACTION'
        THEN
            OPEN RES_TABLE FOR   SELECT DISTINCT SECTION
                                   FROM MES4.R_ABNORMAL_DATA_T
                                  WHERE SECTION LIKE 'ACTION%'
                               ORDER BY SECTION;
        WHEN 'SEARCH_DATA'
        THEN
            V_END_DATE := SYSDATE;
            V_TIME := TRIM (SUBSTR (IN_DATA, 1, 20));
            V_PERIOD := TRIM (SUBSTR (IN_DATA, 21, 60));
            V_ACTION := TRIM (SUBSTR (IN_DATA, 81, 20));
            V_EMP_ID := TRIM (SUBSTR (IN_DATA, 101, 20));
            V_IS_FIRST_TIME := TRIM (SUBSTR (IN_DATA, 121, 20));
            V_LANG := TRIM (SUBSTR (IN_DATA, 141));

            CASE V_TIME
                WHEN '0'
                THEN
                    V_START_DATE :=
                        TO_DATE ('01/01/2000 01:01:01',
                                 'DD/MM/YYYY HH24:MI:SS');
                    V_END_DATE :=
                        TO_DATE ('01/01/2100 01:01:01',
                                 'DD/MM/YYYY HH24:MI:SS');
                WHEN '1'
                THEN
                    V_START_DATE := TRUNC (SYSDATE) + (1 / 86400);
                    V_END_DATE :=
                          TRUNC (SYSDATE)
                        + (23 / 24)
                        + (59 / 1440)
                        + (59 / 86400);
                WHEN '7'
                THEN
                    V_START_DATE := SYSDATE - 7;
                WHEN '30'
                THEN
                    V_START_DATE := ADD_MONTHS (V_END_DATE, -1);
                WHEN '90'
                THEN
                    V_START_DATE := ADD_MONTHS (V_END_DATE, -3);
                WHEN '365'
                THEN
                    V_START_DATE := ADD_MONTHS (V_END_DATE, -12);
                WHEN '-1'
                THEN
                    IF V_PERIOD IS NULL OR V_PERIOD = ''
                    THEN
                        RES := MES1.GET_MESSAGE_BY_EC (V_LANG, 'BTSAPS00410');
                        RAISE V_EXIT;
                    END IF;

                    V_START_DATE :=
                        TO_DATE (
                            TRIM (
                                SUBSTR (V_PERIOD,
                                        1,
                                        INSTR (V_PERIOD, '--') - 1)),
                            'DD/MM/YYYY HH24:MI:SS');

                    V_END_DATE :=
                        TO_DATE (
                            TRIM (
                                SUBSTR (V_PERIOD, INSTR (V_PERIOD, '--') + 2)),
                            'DD/MM/YYYY HH24:MI:SS');
                ELSE
                    RES := MES1.GET_MESSAGE_BY_EC (V_LANG, 'BTSAPS00409');
                    RAISE V_EXIT;
            END CASE;

            IF V_ACTION = 'ALL'
            THEN
                V_ACTION := 'ACTION';
            END IF;

            IF V_IS_FIRST_TIME = '1'
            THEN
                OPEN RES_TABLE FOR
                      SELECT PROGRAM_NAME,
                             EMP_NO,
                             INPUT_DATA,
                             DATA_TYPE,
                             GROUP_NAME,
                             SECTION,
                             LOCATION,
                             TO_CHAR (IN_STATION_TIME, 'DD/MM/YYYY HH24:MI:SS')
                                 IN_STATION_TIME,
                             IP_ADDRESS,
                             ERROR_CODE,
                             ERROR_DESC,
                             OWNER
                        FROM MES4.R_ABNORMAL_DATA_T
                       WHERE SECTION LIKE V_ACTION || '%' AND ROWNUM <= 200
                    ORDER BY IN_STATION_TIME DESC;
            ELSE
                SELECT COUNT (*)
                  INTO V_COUNT
                  FROM MES4.R_ABNORMAL_DATA_T
                 WHERE     SECTION LIKE V_ACTION || '%'
                       AND EMP_NO LIKE '%' || V_EMP_ID || '%'
                       AND IN_STATION_TIME BETWEEN V_START_DATE
                                               AND V_END_DATE;

                IF V_COUNT >= 200000
                THEN
                    RES := MES1.GET_MESSAGE_BY_EC (V_LANG, 'BTSAPS00408');
                    RAISE V_EXIT;
                END IF;

                OPEN RES_TABLE FOR
                      SELECT PROGRAM_NAME,
                             EMP_NO,
                             INPUT_DATA,
                             DATA_TYPE,
                             GROUP_NAME,
                             SECTION,
                             LOCATION,
                             TO_CHAR (IN_STATION_TIME, 'DD/MM/YYYY HH24:MI:SS')
                                 IN_STATION_TIME,
                             IP_ADDRESS,
                             ERROR_CODE,
                             ERROR_DESC,
                             OWNER
                        FROM MES4.R_ABNORMAL_DATA_T
                       WHERE     SECTION LIKE V_ACTION || '%'
                             AND EMP_NO LIKE '%' || V_EMP_ID || '%'
                             AND IN_STATION_TIME BETWEEN V_START_DATE
                                                     AND V_END_DATE
                    ORDER BY IN_STATION_TIME DESC;
            END IF;
    END CASE;

    RES := 'OK ' || IN_EVENT;
EXCEPTION
    WHEN V_EXIT
    THEN
        ROLLBACK;
    WHEN OTHERS
    THEN
        RES :=
               'EXCEPTION MES1.SMT_SEARCH_ACTION_ERROR: '
            || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
        ROLLBACK;
END;
/
