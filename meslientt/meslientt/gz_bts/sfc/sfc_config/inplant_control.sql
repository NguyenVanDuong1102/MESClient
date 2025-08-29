CREATE OR REPLACE PROCEDURE AP.INPLANT_CONTROL (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     CLOB,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Create by Bui Xuan Hieu 2023/11/07--------------------------
    Q_IN_DATA       JSON;
    Q_COUNT         NUMBER;
    Q_ROWID         VARCHAR2 (20 BYTE);
    Q_CATEGORY      VARCHAR2 (20 BYTE);
    Q_KPS_SKUNO     VARCHAR2 (20 BYTE);
    Q_SKUNO         VARCHAR2 (20 BYTE);
    Q_VERSION       VARCHAR2 (20 BYTE);
    Q_KPS_VERSION   VARCHAR2 (20 BYTE);
    Q_LASTEDITBY    VARCHAR2 (20 BYTE);
    Q_LASTEDITDT    VARCHAR2 (50 BYTE);
    Q_ISCHECK       VARCHAR2 (20 BYTE);
    Q_SNRULE        VARCHAR2 (20 BYTE);
    Q_IP_CLIENT     VARCHAR2 (25 BYTE);
    Q_EMP_NO        VARCHAR2 (20 BYTE);
    Q_ACTION_DESC   SFISM4.R_MES_LOG.ACTION_DESC%TYPE;
    Q_ACTION_TYPE   SFISM4.R_MES_LOG.ACTION_TYPE%TYPE;
    Q_EXIT          EXCEPTION;
BEGIN
    RES := 'NG';
    Q_IN_DATA := JSON (IN_DATA);

    OPEN RES_TABLE FOR SELECT 'INPLANT_CONTROL NO TABLE RETURN' MESSAGE FROM DUAL;

    IF IN_EVENT = 'FIND_ALL'
    THEN
        OPEN RES_TABLE FOR
            SELECT ROWIDTOCHAR (ROWID)                                 AS "RADIO",
                   ROW_NUMBER () OVER (ORDER BY A.LASTEDITDT DESC)     AS NO,
                   A.*,
                   ROWIDTOCHAR (ROWID)                                 ACTION
              FROM SFCMAINSUBSKUMATCH A
             WHERE ROWNUM <= 500;

        RES := 'OK FIND_ALL_INPLANT_CONTROL';
    ELSIF IN_EVENT = 'FIND_ONE'
    THEN
        Q_SKUNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SKUNO');

        OPEN RES_TABLE FOR
            SELECT ROWIDTOCHAR (ROWID)                                 AS "RADIO",
                   ROW_NUMBER () OVER (ORDER BY A.LASTEDITDT DESC)     AS NO,
                   A.*,
                   ROWIDTOCHAR (ROWID)                                 ACTION
              FROM SFCMAINSUBSKUMATCH A
             WHERE SKUNO = Q_SKUNO;

        RES := 'OK FIND_ONE_INPLANT_CONTROL';
    ELSIF IN_EVENT = 'ROWID'
    THEN
        --Q_ROWID := TRIM (SUBSTR (IN_DATA, 21, 20));
        Q_ROWID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROWID');

        OPEN RES_TABLE FOR SELECT A.*, ROWIDTOCHAR (ROWID) ACTION
                             FROM SFCMAINSUBSKUMATCH A
                            WHERE ROWID = Q_ROWID;

        RES := 'OK FIND ROWID';
    ELSIF IN_EVENT = 'ADD'
    THEN
        Q_CATEGORY := JSON_EXT.GET_STRING (Q_IN_DATA, 'CATEGORY');
        Q_SKUNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SKUNO');
        Q_VERSION := JSON_EXT.GET_STRING (Q_IN_DATA, 'VERSION');
        Q_KPS_SKUNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'KPS_SKUNO');
        Q_KPS_VERSION := JSON_EXT.GET_STRING (Q_IN_DATA, 'KPS_VERSION');
        Q_LASTEDITBY := JSON_EXT.GET_STRING (Q_IN_DATA, 'LASTEDITBY');
        Q_LASTEDITDT := JSON_EXT.GET_STRING (Q_IN_DATA, 'LASTEDITDT');
        Q_ISCHECK := JSON_EXT.GET_STRING (Q_IN_DATA, 'ISCHECK');
        Q_SNRULE := JSON_EXT.GET_STRING (Q_IN_DATA, 'SNRULE');

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM SFCMAINSUBSKUMATCH
         WHERE     SKUNO = Q_SKUNO
               AND CATEGORY = Q_CATEGORY
               AND KPS_SKUNO = Q_KPS_SKUNO;

        IF Q_COUNT = 0
        THEN
            --insert log
            Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');
            Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'LASTEDITBY');
            Q_ACTION_TYPE := 'INPLANT_CONTROL_ADD';
            Q_ACTION_DESC := 'ADD =>';

            SELECT    Q_ACTION_DESC
                   || Q_SKUNO
                   || ';'
                   || Q_CATEGORY
                   || ';'
                   || Q_VERSION
                   || ';'
                   || Q_KPS_SKUNO
                   || ';'
                   || Q_KPS_VERSION
                   || ';'
                   || Q_LASTEDITBY
                   || ';'
                   || Q_LASTEDITDT
                   || ';'
                   || Q_ISCHECK
                   || ';'
                   || Q_SNRULE
              INTO Q_ACTION_DESC
              FROM DUAL;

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

            --INSERT DATA CONFIG
            INSERT INTO SFCCONFIG.SFCMAINSUBSKUMATCH (SKUNO,
                                                      CATEGORY,
                                                      VERSION,
                                                      KPS_SKUNO,
                                                      KPS_VERSION,
                                                      LASTEDITBY,
                                                      LASTEDITDT,
                                                      ISCHECK,
                                                      SNRULE)
                 VALUES (Q_SKUNO,
                         Q_CATEGORY,
                         Q_VERSION,
                         Q_KPS_SKUNO,
                         Q_KPS_VERSION,
                         Q_LASTEDITBY,
                         sysdate,
                         Q_ISCHECK,
                         Q_SNRULE);

            RES := 'OK ADD';
        ELSE
            RES :=
                   'NG ADD: THE DATA YOU WANT TO ADD ALREADY EXISTS('
                || Q_SKUNO
                || '--'
                || Q_CATEGORY
                || '--'
                || Q_KPS_SKUNO
                || ').';
        END IF;
    ELSIF IN_EVENT = 'DELETE'
    THEN
        Q_ROWID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROWID');
        Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'LASTEDITBY');
        Q_ACTION_TYPE := 'INPLANT_CONTROL_DELETE';
        Q_ACTION_DESC := 'DELETE =>';
        Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');

        SELECT    Q_ACTION_DESC
               || SKUNO
               || ';'
               || CATEGORY
               || ';'
               || VERSION
               || ';'
               || KPS_SKUNO
               || ';'
               || KPS_VERSION
               || ';'
               || LASTEDITBY
               || ';'
               || LASTEDITDT
               || ';'
               || ISCHECK
               || ';'
               || SNRULE
          INTO Q_ACTION_DESC
          FROM SFCMAINSUBSKUMATCH
         WHERE ROWID = Q_ROWID;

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

        DELETE SFCMAINSUBSKUMATCH
         WHERE ROWID = Q_ROWID;

        RES := 'OK DELETE';
    ELSIF IN_EVENT = 'MODIFY'
    THEN
        Q_ROWID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROWID');
        Q_CATEGORY := JSON_EXT.GET_STRING (Q_IN_DATA, 'CATEGORY');
        Q_SKUNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SKUNO');
        Q_VERSION := JSON_EXT.GET_STRING (Q_IN_DATA, 'VERSION');
        Q_KPS_SKUNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'KPS_SKUNO');
        Q_KPS_VERSION := JSON_EXT.GET_STRING (Q_IN_DATA, 'KPS_VERSION');
        Q_LASTEDITBY := JSON_EXT.GET_STRING (Q_IN_DATA, 'LASTEDITBY');
        Q_LASTEDITDT := JSON_EXT.GET_STRING (Q_IN_DATA, 'LASTEDITDT');
        Q_ISCHECK := JSON_EXT.GET_STRING (Q_IN_DATA, 'ISCHECK');
        Q_SNRULE := JSON_EXT.GET_STRING (Q_IN_DATA, 'SNRULE');

        Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');
        Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'LASTEDITBY');
        Q_ACTION_TYPE := 'INPLANT_CONTROL_UPDATE';
        Q_ACTION_DESC := 'UPDATE =>';

        SELECT    Q_ACTION_DESC
               || CATEGORY
               || ';'
               || SKUNO
               || ';'
               || VERSION
               || ';'
               || KPS_SKUNO
               || ';'
               || KPS_VERSION
               || ';'
               || LASTEDITBY
               || ';'
               || LASTEDITDT
               || ';'
               || ISCHECK
               || ';'
               || SNRULE
               || '=> '
          INTO Q_ACTION_DESC
          FROM SFCCONFIG.SFCMAINSUBSKUMATCH
         WHERE ROWID = Q_ROWID;

        UPDATE SFCMAINSUBSKUMATCH
           SET CATEGORY = Q_CATEGORY,
               SKUNO = Q_SKUNO,
               VERSION = Q_VERSION,
               KPS_SKUNO = Q_KPS_SKUNO,
               KPS_VERSION = Q_KPS_VERSION,
               ISCHECK = Q_ISCHECK,
               SNRULE = Q_SNRULE,
               LASTEDITDT = sysdate,
               LASTEDITBY = Q_LASTEDITBY
         WHERE ROWID = Q_ROWID;

        ----
        SELECT    Q_ACTION_DESC
               || CATEGORY
               || ';'
               || SKUNO
               || ';'
               || VERSION
               || ';'
               || KPS_SKUNO
               || ';'
               || KPS_VERSION
               || ';'
               || LASTEDITBY
               || ';'
               || LASTEDITDT
               || ';'
               || ISCHECK
               || ';'
               || SNRULE
          INTO Q_ACTION_DESC
          FROM SFCCONFIG.SFCMAINSUBSKUMATCH
         WHERE ROWID = Q_ROWID;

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
               'EXCEPTION AP.INPLANT_CONTROL:'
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
                     'INPLANT_CONTROL',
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