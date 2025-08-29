CREATE OR REPLACE PROCEDURE MES1.SMT_SN_SCAN (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     CLOB,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Created by Tuan Tran 2024/09/08-------------------------
    T_IN_DATA        JSON;
    T_COUNT          NUMBER;
    T_STATION_NAME   MES1.C_LINE_STATION.STATION_NAME%TYPE;
    T_STATION_NO     MES1.C_GW28_CONFIG.STATION_NO%TYPE;
    T_EMP_NO         MES4.R_MES_LOG.EMP_NO%TYPE;
    T_TR_CODE        MES4.R_TR_CODE_LIST.TR_CODE%TYPE;
    T_START_TIME     MES4.R_TR_CODE_LIST.START_TIME%TYPE;
    T_WO             MES4.R_SN_LINK.WO%TYPE;
    T_WO_WIP         MES4.R_STATION_WIP.WO%TYPE;
    T_TARGET_QTY     MES4.R_WO_BASE.WO_QTY%TYPE;
    T_KP_NO          MES4.R_STATION_WIP.KP_NO%TYPE;
    T_INPUT_QTY      NUMBER;
    T_QTY            NUMBER;
    T_P_SN           MES4.R_SN_LINK.P_SN%TYPE;
    T_P_NO           MES1.C_SFCPDISET.P_NO%TYPE;
    T_MFR_NAME       MES1.C_SFCPDISET.MFR_NAME%TYPE;
    T_LINE_NAME      VARCHAR2 (20);
    T_DATA_SCAN      VARCHAR2 (3000);
    T_IP_CLIENT      VARCHAR2 (50 BYTE);
    T_NEXT_STEP      VARCHAR2 (1000);
    T_SN             VARCHAR2 (200);
    T_WORK_FLAG      VARCHAR2 (1);
    T_FLAG           VARCHAR2 (20);
    T_EXIT           EXCEPTION;
BEGIN
    RES := 'NG';
    T_IN_DATA := JSON (IN_DATA);

    OPEN RES_TABLE FOR SELECT 'NO TABLE RETURN' MESSAGE FROM DUAL;

    ---------------- BEGIN: CONFIG LINE ----------------
    IF IN_EVENT = 'GET_LINE_STATION'
    THEN
        T_IP_CLIENT := JSON_EXT.GET_STRING (T_IN_DATA, 'IP_CLIENT');

        DELETE MES4.R_PTH_QTY_TEMP
         WHERE EDIT_TIME < SYSDATE - 31;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_MES_LOG
         WHERE PRG_NAME = 'SMT_SN_SCAN' AND IP_CLIENT = T_IP_CLIENT;

        IF T_COUNT = 0
        THEN
            OPEN RES_TABLE FOR SELECT 'S0F1;PTH1' AS LINE_STATION FROM DUAL;
        ELSE
            OPEN RES_TABLE FOR
                SELECT ACTION_DESC     AS LINE_STATION
                  FROM MES4.R_MES_LOG
                 WHERE     PRG_NAME = 'SMT_SN_SCAN'
                       AND IP_CLIENT = T_IP_CLIENT
                       AND TIME IN
                               (SELECT MAX (TIME)
                                  FROM MES4.R_MES_LOG
                                 WHERE     PRG_NAME = 'SMT_SN_SCAN'
                                       AND IP_CLIENT = T_IP_CLIENT)
                       AND ROWNUM = 1;
        END IF;
    ELSIF IN_EVENT = 'GET_CMB_LINE'
    THEN
        OPEN RES_TABLE FOR   SELECT DISTINCT LINE_NAME, LINE_SECTION
                               FROM MES1.C_LINE_STATION
                           ORDER BY LINE_NAME;
    ELSIF IN_EVENT = 'GET_CMB_STATION'
    THEN
        T_LINE_NAME := JSON_EXT.GET_STRING (T_IN_DATA, 'LINE_NAME');

        OPEN RES_TABLE FOR   SELECT DISTINCT STATION_NAME
                               FROM MES1.C_LINE_STATION
                              WHERE LINE_NAME || LINE_SECTION = T_LINE_NAME
                           ORDER BY STATION_NAME;
    ELSIF IN_EVENT = 'CONFIG_LINE'
    THEN
        T_LINE_NAME := JSON_EXT.GET_STRING (T_IN_DATA, 'LINE_STATION');
        T_EMP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'LOGIN_EMP');
        T_IP_CLIENT := JSON_EXT.GET_STRING (T_IN_DATA, 'IP_CLIENT');

        INSERT INTO MES4.R_MES_LOG
             VALUES (T_EMP_NO,
                     'SMT_SN_SCAN',
                     T_IP_CLIENT,
                     'CONFIG_LINE',
                     T_LINE_NAME,
                     SYSDATE);
    ---------------- END: CONFIG LINE ----------------

    ---------------- BEGIN: MATERIAL SCAN ----------------
    ELSIF IN_EVENT = 'MATERIAL_SCAN'
    THEN
        T_DATA_SCAN := JSON_EXT.GET_STRING (T_IN_DATA, 'DATA_SCAN');
        T_STATION_NAME := JSON_EXT.GET_STRING (T_IN_DATA, 'STATION_NAME');

        IF T_DATA_SCAN = '' OR T_DATA_SCAN IS NULL
        THEN
            RES := 'DATA_SCAN IS NULL. PLEASE CHECK!';
            RAISE T_EXIT;
        END IF;

        IF T_STATION_NAME = '' OR T_STATION_NAME IS NULL
        THEN
            RES := 'STATION_NAME IS NULL. PLEASE CHECK!';
            RAISE T_EXIT;
        END IF;

        IF T_DATA_SCAN = 'UNDO'
        THEN
            DELETE FROM MES4.R_AP_TEMP
                  WHERE     DATA1 = 'SCADA-GW28'
                        AND DATA2 = (SELECT STATION_NO
                                       FROM MES1.C_GW28_CONFIG
                                      WHERE STATION_NAME = T_STATION_NAME);

            RES := 'OK UNDO ==> INPUT EMP ?';
        ELSE
            SELECT COUNT (*)
              INTO T_COUNT
              FROM MES1.C_GW28_CONFIG
             WHERE STATION_NAME = T_STATION_NAME;

            IF T_COUNT = 0
            THEN
                RES :=
                    'STATION_NAME IS NOT CONFIGURED IN MES1.C_GW28_CONFIG. PLEASE CALL IT CHECK!';
                RAISE T_EXIT;
            END IF;

            SELECT STATION_NO
              INTO T_STATION_NO
              FROM MES1.C_GW28_CONFIG
             WHERE STATION_NAME = T_STATION_NAME AND ROWNUM = 1;

            SELECT COUNT (*)
              INTO T_COUNT
              FROM MES4.R_AP_TEMP
             WHERE     DATA1 = 'SCADA-GW28'
                   AND DATA2 = T_STATION_NO
                   AND DATA3 = '1';

            IF T_COUNT = 0
            THEN
                MES1.PUB_CHECK_EMP (T_DATA_SCAN, T_STATION_NO, RES);

                IF SUBSTR (RES, 1, 2) <> 'OK'
                THEN
                    RAISE T_EXIT;
                END IF;

                RES := 'OK EMP ==> INPUT: ACTION CODE ?';
            ELSE
                MES1.G_STATION_SP_WORKTYPE (T_DATA_SCAN, T_STATION_NO, RES);

                IF SUBSTR (RES, 1, 2) <> 'OK'
                THEN
                    RAISE T_EXIT;
                END IF;

                SELECT COUNT (*)
                  INTO T_COUNT
                  FROM MES4.R_AP_TEMP
                 WHERE     DATA1 = 'SCADA-GW28'
                       AND DATA2 = T_STATION_NO
                       AND DATA3 IN
                               (SELECT MAX (TO_NUMBER (DATA3))
                                  FROM MES4.R_AP_TEMP
                                 WHERE     DATA1 = 'SCADA-GW28'
                                       AND DATA2 = T_STATION_NO)
                       AND DATA6 IS NOT NULL;

                IF T_COUNT = 0
                THEN
                    RES :=
                        'DATA6 IN MES4.R_AP_TEMP IS NULL. PLEASE CALL IT CHECK!';
                    RAISE T_EXIT;
                END IF;

                SELECT DATA6
                  INTO T_NEXT_STEP
                  FROM MES4.R_AP_TEMP
                 WHERE     DATA1 = 'SCADA-GW28'
                       AND DATA2 = T_STATION_NO
                       AND DATA3 IN
                               (SELECT MAX (TO_NUMBER (DATA3))
                                  FROM MES4.R_AP_TEMP
                                 WHERE     DATA1 = 'SCADA-GW28'
                                       AND DATA2 = T_STATION_NO)
                       AND ROWNUM = 1;

                RES := 'OK ==> INPUT: ' || T_NEXT_STEP || ' ?';
            END IF;
        END IF;
    ---------------- END: MATERIAL SCAN ----------------

    ---------------- BEGIN: SN SCAN ----------------
    ELSIF IN_EVENT = 'SN_SCAN'
    THEN
        T_SN := JSON_EXT.GET_STRING (T_IN_DATA, 'SN');
        T_STATION_NAME := JSON_EXT.GET_STRING (T_IN_DATA, 'STATION_NAME');
        T_EMP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'EMP_NO');

        IF T_SN = '' OR T_SN IS NULL
        THEN
            RES := 'SN IS NULL. PLEASE CHECK!';
            RAISE T_EXIT;
        END IF;

        IF T_STATION_NAME = '' OR T_STATION_NAME IS NULL
        THEN
            RES := 'STATION_NAME IS NULL. PLEASE CHECK!';
            RAISE T_EXIT;
        END IF;

        IF LENGTH (T_SN) = 6
        THEN
            T_SN := 'FLH00' || T_SN;
        END IF;

        IF LENGTH (T_SN) = 7
        THEN
            T_SN := 'FLH0' || T_SN;
        END IF;

        IF LENGTH (T_SN) = 8
        THEN
            T_SN := 'FOC' || T_SN;
        END IF;

        IF LENGTH (T_SN) > 30 AND INSTR (T_SN, 'SEA') > 0
        THEN
            T_SN := SUBSTR (T_SN, INSTR (T_SN, 'SEA') + 1, 11);
        END IF;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_TR_CODE_LIST
         WHERE STATION = T_STATION_NAME AND TR_CODE IS NOT NULL;

        IF T_COUNT = 0
        THEN
            RES := T_SN || ' - NO TR_CODE DATA (' || T_STATION_NAME || ')';
            RAISE T_EXIT;
        END IF;

        SELECT START_TIME, TR_CODE
          INTO T_START_TIME, T_TR_CODE
          FROM (  SELECT START_TIME, TR_CODE
                    FROM MES4.R_TR_CODE_LIST
                   WHERE STATION = T_STATION_NAME AND TR_CODE IS NOT NULL
                ORDER BY START_TIME DESC)
         WHERE ROWNUM = 1;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES1.C_LINE_STATION
         WHERE STATION_NAME = T_STATION_NAME AND ROHS_STATUS IS NOT NULL;

        IF T_COUNT > 0
        THEN
            SELECT COUNT (*)
              INTO T_COUNT
              FROM MES4.R_SN_LINK A, MES4.R_WO_BASE B, MES1.C_LINE_STATION C
             WHERE     A.P_SN = T_SN
                   AND A.WO = B.WO
                   AND C.STATION_NAME = T_STATION_NAME
                   AND B.ROHS_STATUS <> C.ROHS_STATUS;

            IF T_COUNT > 0
            THEN
                RES :=
                       T_SN
                    || ' - WO ROHS_STATUS <> LINE_STATION ROHS_STATUS. PLEASE CHECK!';
                RAISE T_EXIT;
            END IF;
        END IF;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_SN_LINK
         WHERE P_SN = T_SN AND ROWNUM = 1;

        IF T_COUNT = 0
        THEN
            SELECT COUNT (*)
              INTO T_COUNT
              FROM MES4.H_SN_LINK
             WHERE P_SN = T_SN AND ROWNUM = 1;

            IF T_COUNT = 0
            THEN
                RES := T_SN || ' - NO DATA KITTING TO SMT LOADING.';
                RAISE T_EXIT;
            ELSE
                SELECT P_SN, WO
                  INTO T_P_SN, T_WO
                  FROM MES4.H_SN_LINK
                 WHERE P_SN = T_SN AND ROWNUM = 1;
            END IF;
        ELSE
            SELECT P_SN, WO
              INTO T_P_SN, T_WO
              FROM MES4.R_SN_LINK
             WHERE P_SN = T_SN AND ROWNUM = 1;
        END IF;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES1.C_SFCPDISET
         WHERE WO = T_WO AND P_NO IS NOT NULL;

        IF T_COUNT > 0
        THEN
            SELECT P_NO, MFR_NAME
              INTO T_P_NO, T_MFR_NAME
              FROM MES1.C_SFCPDISET
             WHERE WO = T_WO AND P_NO IS NOT NULL AND ROWNUM = 1;

            SELECT COUNT (*)
              INTO T_COUNT
              FROM MES4.R_TR_CODE_DETAIL A, MES1.C_MFR_CONFIG B
             WHERE     A.MFR_CODE = B.MFR_CODE
                   AND A.TR_CODE = T_TR_CODE
                   AND A.KP_NO = T_P_NO;

            IF T_COUNT > 0
            THEN
                SELECT COUNT (*)
                  INTO T_COUNT
                  FROM MES4.R_TR_CODE_DETAIL A, MES1.C_MFR_CONFIG B
                 WHERE     A.MFR_CODE = B.MFR_CODE
                       AND A.TR_CODE = T_TR_CODE
                       AND A.KP_NO = T_P_NO
                       AND SUBSTR (TRIM (T_MFR_NAME), 1, 3) <>
                           SUBSTR (TRIM (B.MFR_NAME), 1, 3);

                IF T_COUNT > 0
                THEN
                    RES :=
                           T_P_NO
                        || ' - BELONG TO PDI CONTROL, MANUFACTURER CODE IS INCORRECT.';
                    RAISE T_EXIT;
                END IF;
            ELSE
                RES :=
                       T_P_NO
                    || ' - BELONG TO PDI CONTROL, SYSTEM DID NOT FIND INFO.';
                RAISE T_EXIT;
            END IF;
        END IF;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_TR_PRODUCT_DETAIL
         WHERE     P_SN = T_P_SN
               AND TR_CODE LIKE '%' || SUBSTR (T_STATION_NAME, -3) || '%';

        IF T_COUNT > 0
        THEN
            RES := T_P_SN || ' - HAS SERIAL_NUMBER ALREADY EXITS.';
            RAISE T_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_STATION_WIP
         WHERE STATION = T_STATION_NAME AND WO = T_WO;

        IF T_COUNT = 0
        THEN
            SELECT COUNT (*)
              INTO T_COUNT
              FROM (SELECT WO, P_NO, P_VERSION
                      FROM MES4.R_STATION_WIP
                     WHERE STATION = T_STATION_NAME AND ROWNUM = 1) A,
                   (SELECT P_NO, P_VERSION
                      FROM MES4.R_WO_BASE
                     WHERE WO = T_WO) B
             WHERE A.P_NO = B.P_NO AND A.P_VERSION = B.P_VERSION;

            IF T_COUNT = 0
            THEN
                RES :=
                       T_P_SN
                    || ' - HAS SERIAL_NUMBER TO WO ('
                    || T_WO
                    || '). IF YOU HAVE NOT LOADED YET, PLEASE SWITCH WO TO LOAD.';
                RAISE T_EXIT;
            ELSE
                SELECT A.WO
                  INTO T_WO_WIP
                  FROM (SELECT WO, P_NO, P_VERSION
                          FROM MES4.R_STATION_WIP
                         WHERE STATION = T_STATION_NAME AND ROWNUM = 1) A,
                       (SELECT P_NO, P_VERSION
                          FROM MES4.R_WO_BASE
                         WHERE WO = T_WO) B
                 WHERE     A.P_NO = B.P_NO
                       AND A.P_VERSION = B.P_VERSION
                       AND ROWNUM = 1;
            END IF;
        ELSE
            SELECT WO
              INTO T_WO_WIP
              FROM MES4.R_STATION_WIP
             WHERE STATION = T_STATION_NAME AND WO = T_WO AND ROWNUM = 1;
        END IF;

        --------------- BEGIN: TARGET_QTY ---------------

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_WO_BASE
         WHERE WO = T_WO AND ROWNUM = 1;

        IF T_COUNT = 0
        THEN
            RES := T_WO || ' - WO DOES NOT EXITS.';
            RAISE T_EXIT;
        END IF;

        SELECT WO_QTY
          INTO T_TARGET_QTY
          FROM MES4.R_WO_BASE
         WHERE WO = T_WO AND ROWNUM = 1;

        --------------- END: TARGET_QTY ---------------

        --------------- BEGIN: INPUT_QTY ---------------

        SELECT COUNT (DISTINCT (P_SN))
          INTO T_INPUT_QTY
          FROM MES4.R_TR_PRODUCT_DETAIL
         WHERE     WO = T_WO
               AND TR_CODE LIKE '%' || SUBSTR (T_STATION_NAME, -3) || '%';

        --------------- END: INPUT_QTY ---------------

        T_QTY := 0;

        --------------- BEGIN: CHECK LAST STATION ---------------

        T_FLAG := MES1.IS_LAST_STATION (T_STATION_NAME, T_WO);

        IF T_FLAG = 'TRUE'
        THEN
            T_WORK_FLAG := '1';
        ELSE
            T_WORK_FLAG := '0';
        END IF;

        --------------- END: CHECK LAST STATION ---------------

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_STATION_WIP
         WHERE     WO = T_WO_WIP
               AND STATION = T_STATION_NAME
               AND TR_SN IS NULL
               AND SHORTAGE_FLAG = '0';

        IF T_COUNT > 0
        THEN
            SELECT KP_NO
              INTO T_KP_NO
              FROM MES4.R_STATION_WIP
             WHERE     WO = T_WO_WIP
                   AND STATION = T_STATION_NAME
                   AND TR_SN IS NULL
                   AND SHORTAGE_FLAG = '0'
                   AND ROWNUM = 1;

            RES :=
                   'KP_NO ('
                || T_KP_NO
                || ') IS NOT ONLINE, PLEASE ONLINE THIS KP_NO';
            RAISE T_EXIT;
        END IF;

        --------------- BEGIN: CHECK KP QTY ---------------

        T_FLAG := MES1.CHECK_KP_QTY (T_WO_WIP, T_STATION_NAME, T_EMP_NO);

        IF T_FLAG = 'FALSE'
        THEN
            OPEN RES_TABLE FOR
                  SELECT A.TR_SN,
                         A.KP_NO,
                         A.QTY,
                         B.STANDARD_QTY,
                         A.EXT_QTY,
                         A.DATE_CODE,
                         A.LOT_CODE,
                         T_WO             AS WO,
                         T_TARGET_QTY     AS TARGET_QTY,
                         T_INPUT_QTY      AS INPUT_QTY
                    FROM MES4.R_TR_SN_WIP A, MES4.R_STATION_WIP B
                   WHERE     A.STATION = T_STATION_NAME
                         AND A.WO = T_WO_WIP
                         AND A.TR_SN = B.TR_SN
                ORDER BY EXT_QTY;

            RES :=
                'ALREADY LESS THAN STANDARD QTY OR HAS RUN OUT, PLEASE REFUAL IN TIME.';
            RAISE T_EXIT;
        END IF;

        --------------- END: CHECK KP QTY ---------------

        INSERT INTO MES4.R_TR_PRODUCT_DETAIL (WO,
                                              P_SN,
                                              TR_CODE,
                                              WORK_FLAG,
                                              PROCESS_FLAG,
                                              WORK_TIME)
             VALUES (T_WO,
                     T_P_SN,
                     T_TR_CODE,
                     T_WORK_FLAG,
                     'D',
                     SYSDATE);

        COMMIT;

        --------------- BEGIN: CUT_KP_QTY ---------------

        MES1.CUT_KP_QTY (T_WO_WIP,
                         T_STATION_NAME,
                         T_EMP_NO,
                         RES);

        IF RES <> 'OK'
        THEN
            RAISE T_EXIT;
        END IF;

        --------------- END: CUT_KP_QTY ---------------

        --------------- BEGIN: TARGET_QTY ---------------

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_WO_BASE
         WHERE WO = T_WO AND ROWNUM = 1;

        IF T_COUNT = 0
        THEN
            RES := T_WO || ' - WO DOES NOT EXITS.';
            RAISE T_EXIT;
        END IF;

        SELECT WO_QTY
          INTO T_TARGET_QTY
          FROM MES4.R_WO_BASE
         WHERE WO = T_WO AND ROWNUM = 1;

        --------------- END: TARGET_QTY ---------------

        --------------- BEGIN: INPUT_QTY ---------------

        SELECT COUNT (DISTINCT (P_SN))
          INTO T_INPUT_QTY
          FROM MES4.R_TR_PRODUCT_DETAIL
         WHERE     WO = T_WO
               AND TR_CODE LIKE '%' || SUBSTR (T_STATION_NAME, -3) || '%';

        --------------- END: INPUT_QTY ---------------

        T_QTY := 0;

        OPEN RES_TABLE FOR
              SELECT A.TR_SN,
                     A.KP_NO,
                     A.QTY,
                     B.STANDARD_QTY,
                     A.EXT_QTY,
                     A.DATE_CODE,
                     A.LOT_CODE,
                     T_WO             AS WO,
                     T_TARGET_QTY     AS TARGET_QTY,
                     T_INPUT_QTY      AS INPUT_QTY
                FROM MES4.R_TR_SN_WIP A, MES4.R_STATION_WIP B
               WHERE     A.STATION = T_STATION_NAME
                     AND A.WO = T_WO_WIP
                     AND A.TR_SN = B.TR_SN
            ORDER BY EXT_QTY;

        IF T_INPUT_QTY = T_TARGET_QTY
        THEN
            RES :=
                   'OK '
                || T_SN
                || ', WO ('
                || T_WO
                || ') ALREADY AT THE STATION ('
                || T_STATION_NAME
                || ') COMPLETED.';
        ELSE
            RES := 'OK ' || T_SN;
        END IF;
    ---------------- END: SN SCAN ----------------
    ELSE
        RES := 'IN_EVENT DOES NOT EXIST. PLEASE CALL IT CHECK!';
        RAISE T_EXIT;
    END IF;

    IF IN_EVENT NOT IN ('MATERIAL_SCAN', 'SN_SCAN')
    THEN
        RES := 'OK ' || IN_EVENT;
    END IF;

    COMMIT;
EXCEPTION
    WHEN T_EXIT
    THEN
        ROLLBACK;
    WHEN OTHERS
    THEN
        RES :=
               'EXCEPTION MES1.SMT_SN_SCAN: '
            || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
        ROLLBACK;
END;
/
