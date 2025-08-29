CREATE OR REPLACE PROCEDURE AP.RESET_PASSWORD (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     VARCHAR2,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    Q_IN_DATA             JSON;
    Q_ACTION              VARCHAR (50);
    Q_EMP_NO              SFIS1.C_EMP.EMP_NO%TYPE;   
    Q_CODE                VARCHAR2 (4000);

    Q_IP_CLIENT           SFISM4.R_MES_LOG.IP_CLIENT%TYPE;
    Q_COUNT               NUMBER;
    Q_EXIT                EXCEPTION;
BEGIN
    RES := 'NG';
    Q_IN_DATA := JSON (IN_DATA);

    OPEN RES_TABLE FOR
        SELECT 'RESET_PASSWORD NO TABLE RETURN' MESSAGE FROM DUAL;

    CASE IN_EVENT
        WHEN 'SEARCH'
        THEN
            Q_ACTION := JSON_EXT.GET_STRING (Q_IN_DATA, 'ACTION');

            IF Q_ACTION = 'ALL_ACCOUNT'
            THEN
                OPEN RES_TABLE FOR SELECT EMP_NO, EMAIL FROM SFIS1.C_EMP;
            ELSIF Q_ACTION = 'EMAIL'
            THEN
                IF LENGTH (JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO')) > 10
                THEN
                    RES := 'EMP NO MUST NOT BE LONGER THAN 10 CHARACTERS';
                    RAISE Q_EXIT;
                END IF;

                Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');

                SELECT COUNT (*)
                  INTO Q_COUNT
                  FROM SFIS1.C_EMP
                 WHERE EMP_NO = Q_EMP_NO;

                IF Q_COUNT = 0
                THEN
                    RES := 'THE ACCOUNT DOES NOT EXITS ON THE SFC SYSTEM';
                    RAISE Q_EXIT;
                END IF;

                SELECT COUNT (EMAIL)
                  INTO Q_COUNT
                  FROM SFIS1.C_EMP
                 WHERE EMP_NO = Q_EMP_NO;

                IF Q_COUNT = 0
                THEN
                    RES :=
                        'THIS ACCOUNT DOES NOT HAVE A REGISTERED EMAIL ADDRESS. PLEASE CONTACT IT TO ADD EMAIL ADDRESS!';
                    RAISE Q_EXIT;
                END IF;

                OPEN RES_TABLE FOR SELECT EMAIL
                                     FROM SFIS1.C_EMP
                                    WHERE EMP_NO = Q_EMP_NO;
            ELSIF Q_ACTION = 'GET_OLD_PASSWORD'
            THEN
                Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');

                SELECT COUNT (*)
                  INTO Q_COUNT
                  FROM SFIS1.C_EMP
                 WHERE EMP_NO = Q_EMP_NO;

                IF Q_COUNT = 0
                THEN
                    RES := 'THE ACCOUNT DOES NOT EXITS ON THE SFC SYSTEM';
                    RAISE Q_EXIT;
                END IF;

                SELECT COUNT (EMP_PASSWORD)
                  INTO Q_COUNT
                  FROM SFIS1.C_EMP
                 WHERE EMP_NO = Q_EMP_NO;

                IF Q_COUNT = 0
                THEN
                    RES := 'YOUR PASSWORD IS NULL, PLEASE CALL IT CHECK!';
                    RAISE Q_EXIT;
                END IF;

                OPEN RES_TABLE FOR SELECT EMP_NO,
                                          EMP_NAME,
                                          EMP_PASSWORD,
                                          EMAIL
                                     FROM SFIS1.C_EMP
                                    WHERE EMP_NO = Q_EMP_NO;
            ELSE
                RES := 'NO ACTION, PLEASE CALL IT CHECK!';
                RAISE Q_EXIT;
            END IF;

            RES := 'OK SEARCH';
        WHEN 'SAVE_LOG_TO_VERIFY'
        THEN
            Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
            Q_CODE := JSON_EXT.GET_STRING (Q_IN_DATA, 'CODE');
            Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');

            INSERT INTO SFISM4.R_MES_LOG (EMP_NO,
                                          PRG_NAME,
                                          IP_CLIENT,
                                          ACTION_TYPE,
                                          ACTION_DESC,
                                          TIME)
                 VALUES (Q_EMP_NO,
                         'CLOUD_MES_WEB',
                         Q_IP_CLIENT,
                         'RESET_PASSWORD_VERIFY',
                         Q_CODE,
                         SYSDATE);

            RES := 'OK SAVE_LOG_TO_CHECK';                        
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
               'EXCEPTION AP.RESET_PASSWORD:'
            || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
        ROLLBACK;
END;