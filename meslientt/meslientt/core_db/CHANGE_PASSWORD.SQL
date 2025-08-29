CREATE OR REPLACE PROCEDURE AP.CHANGE_PASSWORD (
    IN_EVENT   IN     VARCHAR2,
    IN_DATA    IN     VARCHAR2,
    RES           OUT VARCHAR2)
IS
    Q_IN_DATA       JSON;

    Q_EMP_NO        SFIS1.C_EMP.EMP_NO%TYPE;
    Q_OLD_PASS      SFIS1.C_EMP.EMP_PASSWORD%TYPE;
    Q_NEW_PASS      SFIS1.C_EMP.EMP_PASSWORD%TYPE;

    Q_IP_CLIENT     VARCHAR2 (20);
    Q_ACTION_DESC   SFISM4.R_MES_LOG.ACTION_DESC%TYPE;
    Q_COUNT         NUMBER;
    Q_EXIT          EXCEPTION;
BEGIN
    RES := 'NG';
    Q_IN_DATA := JSON (IN_DATA);

    CASE IN_EVENT
        WHEN 'SEARCH'
        THEN
            Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');

            SELECT EMP_PASSWORD
              INTO Q_OLD_PASS
              FROM SFIS1.C_EMP
             WHERE EMP_NO = Q_EMP_NO AND ROWNUM = 1;

            RES := 'OK ' || Q_OLD_PASS;
        WHEN 'CHANGE'
        THEN
            Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
            Q_OLD_PASS := JSON_EXT.GET_STRING (Q_IN_DATA, 'OLD_PASSWORD');
            Q_NEW_PASS := JSON_EXT.GET_STRING (Q_IN_DATA, 'NEW_PASSWORD');
            Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');

            SELECT COUNT (*)
              INTO Q_COUNT
              FROM SFIS1.C_EMP
             WHERE     EMP_NO = Q_EMP_NO
                   AND EMP_PASSWORD = SFIS1.HASH_PASSWORD (Q_OLD_PASS);

            IF Q_COUNT = 0
            THEN
                RES := 'INCORRECT PASSWORD!';
            ELSE
                UPDATE SFIS1.C_EMP
                   SET EMP_PASSWORD = SFIS1.HASH_PASSWORD (Q_NEW_PASS),
                       EDIT_TIME = SYSDATE,
                       EDIT_EMP = Q_EMP_NO
                 WHERE     EMP_NO = Q_EMP_NO
                       AND EMP_PASSWORD = SFIS1.HASH_PASSWORD (Q_OLD_PASS);

                Q_ACTION_DESC :=
                       Q_EMP_NO
                    || '; OLD PASS: '
                    || Q_OLD_PASS
                    || '; NEW PASS: '
                    || Q_NEW_PASS;

                INSERT INTO SFISM4.R_MES_LOG (EMP_NO,
                                              PRG_NAME,
                                              IP_CLIENT,
                                              ACTION_TYPE,
                                              ACTION_DESC,
                                              TIME)
                     VALUES (Q_EMP_NO,
                             'CLOUD_MES_WEB',
                             Q_IP_CLIENT,
                             'CHANGE_PASSWORD',
                             Q_ACTION_DESC,
                             SYSDATE);

                RES := 'OK CHANGE_PASSWORD';
            END IF;
        WHEN 'CHECK_PASSWORD'
        THEN
            Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
            Q_OLD_PASS := JSON_EXT.GET_STRING (Q_IN_DATA, 'PWD');

            SELECT COUNT (*)
              INTO Q_COUNT
              FROM SFIS1.C_EMP
             WHERE     EMP_NO = Q_EMP_NO
                   AND EMP_PASSWORD = SFIS1.HASH_PASSWORD (Q_OLD_PASS);

            IF Q_COUNT = 0
            THEN
                RES := 'PASSWORD IS INCORRECT!';
                RAISE Q_EXIT;
            END IF;
        ELSE
            RES := 'NO EVENT, PLEASE CALL IT CHECK!';
    END CASE;

    RES := 'OK ' || IN_EVENT;
EXCEPTION
    WHEN Q_EXIT
    THEN
        ROLLBACK;
    WHEN OTHERS
    THEN
        RES :=
               'EXCEPTION AP.CHANGE_PASSWORD:'
            || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
        ROLLBACK;
END;