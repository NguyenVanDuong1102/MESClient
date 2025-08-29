CREATE OR REPLACE PROCEDURE AP.TRACKING_BY_PARTNO (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     CLOB,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Create by Bui Xuan Hieu 6/21/2024--------------------------
    Q_IN_DATA     JSON;
    Q_KP_NO       VARCHAR2 (30 BYTE);
    Q_DATE_CODE   VARCHAR2 (30 BYTE);
    Q_MFR_CODE    VARCHAR2 (30 BYTE);
    H_TEMP_IN_DATA CLOB;
    Q_EXIT        EXCEPTION;
BEGIN
    RES := 'NG';
    BEGIN
        H_TEMP_IN_DATA := IN_DATA;
        H_TEMP_IN_DATA := REPLACE (H_TEMP_IN_DATA, '\n', '');
        H_TEMP_IN_DATA := REPLACE (H_TEMP_IN_DATA, '\t', '');
        H_TEMP_IN_DATA := REPLACE (H_TEMP_IN_DATA, '\u', '');
        H_TEMP_IN_DATA := REPLACE (H_TEMP_IN_DATA, ';', '');
        H_TEMP_IN_DATA := REPLACE (H_TEMP_IN_DATA, chr(10), '');
        H_TEMP_IN_DATA := REPLACE (H_TEMP_IN_DATA, chr(9), '');
        Q_IN_DATA := JSON (H_TEMP_IN_DATA);
    EXCEPTION
        WHEN OTHERS
        THEN
            RES := 'OK SEARCH_ALL_SUGGEST';
            RAISE Q_EXIT;
    END;
    OPEN RES_TABLE FOR SELECT 'NO TABLE RETURN' MESSAGE FROM DUAL;

    IF IN_EVENT = 'SEARCH'
    THEN
        Q_KP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'KP_NO');
        Q_DATE_CODE := JSON_EXT.GET_STRING (Q_IN_DATA, 'DATE_CODE');
        Q_MFR_CODE := JSON_EXT.GET_STRING (Q_IN_DATA, 'MFR_CODE');

        OPEN RES_TABLE FOR
              SELECT C.SKUNO,
                     C.SKUVERSION,
                     E.SYSSERIALNO,
                     E.WORKORDERNO,
                     DECODE (E.REPAIRHELD, '0', 'PASS', 'FAIL')
                         AS REPAIEHELD,
                     E.NEXTEVENT,
                     TO_CHAR (E.LASTEDITDT, 'YYYY/MM/DD HH24:MI:SS')
                         LASTEDITDT,
                     E.LOCATION
                FROM MES4.R_TR_PRODUCT_DETAIL A,
                     MES4.R_TR_CODE_DETAIL   B,
                     MFWORKORDER             C,
                     MFWORKSTATUS            E
               WHERE     (    A.TR_CODE = B.TR_CODE
                          AND A.WO = C.WORKORDERNO
                          AND A.P_SN = E.SYSSERIALNO)
                     AND B.KP_NO = Q_KP_NO
                     AND (B.DATE_CODE = Q_DATE_CODE OR Q_DATE_CODE IS NULL)
                     AND (B.MFR_CODE = Q_MFR_CODE OR Q_MFR_CODE IS NULL)
            ORDER BY B.STATION, B.KP_NO;

        RES := 'OK FIND_ONE_TRACKING_BY_PARTNO';
    ELSIF IN_EVENT = 'SEARCH_ALL_SUGGEST'
    THEN
        OPEN RES_TABLE FOR
            SELECT KP_NO, '' DATE_CODE, '' MFR_CODE
              FROM MES4.R_TR_CODE_DETAIL
            UNION
            SELECT '' KP_NO, DATE_CODE, '' MFR_CODE
              FROM MES4.R_TR_CODE_DETAIL
            UNION
            SELECT '' KP_NO, '' DATE_CODE, MFR_CODE
              FROM MES4.R_TR_CODE_DETAIL;

        RES := 'OK SEARCH_ALL_SUGGEST';
    END IF;

    COMMIT;
EXCEPTION
    WHEN Q_EXIT
    THEN
        ROLLBACK;
    WHEN OTHERS
    THEN
        RES :=
               'EXCEPTION AP.TRACKING_BY_PARTNO:'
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
                     'TRACKING_BY_PARTNO',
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