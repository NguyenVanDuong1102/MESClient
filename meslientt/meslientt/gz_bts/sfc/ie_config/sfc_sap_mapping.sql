CREATE OR REPLACE PROCEDURE AP.SFC_SAP_MAPPING (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     VARCHAR2,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Create by Simba 2024/01/30--------------------------
    Q_IN_DATA       JSON;
    Q_ACTION        VARCHAR2 (20 BYTE);
    Q_ROWID         VARCHAR2 (20 BYTE);
    Q_EMP_NO        VARCHAR2 (20 BYTE);
    Q_IP_CLIENT     VARCHAR2 (25 BYTE);
    Q_COUNT         INT;
    Q_ACTION_DESC   SFISM4.R_MES_LOG.ACTION_DESC%TYPE;
    Q_SKUNO         VARCHAR2 (30 BYTE);
    Q_STATION       VARCHAR2 (20 BYTE);
    Q_STATION_CODE       VARCHAR2 (10 BYTE);
    Q_LANGUAGE        VARCHAR2 (20 BYTE);   
    Q_EXIT          EXCEPTION;
BEGIN
    RES := 'NG';
    Q_IN_DATA := JSON (IN_DATA);

    OPEN RES_TABLE FOR SELECT 'SFC_SAP_MAPPING NO TABLE RETURN' MESSAGE FROM DUAL;

    IF IN_EVENT = 'SFC_SAP_MAPPING_SEARCH'
    THEN
        Q_ACTION := JSON_EXT.GET_STRING (Q_IN_DATA, 'ACTION');

        IF Q_ACTION IS NULL
        THEN
            RES :=
                'IN_EVENT = CONTROL_GEL_SEARCH => IN_DATA DO NOT HAVE ACTION. PLEASE CALL IT CHECK!';
            RAISE Q_EXIT;
        ELSIF Q_ACTION = 'ALL'
        THEN
            OPEN RES_TABLE FOR
           SELECT ROWIDTOCHAR (ROWID)                               AS "RADIO",
                     ROW_NUMBER () OVER (ORDER BY LASTEDITDT DESC)     AS NO,
                     A.*, ROWIDTOCHAR (ROWID)                              ACTION
                FROM C_SAP_STATION A
            ORDER BY LASTEDITDT DESC;
        ELSIF Q_ACTION = 'ROWID'
        THEN
            Q_ROWID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ITEM');

            OPEN RES_TABLE FOR
           SELECT ROWIDTOCHAR (ROWID)                               AS "RADIO",
                     ROW_NUMBER () OVER (ORDER BY LASTEDITDT DESC)     AS NO,
                     A.*, ROWIDTOCHAR (ROWID)                              ACTION
                FROM C_SAP_STATION A WHERE ROWIDTOCHAR (ROWID) = Q_ROWID;
        ELSIF Q_ACTION = 'SEARCH_ONE'
        THEN
            Q_SKUNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SKUNO');

            OPEN RES_TABLE FOR
           SELECT ROWIDTOCHAR (ROWID)                               AS "RADIO",
                     ROW_NUMBER () OVER (ORDER BY LASTEDITDT DESC)     AS NO,
                     A.*, ROWIDTOCHAR (ROWID)                              ACTION
                FROM C_SAP_STATION A WHERE SKUNO = Q_SKUNO
            ORDER BY LASTEDITDT DESC;
        END IF;

        RES := 'OK SEARCH';
    ELSIF IN_EVENT = 'SFC_SAP_MAPPING_INSERT'
    THEN
        Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
        Q_SKUNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SKUNO');
        Q_STATION := JSON_EXT.GET_STRING (Q_IN_DATA, 'STATION');
        Q_STATION_CODE := JSON_EXT.GET_STRING (Q_IN_DATA, 'STATION_CODE');
        Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');
        Q_LANGUAGE := JSON_EXT.GET_STRING (Q_IN_DATA, 'LANGUAGE');

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM C_SAP_STATION
         WHERE     SKUNO = Q_SKUNO AND SAPSTATIONCODE = Q_STATION_CODE;

        IF Q_COUNT <> 0
        THEN
            RES := AP.FNC_GET_MESSAGE_BY_EC(Q_LANGUAGE, 'BTSSFC00084');
            RAISE Q_EXIT;
        END IF;

       INSERT INTO SFCCONFIG.C_SAP_STATION
           (SKUNO, SFCSTATION, SAPSTATIONCODE, LASTEDITDT, LASTEDITBY)
         VALUES
           (Q_SKUNO, Q_STATION, Q_STATION_CODE, SYSDATE, Q_EMP_NO);

        Q_ACTION_DESC :=
               Q_EMP_NO
            || ';'
            || Q_SKUNO
            || ';'
            || Q_STATION
            || ';'
            || Q_STATION_CODE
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
                     'SAP_MAPPING_INSERT',
                     Q_ACTION_DESC,
                     SYSDATE);

        RES := 'OK SAP MAPPING INSERT';
    ELSIF IN_EVENT = 'SFC_SAP_MAPPING_UPDATE'
    THEN
        Q_ROWID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROWID');
        Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
        Q_SKUNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SKUNO');
        Q_STATION := JSON_EXT.GET_STRING (Q_IN_DATA, 'STATION');
        Q_STATION_CODE := JSON_EXT.GET_STRING (Q_IN_DATA, 'STATION_CODE');
        Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');

        SELECT    Q_SKUNO
               || ';'
               || Q_STATION
               || ';'
               || Q_STATION_CODE
          INTO Q_ACTION_DESC
          FROM C_SAP_STATION
         WHERE ROWID = Q_ROWID;

        Q_ACTION_DESC :=
               Q_ACTION_DESC
            || ' --> '
            || Q_SKUNO
            || ';'
            || Q_STATION
            || ';'
            || Q_STATION_CODE;

        UPDATE C_SAP_STATION
           SET SKUNO = Q_SKUNO,
               SFCSTATION = Q_STATION,
               SAPSTATIONCODE = Q_STATION_CODE,
               LASTEDITBY = Q_EMP_NO,
               LASTEDITDT = SYSDATE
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
                     'SAP_MAPPING_UPDATE',
                     Q_ACTION_DESC,
                     SYSDATE);

        RES := 'OK SAP MAPPING UPDATE';
    ELSIF IN_EVENT = 'SFC_SAP_MAPPING_DELETE'
    THEN
        Q_ROWID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROWID');
        Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
        Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');

        SELECT    SKUNO
               || ';'
               || SFCSTATION
               || ';'
               || SAPSTATIONCODE
          INTO Q_ACTION_DESC
          FROM C_SAP_STATION
         WHERE ROWID = Q_ROWID;

        DELETE C_SAP_STATION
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
                     'SAP_MAPPING_DELETE',
                     Q_ACTION_DESC,
                     SYSDATE);

        RES := 'OK SAP MAPPING DELETE';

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
               'EXCEPTION AP.SFC_SAP_MAPPING:'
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
                     'SFC_SAP_MAPPING',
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

