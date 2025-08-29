CREATE OR REPLACE PROCEDURE AP.TRACKING_BY_SN (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     CLOB,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Create by Bui Xuan Hieu 6/21/2024--------------------------
    Q_IN_DATA       JSON;
    Q_SYSSERIALNO   VARCHAR2 (30 BYTE);
    Q_TR_SN         VARCHAR2 (30 BYTE);
    Q_COUNT         INT;
    Q_EXIT          EXCEPTION;
BEGIN
    RES := 'NG';

    Q_IN_DATA := JSON (IN_DATA);

    OPEN RES_TABLE FOR SELECT 'NO TABLE RETURN' MESSAGE FROM DUAL;

    IF IN_EVENT = 'SEARCH'
    THEN
        Q_SYSSERIALNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SYSSERIALNO');
        Q_TR_SN := JSON_EXT.GET_STRING (Q_IN_DATA, 'TR_SN');

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM MFSYSCSERIAL
         WHERE     SYSSERIALNO = Q_SYSSERIALNO
               AND EVENTPOINT LIKE 'DISPENSE_GEL%';

        IF Q_COUNT > 0
        THEN
            SELECT COUNT (*)
              INTO Q_COUNT
              FROM MFSYSCSERIAL
             WHERE     SYSSERIALNO = Q_SYSSERIALNO
                   AND EVENTPOINT LIKE 'DISPENSE_GEL%'
                   AND ORIGINALCSN = Q_TR_SN
                   AND CSERIALNO <> ORIGINALCSN;

            IF Q_COUNT > 0
            THEN                                            -- for Last Gel SN
                OPEN RES_TABLE FOR
                    SELECT DISTINCT A.P_SN             AS SYSSERIALNO,
                                    b.STATION,
                                    B.TR_SN,
                                    B.KP_NO,
                                    D.CATEGORYNAME     KP_DESCRIPTION,
                                    B.DATE_CODE,
                                    LOT_CODE,
                                    MFR_KP_NO,
                                    F.MFR_NAME,
                                    EVENTPOINT         LOCATION,
                                    B.STANDARD_QTY     AS QTY,
                                    D.LASTEDITDT,
                                    B.EMP_NO
                      FROM MES4.R_TR_PRODUCT_DETAIL  A
                           JOIN MES4.R_TR_CODE_DETAIL B
                               ON A.TR_CODE = B.TR_CODE
                           JOIN MFSYSCSERIAL D
                               ON     A.P_SN = D.SYSSERIALNO
                                  AND EVENTPOINT LIKE 'DISPENSE_GEL%'
                                  AND B.TR_SN = D.CSERIALNO
                                  AND D.LASTEDITDT = A.WORK_TIME
                           JOIN MES4.R_TR_SN E ON B.TR_SN = E.TR_SN
                           JOIN mes1.c_mfr_config@btsgzaps F
                               ON B.MFR_CODE = F.MFR_CODE
                     WHERE B.TR_SN = Q_TR_SN;
            ELSE
                SELECT COUNT (*)
                  INTO Q_COUNT
                  FROM MFWORKSTATUS
                 WHERE SYSSERIALNO = Q_SYSSERIALNO;

                IF Q_COUNT = 0                                    -- for cover
                THEN
                    IF Q_TR_SN IS NOT NULL AND LENGTH (Q_TR_SN) > 0
                    THEN
                        OPEN RES_TABLE FOR
                            SELECT A.P_SN             AS SYSSERIALNO,
                                   b.STATION,
                                   B.TR_SN,
                                   B.KP_NO,
                                   D.CATEGORYNAME     KP_DESCRIPTION,
                                   B.DATE_CODE,
                                   LOT_CODE,
                                   MFR_KP_NO,
                                   F.MFR_NAME,
                                   EVENTPOINT         LOCATION,
                                   B.STANDARD_QTY     AS QTY,
                                   D.LASTEDITDT,
                                   B.EMP_NO
                              FROM MES4.R_TR_PRODUCT_DETAIL  A
                                   JOIN MES4.R_TR_CODE_DETAIL B
                                       ON A.TR_CODE = B.TR_CODE
                                   JOIN MFSYSCSERIAL D
                                       ON     A.P_SN = D.SYSSERIALNO
                                          AND EVENTPOINT LIKE 'DISPENSE_GEL%'
                                          AND B.TR_SN = D.CSERIALNO
                                          AND D.LASTEDITDT = A.WORK_TIME
                                   JOIN MES4.R_TR_SN E ON B.TR_SN = E.TR_SN
                                   JOIN mes1.c_mfr_config@btsgzaps F
                                       ON B.MFR_CODE = F.MFR_CODE
                             WHERE     A.P_SN = Q_SYSSERIALNO
                                   AND B.TR_SN = Q_TR_SN;
                    ELSE
                        OPEN RES_TABLE FOR
                            SELECT A.P_SN             AS SYSSERIALNO,
                                   b.STATION,
                                   B.TR_SN,
                                   B.KP_NO,
                                   D.CATEGORYNAME     KP_DESCRIPTION,
                                   B.DATE_CODE,
                                   LOT_CODE,
                                   MFR_KP_NO,
                                   F.MFR_NAME,
                                   EVENTPOINT         LOCATION,
                                   B.STANDARD_QTY     AS QTY,
                                   D.LASTEDITDT,
                                   B.EMP_NO
                              FROM MES4.R_TR_PRODUCT_DETAIL  A
                                   JOIN MES4.R_TR_CODE_DETAIL B
                                       ON A.TR_CODE = B.TR_CODE
                                   JOIN MFSYSCSERIAL D
                                       ON     A.P_SN = D.SYSSERIALNO
                                          AND EVENTPOINT LIKE 'DISPENSE_GEL%'
                                          AND B.TR_SN = D.CSERIALNO
                                          AND D.LASTEDITDT = A.WORK_TIME
                                   JOIN MES4.R_TR_SN E ON B.TR_SN = E.TR_SN
                                   JOIN mes1.c_mfr_config@btsgzaps F
                                       ON B.MFR_CODE = F.MFR_CODE
                             WHERE A.P_SN = Q_SYSSERIALNO;
                    END IF;
                ELSE                                               -- for unit
                    IF Q_TR_SN IS NOT NULL OR Q_TR_SN <> ''
                    THEN
                        OPEN RES_TABLE FOR
                            SELECT A.P_SN             AS SYSSERIALNO,
                                   C.SKUNO,
                                   C.SKUVERSION,
                                   C.WORKORDERNO,
                                   b.STATION,
                                   B.TR_SN,
                                   B.KP_NO,
                                   D.CATEGORYNAME     KP_DESCRIPTION,
                                   B.DATE_CODE,
                                   LOT_CODE,
                                   MFR_KP_NO,
                                   F.MFR_NAME,
                                   EVENTPOINT         LOCATION,
                                   B.STANDARD_QTY     AS QTY,
                                   D.LASTEDITDT,
                                   B.EMP_NO
                              FROM MES4.R_TR_PRODUCT_DETAIL  A
                                   JOIN MES4.R_TR_CODE_DETAIL B
                                       ON A.TR_CODE = B.TR_CODE
                                   JOIN MFWORKORDER C ON A.WO = C.WORKORDERNO
                                   JOIN MFSYSCSERIAL D
                                       ON     A.P_SN = D.SYSSERIALNO
                                          AND EVENTPOINT LIKE 'DISPENSE_GEL%'
                                          AND B.TR_SN = D.CSERIALNO
                                          AND D.LASTEDITDT = A.WORK_TIME
                                   JOIN MES4.R_TR_SN E ON B.TR_SN = E.TR_SN
                                   JOIN mes1.c_mfr_config@btsgzaps F
                                       ON B.MFR_CODE = F.MFR_CODE
                             WHERE     A.P_SN = Q_SYSSERIALNO
                                   AND B.TR_SN = Q_TR_SN;
                    ELSE
                        OPEN RES_TABLE FOR
                            SELECT A.P_SN             AS SYSSERIALNO,
                                   C.SKUNO,
                                   C.SKUVERSION,
                                   C.WORKORDERNO,
                                   b.STATION,
                                   B.TR_SN,
                                   B.KP_NO,
                                   D.CATEGORYNAME     KP_DESCRIPTION,
                                   B.DATE_CODE,
                                   LOT_CODE,
                                   MFR_KP_NO,
                                   F.MFR_NAME,
                                   EVENTPOINT         LOCATION,
                                   B.STANDARD_QTY     AS QTY,
                                   D.LASTEDITDT,
                                   B.EMP_NO
                              FROM MES4.R_TR_PRODUCT_DETAIL  A
                                   JOIN MES4.R_TR_CODE_DETAIL B
                                       ON A.TR_CODE = B.TR_CODE
                                   JOIN MFWORKORDER C ON A.WO = C.WORKORDERNO
                                   JOIN MFSYSCSERIAL D
                                       ON     A.P_SN = D.SYSSERIALNO
                                          AND EVENTPOINT LIKE 'DISPENSE_GEL%'
                                          AND B.TR_SN = D.CSERIALNO
                                          AND D.LASTEDITDT = A.WORK_TIME
                                   JOIN MES4.R_TR_SN E ON B.TR_SN = E.TR_SN
                                   JOIN mes1.c_mfr_config@btsgzaps F
                                       ON B.MFR_CODE = F.MFR_CODE
                             WHERE A.P_SN = Q_SYSSERIALNO;
                    END IF;
                END IF;
            END IF;
        ELSE
            OPEN RES_TABLE FOR
                  SELECT A.P_SN             AS SYSSERIALNO,
                         C.SKUNO,
                         C.SKUVERSION,
                         STATION,
                         TR_SN,
                         B.KP_NO,
                         B.MFR_CODE,
                         B.DATE_CODE,
                         C.WORKORDERNO,
                         B.STANDARD_QTY     AS QTY,
                         B.WORK_TIME,
                         B.EMP_NO
                    FROM MES4.R_TR_PRODUCT_DETAIL A
                         JOIN MES4.R_TR_CODE_DETAIL B USING (TR_CODE)
                         JOIN MFWORKORDER C ON A.WO = C.WORKORDERNO
                   WHERE A.P_SN = Q_SYSSERIALNO
                ORDER BY B.STATION, B.KP_NO;
        END IF;

        RES := 'OK FIND_ONE_TRACKING_BY_SN';
    END IF;

    COMMIT;
EXCEPTION
    WHEN Q_EXIT
    THEN
        ROLLBACK;
    WHEN OTHERS
    THEN
        RES :=
               'EXCEPTION AP.TRACKING_BY_SN:'
            || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;

        ROLLBACK;

        INSERT INTO SFISM4.R_ABNORMAL_DATA_T (RISK_LEVEL,
                                              PROGRAM_TYPE,
                                              PROGRAM_NAME,
                                              INPUT_DATA,
                                              DATA_TYPE,
                                              SECTION,
                                              IN_STATION_TIME,
                                              IP_ADDRESS,
                                              ERROR_CODE,
                                              ERROR_DESC,
                                              OWNER,
                                              EMP_NO,
                                              ROWS_EFFECTED,
                                              DB_SESSIONS)
             VALUES ('HIGH',
                     'CLOUD_MES_3.0',
                     'TRACKING_BY_SN',
                     'DATA_JSON',
                     'JSON',
                     'SFC_CONFIG',
                     SYSDATE,
                     SYS_CONTEXT ('USERENV', 'IP_ADDRESS'),
                     'IT001',
                     RES,
                     'IT',
                     'IT',
                     0,
                     0);
END;