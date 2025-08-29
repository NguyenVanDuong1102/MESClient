CREATE OR REPLACE PROCEDURE AP.WO_BINDING (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     CLOB,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Create by Nguyen Van Duong 2024/01/11--------------------------
    Q_IN_DATA            JSON;
      Q_COUNT INT;
    Q_ROWID              VARCHAR2 (20 BYTE);
    Q_WORKORDERNO        VARCHAR2 (20 BYTE);
    Q_PARENTPARTNO       VARCHAR2 (20 BYTE);
    Q_PARTNO             VARCHAR2 (20 BYTE);
    Q_SEQNO              VARCHAR2 (20 BYTE);
    Q_CATEGORYNAME       VARCHAR2 (20 BYTE);
    Q_PRODCATEGORYNAME   VARCHAR2 (20 BYTE);
    Q_LASTEDITDT         VARCHAR2 (50 BYTE);
    Q_LASTEDITBY         VARCHAR2 (20 BYTE);
    Q_LANGUAGE           VARCHAR2 (20 BYTE);
    Q_IP_CLIENT     VARCHAR2 (25 BYTE);
    Q_ACTION_DESC   SFISM4.R_MES_LOG.ACTION_DESC%TYPE;
    Q_ACTION_TYPE   SFISM4.R_MES_LOG.ACTION_TYPE%TYPE;  

    Q_EXIT               EXCEPTION;
BEGIN
    RES := 'NG';
    Q_IN_DATA := JSON (IN_DATA);

    OPEN RES_TABLE FOR SELECT 'WO_BINDING NO TABLE RETURN' MESSAGE FROM DUAL;

    IF IN_EVENT = 'FIND_ALL'
    THEN
        OPEN RES_TABLE FOR  SELECT *
                             FROM (  SELECT  ROWIDTOCHAR (ROWID)
                             AS "RADIO",   ROW_NUMBER () OVER (ORDER BY LASTEDITDT DESC)
                             AS NO, WORKORDERNO,
                                            PARENTPARTNO,
                                            PARTNO,
                                            SEQNO,
                                            CATEGORYNAME,
                                            PRODCATEGORYNAME,
                                            LASTEDITBY,
                                            LASTEDITDT,
                                            ROWIDTOCHAR (ROWID)     ACTION
                                       FROM SFCRUNTIME.MFKEYPARTLIST
                                   ORDER BY LASTEDITDT DESC)
                            WHERE ROWNUM <= 200;

        RES := 'OK FIND ALL';
    ELSIF IN_EVENT = 'SEARCH_BINDING'
    THEN
        Q_WORKORDERNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'WORKORDERNO');
        Q_PARTNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'PARTNO');

        OPEN RES_TABLE FOR
            SELECT  ROWIDTOCHAR (ROWID)
                             AS "RADIO",  ROW_NUMBER () OVER (ORDER BY LASTEDITDT DESC)
                             AS NO,  WORKORDERNO,
                   PARENTPARTNO,
                   PARTNO,
                   SEQNO,
                   CATEGORYNAME,
                   PRODCATEGORYNAME,
                   LASTEDITBY,
                   LASTEDITDT,
                   ROWIDTOCHAR (ROWID)     ACTION
              FROM SFCRUNTIME.MFKEYPARTLIST
             WHERE     WORKORDERNO LIKE '%' || Q_WORKORDERNO || '%'
                   AND PARTNO LIKE '%' || Q_PARTNO || '%'
                   AND ROWNUM <= 2000;

        RES := 'OK SEARCH_STATION_BINDING';
    ELSIF IN_EVENT = 'ROWID'
    THEN
        Q_ROWID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROWID');

        OPEN RES_TABLE FOR SELECT WORKORDERNO,
                                  PARENTPARTNO,
                                  PARTNO,
                                  SEQNO,
                                  CATEGORYNAME,
                                  PRODCATEGORYNAME,
                                  LASTEDITBY,
                                  LASTEDITDT,
                                  ROWIDTOCHAR (ROWID)     ACTION
                             FROM SFCRUNTIME.MFKEYPARTLIST
                            WHERE ROWID = Q_ROWID;

        RES := 'OK SEARCH ROWID';
    ELSIF IN_EVENT = 'DELETE'
    THEN
        Q_LASTEDITBY            :=JSON_EXT.GET_STRING(Q_IN_DATA,'LASTEDITBY');
        Q_IP_CLIENT := JSON_EXT.GET_STRING(Q_IN_DATA,'IP_CLIENT'); 
        Q_ACTION_TYPE := 'SFCCONFIG_WO_BINDING';
        Q_ACTION_DESC :='DELETE =>';  
        Q_ROWID:= JSON_EXT.GET_STRING(Q_IN_DATA,'ROWID');
          SELECT Q_ACTION_DESC||WORKORDERNO||';'||PARENTPARTNO||';'||PARTNO||';'||LASTEDITBY ||';'|| SEQNO ||';'|| CATEGORYNAME ||';'|| PRODCATEGORYNAME into Q_ACTION_DESC  FROM MFKEYPARTLIST  where rowid = Q_ROWID;    
     

        DELETE FROM MFKEYPARTLIST
              WHERE ROWID = Q_ROWID;

        RES := 'OK DELETE';
         INSERT INTO SFISM4.R_MES_LOG (EMP_NO,
                                      PRG_NAME,
                                      IP_CLIENT,
                                      ACTION_TYPE,
                                      ACTION_DESC,
                                      TIME)
             VALUES (Q_LASTEDITBY,
                     'CLOUD_MES_WEB',
                     Q_IP_CLIENT,
                     Q_ACTION_TYPE,
                     Q_ACTION_DESC,
                     SYSDATE);
    ELSIF IN_EVENT = 'ADD'
    THEN
        Q_WORKORDERNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'WORKORDERNO');
        Q_PARENTPARTNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'PARENTPARTNO');
        Q_PARTNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'PARTNO');
        Q_LASTEDITBY := JSON_EXT.GET_STRING (Q_IN_DATA, 'LASTEDITBY');
        Q_LASTEDITDT := JSON_EXT.GET_STRING (Q_IN_DATA, 'LASTEDITDT');
        Q_SEQNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SEQNO');
        Q_CATEGORYNAME := JSON_EXT.GET_STRING (Q_IN_DATA, 'CATEGORYNAME');
        Q_PRODCATEGORYNAME := JSON_EXT.GET_STRING (Q_IN_DATA, 'PRODCATEGORYNAME');
        Q_IP_CLIENT := JSON_EXT.GET_STRING(Q_IN_DATA,'IP_CLIENT'); 
        Q_LANGUAGE := JSON_EXT.GET_STRING(Q_IN_DATA,'LANGUAGE');
        Q_ACTION_TYPE := 'SFCCONFIG_WO_BINDING';
        Q_ACTION_DESC :='ADD =>';     
        SELECT COUNT(*) INTO Q_COUNT FROM SFCRUNTIME.MFKEYPARTLIST WHERE WORKORDERNO=Q_WORKORDERNO AND PARTNO=Q_PARTNO AND CATEGORYNAME = Q_CATEGORYNAME;
        IF Q_COUNT>0
        THEN
        RES:= AP.FNC_GET_MESSAGE_BY_EC(Q_LANGUAGE, 'BTSSFC00084');
        ELSE
        --WORKORDERNO, PARENTPARTNO, PARTNO, SEQNO, CATEGORYNAME, PRODCATEGORYNAME, LASTEDITBY, LASTEDITDT
            SELECT Q_ACTION_DESC||Q_WORKORDERNO||';'||Q_PARENTPARTNO||';'||Q_PARTNO||';'||Q_LASTEDITBY ||';'|| Q_SEQNO ||';'|| Q_CATEGORYNAME ||';'|| Q_PRODCATEGORYNAME into Q_ACTION_DESC  FROM DUAL;    
         
            /* FORMATTED ON 11/24/2023 10:38:41 AM (QP5 V5.391) */
            INSERT INTO SFCRUNTIME.MFKEYPARTLIST (WORKORDERNO,
                                                  PARENTPARTNO,
                                                  PARTNO,
                                                  SEQNO,
                                                  REPLACENO,
                                                  REQUESTQTY,
                                                  ISSUEDQTY,
                                                  INSTALLEDQTY,
                                                  RTNREQUESTQTY,
                                                  RETURNQTY,
                                                  SCRAPQTY,
                                                  QTYBASE,
                                                  ISMATERIAL,
                                                  UNINSTALLED,
                                                  KEYPART,
                                                  PACKMATERIAL,
                                                  UNITCOST,
                                                  CATEGORYNAME,
                                                  PRODCATEGORYNAME,
                                                  ORIGINALQTY,
                                                  NOREPLACEPART,
                                                  LASTEDITBY,
                                                  LASTEDITDT,
                                                  UNINSTALLQTY,
                                                  PRODTYPE)
                 VALUES (Q_WORKORDERNO,
                         Q_PARENTPARTNO,
                         Q_PARTNO,
                         Q_SEQNO,
                         '0',
                         '0',
                         '0',
                         '0',
                         '0',
                         '0',
                         '0',
                         '0',
                         '0',
                         '0',
                         '1',
                         '0',
                         '0',
                         Q_CATEGORYNAME,
                         Q_PRODCATEGORYNAME,
                         '0',
                         '0',
                         Q_LASTEDITBY,
                         SYSDATE,
                         '0',
                         'ZT');

            RES := 'OK ADD ';
             INSERT INTO SFISM4.R_MES_LOG (EMP_NO,
                                          PRG_NAME,
                                          IP_CLIENT,
                                          ACTION_TYPE,
                                          ACTION_DESC,
                                          TIME)
                 VALUES (Q_LASTEDITBY,
                         'CLOUD_MES_WEB',
                         Q_IP_CLIENT,
                         Q_ACTION_TYPE,
                         Q_ACTION_DESC,
                         SYSDATE);
         end if;
    ELSIF IN_EVENT = 'MODIFY'
    THEN
        Q_ROWID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROWID');
        Q_WORKORDERNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'WORKORDERNO');
        Q_PARENTPARTNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'PARENTPARTNO');
        Q_PARTNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'PARTNO');
        Q_LASTEDITBY := JSON_EXT.GET_STRING (Q_IN_DATA, 'LASTEDITBY');
        Q_LASTEDITDT := JSON_EXT.GET_STRING (Q_IN_DATA, 'LASTEDITDT');
        Q_SEQNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SEQNO');
        Q_CATEGORYNAME := JSON_EXT.GET_STRING (Q_IN_DATA, 'CATEGORYNAME');
        Q_PRODCATEGORYNAME :=JSON_EXT.GET_STRING (Q_IN_DATA, 'PRODCATEGORYNAME');
        Q_IP_CLIENT := JSON_EXT.GET_STRING(Q_IN_DATA,'IP_CLIENT'); 
        Q_LANGUAGE := JSON_EXT.GET_STRING(Q_IN_DATA,'LANGUAGE'); 
        Q_ACTION_TYPE := 'SFCCONFIG_WO_BINDING';
        Q_ACTION_DESC :='MODIFY =>'; 
         SELECT COUNT(*) INTO Q_COUNT FROM SFCRUNTIME.MFKEYPARTLIST WHERE WORKORDERNO=Q_WORKORDERNO AND PARTNO=Q_PARTNO and ROWID<>Q_ROWID  ;
        IF Q_COUNT>0
        THEN
        RES:= AP.FNC_GET_MESSAGE_BY_EC(Q_LANGUAGE, 'BTSSFC00084');
        ELSE
            SELECT Q_ACTION_DESC||Q_WORKORDERNO||';'||Q_PARENTPARTNO||';'||Q_PARTNO||';'||Q_LASTEDITBY ||';'|| Q_SEQNO ||';'|| Q_CATEGORYNAME ||';'|| Q_PRODCATEGORYNAME ||'==>' into Q_ACTION_DESC  FROM MFKEYPARTLIST  where rowid = Q_ROWID;    
         
            UPDATE SFCRUNTIME.MFKEYPARTLIST
               SET WORKORDERNO = Q_WORKORDERNO,
                   PARENTPARTNO = Q_PARENTPARTNO,
                   PARTNO = Q_PARTNO,
                   SEQNO = Q_SEQNO,
                   CATEGORYNAME = Q_CATEGORYNAME,
                   PRODCATEGORYNAME = Q_PRODCATEGORYNAME,
                   LASTEDITDT = SYSDATE,
                   LASTEDITBY = Q_LASTEDITBY
             WHERE ROWID = Q_ROWID;
    SELECT Q_ACTION_DESC||Q_WORKORDERNO||';'||Q_PARENTPARTNO||';'||Q_PARTNO||';'||Q_LASTEDITBY ||';'|| Q_SEQNO ||';'|| Q_CATEGORYNAME ||';'|| Q_PRODCATEGORYNAME into Q_ACTION_DESC  FROM MFKEYPARTLIST  where rowid = Q_ROWID;    
         
            RES := 'OK MODIFY ';
             INSERT INTO SFISM4.R_MES_LOG (EMP_NO,
                                          PRG_NAME,
                                          IP_CLIENT,
                                          ACTION_TYPE,
                                          ACTION_DESC,
                                          TIME)
                 VALUES (Q_LASTEDITBY,
                         'CLOUD_MES_WEB',
                         Q_IP_CLIENT,
                         Q_ACTION_TYPE,
                         Q_ACTION_DESC,
                         SYSDATE);
         END IF;
    END IF;


    COMMIT;
EXCEPTION
    WHEN Q_EXIT
    THEN
        ROLLBACK;
    WHEN OTHERS
    THEN
        RES :=
               'EXCEPTION AP.WO_BINDING:'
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
                 'WO_BINDING',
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

