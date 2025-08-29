CREATE OR REPLACE PROCEDURE MES1.SMT_CONFIG_CMC (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     CLOB,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Create by Bui Xuan Hieu 10/3/2025--------------------------
    Q_IN_DATA         JSON;
    Q_COUNT           NUMBER;
    Q_ACTION          VARCHAR2 (20 BYTE);
    H_DEPT            MES1.C_EMP.DPT_NAME%TYPE;
    Q_SCADA_ID          MES1.C_GW28_CONFIG.SCADA_ID%TYPE;
    Q_STATION_NAME    MES1.C_GW28_CONFIG.STATION_NAME%TYPE;
    Q_LINE_NAME       MES1.C_GW28_CONFIG.LINE_NAME%TYPE;
    Q_PORT            MES1.C_GW28_CONFIG.PORT%TYPE;
    Q_URL_API         MES1.C_GW28_CONFIG.URL_API%TYPE;
    Q_FLAG            MES1.C_GW28_CONFIG.FLAG%TYPE;
    Q_STATION_TYPE    MES1.C_GW28_CONFIG.STATION_TYPE%TYPE;
    Q_SP_NAME         MES1.C_GW28_CONFIG.SP_NAME%TYPE;
    Q_IP              VARCHAR2 (200 BYTE);   
    H_DATA_TEST       VARCHAR2 (200 BYTE);   
    Q_EMP_NO          VARCHAR2 (20 BYTE);
    Q_APPID_COMPARE   VARCHAR2 (20 BYTE);
    Q_ACTION_DESC     VARCHAR2 (1000 BYTE);
    Q_IP_CLIENT       MES4.R_MES_LOG.IP_CLIENT%TYPE;
    Q_EXIT            EXCEPTION;
BEGIN
    RES := 'NG';

    Q_IN_DATA := Json (IN_DATA);

    OPEN RES_TABLE FOR
        SELECT 'SMT_CONFIG_CMC NO TABLE RETURN' MESSAGE FROM DUAL;

    IF IN_EVENT = 'SEARCH'
    THEN
        Q_ACTION := JSON_EXT.Get_string (Q_IN_DATA, 'ACTION');

        IF Q_ACTION = 'FIND_ALL'
        THEN
            OPEN RES_TABLE FOR
                SELECT ROWIDTOCHAR(ROWID) ACTION,SCADA_ID, STATION_NO, LINE_NAME, STATION_NAME, POINT_CODE, IP, SP_NAME, DECODE (LANGUAGE_FLAG,
                                 '0', 'NORMAL',
                                 '1', 'ADD',
                                 '2', 'CHANGE',
                                 '3', 'REMOVE',
                                 '4', 'DELETED',
                                 'UNKNOWN')    STATUS, EDIT_EMP, TO_CHAR(EDIT_TIME,'YYYY/MM/DD HH24:MI:SS') EDIT_TIME FROM MES1.C_GW28_CONFIG A;
            RES := 'OK SEARCH ALL STATION';
        ELSIF Q_ACTION = 'FIND_ONE'
        THEN
            Q_IP := JSON_EXT.Get_string (Q_IN_DATA, 'IP');

            OPEN RES_TABLE FOR
                SELECT ROWIDTOCHAR(ROWID) ACTION,SCADA_ID APP_ID, STATION_NO, LINE_NAME, STATION_NAME, POINT_CODE, IP, SP_NAME, DECODE (LANGUAGE_FLAG,
                                 '0', 'NORMAL',
                                 '1', 'ADD',
                                 '2', 'CHANGE',
                                 '3', 'REMOVE',
                                 '4', 'DELETED',
                                 'UNKNOWN')    STATUS, EDIT_EMP, TO_CHAR(EDIT_TIME,'YYYY/MM/DD HH24:MI:SS') EDIT_TIME
                FROM MES1.C_GW28_CONFIG A 
                where IP = Q_IP OR ROWID = Q_IP;

            RES := 'OK SEARCH IP';
        ELSIF Q_ACTION = 'FIND_SUGGEST'
        THEN
            OPEN RES_TABLE FOR SELECT SCADA_ID APP_ID,
                                      LINE_NAME,
                                      STATION_NAME,
                                      IP,
                                      SP_NAME
                                 FROM MES1.C_GW28_CONFIG
                                WHERE IP LIKE '10.%';
            RES := 'OK SEARCH IP';
        END IF;    
    ELSIF IN_EVENT = 'MODIFY_DATA'
    THEN
        Q_SCADA_ID := JSON_EXT.Get_string (Q_IN_DATA, 'APP_ID');
        Q_LINE_NAME := JSON_EXT.Get_string (Q_IN_DATA, 'LINE_NAME');
        Q_STATION_NAME := JSON_EXT.Get_string (Q_IN_DATA, 'STATION_NAME');
        Q_IP := JSON_EXT.Get_string (Q_IN_DATA, 'IP');
        Q_SP_NAME   := JSON_EXT.Get_string (Q_IN_DATA, 'SP_NAME');
        Q_ACTION := JSON_EXT.Get_string (Q_IN_DATA, 'ACTION');

        Q_EMP_NO := JSON_EXT.Get_string (Q_IN_DATA, 'EMP_NO');
        Q_IP_CLIENT := JSON_EXT.Get_string (Q_IN_DATA, 'IP_CLIENT');
        
        /*
        this function just apply for IT
        */
        SELECT DPT_NAME INTO H_DEPT FROM MES1.C_EMP where EMP_NO = Q_EMP_NO;
        
        IF H_DEPT NOT IN ('IT','ADMIN') AND Q_ACTION IN ('ADD','REMOVE','CHANGE') THEN
            RES := 'NG - YOU ARE NOT IT/ADMIN, CANNOT ADD/CHANGE/REMOVE';
            RAISE Q_EXIT;
        END IF;
        
        IF Q_ACTION = 'ADD'
        THEN
            SELECT COUNT (*)
              INTO Q_COUNT
              FROM  MES1.C_GW28_CONFIG
             WHERE IP = Q_IP;

            IF Q_COUNT > 0
            THEN
                RES := 'NG - IP HAS EXISTED IN SYSTEM, CANNOT ADD';
                RAISE Q_EXIT;
            ELSE
                INSERT INTO MES1.C_GW28_CONFIG(SCADA_ID, STATION_NO, LINE_NAME, STATION_NAME, POINT_CODE, IP, SP_NAME,LANGUAGE_FLAG,EDIT_EMP,EDIT_TIME)
                     VALUES (Q_SCADA_ID,
                            'CMC'||RIGHT(Q_IP,7),
                             Q_LINE_NAME,
                             Q_STATION_NAME,
                             0,
                             Q_IP,
                             Q_SP_NAME,
                             '1',
                             Q_EMP_NO,
                             SYSDATE);

                INSERT INTO MES4.R_MES_LOG
                         VALUES (
                                    Q_EMP_NO,
                                    'MES_SCADA',
                                    Q_IP_CLIENT,
                                    'ADD_STATION_BY_WEB',
                                       Q_SCADA_ID
                                    || '--'
                                    || Q_LINE_NAME
                                    || '--'
                                    || Q_STATION_NAME
                                    || '--'
                                    || Q_IP
                                    || '--'
                                    || 'CMC'||RIGHT(Q_IP,7)
                                    || '--'
                                    || Q_SP_NAME,
                                    SYSDATE);
            END IF;
        ELSIF Q_ACTION = 'CHANGE'
        THEN
            SELECT COUNT (*)
              INTO Q_COUNT
              FROM MES1.C_GW28_CONFIG
             WHERE IP = Q_IP;

            IF Q_COUNT = 0
            THEN
                RES := 'NG - IP HAS NOT EXISTED IN SYSTEM, CANNOT CHANGE';
                RAISE Q_EXIT;
            ELSE
                
                SELECT    SCADA_ID
                       || '--'
                       || LINE_NAME
                       || '--'
                       || STATION_NAME
                       || '--'
                       || IP
                       || '--'
                       || SP_NAME
                       || '--'
                       || LANGUAGE_FLAG
                       || ' ==> '
                       || Q_SCADA_ID
                       || '--'
                       || Q_LINE_NAME
                       || '--'
                       || Q_STATION_NAME
                       || '--'
                       || Q_IP
                       || '--'
                       || Q_SP_NAME
                       || '--'
                       || '2'
                  INTO Q_ACTION_DESC
                  FROM MES1.C_GW28_CONFIG
                 WHERE IP = Q_IP;
                    
                --check SCADA_ID running or not
                /*
                IF running: Update ACTION column   (program will auto update)
                IF not running: Update data by IP   (update immediately)
                */
                SELECT COUNT(*) INTO Q_COUNT FROM MES4.R_SYSTEM_LOG_T where ACTION_TYPE = 'RUNNING' AND PRG_NAME = 'MES_SCADA'
                    AND EMP_NO = Q_SCADA_ID;
                    IF Q_COUNT > 0 THEN
                        UPDATE MES1.C_GW28_CONFIG
                           SET LANGUAGE_FLAG = '2',
                               LINE_NAME = Q_LINE_NAME,
                               STATION_NAME = Q_STATION_NAME,
                               SP_NAME = Q_SP_NAME
                         WHERE IP = Q_IP;
                    ELSE
                        UPDATE MES1.C_GW28_CONFIG
                           SET LANGUAGE_FLAG = '0',
                               LINE_NAME = Q_LINE_NAME,
                               STATION_NAME = Q_STATION_NAME,
                               SP_NAME = Q_SP_NAME
                         WHERE IP = Q_IP;
                    END IF;


                    INSERT INTO MES4.R_MES_LOG
                         VALUES (Q_EMP_NO,
                                 'MES_SCADA',
                                 Q_IP_CLIENT,
                                 'CHANGE_STATION_BY_WEB',
                                 Q_ACTION_DESC,
                                 SYSDATE);
            END IF;
        ELSIF Q_ACTION = 'REMOVE'
        THEN
            SELECT COUNT (*)
              INTO Q_COUNT
              FROM MES1.C_GW28_CONFIG
             WHERE IP = Q_IP;

            IF Q_COUNT = 0
            THEN
                RES := 'NG - IP HAS NOT EXISTED IN SYSTEM, CANNOT REMOVE';
                RAISE Q_EXIT;
            ELSE
                --check SCADA_ID running or not
                /*
                IF running: Update LANGUAGE_FLAG column   (program will auto REMOVE)
                IF not running: delete data by IP   (delete immediately)
                */
                SELECT COUNT(*) INTO Q_COUNT FROM MES4.R_SYSTEM_LOG_T where ACTION_TYPE = 'RUNNING' AND PRG_NAME = 'MES_SCADA'
                AND EMP_NO = Q_SCADA_ID;
                IF Q_COUNT > 0 THEN
                    UPDATE MES1.C_GW28_CONFIG
                       SET LANGUAGE_FLAG = '3'
                     WHERE IP = Q_IP;
                ELSE
                    DELETE FROM MES1.C_GW28_CONFIG WHERE IP = Q_IP;
                END IF; 

                INSERT INTO MES4.R_MES_LOG
                         VALUES (
                                    Q_EMP_NO,
                                    'MES_SCADA',
                                    Q_IP_CLIENT,
                                    'REMOVE_STATION_BY_WEB',
                                       Q_SCADA_ID
                                    || '--'
                                    || Q_LINE_NAME
                                    || '--'
                                    || Q_STATION_NAME
                                    || '--'
                                    || Q_IP
                                    || '--'
                                    || Q_PORT
                                    || '--'
                                    || Q_STATION_TYPE,
                                    SYSDATE);
            END IF;
        END IF;
    
        RES := 'OK ' || Q_ACTION || ' IP(' || Q_IP || ') Successfully!!!';
    ELSIF   IN_EVENT = 'TEST'  
    THEN
        --H_DATA_TEST := JSON_VALUE(Q_IN_DATA, '$.KEY_1');
        RES:='Data:'||H_DATA_TEST;
    END IF;

    COMMIT;
EXCEPTION
    WHEN Q_EXIT
    THEN
        ROLLBACK;
    WHEN OTHERS
    THEN
        RES :=
               'EXCEPTION MES1.SMT_CONFIG_CMC:'
            || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;

        ROLLBACK;
END;
/