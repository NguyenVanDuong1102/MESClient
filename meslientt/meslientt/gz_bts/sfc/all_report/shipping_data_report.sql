CREATE OR REPLACE PROCEDURE AP.SHIPPING_DATA_REPORT (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     CLOB,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Create by Bui Xuan Hieu 2023/11/07--------------------------
    Q_IN_DATA   JSON;
    Q_DN_NO     VARCHAR2 (20 BYTE);
    Q_EXIT      EXCEPTION;
BEGIN
    RES := 'NG';
    Q_IN_DATA := JSON (IN_DATA);

    OPEN RES_TABLE FOR SELECT 'NO TABLE RETURN' MESSAGE FROM DUAL;

    IF IN_EVENT = 'FIND_ALL'
    THEN
        OPEN RES_TABLE FOR
            SELECT *
              FROM (SELECT DN_NO,
                           SKUNO,
                           PALLETNO,
                           PALLET_INDEX,
                           PO,
                           CUSTPO,
                           LABELCHECK
                      FROM R_SHIPPING_PALLET_DETAIL)
             WHERE ROWNUM <= 200;

        RES := 'OK FIND_ALL_INPLANT_CONTROL';
    ELSIF IN_EVENT = 'FIND_ONE'
    THEN
        Q_DN_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'DN_NO');
        OPEN RES_TABLE FOR
        SELECT DN_NO,
               SKUNO,
               PALLETNO,
               PALLET_INDEX,
               PO,
               CUSTPO,
               LABELCHECK
          FROM R_SHIPPING_PALLET_DETAIL
         WHERE DN_NO = Q_DN_NO;

        RES := 'OK FIND_ONE_SHIPPING_DATA_REPORT';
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

