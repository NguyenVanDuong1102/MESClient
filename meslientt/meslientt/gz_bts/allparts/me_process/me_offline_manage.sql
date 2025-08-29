CREATE OR REPLACE PROCEDURE MES1.ME_OFFLINE_MANAGE (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     CLOB,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Created by Tuan Tran 2025/05/21-------------------------
    T_IN_DATA           JSON;
    T_COUNT             NUMBER;
    T_P_NO              VARCHAR2 (100);
    T_P_VERSION         VARCHAR2 (100);
    T_PROGRAM_NAME      VARCHAR2 (100);
    T_PROGRAM_COMMENT   VARCHAR2 (100);
    T_SMT_TYPE          VARCHAR2 (100);
    T_DOC_VERSION       VARCHAR2 (100);
    T_SHEET_NAME        VARCHAR2 (100);
    T_SMT_CODE          VARCHAR2 (100);
    T_SMT_CODE_TEMP     VARCHAR2 (100);
    T_FEEDER_TYPE       VARCHAR2 (100);
    T_SLOT_NO           VARCHAR2 (100);
    T_SLOT_NO_OLD       VARCHAR2 (100);
    T_KP_NO             VARCHAR2 (100);
    T_REPLACE_KP        VARCHAR2 (100);
    T_KP_NO_OLD         VARCHAR2 (100);
    T_SUPPORT_PIN       VARCHAR2 (300);
    T_REMARKS           VARCHAR2 (300);
    T_SHARESLOT_FLAG    VARCHAR2 (1);
    T_PROCESS_FLAG      VARCHAR2 (10);
    T_AVL               VARCHAR2 (100);
    T_STANDARD_QTY      VARCHAR2 (100);
    T_TEMP              VARCHAR2 (500);
    T_EMP_NO            VARCHAR2 (50);
    T_ROWID             VARCHAR2 (50);
    T_IP_CLIENT         VARCHAR2 (50);
    T_ACTION_DESC       VARCHAR2 (5000);
    T_LOCATION          VARCHAR2 (5000);
    T_EXIT              EXCEPTION;
BEGIN
    RES := 'NG';
    T_IN_DATA := JSON (IN_DATA);

    OPEN RES_TABLE FOR SELECT 'NO TABLE RETURN' MESSAGE FROM DUAL;

    IF IN_EVENT = 'GET_PRODUCT'
    THEN
        OPEN RES_TABLE FOR   SELECT DISTINCT P_NO
                               FROM MES1.C_PRODUCT_CONFIG
                           ORDER BY P_NO;
    ELSIF IN_EVENT = 'GET_VERSION'
    THEN
        T_P_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'P_NO');

        OPEN RES_TABLE FOR   SELECT DISTINCT P_VERSION
                               FROM MES1.C_PRODUCT_CONFIG
                              WHERE P_NO = T_P_NO
                           ORDER BY P_VERSION;
    ELSIF IN_EVENT = 'GET_DESC'
    THEN
        T_P_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'P_NO');
        T_P_VERSION := JSON_EXT.GET_STRING (T_IN_DATA, 'P_VERSION');

        OPEN RES_TABLE FOR SELECT DISTINCT P_DESC
                             FROM MES1.C_PRODUCT_CONFIG
                            WHERE P_NO = T_P_NO AND P_VERSION = T_P_VERSION;
    ELSIF IN_EVENT = 'GET_PROGRAM'
    THEN
        T_P_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'P_NO');
        T_P_VERSION := JSON_EXT.GET_STRING (T_IN_DATA, 'P_VERSION');

        OPEN RES_TABLE FOR
              SELECT DISTINCT PROGRAM_NAME
                FROM MES1.C_SMT_AP
               WHERE     SMT_CODE IN
                             (SELECT SMT_CODE
                                FROM MES1.C_SMT_AP_PRODUCT
                               WHERE     P_NO = T_P_NO
                                     AND P_VERSION = T_P_VERSION
                                     AND UNUSABLE_FLAG = '0')
                     AND UNUSABLE_FLAG = '0'
            ORDER BY PROGRAM_NAME;
    ELSIF IN_EVENT = 'GET_PROGRAM_COMMENT'
    THEN
        T_P_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'P_NO');
        T_P_VERSION := JSON_EXT.GET_STRING (T_IN_DATA, 'P_VERSION');
        T_PROGRAM_NAME := JSON_EXT.GET_STRING (T_IN_DATA, 'PROGRAM_NAME');

        OPEN RES_TABLE FOR
            SELECT DISTINCT PROGRAM_COMMENT
              FROM MES1.C_SMT_AP
             WHERE     PROGRAM_NAME = T_PROGRAM_NAME
                   AND SMT_CODE IN
                           (SELECT SMT_CODE
                              FROM MES1.C_SMT_AP_PRODUCT
                             WHERE     P_NO = T_P_NO
                                   AND P_VERSION = T_P_VERSION
                                   AND UNUSABLE_FLAG = '0')
                   AND UNUSABLE_FLAG = '0';
    ELSIF IN_EVENT = 'GET_SMT_TYPE'
    THEN
        T_P_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'P_NO');
        T_P_VERSION := JSON_EXT.GET_STRING (T_IN_DATA, 'P_VERSION');
        T_PROGRAM_NAME := JSON_EXT.GET_STRING (T_IN_DATA, 'PROGRAM_NAME');
        T_PROGRAM_COMMENT :=
            JSON_EXT.GET_STRING (T_IN_DATA, 'PROGRAM_COMMENT');

        OPEN RES_TABLE FOR
            SELECT DISTINCT SMT_TYPE
              FROM MES1.C_SMT_AP
             WHERE     PROGRAM_NAME = T_PROGRAM_NAME
                   AND PROGRAM_COMMENT = T_PROGRAM_COMMENT
                   AND SMT_CODE IN
                           (SELECT SMT_CODE
                              FROM MES1.C_SMT_AP_PRODUCT
                             WHERE     P_NO = T_P_NO
                                   AND P_VERSION = T_P_VERSION
                                   AND UNUSABLE_FLAG = '0')
                   AND UNUSABLE_FLAG = '0';
    ELSIF IN_EVENT = 'GET_DOC_VERSION'
    THEN
        T_P_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'P_NO');
        T_P_VERSION := JSON_EXT.GET_STRING (T_IN_DATA, 'P_VERSION');
        T_PROGRAM_NAME := JSON_EXT.GET_STRING (T_IN_DATA, 'PROGRAM_NAME');
        T_PROGRAM_COMMENT :=
            JSON_EXT.GET_STRING (T_IN_DATA, 'PROGRAM_COMMENT');
        T_SMT_TYPE := JSON_EXT.GET_STRING (T_IN_DATA, 'SMT_TYPE');

        OPEN RES_TABLE FOR
            SELECT DISTINCT DOC_VERSION
              FROM MES1.C_SMT_AP
             WHERE     PROGRAM_NAME = T_PROGRAM_NAME
                   AND PROGRAM_COMMENT = T_PROGRAM_COMMENT
                   AND SMT_TYPE = T_SMT_TYPE
                   AND SMT_CODE IN
                           (SELECT SMT_CODE
                              FROM MES1.C_SMT_AP_PRODUCT
                             WHERE     P_NO = T_P_NO
                                   AND P_VERSION = T_P_VERSION
                                   AND UNUSABLE_FLAG = '0')
                   AND UNUSABLE_FLAG = '0';
    ELSIF IN_EVENT = 'GET_SHEET_NAME'
    THEN
        T_P_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'P_NO');
        T_P_VERSION := JSON_EXT.GET_STRING (T_IN_DATA, 'P_VERSION');
        T_PROGRAM_NAME := JSON_EXT.GET_STRING (T_IN_DATA, 'PROGRAM_NAME');
        T_PROGRAM_COMMENT :=
            JSON_EXT.GET_STRING (T_IN_DATA, 'PROGRAM_COMMENT');
        T_SMT_TYPE := JSON_EXT.GET_STRING (T_IN_DATA, 'SMT_TYPE');
        T_DOC_VERSION := JSON_EXT.GET_STRING (T_IN_DATA, 'DOC_VERSION');

        OPEN RES_TABLE FOR
            SELECT DISTINCT SHEET_NAME
              FROM MES1.C_SMT_AP
             WHERE     PROGRAM_NAME = T_PROGRAM_NAME
                   AND PROGRAM_COMMENT = T_PROGRAM_COMMENT
                   AND SMT_TYPE = T_SMT_TYPE
                   AND DOC_VERSION = T_DOC_VERSION
                   AND SMT_CODE IN
                           (SELECT SMT_CODE
                              FROM MES1.C_SMT_AP_PRODUCT
                             WHERE     P_NO = T_P_NO
                                   AND P_VERSION = T_P_VERSION
                                   AND UNUSABLE_FLAG = '0')
                   AND UNUSABLE_FLAG = '0';
    ELSIF IN_EVENT = 'GET_SETUP_SHEET'
    THEN
        T_P_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'P_NO');
        T_P_VERSION := JSON_EXT.GET_STRING (T_IN_DATA, 'P_VERSION');
        T_PROGRAM_NAME := JSON_EXT.GET_STRING (T_IN_DATA, 'PROGRAM_NAME');
        T_PROGRAM_COMMENT :=
            JSON_EXT.GET_STRING (T_IN_DATA, 'PROGRAM_COMMENT');
        T_SMT_TYPE := JSON_EXT.GET_STRING (T_IN_DATA, 'SMT_TYPE');
        T_DOC_VERSION := JSON_EXT.GET_STRING (T_IN_DATA, 'DOC_VERSION');
        T_SHEET_NAME := JSON_EXT.GET_STRING (T_IN_DATA, 'SHEET_NAME');

        IF SUBSTR (T_SMT_TYPE, 1, 3) = 'HSP'
        THEN
            OPEN RES_TABLE FOR
                  SELECT ROWIDTOCHAR (ROWID)                       ACTION,
                         ROW_NUMBER () OVER (ORDER BY SLOT_NO)     AS NO,
                         A.*
                    FROM MES1.C_SMT_AP_LIST A
                   WHERE     SMT_CODE =
                             (SELECT C.SMT_CODE
                                FROM MES1.C_SMT_AP C, MES1.C_SMT_AP_PRODUCT P
                               WHERE     P.P_NO = T_P_NO
                                     AND P.P_VERSION = T_P_VERSION
                                     AND C.PROGRAM_NAME = T_PROGRAM_NAME
                                     AND C.PROGRAM_COMMENT = T_PROGRAM_COMMENT
                                     AND C.DOC_VERSION = T_DOC_VERSION
                                     AND C.SHEET_NAME = T_SHEET_NAME
                                     AND C.SMT_TYPE = T_SMT_TYPE
                                     AND C.UNUSABLE_FLAG = '0'
                                     AND P.SMT_CODE = C.SMT_CODE)
                         AND UNUSABLE_FLAG = '0'
                ORDER BY SLOT_NO;
        ELSE
            OPEN RES_TABLE FOR
                  SELECT ROWIDTOCHAR (ROWID)                        ACTION,
                         ROW_NUMBER () OVER (ORDER BY SEQUENCE)     AS NO,
                         A.*
                    FROM MES1.C_SMT_AP_LIST A
                   WHERE     SMT_CODE =
                             (SELECT C.SMT_CODE
                                FROM MES1.C_SMT_AP C, MES1.C_SMT_AP_PRODUCT P
                               WHERE     P.P_NO = T_P_NO
                                     AND P.P_VERSION = T_P_VERSION
                                     AND C.PROGRAM_NAME = T_PROGRAM_NAME
                                     AND C.PROGRAM_COMMENT = T_PROGRAM_COMMENT
                                     AND C.DOC_VERSION = T_DOC_VERSION
                                     AND C.SHEET_NAME = T_SHEET_NAME
                                     AND C.SMT_TYPE = T_SMT_TYPE
                                     AND C.UNUSABLE_FLAG = '0'
                                     AND P.SMT_CODE = C.SMT_CODE)
                         AND UNUSABLE_FLAG = '0'
                ORDER BY SEQUENCE;
        END IF;
    ELSIF IN_EVENT = 'GET_STATION'
    THEN
        T_SMT_CODE := JSON_EXT.GET_STRING (T_IN_DATA, 'SMT_CODE');

        OPEN RES_TABLE FOR
              SELECT DISTINCT MACHINE_SN
                FROM MES1.C_SMT_AP_MACHINE
               WHERE SMT_CODE = T_SMT_CODE AND UNUSABLE_FLAG = '0'
            ORDER BY MACHINE_SN;
    ELSIF IN_EVENT = 'DROP_SETUP_SHEET'
    THEN
        T_SMT_CODE := JSON_EXT.GET_STRING (T_IN_DATA, 'SMT_CODE');
        T_EMP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'EMP_NO');
        T_IP_CLIENT := JSON_EXT.GET_STRING (T_IN_DATA, 'IP_CLIENT');

        IF T_SMT_CODE IS NULL
        THEN
            RES := 'SMT_CODE IS NULL, PLEASE CHECK.';
            RAISE T_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_STATION_WIP
         WHERE SMT_CODE = T_SMT_CODE;

        IF T_COUNT > 0
        THEN
            RES := 'THIS SETUP SHEET HAS BEEN USED ONLINE, CAN NOT DROP.';
            RAISE T_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_STATION_TEMP
         WHERE SMT_CODE = T_SMT_CODE;

        IF T_COUNT > 0
        THEN
            RES := 'THIS SETUP SHEET HAS BEEN PREPARED, CAN NOT DROP.';
            RAISE T_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_TRAVEL_SN
         WHERE SMT_CODE = T_SMT_CODE AND WORK_FLAG = '0';

        IF T_COUNT > 0
        THEN
            T_TEMP := '';

            FOR CUR IN (SELECT TRAVEL_SN
                          FROM MES4.R_TRAVEL_SN
                         WHERE SMT_CODE = T_SMT_CODE AND WORK_FLAG = '0')
            LOOP
                T_TEMP := CUR.TRAVEL_SN || ', ' || T_TEMP;
            END LOOP;

            RES :=
                   'THIS SETUP SHEET HAS GENERATED A TRAVEL CARD, CAN NOT DROP. PLEASE DELETE TRAVEL SN IN KITTING FIRST. '
                || T_TEMP;
            RAISE T_EXIT;
        END IF;

        UPDATE MES1.C_SMT_AP
           SET UNUSABLE_FLAG = '1'
         WHERE SMT_CODE = T_SMT_CODE;

        UPDATE MES1.C_SMT_AP_LIST
           SET UNUSABLE_FLAG = '1'
         WHERE SMT_CODE = T_SMT_CODE;

        UPDATE MES1.C_SMT_AP_LOCATION
           SET UNUSABLE_FLAG = '1'
         WHERE SMT_CODE = T_SMT_CODE;

        UPDATE MES1.C_SMT_AP_MACHINE
           SET UNUSABLE_FLAG = '1'
         WHERE SMT_CODE = T_SMT_CODE;

        UPDATE MES1.C_SMT_AP_PRODUCT
           SET UNUSABLE_FLAG = '1'
         WHERE SMT_CODE = T_SMT_CODE;

        T_ACTION_DESC := T_EMP_NO || '; ' || T_SMT_CODE;

        INSERT INTO MES4.R_MES_LOG (EMP_NO,
                                    PRG_NAME,
                                    IP_CLIENT,
                                    ACTION_TYPE,
                                    ACTION_DESC,
                                    TIME)
             VALUES (T_EMP_NO,
                     'CLOUD_MES_WEB (ME_OFFLINE_MANAGE)',
                     T_IP_CLIENT,
                     IN_EVENT,
                     T_ACTION_DESC,
                     SYSDATE);
    ELSIF IN_EVENT = 'GET_DATA_BY_ROWID'
    THEN
        T_ROWID := JSON_EXT.GET_STRING (T_IN_DATA, 'ROW_ID');

        T_SUPPORT_PIN := '';
        T_REMARKS := '';
        T_LOCATION := '';

        SELECT SMT_CODE, SLOT_NO, KP_NO
          INTO T_SMT_CODE, T_SLOT_NO, T_KP_NO
          FROM MES1.C_SMT_AP_LIST
         WHERE ROWID = T_ROWID;

        SELECT SUPPORT_PIN, REMARKS
          INTO T_SUPPORT_PIN, T_REMARKS
          FROM MES1.C_SMT_AP
         WHERE SMT_CODE = T_SMT_CODE AND ROWNUM = 1;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES1.C_SMT_AP_LOCATION
         WHERE     SMT_CODE = T_SMT_CODE
               AND SLOT_NO = T_SLOT_NO
               AND KP_NO = T_KP_NO;

        IF T_COUNT > 0
        THEN
            FOR CUR
                IN (  SELECT DISTINCT LOCATION
                        FROM MES1.C_SMT_AP_LOCATION
                       WHERE     SMT_CODE = T_SMT_CODE
                             AND SLOT_NO = T_SLOT_NO
                             AND KP_NO = T_KP_NO
                    ORDER BY LOCATION)
            LOOP
                T_LOCATION := CUR.LOCATION || ', ' || T_LOCATION;
            END LOOP;

            IF SUBSTR (T_LOCATION, -2) = ', '
            THEN
                T_LOCATION := SUBSTR (T_LOCATION, 1, LENGTH (T_LOCATION) - 2);
            END IF;
        END IF;

        OPEN RES_TABLE FOR SELECT SMT_CODE,
                                  SLOT_NO,
                                  FEEDER_TYPE,
                                  AVL,
                                  KP_NO,
                                  STANDARD_QTY,
                                  SEQUENCE,
                                  SHARESLOT_FLAG,
                                  UNUSABLE_FLAG,
                                  PROCESS_FLAG,
                                  REPLACEKP_FLAG,
                                  T_SUPPORT_PIN     AS SUPPORT_PIN,
                                  T_REMARKS         AS REMARKS,
                                  T_LOCATION        AS LOCATION
                             FROM MES1.C_SMT_AP_LIST
                            WHERE ROWID = T_ROWID;
    ELSIF IN_EVENT = 'MODIFY_SETUP_SHEET'
    THEN
        T_SMT_CODE := JSON_EXT.GET_STRING (T_IN_DATA, 'SMT_CODE');
        T_SLOT_NO_OLD := JSON_EXT.GET_STRING (T_IN_DATA, 'SLOT_NO_OLD');
        T_SLOT_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'SLOT_NO');
        T_KP_NO_OLD := JSON_EXT.GET_STRING (T_IN_DATA, 'KP_NO_OLD');
        T_KP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'KP_NO');
        T_FEEDER_TYPE := JSON_EXT.GET_STRING (T_IN_DATA, 'FEEDER_TYPE');
        T_AVL := JSON_EXT.GET_STRING (T_IN_DATA, 'AVL');
        T_PROCESS_FLAG := JSON_EXT.GET_STRING (T_IN_DATA, 'PROCESS_FLAG');
        T_STANDARD_QTY := JSON_EXT.GET_STRING (T_IN_DATA, 'STANDARD_QTY');
        T_PROGRAM_NAME := JSON_EXT.GET_STRING (T_IN_DATA, 'PROGRAM_NAME');
        T_PROGRAM_COMMENT :=
            JSON_EXT.GET_STRING (T_IN_DATA, 'PROGRAM_COMMENT');
        T_SMT_TYPE := JSON_EXT.GET_STRING (T_IN_DATA, 'SMT_TYPE');
        T_SHEET_NAME := JSON_EXT.GET_STRING (T_IN_DATA, 'SHEET_NAME');
        T_DOC_VERSION := JSON_EXT.GET_STRING (T_IN_DATA, 'DOC_VERSION');
        T_SUPPORT_PIN := JSON_EXT.GET_STRING (T_IN_DATA, 'SUPPORT_PIN');
        T_REMARKS := JSON_EXT.GET_STRING (T_IN_DATA, 'REMARKS');
        T_EMP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'EMP_NO');
        T_IP_CLIENT := JSON_EXT.GET_STRING (T_IN_DATA, 'IP_CLIENT');

        IF T_SMT_CODE IS NULL
        THEN
            RES := 'SMT_CODE IS NULL, PLEASE CHECK.';
            RAISE T_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_STATION_WIP
         WHERE SMT_CODE = T_SMT_CODE;

        IF T_COUNT > 0
        THEN
            SELECT STATION
              INTO T_TEMP
              FROM MES4.R_STATION_WIP
             WHERE SMT_CODE = T_SMT_CODE AND ROWNUM = 1;

            RES :=
                   'THIS SETUP SHEET IS ALREADY USED IN STATION: '
                || T_TEMP
                || ', PLEASE MODIFY THE CORRESPONDING SETUP SHEET ONLINE.';
            RAISE T_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_STATION_TEMP
         WHERE SMT_CODE = T_SMT_CODE;

        IF T_COUNT > 0
        THEN
            SELECT STATION
              INTO T_TEMP
              FROM MES4.R_STATION_TEMP
             WHERE SMT_CODE = T_SMT_CODE AND ROWNUM = 1;

            RES :=
                   'THIS SETUP SHEET IS ALREADY PREPARED IN STATION: '
                || T_TEMP
                || ', PLEASE MODIFY THE CORRESPONDING SETUP SHEET ONLINE.';
            RAISE T_EXIT;
        END IF;

        IF T_SLOT_NO <> T_SLOT_NO_OLD
        THEN
            SELECT COUNT (*)
              INTO T_COUNT
              FROM MES1.C_SMT_AP_LIST
             WHERE SLOT_NO = T_SLOT_NO AND SMT_CODE = T_SMT_CODE;

            IF T_COUNT > 0
            THEN
                RES := 'SLOT_NO ALREADY EXIST.';
                RAISE T_EXIT;
            END IF;
        END IF;

        IF T_KP_NO <> T_KP_NO_OLD
        THEN
            SELECT COUNT (*)
              INTO T_COUNT
              FROM MES1.C_SMT_AP_LIST
             WHERE     SLOT_NO = T_SLOT_NO_OLD
                   AND KP_NO = T_KP_NO_OLD
                   AND SMT_CODE = T_SMT_CODE;

            IF T_COUNT > 0
            THEN
                SELECT SHARESLOT_FLAG
                  INTO T_SHARESLOT_FLAG
                  FROM MES1.C_SMT_AP_LIST
                 WHERE     SLOT_NO = T_SLOT_NO_OLD
                       AND KP_NO = T_KP_NO_OLD
                       AND SMT_CODE = T_SMT_CODE
                       AND ROWNUM = 1;
            ELSE
                RES := 'SHARESLOT_FLAG IN MES1.C_SMT_AP_LIST IS NULL.';
                RAISE T_EXIT;
            END IF;

            IF T_SHARESLOT_FLAG = '0'
            THEN
                SELECT COUNT (*)
                  INTO T_COUNT
                  FROM MES1.C_SMT_AP_LIST
                 WHERE KP_NO = T_KP_NO AND SMT_CODE = T_SMT_CODE;

                IF T_COUNT > 0
                THEN
                    RES := 'KP_NO ALREADY EXIST (1).';
                    RAISE T_EXIT;
                END IF;
            ELSIF T_SHARESLOT_FLAG = '1'
            THEN
                SELECT COUNT (*)
                  INTO T_COUNT
                  FROM MES1.C_SMT_AP_LIST
                 WHERE     KP_NO = T_KP_NO
                       AND SMT_CODE = T_SMT_CODE
                       AND SHARESLOT_FLAG = '0';

                IF T_COUNT > 0
                THEN
                    RES := 'KP_NO ALREADY EXIST (2).';
                    RAISE T_EXIT;
                END IF;
            END IF;
        END IF;

        -------------------- BEGIN ----------------------
        SELECT    'MES1.C_SMT_AP_LIST: '
               || SMT_CODE
               || '; '
               || SLOT_NO
               || '; '
               || FEEDER_TYPE
               || '; '
               || AVL
               || '; '
               || KP_NO
               || '; '
               || PROCESS_FLAG
          INTO T_ACTION_DESC
          FROM MES1.C_SMT_AP_LIST
         WHERE     SLOT_NO = T_SLOT_NO_OLD
               AND KP_NO = T_KP_NO_OLD
               AND SMT_CODE = T_SMT_CODE
               AND ROWNUM = 1;

        UPDATE MES1.C_SMT_AP_LIST
           SET SLOT_NO = T_SLOT_NO,
               FEEDER_TYPE = T_FEEDER_TYPE,
               AVL = T_AVL,
               KP_NO = T_KP_NO,
               PROCESS_FLAG = T_PROCESS_FLAG
         WHERE     SLOT_NO = T_SLOT_NO_OLD
               AND KP_NO = T_KP_NO_OLD
               AND SMT_CODE = T_SMT_CODE;

        T_ACTION_DESC :=
               T_ACTION_DESC
            || ' ==> '
            || T_SMT_CODE
            || '; '
            || T_SLOT_NO
            || '; '
            || T_FEEDER_TYPE
            || '; '
            || T_AVL
            || '; '
            || T_KP_NO
            || '; '
            || T_PROCESS_FLAG;

        INSERT INTO MES4.R_MES_LOG (EMP_NO,
                                    PRG_NAME,
                                    IP_CLIENT,
                                    ACTION_TYPE,
                                    ACTION_DESC,
                                    TIME)
             VALUES (T_EMP_NO,
                     'CLOUD_MES_WEB (ME_OFFLINE_MANAGE)',
                     T_IP_CLIENT,
                     IN_EVENT,
                     T_ACTION_DESC,
                     SYSDATE);

        -------------------- END ----------------------

        -------------------- BEGIN ----------------------
        SELECT    'MES1.C_SMT_AP_LOCATION: '
               || SMT_CODE
               || '; '
               || SLOT_NO
               || '; '
               || KP_NO
          INTO T_ACTION_DESC
          FROM MES1.C_SMT_AP_LOCATION
         WHERE     SLOT_NO = T_SLOT_NO_OLD
               AND KP_NO = T_KP_NO_OLD
               AND SMT_CODE = T_SMT_CODE
               AND ROWNUM = 1;

        UPDATE MES1.C_SMT_AP_LOCATION
           SET SLOT_NO = T_SLOT_NO, KP_NO = T_KP_NO
         WHERE     SLOT_NO = T_SLOT_NO_OLD
               AND KP_NO = T_KP_NO_OLD
               AND SMT_CODE = T_SMT_CODE;

        T_ACTION_DESC :=
               T_ACTION_DESC
            || ' ==> '
            || T_SMT_CODE
            || '; '
            || T_SLOT_NO_OLD
            || '; '
            || T_KP_NO_OLD;

        INSERT INTO MES4.R_MES_LOG (EMP_NO,
                                    PRG_NAME,
                                    IP_CLIENT,
                                    ACTION_TYPE,
                                    ACTION_DESC,
                                    TIME)
             VALUES (T_EMP_NO,
                     'CLOUD_MES_WEB (ME_OFFLINE_MANAGE)',
                     T_IP_CLIENT,
                     IN_EVENT,
                     T_ACTION_DESC,
                     SYSDATE);

        -------------------- END ----------------------

        -------------------- BEGIN ----------------------
        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES1.C_REPLACE_KP
         WHERE KP_NO = T_KP_NO AND SMT_CODE = T_SMT_CODE;

        IF T_COUNT > 0
        THEN
            SELECT 'MES1.C_REPLACE_KP: ' || SMT_CODE || '; ' || SLOT_NO
              INTO T_ACTION_DESC
              FROM MES1.C_REPLACE_KP
             WHERE KP_NO = T_KP_NO AND SMT_CODE = T_SMT_CODE AND ROWNUM = 1;

            UPDATE MES1.C_REPLACE_KP
               SET SLOT_NO = T_SLOT_NO
             WHERE KP_NO = T_KP_NO AND SMT_CODE = T_SMT_CODE;

            T_ACTION_DESC :=
                T_ACTION_DESC || ' ==> ' || T_SMT_CODE || '; ' || T_SLOT_NO;

            INSERT INTO MES4.R_MES_LOG (EMP_NO,
                                        PRG_NAME,
                                        IP_CLIENT,
                                        ACTION_TYPE,
                                        ACTION_DESC,
                                        TIME)
                 VALUES (T_EMP_NO,
                         'CLOUD_MES_WEB (ME_OFFLINE_MANAGE)',
                         T_IP_CLIENT,
                         IN_EVENT,
                         T_ACTION_DESC,
                         SYSDATE);
        END IF;

        -------------------- END ----------------------

        IF T_KP_NO_OLD <> T_SLOT_NO OR T_KP_NO_OLD <> T_KP_NO
        THEN
            SELECT COUNT (*)
              INTO T_COUNT
              FROM MES4.R_SMT_AP_CHANGE
             WHERE     SMT_CODE = T_SMT_CODE
                   AND SLOT_NO = T_SLOT_NO_OLD
                   AND KP_NO = T_KP_NO_OLD;

            IF T_COUNT = 0
            THEN
                INSERT INTO MES4.R_SMT_AP_CHANGE (SMT_CODE,
                                                  SLOT_NO,
                                                  KP_NO,
                                                  STANDARD_QTY)
                     VALUES (T_SMT_CODE,
                             T_SLOT_NO_OLD,
                             T_KP_NO_OLD,
                             T_STANDARD_QTY);

                T_ACTION_DESC :=
                       'MES4.R_SMT_AP_CHANGE'
                    || T_SMT_CODE
                    || '; '
                    || T_SLOT_NO_OLD
                    || '; '
                    || T_KP_NO_OLD
                    || '; '
                    || T_STANDARD_QTY;

                INSERT INTO MES4.R_MES_LOG (EMP_NO,
                                            PRG_NAME,
                                            IP_CLIENT,
                                            ACTION_TYPE,
                                            ACTION_DESC,
                                            TIME)
                     VALUES (T_EMP_NO,
                             'CLOUD_MES_WEB (ME_OFFLINE_MANAGE)',
                             T_IP_CLIENT,
                             IN_EVENT,
                             T_ACTION_DESC,
                             SYSDATE);
            END IF;
        END IF;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES1.C_SMT_AP
         WHERE     PROGRAM_NAME = T_PROGRAM_NAME
               AND PROGRAM_COMMENT = T_PROGRAM_COMMENT
               AND SMT_TYPE = T_SMT_TYPE
               AND SHEET_NAME = T_SHEET_NAME
               AND DOC_VERSION = T_DOC_VERSION
               AND UNUSABLE_FLAG = '0';

        IF T_COUNT = 0
        THEN
            SELECT    'MES1.C_SMT_AP: '
                   || SMT_CODE
                   || '; '
                   || PROGRAM_NAME
                   || '; '
                   || PROGRAM_COMMENT
                   || '; '
                   || SMT_TYPE
                   || '; '
                   || SHEET_NAME
                   || '; '
                   || DOC_VERSION
                   || '; '
                   || SUPPORT_PIN
                   || '; '
                   || REMARKS
              INTO T_ACTION_DESC
              FROM MES1.C_SMT_AP
             WHERE SMT_CODE = T_SMT_CODE AND ROWNUM = 1;

            UPDATE MES1.C_SMT_AP
               SET PROGRAM_NAME = T_PROGRAM_NAME,
                   PROGRAM_COMMENT = T_PROGRAM_COMMENT,
                   SMT_TYPE = T_SMT_TYPE,
                   SHEET_NAME = T_SHEET_NAME,
                   DOC_VERSION = T_DOC_VERSION,
                   SUPPORT_PIN = T_SUPPORT_PIN,
                   REMARKS = T_REMARKS
             WHERE SMT_CODE = T_SMT_CODE;

            T_ACTION_DESC :=
                   T_ACTION_DESC
                || ' ==> '
                || T_SMT_CODE
                || '; '
                || T_PROGRAM_NAME
                || '; '
                || T_PROGRAM_COMMENT
                || '; '
                || T_SMT_TYPE
                || '; '
                || T_SHEET_NAME
                || '; '
                || T_DOC_VERSION
                || '; '
                || T_SUPPORT_PIN
                || '; '
                || T_REMARKS;

            INSERT INTO MES4.R_MES_LOG (EMP_NO,
                                        PRG_NAME,
                                        IP_CLIENT,
                                        ACTION_TYPE,
                                        ACTION_DESC,
                                        TIME)
                 VALUES (T_EMP_NO,
                         'CLOUD_MES_WEB (ME_OFFLINE_MANAGE)',
                         T_IP_CLIENT,
                         IN_EVENT,
                         T_ACTION_DESC,
                         SYSDATE);
        ELSE
            SELECT SMT_CODE
              INTO T_SMT_CODE_TEMP
              FROM MES1.C_SMT_AP
             WHERE     PROGRAM_NAME = T_PROGRAM_NAME
                   AND PROGRAM_COMMENT = T_PROGRAM_COMMENT
                   AND SMT_TYPE = T_SMT_TYPE
                   AND SHEET_NAME = T_SHEET_NAME
                   AND DOC_VERSION = T_DOC_VERSION
                   AND UNUSABLE_FLAG = '0'
                   AND ROWNUM = 1;

            IF T_SMT_CODE_TEMP <> T_SMT_CODE
            THEN
                RES :=
                    'THE PROGRAM INFORMATION ALREADY EXISTS, CAN NOT MODIFY.';
                RAISE T_EXIT;
            ELSE
                SELECT COUNT (*)
                  INTO T_COUNT
                  FROM MES1.C_SMT_AP
                 WHERE     PROGRAM_NAME = T_PROGRAM_NAME
                       AND PROGRAM_COMMENT = T_PROGRAM_COMMENT
                       AND SMT_TYPE = T_SMT_TYPE
                       AND SHEET_NAME = T_SHEET_NAME
                       AND DOC_VERSION = T_DOC_VERSION
                       AND SUPPORT_PIN = T_SUPPORT_PIN
                       AND REMARKS = T_REMARKS
                       AND UNUSABLE_FLAG = '0';

                IF T_COUNT = 0
                THEN
                    SELECT    'MES1.C_SMT_AP: '
                           || SMT_CODE
                           || '; '
                           || SUPPORT_PIN
                           || '; '
                           || REMARKS
                      INTO T_ACTION_DESC
                      FROM MES1.C_SMT_AP
                     WHERE SMT_CODE = T_SMT_CODE AND ROWNUM = 1;

                    UPDATE MES1.C_SMT_AP
                       SET SUPPORT_PIN = T_SUPPORT_PIN, REMARKS = T_REMARKS
                     WHERE SMT_CODE = T_SMT_CODE;

                    T_ACTION_DESC :=
                           T_ACTION_DESC
                        || ' ==> '
                        || T_SMT_CODE
                        || '; '
                        || T_SUPPORT_PIN
                        || '; '
                        || T_REMARKS;

                    INSERT INTO MES4.R_MES_LOG (EMP_NO,
                                                PRG_NAME,
                                                IP_CLIENT,
                                                ACTION_TYPE,
                                                ACTION_DESC,
                                                TIME)
                         VALUES (T_EMP_NO,
                                 'CLOUD_MES_WEB (ME_OFFLINE_MANAGE)',
                                 T_IP_CLIENT,
                                 IN_EVENT,
                                 T_ACTION_DESC,
                                 SYSDATE);
                END IF;
            END IF;
        END IF;

        IF SUBSTR (T_SMT_TYPE, 1, 3) = 'HSP'
        THEN
            OPEN RES_TABLE FOR
                  SELECT ROWIDTOCHAR (ROWID)                       ACTION,
                         ROW_NUMBER () OVER (ORDER BY SLOT_NO)     AS NO,
                         A.*
                    FROM MES1.C_SMT_AP_LIST A
                   WHERE SMT_CODE = T_SMT_CODE
                ORDER BY SLOT_NO;
        ELSE
            OPEN RES_TABLE FOR
                  SELECT ROWIDTOCHAR (ROWID)                        ACTION,
                         ROW_NUMBER () OVER (ORDER BY SEQUENCE)     AS NO,
                         A.*
                    FROM MES1.C_SMT_AP_LIST A
                   WHERE SMT_CODE = T_SMT_CODE
                ORDER BY SEQUENCE;
        END IF;
    ELSIF IN_EVENT = 'GET_REPLACE_KP_DATA'
    THEN
        T_SMT_CODE := JSON_EXT.GET_STRING (T_IN_DATA, 'SMT_CODE');
        T_SLOT_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'SLOT_NO');
        T_KP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'KP_NO');

        OPEN RES_TABLE FOR
              SELECT DISTINCT A.REPLACE_KP_NO, B.CUST_KP_DESC
                FROM MES1.C_REPLACE_KP A, MES1.C_CUST_KP_CONFIG B
               WHERE     A.SMT_CODE = T_SMT_CODE
                     AND A.SLOT_NO = T_SLOT_NO
                     AND A.KP_NO = T_KP_NO
                     AND A.REPLACE_KP_NO = B.CUST_KP_NO
            ORDER BY A.REPLACE_KP_NO;
    ELSIF IN_EVENT = 'ADD_NEW_REPLACE_KP'
    THEN
        T_REPLACE_KP := JSON_EXT.GET_STRING (T_IN_DATA, 'REPLACE_KP');
        T_KP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'KP_NO');
        T_SMT_CODE := JSON_EXT.GET_STRING (T_IN_DATA, 'SMT_CODE');
        T_SLOT_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'SLOT_NO');
        T_P_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'P_NO');
        T_P_VERSION := JSON_EXT.GET_STRING (T_IN_DATA, 'P_VERSION');
        T_STANDARD_QTY := JSON_EXT.GET_STRING (T_IN_DATA, 'STANDARD_QTY');
        T_EMP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'EMP_NO');
        T_IP_CLIENT := JSON_EXT.GET_STRING (T_IN_DATA, 'IP_CLIENT');

        IF T_REPLACE_KP IS NULL
        THEN
            RES := 'REPLACE_KP IS NULL, PLEASE CHECK!';
            RAISE T_EXIT;
        END IF;

        IF T_KP_NO IS NULL
        THEN
            RES := 'KP_NO IS NULL, PLEASE CHECK!';
            RAISE T_EXIT;
        END IF;

        IF T_REPLACE_KP = T_KP_NO
        THEN
            RES :=
                'REPLACE_KP SHOULD NOT BE THE SAME AS KP_NO, PLEASE CHECK!';
            RAISE T_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES1.C_CUST_KP_CONFIG
         WHERE CUST_KP_NO = T_REPLACE_KP;

        IF T_COUNT = 0
        THEN
            RES := 'REPLACE_KP DOES NOT EXIST ON SYSTEM.';
            RAISE T_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES1.C_REPLACE_KP A, MES1.C_CUST_KP_CONFIG B
         WHERE     A.SMT_CODE = T_SMT_CODE
               AND A.SLOT_NO = T_SLOT_NO
               AND A.KP_NO = T_KP_NO
               AND A.REPLACE_KP_NO = B.CUST_KP_NO
               AND A.REPLACE_KP_NO = T_REPLACE_KP;

        IF T_COUNT > 0
        THEN
            RES := 'REPLACE_KP ALREADY EXISTS IN REPLACE_KP LIST.';
            RAISE T_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES1.C_SMT_AP_LIST
         WHERE SMT_CODE = T_SMT_CODE AND KP_NO = T_REPLACE_KP;

        IF T_COUNT > 0
        THEN
            RES := 'REPLACE_KP ALREADY EXISTS IN SMT_AP_LIST.';
            RAISE T_EXIT;
        END IF;

        INSERT INTO MES1.C_REPLACE_KP (SMT_CODE,
                                       SLOT_NO,
                                       P_NO,
                                       P_VERSION,
                                       KP_NO,
                                       REPLACE_KP_NO,
                                       STANDARD_QTY,
                                       EDIT_TIME,
                                       EDIT_EMP)
             VALUES (T_SMT_CODE,
                     T_SLOT_NO,
                     T_P_NO,
                     T_P_VERSION,
                     T_KP_NO,
                     T_REPLACE_KP,
                     T_STANDARD_QTY,
                     SYSDATE,
                     T_EMP_NO);

        T_ACTION_DESC :=
               'MES1.C_REPLACE_KP'
            || T_SMT_CODE
            || '; '
            || T_SLOT_NO
            || '; '
            || T_P_NO
            || '; '
            || T_P_VERSION
            || '; '
            || T_KP_NO
            || '; '
            || T_REPLACE_KP
            || '; '
            || T_STANDARD_QTY;

        INSERT INTO MES4.R_MES_LOG (EMP_NO,
                                    PRG_NAME,
                                    IP_CLIENT,
                                    ACTION_TYPE,
                                    ACTION_DESC,
                                    TIME)
             VALUES (T_EMP_NO,
                     'CLOUD_MES_WEB (ME_OFFLINE_MANAGE)',
                     T_IP_CLIENT,
                     IN_EVENT,
                     T_ACTION_DESC,
                     SYSDATE);

        UPDATE MES1.C_SMT_AP_LIST
           SET REPLACEKP_FLAG = '1'
         WHERE     SMT_CODE = T_SMT_CODE
               AND SLOT_NO = T_SLOT_NO
               AND KP_NO = T_KP_NO;
       
    ELSIF IN_EVENT = 'DELETE_REPLACE_KP'
    THEN
        T_REPLACE_KP := JSON_EXT.GET_STRING (T_IN_DATA, 'REPLACE_KP');
        T_KP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'KP_NO');
        T_SMT_CODE := JSON_EXT.GET_STRING (T_IN_DATA, 'SMT_CODE');
        T_SLOT_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'SLOT_NO');
        T_P_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'P_NO');
        T_P_VERSION := JSON_EXT.GET_STRING (T_IN_DATA, 'P_VERSION');
        T_EMP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'EMP_NO');
        T_IP_CLIENT := JSON_EXT.GET_STRING (T_IN_DATA, 'IP_CLIENT');

        SELECT    'MES1.C_REPLACE_KP:  '
               || SMT_CODE
               || '; '
               || SLOT_NO
               || '; '
               || P_NO
               || '; '
               || P_VERSION
               || '; '
               || STATION_NAME
               || '; '
               || KP_NO
               || '; '
               || REPLACE_KP_NO
               || '; '
               || STANDARD_QTY
               || '; '
               || EDIT_TIME
               || '; '
               || EDIT_EMP
          INTO T_ACTION_DESC
          FROM MES1.C_REPLACE_KP
         WHERE     SMT_CODE = T_SMT_CODE
               AND P_NO = T_P_NO
               AND P_VERSION = T_P_VERSION
               AND SLOT_NO = T_SLOT_NO
               AND KP_NO = T_KP_NO
               AND REPLACE_KP_NO = T_REPLACE_KP
               AND ROWNUM = 1;

        DELETE FROM
            MES1.C_REPLACE_KP
              WHERE     SMT_CODE = T_SMT_CODE
                    AND P_NO = T_P_NO
                    AND P_VERSION = T_P_VERSION
                    AND SLOT_NO = T_SLOT_NO
                    AND KP_NO = T_KP_NO
                    AND REPLACE_KP_NO = T_REPLACE_KP;

        INSERT INTO MES4.R_MES_LOG (EMP_NO,
                                    PRG_NAME,
                                    IP_CLIENT,
                                    ACTION_TYPE,
                                    ACTION_DESC,
                                    TIME)
             VALUES (T_EMP_NO,
                     'CLOUD_MES_WEB (ME_OFFLINE_MANAGE)',
                     T_IP_CLIENT,
                     IN_EVENT,
                     T_ACTION_DESC,
                     SYSDATE);

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES1.C_REPLACE_KP A, MES1.C_CUST_KP_CONFIG B
         WHERE     A.SMT_CODE = T_SMT_CODE
               AND A.SLOT_NO = T_SLOT_NO
               AND A.KP_NO = T_KP_NO
               AND A.REPLACE_KP_NO = B.CUST_KP_NO;

        IF T_COUNT = 0
        THEN
            UPDATE MES1.C_SMT_AP_LIST
               SET REPLACEKP_FLAG = '0'
             WHERE     SMT_CODE = T_SMT_CODE
                   AND SLOT_NO = T_SLOT_NO
                   AND KP_NO = T_KP_NO;
        END IF;
    ELSIF IN_EVENT = 'GET_DATA_EXPORT'
    THEN
        T_SMT_CODE := JSON_EXT.GET_STRING (T_IN_DATA, 'SMT_CODE');

        IF T_SMT_CODE IS NULL
        THEN
            RES := 'SMT_CODE IS NULL, PLEASE CHECK.';
            RAISE T_EXIT;
        END IF;

        OPEN RES_TABLE FOR
              SELECT A.SLOT_NO                                 AS "SLOT NO",
                     A.FEEDER_TYPE                             AS "FEEDER",
                     A.KP_NO                                   AS "MATERIAL NO",
                     A.AVL,
                     B.CUST_KP_DESC                            AS "DESCRIPTION",
                     A.STANDARD_QTY                            AS "QTY",
                     LISTAGG (C.LOCATION, ',')
                         WITHIN GROUP (ORDER BY C.LOCATION)    AS "LOCATION"
                FROM MES1.C_SMT_AP_LIST A
                     JOIN MES1.C_CUST_KP_CONFIG B ON A.KP_NO = B.CUST_KP_NO
                     JOIN MES1.C_SMT_AP_LOCATION C
                         ON     A.SMT_CODE = C.SMT_CODE
                            AND A.SLOT_NO = C.SLOT_NO
                            AND A.KP_NO = C.KP_NO
               WHERE A.SMT_CODE = T_SMT_CODE
            GROUP BY A.SLOT_NO,
                     A.FEEDER_TYPE,
                     A.KP_NO,
                     A.AVL,
                     B.CUST_KP_DESC,
                     A.STANDARD_QTY;
    ELSE
        RES := 'IN_EVENT DOES NOT EXIST. PLEASE CALL IT CHECK!';
        RAISE T_EXIT;
    END IF;

    RES := 'OK ' || IN_EVENT;

    COMMIT;
EXCEPTION
    WHEN T_EXIT
    THEN
        ROLLBACK;
    WHEN OTHERS
    THEN
        RES :=
               'EXCEPTION MES1.ME_OFFLINE_MANAGE: '
            || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
        ROLLBACK;
END;