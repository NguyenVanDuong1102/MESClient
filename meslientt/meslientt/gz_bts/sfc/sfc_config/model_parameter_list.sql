CREATE OR REPLACE PROCEDURE AP.MODEL_PARAMETER_LIST (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     CLOB,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Create by Bui Xuan Hieu 2023/11/07--------------------------
    Q_IN_DATA        JSON;
    Q_ROWID          VARCHAR2 (20 BYTE);
    Q_SKUNO          SFCCONFIG.SFCCODELIKEDETAIL.SKUNO%TYPE;
    Q_CATEGORY       SFCCONFIG.SFCCODELIKEDETAIL.CATEGORY%TYPE;
    Q_CATEGORYNAME   SFCCONFIG.SFCCODELIKEDETAIL.CATEGORYNAME%TYPE;
    Q_VALUE          SFCCONFIG.SFCCODELIKEDETAIL.VALUE%TYPE;
    Q_EXTEND         SFCCONFIG.SFCCODELIKEDETAIL.EXTEND%TYPE;
    Q_VERSION        SFCCONFIG.SFCCODELIKEDETAIL.VERSION%TYPE;
    Q_LASTEDIT       VARCHAR2 (50 BYTE);
    Q_LASTEDITBY     SFCCONFIG.SFCCODELIKEDETAIL.LASTEDITBY%TYPE;
    Q_IP_CLIENT      VARCHAR2 (25 BYTE);
    Q_EMP_NO         VARCHAR2 (20 BYTE);
    Q_ACTION_DESC    SFISM4.R_MES_LOG.ACTION_DESC%TYPE;
    Q_ACTION_TYPE    SFISM4.R_MES_LOG.ACTION_TYPE%TYPE;
    Q_COUNT          NUMBER;
    Q_EXIT           EXCEPTION;
BEGIN
    RES := 'NG';
    Q_IN_DATA := JSON (IN_DATA);

    OPEN RES_TABLE FOR SELECT 'MODEL_PARAMETER_LIST NO TABLE RETURN' MESSAGE FROM DUAL;

    IF IN_EVENT = 'FIND_ALL'
    THEN
        OPEN RES_TABLE FOR
            SELECT *
              FROM (  SELECT ROWIDTOCHAR (ROWID)
                                 AS "RADIO",
                             ROW_NUMBER () OVER (ORDER BY LASTEDIT DESC)
                                 AS NO,
                             SKUNO,
                             CATEGORY,
                             CATEGORYNAME,
                             VALUE,
                             EXTEND,
                             VERSION,
                             LASTEDIT,
                             LASTEDITBY,
                             ROWIDTOCHAR (ROWID)
                                 ACTION
                        FROM SFCCODELIKEDETAIL
                    ORDER BY LASTEDIT DESC)
             WHERE ROWNUM <= 200;

        RES := 'OK FIND ALL';
    ELSIF IN_EVENT = 'FIND_ONE'
    THEN
        Q_SKUNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SKUNO');

        OPEN RES_TABLE FOR
            SELECT ROWIDTOCHAR (ROWID)                             AS "RADIO",
                   ROW_NUMBER () OVER (ORDER BY LASTEDIT DESC)     AS NO,
                   SKUNO,
                   CATEGORY,
                   CATEGORYNAME,
                   VALUE,
                   EXTEND,
                   VERSION,
                   LASTEDIT,
                   LASTEDITBY,
                   ROWIDTOCHAR (ROWID)                             ACTION
              FROM SFCCODELIKEDETAIL
             WHERE SKUNO = Q_SKUNO;

        RES := 'OK FIND ONE';
    ELSIF IN_EVENT = 'ROWID'
    THEN
        Q_ROWID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROWID');

        OPEN RES_TABLE FOR SELECT SKUNO,
                                  CATEGORY,
                                  CATEGORYNAME,
                                  VALUE,
                                  EXTEND,
                                  VERSION,
                                  LASTEDIT,
                                  LASTEDITBY,
                                  ROWIDTOCHAR (ROWID)     ACTION
                             FROM SFCCODELIKEDETAIL A
                            WHERE ROWID = Q_ROWID;

        RES := 'OK SEARCH ROWID';
    ELSIF IN_EVENT = 'DELETE'
    THEN
        Q_ROWID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROWID');
        --INSERT LOG
        Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');
        Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'LASTEDITBY');
        Q_ACTION_TYPE := 'MODEL_PARAMETER_LIST_DELETE';
        Q_ACTION_DESC := 'DELETE =>';

        SELECT    Q_ACTION_DESC
               || SKUNO
               || ';'
               || CATEGORY
               || ';'
               || CATEGORYNAME
               || ';'
               || VALUE
               || ';'
               || EXTEND
               || ';'
               || VERSION
               || ';'
          INTO Q_ACTION_DESC
          FROM SFCCONFIG.SFCCODELIKEDETAIL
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

        --DELETE DATA
        DELETE FROM SFCCODELIKEDETAIL
              WHERE ROWID = Q_ROWID;

        RES := 'OK DELETE';
    ELSIF IN_EVENT = 'ADD'
    THEN
        Q_SKUNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SKUNO');
        Q_CATEGORY := JSON_EXT.GET_STRING (Q_IN_DATA, 'CATEGORY');
        Q_CATEGORYNAME := JSON_EXT.GET_STRING (Q_IN_DATA, 'CATEGORYNAME');
        Q_VALUE := JSON_EXT.GET_STRING (Q_IN_DATA, 'VALUE');
        Q_EXTEND := JSON_EXT.GET_STRING (Q_IN_DATA, 'EXTEND');
        Q_VERSION := JSON_EXT.GET_STRING (Q_IN_DATA, 'VERSION');
        Q_LASTEDIT := JSON_EXT.GET_STRING (Q_IN_DATA, 'LASTEDIT');
        Q_LASTEDITBY := JSON_EXT.GET_STRING (Q_IN_DATA, 'LASTEDITBY');

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM SFCCONFIG.SFCCODELIKEDETAIL
         WHERE     SKUNO = Q_SKUNO
               AND CATEGORYNAME = Q_CATEGORYNAME
               AND (EXTEND IS NULL OR EXTEND = Q_EXTEND);

        IF Q_COUNT = 0
        THEN
            --INSERT LOG
            Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');
            Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'LASTEDITBY');
            Q_ACTION_TYPE := 'MODEL_PARAMETER_LIST_ADD';
            Q_ACTION_DESC := 'ADD =>';

            SELECT    Q_ACTION_DESC
                   || Q_SKUNO
                   || ';'
                   || Q_CATEGORY
                   || ';'
                   || Q_CATEGORYNAME
                   || ';'
                   || Q_VALUE
                   || ';'
                   || Q_EXTEND
                   || ';'
                   || Q_VERSION
                   || ';'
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

            --INSERT DATA
            INSERT INTO SFCCONFIG.SFCCODELIKEDETAIL (SKUNO,
                                                     CATEGORY,
                                                     CATEGORYNAME,
                                                     VALUE,
                                                     EXTEND,
                                                     VERSION,
                                                     LASTEDIT,
                                                     LASTEDITBY)
                 VALUES (Q_SKUNO,
                         Q_CATEGORY,
                         Q_CATEGORYNAME,
                         Q_VALUE,
                         Q_EXTEND,
                         Q_VERSION,
                         sysdate,
                         Q_LASTEDITBY);

            RES := 'OK ADD ';
        ELSE
            RES :=
                   'NG ADD: THE DATA YOU WANT TO ADD ALREADY EXISTS('
                || Q_SKUNO
                || '--'
                || Q_CATEGORYNAME
                || '--'
                || Q_EXTEND
                || ').';
        END IF;
    ELSIF IN_EVENT = 'MODIFY'
    THEN
        Q_ROWID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROWID');
        Q_SKUNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SKUNO');
        Q_CATEGORY := JSON_EXT.GET_STRING (Q_IN_DATA, 'CATEGORY');
        Q_CATEGORYNAME := JSON_EXT.GET_STRING (Q_IN_DATA, 'CATEGORYNAME');
        Q_VALUE := JSON_EXT.GET_STRING (Q_IN_DATA, 'VALUE');
        Q_EXTEND := JSON_EXT.GET_STRING (Q_IN_DATA, 'EXTEND');
        Q_VERSION := JSON_EXT.GET_STRING (Q_IN_DATA, 'VERSION');
        Q_LASTEDIT := JSON_EXT.GET_STRING (Q_IN_DATA, 'LASTEDIT');
        Q_LASTEDITBY := JSON_EXT.GET_STRING (Q_IN_DATA, 'LASTEDITBY');
        --INSERT LOG
        Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');
        Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'LASTEDITBY');
        Q_ACTION_TYPE := 'MODEL_PARAMETER_LIST_UPDATE';
        Q_ACTION_DESC := 'UPDATE =>';

        SELECT    Q_ACTION_DESC
               || SKUNO
               || ';'
               || CATEGORY
               || ';'
               || CATEGORYNAME
               || ';'
               || VALUE
               || ';'
               || EXTEND
               || ';'
               || VERSION
               || ' ==> '
          INTO Q_ACTION_DESC
          FROM SFCCODELIKEDETAIL
         WHERE ROWID = Q_ROWID;

        --UPDATE DATA
        UPDATE SFCCODELIKEDETAIL
           SET SKUNO = Q_SKUNO,
               CATEGORY = Q_CATEGORY,
               CATEGORYNAME = Q_CATEGORYNAME,
               VALUE = Q_VALUE,
               EXTEND = Q_EXTEND,
               VERSION = Q_VERSION,
               LASTEDIT = sysdate,
               LASTEDITBY = Q_LASTEDITBY
         WHERE ROWID = Q_ROWID;

        SELECT    Q_ACTION_DESC
               || SKUNO
               || ';'
               || CATEGORY
               || ';'
               || CATEGORYNAME
               || ';'
               || VALUE
               || ';'
               || EXTEND
               || ';'
               || VERSION
               || ';'
          INTO Q_ACTION_DESC
          FROM SFCCODELIKEDETAIL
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

        RES := 'OK MODIFY ';
    END IF;


    COMMIT;
EXCEPTION
    WHEN Q_EXIT
    THEN
        ROLLBACK;
    WHEN OTHERS
    THEN
        RES :=
               'EXCEPTION AP.MODEL_PARAMETER_LIST:'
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
                     'MODEL_PARAMETER_LIST',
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