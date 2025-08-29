CREATE OR REPLACE PROCEDURE AP.SOP_MAPPING (IN_EVENT    IN     VARCHAR2,
                                            IN_DATA     IN     VARCHAR2,
                                            RES            OUT VARCHAR2,
                                            RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Create by Simba 2025/01/10--------------------------
    Q_IN_DATA          JSON;
    Q_SOP_CODE         VARCHAR2 (30);
    Q_SOP_NAME         VARCHAR2 (200);
    Q_SOP_VERSION      VARCHAR2 (5);
    Q_LINE_NAME        VARCHAR2 (10);
    Q_STATION          VARCHAR2 (20);
    Q_SKUNO            VARCHAR2 (20);
    Q_WORKORDERNO      VARCHAR2 (20);
    Q_EDIT_TIME_FROM   VARCHAR2 (20);
    Q_EDIT_TIME_TO     VARCHAR2 (20);
    Q_ROWID            VARCHAR2 (30);
    Q_EMP_NO           VARCHAR2 (10 BYTE);
    Q_TYPE             VARCHAR2 (20);
    Q_STATUS           VARCHAR2 (20);
    Q_SHEET            VARCHAR2 (20);
    Q_COUNT            INT;
    Q_LANGUAGE         VARCHAR2 (20);
    Q_EXIT             EXCEPTION;
    Q_SQL              CLOB;
    Q_SQL_DK           CLOB;
BEGIN
    RES := 'NG';

    --Q_IN_DATA := JSON (IN_DATA);

    OPEN RES_TABLE FOR SELECT 'NO TABLE RETURN' MESSAGE FROM DUAL;

    IF IN_EVENT = 'SEARCH'
    THEN
        Q_IN_DATA := JSON (IN_DATA);
        Q_SOP_CODE := JSON_EXT.GET_STRING (Q_IN_DATA, 'SOP_CODE');
        Q_SOP_NAME := JSON_EXT.GET_STRING (Q_IN_DATA, 'SOP_NAME');
        Q_SOP_VERSION := JSON_EXT.GET_STRING (Q_IN_DATA, 'SOP_VERSION');
        Q_LINE_NAME := JSON_EXT.GET_STRING (Q_IN_DATA, 'LINE_NAME');
        Q_STATUS := JSON_EXT.GET_STRING (Q_IN_DATA, 'STATUS');
        Q_STATION := JSON_EXT.GET_STRING (Q_IN_DATA, 'STATION');
        Q_SKUNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SKUNO');
        Q_WORKORDERNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'WORKORDERNO');
        Q_TYPE := JSON_EXT.GET_STRING (Q_IN_DATA, 'TYPE');
        Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
        Q_EDIT_TIME_FROM := JSON_EXT.GET_STRING (Q_IN_DATA, 'EDIT_TIME_FROM');
        Q_EDIT_TIME_TO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EDIT_TIME_TO');

        IF LENGTH (Q_SOP_CODE) > 0
        THEN
            Q_SQL_DK :=
                Q_SQL_DK || ' AND SOP_CODE = ''' || Q_SOP_CODE || '''';
        END IF;

        IF LENGTH (Q_SOP_NAME) > 0
        THEN
            Q_SQL_DK :=
                Q_SQL_DK || ' AND SOP_NAME = ''' || Q_SOP_NAME || '''';
        END IF;

        IF LENGTH (Q_SOP_VERSION) > 0
        THEN
            Q_SQL_DK :=
                Q_SQL_DK || ' AND SOP_VERSION = ''' || Q_SOP_VERSION || '''';
        END IF;

        IF LENGTH (Q_LINE_NAME) > 0 AND Q_LINE_NAME <> 'ALL'
        THEN
            Q_SQL_DK :=
                Q_SQL_DK || ' AND LINE_NAME = ''' || Q_LINE_NAME || '''';
        END IF;

        IF LENGTH (Q_STATUS) > 0
        THEN
            Q_SQL_DK := Q_SQL_DK || ' AND STATUS = ''' || Q_STATUS || '''';
        END IF;

        IF LENGTH (Q_STATION) > 0
        THEN
            Q_SQL_DK := Q_SQL_DK || ' AND STATION = ''' || Q_STATION || '''';
        END IF;

        IF LENGTH (Q_SKUNO) > 0
        THEN
            Q_SQL_DK := Q_SQL_DK || ' AND SKUNO = ''' || Q_SKUNO || '''';
        END IF;

        IF LENGTH (Q_WORKORDERNO) > 0
        THEN
            Q_SQL_DK :=
                Q_SQL_DK || ' AND WORKORDERNO = ''' || Q_WORKORDERNO || '''';
        END IF;

        IF LENGTH (Q_TYPE) > 0
        THEN
            Q_SQL_DK := Q_SQL_DK || ' AND TYPE = ''' || Q_TYPE || '''';
        END IF;

        IF LENGTH (Q_EMP_NO) > 0
        THEN
            Q_SQL_DK := Q_SQL_DK || ' AND EDIT_EMP = ''' || Q_EMP_NO || '''';
        END IF;

        IF LENGTH (Q_EDIT_TIME_FROM) > 0 AND LENGTH (Q_EDIT_TIME_TO) > 0
        THEN
            Q_SQL_DK :=
                   Q_SQL_DK
                || ' AND EDIT_TIME BETWEEN TO_DATE ('''
                || Q_EDIT_TIME_FROM
                || ''',''YYYY/MM/DD HH24:MI:SS'') AND TO_DATE ('''
                || Q_EDIT_TIME_TO
                || ''',''YYYY/MM/DD HH24:MI:SS'')';
        END IF;

        Q_SQL :=
            'SELECT ROW_NUMBER () OVER (ORDER BY EDIT_TIME DESC) AS NO, A.*, ROWIDTOCHAR (ROWID) ACTION FROM SFIS1.C_SOP_MAPPING A WHERE 1 = 1';
        Q_SQL := Q_SQL || Q_SQL_DK;

        OPEN RES_TABLE FOR Q_SQL;

        RES := 'OK';
    ELSIF IN_EVENT = 'SEARCH_ROWID'
    THEN
        Q_ROWID := IN_DATA;

        OPEN RES_TABLE FOR SELECT *
                             FROM SFIS1.C_SOP_MAPPING
                            WHERE ROWID = Q_ROWID;

        RES := 'OK';
    ELSIF IN_EVENT = 'UPDATE_SOP'
    THEN
        Q_IN_DATA := JSON (IN_DATA);
        Q_SOP_CODE := JSON_EXT.GET_STRING (Q_IN_DATA, 'SOP_CODE');
        Q_SOP_NAME := JSON_EXT.GET_STRING (Q_IN_DATA, 'SOP_NAME');
        Q_SOP_VERSION := JSON_EXT.GET_STRING (Q_IN_DATA, 'SOP_VERSION');
        Q_LINE_NAME := JSON_EXT.GET_STRING (Q_IN_DATA, 'LINE_NAME');
        Q_STATUS := JSON_EXT.GET_STRING (Q_IN_DATA, 'STATUS');
        Q_STATION := JSON_EXT.GET_STRING (Q_IN_DATA, 'STATION');
        Q_SKUNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SKUNO');
        Q_WORKORDERNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'WORKORDERNO');
        Q_TYPE := JSON_EXT.GET_STRING (Q_IN_DATA, 'TYPE');
        Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
        Q_SHEET := JSON_EXT.GET_STRING (Q_IN_DATA, 'SHEET');

        UPDATE SFIS1.C_SOP_MAPPING
           SET SOP_NAME = Q_SOP_NAME,
               SOP_VERSION = Q_SOP_VERSION,
               LINE_NAME = Q_LINE_NAME,
               STATUS = Q_STATUS,
               STATION = Q_STATION,
               SKUNO = Q_SKUNO,
               WORKORDERNO = Q_WORKORDERNO,
               TYPE = Q_TYPE,
               EDIT_EMP = Q_EMP_NO,
               EDIT_TIME = SYSDATE,
               SHEET = Q_SHEET
         WHERE SOP_CODE = Q_SOP_CODE;

        OPEN RES_TABLE FOR
            SELECT *
              FROM (  SELECT ROW_NUMBER () OVER (ORDER BY EDIT_TIME DESC)
                                 AS NO,
                             A.*,
                             ROWIDTOCHAR (ROWID)
                                 ACTION
                        FROM SFIS1.C_SOP_MAPPING A
                    ORDER BY EDIT_TIME DESC);

        RES := 'OK UPDATE SOP --> ' || Q_SOP_CODE;
    ELSIF IN_EVENT = 'INSERT_SOP'
    THEN
        Q_IN_DATA := JSON (IN_DATA);
        Q_SOP_CODE := JSON_EXT.GET_STRING (Q_IN_DATA, 'SOP_CODE');
        Q_SOP_NAME := JSON_EXT.GET_STRING (Q_IN_DATA, 'SOP_NAME');
        Q_SOP_VERSION := JSON_EXT.GET_STRING (Q_IN_DATA, 'SOP_VERSION');
        Q_LINE_NAME := JSON_EXT.GET_STRING (Q_IN_DATA, 'LINE_NAME');
        Q_STATION := JSON_EXT.GET_STRING (Q_IN_DATA, 'STATION');
        Q_SKUNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SKUNO');
        Q_WORKORDERNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'WORKORDERNO');
        Q_TYPE := JSON_EXT.GET_STRING (Q_IN_DATA, 'TYPE');
        Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
        Q_LANGUAGE := JSON_EXT.GET_STRING (Q_IN_DATA, 'LANGUAGE');
        Q_SHEET := JSON_EXT.GET_STRING (Q_IN_DATA, 'SHEET');

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM SFIS1.C_SOP_MAPPING
         WHERE SOP_CODE = Q_SOP_CODE;

        IF Q_COUNT > 0
        THEN
            RES := AP.FNC_GET_MESSAGE_BY_EC (Q_LANGUAGE, 'BTSSFC00084');
            RAISE Q_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM SFCCODELIKE
         WHERE SKUNO = Q_SKUNO;

        IF Q_COUNT = 0
        THEN
            RES := AP.FNC_GET_MESSAGE_BY_EC (Q_LANGUAGE, 'BTSSFC00023');
            RAISE Q_EXIT;
        END IF;

        INSERT INTO SFIS1.C_SOP_MAPPING (SOP_CODE,
                                         SOP_NAME,
                                         SOP_VERSION,
                                         LINE_NAME,
                                         STATION,
                                         SKUNO,
                                         WORKORDERNO,
                                         START_TIME,
                                         END_TIME,
                                         TYPE,
                                         EDIT_EMP,
                                         EDIT_TIME,
                                         STATUS,
                                         SHEET)
                 VALUES (
                            Q_SOP_CODE,
                            Q_SOP_NAME,
                            Q_SOP_VERSION,
                            Q_LINE_NAME,
                            Q_STATION,
                            Q_SKUNO,
                            Q_WORKORDERNO,
                            SYSDATE,
                            CASE
                                WHEN Q_TYPE = 'temp' THEN SYSDATE + 30
                                ELSE NULL
                            END,
                            Q_TYPE,
                            Q_EMP_NO,
                            SYSDATE,
                            'active',
                            Q_SHEET);

        OPEN RES_TABLE FOR
            SELECT *
              FROM (  SELECT ROW_NUMBER () OVER (ORDER BY EDIT_TIME DESC)
                                 AS NO,
                             A.*,
                             ROWIDTOCHAR (ROWID)
                                 ACTION
                        FROM SFIS1.C_SOP_MAPPING A
                    ORDER BY EDIT_TIME DESC);

        RES := 'OK INSERT SOP';
    ELSIF IN_EVENT = 'DELETE_SOP'
    THEN
        Q_IN_DATA := JSON (IN_DATA);
        Q_ROWID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROWID');
        Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');

        DELETE SFIS1.C_SOP_MAPPING
         WHERE ROWID = Q_ROWID;

        OPEN RES_TABLE FOR
            SELECT *
              FROM (  SELECT ROW_NUMBER () OVER (ORDER BY EDIT_TIME DESC)
                                 AS NO,
                             A.*,
                             ROWIDTOCHAR (ROWID)
                                 ACTION
                        FROM SFIS1.C_SOP_MAPPING A
                    ORDER BY EDIT_TIME DESC);

        RES := 'OK DELETE SOP';
    ELSIF IN_EVENT = 'GET_LINE_NAME'
    THEN
        OPEN RES_TABLE FOR   SELECT DISTINCT LINE_NAME
                               FROM SFIS1.C_SOP_MAPPING
                           ORDER BY LINE_NAME;

        RES := 'OK GET_LINE_NAME';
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
               'EXCEPTION AP.SOP_MAPPING:'
            || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
        ROLLBACK;
END;
/

