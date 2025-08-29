CREATE OR REPLACE PROCEDURE AP.WHS_DN_PALLET (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     VARCHAR2,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Create by Simba 2024/08/30--------------------------
    Q_IN_DATA   JSON;
    Q_ACTION    VARCHAR2 (20 BYTE);
    Q_DN_NO     VARCHAR2 (30 BYTE);
    Q_PALLET_NO     VARCHAR2 (30 BYTE);
    Q_SQL CLOB;

    Q_EXIT      EXCEPTION;
BEGIN
    RES := 'NG';
    Q_IN_DATA := JSON (IN_DATA);
    Q_SQL := '';
    OPEN RES_TABLE FOR SELECT 'NO TABLE RETURN' MESSAGE FROM DUAL;

    IF IN_EVENT = 'SEARCH'
    THEN
        Q_ACTION := JSON_EXT.GET_STRING (Q_IN_DATA, 'ACTION');
        --Q_ACTION := 'DN_PALLET';
        IF Q_ACTION IS NULL
        THEN
            RES :=
                'IN_EVENT = SEARCH => IN_DATA DO NOT HAVE ACTION. PLEASE CALL IT CHECK!';
            RAISE Q_EXIT;
        ELSIF Q_ACTION = 'ALL'
        THEN
            OPEN RES_TABLE FOR
                SELECT ROW_NUMBER () OVER (ORDER BY A.PALLETNO DESC)
                           AS NO,
                       A.*
                  FROM ( SELECT LOCATION     PALLETNO,
                         DECODE(SHIPPED, 0 , 'STOCK', 'SHIPPED') STATUS,
                         SHIPDATE,
                         DN_NO,
                         SKUNO,
                         PALLET_INDEX,
                         PO
                    FROM MFWORKSTATUS A
                         LEFT JOIN R_SHIPPING_PALLET_DETAIL B ON A.LOCATION = B.PALLETNO
                   WHERE A.LOCATION IS NOT NULL AND LOCATION NOT LIKE 'RW%'
                ORDER BY LOCATION DESC) A WHERE ROWNUM <= 1000;
        ELSIF Q_ACTION = 'DN_PALLET'
        THEN
            Q_DN_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'DN_NO');
            Q_PALLET_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'PALLET_NO');
            --Q_PALLET_NO := '2019374213';
            Q_SQL := 'SELECT ROW_NUMBER () OVER (ORDER BY A.PALLET_INDEX) AS NO, A.*
                      FROM (SELECT LOCATION     PALLETNO, DECODE(SHIPPED, 0 , ''STOCK'', ''SHIPPED'') STATUS, SHIPDATE, DN_NO,
                      SKUNO, PALLET_INDEX, PO FROM MFWORKSTATUS A LEFT JOIN R_SHIPPING_PALLET_DETAIL B ON A.LOCATION = B.PALLETNO
                      WHERE A.LOCATION IS NOT NULL AND LOCATION NOT LIKE ''RW%''';
                      
            IF Q_DN_NO IS NOT NULL OR Q_DN_NO <> '' THEN
                Q_SQL := Q_SQL || 'AND DN_NO = ''' || Q_DN_NO || '''';
            END IF;
            
            IF Q_PALLET_NO IS NOT NULL OR Q_PALLET_NO <> '' THEN
                Q_SQL := Q_SQL || 'AND LOCATION = ''' || Q_PALLET_NO || '''';
            END IF;
            
            Q_SQL := Q_SQL || ') A';
            
            OPEN RES_TABLE FOR
               Q_SQL;
        END IF;
        RES := 'OK';
    ELSE
        RES := 'NO EVENT, PLEASE CALL IT CHECK!';
        RAISE Q_EXIT;
    END IF;

    COMMIT;
EXCEPTION
    WHEN Q_EXIT
    THEN
        ROLLBACK;
    WHEN OTHERS
    THEN
        RES :=
               'EXCEPTION AP.WHS_DN_PALLET:'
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
                     'WHS_DN_PALLET',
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

