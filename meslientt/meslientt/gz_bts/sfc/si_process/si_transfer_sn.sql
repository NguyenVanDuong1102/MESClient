CREATE OR REPLACE PROCEDURE AP.SI_TRANFER_SN (IN_EVENT    IN     VARCHAR2,
                                           IN_DATA     IN     CLOB,
                                           RES            OUT VARCHAR2,
                                           RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Create by Nguyen Van Duong 09/03/2024--------------------------
    Q_IN_DATA            JSON;
    V_EMP           VARCHAR2 (50);
    V_OLD_WO        VARCHAR2 (20);
    V_NEW_WO        VARCHAR2 (20);
    V_OLD_SN        VARCHAR2 (25);
    V_NEW_SN        VARCHAR2 (25);
    V_SN            VARCHAR2 (25);
    V_NEW_SKUNO     VARCHAR2 (30);
    V_SKUNO         VARCHAR2 (30);
    V_NEW_ROUTEID   VARCHAR2 (50);
    V_COUNT         NUMBER;
    Q_IP_CLIENT     VARCHAR2 (25 BYTE);
    Q_LANGUAGE      VARCHAR2 (20);
    Q_ACTION_DESC   SFISM4.R_MES_LOG.ACTION_DESC%TYPE;
    Q_ACTION_TYPE   SFISM4.R_MES_LOG.ACTION_TYPE%TYPE;  
    V_EXIT          EXCEPTION;
BEGIN
    RES := 'NG';
   
 Q_IN_DATA := JSON (IN_DATA);
    OPEN RES_TABLE FOR SELECT 'NO TABLE RETURN' FROM DUAL;

  IF IN_EVENT = 'CHECK_OLD_WO'
    THEN
        V_OLD_WO :=JSON_EXT.GET_STRING (Q_IN_DATA, 'OLD_WO');
        Q_LANGUAGE :=JSON_EXT.GET_STRING (Q_IN_DATA, 'LANGUAGE');
        
        SELECT COUNT (*)
          INTO V_COUNT
          FROM MFWORKORDER
         WHERE WORKORDERNO = V_OLD_WO;

        IF V_COUNT = 0
        THEN
            RES :=  AP.FNC_GET_MESSAGE_BY_EC(Q_LANGUAGE, 'BTSSFC00009');
            RAISE V_EXIT;
        ELSE
            SELECT COUNT (*)
              INTO V_COUNT
              FROM MFWORKORDER
             WHERE WORKORDERNO = V_OLD_WO AND JOBSTARTED = 1;

            IF V_COUNT = 0
            THEN
                RES := AP.FNC_GET_MESSAGE_BY_EC(Q_LANGUAGE, 'BTSSFC00052'); 
                RAISE V_EXIT;
            ELSE
                SELECT COUNT (*)
                  INTO V_COUNT
                  FROM MFWORKORDER
                 WHERE WORKORDERNO = V_OLD_WO AND CLOSED = 0;

                IF V_COUNT = 0
                THEN
                    RES := AP.FNC_GET_MESSAGE_BY_EC(Q_LANGUAGE, 'BTSSFC00068'); 
                    RAISE V_EXIT;
                END IF;
            END IF;
        END IF;

        RES := 'OK CHECK OLD WORKORDER';

        OPEN RES_TABLE FOR SELECT *
                             FROM MFWORKORDER
                            WHERE WORKORDERNO = V_OLD_WO;
    ELSIF IN_EVENT = 'CHECK_NEW_WO'
    THEN
        V_NEW_WO := JSON_EXT.GET_STRING (Q_IN_DATA, 'NEW_WO');
        Q_LANGUAGE :=JSON_EXT.GET_STRING (Q_IN_DATA, 'LANGUAGE');

        SELECT COUNT (*)
          INTO V_COUNT
          FROM MFWORKORDER
         WHERE WORKORDERNO = V_NEW_WO;

        IF V_COUNT = 0
        THEN
            RES := AP.FNC_GET_MESSAGE_BY_EC(Q_LANGUAGE, 'BTSSFC00009'); 
            RAISE V_EXIT;
        ELSE
            SELECT COUNT (*)
              INTO V_COUNT
              FROM MFWORKORDER
             WHERE WORKORDERNO = V_NEW_WO AND JOBSTARTED = 1;

            IF V_COUNT = 0
            THEN
                RES := AP.FNC_GET_MESSAGE_BY_EC(Q_LANGUAGE, 'BTSSFC00052'); 
                RAISE V_EXIT;
            ELSE
                SELECT COUNT (*)
                  INTO V_COUNT
                  FROM MFWORKORDER
                 WHERE WORKORDERNO = V_NEW_WO AND CLOSED = 0;

                IF V_COUNT = 0
                THEN
                    RES := AP.FNC_GET_MESSAGE_BY_EC(Q_LANGUAGE, 'BTSSFC00068'); 
                    RAISE V_EXIT;
                END IF;
            END IF;
        END IF;
        SELECT COUNT (*)
          INTO V_COUNT
          FROM SFCRUNTIME.MFWORKORDERSNRANGE
         WHERE     WORKORDERNO = V_NEW_WO;
         if v_count=0
         then
          RES := AP.FNC_GET_MESSAGE_BY_EC(Q_LANGUAGE, 'BTSSFC00072');  
            RAISE V_EXIT;
         end if;

        RES := 'OK CHECK OLD WORKORDER';

        OPEN RES_TABLE FOR SELECT *
                             FROM MFWORKORDER
                            WHERE WORKORDERNO = V_NEW_WO;
    ELSIF IN_EVENT = 'CHECK_OLD_SN'
    THEN
        V_OLD_WO :=JSON_EXT.GET_STRING (Q_IN_DATA, 'OLD_WO');
        V_OLD_SN :=JSON_EXT.GET_STRING (Q_IN_DATA, 'OLD_SN');
        Q_LANGUAGE :=JSON_EXT.GET_STRING (Q_IN_DATA, 'LANGUAGE');

        SELECT COUNT (*)
          INTO V_COUNT
          FROM MFWORKSTATUS
         WHERE SYSSERIALNO = V_OLD_SN;

        IF V_COUNT = 0
        THEN
            RES := AP.FNC_GET_MESSAGE_BY_EC(Q_LANGUAGE, 'BTSSFC00006'); 
            RAISE V_EXIT;
        ELSE
            SELECT COUNT (*)
              INTO V_COUNT
              FROM MFWORKSTATUS
             WHERE SYSSERIALNO = V_OLD_SN AND WORKORDERNO = V_OLD_WO;

            IF V_COUNT = 0
            THEN
                RES :=
                       'THE SN ('
                    || V_OLD_SN
                    || ') NOT IN WORKORDER ('
                    || V_OLD_WO
                    || ').#SN ('
                    || V_OLD_SN
                    || ') KHONG NAM TRONG CON LENH ('
                    || V_OLD_WO
                    || ').';
                RAISE V_EXIT;
            END IF;
        END IF;

        SELECT COUNT (*)
          INTO V_COUNT
          FROM MFSYSCSERIAL
         WHERE SYSSERIALNO = V_OLD_SN;

        IF V_COUNT = 0
        THEN
            RES := 'THE SN (' || V_OLD_SN || ') HAS NOT LINK.#SN (' || V_OLD_SN || ') CHUA LINK.';
            RAISE V_EXIT;
        END IF;
         SELECT COUNT (*)
          INTO V_COUNT
          FROM MFSYSCSERIAL
         WHERE ORIGINALCSN = V_OLD_SN;
          IF V_COUNT >0
        THEN
            RES := 'THE SN (' || V_OLD_SN || ') HAS  TRANSFERED.#SN (' || V_OLD_SN || ') DA TRANSFERED.';
            RAISE V_EXIT;
        END IF;

        RES := 'OK CHECK OLD SN';

        OPEN RES_TABLE FOR   SELECT *
                               FROM MFSYSCSERIAL
                              WHERE SYSSERIALNO = V_OLD_SN
                           ORDER BY LASTEDITDT DESC;
    ELSIF IN_EVENT = 'CHECK_NEW_SN'
    THEN
        V_OLD_WO :=JSON_EXT.GET_STRING (Q_IN_DATA, 'OLD_WO');
        V_OLD_SN :=JSON_EXT.GET_STRING (Q_IN_DATA, 'OLD_SN');
        V_NEW_WO :=JSON_EXT.GET_STRING (Q_IN_DATA, 'NEW_WO');
        V_NEW_SN :=JSON_EXT.GET_STRING (Q_IN_DATA, 'NEW_SN');
        V_EMP :=JSON_EXT.GET_STRING (Q_IN_DATA, 'LASTEDITBY');
        Q_IP_CLIENT := JSON_EXT.GET_STRING(Q_IN_DATA,'IP_CLIENT'); 
        Q_LANGUAGE :=JSON_EXT.GET_STRING (Q_IN_DATA, 'LANGUAGE');
        Q_ACTION_TYPE := 'SFC_USER_TOOL_TRANSFER_SN_REWORK';
        Q_ACTION_DESC :='TRANSFER =>SN '||V_OLD_SN||'TRANSFER TO SN '||V_NEW_SN;  
        SELECT COUNT (*)
          INTO V_COUNT
          FROM MFWORKSTATUS
         WHERE SYSSERIALNO = V_NEW_SN;
        
        IF V_COUNT = 1
        THEN
            RES := AP.FNC_GET_MESSAGE_BY_EC(Q_LANGUAGE, 'BTSSFC00110'); 
            RAISE V_EXIT;
        END IF;

        SELECT COUNT(*)
        INTO V_COUNT
        FROM MFWORKORDER WHERE WORKORDERNO = V_NEW_WO AND ROWNUM = 1;
        
        IF V_COUNT = 0
        THEN
            RES := 'KHONG TIM THAY V_WO_NEW.';
            RAISE V_EXIT;
        END IF;
        
        SELECT  ROUTEID 
        INTO V_NEW_ROUTEID
         FROM MFWORKORDER WHERE WORKORDERNO = V_NEW_WO AND ROWNUM = 1;

        SELECT SKUNO
        INTO V_NEW_SKUNO
         FROM MFWORKORDER WHERE WORKORDERNO = V_NEW_WO AND ROWNUM = 1;
         
        SELECT COUNT (*)
          INTO V_COUNT
          FROM SFCRUNTIME.MFWORKORDERSNRANGE
         WHERE     WORKORDERNO = V_NEW_WO
               AND V_NEW_SN BETWEEN MINSYSSERIALNO AND MAXSYSSERIALNO;

        IF V_COUNT = 0
        THEN
            RES := 'SI NOT ONLINE RANGE FOR WO OR SN NOT IN WO.#SI CHUA ONLINE DAI CONG LENH HOAC SN '||V_NEW_SN||' KHONG NAM TRONG WO '||V_NEW_WO;
            RAISE V_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO V_COUNT
          FROM MFSYSCSERIAL
         WHERE SYSSERIALNO = V_NEW_SN;

        IF V_COUNT = 1
        THEN
            RES := 'THE SN (' || V_NEW_SN || ') ALREADY LINK.#SN DA LINK';
            RAISE V_EXIT;
        END IF;

        RES := 'INSERT INTO MFWORKSTATUS FAIL!';

        INSERT INTO SFCRUNTIME.MFWORKSTATUS
            SELECT V_NEW_SN     SYSSERIALNO,
                   V_NEW_WO WORKORDERNO,
                   'VNEB' FACTORYID,
                   BUILDNO,
                   V_NEW_ROUTEID ROUTEID,
                   PACKED,
                   PACKDATE,
                   COMPLETED,
                   COMPLETEDATE,
                   SHIPPED,
                   SHIPDATE,
                   REPAIRHELD,
                   CURRENTEVENT,
                   NEXTEVENT,
                   QUITED,
                   QUITDATE,
                   PRODUCTSTATUS,
                   RESEATCOUNT,
                   RESEAT,
                   V_EMP LASTEDITBY,
                   sysdate as LASTEDITDT,
                   LOCATION,
                   '' BOXSN,
                   STOCKSTATUS,
                   STOCKINTIME,
                   STOCKOUTTIME,
                   PRODUCTIONLINE,
                   PARENTSN
              FROM MFWORKSTATUS
             WHERE SYSSERIALNO = V_OLD_SN;

        INSERT INTO MFSYSEVENT
            SELECT V_NEW_SN     SYSSERIALNO,
                   EVENTNAME,
                   sysdate as SCANDATETIME,
                   'VNEB' FACTORYID,
                   PRODUCTIONLINE,
                   SHIFT,
                   V_EMP SCANBY,
                   PRODUCTSTATUS,
                   V_NEW_SKUNO SKUNO,
                   V_NEW_WO WORKORDERNO,
                   V_NEW_SN ORGSYSSERIALNO,
                   EVENTPASS,
                   EVENTFAIL,
                   EVENTSTARTTIME
              FROM MFSYSEVENT
             WHERE SYSSERIALNO = V_OLD_SN;

        INSERT INTO MFSYSCSERIAL
            SELECT V_NEW_SN     SYSSERIALNO,
                   CSERIALNO,
                   EVENTPOINT,
                   PARTNO,
                   SEQNO,
                   CATEGORYNAME,
                   V_OLD_SN     ORIGINALCSN,
                   V_EMP LASTEDITBY,
                   sysdate as LASTEDITDT
              FROM MFSYSCSERIAL
             WHERE SYSSERIALNO = V_OLD_SN;

        RES := 'OK CHECK NEW SN';
         INSERT INTO SFISM4.R_MES_LOG (EMP_NO,
                                          PRG_NAME,
                                          IP_CLIENT,
                                          ACTION_TYPE,
                                          ACTION_DESC,
                                          TIME)
                 VALUES (V_EMP,
                         'CLOUD_MES_WEB',
                         Q_IP_CLIENT,
                         Q_ACTION_TYPE,
                         Q_ACTION_DESC,
                         SYSDATE);

        OPEN RES_TABLE FOR   SELECT *
                               FROM MFSYSCSERIAL
                              WHERE SYSSERIALNO = V_NEW_SN
                           ORDER BY LASTEDITDT DESC;
    ELSIF IN_EVENT = 'CHECK_SN_SCAN_OLD_SN'
    THEN     
        
         V_OLD_SN :=JSON_EXT.GET_STRING (Q_IN_DATA, 'OLD_SN');
        V_EMP :=JSON_EXT.GET_STRING (Q_IN_DATA, 'LASTEDITBY');
        Q_IP_CLIENT := JSON_EXT.GET_STRING(Q_IN_DATA,'IP_CLIENT'); 
        Q_LANGUAGE :=JSON_EXT.GET_STRING (Q_IN_DATA, 'LANGUAGE');
        Q_ACTION_TYPE := 'SFC_USER_TOOL_TRANSFER_SN_REWORK';
        Q_ACTION_DESC :='TRANSFER =>SN '||V_OLD_SN||'TRANSFER TO SN '||V_NEW_SN; 

        SELECT COUNT (*)
          INTO V_COUNT
          FROM MFWORKSTATUS
         WHERE SYSSERIALNO = V_OLD_SN;

        IF V_COUNT = 0
        THEN
            RES := AP.FNC_GET_MESSAGE_BY_EC(Q_LANGUAGE, 'BTSSFC00006');
            RAISE V_EXIT;      
        END IF;

        SELECT COUNT (*)
          INTO V_COUNT
          FROM MFSYSCSERIAL
         WHERE ORIGINALCSN = V_OLD_SN;

        IF V_COUNT = 0
        THEN
            RES := 'THE SN (' || V_OLD_SN || ') HAS NOT TRANSFER.#SN KHONG THE TRANSFER';
            RAISE V_EXIT;
        END IF;

    

        RES := 'OK CHECK OLD SN';

        OPEN RES_TABLE FOR   SELECT DISTINCT SYSSERIALNO
                               FROM MFSYSCSERIAL
                              WHERE ORIGINALCSN = V_OLD_SN;
    ELSIF IN_EVENT = 'CHECK_SN_SCAN_NEW_SN'
    THEN     
       
        
         V_NEW_SN :=JSON_EXT.GET_STRING (Q_IN_DATA, 'NEW_SN');
        V_EMP :=JSON_EXT.GET_STRING (Q_IN_DATA, 'LASTEDITBY');
        Q_IP_CLIENT := JSON_EXT.GET_STRING(Q_IN_DATA,'IP_CLIENT'); 
        Q_ACTION_TYPE := 'SFC_USER_TOOL_TRANSFER_SN_REWORK';
        Q_ACTION_DESC :='TRANSFER =>SN '||V_OLD_SN||'TRANSFER TO SN '||V_NEW_SN; 


        SELECT COUNT (*)
          INTO V_COUNT
          FROM MFWORKSTATUS
         WHERE SYSSERIALNO = V_NEW_SN;

        IF V_COUNT = 0
        THEN
            RES := AP.FNC_GET_MESSAGE_BY_EC(Q_LANGUAGE, 'BTSSFC00006');
            RAISE V_EXIT;      
        END IF;

        SELECT COUNT (*)
          INTO V_COUNT
          FROM MFSYSCSERIAL
         WHERE SYSSERIALNO = V_NEW_SN;

        IF V_COUNT = 0
        THEN
            RES := 'THE SN (' || V_NEW_SN || ') HAS NOT TRANSFER.#SN KHONG THE TRANSFER.';
            RAISE V_EXIT;
        END IF;
    
        RES := 'OK CHECK NEW SN';

        OPEN RES_TABLE FOR   SELECT DISTINCT ORIGINALCSN
                               FROM MFSYSCSERIAL
                              WHERE SYSSERIALNO = V_NEW_SN;
    ELSIF IN_EVENT = 'REWORK_SN'
    THEN     
        V_SN :=JSON_EXT.GET_STRING (Q_IN_DATA, 'SN');
        V_EMP :=JSON_EXT.GET_STRING (Q_IN_DATA, 'LASTEDITBY');
        Q_IP_CLIENT := JSON_EXT.GET_STRING(Q_IN_DATA,'IP_CLIENT'); 
        Q_ACTION_TYPE := 'SFC_USER_TOOL_TRANSFER_SN_REWORK';
        Q_ACTION_DESC :='TRANSFER =>SN '||V_OLD_SN||'TRANSFER TO SN '||V_NEW_SN; 

        SELECT COUNT (*)
          INTO V_COUNT
          FROM MFWORKSTATUS
         WHERE SYSSERIALNO = V_SN;

        IF V_COUNT = 0
        THEN
            RES := AP.FNC_GET_MESSAGE_BY_EC(Q_LANGUAGE, 'BTSSFC00006');
            RAISE V_EXIT;      
        END IF;

        
        SELECT COUNT(*) INTO V_COUNT FROM MFWORKSTATUS A, MFWORKORDER B WHERE A.WORKORDERNO = B.WORKORDERNO AND A.SYSSERIALNO = V_SN AND SKUNO IN ('475266A.106', '475266A.107','475732A.104','475544A.104');
        IF V_COUNT = 0
        THEN
            RES := 'SKUNO ERROR!';
            SELECT SKUNO INTO V_SKUNO FROM MFWORKSTATUS A, MFWORKORDER B WHERE A.WORKORDERNO = B.WORKORDERNO AND A.SYSSERIALNO = V_SN AND ROWNUM = 1;
            RES := 'THE SKUNO (' || V_SKUNO || ') ERROR, CANNOT REWORK!#SKUNO SAI, KHONG THE REWORK!';
            RAISE V_EXIT;
        END IF;
        
        DELETE MFWORKSTATUS WHERE SYSSERIALNO = V_SN;
        
        DELETE MFSYSEVENT WHERE SYSSERIALNO = V_SN;
        
        DELETE MFSYSCSERIAL WHERE SYSSERIALNO = V_SN;
        
    
        RES := 'OK';
    ELSE
         RES := 'NO EVENT, PLEASE CALL IT CHECK!';
          RAISE V_EXIT;
    END IF;
    

    COMMIT;
EXCEPTION
    WHEN V_EXIT
    THEN
        ROLLBACK;
    WHEN OTHERS
    THEN
        RES :=
               'EXCEPTION AP.SI_TRANFER_SN'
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
                 'SI_TRANFER_SN',
                 'DATA_JSON',
                 'JSON',
                 'SFC_USER_TOOL',
                 SYSDATE,
                 SYS_CONTEXT ('USERENV', 'IP_ADDRESS'),
                 'IT001',
                 'IN DATA: '||IN_DATA||' ERROR :'||RES,
                 'IT',
                 'IT',
                 0,
                 0);
END;--
/

