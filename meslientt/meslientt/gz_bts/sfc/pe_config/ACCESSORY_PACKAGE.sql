CREATE OR REPLACE PROCEDURE AP.ACCESSORY_PACKAGE (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     VARCHAR2,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Create by Simba 2023/12/14--------------------------
    Q_IN_DATA       JSON;
    Q_ACTION        VARCHAR2 (20 BYTE);
    Q_ROWID         VARCHAR2 (20 BYTE);
    Q_EMP_NO        VARCHAR2 (20 BYTE);
    Q_IP_CLIENT     VARCHAR2 (25 BYTE);
    Q_COUNT         INT;
    Q_ACTION_DESC   SFISM4.R_MES_LOG.ACTION_DESC%TYPE;
    Q_CATEGORY      SFCCONFIG.C_KEYPARTS_SETTING.CATEGORY%TYPE;
    Q_SKUNO         SFCCONFIG.C_KEYPARTS_SETTING.SKUNO%TYPE;
    Q_VERSION       SFCCONFIG.C_KEYPARTS_SETTING.VERSION%TYPE;
    Q_KPS_SKUNO     SFCCONFIG.C_KEYPARTS_SETTING.KPS_SKUNO%TYPE;
    Q_KPS_VERSION   SFCCONFIG.C_KEYPARTS_SETTING.KPS_VERSION%TYPE;
    Q_PARAM1        SFCCONFIG.C_KEYPARTS_SETTING.PARAM1%TYPE;

    Q_EXIT          EXCEPTION;
BEGIN
    RES := 'NG';
    Q_IN_DATA := JSON (IN_DATA);

    OPEN RES_TABLE FOR SELECT 'NO TABLE RETURN' MESSAGE FROM DUAL;

    IF IN_EVENT = 'ACCESSORY_PACKAGE_SEARCH'
    THEN
        Q_ACTION := JSON_EXT.GET_STRING (Q_IN_DATA, 'ACTION');

        IF Q_ACTION IS NULL
        THEN
            RES :=
                'IN_EVENT = FUNCTION_MANAGE_SEARCH => IN_DATA DO NOT HAVE ACTION. PLEASE CALL IT CHECK!';
            RAISE Q_EXIT;
        ELSIF Q_ACTION = 'ALL'
        THEN
            OPEN RES_TABLE FOR
                  SELECT ROWIDTOCHAR (ROWID)
                             AS "RADIO",
                         ROW_NUMBER () OVER (ORDER BY A.LASTEDITDT DESC)
                             AS NO,
                         CATEGORY,
                         SKUNO,
                         VERSION,
                         KPS_SKUNO,
                         KPS_VERSION,
                         LASTEDITBY,
                         LASTEDITDT,
                         PARAM1,
                         ROWIDTOCHAR (ROWID)
                             ACTION
                    FROM C_KEYPARTS_SETTING A
                ORDER BY LASTEDITDT DESC;
        ELSIF Q_ACTION = 'ROWID'
        THEN
            Q_ROWID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ITEM');

            OPEN RES_TABLE FOR
                  SELECT ROW_NUMBER () OVER (ORDER BY A.LASTEDITDT DESC)
                             AS NO,
                         A.*,
                         ROWIDTOCHAR (ROWID)
                             ACTION
                    FROM C_KEYPARTS_SETTING A
                   WHERE ROWID = Q_ROWID
                ORDER BY LASTEDITDT DESC;
        ELSIF Q_ACTION = 'SEARCH_ONE_PACKAGE'
        THEN
            Q_SKUNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SKUNO');

            OPEN RES_TABLE FOR
                  SELECT ROWIDTOCHAR (ROWID)
                             AS "RADIO",
                         ROW_NUMBER () OVER (ORDER BY A.LASTEDITDT DESC)
                             AS NO,
                         CATEGORY,
                         SKUNO,
                         VERSION,
                         KPS_SKUNO,
                         KPS_VERSION,
                         LASTEDITBY,
                         LASTEDITDT,
                         PARAM1,
                         ROWIDTOCHAR (ROWID)
                             ACTION
                    FROM C_KEYPARTS_SETTING A
                   WHERE SKUNO = Q_SKUNO
                ORDER BY LASTEDITDT DESC;
        END IF;

        RES := 'OK  ACCESSORY_PACKAGE_SEARCH';
    ELSIF IN_EVENT = 'ACCESSORY_PACKAGE_INSERT'
    THEN
        Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
        Q_CATEGORY := JSON_EXT.GET_STRING (Q_IN_DATA, 'CATEGORY');
        Q_SKUNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SKUNO');
        Q_VERSION := JSON_EXT.GET_STRING (Q_IN_DATA, 'VERSION');
        Q_KPS_SKUNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'KPS_SKUNO');
        Q_KPS_VERSION := JSON_EXT.GET_STRING (Q_IN_DATA, 'KPS_VERSION');
        Q_PARAM1 := JSON_EXT.GET_STRING (Q_IN_DATA, 'PARAM1');
        Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM SFCCONFIG.C_KEYPARTS_SETTING
         WHERE     CATEGORY = Q_CATEGORY
               AND SKUNO = Q_SKUNO
               AND KPS_SKUNO = Q_KPS_SKUNO;

        IF Q_COUNT <> 0
        THEN
            RES := 'DATA ALREADY EXIST. PLEASE CHECK AGAIN!';
            RAISE Q_EXIT;
        END IF;

        INSERT INTO SFCCONFIG.C_KEYPARTS_SETTING (CATEGORY,
                                                  SKUNO,
                                                  VERSION,
                                                  KPS_SKUNO,
                                                  KPS_VERSION,
                                                  LASTEDITBY,
                                                  LASTEDITDT,
                                                  PARAM1)
             VALUES (Q_CATEGORY,
                     Q_SKUNO,
                     Q_VERSION,
                     Q_KPS_SKUNO,
                     Q_KPS_VERSION,
                     Q_EMP_NO,
                     SYSDATE,
                     Q_PARAM1);

        Q_ACTION_DESC :=
               Q_EMP_NO
            || ';'
            || Q_CATEGORY
            || ';'
            || Q_SKUNO
            || ';'
            || Q_VERSION
            || ';'
            || Q_KPS_SKUNO
            || ';'
            || Q_KPS_VERSION
            || ';'
            || Q_PARAM1
            || ';'
            || Q_IP_CLIENT;

        INSERT INTO SFISM4.R_MES_LOG (EMP_NO,
                                      PRG_NAME,
                                      IP_CLIENT,
                                      ACTION_TYPE,
                                      ACTION_DESC,
                                      TIME)
             VALUES (Q_EMP_NO,
                     'CLOUD_MES_WEB',
                     Q_IP_CLIENT,
                     'ACCESSORY_PACKAGE_INSERT',
                     Q_ACTION_DESC,
                     SYSDATE);

        RES := 'OK ACCESSORY_PACKAGE_INSERT';
    ELSIF IN_EVENT = 'ACCESSORY_PACKAGE_UPDATE'
    THEN
        Q_ROWID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROWID');
        Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
        Q_CATEGORY := JSON_EXT.GET_STRING (Q_IN_DATA, 'CATEGORY');
        Q_SKUNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SKUNO');
        Q_VERSION := JSON_EXT.GET_STRING (Q_IN_DATA, 'VERSION');
        Q_KPS_SKUNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'KPS_SKUNO');
        Q_KPS_VERSION := JSON_EXT.GET_STRING (Q_IN_DATA, 'KPS_VERSION');
        Q_PARAM1 := JSON_EXT.GET_STRING (Q_IN_DATA, 'PARAM1');
        Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');

        SELECT    CATEGORY
               || ';'
               || SKUNO
               || ';'
               || VERSION
               || ';'
               || KPS_SKUNO
               || ';'
               || KPS_VERSION
               || ';'
               || PARAM1
          INTO Q_ACTION_DESC
          FROM SFCCONFIG.C_KEYPARTS_SETTING
         WHERE ROWID = Q_ROWID;

        Q_ACTION_DESC :=
               Q_ACTION_DESC
            || ' --> '
            || Q_CATEGORY
            || ';'
            || Q_SKUNO
            || ';'
            || Q_VERSION
            || ';'
            || Q_KPS_SKUNO
            || ';'
            || Q_KPS_VERSION
            || ';'
            || Q_PARAM1;

        UPDATE SFCCONFIG.C_KEYPARTS_SETTING
           SET CATEGORY = Q_CATEGORY,
               SKUNO = Q_SKUNO,
               VERSION = Q_VERSION,
               KPS_SKUNO = Q_KPS_SKUNO,
               KPS_VERSION = Q_KPS_VERSION,
               LASTEDITBY = Q_EMP_NO,
               LASTEDITDT = SYSDATE,
               PARAM1 = Q_PARAM1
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
                     'ACCESSORY_PACKAGE_UPDATE',
                     Q_ACTION_DESC,
                     SYSDATE);

        RES := 'OK ACCESSORY_PACKAGE_UPDATE';
    ELSIF IN_EVENT = 'ACCESSORY_PACKAGE_DELETE'
    THEN
        Q_ROWID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROWID');
        Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
        Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');

        SELECT    CATEGORY
               || ';'
               || SKUNO
               || ';'
               || VERSION
               || ';'
               || KPS_SKUNO
               || ';'
               || KPS_VERSION
               || ';'
               || PARAM1
          INTO Q_ACTION_DESC
          FROM SFCCONFIG.C_KEYPARTS_SETTING
         WHERE ROWID = JSON_EXT.GET_STRING (Q_IN_DATA, 'ROWID');

        DELETE SFCCONFIG.C_KEYPARTS_SETTING
         WHERE ROWID = JSON_EXT.GET_STRING (Q_IN_DATA, 'ROWID');


        INSERT INTO SFISM4.R_MES_LOG (EMP_NO,
                                      PRG_NAME,
                                      IP_CLIENT,
                                      ACTION_TYPE,
                                      ACTION_DESC,
                                      TIME)
             VALUES (Q_EMP_NO,
                     'CLOUD_MES_WEB',
                     Q_IP_CLIENT,
                     'ACCESSORY_PACKAGE_DELETE',
                     Q_ACTION_DESC,
                     SYSDATE);

        RES := 'OK ACCESSORY_PACKAGE_DELETE';
        
    ELSIF IN_EVENT = 'CHECK_DUP'
    THEN        
        Q_CATEGORY := JSON_EXT.GET_STRING (Q_IN_DATA, 'CATEGORY');
        Q_SKUNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SKUNO');        
        Q_KPS_SKUNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'KPS_SKUNO');
        
        SELECT COUNT (*)
          INTO Q_COUNT
          FROM SFCCONFIG.C_KEYPARTS_SETTING
         WHERE     CATEGORY = Q_CATEGORY
               AND SKUNO = Q_SKUNO
               AND KPS_SKUNO = Q_KPS_SKUNO;
               
        IF Q_COUNT > 0 
        THEN
            RES:='DATA ALREADY EXIST. PLEASE CHECK AGAIN!';
        ELSE    
            RES:= 'OK NO DATA DUPLICATE';
        END IF;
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
               'EXCEPTION AP.ACCESSORY_PACKAGE:'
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
                     'ACCESSORY_PACKAGE',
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