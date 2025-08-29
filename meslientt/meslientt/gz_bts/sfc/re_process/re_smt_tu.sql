CREATE OR REPLACE PROCEDURE AP.RE_SMT_TU (IN_EVENT    IN     VARCHAR2,
                                          IN_DATA     IN     CLOB,
                                          RES            OUT VARCHAR2,
                                          RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Create by Bui Xuan Hieu 2023/11/07--------------------------
    Q_IN_DATA       JSON;
    Q_COUNT         NUMBER;
    Q_SERIALNO      SFCRUNTIME.MFWORKSTATUS.SYSSERIALNO%TYPE;
    Q_WORKORDERNO   SFCRUNTIME.MFWORKSTATUS.WORKORDERNO%TYPE;
    Q_NEXTEVENT     SFCRUNTIME.MFWORKSTATUS.NEXTEVENT%TYPE;
    Q_BATCHNO       VARCHAR2 (30 BYTE);
    Q_SKUNO         SFCRUNTIME.MFWORKORDER.SKUNO%TYPE;
    Q_TYPE          VARCHAR2 (20 BYTE);
    Q_EMP_NO        VARCHAR2 (20 BYTE);
    Q_LOCATION_FROM VARCHAR2 (20 BYTE);
    Q_LOCATION_TO   VARCHAR2 (20 BYTE);
    Q_LANGUAGE       VARCHAR2 (20 BYTE);
    Q_IP_CLIENT     SFISM4.R_MES_LOG.IP_CLIENT%TYPE;
    Q_ACTION_DESC   SFCRUNTIME.R_SYSTEM_LOG_T.ACTION_DESC%TYPE;
    Q_ACTION_TYPE   SFCRUNTIME.R_SYSTEM_LOG_T.ACTION_TYPE%TYPE;
    Q_EXIT          EXCEPTION;
BEGIN
    RES := 'NG';
    Q_IN_DATA := JSON (IN_DATA);

    OPEN RES_TABLE FOR SELECT 'RE_SMT_TU NO TABLE RETURN' MESSAGE FROM DUAL;

    IF IN_EVENT = 'CHECK_DEPARTMENT'
    THEN
        Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');

        OPEN RES_TABLE FOR
            SELECT *
              FROM EPERMISSION
             WHERE     FUNCTIONNAME IN ('SMT_TU2', 'SMT_TU3')
                   AND PERMISSIONNAME = Q_EMP_NO;

        RES := 'OK! CHECK_DEPARTMENT';
    ELSIF IN_EVENT = 'CHECK_SERIALNO'
    THEN
        Q_SERIALNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SERIALNO');
        Q_TYPE := JSON_EXT.GET_STRING (Q_IN_DATA, 'TYPE');
        Q_BATCHNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'BATCHNO');
        Q_SERIALNO := UPPER(Q_SERIALNO);
        Q_LANGUAGE := JSON_EXT.GET_STRING (Q_IN_DATA, 'LANGUAGE');
        IF Q_TYPE = 'SMT_TU2'
        THEN
            SELECT COUNT (*)
              INTO Q_COUNT
              FROM MFWORKSTATUS A, MFWORKORDER B
             WHERE     A.WORKORDERNO = B.WORKORDERNO
                   AND A.REPAIRHELD = '1'
                   AND NEXTEVENT IN ('CPST', 'BST', 'BTS_FI')
                   AND A.SYSSERIALNO = Q_SERIALNO;

            IF Q_COUNT > 0
            THEN
                SELECT COUNT (*)
                  INTO Q_COUNT
                  FROM MFREPAIRCHECKTU
                 WHERE     SYSSERIALNO = Q_SERIALNO
                       AND CHECKSTATION = Q_TYPE
                       AND COMPLETE = '0';

                IF Q_COUNT = 0
                THEN
                    SELECT COUNT (*)
                      INTO Q_COUNT
                      FROM MFREPAIRCHECKTU
                     WHERE     SYSSERIALNO = Q_SERIALNO
                           AND CHECKSTATION = 'SMT_TU1'
                           AND COMPLETE = '0';

                    IF Q_COUNT > 0
                    THEN
                        SELECT COUNT (*)
                          INTO Q_COUNT
                          FROM MFREPAIRCHECKTU
                         WHERE     SYSSERIALNO = Q_SERIALNO
                               AND CHECKBATCHNO = Q_BATCHNO;

                        IF Q_COUNT > 0
                        THEN
                            RES := AP.FNC_GET_MESSAGE_BY_EC(Q_LANGUAGE, 'BTSSFC00006');
                        ELSE
                            RES := 'OK CHECK SERIALNO!';
                        END IF;
                    ELSE
                        RES := AP.FNC_GET_MESSAGE_BY_EC(Q_LANGUAGE, 'BTSSFC00103'); 
                    END IF;
                ELSE
                    RES := AP.FNC_GET_MESSAGE_BY_EC(Q_LANGUAGE, 'BTSSFC00104');
                END IF;
            ELSE
                RES := 'Non Repair SN';
            END IF;
        ELSE
            SELECT COUNT (*)
              INTO Q_COUNT
              FROM MFWORKSTATUS A, MFWORKORDER B
             WHERE     A.WORKORDERNO = B.WORKORDERNO
                   AND A.REPAIRHELD = '0'
                   AND NEXTEVENT IN ('CPST', 'BST', 'BTS_FI')
                   AND A.SYSSERIALNO = Q_SERIALNO;

            IF Q_COUNT > 0
            THEN
                SELECT COUNT (*)
                  INTO Q_COUNT
                  FROM MFREPAIRCHECKTU
                 WHERE     SYSSERIALNO = Q_SERIALNO
                       AND CHECKSTATION = Q_TYPE
                       AND COMPLETE = '0';

                IF Q_COUNT = 0
                THEN
                    SELECT COUNT (*)
                      INTO Q_COUNT
                      FROM MFREPAIRCHECKTU
                     WHERE     SYSSERIALNO = Q_SERIALNO
                           AND CHECKSTATION = 'SMT_TU2'
                           AND COMPLETE = '0';

                    IF Q_COUNT > 0
                    THEN
                        SELECT COUNT (*)
                          INTO Q_COUNT
                          FROM MFWORKSTATUS
                         WHERE SYSSERIALNO = Q_SERIALNO AND REPAIRHELD = '0';

                        IF Q_COUNT = 0
                        THEN
                            RES := 'SN NOT Repair';
                        ELSE
                            RES := 'OK CHECK SERIALNO!';
                        END IF;
                    ELSE
                        RES := 'SN NOT CheckIN';
                    END IF;
                ELSE
                    RES := 'SN Already SCAN SMT_TU3';
                END IF;
            ELSE
                RES := 'Repair not finish';
            END IF;
        END IF;
    ELSIF IN_EVENT = 'SMT_TU_CHECKIN'
    THEN
        Q_SERIALNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SERIALNO');
        Q_TYPE := JSON_EXT.GET_STRING (Q_IN_DATA, 'TYPE');
        Q_BATCHNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'BATCHNO');   
        Q_EMP_NO :=  JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');   
        Q_SERIALNO := UPPER(Q_SERIALNO);
        SELECT WORKORDERNO,SKUNO,NEXTEVENT INTO Q_WORKORDERNO,Q_SKUNO,Q_NEXTEVENT
        FROM MFWORKSTATUS JOIN MFWORKORDER USING (WORKORDERNO) 
        WHERE SYSSERIALNO = Q_SERIALNO;
        IF Q_TYPE = 'SMT_TU2'
        THEN
            Q_LOCATION_FROM:='S102';
            Q_LOCATION_TO  :='F502';
        ELSIF Q_TYPE = 'SMT_TU3'
        THEN
            Q_LOCATION_FROM:='F502';
            Q_LOCATION_TO  :='S102';
        ELSE
            RES:= 'NG STATION! STATION NOT IN( SMT_TU2, SMT_TU3)';
            RAISE Q_EXIT;    
        END IF;
        /* Formatted on 3/30/2024 8:47:29 AM (QP5 v5.391) */
        INSERT INTO MFREPAIRCHECKTU (SYSSERIALNO,
                                     WORKORDERNO,
                                     EVENTNAME,
                                     SKUNO,
                                     CHECKSTATION,
                                     CHECKUSER,
                                     CHECKBATCHNO,
                                     FROM_LOCATION,
                                     TO_LOCATION)
             VALUES (Q_SERIALNO,
                     Q_WORKORDERNO,
                     Q_NEXTEVENT,
                     Q_SKUNO,
                     Q_TYPE,
                     Q_EMP_NO,
                     Q_BATCHNO,
                     Q_LOCATION_FROM,
                     Q_LOCATION_TO);
        /* Formatted on 3/30/2024 8:48:05 AM (QP5 v5.391) */
        IF Q_TYPE = 'SMT_TU2'
        THEN
            UPDATE MFREPAIRCHECKTU
               SET COMPLETE = '1'
             WHERE COMPLETE = '0' AND CHECKSTATION IN ('SMT_TU1') AND SYSSERIALNO = Q_SERIALNO;
        ELSE
            UPDATE MFREPAIRCHECKTU
               SET COMPLETE = '1'
             WHERE COMPLETE = '0' AND CHECKSTATION IN ('SMT_TU2') AND SYSSERIALNO = Q_SERIALNO;
        END IF; 
        /* Formatted on 3/30/2024 8:48:53 AM (QP5 v5.391) */
        OPEN RES_TABLE FOR
        SELECT * FROM MFREPAIRCHECKTU WHERE CHECKBATCHNO=Q_BATCHNO;
        RES := 'OK ' || Q_TYPE;
           
    ELSIF IN_EVENT = 'SAVE_LOG'
    THEN
        Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
        Q_ACTION_TYPE := JSON_EXT.GET_STRING (Q_IN_DATA, 'ACTION_TYPE');
        Q_ACTION_DESC := JSON_EXT.GET_STRING (Q_IN_DATA, 'ACTION_DESC');
        Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');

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

        RES := 'OK SAVE LOG';
    END IF;


    COMMIT;
EXCEPTION
    WHEN Q_EXIT
    THEN
        ROLLBACK;
    WHEN OTHERS
    THEN
        RES :=
            'EXCEPTION AP.RE_SMT_TU:' || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
        ROLLBACK;
END;
/

