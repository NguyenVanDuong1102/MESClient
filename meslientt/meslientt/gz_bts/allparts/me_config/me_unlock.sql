/* Formatted on 31/10/2024 8:14:08 SA (QP5 v5.391) */
CREATE OR REPLACE PROCEDURE MES1.ME_UNLOCK (IN_EVENT    IN     VARCHAR2,
                                            IN_DATA     IN     CLOB,
                                            RES            OUT VARCHAR2,
                                            RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Create by Nguyen Van Duong 2024/01/11--------------------------
    Q_IN_DATA       JSON;
    Q_ROWID         VARCHAR2 (20 BYTE);
    Q_WO            VARCHAR2 (20 BYTE);
    Q_MEMO          CLOB;
    Q_LASTEDITDT    VARCHAR2 (50 BYTE);
    Q_LASTEDITBY    VARCHAR2 (20 BYTE);
    Q_COUNT         INT;
    Q_IP_CLIENT     VARCHAR2 (25 BYTE);
    Q_ACTION_DESC   MES4.R_MES_LOG.ACTION_DESC%TYPE;
    Q_ACTION_TYPE   MES4.R_MES_LOG.ACTION_TYPE%TYPE;
    Q_EXIT          EXCEPTION;
BEGIN
    RES := 'NG';
    Q_IN_DATA := JSON (IN_DATA);

    OPEN RES_TABLE FOR SELECT 'NO TABLE RETURN' MESSAGE FROM DUAL;

    IF IN_EVENT = 'FIND_ALL'
    THEN
        OPEN RES_TABLE FOR
            SELECT *
              FROM (  SELECT ROW_NUMBER () OVER (ORDER BY CONFIRM_FLAG)
                                 AS NO,
                             ROWIDTOCHAR (ROWID)
                                 AS "RADIO",
                             X.*
                        FROM (SELECT A.*,
                                     B.CUST_KP_NO     AS CUST_KP_NO_MEMO,
                                     B.EDIT_TIME      AS TIME_MEMO,
                                     B.EDIT_EMP,
                                     B.MEMO
                                FROM MES1.C_DIFFERENT_MFR_KITTING_UNLOCK A,
                                     MES1.C_DIFFERENT_MFR_KP_CONTROL    B
                               WHERE     A.CUST_KP_NO = B.CUST_KP_NO
                                     AND A.WO IN
                                             (SELECT T_WO
                                                FROM MES4.R_V_WO
                                               WHERE V_WO IN
                                                         (SELECT V_WO
                                                            FROM MES4.R_V_WO)
                                              UNION
                                              SELECT WO FROM MES4.R_WO_BASE)) X
                    ORDER BY CONFIRM_FLAG)
             WHERE ROWNUM < 3000;

        RES := 'OK FIND ALL';
    ELSIF IN_EVENT = 'ROWID'
    THEN
        Q_ROWID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROWID');

        OPEN RES_TABLE FOR
            SELECT *
              FROM (  SELECT ROW_NUMBER () OVER (ORDER BY CONFIRM_FLAG)
                                 AS NO,
                             ROWIDTOCHAR (ROWID)
                                 AS "RADIO",
                             X.*
                        FROM (SELECT A.*,
                                     B.CUST_KP_NO     AS CUST_KP_NO_MEMO,
                                     B.EDIT_TIME      AS TIME_MEMO,
                                     B.EDIT_EMP,
                                     B.MEMO
                                FROM MES1.C_DIFFERENT_MFR_KITTING_UNLOCK A,
                                     MES1.C_DIFFERENT_MFR_KP_CONTROL    B
                               WHERE     A.CUST_KP_NO = B.CUST_KP_NO
                                     AND A.WO IN
                                             (SELECT T_WO
                                                FROM MES4.R_V_WO
                                               WHERE V_WO IN
                                                         (SELECT V_WO
                                                            FROM MES4.R_V_WO)
                                              UNION
                                              SELECT WO FROM MES4.R_WO_BASE)) X
                    ORDER BY CONFIRM_FLAG)
             WHERE ROWID = Q_ROWID;

        RES := 'OK SEARCH ROWID';
    ELSIF IN_EVENT = 'SEARCH_BINDING'
    THEN
        Q_WO := JSON_EXT.GET_STRING (Q_IN_DATA, 'WO');

        OPEN RES_TABLE FOR
            SELECT *
              FROM (  SELECT ROW_NUMBER () OVER (ORDER BY CONFIRM_FLAG)
                                 AS NO,
                             ROWIDTOCHAR (ROWID)
                                 AS "RADIO",
                             X.*
                        FROM (SELECT A.*,
                                     B.CUST_KP_NO     AS CUST_KP_NO_MEMO,
                                     B.EDIT_TIME      AS TIME_MEMO,
                                     B.EDIT_EMP,
                                     B.MEMO
                                FROM MES1.C_DIFFERENT_MFR_KITTING_UNLOCK A,
                                     MES1.C_DIFFERENT_MFR_KP_CONTROL    B
                               WHERE     A.CUST_KP_NO = B.CUST_KP_NO
                                     AND A.WO IN
                                             (SELECT T_WO
                                                FROM MES4.R_V_WO
                                               WHERE V_WO IN
                                                         (SELECT V_WO
                                                            FROM MES4.R_V_WO
                                                           WHERE WO = Q_WO)
                                              UNION
                                              SELECT WO
                                                FROM MES4.R_WO_BASE
                                               WHERE WO = Q_WO)) X
                    ORDER BY CONFIRM_FLAG)
             WHERE ROWNUM < 3000;

        RES := 'OK SEARCH_STATION_BINDING';
    ELSIF IN_EVENT = 'CONFIRM'
    THEN
        Q_ROWID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROWID');
        Q_LASTEDITBY := JSON_EXT.GET_STRING (Q_IN_DATA, 'LASTEDITBY');
        Q_IP_CLIENT:= JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');
        Q_ACTION_TYPE := 'ME_UNLOCK';
        Q_ACTION_DESC := 'CONFIRM =>';

        SELECT    Q_ACTION_DESC
               || MFR_CODE_P
               || ';'
               || MFR_NAME_P
               || ';'
               || MFR_CODE_C
               || ';'
               || MFR_NAME_C
               || ';'
               || MFR_CODE_N
               || ';'
               || MFR_NAME_N
               || ';'
               || CONFIRM_FLAG
               || ';'
               || Q_LASTEDITBY
               || ';'
               || SYSDATE
               || ';'
               || Q_MEMO
          INTO Q_ACTION_DESC
          FROM MES1.C_DIFFERENT_MFR_KITTING_UNLOCK
         WHERE ROWID = Q_ROWID;

        UPDATE MES1.C_DIFFERENT_MFR_KITTING_UNLOCK
           SET MFR_CODE_P = MFR_CODE_C,
               MFR_NAME_P = MFR_NAME_C,
               MFR_CODE_C = MFR_CODE_N,
               MFR_NAME_C = MFR_NAME_N,
               CONFIRM_FLAG = 'Y',
               CONFIRM_EMP = Q_LASTEDITBY,
               CONFIRM_TIME = SYSDATE,
               MFR_CODE_N = '',
               MFR_NAME_N = ''
         WHERE ROWID = Q_ROWID;



        RES := 'OK CONFIRM ';

        INSERT INTO MES4.R_MES_LOG (EMP_NO,
                                    PRG_NAME,
                                    IP_CLIENT,
                                    ACTION_TYPE,
                                    ACTION_DESC,
                                    TIME)
             VALUES (Q_LASTEDITBY,
                     'CLOUD_MES_WEB',
                     Q_IP_CLIENT,
                     Q_ACTION_TYPE,
                     Q_ACTION_DESC,
                     SYSDATE);
    END IF;


    COMMIT;
EXCEPTION
    WHEN Q_EXIT
    THEN
        ROLLBACK;
    WHEN OTHERS
    THEN
        RES :=
            'EXCEPTION AP.ME_UNLOCK:' || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
        ROLLBACK;

        INSERT INTO MES4.R_ABNORMAL_DATA_T (RISK_LEVEL,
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
                     'ME_UNLOCK',
                     IN_DATA,
                     'JSON',
                     'ME_UNLOCK',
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
