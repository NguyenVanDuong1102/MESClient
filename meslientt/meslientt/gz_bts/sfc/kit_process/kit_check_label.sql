CREATE OR REPLACE PROCEDURE AP.KIT_CHECK_LABEL (IN_EVENT    IN     VARCHAR2,
                                            IN_DATA     IN     CLOB,
                                            RES            OUT VARCHAR2,
                                            RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Create by Bui Xuan Hieu 2023/11/07--------------------------
    Q_IN_DATA       JSON;
    Q_COUNT         NUMBER;
    Q_SKUNO         VARCHAR2 (20 BYTE);
    Q_SYSSERIALNO   VARCHAR2 (20 BYTE);
    Q_EMP_NO        VARCHAR2 (20 BYTE);
    Q_ACTION_DESC   SFCRUNTIME.R_SYSTEM_LOG_T.ACTION_DESC%TYPE;
    Q_ACTION_TYPE   SFCRUNTIME.R_SYSTEM_LOG_T.ACTION_TYPE%TYPE;
    Q_IP_CLIENT      SFISM4.R_MES_LOG.IP_CLIENT%TYPE;
    Q_EXIT          EXCEPTION;
BEGIN
    RES := 'NG';
    Q_IN_DATA := JSON (IN_DATA);

    OPEN RES_TABLE FOR SELECT 'NO TABLE RETURN' MESSAGE FROM DUAL;

    IF IN_EVENT = 'CHECK_TYPE_1'
    THEN
        Q_SKUNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SKUNO');
        Q_SYSSERIALNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SYSSERIALNO');

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM MFPRINTRECORD
         WHERE SERIALNO = Q_SYSSERIALNO AND SKUNO = Q_SKUNO;

        IF Q_COUNT > 0
        THEN
            OPEN RES_TABLE FOR
                SELECT *
                  FROM MFPRINTRECORD
                 WHERE SERIALNO = Q_SYSSERIALNO AND SKUNO = Q_SKUNO;

            RES := 'OK Check type 1';
        ELSE
            RES := 'ERROR: SN('||Q_SYSSERIALNO||') not match with skuno ('||Q_SKUNO||')';
        END IF;
    ELSIF IN_EVENT = 'CHECK_TYPE_2'
    THEN
        Q_SKUNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SKUNO');
        Q_SYSSERIALNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SYSSERIALNO');

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM MFPRINTRECORD
         WHERE SERIALNO = Q_SYSSERIALNO AND SKUNO = Q_SKUNO;

        IF Q_COUNT > 0
        THEN
            OPEN RES_TABLE FOR
                SELECT *
                  FROM MFPRINTRECORD
                 WHERE SERIALNO = Q_SYSSERIALNO AND SKUNO = Q_SKUNO;

            RES := 'OK Check type 2';
        ELSE
            RES := 'ERROR: SN('||Q_SYSSERIALNO||') not match with skuno ('||Q_SKUNO||')';
        END IF;
    ELSIF IN_EVENT = 'CHECK_TYPE_5'
    THEN
        Q_SKUNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SKUNO');
        Q_SYSSERIALNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SYSSERIALNO');

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM MFPRINTRECORD JOIN SFCCODELIKE USING (SKUNO)
         WHERE SERIALNO = Q_SYSSERIALNO AND CUSTPARTNO = Q_SKUNO;

        IF Q_COUNT > 0
        THEN
            OPEN RES_TABLE FOR
                SELECT *
                  FROM MFPRINTRECORD JOIN SFCCODELIKE USING (SKUNO)
                 WHERE SERIALNO = Q_SYSSERIALNO AND CUSTPARTNO = Q_SKUNO;

            RES := 'OK Check type 5';
        ELSE
            RES := 'ERROR: SN('||Q_SYSSERIALNO||') not match with skuno ('||Q_SKUNO||')';
        END IF;
    ELSIF IN_EVENT = 'SAVE_LOG'
    THEN
        Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
        Q_ACTION_TYPE := JSON_EXT.GET_STRING (Q_IN_DATA, 'ACTION_TYPE');
        Q_ACTION_DESC := JSON_EXT.GET_STRING (Q_IN_DATA, 'ACTION_DESC');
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
                     Q_ACTION_TYPE,
                     Q_ACTION_DESC,
                     SYSDATE);

        RES := 'OK SAVE LOG';
    END IF;


    COMMIT;
EXCEPTION
    WHEN Q_EXIT
    THEN
        ROLLBACK;
    WHEN OTHERS
    THEN
        RES :=
               'EXCEPTION AP.CHECK_LABEL:'
            || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
        ROLLBACK;
END;
/