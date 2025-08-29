CREATE OR REPLACE PROCEDURE AP.MODEL_CODING_CONTROL (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     CLOB,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Create by Bui Xuan Hieu 2023/11/07--------------------------
    Q_IN_DATA       JSON;
    Q_COUNT            NUMBER;
    Q_ROWID         VARCHAR2 (50 BYTE);
    Q_SKUNO         VARCHAR2 (50 BYTE);
    Q_SKUCODETYPE   VARCHAR2 (50 BYTE);
    Q_SKUMARKCODE   VARCHAR2 (50 BYTE);
    Q_LASTEDITBY    VARCHAR2 (50 BYTE);
    Q_LASTEDITDT    VARCHAR2 (50 BYTE);
    Q_ISCHECK       VARCHAR2 (1 BYTE);
    Q_SNRULE        VARCHAR2 (50 BYTE);
    Q_ACTION_DESC   VARCHAR2 (3000 BYTE);
    Q_IP_CLIENT     VARCHAR2 (25 BYTE);
    Q_LANGUAGE      VARCHAR2 (20 BYTE);

    Q_EXIT          EXCEPTION;
BEGIN
    RES := 'NG';
    Q_IN_DATA := JSON (IN_DATA);

    OPEN RES_TABLE FOR SELECT 'NO TABLE RETURN' MESSAGE FROM DUAL;

    IF IN_EVENT = 'FIND_ALL'
    THEN
        OPEN RES_TABLE FOR
            SELECT *
              FROM (  SELECT ROWIDTOCHAR (ROWID)
                                 AS "RADIO",
                             ROW_NUMBER () OVER (ORDER BY A.LASTEDITDT DESC)
                                 AS NO,
                             SKUNO,
                             SKUCODETYPE,
                             SKUMARKCODE,
                             LASTEDITBY,
                             LASTEDITDT,
                             ISCHECK,
                             SNRULE,
                             ROWIDTOCHAR (ROWID)
                                 ACTION
                        FROM SFCCONFIG.SFCMARKCODEBYSKU A
                    ORDER BY LASTEDITDT DESC)
             WHERE ROWNUM <= 200;

        RES := 'OK FIND_ALL_MODEL_CODING_CONTROL';
    ELSIF IN_EVENT = 'FIND_ONE'
    THEN
        Q_SKUNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SKUNO');

        OPEN RES_TABLE FOR
            SELECT ROWIDTOCHAR (ROWID)                                 AS "RADIO",
                   ROW_NUMBER () OVER (ORDER BY A.LASTEDITDT DESC)     AS NO,
                   SKUNO,
                   SKUCODETYPE,
                   SKUMARKCODE,
                   LASTEDITBY,
                   LASTEDITDT,
                   ISCHECK,
                   SNRULE,
                   ROWIDTOCHAR (ROWID)                                 ACTION
              FROM SFCCONFIG.SFCMARKCODEBYSKU A
             WHERE SKUNO = Q_SKUNO;

        RES := 'OK FIND_ONE_MODEL_CODING_CONTROL';
    ELSIF IN_EVENT = 'ROWID'
    THEN
        --Q_ROWID := TRIM (SUBSTR (IN_DATA, 21, 20));
        Q_ROWID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROWID');

        OPEN RES_TABLE FOR SELECT A.*, ROWIDTOCHAR (ROWID) ACTION
                             FROM SFCCONFIG.SFCMARKCODEBYSKU A
                            WHERE ROWID = Q_ROWID;

        RES := 'OK FIND ROWID';
    ELSIF IN_EVENT = 'ADD'
    THEN
        Q_SKUNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SKUNO');
        Q_SKUCODETYPE := JSON_EXT.GET_STRING (Q_IN_DATA, 'SKUCODETYPE');
        Q_SKUMARKCODE := JSON_EXT.GET_STRING (Q_IN_DATA, 'SKUMARKCODE');
        Q_LASTEDITBY := JSON_EXT.GET_STRING (Q_IN_DATA, 'LASTEDITBY');
        Q_LASTEDITDT := JSON_EXT.GET_STRING (Q_IN_DATA, 'LASTEDITDT');
        Q_ISCHECK := JSON_EXT.GET_STRING (Q_IN_DATA, 'ISCHECK');
        Q_SNRULE := JSON_EXT.GET_STRING (Q_IN_DATA, 'SNRULE');
        Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');
        Q_LANGUAGE := JSON_EXT.GET_STRING (Q_IN_DATA, 'LANGUAGE');

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM SFCCONFIG.SFCMARKCODEBYSKU
         WHERE SKUNO = Q_SKUNO;

        IF Q_COUNT = 0
        THEN
            INSERT INTO SFCCONFIG.SFCMARKCODEBYSKU (SKUNO,
                                                    SKUCODETYPE,
                                                    SKUMARKCODE,
                                                    LASTEDITBY,
                                                    LASTEDITDT,
                                                    ISCHECK,
                                                    SNRULE)
                 VALUES (Q_SKUNO,
                         Q_SKUCODETYPE,
                         Q_SKUMARKCODE,
                         Q_LASTEDITBY,
                         sysdate,
                         Q_ISCHECK,
                         Q_SNRULE);

            Q_ACTION_DESC :=
                   Q_LASTEDITBY
                || ';'
                || Q_SKUNO
                || ';'
                || Q_SKUCODETYPE
                || ';'
                || Q_SKUMARKCODE
                || ';'
                || Q_ISCHECK
                || ';'
                || Q_SNRULE
                || ';'
                || Q_IP_CLIENT;

            INSERT INTO SFISM4.R_MES_LOG (EMP_NO,
                                          PRG_NAME,
                                          IP_CLIENT,
                                          ACTION_TYPE,
                                          ACTION_DESC,
                                          TIME)
                 VALUES (Q_LASTEDITBY,
                         'CLOUD_MES_WEB',
                         Q_IP_CLIENT,
                         'CODING_CONTROL_INSERT',
                         Q_ACTION_DESC,
                         SYSDATE);

            RES := 'OK ADD';
        ELSE
            RES := AP.FNC_GET_MESSAGE_BY_EC(Q_LANGUAGE, 'BTSSFC00084');
        END IF;
    ELSIF IN_EVENT = 'DELETE'
    THEN
        Q_ROWID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROWID');
        Q_LASTEDITBY := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
        Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');

        SELECT    SKUNO
               || ';'
               || SKUCODETYPE
               || ';'
               || SKUMARKCODE
               || ';'
               || LASTEDITBY
               || ';'
               || LASTEDITDT
               || ';'
               || ISCHECK
               || ';'
               || SNRULE
          INTO Q_ACTION_DESC
          FROM SFCCONFIG.SFCMARKCODEBYSKU
         WHERE ROWID = Q_ROWID;


        DELETE SFCCONFIG.SFCMARKCODEBYSKU
         WHERE ROWID = Q_ROWID;

        INSERT INTO SFISM4.R_MES_LOG (EMP_NO,
                                      PRG_NAME,
                                      IP_CLIENT,
                                      ACTION_TYPE,
                                      ACTION_DESC,
                                      TIME)
             VALUES (Q_LASTEDITBY,
                     'CLOUD_MES_WEB',
                     Q_IP_CLIENT,
                     'CODING_CONTROL_DELETE',
                     Q_ACTION_DESC,
                     SYSDATE);

        RES := 'OK DELETE';
    ELSIF IN_EVENT = 'MODIFY'
    THEN
        Q_ROWID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROWID');
        Q_SKUNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SKUNO');
        Q_SKUCODETYPE := JSON_EXT.GET_STRING (Q_IN_DATA, 'SKUCODETYPE');
        Q_SKUMARKCODE := JSON_EXT.GET_STRING (Q_IN_DATA, 'SKUMARKCODE');
        Q_LASTEDITBY := JSON_EXT.GET_STRING (Q_IN_DATA, 'LASTEDITBY');
        Q_LASTEDITDT := JSON_EXT.GET_STRING (Q_IN_DATA, 'LASTEDITDT');
        Q_ISCHECK := JSON_EXT.GET_STRING (Q_IN_DATA, 'ISCHECK');
        Q_SNRULE := JSON_EXT.GET_STRING (Q_IN_DATA, 'SNRULE');
        Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');

        SELECT    SKUNO
               || ';'
               || SKUCODETYPE
               || ';'
               || SKUMARKCODE
               || ';'
               || LASTEDITBY
               || ';'
               || LASTEDITDT
               || ';'
               || ISCHECK
               || ';'
               || SNRULE
          INTO Q_ACTION_DESC
          FROM SFCCONFIG.SFCMARKCODEBYSKU
         WHERE ROWID = Q_ROWID;

        Q_ACTION_DESC :=
               Q_ACTION_DESC
            || ' --> '
            || Q_SKUNO
            || ';'
            || Q_SKUCODETYPE
            || ';'
            || Q_SKUMARKCODE
            || ';'
            || Q_LASTEDITBY
            || ';'
            || Q_LASTEDITDT
            || ';'
            || Q_ISCHECK
            || ';'
            || Q_SNRULE;

        UPDATE SFCCONFIG.SFCMARKCODEBYSKU
           SET SKUNO = Q_SKUNO,
               SKUCODETYPE = Q_SKUCODETYPE,
               SKUMARKCODE = Q_SKUMARKCODE,
               LASTEDITBY = Q_LASTEDITBY,
               LASTEDITDT = sysdate,
               ISCHECK = Q_ISCHECK,
               SNRULE = Q_SNRULE
         WHERE ROWID = Q_ROWID;

        INSERT INTO SFISM4.R_MES_LOG (EMP_NO,
                                      PRG_NAME,
                                      IP_CLIENT,
                                      ACTION_TYPE,
                                      ACTION_DESC,
                                      TIME)
             VALUES (Q_LASTEDITBY,
                     'CLOUD_MES_WEB',
                     Q_IP_CLIENT,
                     'CODING_CONTROL_UPDATE',
                     Q_ACTION_DESC,
                     SYSDATE);

        RES := 'OK MODIFY';
    END IF;


    COMMIT;
EXCEPTION
    WHEN Q_EXIT
    THEN
        ROLLBACK;
    WHEN OTHERS
    THEN
        RES :=
               'EXCEPTION AP.MODEL_CODING_CONTROL:'
            || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
        ROLLBACK;

        INSERT INTO SFISM4.R_ABNORMAL_DATA_T (RISK_LEVEL,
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
                     'MODEL_CODING_CONTROL',
                     'DATA_JSON',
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

