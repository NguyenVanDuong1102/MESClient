CREATE OR REPLACE PROCEDURE AP.MODEL_LABEL_TEMPLATE (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     CLOB,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Create by Bui Xuan Hieu 2023/11/07--------------------------
    Q_IN_DATA           JSON;
    Q_COUNT             NUMBER;
    Q_ROWID             VARCHAR2 (20 BYTE);
    Q_SKUNO             VARCHAR2 (20 BYTE);
    Q_APPLYTOSECTION    VARCHAR2 (30 BYTE);
    Q_APPLYTOFUNCTION   VARCHAR2 (30 BYTE);
    Q_ACTIONNAME        VARCHAR2 (30 BYTE);
    Q_APPLYTOCATEGORY   VARCHAR2 (20 BYTE);
    Q_ACTIONCATEGORY    VARCHAR2 (20 BYTE);
    Q_SKUMODEL          VARCHAR2 (20 BYTE);
    Q_ACTIONDESC        VARCHAR2 (20 BYTE);
    Q_TEMPLATEFILE      SFCCONFIG.SFCFUNCTIONACTIONBYSKU.TEMPLATEFILE%TYPE;
    Q_FUNCTION_CODE     VARCHAR2 (20 BYTE);
    Q_LASTEDITBY        VARCHAR2 (30 BYTE);
    Q_LASTEDITDT        VARCHAR2 (30 BYTE);
    Q_IP_CLIENT         VARCHAR2 (25 BYTE);
    Q_EMP_NO            VARCHAR2 (20 BYTE);
    Q_LANGUAGE          VARCHAR2 (20 BYTE);
    Q_ACTION_DESC       SFISM4.R_MES_LOG.ACTION_DESC%TYPE;
    Q_ACTION_TYPE       SFISM4.R_MES_LOG.ACTION_TYPE%TYPE;
    Q_EXIT              EXCEPTION;
BEGIN
    RES := 'NG';
    Q_IN_DATA := JSON (IN_DATA);

    OPEN RES_TABLE FOR SELECT 'MODEL_LABEL_TEMPLATE NO TABLE RETURN' MESSAGE FROM DUAL;

    IF IN_EVENT = 'FIND_ALL'
    THEN
        OPEN RES_TABLE FOR
            SELECT *
              FROM (  SELECT ROWIDTOCHAR (ROWID)
                                 AS "RADIO",
                             ROW_NUMBER () OVER (ORDER BY LASTEDITDT DESC)
                                 AS NO,
                             APPLYTOSECTION,
                             APPLYTOFUNCTION,
                             SKUNO,
                             ACTIONNAME,
                             APPLYTOCATEGORY,
                             ACTIONCATEGORY,
                             SKUMODEL,
                             ACTIONDESC,
                             TEMPLATEFILE,
                             FUNCTION_CODE,
                             LASTEDITBY,
                             LASTEDITDT,
                             ROWIDTOCHAR (ROWID)
                                 ACTION
                        FROM SFCFUNCTIONACTIONBYSKU
                    ORDER BY LASTEDITDT DESC)
             WHERE ROWNUM <= 200;

        RES := 'OK FIND_ALL_MODEL_LABEL_TEMPLATE';
    ELSIF IN_EVENT = 'FIND_ONE'
    THEN
        Q_SKUNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SKUNO');

        OPEN RES_TABLE FOR
            SELECT ROWIDTOCHAR (ROWID)                               AS "RADIO",
                   ROW_NUMBER () OVER (ORDER BY LASTEDITDT DESC)     AS NO,
                   APPLYTOSECTION,
                   APPLYTOFUNCTION,
                   SKUNO,
                   ACTIONNAME,
                   APPLYTOCATEGORY,
                   ACTIONCATEGORY,
                   SKUMODEL,
                   ACTIONDESC,
                   TEMPLATEFILE,
                   FUNCTION_CODE,
                   LASTEDITBY,
                   LASTEDITDT,
                   ROWIDTOCHAR (ROWID)                               ACTION
              FROM SFCFUNCTIONACTIONBYSKU
             WHERE SKUNO = Q_SKUNO;

        RES := 'OK FIND_ONE';
    ELSIF IN_EVENT = 'ADD'
    THEN
        Q_APPLYTOSECTION := JSON_EXT.GET_STRING (Q_IN_DATA, 'APPLYTOSECTION');
        Q_APPLYTOFUNCTION :=
            JSON_EXT.GET_STRING (Q_IN_DATA, 'APPLYTOFUNCTION');
        Q_SKUNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SKUNO');
        Q_ACTIONNAME := JSON_EXT.GET_STRING (Q_IN_DATA, 'ACTIONNAME');
        Q_APPLYTOCATEGORY :=
            JSON_EXT.GET_STRING (Q_IN_DATA, 'APPLYTOCATEGORY');
        Q_ACTIONCATEGORY := JSON_EXT.GET_STRING (Q_IN_DATA, 'ACTIONCATEGORY');
        Q_SKUMODEL := JSON_EXT.GET_STRING (Q_IN_DATA, 'SKUMODEL');
        Q_ACTIONDESC := JSON_EXT.GET_STRING (Q_IN_DATA, 'ACTIONDESC');
        Q_TEMPLATEFILE := JSON_EXT.GET_STRING (Q_IN_DATA, 'TEMPLATEFILE');
        Q_FUNCTION_CODE := JSON_EXT.GET_STRING (Q_IN_DATA, 'FUNCTION_CODE');
        Q_LASTEDITBY := JSON_EXT.GET_STRING (Q_IN_DATA, 'LASTEDITBY');
        Q_LASTEDITDT := JSON_EXT.GET_STRING (Q_IN_DATA, 'LASTEDITDT');
        Q_LANGUAGE   := JSON_EXT.GET_STRING (Q_IN_DATA, 'LANGUAGE');

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM SFCFUNCTIONACTIONBYSKU
         WHERE SKUNO = Q_SKUNO AND APPLYTOFUNCTION = Q_APPLYTOFUNCTION;

        IF Q_COUNT = 0
        THEN
            INSERT INTO SFCFUNCTIONACTIONBYSKU (APPLYTOSECTION,
                                                APPLYTOFUNCTION,
                                                SKUNO,
                                                ACTIONNAME,
                                                APPLYTOCATEGORY,
                                                ACTIONCATEGORY,
                                                SKUMODEL,
                                                ACTIONDESC,
                                                TEMPLATEFILE,
                                                FUNCTION_CODE,
                                                LASTEDITDT,
                                                LASTEDITBY)
                 VALUES (Q_APPLYTOSECTION,
                         Q_APPLYTOFUNCTION,
                         Q_SKUNO,
                         Q_ACTIONNAME,
                         Q_APPLYTOCATEGORY,
                         Q_ACTIONCATEGORY,
                         Q_SKUMODEL,
                         Q_ACTIONDESC,
                         REPLACE (Q_TEMPLATEFILE, '%', '\'),
                         Q_FUNCTION_CODE,
                         SYSDATE,
                         Q_LASTEDITBY);

            RES := 'OK ADD MODEL LABEL';
        ELSE
            RES := AP.FNC_GET_MESSAGE_BY_EC(Q_LANGUAGE, 'BTSSFC00084');
        END IF;
    ELSIF IN_EVENT = 'DELETE'
    THEN
        Q_ROWID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROWID');
        Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');
        Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'LASTEDITBY');
        Q_ACTION_TYPE := 'MODEL_LABEL_TEMPLATE_DELETE';
        Q_ACTION_DESC := 'DELETE =>';

        SELECT    Q_ACTION_DESC
               || ';'
               || APPLYTOSECTION
               || ';'
               || APPLYTOFUNCTION
               || ';'
               || SKUNO
               || ';'
               || ACTIONNAME
               || ';'
               || APPLYTOCATEGORY
               || ';'
               || ACTIONCATEGORY
               || ';'
               || SKUMODEL
               || ';'
               || ACTIONDESC
               || ';'
               || TEMPLATEFILE
               || ';'
               || FUNCTION_CODE
               || ';'
          INTO Q_ACTION_DESC
          FROM SFCFUNCTIONACTIONBYSKU
         WHERE ROWID = Q_ROWID;

        --delete data
        DELETE SFCFUNCTIONACTIONBYSKU
         WHERE ROWID = Q_ROWID;

        --insert log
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
        OPEN RES_TABLE FOR
            SELECT *
              FROM (  SELECT ROWIDTOCHAR (ROWID)
                                 AS "RADIO",
                             ROW_NUMBER () OVER (ORDER BY LASTEDITDT DESC)
                                 AS NO,
                             APPLYTOSECTION,
                             APPLYTOFUNCTION,
                             SKUNO,
                             ACTIONNAME,
                             APPLYTOCATEGORY,
                             ACTIONCATEGORY,
                             SKUMODEL,
                             ACTIONDESC,
                             TEMPLATEFILE,
                             FUNCTION_CODE,
                             LASTEDITBY,
                             LASTEDITDT,
                             ROWIDTOCHAR (ROWID)
                                 ACTION
                        FROM SFCFUNCTIONACTIONBYSKU
                    ORDER BY LASTEDITDT DESC)
             WHERE ROWNUM <= 200;
        RES := 'OK DELETE';
    ELSIF IN_EVENT = 'ROWID'
    THEN
        Q_ROWID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROWID');

        OPEN RES_TABLE FOR SELECT APPLYTOFUNCTION,
                                  SKUNO,
                                  ACTIONNAME,
                                  ACTIONCATEGORY,
                                  SKUMODEL,
                                  ACTIONDESC,
                                  TEMPLATEFILE,
                                  FUNCTION_CODE,
                                  ROWIDTOCHAR (ROWID)     ACTION
                             FROM SFCFUNCTIONACTIONBYSKU
                            WHERE ROWID = Q_ROWID;

        RES := 'OK SEARCH ROWID';
    ELSIF IN_EVENT = 'MODIFY'
    THEN
        Q_ROWID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROWID');
        Q_APPLYTOSECTION := JSON_EXT.GET_STRING (Q_IN_DATA, 'APPLYTOSECTION');
        Q_APPLYTOFUNCTION :=
            JSON_EXT.GET_STRING (Q_IN_DATA, 'APPLYTOFUNCTION');
        Q_SKUNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SKUNO');
        Q_ACTIONNAME := JSON_EXT.GET_STRING (Q_IN_DATA, 'ACTIONNAME');
        Q_APPLYTOCATEGORY :=
            JSON_EXT.GET_STRING (Q_IN_DATA, 'APPLYTOCATEGORY');
        Q_ACTIONCATEGORY := JSON_EXT.GET_STRING (Q_IN_DATA, 'ACTIONCATEGORY');
        Q_SKUMODEL := JSON_EXT.GET_STRING (Q_IN_DATA, 'SKUMODEL');
        Q_ACTIONDESC := JSON_EXT.GET_STRING (Q_IN_DATA, 'ACTIONDESC');
        Q_TEMPLATEFILE := JSON_EXT.GET_STRING (Q_IN_DATA, 'TEMPLATEFILE');
        Q_FUNCTION_CODE := JSON_EXT.GET_STRING (Q_IN_DATA, 'FUNCTION_CODE');
        Q_LASTEDITBY := JSON_EXT.GET_STRING (Q_IN_DATA, 'LASTEDITBY');
        Q_LASTEDITDT := JSON_EXT.GET_STRING (Q_IN_DATA, 'LASTEDITDT');
        --variable for insert log
        Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');
        Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'LASTEDITBY');
        Q_ACTION_TYPE := 'MODEL_LABEL_TEMPLATE_UPDATE';
        Q_ACTION_DESC := 'UPDATE =>';

        SELECT    Q_ACTION_DESC
               || ';'
               || APPLYTOSECTION
               || ';'
               || APPLYTOFUNCTION
               || ';'
               || SKUNO
               || ';'
               || ACTIONNAME
               || ';'
               || APPLYTOCATEGORY
               || ';'
               || ACTIONCATEGORY
               || ';'
               || SKUMODEL
               || ';'
               || ACTIONDESC
               || ';'
               || TEMPLATEFILE
               || ';'
               || FUNCTION_CODE
               || '; ==>'
          INTO Q_ACTION_DESC
          FROM SFCFUNCTIONACTIONBYSKU
         WHERE ROWID = Q_ROWID;

        UPDATE SFCFUNCTIONACTIONBYSKU
           SET APPLYTOSECTION = Q_APPLYTOSECTION,
               APPLYTOFUNCTION = Q_APPLYTOFUNCTION,
               SKUNO = Q_SKUNO,
               ACTIONNAME = Q_ACTIONNAME,
               APPLYTOCATEGORY = Q_APPLYTOCATEGORY,
               ACTIONCATEGORY = Q_ACTIONCATEGORY,
               SKUMODEL = Q_SKUMODEL,
               ACTIONDESC = Q_ACTIONDESC,
               TEMPLATEFILE = REPLACE (Q_TEMPLATEFILE, '%', '\'),
               FUNCTION_CODE = Q_FUNCTION_CODE,
               LASTEDITBY = Q_LASTEDITBY,
               LASTEDITDT = SYSDATE
         WHERE ROWID = Q_ROWID;

        --insert log
        SELECT    Q_ACTION_DESC
               || ';'
               || APPLYTOSECTION
               || ';'
               || APPLYTOFUNCTION
               || ';'
               || SKUNO
               || ';'
               || ACTIONNAME
               || ';'
               || APPLYTOCATEGORY
               || ';'
               || ACTIONCATEGORY
               || ';'
               || SKUMODEL
               || ';'
               || ACTIONDESC
               || ';'
               || TEMPLATEFILE
               || ';'
               || FUNCTION_CODE
               || ';'
          INTO Q_ACTION_DESC
          FROM SFCFUNCTIONACTIONBYSKU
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

        RES := 'OK MODIFY MODEL LABEL';
    END IF;


    COMMIT;
EXCEPTION
    WHEN Q_EXIT
    THEN
        ROLLBACK;
    WHEN OTHERS
    THEN
        RES :=
               'EXCEPTION AP.MODEL_LABEL_TEMPLATE:'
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
                     'MODEL_LABEL_TEMPLATE',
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