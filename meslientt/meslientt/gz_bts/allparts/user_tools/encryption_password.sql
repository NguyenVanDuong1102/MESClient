CREATE OR REPLACE PROCEDURE MES1.ENCRYPTION_PASSWORD (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     VARCHAR2,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Create by Simba 2024/01/17--------------------------
    Q_IN_DATA    JSON;
    Q_EMP_NO     VARCHAR2 (20 BYTE);
    Q_PASSWORD   VARCHAR2 (200 BYTE);
    Q_COUNT      INT;


    Q_EXIT       EXCEPTION;
BEGIN
    RES := 'NG';
    Q_IN_DATA := JSON (IN_DATA);



    IF IN_EVENT = 'CHECK_PASSWORD'
    THEN
        OPEN RES_TABLE FOR
            SELECT 'ENCRYPTION_PASSWORD CHECK_PASSWORD NO TABLE RETURN'    MESSAGE
              FROM DUAL;

        Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
        Q_PASSWORD := JSON_EXT.GET_STRING (Q_IN_DATA, 'PASSWORD');

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM MES1.C_EMP
         WHERE EMP_NO = Q_EMP_NO AND PASSWORD2 = MES1.GET_ENCODE (Q_PASSWORD);

        IF Q_COUNT = 0
        THEN
            RES := 'PASSWORD INCORECT!';
            RAISE Q_EXIT;
        ELSE
            OPEN RES_TABLE FOR SELECT EMP_NO,
                                      EMP_NAME,
                                      Q_PASSWORD     PWD,
                                      'N/A'          EXT,
                                      EMAIL
                                 FROM MES1.C_EMP
                                WHERE EMP_NO = Q_EMP_NO;
        END IF;

        RES := 'OK  CHECK_PASSWORD';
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
               'EXCEPTION MES1.ENCRYPTION_PASSWORD:'
            || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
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
                     'ENCRYPTION_PASSWORD',
                     'DATA_JSON',
                     'JSON',
                     'USER_TOOLS',
                     SYSDATE,
                     SYS_CONTEXT ('USERENV', 'IP_ADDRESS'),
                     'IT001',
                     RES,
                     'IT',
                     'IT',
                     0,
                     0);
END;