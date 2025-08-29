CREATE OR REPLACE PROCEDURE MES1.ADD_KP (IN_EVENT    IN     VARCHAR2,
                                         IN_DATA     IN     CLOB,
                                         RES            OUT VARCHAR2,
                                         RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Create by Nguyen Van Duong 2024/01/11--------------------------
    Q_IN_DATA       JSON;
    Q_ROWID         VARCHAR2 (20 BYTE);
    Q_KP            VARCHAR2 (20 BYTE);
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
              FROM (  SELECT ROW_NUMBER () OVER (ORDER BY A.EDIT_TIME DESC)
                                 AS NO,
                             A.*,
                             ROWIDTOCHAR (ROWID)
                                 ACTION
                        FROM MES1.C_DIFFERENT_MFR_KP_CONTROL A
                    ORDER BY EDIT_TIME DESC)
             WHERE ROWNUM < 3000;

        RES := 'OK FIND ALL';
    ELSIF IN_EVENT = 'ROWID'
    THEN
        Q_ROWID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROWID');

        OPEN RES_TABLE FOR SELECT A.*, ROWIDTOCHAR (ROWID) ACTION
                             FROM MES1.C_DIFFERENT_MFR_KP_CONTROL A
                            WHERE ROWID = Q_ROWID;

        RES := 'OK SEARCH ROWID';
    ELSIF IN_EVENT = 'DELETE'
    THEN
        Q_LASTEDITBY := JSON_EXT.GET_STRING (Q_IN_DATA, 'LASTEDITBY');
        Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');
        Q_ACTION_TYPE := 'SFCCONFIG_ADD_KP';
        Q_ACTION_DESC := 'DELETE =>';
        Q_ROWID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROWID');

        SELECT Q_ACTION_DESC || Q_KP || ';' || Q_LASTEDITBY
          INTO Q_ACTION_DESC
          FROM MES1.C_DIFFERENT_MFR_KP_CONTROL
         WHERE ROWID = Q_ROWID;

        DELETE FROM MES1.C_DIFFERENT_MFR_KP_CONTROL
              WHERE ROWID = Q_ROWID;

        RES := 'OK DELETE';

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
    ELSIF IN_EVENT = 'ADD'
    THEN
        Q_KP := JSON_EXT.GET_STRING (Q_IN_DATA, 'KPNO');
        Q_LASTEDITBY := JSON_EXT.GET_STRING (Q_IN_DATA, 'LASTEDITBY');
        Q_LASTEDITDT := JSON_EXT.GET_STRING (Q_IN_DATA, 'LASTEDITDT');

        Q_MEMO := JSON_EXT.GET_STRING (Q_IN_DATA, 'MEMO');

        Q_ACTION_TYPE := 'ADD_KP';
        Q_ACTION_DESC := 'ADD =>';

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM MES1.C_DIFFERENT_MFR_KP_CONTROL
         WHERE CUST_KP_NO = Q_KP;


        IF Q_COUNT > 0
        THEN
            RES := 'NO ! DATA ADD ALREADY EXITED ';
        ELSE
            SELECT    Q_ACTION_DESC
                   || Q_KP
                   || ';'
                   || Q_LASTEDITBY
                   || ';'
                   || Q_LASTEDITDT
                   || ';'
                   || Q_MEMO
              INTO Q_ACTION_DESC
              FROM DUAL;

            /* FORMATTED ON 11/24/2023 10:38:41 AM (QP5 V5.391) */
            INSERT INTO MES1.C_DIFFERENT_MFR_KP_CONTROL (CUST_KP_NO,
                                                         EDIT_TIME,
                                                         EDIT_EMP,
                                                         MEMO)
                 VALUES (Q_KP,
                         SYSDATE,
                         Q_LASTEDITBY,
                         Q_MEMO);

            RES := 'OK ADD ';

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
    END IF;


    COMMIT;
EXCEPTION
    WHEN Q_EXIT
    THEN
        ROLLBACK;
    WHEN OTHERS
    THEN
        RES := 'EXCEPTION AP.ADD_KP:' || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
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
                     'ADD_KP',
                     IN_DATA,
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

