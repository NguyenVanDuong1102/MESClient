CREATE OR REPLACE PROCEDURE AP.MODEL_INFORMATION (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     CLOB,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Create by Bui Xuan Hieu 2023/11/07--------------------------
    Q_IN_DATA          JSON;
    Q_COUNT            NUMBER;
    Q_PRINTLABELDESC   SFCCONFIG.SFCCODELIKE.PRINTLABELDESC%TYPE;
    Q_ROWID            VARCHAR2 (20 BYTE);
    Q_CATEGORY         SFCCONFIG.SFCCODELIKE.CATEGORY%TYPE;
    Q_CODENAME         SFCCONFIG.SFCCODELIKE.CODENAME%TYPE;
    Q_CODEVALUE        SFCCONFIG.SFCCODELIKE.CODEVALUE%TYPE;
    Q_SKUNO            SFCCONFIG.SFCCODELIKE.SKUNO%TYPE;
    Q_VERSION          SFCCONFIG.SFCCODELIKE.VERSION%TYPE;
    Q_CUSPARTNO        SFCCONFIG.SFCCODELIKE.CUSTPARTNO%TYPE;
    Q_PARAM1           SFCCONFIG.SFCCODELIKE.PARAM1%TYPE;
    Q_SFCROUTE         SFCCONFIG.SFCCODELIKE.SFCROUTE%TYPE;
    Q_LABELVER         SFCCONFIG.SFCCODELIKE.LABELVER%TYPE;
    Q_CARTONUOM        SFCCONFIG.SFCCODELIKE.CARTONUOM%TYPE;
    Q_CARTONFILE       SFCCONFIG.SFCCODELIKE.CARTONFILE%TYPE;
    Q_PALLETUOM        SFCCONFIG.SFCCODELIKE.PALLETUOM%TYPE;
    Q_PLANT            SFCCONFIG.SFCCODELIKE.PLANT%TYPE;
    Q_TEMPLATE         VARCHAR2 (30);
    Q_LASTEDITBY       SFCCONFIG.SFCCODELIKE.LASTEDITBY%TYPE;
    Q_LASTEDIT         SFCCONFIG.SFCCODELIKE.LASTEDITDT%TYPE;
    Q_CREATEDATE       VARCHAR2 (50 BYTE);
    Q_IP_CLIENT        VARCHAR2 (25 BYTE);
    Q_EMP_NO           VARCHAR2 (20 BYTE);
    Q_ACTION_DESC      SFISM4.R_MES_LOG.ACTION_DESC%TYPE;
    Q_ACTION_TYPE      SFISM4.R_MES_LOG.ACTION_TYPE%TYPE;
    Q_LANGUAGE         VARCHAR2 (20 BYTE);
    Q_EXIT             EXCEPTION;
BEGIN
    RES := 'NG';
    Q_IN_DATA := JSON (IN_DATA);

    OPEN RES_TABLE FOR
        SELECT 'MODEL_INFORMATION NO TABLE RETURN' MESSAGE FROM DUAL;

    IF IN_EVENT = 'FIND_ALL'
    THEN
        OPEN RES_TABLE FOR
            SELECT *
              FROM (  SELECT ROWIDTOCHAR (ROWID)
                                 AS "RADIO",
                             ROW_NUMBER () OVER (ORDER BY A.LASTEDITDT DESC)
                                 AS NO,
                             ROWIDTOCHAR (ROWID)
                                 ACTION,
                             CATEGORY,
                             CODENAME,
                             SEQNO,
                             CODEVALUE,
                             SKUNO,
                             PLANT,
                             VERSION,
                             CUSTPARTNO,
                             SFCROUTE,
                             PRINTLABELDESC,
                             LABELVER,
                             CARTONUOM,
                             CARTONFILE,
                             PALLETUOM,
                             DESCRIPTION,
                             CREATEBY,
                             CREATEDATE,
                             LASTEDITBY,
                             LASTEDITDT,
                             BASETEMPLATE,
                             PARAM1,
                             PARAM2,
                             PARAM3
                        FROM SFCCODELIKE A
                    ORDER BY LASTEDITDT DESC);

        --WHERE ROWNUM <= 200;

        RES := 'OK FIND_ALL_MODEL_INFORMATION';
    ELSIF IN_EVENT = 'FIND_ONE'
    THEN
        Q_SKUNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SKUNO');

        OPEN RES_TABLE FOR
            SELECT ROWIDTOCHAR (ROWID)                                AS "RADIO",
                   ROW_NUMBER () OVER (ORDER BY A.LASTEDITDT DESC)    AS NO,
                   ROWIDTOCHAR (ROWID)                                ACTION,
                   CATEGORY,
                   CODENAME,
                   SEQNO,
                   CODEVALUE,
                   SKUNO,
                   PLANT,
                   VERSION,
                   CUSTPARTNO,
                   SFCROUTE,
                   PRINTLABELDESC,
                   LABELVER,
                   CARTONUOM,
                   CARTONFILE,
                   PALLETUOM,
                   DESCRIPTION,
                   CREATEBY,
                   CREATEDATE,
                   LASTEDITBY,
                   LASTEDITDT,
                   BASETEMPLATE,
                   PARAM1,
                   PARAM2,
                   PARAM3,
                   ROWIDTOCHAR (ROWID)                                ACTION
              FROM SFCCODELIKE A
             WHERE SKUNO = Q_SKUNO;

        RES := 'OK FIND_ONE_SKUNO';
    ELSIF IN_EVENT = 'ROWID'
    THEN
        --Q_ROWID := TRIM (SUBSTR (IN_DATA, 21, 20));
        Q_ROWID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROWID');

        OPEN RES_TABLE FOR
            SELECT CATEGORY,
                   CODENAME,
                   SEQNO,
                   CODEVALUE,
                   SKUNO,
                   CASE WHEN PLANT IS NULL THEN 'VNEB' ELSE PLANT END
                       PLANT,
                   VERSION,
                   CUSTPARTNO,
                   SFCROUTE,
                   PRINTLABELDESC,
                   LABELVER,
                   CARTONUOM,
                   CARTONFILE,
                   PALLETUOM,
                   DESCRIPTION,
                   CREATEBY,
                   CREATEDATE,
                   LASTEDITBY,
                   LASTEDITDT,
                   BASETEMPLATE,
                   PARAM1,
                   PARAM2,
                   PARAM3,
                   ROWIDTOCHAR (ROWID)
                       ACTION
              FROM SFCCODELIKE A
             WHERE ROWID = Q_ROWID;

        RES := 'OK FIND ROWID';
    ELSIF IN_EVENT = 'ADD'
    THEN
        Q_CATEGORY := JSON_EXT.GET_STRING (Q_IN_DATA, 'CATEGORY');
        Q_CODENAME := JSON_EXT.GET_STRING (Q_IN_DATA, 'CODENAME');
        Q_CODEVALUE := JSON_EXT.GET_STRING (Q_IN_DATA, 'CODEVALUE');
        Q_SKUNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SKUNO');
        Q_VERSION := JSON_EXT.GET_STRING (Q_IN_DATA, 'VERSION');
        Q_CUSPARTNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'CUSPARTNO');
        Q_PARAM1 := JSON_EXT.GET_STRING (Q_IN_DATA, 'PARAM1');
        Q_PLANT := JSON_EXT.GET_STRING (Q_IN_DATA, 'PLANT');
        Q_SFCROUTE := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROUTEID');
        Q_LABELVER := JSON_EXT.GET_STRING (Q_IN_DATA, 'LABELVER');
        Q_CARTONUOM := JSON_EXT.GET_STRING (Q_IN_DATA, 'CARTONUOM');
        Q_CARTONFILE := JSON_EXT.GET_STRING (Q_IN_DATA, 'CARTONFILE');
        Q_PALLETUOM := JSON_EXT.GET_STRING (Q_IN_DATA, 'PALLETUOM');
        Q_TEMPLATE := JSON_EXT.GET_STRING (Q_IN_DATA, 'TEMPLATE');
        Q_LASTEDITBY := JSON_EXT.GET_STRING (Q_IN_DATA, 'LASTEDITBY');
        Q_PRINTLABELDESC := JSON_EXT.GET_STRING (Q_IN_DATA, 'PRINTLABELDESC');
        Q_LANGUAGE := JSON_EXT.GET_STRING (Q_IN_DATA, 'LANGUAGE');

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM SFCCODELIKE
         WHERE SKUNO = Q_SKUNO AND PLANT = Q_PLANT AND VERSION = Q_VERSION;

        IF Q_COUNT = 0
        THEN
            Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');
            Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'LASTEDITBY');
            Q_ACTION_TYPE := 'MODEL_INFORMATION_ADD';
            Q_ACTION_DESC := 'ADD =>';

            SELECT    Q_ACTION_DESC
                   || Q_CATEGORY
                   || ';'
                   || Q_CODENAME
                   || ';'
                   || Q_CODEVALUE
                   || ';'
                   || Q_SKUNO
                   || ';'
                   || Q_PLANT
                   || ';'
                   || Q_VERSION
                   || ';'
                   || Q_CUSPARTNO
                   || ';'
                   || Q_PARAM1
                   || ';'
                   || Q_SFCROUTE
                   || ';'
                   || Q_LABELVER
                   || ';'
                   || Q_CARTONUOM
                   || ';'
                   || Q_CARTONFILE
                   || ';'
                   || Q_PALLETUOM
                   || ';'
                   || Q_CREATEDATE
                   || ';'
                   || Q_LASTEDITBY
                   || ';'
                   || Q_PRINTLABELDESC
              INTO Q_ACTION_DESC
              FROM DUAL;

            /* FORMATTED ON 11/11/2023 6:10:14 PM (QP5 V5.391) */
            INSERT INTO SFCCODELIKE (CATEGORY,
                                     CODENAME,
                                     SEQNO,
                                     CODEVALUE,
                                     SKUNO,
                                     VERSION,
                                     CUSTPARTNO,
                                     BMAKEIB,
                                     AUTOROUTE,
                                     SFCROUTE,
                                     REDIRECT,
                                     LENGTH,
                                     VENDORCODE,
                                     PRINTLABELDESC,
                                     LABELVER,
                                     CARTONUOM,
                                     CARTONFILE,
                                     PALLETUOM,
                                     PALLETFILE,
                                     DESCRIPTION,
                                     VALID,
                                     CANCEL,
                                     CREATEBY,
                                     CREATEDATE,
                                     LASTEDITBY,
                                     LASTEDITDT,
                                     SHIPCARTON,
                                     SAMPLETESTFLAG,
                                     BASETEMPLATE,
                                     SNLENGTH,
                                     PARAM1,
                                     PARAM2,
                                     PARAM3,
                                     PARAM4,
                                     PARAM5,
                                     PLANT)
                 VALUES (Q_CATEGORY,
                         Q_CODENAME,
                         '6',
                         Q_CODEVALUE,
                         Q_SKUNO,
                         Q_VERSION,
                         Q_CUSPARTNO,
                         '0',
                         '',
                         Q_SFCROUTE,
                         '',
                         '11',
                         '',
                         Q_PRINTLABELDESC,
                         Q_LABELVER,
                         Q_CARTONUOM,
                         Q_CARTONFILE,
                         Q_PALLETUOM,
                         '',
                         Q_CODENAME,
                         '1',
                         '0',
                         Q_EMP_NO,
                         SYSDATE,
                         Q_EMP_NO,
                         SYSDATE,
                         '0',
                         '',
                         Q_TEMPLATE,
                         '11',
                         Q_PARAM1,
                         '',
                         '',
                         '',
                         '',
                         Q_PLANT);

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

            RES := 'OK ADD';
        ELSE
            RES := AP.FNC_GET_MESSAGE_BY_EC (Q_LANGUAGE, 'BTSSFC00084');
        END IF;
    ELSIF IN_EVENT = 'DELETE'
    THEN
        Q_ROWID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROWID');
        Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');
        Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'LASTEDITBY');
        Q_ACTION_TYPE := 'MODEL_INFORMATION_DELETE';
        Q_ACTION_DESC := 'DELETE =>';

        SELECT    Q_ACTION_DESC
               || CATEGORY
               || ';'
               || CODENAME
               || ';'
               || CODEVALUE
               || ';'
               || SKUNO
               || ';'
               || PLANT
               || ';'
               || VERSION
               || ';'
               || CUSTPARTNO
               || ';'
               || PARAM1
               || ';'
               || SFCROUTE
               || ';'
               || LABELVER
               || ';'
               || CARTONUOM
               || ';'
               || CARTONFILE
               || ';'
               || PALLETUOM
               || ';'
               || CREATEDATE
               || ';'
               || LASTEDITBY
               || ';'
               || PRINTLABELDESC
          INTO Q_ACTION_DESC
          FROM SFCCODELIKE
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

        DELETE SFCCODELIKE
         WHERE ROWID = Q_ROWID;

        RES := 'OK DELETE';
    ELSIF IN_EVENT = 'MODIFY'
    THEN
        Q_ROWID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROWID');
        Q_CATEGORY := JSON_EXT.GET_STRING (Q_IN_DATA, 'CATEGORY');
        Q_CODENAME := JSON_EXT.GET_STRING (Q_IN_DATA, 'CODENAME');
        Q_CODEVALUE := JSON_EXT.GET_STRING (Q_IN_DATA, 'CODEVALUE');
        Q_SKUNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SKUNO');
        Q_PLANT := JSON_EXT.GET_STRING (Q_IN_DATA, 'PLANT');
        Q_VERSION := JSON_EXT.GET_STRING (Q_IN_DATA, 'VERSION');
        Q_CUSPARTNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'CUSPARTNO');
        Q_PARAM1 := JSON_EXT.GET_STRING (Q_IN_DATA, 'PARAM1');
        Q_SFCROUTE := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROUTEID');
        Q_LABELVER := JSON_EXT.GET_STRING (Q_IN_DATA, 'LABELVER');
        Q_CARTONUOM := JSON_EXT.GET_STRING (Q_IN_DATA, 'CARTONUOM');
        Q_CARTONFILE := JSON_EXT.GET_STRING (Q_IN_DATA, 'CARTONFILE');
        Q_PALLETUOM := JSON_EXT.GET_STRING (Q_IN_DATA, 'PALLETUOM');
        Q_TEMPLATE := JSON_EXT.GET_STRING (Q_IN_DATA, 'TEMPLATE');
        Q_LASTEDIT := JSON_EXT.GET_STRING (Q_IN_DATA, 'LASTEDIT');
        Q_LASTEDITBY := JSON_EXT.GET_STRING (Q_IN_DATA, 'LASTEDITBY');
        Q_PRINTLABELDESC := JSON_EXT.GET_STRING (Q_IN_DATA, 'PRINTLABELDESC');

        Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');
        Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'LASTEDITBY');
        Q_ACTION_TYPE := 'MODEL_INFORMATION_UPDATE';
        Q_ACTION_DESC := 'UPDATE =>';

        SELECT    Q_ACTION_DESC
               || CATEGORY
               || ';'
               || CODENAME
               || ';'
               || CODEVALUE
               || ';'
               || SKUNO
               || ';'
               || PLANT
               || ';'
               || VERSION
               || ';'
               || CUSTPARTNO
               || ';'
               || PARAM1
               || ';'
               || SFCROUTE
               || ';'
               || LABELVER
               || ';'
               || CARTONUOM
               || ';'
               || CARTONFILE
               || ';'
               || PALLETUOM
               || ';'
               || LASTEDITBY
               || ';'
               || PRINTLABELDESC
               || ' => '
          INTO Q_ACTION_DESC
          FROM SFCCODELIKE
         WHERE ROWID = Q_ROWID;

        UPDATE SFCCODELIKE
           SET CATEGORY = Q_CATEGORY,
               CODENAME = Q_CODENAME,
               CODEVALUE = Q_CODEVALUE,
               CUSTPARTNO = Q_CUSPARTNO,
               PARAM1 = Q_PARAM1,
               SFCROUTE = Q_SFCROUTE,
               PRINTLABELDESC = Q_PRINTLABELDESC,
               LABELVER = Q_LABELVER,
               CARTONUOM = Q_CARTONUOM,
               CARTONFILE = Q_CARTONFILE,
               PALLETUOM = Q_PALLETUOM,
               BASETEMPLATE = Q_TEMPLATE,
               DESCRIPTION = Q_CODENAME,
               LASTEDITDT = SYSDATE,
               LASTEDITBY = Q_LASTEDITBY
         WHERE ROWID = Q_ROWID;

        SELECT    Q_ACTION_DESC
               || CATEGORY
               || ';'
               || CODENAME
               || ';'
               || CODEVALUE
               || ';'
               || SKUNO
               || ';'
               || PLANT
               || ';'
               || VERSION
               || ';'
               || CUSTPARTNO
               || ';'
               || PARAM1
               || ';'
               || SFCROUTE
               || ';'
               || LABELVER
               || ';'
               || CARTONUOM
               || ';'
               || CARTONFILE
               || ';'
               || PALLETUOM
               || ';'
               || LASTEDITBY
               || ';'
               || PRINTLABELDESC
          INTO Q_ACTION_DESC
          FROM SFCCODELIKE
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
               'EXCEPTION AP.MODEL_INFORMATION:'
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
                     'MODEL_INFORMATION',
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