CREATE OR REPLACE PROCEDURE MES1.SMT_UNLOCK_CMC (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     CLOB,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Created by Bui Xuan Hieu 2024/08/27-------------------------
    H_IN_DATA          JSON;
    H_EMP_NO           MES4.R_MES_LOG.EMP_NO%TYPE;
    H_IP_CLIENT        MES4.R_MES_LOG.IP_CLIENT%TYPE;
    H_ACTION_DESC      MES4.R_MES_LOG.ACTION_DESC%TYPE;
    H_REASON           VARCHAR2 (300);
    H_ROWID            VARCHAR2 (50);
    H_COUNT            NUMBER;
    H_SKUNO            VARCHAR2 (50);
    H_ACTION           VARCHAR2 (50);
    H_LIST_CMC_ROWID   CLOB;
    H_EXIT             EXCEPTION;
BEGIN
    RES := 'NG';

    OPEN RES_TABLE FOR SELECT 'NO TABLE RETURN' MESSAGE FROM DUAL;

    IF IN_EVENT = 'SEARCH_ALL'
    THEN
        OPEN RES_TABLE FOR
            SELECT ROWID
                       CHECKBOX,
                   ROW_NUMBER () OVER (ORDER BY A.SCAN_TIME DESC)
                       AS NO,
                   A.STATION_NAME,
                   A.STATION_NO
                       IP,
                   A.CUST_KP_NO
                       SKUNO,
                   A.WO,
                   A.REASON_LOCK,
                   A.EMP
                       EMP_LOCK,
                   TO_CHAR (A.SCAN_TIME, 'YYYY/MM/DD HH24:MI:SS')
                       LOCK_TIME
              FROM MES4.R_LOCK_CMC A
             WHERE STATION_NAME LIKE '%-AOI4' AND DATA3 = '0';
    ELSIF IN_EVENT = 'CONFIG_NO_CHECK'
    THEN
        H_IN_DATA := JSON (IN_DATA);
        H_ACTION := JSON_EXT.GET_STRING (H_IN_DATA, 'ACTION');

        IF H_ACTION = 'SEARCH_CONFIG'
        THEN
            OPEN RES_TABLE FOR
                  SELECT A.FUNCTION_NAME
                             SKUNO,
                         A.VALUE2
                             IP_EMP_EDIT,
                         A.EDIT_EMP,
                         TO_CHAR (A.EDIT_TIME, 'YYYY/MM/DD HH24:MI:SS')
                             EDIT_TIME,
                         ROWIDTOCHAR (ROWID)
                             ACTION
                    FROM MES1.C_MES_CONFIG A
                   WHERE     MES_TYPE = 'WEB'
                         AND MENU_CODE = 'SMT_UNLOCK_CMC'
                         AND VALUE1 = 'CONFIG_NO_CHECK_LOCK_CMC'
                ORDER BY A.EDIT_TIME DESC;

            RES := 'OK SEARCH_CONFIG_NO_CHECK';
        ELSIF H_ACTION = 'ADD_CONFIG'
        THEN
            H_SKUNO := JSON_EXT.GET_STRING (H_IN_DATA, 'SKUNO');
            H_EMP_NO := JSON_EXT.GET_STRING (H_IN_DATA, 'EMP_NO');
            H_IP_CLIENT := JSON_EXT.GET_STRING (H_IN_DATA, 'IP_CLIENT');

            SELECT COUNT (*)
              INTO H_COUNT
              FROM MES1.C_MES_CONFIG
             WHERE     MES_TYPE = 'WEB'
                   AND MENU_CODE = 'SMT_UNLOCK_CMC'
                   AND VALUE1 = 'CONFIG_NO_CHECK_LOCK_CMC'
                   AND FUNCTION_NAME = H_SKUNO;

            IF H_COUNT > 0
            THEN
                RES := 'DATA EXISTED IN SYSTEM! PLS CHECK!';
                RAISE H_EXIT;
            END IF;

            INSERT INTO MES1.C_MES_CONFIG (MES_TYPE,
                                           MENU_CODE,
                                           FUNCTION_NAME,
                                           FLAG,
                                           VALUE1,
                                           VALUE2,
                                           VALUE3,
                                           EDIT_EMP,
                                           EDIT_TIME)
                 VALUES ('WEB',
                         'SMT_UNLOCK_CMC',
                         H_SKUNO,
                         'Y',
                         'CONFIG_NO_CHECK_LOCK_CMC',
                         H_IP_CLIENT,
                         NULL,
                         H_EMP_NO,
                         SYSDATE);

            SELECT    'Skuno:'
                   || H_SKUNO
                   || '--IP_ADD:'
                   || H_IP_CLIENT
                   || '--EMP_ADD:'
                   || H_EMP_NO
                   || '--TIME_ADD:'
                   || TO_CHAR (SYSDATE, 'YYYY/MM/DD HH24:MI:SS')
              INTO H_ACTION_DESC
              FROM DUAL;

            --INSERT LOG
            INSERT INTO MES4.R_MES_LOG (EMP_NO,
                                        PRG_NAME,
                                        IP_CLIENT,
                                        ACTION_TYPE,
                                        ACTION_DESC,
                                        TIME)
                 VALUES (H_EMP_NO,
                         'CLOUD_MES_WEB',
                         H_IP_CLIENT,
                         'ADD CONFIG NO CHECK MFT',
                         H_ACTION_DESC,
                         SYSDATE);
        ELSIF H_ACTION = 'DELETE_CONFIG'
        THEN
            H_ROWID := JSON_EXT.GET_STRING (H_IN_DATA, 'ROWID');
            H_EMP_NO := JSON_EXT.GET_STRING (H_IN_DATA, 'EMP_NO');
            H_IP_CLIENT := JSON_EXT.GET_STRING (H_IN_DATA, 'IP_CLIENT');

            SELECT    'Skuno:'
                   || FUNCTION_NAME
                   || '--IP_ADD:'
                   || VALUE2
                   || '--EMP_ADD:'
                   || EDIT_EMP
                   || '--TIME_ADD:'
                   || TO_CHAR (EDIT_TIME, 'YYYY/MM/DD HH24:MI:SS')
              INTO H_ACTION_DESC
              FROM MES1.C_MES_CONFIG
             WHERE ROWID = H_ROWID;

            DELETE FROM MES1.C_MES_CONFIG
                  WHERE ROWID = H_ROWID;

            --INSERT LOG
            INSERT INTO MES4.R_MES_LOG (EMP_NO,
                                        PRG_NAME,
                                        IP_CLIENT,
                                        ACTION_TYPE,
                                        ACTION_DESC,
                                        TIME)
                 VALUES (H_EMP_NO,
                         'CLOUD_MES_WEB',
                         H_IP_CLIENT,
                         'DELETE CONFIG NO CHECK MFT',
                         H_ACTION_DESC,
                         SYSDATE);
        ELSIF H_ACTION = 'SEARCH_ROWID'
        THEN
            H_ROWID := JSON_EXT.GET_STRING (H_IN_DATA, 'ROWID');

            OPEN RES_TABLE FOR
                SELECT A.FUNCTION_NAME
                           SKUNO,
                       A.VALUE2
                           IP_EMP_EDIT,
                       A.EDIT_EMP,
                       TO_CHAR (A.EDIT_TIME, 'YYYY/MM/DD HH24:MI:SS')
                           EDIT_TIME,
                       ROWIDTOCHAR (ROWID)
                           ACTION
                  FROM MES1.C_MES_CONFIG A
                 WHERE ROWID = H_ROWID;
        ELSE
            RES :=
                'CONFIG_NO_CHECK - H_ACTION DOES NOT EXIST. PLEASE CALL IT CHECK!';
            RAISE H_EXIT;
        END IF;
    ELSIF IN_EVENT = 'SEARCH_HISTORY'
    THEN
        OPEN RES_TABLE FOR
            SELECT ROW_NUMBER ()
                       OVER (
                           ORDER BY
                               TO_DATE (
                                   A.DATA2,
                                   'YYYY/DD/MM HH24:MI:SS') DESC)
                       AS NO,
                   A.STATION_NAME,
                   A.STATION_NO
                       IP,
                   A.CUST_KP_NO
                       SKUNO,
                   A.WO,
                   A.REASON_LOCK,
                   A.EMP
                       EMP_LOCK,
                   TO_CHAR (A.SCAN_TIME, 'YYYY/MM/DD HH24:MI:SS')
                       LOCK_TIME,
                   A.DATA1
                       EMP_UNLOCK,
                   A.DATA2
                       UNLOCK_TIME,
                   CASE
                       WHEN DATA3 = '1'
                       THEN
                           'N/A'
                       WHEN DATA3 = '2'
                       THEN
                           (SELECT SUBSTR (
                                       ACTION_DESC,
                                       INSTR (ACTION_DESC, 'REASON:') + 7)
                              FROM MES4.R_MES_LOG
                             WHERE     ACTION_TYPE =
                                       'UNLCOCK ADNORMAL CMC IN AOI4'
                                   AND INSTR (ACTION_DESC, A.ROWID) > 0)
                   END
                       REASON_UNLOCK,
                   CASE
                       WHEN A.data3 = 1 THEN 'Normal'
                       WHEN A.data3 = 2 THEN 'Abnormal'
                   END
                       status
              FROM MES4.R_LOCK_CMC A
             WHERE     STATION_NAME LIKE '%-AOI4'
                   AND DATA3 IN ('1', '2')
                   AND TO_DATE (A.DATA2, 'YYYY/DD/MM HH24:MI:SS') BETWEEN   SYSDATE
                                                                          - 7
                                                                      AND SYSDATE;
    ELSIF IN_EVENT = 'UNLOCK_CMC'
    THEN
        H_IN_DATA := JSON (IN_DATA);
        H_LIST_CMC_ROWID := JSON_EXT.GET_STRING (H_IN_DATA, 'LIST_CMC_ROWID');
        H_EMP_NO := JSON_EXT.GET_STRING (H_IN_DATA, 'EMP_NO');
        H_IP_CLIENT := JSON_EXT.GET_STRING (H_IN_DATA, 'IP_CLIENT');

       <<UPDATE_LOOP>>
        FOR I IN 1 .. REGEXP_COUNT (H_LIST_CMC_ROWID, ',') + 1
        LOOP
            H_ROWID :=
                REGEXP_SUBSTR (H_LIST_CMC_ROWID,
                               '[^,]+',
                               1,
                               I);

            UPDATE MES4.R_LOCK_CMC
               SET DATA1 = H_EMP_NO,
                   DATA2 = TO_CHAR (SYSDATE, 'YYYY/DD/MM HH24:MI:SS'),
                   DATA3 = '1'
             WHERE ROWID = H_ROWID;

            SELECT    STATION_NAME
                   || ' | '
                   || STATION_NO
                   || ' | '
                   || CUST_KP_NO
                   || ' | '
                   || WO
                   || ' | '
                   || REASON_LOCK
              INTO H_ACTION_DESC
              FROM MES4.R_LOCK_CMC
             WHERE ROWID = H_ROWID;

            --INSERT LOG
            INSERT INTO MES4.R_MES_LOG (EMP_NO,
                                        PRG_NAME,
                                        IP_CLIENT,
                                        ACTION_TYPE,
                                        ACTION_DESC,
                                        TIME)
                 VALUES (H_EMP_NO,
                         'CLOUD_MES_WEB',
                         H_IP_CLIENT,
                         'UNLCOCK CMC IN AOI4',
                         H_ACTION_DESC,
                         SYSDATE);
        END LOOP;

        OPEN RES_TABLE FOR
            SELECT ROWID
                       CHECKBOX,
                   ROW_NUMBER () OVER (ORDER BY A.SCAN_TIME DESC)
                       AS NO,
                   A.STATION_NAME,
                   A.STATION_NO
                       IP,
                   A.CUST_KP_NO
                       SKUNO,
                   A.WO,
                   A.REASON_LOCK,
                   A.EMP
                       EMP_LOCK,
                   TO_CHAR (A.SCAN_TIME, 'YYYY/MM/DD HH24:MI:SS')
                       LOCK_TIME,
                   A.DATA1
                       EMP_UNLOCK,
                   A.DATA2
                       UNLOCK_TIME,
                   A.DATA3
                       STATUS
              FROM MES4.R_LOCK_CMC A
             WHERE STATION_NAME LIKE '%-AOI4' AND DATA3 = '0';
    ELSIF IN_EVENT = 'UNLOCK_CMC_ABNORMAL'
    THEN
        H_IN_DATA := JSON (IN_DATA);
        H_LIST_CMC_ROWID := JSON_EXT.GET_STRING (H_IN_DATA, 'LIST_CMC_ROWID');
        H_EMP_NO := JSON_EXT.GET_STRING (H_IN_DATA, 'EMP_NO');
        H_IP_CLIENT := JSON_EXT.GET_STRING (H_IN_DATA, 'IP_CLIENT');
        H_REASON := JSON_EXT.GET_STRING (H_IN_DATA, 'REASON');

       <<UPDATE_LOOP>>
        FOR I IN 1 .. REGEXP_COUNT (H_LIST_CMC_ROWID, ',') + 1
        LOOP
            H_ROWID :=
                REGEXP_SUBSTR (H_LIST_CMC_ROWID,
                               '[^,]+',
                               1,
                               I);

            UPDATE MES4.R_LOCK_CMC
               SET DATA1 = H_EMP_NO,
                   DATA2 = TO_CHAR (SYSDATE, 'YYYY/DD/MM HH24:MI:SS'),
                   DATA3 = '2'
             WHERE ROWID = H_ROWID;

            SELECT    STATION_NAME
                   || ' | '
                   || STATION_NO
                   || ' | '
                   || CUST_KP_NO
                   || ' | '
                   || WO
                   || ' | '
                   || REASON_LOCK
                   || ' | '
                   || H_ROWID
                   || ' | REASON:'
                   || H_REASON
              INTO H_ACTION_DESC
              FROM MES4.R_LOCK_CMC
             WHERE ROWID = H_ROWID;

            --INSERT LOG
            INSERT INTO MES4.R_MES_LOG (EMP_NO,
                                        PRG_NAME,
                                        IP_CLIENT,
                                        ACTION_TYPE,
                                        ACTION_DESC,
                                        TIME)
                 VALUES (H_EMP_NO,
                         'CLOUD_MES_WEB',
                         H_IP_CLIENT,
                         'UNLCOCK ADNORMAL CMC IN AOI4',
                         H_ACTION_DESC,
                         SYSDATE);
        END LOOP;

        OPEN RES_TABLE FOR
            SELECT ROWID
                       CHECKBOX,
                   ROW_NUMBER () OVER (ORDER BY A.SCAN_TIME DESC)
                       AS NO,
                   A.STATION_NAME,
                   A.STATION_NO
                       IP,
                   A.CUST_KP_NO
                       SKUNO,
                   A.WO,
                   A.REASON_LOCK,
                   A.EMP
                       EMP_LOCK,
                   TO_CHAR (A.SCAN_TIME, 'YYYY/MM/DD HH24:MI:SS')
                       LOCK_TIME,
                   A.DATA1
                       EMP_UNLOCK,
                   A.DATA2
                       UNLOCK_TIME,
                   A.DATA3
                       STATUS
              FROM MES4.R_LOCK_CMC A
             WHERE STATION_NAME LIKE '%-AOI4' AND DATA3 = '0';
    ELSE
        RES := 'IN_EVENT DOES NOT EXIST. PLEASE CALL IT CHECK!';
        RAISE H_EXIT;
    END IF;

    RES := 'OK ' || IN_EVENT;

    COMMIT;
EXCEPTION
    WHEN H_EXIT
    THEN
        ROLLBACK;
    WHEN OTHERS
    THEN
        RES :=
               'EXCEPTION MES1.SMT_UNLOCK_CMC: '
            || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
        ROLLBACK;
END;
/
