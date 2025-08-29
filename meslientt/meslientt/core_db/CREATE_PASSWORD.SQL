CREATE OR REPLACE PROCEDURE AP.CREATE_PASSWORD (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     VARCHAR2,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    Q_IN_DATA             JSON;

    Q_EMP_NO              SFIS1.C_EMP.EMP_NO%TYPE;
    Q_EMP_PASSWORD        SFIS1.C_EMP.EMP_PASSWORD%TYPE;
    Q_OLD_PASS            SFIS1.C_EMP.EMP_PASSWORD%TYPE;
    Q_MAIL_CC             SFISM4.R_MAIL_AUTO.MAIL_CC%TYPE;
    Q_CODE                VARCHAR2 (4000);

    Q_IP_CLIENT           SFISM4.R_MES_LOG.IP_CLIENT%TYPE;
    Q_ACTION_DESC         SFISM4.R_MES_LOG.ACTION_DESC%TYPE;
    Q_COUNT               NUMBER;
    Q_EXIT                EXCEPTION;
BEGIN
    RES := 'NG';
    Q_IN_DATA := JSON (IN_DATA);
    Q_MAIL_CC := 'cpe-vnit-bts@mail.foxconn.com';

    OPEN RES_TABLE FOR
        SELECT 'RESET_PASSWORD NO TABLE RETURN' MESSAGE FROM DUAL;

    CASE IN_EVENT        
        WHEN 'IS_CORRECT_REQUEST'
        THEN
            Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
            Q_CODE := JSON_EXT.GET_STRING (Q_IN_DATA, 'CODE');

            --CHECK INFORMATION OF LINK ----
            SELECT COUNT (*)
              INTO Q_COUNT
              FROM SFISM4.R_MES_LOG
             WHERE     ACTION_TYPE = 'RESET_PASSWORD_VERIFY'
                   AND EMP_NO = Q_EMP_NO
                   AND ACTION_DESC = Q_CODE;

            IF Q_COUNT = 0
            THEN
                RES := 'THE LINK IS INCORRECT!';
                RAISE Q_EXIT;
            END IF;

            --CHECK TIME---
            SELECT COUNT (*)
              INTO Q_COUNT
              FROM SFISM4.R_MES_LOG
             WHERE     ACTION_TYPE = 'RESET_PASSWORD_VERIFY'
                   AND EMP_NO = Q_EMP_NO
                   AND ACTION_DESC = Q_CODE
                   AND ((SYSDATE - TIME) * 24 * 60) < 5;

            IF Q_COUNT = 0
            THEN
                RES :=
                    'THE LINK HAS EXPIRED. PLEASE RESET YOUR PASSWORD AGAIN TO GET A NEW LINK';
                RAISE Q_EXIT;
            END IF;

            RES := 'OK ' || IN_EVENT;
        WHEN 'SAVE_NEW_PASS'
        THEN
            Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
            Q_EMP_PASSWORD := JSON_EXT.GET_STRING (Q_IN_DATA, 'NEW_PASS');
            Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');
            Q_CODE := JSON_EXT.GET_STRING (Q_IN_DATA, 'CODE');
            Q_OLD_PASS := SUBSTR (Q_CODE, 0, 40);

            SELECT COUNT (*)
              INTO Q_COUNT
              FROM SFIS1.C_EMP
             WHERE EMP_NO = Q_EMP_NO AND EMP_PASSWORD = Q_OLD_PASS;

            IF Q_COUNT = 0
            THEN
                RES := 'EMP NO DOES NOT EXIST ON SFC SYSTEM';
                RAISE Q_EXIT;
            END IF;

            UPDATE SFIS1.C_EMP
               SET EMP_PASSWORD = SFIS1.HASH_PASSWORD (Q_EMP_PASSWORD)
             WHERE EMP_NO = Q_EMP_NO AND EMP_PASSWORD = Q_OLD_PASS;

            Q_ACTION_DESC :=
                'NEW PASS: ' || Q_EMP_PASSWORD || '; CODE: ' || Q_CODE;

            INSERT INTO SFISM4.R_MES_LOG (EMP_NO,
                                          PRG_NAME,
                                          IP_CLIENT,
                                          ACTION_TYPE,
                                          ACTION_DESC,
                                          TIME)
                 VALUES (Q_EMP_NO,
                         'CLOUD_MES_WEB',
                         Q_IP_CLIENT,
                         'CREATE_PASSWORD_SAVE_NEW_PASS',
                         Q_ACTION_DESC,
                         SYSDATE);

            DELETE SFISM4.R_MES_LOG
             WHERE     ACTION_TYPE = 'RESET_PASSWORD_VERIFY'
                   AND EMP_NO = Q_EMP_NO
                   AND ACTION_DESC = Q_CODE;

            RES := 'OK SAVE_NEW_PASS';
        ELSE
            RES := 'NO EVENT, PLEASE CALL IT CHECK!';
    END CASE;
EXCEPTION
    WHEN Q_EXIT
    THEN
        ROLLBACK;
    WHEN OTHERS
    THEN
        RES :=
               'EXCEPTION AP.CREATE_PASSWORD:'
            || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
        ROLLBACK;
END;