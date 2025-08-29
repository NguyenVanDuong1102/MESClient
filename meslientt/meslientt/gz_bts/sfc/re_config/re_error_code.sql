CREATE OR REPLACE PROCEDURE AP.RE_ERROR_CODE (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     VARCHAR2,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    Q_IN_DATA       JSON;
    Q_ACTION        VARCHAR (20);
    Q_ROWID         VARCHAR (20);
    Q_EMP_NO        VARCHAR (20);
    Q_LANGUAGE      VARCHAR (20); 
    Q_IP_CLIENT     SFISM4.R_MES_LOG.IP_CLIENT%TYPE;
    Q_CODE_NAME     SFCCONFIG.SFCFAILURECODEINFO.CODENAME%TYPE;
    Q_CODE_DESC1    SFCCONFIG.SFCFAILURECODEINFO.CODEDESC1%TYPE;
    Q_CODE_DESC2    SFCCONFIG.SFCFAILURECODEINFO.CODEDESC2%TYPE;

    Q_COUNT         NUMBER;
    Q_ACTION_DESC   SFISM4.R_MES_LOG.ACTION_DESC%TYPE;
    Q_EXIT          EXCEPTION;
BEGIN
    RES := 'NG';
    Q_IN_DATA := JSON (IN_DATA);

    OPEN RES_TABLE FOR SELECT 'RE_ERROR_CODE NO TABLE RETURN' MESSAGE FROM DUAL;

    CASE IN_EVENT
        WHEN 'ERROR_CODE_SEARCH'
        THEN
            Q_ACTION := JSON_EXT.GET_STRING (Q_IN_DATA, 'ACTION');

            IF Q_ACTION IS NULL
            THEN
                RES := 'NO ACTION ERROR_CODE_SEARCH';
                RAISE Q_EXIT;
            ELSIF Q_ACTION = 'ALL'
            THEN
                OPEN RES_TABLE FOR   SELECT A.*, ROWIDTOCHAR (ROWID) ACTION
                                       FROM SFCCONFIG.SFCFAILURECODEINFO A
                                   ORDER BY A.CODENAME;
            ELSIF Q_ACTION = 'ONE_ERROR_CODE'
            THEN
                Q_CODE_NAME := JSON_EXT.GET_STRING (Q_IN_DATA, 'CODE_NAME');

                OPEN RES_TABLE FOR SELECT A.*, ROWIDTOCHAR (ROWID) ACTION
                                     FROM SFCCONFIG.SFCFAILURECODEINFO A
                                    WHERE A.CODENAME = Q_CODE_NAME;
            ELSIF Q_ACTION = 'ROWID'
            THEN
                Q_ROWID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROWID');

                OPEN RES_TABLE FOR SELECT A.CODENAME,
                                          A.CODEDESC1,
                                          A.CODEDESC2,
                                          A.REPLACE_FLAG,
                                          A.NSN_NCCODE,
                                          A.NSN_CODEDESC
                                     FROM SFCCONFIG.SFCFAILURECODEINFO A
                                    WHERE ROWID = Q_ROWID;
            END IF;

            RES := 'OK ACTION_CODE_SEARCH';
        WHEN 'ERROR_CODE_UPDATE'
        THEN
            Q_CODE_DESC1 := JSON_EXT.GET_STRING (Q_IN_DATA, 'CODE_DESC1');
            Q_CODE_DESC2 := JSON_EXT.GET_STRING (Q_IN_DATA, 'CODE_DESC2');
            Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');
            Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
            Q_ROWID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROWID');

            SELECT CODENAME || ': ' || CODEDESC1 || ';' || CODEDESC2
              INTO Q_ACTION_DESC
              FROM SFCCONFIG.SFCFAILURECODEINFO
             WHERE ROWID = Q_ROWID;

            UPDATE SFCCONFIG.SFCFAILURECODEINFO
               SET CODEDESC1 = Q_CODE_DESC1,
                   CODEDESC2 = Q_CODE_DESC2,
                   LASTEDITBY = Q_EMP_NO,
                   LASTEDITDT = SYSDATE
             WHERE ROWID = Q_ROWID;

            Q_ACTION_DESC :=
                Q_ACTION_DESC || '==>' || Q_CODE_DESC1 || ';' || Q_CODE_DESC2;

            INSERT INTO SFISM4.R_MES_LOG (EMP_NO,
                                          PRG_NAME,
                                          IP_CLIENT,
                                          ACTION_TYPE,
                                          ACTION_DESC,
                                          TIME)
                 VALUES (Q_EMP_NO,
                         'CLOUD_MES_WEB',
                         Q_IP_CLIENT,
                         'RE_ERROR_CODE_UPDATE',
                         Q_ACTION_DESC,
                         SYSDATE);

            RES := 'OK ERROR_CODE_UPDATE';
        WHEN 'ERROR_CODE_INSERT'
        THEN
            Q_CODE_NAME := JSON_EXT.GET_STRING (Q_IN_DATA, 'CODE_NAME');
            Q_CODE_DESC1 := JSON_EXT.GET_STRING (Q_IN_DATA, 'CODE_DESC1');
            Q_CODE_DESC2 := JSON_EXT.GET_STRING (Q_IN_DATA, 'CODE_DESC2');
            Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
            Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');
            Q_LANGUAGE := JSON_EXT.GET_STRING (Q_IN_DATA, 'LANGUAGE');

            SELECT COUNT (*)
              INTO Q_COUNT
              FROM SFCCONFIG.SFCFAILURECODEINFO
             WHERE CODENAME = Q_CODE_NAME;

            IF Q_COUNT > 0
            THEN
                RES :=
                    AP.FNC_GET_MESSAGE_BY_EC(Q_LANGUAGE, 'BTSSFC00084');
            ELSE
                Q_ACTION_DESC :=
                    Q_CODE_NAME || ';' || Q_CODE_DESC1 || ';' || Q_CODE_DESC2;

                INSERT INTO SFCCONFIG.SFCFAILURECODEINFO (CODENAME,
                                                          CODEDESC1,
                                                          CODEDESC2,
                                                          LASTEDITBY,
                                                          LASTEDITDT)
                     VALUES (UPPER (Q_CODE_NAME),
                             Q_CODE_DESC1,
                             Q_CODE_DESC2,
                             Q_EMP_NO,
                             SYSDATE);

                INSERT INTO SFISM4.R_MES_LOG (EMP_NO,
                                              PRG_NAME,
                                              IP_CLIENT,
                                              ACTION_TYPE,
                                              ACTION_DESC,
                                              TIME)
                     VALUES (Q_EMP_NO,
                             'CLOUD_MES_WEB',
                             Q_IP_CLIENT,
                             'RE_ERROR_CODE_INSERT',
                             Q_ACTION_DESC,
                             SYSDATE);

                RES := 'OK ERROR_CODE_INSERT';
            END IF;
        WHEN 'ERROR_CODE_DELETE'
        THEN
            Q_ROWID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROWID');
            Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
            Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');

            SELECT    CODENAME
                   || ';'
                   || CODEDESC1
                   || ';'
                   || CODEDESC2
                   || ';'
                   || LASTEDITBY
                   || ';'
                   || LASTEDITDT
              INTO Q_ACTION_DESC
              FROM SFCCONFIG.SFCFAILURECODEINFO
             WHERE ROWID = Q_ROWID;

            DELETE SFCCONFIG.SFCFAILURECODEINFO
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
                         'RE_ERROR_CODE_DELETE',
                         Q_ACTION_DESC,
                         SYSDATE);

            RES := 'OK ERROR_CODE_DELETE';
        ELSE
            RES := 'NO EVENT, PLEASE CALL IT CHECK!';
            RAISE Q_EXIT;
    END CASE;
EXCEPTION
    WHEN Q_EXIT
    THEN
        ROLLBACK;
    WHEN OTHERS
    THEN
        RES :=
               'EXCEPTION IN AP.RE_ERROR_CODE:'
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
                     'RE_ERROR_CODE',
                     'DATA_JSON',
                     'JSON',
                     'RE CONFIG',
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

