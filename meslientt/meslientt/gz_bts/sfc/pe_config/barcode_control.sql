CREATE OR REPLACE PROCEDURE AP.BARCODE_CONTROL (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     CLOB,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Create by Nguyen Van Duong 2024/01/11--------------------------
    Q_IN_DATA        JSON;
    Q_ROWID         VARCHAR2 (20 BYTE);
    Q_SKUNO         VARCHAR2 (20 BYTE); 
    Q_CATEGORY      VARCHAR2 (20 BYTE);
    Q_KPS_SKUNO VARCHAR2 (20 BYTE);
    Q_ISCHECK   VARCHAR2 (20 BYTE);
    Q_SNRULE  VARCHAR2 (20 BYTE);
    Q_SKUVERSION        VARCHAR2 (20 BYTE);
    Q_LASTEDITDT        VARCHAR2 (50 BYTE);
    Q_LASTEDITBY    VARCHAR2 (20 BYTE);
    Q_COUNT INT;
    Q_IP_CLIENT     VARCHAR2 (25 BYTE);
    Q_ACTION_DESC   SFISM4.R_MES_LOG.ACTION_DESC%TYPE;
    Q_ACTION_TYPE   SFISM4.R_MES_LOG.ACTION_TYPE%TYPE;  
    Q_EXIT         EXCEPTION;
    
BEGIN
    RES := 'NG';
    Q_IN_DATA := JSON(IN_DATA);
    OPEN RES_TABLE FOR SELECT 'NO TABLE RETURN' MESSAGE FROM DUAL;
    IF IN_EVENT = 'FIND_ALL'
    THEN
        OPEN RES_TABLE FOR
        SELECT ROWIDTOCHAR (ROWID)
                             AS "RADIO", ROW_NUMBER () OVER (ORDER BY A.LASTEDITDT DESC)
                             AS NO,A.*, ROWIDTOCHAR (ROWID) ACTION
                             FROM SFCSUBCHKBYSKU A;
        RES:= 'OK FIND ALL';
    ELSIF IN_EVENT = 'SEARCH_BINDING'
    THEN
      Q_SKUNO           :=JSON_EXT.GET_STRING(Q_IN_DATA,'SKUNO');

        OPEN RES_TABLE FOR
            SELECT ROWIDTOCHAR (ROWID)
                             AS "RADIO", ROW_NUMBER () OVER (ORDER BY A.LASTEDITDT DESC)
                             AS NO,A.*, ROWIDTOCHAR (ROWID) ACTION
                             FROM SFCSUBCHKBYSKU A WHERE A.SKUNO   LIKE '%' || Q_SKUNO || '%';
        RES := 'OK SEARCH_STATION_BINDING';
    ELSIF IN_EVENT = 'ROWID'
    THEN
        Q_ROWID:= JSON_EXT.GET_STRING(Q_IN_DATA,'ROWID');
        OPEN RES_TABLE FOR
         SELECT SKUNO, CATEGORY, KPS_SKUNO, LASTEDITBY, LASTEDITDT, ISCHECK, SNRULE, SKUVERSION , ROWIDTOCHAR (ROWID) ACTION FROM SFCSUBCHKBYSKU WHERE ROWID =  Q_ROWID;
        RES:= 'OK SEARCH ROWID';
    ELSIF IN_EVENT = 'DELETE'
    THEN
     Q_LASTEDITBY           :=JSON_EXT.GET_STRING(Q_IN_DATA,'LASTEDITBY');
     Q_IP_CLIENT := JSON_EXT.GET_STRING(Q_IN_DATA,'IP_CLIENT'); 
        Q_ACTION_TYPE := 'SFCCONFIG_BARCODE_CONTROL';
        Q_ACTION_DESC :='DELETE =>';  
        Q_ROWID:= JSON_EXT.GET_STRING(Q_IN_DATA,'ROWID');
          SELECT Q_ACTION_DESC||Q_SKUNO||';'||Q_CATEGORY||';'||Q_KPS_SKUNO||';'||Q_LASTEDITBY ||';'|| Q_ISCHECK ||';'|| Q_SNRULE ||';'|| Q_SKUVERSION INTO Q_ACTION_DESC  FROM SFCSUBCHKBYSKU  WHERE ROWID = Q_ROWID;    
        DELETE  FROM SFCSUBCHKBYSKU  WHERE ROWID = Q_ROWID;
        RES:= 'OK DELETE';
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
        Q_SKUNO         :=JSON_EXT.GET_STRING(Q_IN_DATA,'SKUNO');
        Q_CATEGORY      :=JSON_EXT.GET_STRING(Q_IN_DATA,'CATEGORY');
        Q_KPS_SKUNO :=JSON_EXT.GET_STRING(Q_IN_DATA,'KPS_SKUNO');
        Q_LASTEDITBY            :=JSON_EXT.GET_STRING(Q_IN_DATA,'LASTEDITBY');
        Q_LASTEDITDT        :=JSON_EXT.GET_STRING(Q_IN_DATA,'LASTEDITDT');
        Q_ISCHECK       :=JSON_EXT.GET_STRING(Q_IN_DATA,'ISCHECK');
        Q_SNRULE        :=JSON_EXT.GET_STRING(Q_IN_DATA,'SNRULE');
        Q_SKUVERSION    :=JSON_EXT.GET_STRING(Q_IN_DATA,'SKUVERSION');
        Q_IP_CLIENT := JSON_EXT.GET_STRING(Q_IN_DATA,'IP_CLIENT'); 
        Q_ACTION_TYPE := 'SFCCONFIG_BARCODE_CONTROL';
        Q_ACTION_DESC :='ADD =>';     

        SELECT COUNT(*) INTO Q_COUNT FROM SFCCONFIG.SFCSUBCHKBYSKU WHERE SKUNO=Q_SKUNO AND CATEGORY=Q_CATEGORY AND KPS_SKUNO=Q_KPS_SKUNO;
        IF Q_COUNT>0
        THEN
        RES:= 'NO ! DATA ADD ALREADY EXITED ';
        ELSE
        SELECT Q_ACTION_DESC||Q_SKUNO||';'||Q_CATEGORY||';'||Q_KPS_SKUNO||';'||Q_LASTEDITBY INTO Q_ACTION_DESC FROM DUAL;    
        /* Formatted on 11/24/2023 10:38:41 AM (QP5 v5.391) */
        INSERT INTO SFCCONFIG.SFCSUBCHKBYSKU (   SKUNO,
                                                 CATEGORY, 
                                                 KPS_SKUNO, 
                                                 LASTEDITBY,
                                                 LASTEDITDT, 
                                                 ISCHECK, 
                                                 SNRULE, 
                                                 SKUVERSION)
             VALUES (Q_SKUNO,
                     Q_CATEGORY,
                     Q_KPS_SKUNO,
                     Q_LASTEDITBY,
                     SYSDATE,
                     Q_ISCHECK,
                     Q_SNRULE,
                     Q_SKUVERSION);
        RES:= 'OK ADD ';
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
    ELSIF IN_EVENT = 'MODIFY'
    THEN
        Q_ROWID         :=JSON_EXT.GET_STRING(Q_IN_DATA,'ROWID');
        Q_SKUNO         :=JSON_EXT.GET_STRING(Q_IN_DATA,'SKUNO');
        Q_CATEGORY      :=JSON_EXT.GET_STRING(Q_IN_DATA,'CATEGORY');
        Q_KPS_SKUNO :=JSON_EXT.GET_STRING(Q_IN_DATA,'KPS_SKUNO');
        Q_LASTEDITBY            :=JSON_EXT.GET_STRING(Q_IN_DATA,'LASTEDITBY');
        Q_LASTEDITDT        :=JSON_EXT.GET_STRING(Q_IN_DATA,'LASTEDITDT');
        Q_ISCHECK       :=JSON_EXT.GET_STRING(Q_IN_DATA,'ISCHECK');
        Q_SNRULE        :=JSON_EXT.GET_STRING(Q_IN_DATA,'SNRULE');
        Q_SKUVERSION    :=JSON_EXT.GET_STRING(Q_IN_DATA,'SKUVERSION');
        Q_IP_CLIENT := JSON_EXT.GET_STRING(Q_IN_DATA,'IP_CLIENT'); 
        Q_ACTION_TYPE := 'SFCCONFIG_BARCODE_CONTROL';
        Q_ACTION_DESC :='MODIFY =>';  
        SELECT COUNT(*) INTO Q_COUNT FROM SFCCONFIG.SFCSUBCHKBYSKU WHERE SKUNO=Q_SKUNO AND CATEGORY=Q_CATEGORY AND KPS_SKUNO=Q_KPS_SKUNO AND ROWID <> Q_ROWID;
        IF Q_COUNT>0
        THEN
            RES:= 'NO! DATA MODIFY ALREADY  EXITED ';
        ELSE
        SELECT Q_ACTION_DESC||Q_SKUNO||';'||Q_CATEGORY||';'||Q_KPS_SKUNO||';'||Q_LASTEDITBY ||';'|| Q_ISCHECK ||';'|| Q_SNRULE ||';'|| Q_SKUVERSION||'==>' INTO Q_ACTION_DESC  FROM SFCSUBCHKBYSKU  WHERE ROWID = Q_ROWID;    
   
            UPDATE SFCCONFIG.SFCSUBCHKBYSKU 
            SET SKUNO = Q_SKUNO,
                CATEGORY = Q_CATEGORY,
                KPS_SKUNO = Q_KPS_SKUNO,
                ISCHECK = Q_ISCHECK,
                SNRULE = Q_SNRULE,
                SKUVERSION = Q_SKUVERSION,
                LASTEDITDT = SYSDATE,
                LASTEDITBY = Q_LASTEDITBY
            WHERE ROWID = Q_ROWID;
            RES:= 'OK MODIFY ';
            SELECT Q_ACTION_DESC||Q_SKUNO||';'||Q_CATEGORY||';'||Q_KPS_SKUNO||';'||Q_LASTEDITBY ||';'|| Q_ISCHECK ||';'|| Q_SNRULE ||';'|| Q_SKUVERSION INTO Q_ACTION_DESC  FROM SFCSUBCHKBYSKU  WHERE ROWID = Q_ROWID;    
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
               'EXCEPTION AP.BARCODE_CONTROL:'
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
                 'BARCODE_CONTROL',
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