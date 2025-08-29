CREATE OR REPLACE PROCEDURE AP.TRACKING_BY_DN (IN_EVENT  IN VARCHAR2,
                                               IN_DATA   IN CLOB,
                                               RES       OUT VARCHAR2,
                                               RES_TABLE OUT SYS_REFCURSOR)
IS
  ------------------Create by Bui Xuan Hieu 6/22/2024--------------------------
  Q_IN_DATA    JSON;
  Q_INPUT_DATA VARCHAR2 (30 BYTE);
  Q_EXIT EXCEPTION;
BEGIN
    RES := 'NG';

    Q_IN_DATA := Json (IN_DATA);

    OPEN RES_TABLE FOR
      SELECT 'NO TABLE RETURN' MESSAGE
      FROM   DUAL;

    IF IN_EVENT = 'SEARCH' THEN
      Q_INPUT_DATA := JSON_EXT.Get_string (Q_IN_DATA, 'INPUT');

      OPEN RES_TABLE FOR
        SELECT A.DN_NO,
               A.PALLET_NO,
               A.P_SN,
               B.PRODUCTSTATUS,
               B.SHIPPED,
               B.SHIPDATE,
               B.WORKORDERNO,
               B.COMPLETED,
               TO_CHAR(B.COMPLETEDATE,'MM/DD/YYYY HH24:MI:SS') COMPLETEDATE
        FROM   R_SHIPPING_DETAIL A,
               MFWORKSTATUS B
        WHERE  A.P_SN = B.SYSSERIALNO
               AND A.DN_NO = Q_INPUT_DATA;

      RES := 'OK FIND_ONE_TRACKING_BY_DN';
    END IF;

    COMMIT;
EXCEPTION
  WHEN Q_EXIT THEN
             ROLLBACK; WHEN OTHERS THEN
             RES := 'EXCEPTION AP.TRACKING_BY_DN:'
                    || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;

             ROLLBACK;

             INSERT INTO SFISM4.R_ABNORMAL_DATA_T
                         (RISK_LEVEL,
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
             VALUES      ('HIGH',
                          'CLOUD_MES_3.0',
                          'TRACKING_BY_DN',
                          'DATA_JSON',
                          'JSON',
                          'SFC_CONFIG',
                          SYSDATE,
                          Sys_context ('USERENV', 'IP_ADDRESS'),
                          'IT001',
                          RES,
                          'IT',
                          'IT',
                          0,
                          0);
END;