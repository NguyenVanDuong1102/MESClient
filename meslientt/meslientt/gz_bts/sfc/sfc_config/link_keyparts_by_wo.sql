CREATE OR REPLACE PROCEDURE AP.LINK_KEYPARTS_BY_WO (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     CLOB,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Create by Bui Xuan Hieu 2023/11/07--------------------------
    Q_IN_DATA       JSON;
    Q_COUNT         NUMBER;
    Q_ROWID         VARCHAR2 (20 BYTE);
    Q_PRG_NAME      VARCHAR2 (20 BYTE);
    Q_VR_CLASS      VARCHAR2 (20 BYTE);
    Q_VR_ITEM       VARCHAR2 (20 BYTE);
    Q_VR_NAME       VARCHAR2 (20 BYTE);
    Q_IP_CLIENT     VARCHAR2 (25 BYTE);
    Q_EMP_NO        VARCHAR2 (20 BYTE);
    Q_ACTION_DESC   SFISM4.R_MES_LOG.ACTION_DESC%TYPE;
    Q_ACTION_TYPE   SFISM4.R_MES_LOG.ACTION_TYPE%TYPE;
    Q_EXIT          EXCEPTION;
BEGIN
    RES := 'NG';
    Q_IN_DATA := JSON (IN_DATA);

    OPEN RES_TABLE FOR SELECT 'LINK_KEYPARTS_BY_WO NO TABLE RETURN' MESSAGE FROM DUAL;


    IF IN_EVENT = 'FIND_ALL'
    THEN
        OPEN RES_TABLE FOR SELECT ROWIDTOCHAR (ROWID)     AS "RADIO",
                                  A.PRG_NAME              AS "SKUNO_UNIT",
                                  A.VR_CLASS              AS "WO_UNIT",
                                  A.VR_ITEM               AS "SKUNO_KEYPART",
                                  VR_NAME                 AS "WO_KEYPART",
                                  ROWIDTOCHAR (ROWID)     ACTION
                             FROM SFCCONFIG.C_PARAMETER_INI A;

        RES := 'OK FIND_ALL_INPLANT_CONTROL';
    ELSIF IN_EVENT = 'FIND_ONE'
    THEN
        Q_VR_CLASS := JSON_EXT.GET_STRING (Q_IN_DATA, 'WO_UNIT');

        OPEN RES_TABLE FOR SELECT ROWIDTOCHAR (ROWID)     AS "RADIO",
                                  A.PRG_NAME              AS "SKUNO_UNIT",
                                  A.VR_CLASS              AS "WO_UNIT",
                                  A.VR_ITEM               AS "SKUNO_KEYPART",
                                  VR_NAME                 AS "WO_KEYPART",
                                  ROWIDTOCHAR (ROWID)     ACTION
                             FROM SFCCONFIG.C_PARAMETER_INI A
                             WHERE VR_CLASS = Q_VR_CLASS OR PRG_NAME = Q_VR_CLASS;

        RES := 'OK FIND_ALL_INPLANT_CONTROL';
    ELSIF IN_EVENT = 'ROWID'
    THEN
        --Q_ROWID := TRIM (SUBSTR (IN_DATA, 21, 20));
        Q_ROWID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROWID');

        OPEN RES_TABLE FOR SELECT A.*, ROWIDTOCHAR (ROWID) ACTION
                             FROM SFCCONFIG.C_PARAMETER_INI A
                            WHERE ROWID = Q_ROWID;

        RES := 'OK FIND ROWID';
    ELSIF IN_EVENT = 'ADD'
    THEN
        Q_PRG_NAME := JSON_EXT.GET_STRING (Q_IN_DATA, 'SKUNO_UNIT');
        Q_VR_CLASS := JSON_EXT.GET_STRING (Q_IN_DATA, 'WO_UNIT');
        Q_VR_ITEM := JSON_EXT.GET_STRING (Q_IN_DATA, 'SKUNO_KEYPART');
        Q_VR_NAME := JSON_EXT.GET_STRING (Q_IN_DATA, 'WO_KEYPART');
        Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');
        Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
        Q_ACTION_TYPE := 'SFCCONFIG_LINKKPS_BY_WO_ADD';
        Q_ACTION_DESC := 'ADD =>';

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM SFCCONFIG.C_PARAMETER_INI
         WHERE     PRG_NAME = Q_PRG_NAME
               AND VR_CLASS = Q_VR_CLASS
               AND VR_ITEM = Q_VR_ITEM
               AND VR_NAME = Q_VR_NAME;

        IF Q_COUNT = 0
        THEN
            SELECT    Q_ACTION_DESC
                   || Q_PRG_NAME
                   || ';'
                   || Q_VR_CLASS
                   || ';'
                   || Q_VR_ITEM
                   || ';'
                   || Q_VR_NAME
              INTO Q_ACTION_DESC
              FROM DUAL;

            INSERT INTO SFCCONFIG.C_PARAMETER_INI
                 VALUES (Q_PRG_NAME,
                         Q_VR_CLASS,
                         Q_VR_ITEM,
                         Q_VR_NAME,
                         '1',
                         '1');

            RES := 'OK ADD';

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
        ELSE
            RES :=
                   'NG ADD: THE DATA YOU WANT TO ADD ALREADY EXISTS('
                || Q_PRG_NAME
                || '--'
                || Q_VR_CLASS
                || '--'
                || Q_VR_ITEM
                || '--'
                || Q_VR_NAME
                || ').';
        END IF;
    ELSIF IN_EVENT = 'DELETE'
    THEN
        Q_ROWID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROWID');
        Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');
        Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
        Q_ACTION_TYPE := 'SFCCONFIG_LINKKPS_BY_WO_DELETE';
        Q_ACTION_DESC := 'DELETE =>';

        SELECT    Q_ACTION_DESC
               || PRG_NAME
               || ';'
               || VR_CLASS
               || ';'
               || VR_ITEM
               || ';'
               || VR_NAME
          INTO Q_ACTION_DESC
          FROM SFCCONFIG.C_PARAMETER_INI
         WHERE ROWID = Q_ROWID;

        DELETE SFCCONFIG.C_PARAMETER_INI
         WHERE ROWID = Q_ROWID;

        --INSERT LOG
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

        RES := 'OK DELETE';
    ELSIF IN_EVENT = 'MODIFY'
    THEN
        Q_ROWID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROWID');
        Q_PRG_NAME := JSON_EXT.GET_STRING (Q_IN_DATA, 'SKUNO_UNIT');
        Q_VR_CLASS := JSON_EXT.GET_STRING (Q_IN_DATA, 'WO_UNIT');
        Q_VR_ITEM := JSON_EXT.GET_STRING (Q_IN_DATA, 'SKUNO_KEYPART');
        Q_VR_NAME := JSON_EXT.GET_STRING (Q_IN_DATA, 'WO_KEYPART');
        Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');
        Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
        Q_ACTION_TYPE := 'SFCCONFIG_LINKKPS_BY_WO_UPDATE';
        Q_ACTION_DESC := 'UPDATE =>';

        SELECT    Q_ACTION_DESC
               || PRG_NAME
               || ';'
               || VR_CLASS
               || ';'
               || VR_ITEM
               || ';'
               || VR_NAME
               || '=> '
          INTO Q_ACTION_DESC
          FROM SFCCONFIG.C_PARAMETER_INI
         WHERE ROWID = Q_ROWID;

        UPDATE SFCCONFIG.C_PARAMETER_INI
           SET PRG_NAME = Q_PRG_NAME,
               VR_CLASS = Q_VR_CLASS,
               VR_ITEM = Q_VR_ITEM,
               VR_NAME = Q_VR_NAME
         WHERE ROWID = Q_ROWID;

        RES := 'OK MODIFY';

        SELECT    Q_ACTION_DESC
               || PRG_NAME
               || ';'
               || VR_CLASS
               || ';'
               || VR_ITEM
               || ';'
               || VR_NAME
          INTO Q_ACTION_DESC
          FROM SFCCONFIG.C_PARAMETER_INI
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
    END IF;


    COMMIT;
EXCEPTION
    WHEN Q_EXIT
    THEN
        ROLLBACK;
    WHEN OTHERS
    THEN
        RES :=
               'EXCEPTION AP.LINK_KEYPARTS_BY_WO:'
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
                     'LINK_KEYPARTS_BY_WO',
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