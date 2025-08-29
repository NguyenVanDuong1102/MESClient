CREATE OR REPLACE PROCEDURE AP.ROUTE_INFORMATION_TABLE (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     CLOB,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Create by Bui Xuan Hieu 2023/11/07--------------------------
    Q_IN_DATA          JSON;
    Q_COUNT            NUMBER;
    Q_ROWID            VARCHAR2 (30 BYTE);
    Q_ROUTEID          SFCCONFIG.SFCROUTEDEFB.ROUTEID%TYPE;
    Q_EVENTPOINT       SFCCONFIG.SFCROUTEDEFB.EVENTPOINT%TYPE;
    Q_EVENTSEQNO       SFCCONFIG.SFCROUTEDEFB.EVENTSEQNO%TYPE;
    Q_EVENTFEATURE     SFCCONFIG.SFCROUTEDEFB.EVENTFEATURE%TYPE;
    Q_EVENTDESC        SFCCONFIG.SFCROUTEDEFB.EVENTDESC%TYPE;
    Q_NEXTEVENTPOINT   SFCCONFIG.SFCROUTEDEFB.NEXTEVENTPOINT%TYPE;
    Q_NOTCHECKFINISH   SFCCONFIG.SFCROUTEDEFB.NOTCHECKFINISH%TYPE;
    Q_VIRTUALSTATION   SFCCONFIG.SFCROUTEDEFB.VIRTUALSTATION%TYPE;
    Q_BYPASSROUTE      SFCCONFIG.SFCROUTEDEFB.BYPASSROUTE%TYPE;
    Q_ADDINDATE        SFCCONFIG.SFCROUTEDEFB.ADDINDATE%TYPE;
    Q_ADDINBY          SFCCONFIG.SFCROUTEDEFB.ADDINBY%TYPE;
    Q_LASTEDITDT       VARCHAR2 (30 BYTE);
    Q_LASTEDITBY       VARCHAR2 (30 BYTE);
    Q_IP_CLIENT        VARCHAR2 (25 BYTE);
    Q_EMP_NO           VARCHAR2 (20 BYTE);
    Q_ACTION_DESC      SFISM4.R_MES_LOG.ACTION_DESC%TYPE;
    Q_ACTION_TYPE      SFISM4.R_MES_LOG.ACTION_TYPE%TYPE;
    Q_EXIT             EXCEPTION;
BEGIN
    RES := 'NG';
    Q_IN_DATA := JSON (IN_DATA);

    OPEN RES_TABLE FOR SELECT 'ROUTE_INFORMATION_TABLE NO TABLE RETURN' MESSAGE FROM DUAL;

    IF IN_EVENT = 'FIND_ALL'
    THEN
        OPEN RES_TABLE FOR
              SELECT *
                FROM (SELECT ROWIDTOCHAR (ROWID)
                                 AS "RADIO",
                             ROUTEID
                                 AS "______ROUTEID_OF_SKUNO_______",
                             EVENTPOINT,
                             EVENTSEQNO,
                             EVENTFEATURE,
                             EVENTDESC,
                             NEXTEVENTPOINT,
                             NOTCHECKFINISH,
                             VIRTUALSTATION,
                             BYPASSROUTE,
                             ADDINDATE
                                 AS "___ADD_IN_DATE___",
                             LASTEDITDT,
                             LASTEDITBY,
                             ROWIDTOCHAR (ROWID)
                                 ACTION
                        FROM SFCROUTEDEFB
                       ORDER BY LASTEDITDT DESC)
            WHERE ROWNUM <= 200;

        RES := 'OK FIND_ALL_ROUTE_CONFIG';
    ELSIF IN_EVENT = 'FIND_ONE'
    THEN
        Q_ROUTEID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROUTEID');

        OPEN RES_TABLE FOR
            SELECT ROWIDTOCHAR (ROWID)    AS "RADIO",
                   ROUTEID                AS "______ROUTEID_OF_SKUNO_______",
                   EVENTPOINT,
                   EVENTSEQNO,
                   EVENTFEATURE,
                   EVENTDESC,
                   NEXTEVENTPOINT,
                   NOTCHECKFINISH,
                   VIRTUALSTATION,
                   BYPASSROUTE,
                   ADDINDATE              AS "___ADD_IN_DATE___",
                   LASTEDITDT             "___LAST_EDIT_DT___",
                   LASTEDITBY,
                   ROWIDTOCHAR (ROWID)    ACTION
              FROM SFCROUTEDEFB
             WHERE ROUTEID = Q_ROUTEID;

        RES := 'OK FIND_ONE_ROUTE_CONFIG';
    ELSIF IN_EVENT = 'ROWID'
    THEN
        --Q_ROWID := TRIM (SUBSTR (IN_DATA, 21, 20));
        Q_ROWID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROWID');

        OPEN RES_TABLE FOR SELECT ROUTEID,
                                  EVENTPOINT,
                                  EVENTSEQNO,
                                  EVENTFEATURE,
                                  EVENTDESC,
                                  NEXTEVENTPOINT,
                                  NOTCHECKFINISH,
                                  VIRTUALSTATION,
                                  BYPASSROUTE,
                                  ROWIDTOCHAR (ROWID)     ACTION
                             FROM SFCROUTEDEFB A
                            WHERE ROWID = Q_ROWID;

        RES := 'OK FIND ROWID';
    ELSIF IN_EVENT = 'ADD'
    THEN
        Q_ROUTEID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROUTEID');
        Q_EVENTPOINT := JSON_EXT.GET_STRING (Q_IN_DATA, 'EVENTPOINT');
        Q_EVENTSEQNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EVENTSEQNO');
        Q_EVENTFEATURE := JSON_EXT.GET_STRING (Q_IN_DATA, 'EVENTFEATURE');
        Q_EVENTDESC := JSON_EXT.GET_STRING (Q_IN_DATA, 'VENTDESC');
        Q_NEXTEVENTPOINT := JSON_EXT.GET_STRING (Q_IN_DATA, 'NEXTEVENTPOINT');
        Q_NOTCHECKFINISH := JSON_EXT.GET_STRING (Q_IN_DATA, 'NOTCHECKFINISH');
        Q_VIRTUALSTATION := JSON_EXT.GET_STRING (Q_IN_DATA, 'VIRTUALSTATION');
        Q_BYPASSROUTE := JSON_EXT.GET_STRING (Q_IN_DATA, 'BYPASSROUTE');
        --Q_ADDINDATE := JSON_EXT.GET_STRING (Q_IN_DATA, 'LASTEDITDT');
        Q_ADDINBY := JSON_EXT.GET_STRING (Q_IN_DATA, 'LASTEDITBY');
        --Q_LASTEDITDT := JSON_EXT.GET_STRING (Q_IN_DATA, 'LASTEDITDT');
        Q_LASTEDITBY := JSON_EXT.GET_STRING (Q_IN_DATA, 'LASTEDITBY');

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM SFCROUTEDEFB
         WHERE ROUTEID = Q_ROUTEID AND EVENTPOINT = Q_EVENTPOINT;

        IF Q_COUNT = 0
        THEN
            --insert data config
            INSERT INTO SFCROUTEDEFB (ROUTEID,
                                      EVENTPOINT,
                                      EVENTSEQNO,
                                      EVENTFEATURE,
                                      EVENTDESC,
                                      ADDINDATE,
                                      BYPASSROUTE,
                                      COLLECTCOUNT,
                                      DISABLED,
                                      NEXTEVENTPOINT,
                                      SCRIPTUPLOAD,
                                      FAILCODEUPLOAD,
                                      REALFAILCODE,
                                      NOSTATUSCHECK,
                                      LASTEDITBY,
                                      LASTEDITDT,
                                      NOTCHECKFINISH,
                                      PASSONLY,
                                      AUTOPASSBYTESTCHECKDATA,
                                      VIRTUALSTATION)
                 VALUES (Q_ROUTEID,
                         Q_EVENTPOINT,
                         Q_EVENTSEQNO,
                         Q_EVENTFEATURE,
                         Q_EVENTDESC,
                         SYSDATE,
                         Q_BYPASSROUTE,
                         '1',
                         '0',
                         Q_NEXTEVENTPOINT,
                         '0',
                         '0',
                         '0',
                         '0',
                         Q_LASTEDITBY,
                         SYSDATE,
                         Q_NOTCHECKFINISH,
                         '0',
                         '0',
                         Q_VIRTUALSTATION);

            --insert log
            Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');
            Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'LASTEDITBY');
            Q_ACTION_TYPE := 'ROUTE_INFORMATION_TABLE_ADD';
            Q_ACTION_DESC := 'ADD =>';

            SELECT    Q_ACTION_DESC
                   || Q_ROUTEID
                   || ';'
                   || Q_EVENTPOINT
                   || ';'
                   || Q_EVENTSEQNO
                   || ';'
                   || Q_EVENTFEATURE
                   || ';'
                   || Q_EVENTDESC
                   || ';'
                   || Q_NEXTEVENTPOINT
                   || ';'
                   || Q_NOTCHECKFINISH
                   || ';'
                   || Q_VIRTUALSTATION
                   || ';'
                   || Q_BYPASSROUTE
                   || ';'
                   || Q_ADDINDATE
                   || ';'
                   || Q_LASTEDITDT
                   || ';'
                   || Q_LASTEDITBY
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

            RES := 'OK ADD';
        ELSE
            RES :=
                   'NG ADD: The data you want to add already exists('
                || Q_ROUTEID
                || '--'
                || Q_EVENTPOINT
                || ').';
        END IF;
    ELSIF IN_EVENT = 'DELETE'
    THEN
        Q_ROWID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROWID');
        --INSERT LOG
        Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'LASTEDITBY');
        Q_ACTION_TYPE := 'ROUTE_INFORMATION_TABLE_DELETE';
        Q_ACTION_DESC := 'DELETE =>';
        Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');

        SELECT    Q_ACTION_DESC
               || ROUTEID
               || ';'
               || EVENTPOINT
               || ';'
               || EVENTSEQNO
               || ';'
               || EVENTFEATURE
               || ';'
               || EVENTDESC
               || ';'
               || NEXTEVENTPOINT
               || ';'
               || NOTCHECKFINISH
               || ';'
               || VIRTUALSTATION
               || ';'
               || BYPASSROUTE
               || ';'
               || ADDINDATE
               || ';'
               || LASTEDITDT
               || ';'
               || LASTEDITBY
          INTO Q_ACTION_DESC
          FROM SFCROUTEDEFB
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
        DELETE SFCROUTEDEFB
         WHERE ROWID = Q_ROWID;

        RES := 'OK DELETE';
    ELSIF IN_EVENT = 'MODIFY'
    THEN
        Q_ROWID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROWID');
        Q_ROUTEID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROUTEID');
        Q_EVENTPOINT := JSON_EXT.GET_STRING (Q_IN_DATA, 'EVENTPOINT');
        Q_EVENTSEQNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EVENTSEQNO');
        Q_EVENTFEATURE := JSON_EXT.GET_STRING (Q_IN_DATA, 'EVENTFEATURE');
        Q_EVENTDESC := JSON_EXT.GET_STRING (Q_IN_DATA, 'EVENTDESC');
        Q_NEXTEVENTPOINT := JSON_EXT.GET_STRING (Q_IN_DATA, 'NEXTEVENTPOINT');
        Q_NOTCHECKFINISH := JSON_EXT.GET_STRING (Q_IN_DATA, 'NOTCHECKFINISH');
        Q_VIRTUALSTATION := JSON_EXT.GET_STRING (Q_IN_DATA, 'VIRTUALSTATION');
        Q_BYPASSROUTE := JSON_EXT.GET_STRING (Q_IN_DATA, 'BYPASSROUTE');
        Q_LASTEDITDT := JSON_EXT.GET_STRING (Q_IN_DATA, 'LASTEDITDT');
        Q_LASTEDITBY := JSON_EXT.GET_STRING (Q_IN_DATA, 'LASTEDITBY');

        Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');
        Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'LASTEDITBY');
        Q_ACTION_TYPE := 'ROUTE_CONFIG_UPDATE';
        Q_ACTION_DESC := 'UPDATE =>';

        SELECT    Q_ACTION_DESC
               || ROUTEID
               || ';'
               || EVENTPOINT
               || ';'
               || EVENTSEQNO
               || ';'
               || EVENTFEATURE
               || ';'
               || EVENTDESC
               || ';'
               || NEXTEVENTPOINT
               || ';'
               || NOTCHECKFINISH
               || ';'
               || VIRTUALSTATION
               || ';'
               || BYPASSROUTE
               || ';'
               || ADDINDATE
               || ';'
               || LASTEDITDT
               || ';'
               || LASTEDITBY
               || ' ==> '
          INTO Q_ACTION_DESC
          FROM SFCROUTEDEFB
         WHERE ROWID = Q_ROWID;
         
        RES := 'UPDATE FAIL!';
        UPDATE SFCCONFIG.SFCROUTEDEFB
           SET ROUTEID = Q_ROUTEID,
               EVENTPOINT = Q_EVENTPOINT,
               EVENTSEQNO = Q_EVENTSEQNO,
               EVENTFEATURE = Q_EVENTFEATURE,
               EVENTDESC = Q_EVENTDESC,
               NEXTEVENTPOINT = Q_NEXTEVENTPOINT,
               NOTCHECKFINISH = Q_NOTCHECKFINISH,
               VIRTUALSTATION = Q_VIRTUALSTATION,
               BYPASSROUTE = Q_BYPASSROUTE,
               LASTEDITDT = TO_DATE (Q_LASTEDITDT, 'MM/DD/YYYY HH:MI:SS AM'),
               LASTEDITBY = Q_LASTEDITBY
         WHERE ROWID = Q_ROWID;

        ----
        SELECT    Q_ACTION_DESC
               || ROUTEID
               || ';'
               || EVENTPOINT
               || ';'
               || EVENTSEQNO
               || ';'
               || EVENTFEATURE
               || ';'
               || EVENTDESC
               || ';'
               || NEXTEVENTPOINT
               || ';'
               || NOTCHECKFINISH
               || ';'
               || VIRTUALSTATION
               || ';'
               || BYPASSROUTE
               || ';'
               || ADDINDATE
               || ';'
               || SYSDATE
               || ';'
               || LASTEDITBY
          INTO Q_ACTION_DESC
          FROM SFCROUTEDEFB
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
               'EXCEPTION AP.ROUTE_INFORMATION_TABLE:'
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
                     'ROUTE_INFORMATION_TABLE',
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