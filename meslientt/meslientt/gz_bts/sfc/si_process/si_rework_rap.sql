CREATE OR REPLACE PROCEDURE AP.REWORK_RAP (IN_EVENT    IN     VARCHAR2,
                                           IN_DATA     IN     VARCHAR2,
                                           RES            OUT VARCHAR2,
                                           RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Create by Nguyen Van Duong 2024/01/31--------------------------
    Q_IN_DATA       JSON;
    Q_COUNT         INT;
    Q_SN            VARCHAR2 (20 BYTE);
    Q_SKUNO         VARCHAR2 (20 BYTE);
    Q_WORKORDERNO   VARCHAR2 (20 BYTE);
    Q_LASTEDITDT    VARCHAR2 (50 BYTE);
    Q_LASTEDITBY    VARCHAR2 (20 BYTE);
    Q_IP_CLIENT     VARCHAR2 (25 BYTE);
    Q_ACTION_DESC   SFISM4.R_MES_LOG.ACTION_DESC%TYPE;
    Q_ACTION_TYPE   SFISM4.R_MES_LOG.ACTION_TYPE%TYPE;

    Q_EXIT          EXCEPTION;
BEGIN
    RES := 'NG';
    OPEN RES_TABLE FOR SELECT 'NO TABLE RETURN' MESSAGE FROM DUAL;
    Q_IN_DATA := JSON (IN_DATA);

    IF IN_EVENT = 'FIND_ALL'
    THEN
        SELECT COUNT (*)
          INTO Q_COUNT
          FROM (SELECT A.SYSSERIALNO,
                       A.WORKORDERNO,
                       B.SKUNO,
                       A.NEXTEVENT,
                       'LOCK'     AS STATUS
                  FROM MFWORKSTATUS A, CONTROL_AFTER_REPAIR_N B
                 WHERE     A.SYSSERIALNO = B.SYSSERIALNO
                       AND STATUS = '0' and A.NEXTEVENT = 'LBTS');

        IF Q_COUNT > 0
        THEN
            OPEN RES_TABLE FOR
                SELECT A.SYSSERIALNO,
                       A.WORKORDERNO,
                       B.SKUNO,
                       A.NEXTEVENT,
                       'LOCK'     AS STATUS
                  FROM MFWORKSTATUS A, CONTROL_AFTER_REPAIR_N B
                 WHERE     A.SYSSERIALNO = B.SYSSERIALNO
                       AND STATUS = '0' and A.NEXTEVENT = 'LBTS';
                       
        else
           OPEN RES_TABLE FOR SELECT 'NO SN REWORK RAP' MESSAGE FROM DUAL;
        END IF;
        

        RES := 'OK FIND ALL';
    ELSIF  IN_EVENT = 'REWORK'
    THEN
            Q_SN := JSON_EXT.GET_STRING (Q_IN_DATA, 'SN');
            Q_LASTEDITBY := JSON_EXT.GET_STRING (Q_IN_DATA, 'LASTEDITBY');
            Q_LASTEDITDT := JSON_EXT.GET_STRING (Q_IN_DATA, 'LASTEDITDT');
            Q_IP_CLIENT := JSON_EXT.GET_STRING(Q_IN_DATA,'IP_CLIENT');
            Q_ACTION_TYPE := 'REWORK';
            Q_ACTION_DESC :='REWORK =>';
               
                SELECT COUNT(*) INTO Q_COUNT FROM MFWORKSTATUS WHERE SYSSERIALNO = Q_SN ;
                IF Q_COUNT>0
                THEN
                   SELECT DISTINCT SKUNO INTO Q_SKUNO FROM MFWORKORDER WHERE WORKORDERNO IN (SELECT DISTINCT WORKORDERNO FROM MFWORKSTATUS WHERE SYSSERIALNO = Q_SN);
        
                   SELECT DISTINCT WORKORDERNO INTO Q_WORKORDERNO FROM MFWORKSTATUS WHERE SYSSERIALNO = Q_SN;
                   SELECT COUNT(*) INTO Q_COUNT FROM MFWORKSTATUS WHERE SYSSERIALNO = Q_SN AND NEXTEVENT = 'LBTS' ;
                   IF Q_COUNT=0
                   THEN
                        SELECT COUNT(*) INTO Q_COUNT FROM CONTROL_AFTER_REPAIR_N WHERE SYSSERIALNO = Q_SN AND STATUS = '0';
                        IF Q_COUNT=0
                        THEN
                            SELECT COUNT(*) INTO Q_COUNT FROM MFWORKSTATUS WHERE SYSSERIALNO = Q_SN AND REPAIRHELD = '1';
                            IF Q_COUNT=0
                            THEN
                                SELECT COUNT(*) INTO Q_COUNT  FROM SFCREPAIRFAILCODE WHERE SYSSERIALNO = Q_SN
                                                               AND FAILCODE IN ('2EFA7E97','E49D6650','F8855BA4','3219C6BA','E7CC9B5D','69C8AAE7','EE760EE1','A786A4FE',
                                                               '13FF8D18','8BB8DBE7','B03ACB60','111C8D1F','9F4BFD07','A4A969FB','329E2434','80DE04F4','8014EFCB');
                                    IF Q_COUNT>0
                                    THEN
                                          SELECT Q_SN||'; RAP ; FAILRAP ; REWORK;'||Q_WORKORDERNO|| Q_SKUNO||Q_LASTEDITDT||';'||Q_LASTEDITBY   INTO Q_ACTION_DESC  FROM DUAL;
        
                                        UPDATE MFWORKSTATUS SET NEXTEVENT = 'LBTS', LASTEDITDT = SYSDATE, PRODUCTIONLINE = 'BTS' WHERE SYSSERIALNO =Q_SN  ;
        
                                        INSERT INTO CONTROL_AFTER_REPAIR_N(SYSSERIALNO, SKUNO ,WORKORDERNO, STATUS, STATION, NOTE, LOCKBY, LOCKDATE, UNLOCKBY, UNLOCKDATE, DEPT)
                                            VALUES(Q_SN, Q_SKUNO, Q_WORKORDERNO, '0', 'LBTS', 'FAIL RAP NEED TEST LBTS', 'FAIL RAP NEED TEST LBTS', SYSDATE, '', '', '');
        
                                        INSERT INTO MFSYSEVENT(SYSSERIALNO, EVENTNAME, SCANDATETIME, FACTORYID, PRODUCTIONLINE, SHIFT, SCANBY, PRODUCTSTATUS, SKUNO, WORKORDERNO, ORGSYSSERIALNO, EVENTPASS, EVENTFAIL)
                                            VALUES(Q_SN, 'RAP', SYSDATE, 'VNEB', 'BTS', 'SHIFT', 'FAILRAP', 'REWORK', Q_SKUNO, Q_WORKORDERNO, Q_SN, '0', '1');
        
                                        INSERT INTO LOCK_REPAIR_TEMP (SYSSERIALNO, WORKORDERNO, SKUNO, LASTEDITBY, LASTEDITDT, STATUS)
                                            VALUES (Q_SN,  Q_WORKORDERNO, Q_SKUNO, 'FAIL RAP NEED TEST LBTS', SYSDATE, '1' )   ;
                                        RES :=  'OK REWORK RAP';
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
                                   ELSE
                                   RES :=  ' Error code not match. Pls contact PE or PQE！';
                                   END IF;
                           ELSE
                           RES :=  'SN in RE. Pls confirm！';
                           END IF;
                       ELSE
                       RES :=  'SN alreasy Locked！';
                       END IF;
                   ELSE
                   RES :=  'SN NEXTEVENT = LBTS';
                   END IF;
                ELSE
                   RES :=  'SN NOT EXIST！';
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
            'EXCEPTION AP.REWORK_RAP:' || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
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
                     'REWORK_RAP',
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

