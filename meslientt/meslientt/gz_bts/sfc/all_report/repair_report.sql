CREATE OR REPLACE PROCEDURE AP.RE_REPAIR_REPORT(
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     CLOB,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Create by Bui Xuan Hieu 2023/11/07--------------------------
    Q_IN_DATA         JSON;
    Q_COUNT           NUMBER;
    Q_ACTION          VARCHAR2 (30 BYTE);
    VAR_TRANTYPE      VARCHAR2 (30 BYTE);
    VAR_SKUNO         VARCHAR2 (30 BYTE);
    VAR_EVENTPOINT    VARCHAR2 (30 BYTE);
    VAR_DATEFROM      VARCHAR2 (30 BYTE);
    VAR_DATETO        VARCHAR2 (30 BYTE);
    VAR_WORKORDERNO   VARCHAR2 (30 BYTE);
    VAR_ERRORCODE     VARCHAR2 (30 BYTE);
    VAR_REPAIRED      VARCHAR2 (30 BYTE);
    VAR_DUTY          VARCHAR2 (30 BYTE);
    VAR_REWORK        VARCHAR2 (30 BYTE);
    VAR_PDLINE        VARCHAR2 (30 BYTE);
    VAR_LOCATION      VARCHAR2 (30 BYTE);
    VAR_STATION       VARCHAR2 (30 BYTE);
    VAR_SYMPTOMCODE   VARCHAR2 (30 BYTE);
    Q_EXIT            EXCEPTION;
BEGIN
    RES := 'NG';
    Q_IN_DATA := JSON (IN_DATA);

    OPEN RES_TABLE FOR SELECT 'NO TABLE RETURN' MESSAGE FROM DUAL;


    IF IN_EVENT = 'FIND_ALL'
    THEN
        Q_ACTION := JSON_EXT.GET_STRING (Q_IN_DATA, 'ACTION');

        IF Q_ACTION = 'FILL_ALL_WO'
        THEN
            OPEN RES_TABLE FOR   SELECT DISTINCT WORKORDERNO
                                   FROM R105
                               ORDER BY WORKORDERNO DESC;

            RES := 'OK FILL_ALL_WO';
        ELSIF Q_ACTION = 'FILL_ALL_SKUNO'
        THEN
            OPEN RES_TABLE FOR   SELECT DISTINCT SKUNO
                                   FROM SFCCODELIKE
                               ORDER BY SKUNO DESC;

            RES := 'OK FILL_ALL_SKUNO';
        ELSE
            OPEN RES_TABLE FOR   SELECT DISTINCT EVENTPOINT
                                   FROM SFCROUTEDEFB
                               ORDER BY EVENTPOINT;

            RES := 'OK FILL_ALL_EVENTPOINT';
        END IF;
    ELSIF IN_EVENT = 'SEARCH_DATA'
    THEN
        VAR_TRANTYPE    := JSON_EXT.GET_STRING (Q_IN_DATA, 'TRANTYPE');
        VAR_SKUNO       := JSON_EXT.GET_STRING (Q_IN_DATA, 'SKUNO');
        VAR_EVENTPOINT  := JSON_EXT.GET_STRING (Q_IN_DATA, 'EVENTPOINT');
        VAR_DATEFROM    := JSON_EXT.GET_STRING (Q_IN_DATA, 'DATEFROM');
        VAR_DATETO      := JSON_EXT.GET_STRING (Q_IN_DATA, 'DATETO');
        VAR_WORKORDERNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'WORKORDERNO');
        VAR_ERRORCODE   := JSON_EXT.GET_STRING (Q_IN_DATA, 'ERRORCODE');
        VAR_REPAIRED    := JSON_EXT.GET_STRING (Q_IN_DATA, 'REPAIRED');
        VAR_DUTY        := JSON_EXT.GET_STRING (Q_IN_DATA, 'DUTY');
        VAR_REWORK      := JSON_EXT.GET_STRING (Q_IN_DATA, 'REWORK');
        VAR_PDLINE      := JSON_EXT.GET_STRING (Q_IN_DATA, 'PDLINE');
        VAR_LOCATION    := JSON_EXT.GET_STRING (Q_IN_DATA, 'PLOCATION');
        VAR_STATION     := JSON_EXT.GET_STRING (Q_IN_DATA, 'PSTATION');
        VAR_SYMPTOMCODE := JSON_EXT.GET_STRING (Q_IN_DATA, 'SYMPTOMCODE');
        
        VAR_SKUNO       := chr(39)||VAR_SKUNO      ||chr(39);
        VAR_EVENTPOINT  := chr(39)||VAR_EVENTPOINT ||chr(39);
        VAR_ERRORCODE := chr(39)||VAR_ERRORCODE||chr(39);
        VAR_PDLINE       := chr(39)||VAR_PDLINE      ||chr(39);
        VAR_LOCATION  := chr(39)||VAR_LOCATION ||chr(39);
        VAR_STATION := chr(39)||VAR_STATION||chr(39);
        VAR_SYMPTOMCODE := chr(39)||VAR_SYMPTOMCODE||chr(39);
        WH_REPAIRREPORT_SP (VAR_TRANTYPE,
                            VAR_SKUNO,
                            VAR_EVENTPOINT,
                            VAR_DATEFROM,
                            VAR_DATETO,
                            VAR_WORKORDERNO,
                            VAR_ERRORCODE,
                            VAR_REPAIRED,
                            VAR_DUTY,
                            VAR_REWORK,
                            VAR_PDLINE,
                            VAR_LOCATION,
                            VAR_STATION,
                            VAR_SYMPTOMCODE,
                            RES_TABLE);
            RES :=
                   'OK!'
                || VAR_TRANTYPE
                || ';'
                || VAR_SKUNO
                || ';'
                || VAR_EVENTPOINT
                || ';'
                || VAR_DATEFROM
                || ';'
                || VAR_DATETO
                || ';'
                || VAR_WORKORDERNO
                || ';'
                || VAR_ERRORCODE
                || ';'
                || VAR_REPAIRED
                || ';'
                || VAR_DUTY
                || ';'
                || VAR_REWORK
                || ';'
                || VAR_PDLINE
                || ';'
                || VAR_LOCATION
                || ';'
                || VAR_STATION
                || ';'
                || VAR_SYMPTOMCODE
                || ';';
    END IF;


    COMMIT;
EXCEPTION
    WHEN Q_EXIT
    THEN
        ROLLBACK;
    WHEN OTHERS
    THEN
        RES :=
               'EXCEPTION AP.RE_REPAIR_REPORT:'
            || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
        ROLLBACK;
END;
/

