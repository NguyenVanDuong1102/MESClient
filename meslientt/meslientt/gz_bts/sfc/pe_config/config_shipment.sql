CREATE OR REPLACE PROCEDURE AP.CONFIG_SHIPMENT (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     VARCHAR2,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Create by Simba 2024/01/04--------------------------
    Q_IN_DATA            JSON;
    Q_ACTION             VARCHAR2 (20 BYTE);
    Q_ROWID              VARCHAR2 (20 BYTE);
    Q_EMP_NO             VARCHAR2 (20 BYTE);
    Q_COUNT INT;
    Q_IP_CLIENT     VARCHAR2 (25 BYTE);
    Q_ACTION_DESC   SFISM4.R_MES_LOG.ACTION_DESC%TYPE;
    Q_WORKORDERNO           SFCRUNTIME.MFWORKORDER.WORKORDERNO%TYPE;
    Q_JOBNOTE1              SFCRUNTIME.MFWORKORDER.JOBNOTE1%TYPE;
    Q_EXIT               EXCEPTION;
BEGIN
    RES := 'NG';
    Q_IN_DATA := JSON (IN_DATA);

    OPEN RES_TABLE FOR SELECT 'NO TABLE RETURN' MESSAGE FROM DUAL;

    IF IN_EVENT = 'CONFIG_SHIPMENT_SEARCH'
    THEN
        Q_ACTION := JSON_EXT.GET_STRING (Q_IN_DATA, 'ACTION');

        IF Q_ACTION IS NULL
        THEN
            RES :=
                'IN_EVENT = CONFIG_SHIPMENT_SEARCH => IN_DATA DO NOT HAVE ACTION. PLEASE CALL IT CHECK!';
            RAISE Q_EXIT;
        ELSIF Q_ACTION = 'ALL'
        THEN
            OPEN RES_TABLE FOR  SELECT * FROM (  SELECT ROW_NUMBER () OVER (ORDER BY A.LASTEDITDT DESC)     AS NO,
         A.WORKORDERNO,
         FACTORYID,
         WORKORDERDATE,
         WORKORDERTYPE,
         SKUNO,
         JOBNOTE1,
         RELEASED,
         JOBSTARTED,
         CLOSED,
         LASTEDITBY,
         LASTEDITDT,
         ROWIDTOCHAR (ROWID)                                 ACTION
    FROM R105 A
        ORDER BY LASTEDITDT DESC) WHERE ROWNUM < 501;
        ELSIF Q_ACTION = 'ROWID'
        THEN
            Q_ROWID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ITEM');
           OPEN RES_TABLE FOR   SELECT ROW_NUMBER () OVER (ORDER BY A.LASTEDITDT DESC)     AS NO,
             A.WORKORDERNO,
             FACTORYID,
             WORKORDERDATE,
             WORKORDERTYPE,
             SKUNO,
             JOBNOTE1,
             RELEASED,
             JOBSTARTED,
             CLOSED,
             LASTEDITBY,
             LASTEDITDT,
             ROWIDTOCHAR (ROWID)                                 ACTION
            FROM R105 A WHERE ROWID = Q_ROWID
            ORDER BY LASTEDITDT DESC;
        END IF;

        RES := 'OK  CONFIG_SHIPMENT_SEARCH';
    ELSIF IN_EVENT = 'CONFIG_SHIPMENT_UPDATE'
    THEN
        Q_ROWID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROWID');
        Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
        Q_WORKORDERNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'WORKORDERNO');
        Q_JOBNOTE1 := JSON_EXT.GET_STRING (Q_IN_DATA, 'JOBNOTE1');
        Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');
        SELECT COUNT (*) INTO Q_COUNT FROM R105 
         WHERE ROWID = Q_ROWID AND JOBNOTE1 IS NOT NULL;
        
        IF Q_COUNT = 0 THEN
            Q_ACTION_DESC := 'NULL';
        ELSE
            SELECT JOBNOTE1 INTO Q_ACTION_DESC FROM R105 WHERE ROWID = Q_ROWID;
        END IF;
        
        Q_ACTION_DESC := Q_WORKORDERNO || ';' || Q_ACTION_DESC || ' --> ' || Q_WORKORDERNO || ';' || Q_JOBNOTE1;

        UPDATE R105 SET JOBNOTE1 = Q_JOBNOTE1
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
                     'CONFIG_SHIPMENT_UPDATE',
                     Q_ACTION_DESC,
                     SYSDATE);


        RES := 'OK CONFIG_SHIPMENT_UPDATE';
    ELSE
        RES := 'NO EVENT, PLEASE CALL IT CHECK!';
        RAISE Q_EXIT;
    END IF;
    
    COMMIT;
EXCEPTION
    WHEN Q_EXIT
    THEN
        ROLLBACK;
    WHEN OTHERS
    THEN
        RES :=
            'EXCEPTION AP.CONFIG_SHIPMENT:' || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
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
                 'CONFIG_SHIPMENT',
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