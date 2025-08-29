CREATE OR REPLACE PROCEDURE MES1.WHS_GT (IN_EVENT    IN     VARCHAR2,
                                         IN_DATA     IN     VARCHAR2,
                                         RES            OUT VARCHAR2,
                                         RES_TABLE      OUT SYS_REFCURSOR)
IS
    /* Created on 2/20/2025 2:40:09 PM by Hieu Bui */
    Q_IN_DATA     JSON;
    H_EMP_NO      MES4.R_MES_LOG.EMP_NO%TYPE;
    H_IP_CLIENT   MES4.R_MES_LOG.IP_CLIENT%TYPE;
    H_STATUS      VARCHAR2 (50);
    H_COUNT       NUMBER;
    H_ISCHECK     BOOLEAN;
    Q_ACTION      VARCHAR2 (100);
    Q_EXIT        EXCEPTION;
BEGIN
    RES := 'NG';
    Q_IN_DATA := JSON (IN_DATA);

    OPEN RES_TABLE FOR SELECT 'NO TABLE RETURN' MESSAGE FROM DUAL;

    CASE IN_EVENT
        WHEN 'SEARCH'
        THEN
            Q_ACTION := JSON_EXT.GET_STRING (Q_IN_DATA, 'ACTION');

            CASE Q_ACTION
                WHEN 'GET_SAP_STATUS'
                THEN
                    SELECT COUNT (*)
                      INTO H_COUNT
                      FROM MES4.R_SAP_TEMP
                     WHERE     DATA1 = 'SAPOFF'
                           AND DATA2 = 'WHSSCAN'
                           AND DATA3 = '1';

                    IF H_COUNT > 0
                    THEN
                        RES := 'OK SAP OFF';
                    ELSE
                        RES := 'OK SAP ON';
                    END IF;

                    -- GET ALL LOCATION OF WHS
                    OPEN RES_TABLE FOR SELECT * FROM MES1.C_WHS_GT_CONFIG;

                    RAISE Q_EXIT;
                ELSE
                    RES :=
                           'NO ACTION '
                        || Q_ACTION
                        || ' IN EVENT SEARCH, PLEASE CALL IT CHECK!';
                    RAISE Q_EXIT;
            END CASE;

            RES := 'OK SEARCH';
        WHEN 'SET_SAP_STATUS'
        THEN
            H_STATUS := JSON_EXT.GET_STRING (Q_IN_DATA, 'STATUS');
            H_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
            H_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');

            H_ISCHECK := MES1.CHECK_PRIVILEGE (H_EMP_NO, 'TR_WHS', 'SAP-OFF');

            IF H_ISCHECK = FALSE
            THEN
                RES :=
                       'EMP:'
                    || H_EMP_NO
                    || ' HAVE NO PRIVILEGE FOR TURN ON/OFF SAP TRANSFER';
                RAISE Q_EXIT;
            END IF;

            IF H_STATUS = 'SAP OFF'
            THEN
                UPDATE MES4.R_SAP_TEMP
                   SET DATA3 = '0'
                 WHERE DATA1 = 'SAPOFF' AND DATA2 = 'WHSSCAN';

                INSERT INTO MES4.R_SAP_TEMP (DATA1,
                                             DATA2,
                                             DATA3,
                                             WORK_TIME)
                     VALUES ('SAPOFF',
                             '0',
                             H_EMP_NO,
                             SYSDATE);

                RES := 'OK CHANGE TO SAP ON';
            ELSE
                UPDATE MES4.R_SAP_TEMP
                   SET DATA3 = '1'
                 WHERE DATA1 = 'SAPOFF' AND DATA2 = 'WHSSCAN';

                INSERT INTO MES4.R_SAP_TEMP (DATA1,
                                             DATA2,
                                             DATA3,
                                             WORK_TIME)
                     VALUES ('SAPOFF',
                             '1',
                             H_EMP_NO,
                             SYSDATE);

                RES := 'OK CHANGE TO SAP OFF';
            END IF;

            INSERT INTO MES4.R_MES_LOG
                SELECT H_EMP_NO        EMP_NO,
                       'CLOUD_MES_WEB',
                       H_IP_CLIENT     IP_CLIENT,
                       'WHS_GT'        ACTION_TYPE,
                       RES             ACTION_DESC,
                       SYSDATE         TIME
                  FROM DUAL;
        WHEN 'MANUAL_SAP'
        THEN
            H_STATUS := JSON_EXT.GET_STRING (Q_IN_DATA, 'STATUS');
            H_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
            H_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');

            H_ISCHECK :=
                MES1.CHECK_PRIVILEGE (H_EMP_NO, 'SAP_CONTROL', 'LOGIN');

            IF H_ISCHECK = FALSE
            THEN
                RES := MES1.GET_MESSAGE_BY_EC ('vi', 'BTSAPS00449');
                RAISE Q_EXIT;
            END IF;

            SELECT COUNT (DATA3)
              INTO H_COUNT
              FROM MES4.R_SAP_TEMP
             WHERE DATA1 = 'SAPOFF' AND DATA2 = 'WHSSCAN' AND DATA3 = '0';

            IF H_COUNT > 0
            THEN
                SELECT COUNT (*)
                  INTO H_COUNT
                  FROM MES4.R_WHS_NOSAP
                 WHERE     WORK_FLAG = '1'
                       AND DOC_NO IS NULL
                       AND EDIT_TIME > SYSDATE - 4
                       AND F_STOCK IN
                               (SELECT DATA4
                                  FROM MES4.R_SAP_TEMP
                                 WHERE     DATA1 = 'WHS_CONFIG'
                                       AND DATA2 = H_EMP_NO);

                IF H_COUNT > 0
                THEN
                    RES := 'OK CAN MANUAL TRANSFER SAP';

                    OPEN RES_TABLE FOR
                        SELECT *
                          FROM MES4.R_WHS_NOSAP
                         WHERE     WORK_FLAG = '1'
                               AND DOC_NO IS NULL
                               AND EDIT_TIME > SYSDATE - 4
                               AND F_STOCK IN
                                       (SELECT DATA4
                                          FROM MES4.R_SAP_TEMP
                                         WHERE     DATA1 = 'WHS_CONFIG'
                                               AND DATA2 = H_EMP_NO);
                ELSE
                    RES := MES1.GET_MESSAGE_BY_EC ('vi', 'BTSAPS00447');
                    RAISE Q_EXIT;
                END IF;
            ELSE
                RES := MES1.GET_MESSAGE_BY_EC ('vi', 'BTSAPS00448');
                RAISE Q_EXIT;
            END IF;
        ELSE
            RES := 'NO EVENT ' || IN_EVENT || ', PLEASE CALL IT CHECK!';
            RAISE Q_EXIT;
    END CASE;

    COMMIT;
EXCEPTION
    WHEN Q_EXIT
    THEN
        ROLLBACK;
    WHEN OTHERS
    THEN
        RES := 'EXCEPTION MES1.WHS_GT: ' || SQLERRM || ' @ ' || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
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
                     'WHS_GT',
                     'DATA_JSON',
                     'JSON',
                     'WHS_PROCESS',
                     SYSDATE,
                     SYS_CONTEXT ('USERENV', 'IP_ADDRESS'),
                     'IT001',
                     RES,
                     'IT',
                     'IT',
                     0,
                     0);
END;