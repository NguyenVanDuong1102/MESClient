CREATE OR REPLACE PROCEDURE AP.STATION_REPORT (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     CLOB,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Create by Bui Xuan Hieu 5/5/2024--------------------------
    Q_IN_DATA         JSON;
    Q_COUNT           NUMBER;
    Q_ACTION          VARCHAR2 (20 BYTE);
    Q_APP_ID          SFIS1.C_SMO_SCADA.APP_ID%TYPE;
    Q_STATION_NAME    SFIS1.C_SMO_SCADA.STATION_NAME%TYPE;
    Q_LINE_NAME       SFIS1.C_SMO_SCADA.LINE_NAME%TYPE;
    Q_PORT            SFIS1.C_SMO_SCADA.PORT%TYPE;
    Q_URL_API         SFIS1.C_SMO_SCADA.URL_API%TYPE;
    Q_FLAG            SFIS1.C_SMO_SCADA.FLAG%TYPE;
    Q_STATION_TYPE    SFIS1.C_SMO_SCADA.STATION_TYPE%TYPE;
    Q_IP              SFIS1.C_SMO_SCADA.IP%TYPE;
    Q_EMP_NO          VARCHAR2 (20 BYTE);
    Q_APPID_COMPARE   VARCHAR2 (20 BYTE);
    Q_ACTION_DESC     VARCHAR2 (1000 BYTE);
    Q_IP_CLIENT       SFISM4.R_MES_LOG.IP_CLIENT%TYPE;
    Q_EXIT            EXCEPTION;
BEGIN
    RES := 'NG';

    Q_IN_DATA := Json (IN_DATA);

    OPEN RES_TABLE FOR
        SELECT 'STATION_REPORT NO TABLE RETURN' MESSAGE FROM DUAL;

    IF IN_EVENT = 'SEARCH'
    THEN
        Q_ACTION := JSON_EXT.Get_string (Q_IN_DATA, 'ACTION');

        IF Q_ACTION = 'FIND_ALL'
        THEN
            OPEN RES_TABLE FOR
                SELECT IP,
                       STATION_NAME,
                       LINE_NAME         LINE,
                       'SFC Station'     TYPE
                  FROM SFCCONFIG.C_GW28_CONFIG
                 WHERE IP LIKE '10.220.1%'
                UNION
                SELECT STATIONDESC        IP,
                       EVENTPOINT         STATION_NAME,
                       PRODUCTIONLINE     LINE,
                       'SFC to PCAS '     TYPE
                  FROM SFCSTATIONMAIN
                 WHERE STATIONDESC LIKE '10.220.1%'
                UNION
                SELECT IP,
                       STATION_NAME,
                       LINE_NAME         LINE,
                       'SFC Station'     TYPE
                  FROM SFIS1.C_SMO_SCADA
                UNION
                SELECT IP,
                       STATION_NAME,
                       LINE_NAME         LINE,
                       'APS Station'     TYPE
                  FROM MES1.C_GW28_CONFIG@BTSGZAPS
                 WHERE IP LIKE '10.220.1%'
                 UNION
                SELECT IP,
                       STATION_NAME,
                       LINE_NAME         LINE,
                       'APS Station'     TYPE
                  FROM MES1.C_SMO_SCADA@BTSGZAPS;

            RES := 'OK SEARCH ALL STATION';
        ELSIF Q_ACTION = 'FIND_ONE'
        THEN
            Q_IP := JSON_EXT.Get_string (Q_IN_DATA, 'IP');

            OPEN RES_TABLE FOR
                SELECT IP,
                       ''                MAC,
                       STATION_NAME,
                       LINE_NAME         LINE,
                       STATION_NO,
                       TERMINAL_TYPE,
                       URL_API,
                       'SFC Station'     TYPE
                  FROM SFCCONFIG.C_GW28_CONFIG
                 WHERE IP LIKE '10.220.1%' AND IP = Q_IP
                UNION
                SELECT STATIONDESC                           IP,
                       MACADDRESS                            MAC,
                       EVENTPOINT                            STATION_NAME,
                       PRODUCTIONLINE                        LINE,
                       ''                                    STATION_NO,
                       'EFOXPROGRAM'                         TERMINAL_TYPE,
                       'HTTP://10.220.7.115:8080/MESAPI'     URL_API,
                       'SFC to PCAS '                        TYPE
                  FROM SFCSTATIONMAIN
                 WHERE STATIONDESC LIKE '10.220.1%' AND STATIONDESC = Q_IP
                UNION
                SELECT IP,
                       ''                MAC,
                       STATION_NAME,
                       LINE_NAME         LINE,
                       STATION_NO,
                       'CMC'             TERMINAL_TYPE,
                       ''                URL_API,
                       'APS Station'     TYPE
                  FROM MES1.C_GW28_CONFIG@BTSGZAPS
                 WHERE IP LIKE '10.220.1%' AND IP = Q_IP
                 UNION
                SELECT IP,
                       ''                MAC,
                       STATION_NAME,
                       LINE_NAME         LINE,
                       IP STATION_NO,
                       'CMC'             TERMINAL_TYPE,
                       ''                URL_API,
                       'APS Station'     TYPE
                       FROM MES1.C_SMO_SCADA@BTSGZAPS where IP = Q_IP;

            RES := 'OK SEARCH IP';
        ELSIF Q_ACTION = 'FIND_SUGGEST'
        THEN
            OPEN RES_TABLE FOR SELECT APP_ID,
                                      LINE_NAME,
                                      STATION_NAME,
                                      IP,
                                      STATION_TYPE
                                 FROM SFIS1.C_SMO_SCADA
                                WHERE IP LIKE '10.220%'
                               UNION
                               SELECT APP_ID,
                                      LINE_NAME,
                                      STATION_NAME,
                                      IP,
                                      STATION_TYPE
                                FROM MES1.C_SMO_SCADA@BTSGZAPS
                                WHERE IP LIKE '10.220%'
                               UNION
                               SELECT ''     APP_ID,
                                      LINE_NAME,
                                      STATION_NAME,
                                      IP,
                                      '' STATION_TYPE
                                 FROM c_gw28_config
                                WHERE IP LIKE '10.220%'
                               UNION
                               SELECT ''     APP_ID,
                                      LINE_NAME,
                                      STATION_NAME,
                                      IP,
                                      '' STATION_TYPE
                                 FROM mes1.c_gw28_config@BTSGZAPS
                                WHERE IP LIKE '10.220%'
                               UNION
                               SELECT ''                 APP_ID,
                                      PRODUCTIONLINE     LINE_NAME,
                                      EVENTPOINT         STATION_NAME,
                                      STATIONDESC        IP,
                                      '' STATION_TYPE
                                 FROM SFCSTATIONMAIN
                                WHERE EVENTPOINT IN ('BOXLABEL',
                                                     'LABELPRINT',
                                                     'CARTON',
                                                     'LINE');

            RES := 'OK SEARCH IP';
        END IF;
    ELSIF IN_EVENT = 'GET_INFOR_IP'
    THEN
        Q_IP := JSON_EXT.Get_string (Q_IN_DATA, 'IP');
        --SELECT Count(*) INTO Q_COUNT FROM SFIS1.C_SMO_SCADA WHERE IP = Q_IP;
        --IF Q_COUNT > 0 THEN
        --    OPEN RES_TABLE FOR SELECT * FROM SFIS1.C_SMO_SCADA WHERE IP = Q_IP;
        --ELSE
            
        --END IF;
        OPEN RES_TABLE FOR SELECT * FROM SFIS1.C_SMO_SCADA WHERE IP = Q_IP;
        RES:='OK GET INFOR FROM IP';
    ELSIF IN_EVENT = 'MODIFY_DATA'
    THEN
        Q_APP_ID := JSON_EXT.Get_string (Q_IN_DATA, 'APP_ID');
        Q_LINE_NAME := JSON_EXT.Get_string (Q_IN_DATA, 'LINE_NAME');
        Q_STATION_NAME := JSON_EXT.Get_string (Q_IN_DATA, 'STATION_NAME');
        Q_IP := JSON_EXT.Get_string (Q_IN_DATA, 'IP');
        Q_PORT := JSON_EXT.Get_string (Q_IN_DATA, 'PORT');
        Q_STATION_TYPE := JSON_EXT.Get_string (Q_IN_DATA, 'STATION_TYPE');
        Q_FLAG := JSON_EXT.Get_string (Q_IN_DATA, 'FLAG');
        Q_URL_API := JSON_EXT.Get_string (Q_IN_DATA, 'URL_API');
        Q_ACTION := JSON_EXT.Get_string (Q_IN_DATA, 'ACTION');

        Q_EMP_NO := JSON_EXT.Get_string (Q_IN_DATA, 'EMP_NO');
        Q_IP_CLIENT := JSON_EXT.Get_string (Q_IN_DATA, 'IP_CLIENT');

        IF Q_ACTION = 'ADD'
        THEN
            SELECT COUNT (*)
              INTO Q_COUNT
              FROM SFIS1.C_SMO_SCADA
             WHERE IP = Q_IP;

            IF Q_COUNT > 0
            THEN
                RES := 'NG - IP HAS EXISTED IN SYSTEM, CANNOT ADD';
                RAISE Q_EXIT;
            ELSE
                INSERT INTO SFIS1.C_SMO_SCADA
                     VALUES (Q_APP_ID,
                             Q_LINE_NAME,
                             Q_STATION_NAME,
                             Q_IP,
                             Q_PORT,
                             'AP.SMO_SCADA',
                             Q_STATION_TYPE,
                             Q_FLAG,
                             Q_URL_API,
                             Q_ACTION,
                             Q_EMP_NO,
                             SYSDATE);

                INSERT INTO SFISM4.R_MES_LOG
                         VALUES (
                                    Q_EMP_NO,
                                    'SMO_SCADA',
                                    Q_IP_CLIENT,
                                    'ADD_STATION_BY_WEB',
                                       Q_APP_ID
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
        ELSIF Q_ACTION = 'CHANGE'
        THEN
            SELECT COUNT (*)
              INTO Q_COUNT
              FROM SFIS1.C_SMO_SCADA
             WHERE IP = Q_IP;

            IF Q_COUNT = 0
            THEN
                RES := 'NG - IP HAS NOT EXISTED IN SYSTEM, CANNOT CHANGE';
                RAISE Q_EXIT;
            ELSE
                SELECT DECODE (APP_ID, Q_APP_ID, 'SAME APP_ID', 'NOT SAME')
                  INTO Q_APPID_COMPARE
                  FROM SFIS1.C_SMO_SCADA
                 WHERE IP = Q_IP;

                IF Q_APPID_COMPARE = 'SAME APP_ID'
                THEN
                    SELECT    APP_ID
                           || '--'
                           || LINE_NAME
                           || '--'
                           || STATION_NAME
                           || '--'
                           || IP
                           || '--'
                           || PORT
                           || '--'
                           || STATION_TYPE
                           || ' ==> '
                           || Q_APP_ID
                           || '--'
                           || Q_LINE_NAME
                           || '--'
                           || Q_STATION_NAME
                           || '--'
                           || Q_IP
                           || '--'
                           || Q_PORT
                           || '--'
                           || Q_STATION_TYPE
                      INTO Q_ACTION_DESC
                      FROM SFIS1.C_SMO_SCADA
                     WHERE IP = Q_IP;

                    UPDATE SFIS1.C_SMO_SCADA
                       SET ACTION = 'CHANGE',
                           LINE_NAME = Q_LINE_NAME,
                           STATION_NAME = Q_STATION_NAME,
                           PORT = Q_PORT,
                           STATION_TYPE = Q_STATION_TYPE,
                           FLAG = Q_FLAG,
                           URL_API = Q_URL_API
                     WHERE IP = Q_IP;



                    INSERT INTO SFISM4.R_MES_LOG
                         VALUES (Q_EMP_NO,
                                 'SMO_SCADA',
                                 Q_IP_CLIENT,
                                 'CHANGE_STATION_BY_WEB',
                                 Q_ACTION_DESC,
                                 SYSDATE);
                ELSE
                    RES := 'NG - APP_ID NOT MATCH, CANNOT CHANGE!!';
                    RAISE Q_EXIT;
                END IF;
            END IF;
        ELSIF Q_ACTION = 'REMOVE'
        THEN
            SELECT COUNT (*)
              INTO Q_COUNT
              FROM SFIS1.C_SMO_SCADA
             WHERE IP = Q_IP;

            IF Q_COUNT = 0
            THEN
                RES := 'NG - IP HAS NOT EXISTED IN SYSTEM, CANNOT REMOVE';
                RAISE Q_EXIT;
            ELSE
                UPDATE SFIS1.C_SMO_SCADA
                   SET ACTION = 'REMOVE'
                 WHERE IP = Q_IP;

                INSERT INTO SFISM4.R_MES_LOG
                         VALUES (
                                    Q_EMP_NO,
                                    'SMO_SCADA',
                                    Q_IP_CLIENT,
                                    'REMOVE_STATION_BY_WEB',
                                       Q_APP_ID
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
    END IF;

    COMMIT;
EXCEPTION
    WHEN Q_EXIT
    THEN
        ROLLBACK;
    WHEN OTHERS
    THEN
        RES :=
               'EXCEPTION AP.STATION_REPORT:'
            || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;

        ROLLBACK;
END;