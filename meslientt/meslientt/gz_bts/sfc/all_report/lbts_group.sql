CREATE OR REPLACE PROCEDURE AP.STOCKIN_STATUS (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     CLOB,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Create by Bui Xuan Hieu 2023/11/07--------------------------
    Q_IN_DATA   JSON;
    Q_SKUNO     VARCHAR2 (20 BYTE);
    Q_WO     VARCHAR2 (20 BYTE);
    Q_START_DATE     VARCHAR2 (30 BYTE);
    Q_END_DATE     VARCHAR2 (30 BYTE);
    Q_EXIT      EXCEPTION;
BEGIN
    RES := 'NG';
    Q_IN_DATA := JSON (IN_DATA);

    OPEN RES_TABLE FOR SELECT 'NO TABLE RETURN' MESSAGE FROM DUAL;

    IF IN_EVENT = 'FIND_ALL'
    THEN
        Q_SKUNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SKUNO ');
        Q_WO := JSON_EXT.GET_STRING (Q_IN_DATA, 'WO');
        Q_START_DATE := JSON_EXT.GET_STRING (Q_IN_DATA, 'START_DATE');
        Q_END_DATE := JSON_EXT.GET_STRING (Q_IN_DATA, 'END_DATE');
        OPEN RES_TABLE FOR
            SELECT DISTINCT b.skuno,
                COUNT(*) AS QTY
            FROM   mfworkstatus a,
                   sfcshippack b
            WHERE  a.location = packno
                   AND a.completed = 1
                   AND a.completedate >= To_date(Q_START_DATE, 'YYYY/MM/DD HH24:MI:SS')
                   AND a.completedate <= To_date(Q_END_DATE, 'YYYY/MM/DD HH24:MI:SS')
                   AND (skuno = Q_SKUNO
                   OR workorderno = Q_WO)
            GROUP  BY skuno
            ORDER  BY skuno ;

        RES := 'OK FIND_ALL_STOCKIN_STATUS';
    
    END IF;


    COMMIT;
EXCEPTION
    WHEN Q_EXIT
    THEN
        ROLLBACK;
    WHEN OTHERS
    THEN
        RES :=
               'EXCEPTION AP.SHIPPING_DATA_REPORT:'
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
                     'SHIPPING_DATA_REPORT',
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
/