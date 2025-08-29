CREATE OR REPLACE PROCEDURE AP.STOCKIN_STATUS (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     CLOB,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Create by Bui Xuan Hieu 2023/11/07--------------------------
    Q_IN_DATA      JSON;
    Q_COUNT        NUMBER;
    Q_SKUNO        VARCHAR2 (20 BYTE);
    Q_WO           VARCHAR2 (20 BYTE);
    Q_PALLETID     VARCHAR2 (20 BYTE);
    Q_START_DATE   VARCHAR2 (40 BYTE);
    Q_END_DATE     VARCHAR2 (40 BYTE);
    Q_EXIT         EXCEPTION;
BEGIN
    RES := 'NG';
    Q_IN_DATA := JSON (IN_DATA);

    OPEN RES_TABLE FOR SELECT 'NO TABLE RETURN' MESSAGE FROM DUAL;

    IF IN_EVENT = 'FIND_ALL'
    THEN
        Q_SKUNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SKUNO');
        Q_WO := JSON_EXT.GET_STRING (Q_IN_DATA, 'WO');
        Q_START_DATE := JSON_EXT.GET_STRING (Q_IN_DATA, 'START_DATE');
        Q_END_DATE := JSON_EXT.GET_STRING (Q_IN_DATA, 'END_DATE');

        OPEN RES_TABLE FOR
              SELECT DISTINCT B.SKUNO, COUNT (*) AS QTY
                FROM MFWORKSTATUS A, SFCSHIPPACK B
               WHERE     A.LOCATION = PACKNO
                     AND A.COMPLETED = 1
                     AND A.COMPLETEDATE >=
                         TO_DATE (Q_START_DATE, 'YYYY/MM/DD HH24:MI:SS')
                     AND A.COMPLETEDATE <=
                         TO_DATE (Q_END_DATE, 'YYYY/MM/DD HH24:MI:SS')
                     AND (SKUNO = Q_SKUNO OR WORKORDERNO = Q_WO)
            GROUP BY SKUNO
            ORDER BY SKUNO;

        RES := 'OK FIND_ALL_STOCKIN_STATUS';
    ELSIF IN_EVENT = 'FIND_PALLET'
    THEN
        Q_SKUNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SKUNO');
        Q_WO := JSON_EXT.GET_STRING (Q_IN_DATA, 'WO');
        Q_START_DATE := JSON_EXT.GET_STRING (Q_IN_DATA, 'START_DATE');
        Q_END_DATE := JSON_EXT.GET_STRING (Q_IN_DATA, 'END_DATE');

          SELECT COUNT (DISTINCT B.PARENTBUNDLENO)
            INTO Q_COUNT
            FROM MFWORKSTATUS A, SFCSHIPPACK B
           WHERE     A.LOCATION = PACKNO
                 AND A.COMPLETED = 1
                 AND A.COMPLETEDATE >=
                     TO_DATE (Q_START_DATE, 'YYYY/MM/DD HH24:MI:SS')
                 AND A.COMPLETEDATE <=
                     TO_DATE (Q_END_DATE, 'YYYY/MM/DD HH24:MI:SS')
                 AND (SKUNO = Q_SKUNO OR WORKORDERNO = Q_WO)
        ORDER BY PARENTBUNDLENO;

        IF Q_COUNT > 0
        THEN
            OPEN RES_TABLE FOR
                  SELECT DISTINCT B.PARENTBUNDLENO, COUNT (*) AS QTY
                    FROM MFWORKSTATUS A, SFCSHIPPACK B
                   WHERE     A.LOCATION = PACKNO
                         AND A.COMPLETED = 1
                         AND A.COMPLETEDATE >=
                             TO_DATE (Q_START_DATE, 'YYYY/MM/DD HH24:MI:SS')
                         AND A.COMPLETEDATE <=
                             TO_DATE (Q_END_DATE, 'YYYY/MM/DD HH24:MI:SS')
                         AND (SKUNO = Q_SKUNO OR WORKORDERNO = Q_WO)
                GROUP BY PARENTBUNDLENO
                ORDER BY PARENTBUNDLENO;
        ELSE
            OPEN RES_TABLE FOR
                  SELECT DISTINCT B.PACKNO, COUNT (*) AS QTY
                    FROM MFWORKSTATUS A, SFCSHIPPACK B
                   WHERE     A.LOCATION = PACKNO
                         AND A.COMPLETED = 1
                         AND A.COMPLETEDATE >=
                             TO_DATE (Q_START_DATE, 'YYYY/MM/DD HH24:MI:SS')
                         AND A.COMPLETEDATE <=
                             TO_DATE (Q_END_DATE, 'YYYY/MM/DD HH24:MI:SS')
                         AND (SKUNO = Q_SKUNO OR WORKORDERNO = Q_WO)
                GROUP BY PACKNO
                ORDER BY PACKNO;
        END IF;

        RES := 'OK FIND_SEARCH_PALLET_STOCKIN_STATUS';
    ELSIF IN_EVENT = 'FIND_PALLET_DETAIL'
    THEN
        Q_SKUNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SKUNO');
        Q_WO := JSON_EXT.GET_STRING (Q_IN_DATA, 'WO');
        Q_START_DATE := JSON_EXT.GET_STRING (Q_IN_DATA, 'START_DATE');
        Q_END_DATE := JSON_EXT.GET_STRING (Q_IN_DATA, 'END_DATE');
        Q_PALLETID := JSON_EXT.GET_STRING (Q_IN_DATA, 'PALLETID');

        OPEN RES_TABLE FOR
              SELECT DISTINCT A.LOCATION AS CARTONNO,
                              B.SKUNO  SKUNO_,
                              B.WORKORDERNO ,
                              COUNT (*)     AS QTY
                FROM MFWORKSTATUS A, MFWORKORDER B, SFCSHIPPACK C
               WHERE     (    A.WORKORDERNO = B.WORKORDERNO
                          AND A.LOCATION = C.PACKNO)
                     AND A.COMPLETED = 1
                     AND C.PARENTBUNDLENO = Q_PALLETID
            GROUP BY A.LOCATION, B.SKUNO, B.WORKORDERNO;


        RES := 'OK FIND_SEARCH_PALLET_DETAIL_STOCKIN_STATUS';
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

