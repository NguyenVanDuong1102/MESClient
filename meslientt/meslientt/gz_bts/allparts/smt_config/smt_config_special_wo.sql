CREATE OR REPLACE PROCEDURE MES1.SMT_CONFIG_SPECIAL_WO (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     CLOB,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Created by Bui Xuan Hieu 9/25/2024 1:39:27 PM-------------------------
    H_IN_DATA          JSON;
    H_EMP_NO           MES4.R_MES_LOG.EMP_NO%TYPE;
    H_IP_CLIENT        MES4.R_MES_LOG.IP_CLIENT%TYPE;
    H_ACTION_DESC      MES4.R_MES_LOG.ACTION_DESC%TYPE;
    H_ROWID            VARCHAR2 (50);
    H_COUNT            NUMBER;
    H_KP_NO            VARCHAR2 (50);
    H_STATION          VARCHAR2 (50);
    H_WO               VARCHAR2 (50);
    H_SLOT_NO          VARCHAR2 (50);
    H_EXIT             EXCEPTION;
BEGIN
    RES := 'NG';

    OPEN RES_TABLE FOR SELECT 'NO TABLE RETURN' MESSAGE FROM DUAL;

    IF IN_EVENT = 'SEARCH_ALL'
    THEN
        OPEN RES_TABLE FOR
            SELECT ROW_NUMBER () OVER (ORDER BY A.EDIT_TIME DESC)
                       AS NO,
                   SUBSTR(A.FUNCTION_NAME,0,12)
                       WO,
                   A.FLAG,
                   A.VALUE1
                       STATION,
                   A.VALUE2
                       KP_NO,
                   A.VALUE3
                       SLOT_NO,
                   A.EDIT_EMP,
                   TO_CHAR (A.EDIT_TIME, 'YYYY/MM/DD HH24:MI:SS')
                       EDIT_TIME,
                   ROWIDTOCHAR (ROWID)
                       ACTION
              FROM MES1.C_MES_CONFIG A
             WHERE MENU_CODE = 'SMT_CONFIG_SPECIAL_WO';
    ELSIF IN_EVENT = 'SEARCH_STATION'
    THEN
        H_IN_DATA := JSON (IN_DATA);
        H_WO := JSON_EXT.GET_STRING (H_IN_DATA, 'WO');

        OPEN RES_TABLE FOR SELECT DISTINCT STATION
                             FROM MES4.R_TRAVEL_SN
                            WHERE WORK_FLAG = '0' AND WO = H_WO;
    ELSIF IN_EVENT = 'SEARCH_KP_NO'
    THEN
        H_IN_DATA := JSON (IN_DATA);
        H_WO := JSON_EXT.GET_STRING (H_IN_DATA, 'WO');
        H_STATION := JSON_EXT.GET_STRING (H_IN_DATA, 'STATION');

        OPEN RES_TABLE FOR
            SELECT DISTINCT KP_NO
              FROM MES4.R_TRAVEL_SN JOIN MES1.C_SMT_AP_LIST USING (SMT_CODE)
             WHERE WORK_FLAG = '0' AND WO = H_WO AND STATION = H_STATION;
    ELSIF IN_EVENT = 'SEARCH_SLOT_NO'
    THEN
        H_IN_DATA := JSON (IN_DATA);
        H_WO := JSON_EXT.GET_STRING (H_IN_DATA, 'WO');
        H_STATION := JSON_EXT.GET_STRING (H_IN_DATA, 'STATION');
        H_KP_NO := JSON_EXT.GET_STRING (H_IN_DATA, 'KP_NO');

        OPEN RES_TABLE FOR
            SELECT DISTINCT SLOT_NO || ' / ' || B.PROCESS_FLAG     SLOT_NO
              FROM MES4.R_TRAVEL_SN  A
                   JOIN MES1.C_SMT_AP_LIST B USING (SMT_CODE)
             WHERE     WORK_FLAG = '0'
                   AND WO = H_WO
                   AND STATION = H_STATION
                   AND KP_NO = H_KP_NO;
    ELSIF IN_EVENT = 'ADD_CONFIG'
    THEN
        H_IN_DATA := JSON (IN_DATA);
        H_WO := JSON_EXT.GET_STRING (H_IN_DATA, 'WO');
        H_STATION := JSON_EXT.GET_STRING (H_IN_DATA, 'STATION');
        H_KP_NO := JSON_EXT.GET_STRING (H_IN_DATA, 'KP_NO');
        H_SLOT_NO := JSON_EXT.GET_STRING (H_IN_DATA, 'SLOT_NO');
        H_EMP_NO := JSON_EXT.GET_STRING (H_IN_DATA, 'EMP_NO');
        H_IP_CLIENT := JSON_EXT.GET_STRING (H_IN_DATA, 'IP_CLIENT');

        IF H_WO IS NULL
        THEN
            RES :=
                'IN_EVENT = ADD_CONFIG => IN_DATA NOT HAVE H_WO. PLEASE CALL IT CHECK!';
            RAISE H_EXIT;
        END IF;

        IF H_STATION IS NULL
        THEN
            RES :=
                'IN_EVENT = ADD_CONFIG => IN_DATA NOT HAVE H_STATION. PLEASE CALL IT CHECK!';
            RAISE H_EXIT;
        END IF;

        IF H_KP_NO IS NULL
        THEN
            RES :=
                'IN_EVENT = ADD_CONFIG => IN_DATA NOT HAVE H_KP_NO. PLEASE CALL IT CHECK!';
            RAISE H_EXIT;
        END IF;

        IF H_SLOT_NO IS NULL
        THEN
            RES :=
                'IN_EVENT = ADD_CONFIG => IN_DATA NOT HAVE H_SLOT_NO. PLEASE CALL IT CHECK!';
            RAISE H_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO H_COUNT
          FROM MES1.C_MES_CONFIG
         WHERE     MENU_CODE = 'SMT_CONFIG_SPECIAL_WO'
               AND INSTR(FUNCTION_NAME,H_WO) > 0
               AND VALUE1 = H_STATION
               AND VALUE2 = H_KP_NO
               AND VALUE3 = H_SLOT_NO;

        IF H_COUNT > 0
        THEN
            RES := 'DATA HAS EXISTED ON SYSTEM! PLS CHECK!';
            RAISE H_EXIT;
        END IF;

        INSERT INTO MES1.C_MES_CONFIG
             VALUES ('WEB',
                     'SMT_CONFIG_SPECIAL_WO',
                     H_WO||'/'||H_STATION||'/'||H_KP_NO||'/'||H_SLOT_NO,
                     'Y',
                     H_STATION,
                     H_KP_NO,
                     H_SLOT_NO,
                     H_EMP_NO,
                     SYSDATE);

        H_ACTION_DESC :=
               'WO:'
            || H_WO
            || '; STATION:'
            || H_STATION
            || '; KP_NO:'
            || H_KP_NO
            || '; SLOT/PROCESS_FLAG:'
            || H_SLOT_NO
            || ';';

        --INSERT LOG
        INSERT INTO MES4.R_MES_LOG (EMP_NO,
                                    PRG_NAME,
                                    IP_CLIENT,
                                    ACTION_TYPE,
                                    ACTION_DESC,
                                    TIME)
             VALUES (H_EMP_NO,
                     'CLOUD_MES_WEB',
                     H_IP_CLIENT,
                     'ADD-SMT_CONFIG_SPECIAL_WO',
                     H_ACTION_DESC,
                     SYSDATE);

        OPEN RES_TABLE FOR
            SELECT ROW_NUMBER () OVER (ORDER BY A.EDIT_TIME DESC)
                       AS NO,
                   SUBSTR(A.FUNCTION_NAME,0,12)
                       WO,
                   A.FLAG,
                   A.VALUE1
                       STATION,
                   A.VALUE2
                       KP_NO,
                   A.VALUE3
                       SLOT_NO,
                   A.EDIT_EMP,
                   TO_CHAR (A.EDIT_TIME, 'YYYY/MM/DD HH24:MI:SS')
                       EDIT_TIME,
                   ROWIDTOCHAR (ROWID)
                       ACTION
              FROM MES1.C_MES_CONFIG A
             WHERE MENU_CODE = 'SMT_CONFIG_SPECIAL_WO';
    ELSIF IN_EVENT = 'DELETE_CONFIG'
    THEN
        H_IN_DATA := JSON (IN_DATA);
        H_ROWID := JSON_EXT.GET_STRING (H_IN_DATA, 'ROWID');
        H_EMP_NO := JSON_EXT.GET_STRING (H_IN_DATA, 'EMP_NO');
        H_IP_CLIENT := JSON_EXT.GET_STRING (H_IN_DATA, 'IP_CLIENT');
        
        SELECT MES_TYPE||'|'||
               MENU_CODE||'|'||
               FUNCTION_NAME||'|'||
               FLAG||'|'||
               VALUE1||'|'||
               VALUE2||'|'||
               VALUE3||'|'||
               EDIT_EMP||'|'||
               TO_CHAR(EDIT_TIME,'YYYY/MM/SS HH24:MI:SS')
        INTO  H_ACTION_DESC      
        FROM MES1.C_MES_CONFIG WHERE ROWID = H_ROWID;
        
        DELETE FROM MES1.C_MES_CONFIG WHERE ROWID = H_ROWID;             
        
        --INSERT LOG
        INSERT INTO MES4.R_MES_LOG (EMP_NO,
                                    PRG_NAME,
                                    IP_CLIENT,
                                    ACTION_TYPE,
                                    ACTION_DESC,
                                    TIME)
             VALUES (H_EMP_NO,
                     'CLOUD_MES_WEB',
                     H_IP_CLIENT,
                     'DELETE-SMT_CONFIG_SPECIAL_WO',
                     H_ACTION_DESC,
                     SYSDATE); 
        OPEN RES_TABLE FOR
        SELECT ROW_NUMBER () OVER (ORDER BY A.EDIT_TIME DESC)
                       AS NO,
                   SUBSTR(A.FUNCTION_NAME,0,12)
                       WO,
                   A.FLAG,
                   A.VALUE1
                       STATION,
                   A.VALUE2
                       KP_NO,
                   A.VALUE3
                       SLOT_NO,
                   A.EDIT_EMP,
                   TO_CHAR (A.EDIT_TIME, 'YYYY/MM/DD HH24:MI:SS')
                       EDIT_TIME,
                   ROWIDTOCHAR (ROWID)
                       ACTION
              FROM MES1.C_MES_CONFIG A
             WHERE MENU_CODE = 'SMT_CONFIG_SPECIAL_WO';             
    ELSE
        RES := 'IN_EVENT DOES NOT EXIST. PLEASE CALL IT CHECK!';
        RAISE H_EXIT;
    END IF;

    RES := 'OK ' || IN_EVENT;

    COMMIT;
EXCEPTION
    WHEN H_EXIT
    THEN
        ROLLBACK;
    WHEN OTHERS
    THEN
        RES :=
               'EXCEPTION MES1.SMT_CONFIG_SPECIAL_WO: '
            || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
        ROLLBACK;
END;
/
