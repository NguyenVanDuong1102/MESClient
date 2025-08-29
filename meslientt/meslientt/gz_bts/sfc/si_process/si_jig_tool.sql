CREATE OR REPLACE PROCEDURE AP.JIG_TOOL (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     CLOB,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Create by Nguyen Van Duong 2024/01/31--------------------------
    Q_IN_DATA            JSON;
      Q_COUNT INT;
    Q_ROWID              VARCHAR2 (20 BYTE);
    Q_JIGNO        VARCHAR2 (20 BYTE);
    Q_HOUSING_NO       VARCHAR2 (20 BYTE);
    Q_USES            VARCHAR2 (20 BYTE);
    Q_LASTEDITDT         VARCHAR2 (50 BYTE);
    Q_LASTEDITBY         VARCHAR2 (20 BYTE);
    Q_IP_CLIENT     VARCHAR2 (25 BYTE);
    Q_ACTION_DESC   SFISM4.R_MES_LOG.ACTION_DESC%TYPE;
    Q_ACTION_TYPE   SFISM4.R_MES_LOG.ACTION_TYPE%TYPE;  

    Q_EXIT               EXCEPTION;
BEGIN
    RES := 'NG';
    Q_IN_DATA := JSON (IN_DATA);

    OPEN RES_TABLE FOR SELECT 'NO TABLE RETURN' MESSAGE FROM DUAL;

    IF IN_EVENT = 'FIND_ALL'
    THEN
        OPEN RES_TABLE FOR  SELECT *
                             FROM (  SELECT     ROW_NUMBER () OVER (ORDER BY A.SCANTIME DESC)
                             AS NO, A.* 
                                       FROM MFKEYPARTJIGG A
                                   ORDER BY A.SCANTIME DESC)
                            WHERE ROWNUM <= 2000;

        RES := 'OK FIND ALL';
    ELSIF IN_EVENT = 'SEARCH_BINDING'
    THEN
        Q_JIGNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'JIGNO');
        Q_USES := JSON_EXT.GET_STRING (Q_IN_DATA, 'USES');

        OPEN RES_TABLE FOR
            SELECT   ROW_NUMBER () OVER (ORDER BY A.SCANTIME DESC)
                             AS NO,  A.*
              FROM  MFKEYPARTJIGG A
             WHERE     A.JIGNO= Q_JIGNO 
                   AND A.USES  = Q_USES
                   AND ROWNUM <= 2000;

        RES := 'OK SEARCH_STATION_BINDING';
    ELSIF IN_EVENT = 'ROWID'
    THEN
        Q_ROWID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROWID');

        OPEN RES_TABLE FOR SELECT A.*
                             FROM  MFKEYPARTJIGG A
                            WHERE ROWID = Q_ROWID;

        RES := 'OK SEARCH ROWID';
  ELSIF IN_EVENT = 'GET_USES'
    THEN       
    
    select MAX(USES) into Q_USES from MFKEYPARTJIGG;
    
    select count(*) into Q_COUNT from MFKEYPARTJIGG where USES=Q_USES;
    
        if Q_COUNT<=700
        then
            OPEN RES_TABLE FOR  SELECT Q_USES as  USES
                                        FROM DUAL ;
                           
        else

            OPEN RES_TABLE FOR  SELECT Q_USES+1 as  USES
                                       FROM DUAL ;
        end if;


         RES := 'OK GET USES';
  
       
    ELSIF IN_EVENT = 'ADD'
    THEN
        Q_JIGNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'JIGNO');
        Q_HOUSING_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'HOUSING_NO');
        Q_USES := JSON_EXT.GET_STRING (Q_IN_DATA, 'USES');
        Q_LASTEDITBY := JSON_EXT.GET_STRING (Q_IN_DATA, 'LASTEDITBY');
        Q_LASTEDITDT := JSON_EXT.GET_STRING (Q_IN_DATA, 'LASTEDITDT');
        Q_IP_CLIENT := JSON_EXT.GET_STRING(Q_IN_DATA,'IP_CLIENT'); 
        Q_ACTION_TYPE := 'JIG_TOOL';
        Q_ACTION_DESC :='ADD =>';     
       SELECT COUNT(*) INTO Q_COUNT FROM MFKEYPARTJIGG WHERE  USES =  Q_USES ;
        IF Q_COUNT>=700
        THEN
        RES:= 'JIG USED ENOUGH. PLS SCAN JIG OTHER !!';
        ELSE
        
            SELECT COUNT(*) INTO Q_COUNT FROM MFKEYPARTJIGG WHERE HOUSINGNO = Q_HOUSING_NO AND JIGNO = Q_JIGNO;
        
            IF Q_COUNT=2
            THEN
            RES:= 'HOUSING AND JIG IS EXISTS !!';
            ELSE
        --WORKORDERNO, PARENTPARTNO, PARTNO, SEQNO, CATEGORYNAME, PRODCATEGORYNAME, LASTEDITBY, LASTEDITDT
           SELECT Q_HOUSING_NO||';'||Q_JIGNO||';'||Q_LASTEDITDT||';'||Q_LASTEDITBY ||';'|| Q_USES  INTO Q_ACTION_DESC  FROM DUAL;    
         
            /* FORMATTED ON 11/24/2023 10:38:41 AM (QP5 V5.391) */
            INSERT INTO MFKEYPARTJIGG (HOUSINGNO,
                                                  JIGNO,
                                                  SCANTIME,
                                                  SCANBY,
                                                  USES
                                                  )
                 VALUES (Q_HOUSING_NO,
                        Q_JIGNO,
                        sysdate,
                        Q_LASTEDITBY,
                         Q_USES
                         );
            INSERT INTO MFKEYPARTJIGG (HOUSINGNO,
                                                  JIGNO,
                                                  SCANTIME,
                                                  SCANBY,
                                                  USES
                                                  )
                 VALUES (Q_HOUSING_NO,
                        Q_JIGNO,
                        sysdate,
                        Q_LASTEDITBY,
                         Q_USES
                         );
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
            END IF;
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