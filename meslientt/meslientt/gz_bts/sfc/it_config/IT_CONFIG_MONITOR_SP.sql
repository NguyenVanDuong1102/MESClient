/* Formatted on 22/04/2024 6:34:21 CH (QP5 v5.391) */
CREATE OR REPLACE PROCEDURE MES1.IT_CONFIG_MONITOR_SP (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     VARCHAR2,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Create by Oliver 2023/12/06--------------------------
    T_COUNT          NUMBER;
    T_ACTION         VARCHAR2 (20 BYTE);
    T_ROWID          VARCHAR2 (20 BYTE);
    T_EMP_NO         VARCHAR2 (20 BYTE);
    T_BU             VARCHAR2 (50 BYTE);
    T_FACTORY        VARCHAR2 (50 BYTE);
    T_SYSTEM_TYPE    VARCHAR2 (50 BYTE);
    T_PHYSICAL_IP    VARCHAR2 (50 BYTE);
    T_SERVER_IP      VARCHAR2 (50 BYTE);
    T_SERVER_NAME    VARCHAR2 (50 BYTE);
    T_FLAG           VARCHAR2 (50 BYTE);
    T_PORT_RDP       VARCHAR2 (50 BYTE);
    T_CHECK_PING     VARCHAR2 (1 BYTE);
    T_CHECK_TELNET   VARCHAR2 (300 BYTE);
    T_USERNAME       VARCHAR2 (50 BYTE);
    T_PASSWORD       VARCHAR2 (100 BYTE);
    T_OS             VARCHAR2 (50 BYTE);
    T_CPU            VARCHAR2 (50 BYTE);
    T_RAM            VARCHAR2 (50 BYTE);
    T_OWNER          VARCHAR2 (50 BYTE);
    T_LEADER         VARCHAR2 (50 BYTE);
    T_MANAGER        VARCHAR2 (50 BYTE);
    T_EDIT_EMP       VARCHAR2 (50 BYTE);
    T_EDIT_TIME      DATE;
    T_APP_NAME       VARCHAR2 (200 BYTE);
    T_APP_PATH       VARCHAR2 (500 BYTE);
    T_APP_TYPE       VARCHAR2 (20 BYTE);
    T_MAIL_TO        VARCHAR2 (1000 BYTE);
    T_MAIL_CC        VARCHAR2 (1000 BYTE);
    T_MAIL_BCC       VARCHAR2 (1000 BYTE);
    Q_IP_CLIENT      VARCHAR2 (25 BYTE);
    Q_EMP_NO         VARCHAR2 (20 BYTE);
    Q_ACTION_DESC    MES4.R_MES_LOG.ACTION_DESC%TYPE;
    Q_ACTION_TYPE    MES4.R_MES_LOG.ACTION_TYPE%TYPE;
    T_IN_DATA        JSON;
    T_EXIT           EXCEPTION;
BEGIN
    RES := 'NG';
    T_IN_DATA := JSON (IN_DATA);

    OPEN RES_TABLE FOR SELECT 'NO TABLE RETURN' MESSAGE FROM DUAL;

    IF IN_EVENT = 'MONITOR_SERVERS_SEARCH'
    THEN
        T_ACTION := json_ext.get_string (T_IN_DATA, 'ACTION');

        IF T_ACTION = 'ALL'
        THEN
            OPEN RES_TABLE FOR   SELECT BU,
                                        FACTORY,
                                        SYSTEM_TYPE,
                                        PHYSICAL_IP,
                                        SERVER_IP,
                                        SERVER_NAME,
                                        FLAG,
                                        PORT_RDP,
                                        CHECK_PING,
                                        CHECK_TELNET,
                                        USERNAME,
                                        PASSWORD,
                                        OS,
                                        CPU,
                                        RAM,
                                        OWNER,
                                        LEADER,
                                        MANAGER,
                                        EDIT_EMP,
                                        EDIT_TIME,
                                        ROWIDTOCHAR (ROWID)     ACTION
                                   FROM MES1.C_MHS_CONFIG_SERVER
                               ORDER BY SERVER_IP;

            RES := 'OK LOAD ALL';
        END IF;

        IF T_ACTION = 'ROWID'
        THEN
            T_ROWID := json_ext.get_string (T_IN_DATA, 'ITEM');
            RES := 'OK LOAD ROWID';

            OPEN RES_TABLE FOR   SELECT BU,
                                        FACTORY,
                                        SYSTEM_TYPE,
                                        PHYSICAL_IP,
                                        SERVER_IP,
                                        SERVER_NAME,
                                        FLAG,
                                        PORT_RDP,
                                        CHECK_PING,
                                        CHECK_TELNET,
                                        OS,
                                        USERNAME,
                                        PASSWORD,
                                        CPU,
                                        RAM,
                                        OWNER,
                                        LEADER,
                                        MANAGER,
                                        EDIT_EMP,
                                        EDIT_TIME,
                                        ROWIDTOCHAR (ROWID)     ACTION
                                   FROM MES1.C_MHS_CONFIG_SERVER
                                  WHERE ROWID = T_ROWID
                               ORDER BY SERVER_IP;
        END IF;
    END IF;

    IF IN_EVENT = 'MONITOR_SERVERS_INSERT'
    THEN
        T_BU := json_ext.get_string (T_IN_DATA, 'BU');
        T_FACTORY := json_ext.get_string (T_IN_DATA, 'FACTORY');
        T_SYSTEM_TYPE := json_ext.get_string (T_IN_DATA, 'SYSTEM_TYPE');
        T_PHYSICAL_IP := json_ext.get_string (T_IN_DATA, 'PHYSICAL_IP');
        T_SERVER_IP := json_ext.get_string (T_IN_DATA, 'SERVER_IP');
        T_SERVER_NAME := json_ext.get_string (T_IN_DATA, 'SERVER_NAME');
        T_FLAG := json_ext.get_string (T_IN_DATA, 'FLAG');
        T_PORT_RDP := json_ext.get_string (T_IN_DATA, 'PORT_RDP');
        T_CHECK_PING := json_ext.get_string (T_IN_DATA, 'CHECK_PING');
        T_CHECK_TELNET := json_ext.get_string (T_IN_DATA, 'CHECK_TELNET');
        T_OS := json_ext.get_string (T_IN_DATA, 'OS');
        T_USERNAME := json_ext.get_string (T_IN_DATA, 'USERNAME');
        T_PASSWORD := json_ext.get_string (T_IN_DATA, 'PASSWORD');
        T_CPU := json_ext.get_string (T_IN_DATA, 'CPU');
        T_RAM := json_ext.get_string (T_IN_DATA, 'RAM');
        T_OWNER := json_ext.get_string (T_IN_DATA, 'OWNER');
        T_LEADER := json_ext.get_string (T_IN_DATA, 'LEADER');
        T_MANAGER := json_ext.get_string (T_IN_DATA, 'MANAGER');
        T_EDIT_EMP := json_ext.get_string (T_IN_DATA, 'EDIT_EMP');

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES1.C_MHS_CONFIG_SERVER
         WHERE SERVER_IP = T_SERVER_IP;

        IF T_COUNT > 0
        THEN
            RES :=
                'The server_ip is already set up. Can not setup this server_ip!';
            RAISE T_EXIT;
        ELSE
            Q_IP_CLIENT := JSON_EXT.GET_STRING (T_IN_DATA, 'IP_CLIENT');
            Q_EMP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'EMP_NO');
            Q_ACTION_TYPE := 'MONITOR_SERVERS_INSERT';
            Q_ACTION_DESC := 'ADD =>';

            INSERT INTO MES1.C_MHS_CONFIG_SERVER (BU,
                                                  FACTORY,
                                                  SYSTEM_TYPE,
                                                  PHYSICAL_IP,
                                                  SERVER_IP,
                                                  SERVER_NAME,
                                                  FLAG,
                                                  PORT_RDP,
                                                  CHECK_PING,
                                                  CHECK_TELNET,
                                                  OS,
                                                  USERNAME,
                                                  PASSWORD,
                                                  CPU,
                                                  RAM,
                                                  OWNER,
                                                  LEADER,
                                                  MANAGER,
                                                  EDIT_EMP,
                                                  EDIT_TIME)
                 VALUES (T_BU,
                         T_FACTORY,
                         T_SYSTEM_TYPE,
                         T_PHYSICAL_IP,
                         T_SERVER_IP,
                         T_SERVER_NAME,
                         T_PORT_RDP,
                         T_FLAG,
                         T_CHECK_PING,
                         T_CHECK_TELNET,
                         T_OS,
                         T_USERNAME,
                         T_PASSWORD,
                         T_CPU,
                         T_RAM,
                         T_OWNER,
                         T_LEADER,
                         T_MANAGER,
                         T_EDIT_EMP,
                         T_EDIT_TIME);

            /* insert log */
            SELECT    Q_ACTION_DESC
                   || BU
                   || ','
                   || FACTORY
                   || ','
                   || SYSTEM_TYPE
                   || ','
                   || PHYSICAL_IP
                   || ','
                   || SERVER_IP
                   || ','
                   || SERVER_NAME
                   || ','
                   || FLAG
                   || ','
                   || PORT_RDP
                   || ','
                   || CHECK_PING
                   || ','
                   || CHECK_TELNET
                   || ','
                   || USERNAME
                   || ','
                   || PASSWORD
                   || ','
                   || OS
                   || ','
                   || CPU
                   || ','
                   || RAM
                   || ','
                   || OWNER
                   || ','
                   || LEADER
                   || ','
                   || MANAGER
              INTO Q_ACTION_DESC
              FROM MES1.C_MHS_CONFIG_SERVER
             WHERE SERVER_IP = T_SERVER_IP;

            INSERT INTO MES4.R_MES_LOG (EMP_NO,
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

            RES := 'OK ADD';
        END IF;
    END IF;

    IF IN_EVENT = 'MONITOR_SERVERS_UPDATE'
    THEN
        T_ROWID := json_ext.get_string (T_IN_DATA, 'ROWID');
        T_EMP_NO := json_ext.get_string (T_IN_DATA, 'EDIT_EMP');
        T_BU := json_ext.get_string (T_IN_DATA, 'BU');
        T_FACTORY := json_ext.get_string (T_IN_DATA, 'FACTORY');
        T_SYSTEM_TYPE := json_ext.get_string (T_IN_DATA, 'SYSTEM_TYPE');
        T_PHYSICAL_IP := json_ext.get_string (T_IN_DATA, 'PHYSICAL_IP');
        T_SERVER_IP := json_ext.get_string (T_IN_DATA, 'SERVER_IP');
        T_SERVER_NAME := json_ext.get_string (T_IN_DATA, 'SERVER_NAME');
        T_FLAG := json_ext.get_string (T_IN_DATA, 'FLAG');
        T_PORT_RDP := json_ext.get_string (T_IN_DATA, 'PORT_RDP');
        T_CHECK_PING := json_ext.get_string (T_IN_DATA, 'CHECK_PING');
        T_CHECK_TELNET := json_ext.get_string (T_IN_DATA, 'CHECK_TELNET');
        T_OS := json_ext.get_string (T_IN_DATA, 'OS');
        T_USERNAME := json_ext.get_string (T_IN_DATA, 'USERNAME');
        T_PASSWORD := json_ext.get_string (T_IN_DATA, 'PASSWORD');
        T_CPU := json_ext.get_string (T_IN_DATA, 'CPU');
        T_RAM := json_ext.get_string (T_IN_DATA, 'RAM');
        T_OWNER := json_ext.get_string (T_IN_DATA, 'OWNER');
        T_LEADER := json_ext.get_string (T_IN_DATA, 'LEADER');
        T_MANAGER := json_ext.get_string (T_IN_DATA, 'MANAGER');
        T_EDIT_EMP := json_ext.get_string (T_IN_DATA, 'EDIT_EMP');
        T_EDIT_TIME := json_ext.get_string (T_IN_DATA, 'EDIT_TIME');

        Q_IP_CLIENT := JSON_EXT.GET_STRING (T_IN_DATA, 'IP_CLIENT');
        Q_EMP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'EMP_NO');
        Q_ACTION_TYPE := 'MONITOR_SERVERS_UPDATE';
        Q_ACTION_DESC := 'FROM =>';

        SELECT    Q_ACTION_DESC
               || BU
               || ','
               || FACTORY
               || ','
               || SYSTEM_TYPE
               || ','
               || PHYSICAL_IP
               || ','
               || SERVER_IP
               || ','
               || SERVER_NAME
               || ','
               || FLAG
               || ','
               || PORT_RDP
               || ','
               || CHECK_PING
               || ','
               || CHECK_TELNET
               || ','
               || USERNAME
               || ','
               || PASSWORD
               || ','
               || OS
               || ','
               || CPU
               || ','
               || RAM
               || ','
               || OWNER
               || ','
               || LEADER
               || ','
               || MANAGER
          INTO Q_ACTION_DESC
          FROM MES1.C_MHS_CONFIG_SERVER
         WHERE ROWID = T_ROWID;

        UPDATE MES1.C_MHS_CONFIG_SERVER
           SET BU = T_BU,
               FACTORY = T_FACTORY,
               SYSTEM_TYPE = T_SYSTEM_TYPE,
               PHYSICAL_IP = T_PHYSICAL_IP,
               SERVER_IP = T_SERVER_IP,
               SERVER_NAME = T_SERVER_NAME,
               FLAG = T_FLAG,
               PORT_RDP = T_PORT_RDP,
               CHECK_PING = T_CHECK_PING,
               CHECK_TELNET = T_CHECK_TELNET,
               OS = T_OS,
               CPU = T_CPU,
               RAM = T_RAM,
               OWNER = T_OWNER,
               LEADER = T_LEADER,
               MANAGER = T_MANAGER,
               EDIT_EMP = T_EDIT_EMP,
               EDIT_TIME = T_EDIT_TIME
         WHERE ROWID = T_ROWID;

        SELECT    Q_ACTION_DESC
               || '||To =>'
               || BU
               || ','
               || FACTORY
               || ','
               || SYSTEM_TYPE
               || ','
               || PHYSICAL_IP
               || ','
               || SERVER_IP
               || ','
               || SERVER_NAME
               || ','
               || FLAG
               || ','
               || PORT_RDP
               || ','
               || CHECK_PING
               || ','
               || CHECK_TELNET
               || ','
               || USERNAME
               || ','
               || PASSWORD
               || ','
               || OS
               || ','
               || CPU
               || ','
               || RAM
               || ','
               || OWNER
               || ','
               || LEADER
               || ','
               || MANAGER
          INTO Q_ACTION_DESC
          FROM MES1.C_MHS_CONFIG_SERVER
         WHERE ROWID = T_ROWID;

        INSERT INTO MES4.R_MES_LOG (EMP_NO,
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

        RES := 'OK update successful!';
    END IF;

    IF IN_EVENT = 'MONITOR_SERVERS_DELETE'
    THEN
        T_EMP_NO := json_ext.get_string (T_IN_DATA, 'EMP_NO');
        T_ROWID := json_ext.get_string (T_IN_DATA, 'ROWID');
        Q_IP_CLIENT := JSON_EXT.GET_STRING (T_IN_DATA, 'IP_CLIENT');
        Q_ACTION_TYPE := 'MONITOR_SERVERS_DELETE';
        Q_ACTION_DESC := 'Delete =>';

        SELECT    Q_ACTION_DESC
               || BU
               || ','
               || FACTORY
               || ','
               || SYSTEM_TYPE
               || ','
               || PHYSICAL_IP
               || ','
               || SERVER_IP
               || ','
               || SERVER_NAME
               || ','
               || FLAG
               || ','
               || PORT_RDP
               || ','
               || CHECK_PING
               || ','
               || CHECK_TELNET
               || ','
               || USERNAME
               || ','
               || PASSWORD
               || ','
               || OS
               || ','
               || CPU
               || ','
               || RAM
               || ','
               || OWNER
               || ','
               || LEADER
               || ','
               || MANAGER
          INTO Q_ACTION_DESC
          FROM MES1.C_MHS_CONFIG_SERVER
         WHERE ROWID = T_ROWID;

        INSERT INTO MES4.R_MES_LOG (EMP_NO,
                                    PRG_NAME,
                                    IP_CLIENT,
                                    ACTION_TYPE,
                                    ACTION_DESC,
                                    TIME)
             VALUES (T_EMP_NO,
                     'CLOUD_MES_WEB',
                     Q_IP_CLIENT,
                     Q_ACTION_TYPE,
                     Q_ACTION_DESC,
                     SYSDATE);

        DELETE MES1.C_MHS_CONFIG_SERVER
         WHERE ROWID = T_ROWID;

        RES := 'OK delete successful!';
    END IF;

    IF IN_EVENT = 'MONITOR_SYSTEMS_SEARCH'
    THEN
        T_ACTION := json_ext.get_string (T_IN_DATA, 'ACTION');

        IF T_ACTION = 'ALL'
        THEN
            RES := 'OK LOAD ALL';

            OPEN RES_TABLE FOR SELECT SERVER_IP,
                                      APP_NAME,
                                      APP_PATH,
                                      APP_TYPE,
                                      OWNER,
                                      FLAG,
                                      MAIL_TO,
                                      MAIL_CC,
                                      MAIL_BCC,
                                      EDIT_TIME,
                                      ROWIDTOCHAR (ROWID)     ACTION
                                 FROM MES1.C_MHS_CONFIG_APP
                                WHERE APP_TYPE = 'MONITOR';
        END IF;

        IF T_ACTION = 'ROWID'
        THEN
            T_ROWID := json_ext.get_string (T_IN_DATA, 'ITEM');
            RES := 'OK LOAD ROWID';

            OPEN RES_TABLE FOR SELECT SERVER_IP,
                                      APP_NAME,
                                      APP_PATH,
                                      APP_TYPE,
                                      OWNER,
                                      FLAG,
                                      MAIL_TO,
                                      MAIL_CC,
                                      MAIL_BCC,
                                      EDIT_TIME,
                                      ROWIDTOCHAR (ROWID)     ACTION
                                 FROM MES1.C_MHS_CONFIG_APP
                                WHERE ROWID = T_ROWID;
        END IF;
    END IF;

    IF IN_EVENT = 'MONITOR_SYSTEMS_INSERT'
    THEN
        T_SERVER_IP := json_ext.get_string (T_IN_DATA, 'SERVER_IP');
        T_APP_NAME := json_ext.get_string (T_IN_DATA, 'APP_NAME');
        T_APP_PATH := json_ext.get_string (T_IN_DATA, 'APP_PATH');
        T_OWNER := json_ext.get_string (T_IN_DATA, 'OWNER');
        T_FLAG := json_ext.get_string (T_IN_DATA, 'FLAG');
        T_MAIL_TO := json_ext.get_string (T_IN_DATA, 'MAIL_TO');
        T_MAIL_CC := json_ext.get_string (T_IN_DATA, 'MAIL_CC');
        T_MAIL_BCC := json_ext.get_string (T_IN_DATA, 'MAIL_BCC');
        T_EDIT_TIME := json_ext.get_string (T_IN_DATA, 'EDIT_TIME');

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES1.C_MHS_CONFIG_APP
         WHERE SERVER_IP = T_SERVER_IP AND APP_TYPE = 'MONITOR';

        IF T_COUNT > 0
        THEN
            RES :=
                'The System in server is already config MONITOR_SYSTEM. Can not config this system name!';
            RAISE T_EXIT;
        ELSE
            Q_IP_CLIENT := JSON_EXT.GET_STRING (T_IN_DATA, 'IP_CLIENT');
            T_EMP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'EMP_NO');
            Q_ACTION_TYPE := 'MONITOR_SYSTEMS_INSERT';
            Q_ACTION_DESC := 'ADD =>';

            INSERT INTO MES1.C_MHS_CONFIG_APP (SERVER_IP,
                                               APP_NAME,
                                               APP_PATH,
                                               APP_TYPE,
                                               OWNER,
                                               FLAG,
                                               MAIL_TO,
                                               MAIL_CC,
                                               MAIL_BCC,
                                               EDIT_TIME)
                 VALUES (T_SERVER_IP,
                         T_APP_NAME,
                         REPLACE (T_APP_PATH, '%', '\'),
                         'MONITOR',
                         T_OWNER,
                         T_FLAG,
                         T_MAIL_TO,
                         T_MAIL_CC,
                         T_MAIL_BCC,
                         SYSDATE);

            SELECT    Q_ACTION_DESC
                   || SERVER_IP
                   || ','
                   || APP_NAME
                   || ','
                   || APP_PATH
                   || ','
                   || APP_TYPE
                   || ','
                   || OWNER
                   || ','
                   || FLAG
                   || ','
                   || MAIL_TO
                   || ','
                   || MAIL_CC
                   || ','
                   || MAIL_BCC
              INTO Q_ACTION_DESC
              FROM MES1.C_MHS_CONFIG_APP
             WHERE SERVER_IP = T_SERVER_IP;

            INSERT INTO MES4.R_MES_LOG (EMP_NO,
                                        PRG_NAME,
                                        IP_CLIENT,
                                        ACTION_TYPE,
                                        ACTION_DESC,
                                        TIME)
                 VALUES (T_EMP_NO,
                         'CLOUD_MES_WEB',
                         Q_IP_CLIENT,
                         Q_ACTION_TYPE,
                         Q_ACTION_DESC,
                         SYSDATE);

            RES := 'OK insert successful!';
        END IF;
    END IF;

    IF IN_EVENT = 'MONITOR_SYSTEMS_UPDATE'
    THEN
        T_ROWID := json_ext.get_string (T_IN_DATA, 'ROWID');
        T_EMP_NO := json_ext.get_string (T_IN_DATA, 'EDIT_EMP');
        T_SERVER_IP := json_ext.get_string (T_IN_DATA, 'SERVER_IP');
        T_APP_NAME := json_ext.get_string (T_IN_DATA, 'APP_NAME');
        T_APP_PATH := json_ext.get_string (T_IN_DATA, 'APP_PATH');
        T_APP_TYPE := json_ext.get_string (T_IN_DATA, 'APP_TYPE');
        T_OWNER := json_ext.get_string (T_IN_DATA, 'OWNER');
        T_FLAG := json_ext.get_string (T_IN_DATA, 'FLAG');
        T_MAIL_TO := json_ext.get_string (T_IN_DATA, 'MAIL_TO');
        T_MAIL_CC := json_ext.get_string (T_IN_DATA, 'MAIL_CC');
        T_MAIL_BCC := json_ext.get_string (T_IN_DATA, 'MAIL_BCC');

        Q_IP_CLIENT := JSON_EXT.GET_STRING (T_IN_DATA, 'IP_CLIENT');
        T_EMP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'EMP_NO');
        Q_ACTION_TYPE := 'MONITOR_SYSTEMS_UPDATE';
        Q_ACTION_DESC := 'From =>';

        SELECT    Q_ACTION_DESC
               || SERVER_IP
               || ','
               || APP_NAME
               || ','
               || APP_PATH
               || ','
               || APP_TYPE
               || ','
               || OWNER
               || ','
               || FLAG
               || ','
               || MAIL_TO
               || ','
               || MAIL_CC
               || ','
               || MAIL_BCC
          INTO Q_ACTION_DESC
          FROM MES1.C_MHS_CONFIG_APP
         WHERE ROWID = T_ROWID;

        UPDATE MES1.C_MHS_CONFIG_APP
           SET SERVER_IP = T_SERVER_IP,
               APP_NAME = T_APP_NAME,
               APP_PATH = REPLACE (T_APP_PATH, '%', '\'),
               APP_TYPE = T_APP_TYPE,
               OWNER = T_OWNER,
               FLAG = T_FLAG,
               MAIL_TO = T_MAIL_TO,
               MAIL_CC = T_MAIL_CC,
               MAIL_BCC = T_MAIL_BCC,
               EDIT_TIME = SYSDATE
         WHERE ROWID = T_ROWID;

        SELECT    Q_ACTION_DESC
               || '||To =>'
               || SERVER_IP
               || ','
               || APP_NAME
               || ','
               || APP_PATH
               || ','
               || APP_TYPE
               || ','
               || OWNER
               || ','
               || FLAG
               || ','
               || MAIL_TO
               || ','
               || MAIL_CC
               || ','
               || MAIL_BCC
          INTO Q_ACTION_DESC
          FROM MES1.C_MHS_CONFIG_APP
         WHERE ROWID = T_ROWID;

        INSERT INTO MES4.R_MES_LOG (EMP_NO,
                                    PRG_NAME,
                                    IP_CLIENT,
                                    ACTION_TYPE,
                                    ACTION_DESC,
                                    TIME)
             VALUES (T_EMP_NO,
                     'CLOUD_MES_WEB',
                     Q_IP_CLIENT,
                     Q_ACTION_TYPE,
                     Q_ACTION_DESC,
                     SYSDATE);

        RES := 'OK update successful!';
    END IF;

    IF IN_EVENT = 'MONITOR_SYSTEMS_DELETE'
    THEN
        T_EMP_NO := json_ext.get_string (T_IN_DATA, 'EMP_NO');
        T_ROWID := json_ext.get_string (T_IN_DATA, 'ROWID');

        Q_IP_CLIENT := JSON_EXT.GET_STRING (T_IN_DATA, 'IP_CLIENT');
        T_EMP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'EMP_NO');
        Q_ACTION_TYPE := 'MONITOR_SYSTEMS_DELETE';
        Q_ACTION_DESC := 'Delete =>';

        SELECT    Q_ACTION_DESC
               || SERVER_IP
               || ','
               || APP_NAME
               || ','
               || APP_PATH
               || ','
               || APP_TYPE
               || ','
               || OWNER
               || ','
               || FLAG
               || ','
               || MAIL_TO
               || ','
               || MAIL_CC
               || ','
               || MAIL_BCC
          INTO Q_ACTION_DESC
          FROM MES1.C_MHS_CONFIG_APP
         WHERE ROWID = T_ROWID;

        INSERT INTO MES4.R_MES_LOG (EMP_NO,
                                    PRG_NAME,
                                    IP_CLIENT,
                                    ACTION_TYPE,
                                    ACTION_DESC,
                                    TIME)
             VALUES (T_EMP_NO,
                     'CLOUD_MES_WEB',
                     Q_IP_CLIENT,
                     Q_ACTION_TYPE,
                     Q_ACTION_DESC,
                     SYSDATE);

        DELETE MES1.C_MHS_CONFIG_APP
         WHERE ROWID = T_ROWID;

        RES := 'OK delete successful!';
    END IF;
    
    IF IN_EVENT = 'MONITOR_APP_WEB_SEARCH'
    THEN
        T_ACTION := json_ext.get_string (T_IN_DATA, 'ACTION');

        IF T_ACTION = 'ALL'
        THEN
            RES := 'OK LOAD ALL';

            OPEN RES_TABLE FOR SELECT SERVER_IP,
                                      APP_NAME,
                                      APP_PATH,
                                      APP_TYPE,
                                      OWNER,
                                      FLAG,
                                      MAIL_TO,
                                      MAIL_CC,
                                      MAIL_BCC,
                                      EDIT_TIME,
                                      ROWIDTOCHAR (ROWID)     ACTION
                                 FROM MES1.C_MHS_CONFIG_APP
                                WHERE APP_TYPE NOT IN ('MONITOR');
        END IF;

        IF T_ACTION = 'ROWID'
        THEN
            T_ROWID := json_ext.get_string (T_IN_DATA, 'ITEM');
            RES := 'OK LOAD ROWID';

            OPEN RES_TABLE FOR SELECT SERVER_IP,
                                      APP_NAME,
                                      APP_PATH,
                                      APP_TYPE,
                                      OWNER,
                                      FLAG,
                                      MAIL_TO,
                                      MAIL_CC,
                                      MAIL_BCC,
                                      EDIT_TIME,
                                      ROWIDTOCHAR (ROWID)     ACTION
                                 FROM MES1.C_MHS_CONFIG_APP
                                WHERE ROWID = T_ROWID;
        END IF;
    END IF;

    IF IN_EVENT = 'MONITOR_APP_WEB_INSERT'
    THEN
        T_SERVER_IP := json_ext.get_string (T_IN_DATA, 'SERVER_IP');
        T_APP_NAME := json_ext.get_string (T_IN_DATA, 'APP_NAME');
        T_APP_PATH := json_ext.get_string (T_IN_DATA, 'APP_PATH');
        T_APP_TYPE := json_ext.get_string (T_IN_DATA, 'APP_TYPE');
        T_OWNER := json_ext.get_string (T_IN_DATA, 'OWNER');
        T_FLAG := json_ext.get_string (T_IN_DATA, 'FLAG');
        T_MAIL_TO := json_ext.get_string (T_IN_DATA, 'MAIL_TO');
        T_MAIL_CC := json_ext.get_string (T_IN_DATA, 'MAIL_CC');
        T_MAIL_BCC := json_ext.get_string (T_IN_DATA, 'MAIL_BCC');
        T_EDIT_TIME := json_ext.get_string (T_IN_DATA, 'EDIT_TIME');

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES1.C_MHS_CONFIG_APP
         WHERE SERVER_IP = T_SERVER_IP AND APP_TYPE = 'MONITOR';

        IF T_COUNT > 0
        THEN
            RES :=
                'The System in server is already config MONITOR_SYSTEM. Can not config this system name!';
            RAISE T_EXIT;
        ELSE
            Q_IP_CLIENT := JSON_EXT.GET_STRING (T_IN_DATA, 'IP_CLIENT');
            T_EMP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'EMP_NO');
            Q_ACTION_TYPE := 'MONITOR_APP_WEB_INSERT';
            Q_ACTION_DESC := 'ADD =>';

            INSERT INTO MES1.C_MHS_CONFIG_APP (SERVER_IP,
                                               APP_NAME,
                                               APP_PATH,
                                               APP_TYPE,
                                               OWNER,
                                               FLAG,
                                               MAIL_TO,
                                               MAIL_CC,
                                               MAIL_BCC,
                                               EDIT_TIME)
                 VALUES (T_SERVER_IP,
                         T_APP_NAME,
                         REPLACE (T_APP_PATH, '%', '\'),
                         T_APP_TYPE,
                         T_OWNER,
                         T_FLAG,
                         T_MAIL_TO,
                         T_MAIL_CC,
                         T_MAIL_BCC,
                         SYSDATE);

            SELECT    Q_ACTION_DESC
                   || SERVER_IP
                   || ','
                   || APP_NAME
                   || ','
                   || APP_PATH
                   || ','
                   || APP_TYPE
                   || ','
                   || OWNER
                   || ','
                   || FLAG
                   || ','
                   || MAIL_TO
                   || ','
                   || MAIL_CC
                   || ','
                   || MAIL_BCC
              INTO Q_ACTION_DESC
              FROM MES1.C_MHS_CONFIG_APP
             WHERE SERVER_IP = T_SERVER_IP;

            INSERT INTO MES4.R_MES_LOG (EMP_NO,
                                        PRG_NAME,
                                        IP_CLIENT,
                                        ACTION_TYPE,
                                        ACTION_DESC,
                                        TIME)
                 VALUES (T_EMP_NO,
                         'CLOUD_MES_WEB',
                         Q_IP_CLIENT,
                         Q_ACTION_TYPE,
                         Q_ACTION_DESC,
                         SYSDATE);

            RES := 'OK insert successful!';
        END IF;
    END IF;


    IF IN_EVENT = 'MONITOR_APP_WEB_UPDATE'
    THEN
        T_ROWID := json_ext.get_string (T_IN_DATA, 'ROWID');
        T_EMP_NO := json_ext.get_string (T_IN_DATA, 'EDIT_EMP');
        T_SERVER_IP := json_ext.get_string (T_IN_DATA, 'SERVER_IP');
        T_APP_NAME := json_ext.get_string (T_IN_DATA, 'APP_NAME');
        T_APP_PATH := json_ext.get_string (T_IN_DATA, 'APP_PATH');
        T_APP_TYPE := json_ext.get_string (T_IN_DATA, 'APP_TYPE');
        T_OWNER := json_ext.get_string (T_IN_DATA, 'OWNER');
        T_FLAG := json_ext.get_string (T_IN_DATA, 'FLAG');
        T_MAIL_TO := json_ext.get_string (T_IN_DATA, 'MAIL_TO');
        T_MAIL_CC := json_ext.get_string (T_IN_DATA, 'MAIL_CC');
        T_MAIL_BCC := json_ext.get_string (T_IN_DATA, 'MAIL_BCC');

        Q_IP_CLIENT := JSON_EXT.GET_STRING (T_IN_DATA, 'IP_CLIENT');
        T_EMP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'EMP_NO');
        Q_ACTION_TYPE := 'MONITOR_APP_WEB_UPDATE';
        Q_ACTION_DESC := 'From =>';

        SELECT    Q_ACTION_DESC
               || SERVER_IP
               || ','
               || APP_NAME
               || ','
               || APP_PATH
               || ','
               || APP_TYPE
               || ','
               || OWNER
               || ','
               || FLAG
               || ','
               || MAIL_TO
               || ','
               || MAIL_CC
               || ','
               || MAIL_BCC
          INTO Q_ACTION_DESC
          FROM MES1.C_MHS_CONFIG_APP
         WHERE ROWID = T_ROWID;

        UPDATE MES1.C_MHS_CONFIG_APP
           SET SERVER_IP = T_SERVER_IP,
               APP_NAME = T_APP_NAME,
               APP_PATH = REPLACE (T_APP_PATH, '%', '\'),
               APP_TYPE = T_APP_TYPE,
               OWNER = T_OWNER,
               FLAG = T_FLAG,
               MAIL_TO = T_MAIL_TO,
               MAIL_CC = T_MAIL_CC,
               MAIL_BCC = T_MAIL_BCC,
               EDIT_TIME = SYSDATE
         WHERE ROWID = T_ROWID;

        SELECT    Q_ACTION_DESC
               || '||To =>'
               || SERVER_IP
               || ','
               || APP_NAME
               || ','
               || APP_PATH
               || ','
               || APP_TYPE
               || ','
               || OWNER
               || ','
               || FLAG
               || ','
               || MAIL_TO
               || ','
               || MAIL_CC
               || ','
               || MAIL_BCC
          INTO Q_ACTION_DESC
          FROM MES1.C_MHS_CONFIG_APP
         WHERE ROWID = T_ROWID;

        INSERT INTO MES4.R_MES_LOG (EMP_NO,
                                    PRG_NAME,
                                    IP_CLIENT,
                                    ACTION_TYPE,
                                    ACTION_DESC,
                                    TIME)
             VALUES (T_EMP_NO,
                     'CLOUD_MES_WEB',
                     Q_IP_CLIENT,
                     Q_ACTION_TYPE,
                     Q_ACTION_DESC,
                     SYSDATE);

        RES := 'OK update successful!';
    END IF;

    IF IN_EVENT = 'MONITOR_APP_WEB_DELETE'
    THEN
        T_EMP_NO := json_ext.get_string (T_IN_DATA, 'EMP_NO');
        T_ROWID := json_ext.get_string (T_IN_DATA, 'ROWID');

        Q_IP_CLIENT := JSON_EXT.GET_STRING (T_IN_DATA, 'IP_CLIENT');
        T_EMP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'EMP_NO');
        Q_ACTION_TYPE := 'MONITOR_APP_WEB_DELETE';
        Q_ACTION_DESC := 'Delete =>';

        SELECT    Q_ACTION_DESC
               || SERVER_IP
               || ','
               || APP_NAME
               || ','
               || APP_PATH
               || ','
               || APP_TYPE
               || ','
               || OWNER
               || ','
               || FLAG
               || ','
               || MAIL_TO
               || ','
               || MAIL_CC
               || ','
               || MAIL_BCC
          INTO Q_ACTION_DESC
          FROM MES1.C_MHS_CONFIG_APP
         WHERE ROWID = T_ROWID;

        INSERT INTO MES4.R_MES_LOG (EMP_NO,
                                    PRG_NAME,
                                    IP_CLIENT,
                                    ACTION_TYPE,
                                    ACTION_DESC,
                                    TIME)
             VALUES (T_EMP_NO,
                     'CLOUD_MES_WEB',
                     Q_IP_CLIENT,
                     Q_ACTION_TYPE,
                     Q_ACTION_DESC,
                     SYSDATE);

        DELETE MES1.C_MHS_CONFIG_APP
         WHERE ROWID = T_ROWID;

        RES := 'OK delete successful!';
    END IF;

    
    COMMIT;
EXCEPTION
    WHEN T_EXIT
    THEN
        ROLLBACK;
    WHEN OTHERS
    THEN
        RES :=
            'EXCEPTION MES1.MES_CORE:' || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
        ROLLBACK;
END;
/
