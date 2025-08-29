CREATE OR REPLACE PROCEDURE AP.PC_VIRTUAL_WO (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     VARCHAR2,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Create by Simba 2024/04/09--------------------------
    Q_IN_DATA       JSON;
    Q_ACTION        VARCHAR2 (20 BYTE);
    Q_ROWID         VARCHAR2 (20 BYTE);
    Q_EMP_NO        VARCHAR2 (20 BYTE);
    Q_IP_CLIENT     VARCHAR2 (25 BYTE);
    Q_TYPE          VARCHAR2 (10 BYTE);
    Q_QTY          VARCHAR2 (20 BYTE);
    Q_ROHS          VARCHAR2 (10 BYTE);
    Q_LANGUAGE      VARCHAR2 (10 BYTE);
    Q_COUNT         INT;
    Q_WORKORDERNO   SFCRUNTIME.MFWORKORDER.WORKORDERNO%TYPE;
    Q_SKUNO         SFCCONFIG.C_KEYPARTS_SETTING.SKUNO%TYPE;
    Q_VERSION       SFCCONFIG.C_KEYPARTS_SETTING.VERSION%TYPE;
    Q_EXIT          EXCEPTION;
BEGIN
    RES := 'NG';
    Q_IN_DATA := JSON (IN_DATA);

    OPEN RES_TABLE FOR SELECT 'PC_VIRTUAL_WO NO TABLE RETURN' MESSAGE FROM DUAL;

    IF IN_EVENT = 'VIRTUAL_WO_SEARCH'
    THEN
        Q_ACTION := JSON_EXT.GET_STRING (Q_IN_DATA, 'ACTION');

        IF Q_ACTION IS NULL
        THEN
            RES :=
                'IN_EVENT = VIRTUAL_WO_SEARCH => IN_DATA DO NOT HAVE ACTION. PLEASE CALL IT CHECK!';
            RAISE Q_EXIT;
        ELSIF Q_ACTION = 'ALL'
        THEN
            OPEN RES_TABLE FOR
                SELECT ROW_NUMBER () OVER (ORDER BY SFB81 DESC)
                           AS NO,
                       SFB01
                           WORKORDERNO,
                       SFB02
                           TYPE,
                       SFB05
                           SKUNO,
                       SFB07
                           VERSION,
                       SFB08
                           QTY,
                       SFB81
                           CREATE_TIME,
                       SFB82
                           ROHS,
                       ROWIDTOCHAR (ROWID)
                           ACTION
                  FROM SFB_FILE
                 WHERE SFB01 LIKE '0000%' AND SFB01 NOT IN (SELECT WORKORDERNO FROM MFWORKORDER);
        ELSIF Q_ACTION = 'ROWID'
        THEN
            Q_ROWID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ITEM');

            OPEN RES_TABLE FOR
                SELECT ROW_NUMBER () OVER (ORDER BY SFB81 DESC)
                           AS NO,
                       SFB01
                           WORKORDERNO,
                       SFB02
                           TYPE,
                       SFB05
                           SKUNO,
                       SFB07
                           VERSION,
                       SFB08
                           QTY,
                       SFB81
                           CREATE_TIME,
                       SFB82
                           ROHS,
                       ROWIDTOCHAR (ROWID)
                           ACTION
                  FROM SFB_FILE
                 WHERE  ROWID = Q_ROWID;
        ELSIF Q_ACTION = 'SEARCH_ONE_WO'
        THEN
            Q_WORKORDERNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'WORKORDERNO');

            OPEN RES_TABLE FOR
                SELECT ROW_NUMBER () OVER (ORDER BY SFB81 DESC)
                           AS NO,
                       SFB01
                           WORKORDERNO,
                       SFB02
                           TYPE,
                       SFB05
                           SKUNO,
                       SFB07
                           VERSION,
                       SFB08
                           QTY,
                       SFB81
                           CREATE_TIME,
                       SFB82
                           ROHS,
                       ROWIDTOCHAR (ROWID)
                           ACTION
                  FROM SFB_FILE
                 WHERE SFB01 LIKE '0000%' AND SFB01 = Q_WORKORDERNO;
        END IF;

        RES := 'OK  VIRTUAL_WO_SEARCH';
    ELSIF IN_EVENT = 'GET_VIRTUAL_WO' THEN
        Q_TYPE := JSON_EXT.GET_STRING (Q_IN_DATA, 'TYPE');
        IF Q_TYPE = 'ZB01' OR Q_TYPE = 'ZB03' THEN
            OPEN RES_TABLE FOR 
                SELECT '0000' || ( MAX(SFB01) + 1 ) AS VIRTUAL_WO FROM SFB_FILE WHERE  sfb01 like '000098%';
        ELSE
            OPEN RES_TABLE FOR 
                SELECT '0000' || ( MAX(SFB01) + 1 ) AS VIRTUAL_WO FROM SFB_FILE WHERE  sfb01 like '000099%';
        END IF;
        RES := 'OK GET VIRTUAL WO';
    ELSIF IN_EVENT = 'VIRTUAL_WO_INSERT'
    THEN
        Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
        Q_SKUNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SKUNO');
        Q_VERSION := JSON_EXT.GET_STRING (Q_IN_DATA, 'VERSION');
        Q_QTY := JSON_EXT.GET_STRING (Q_IN_DATA, 'QTY');
        Q_TYPE := JSON_EXT.GET_STRING (Q_IN_DATA, 'TYPE');
        Q_ROHS := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROHS');
        Q_WORKORDERNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'WORKORDERNO');
        Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');
        Q_LANGUAGE := JSON_EXT.GET_STRING (Q_IN_DATA, 'LANGUAGE');

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM SFB_FILE
         WHERE     SFB01 = Q_WORKORDERNO;

        IF Q_COUNT <> 0
        THEN
            RES :=  AP.FNC_GET_MESSAGE_BY_EC(Q_LANGUAGE, 'BTSSFC00084');
            RAISE Q_EXIT;
        END IF;
        
        SELECT COUNT(*) INTO Q_COUNT FROM SFCCODELIKE WHERE SKUNO = Q_SKUNO;
        IF Q_COUNT = 0 THEN
             RES :=  AP.FNC_GET_MESSAGE_BY_EC(Q_LANGUAGE, 'BTSSFC00093');
            RAISE Q_EXIT;
        END IF;

        INSERT INTO SFCCONFIG.SFB_FILE (SFB01,
                                SFB02,
                                SFB04,
                                SFB05,
                                SFB07,
                                SFB08,
                                SFB81,
                                SFB13,
                                SFB82)
         VALUES (Q_WORKORDERNO,
                 Q_TYPE,
                 '1',
                 Q_SKUNO,
                 Q_VERSION,
                 Q_QTY,
                 SYSDATE,
                 SYSDATE,
                 Q_ROHS);

        RES := 'OK VIRTUAL_WO_INSERT';
    ELSIF IN_EVENT = 'VIRTUAL_WO_UPDATE'
    THEN
        Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
        Q_SKUNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SKUNO');
        Q_VERSION := JSON_EXT.GET_STRING (Q_IN_DATA, 'VERSION');
        Q_QTY := JSON_EXT.GET_STRING (Q_IN_DATA, 'QTY');
        Q_TYPE := JSON_EXT.GET_STRING (Q_IN_DATA, 'TYPE');
        Q_ROHS := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROHS');
        Q_WORKORDERNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'WORKORDERNO');
        Q_ROWID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROWID');

        UPDATE SFB_FILE SET SFB05 = Q_SKUNO, SFB07 = Q_VERSION, SFB08 = Q_QTY, SFB81 = SYSDATE, SFB13 = SYSDATE, SFB82 = Q_ROHS WHERE ROWID = Q_ROWID;
        RES := 'OK VIRTUAL_WO_UPDATE';
    ELSIF IN_EVENT = 'VIRTUAL_WO_DELETE'
    THEN
        Q_ROWID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROWID');
        Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');

        DELETE SFB_FILE
         WHERE ROWID = JSON_EXT.GET_STRING (Q_IN_DATA, 'ROWID');

        RES := 'OK VIRTUAL_WO_DELETE';
  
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
               'EXCEPTION AP.PC_VIRTUAL_WO:'
            || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
        ROLLBACK;        
END;
/

