CREATE OR REPLACE PROCEDURE MES1.TEST_SHOW_DATA (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     VARCHAR2,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    T_IN_DATA         JSON;
    T_COUNT           NUMBER;
    T_TOTAL_TIME      NUMBER;
    T_INTV_TIME       NUMBER;
    T_CONTROL_TIME    NUMBER;
    T_LOCATION_FLAG   VARCHAR2 (20 BYTE);
    T_EMP_NO          VARCHAR2 (20 BYTE);
    T_TR_SN           VARCHAR2 (50 BYTE);
    T_CUST_KP_NO      VARCHAR2 (50 BYTE);
    T_MSD_LEVEL       VARCHAR2 (5 BYTE);
    T_EXIT            EXCEPTION;
BEGIN
    RES := 'NG';
    T_IN_DATA := JSON (IN_DATA);

    OPEN RES_TABLE FOR SELECT 'NO TABLE RETURN' MESSAGE FROM DUAL;

    IF IN_EVENT = 'GET_DATA'
    THEN
        OPEN RES_TABLE FOR
              SELECT MKD.TR_SN,
                     TS.CUST_KP_NO,
                     DECODE (MKD.LOCATION_FLAG,
                             0, 'Open box',
                             1, 'Packing',
                             2, 'In the dryer',
                             3, 'In the oven',
                             'N/A')
                         LOCATION,
                     MKD.TOTAL_TIME
                         EXPOSED_TIME,
                     TO_CHAR (TC.CONTROL_TIME - MKD.TOTAL_TIME, '99990.99999')
                         AS "Overplus Time",
                     DECODE (
                         MKD.ACTION_CODE,
                         '0', 'IQC check',
                         '1', 'Vacuum packing',
                         '2', 'In to dryer',
                         '3', 'Out of dryer',
                         '4', 'Start drying',
                         '5', 'End dryer',
                         '6', 'Replenish new material to line/Change new material',
                         '7', 'Remove old material to empty tray/Discard old material',
                         'a', 'Separate material',
                         'b', 'Prepare material',
                         'N/A')
                         ACTION_DES,
                     MKD.EMP_NO,
                     MKD.WORK_TIME,
                     DECODE (MKD.WORK_FLAG,
                             '0', 'Stop counting time',
                             '1', 'Counting time',
                             'N/A')
                         WORK_FLAG,
                     DECODE (MKD.KP_FLAG,
                             '0', 'Empty tray',
                             '1', 'Busy tray',
                             'N/A')
                         KP_FLAG
                FROM (SELECT *
                        FROM MES4.R_MSD_KP_DETAIL
                       WHERE TR_SN = 'P19102400009') MKD,
                     (SELECT *
                        FROM MES4.R_TR_SN
                       WHERE CUST_KP_NO = 'P163955' AND TR_SN = 'P19102400009')
                     TS,
                     MES1.C_KP_TIME_CONTROL TC
               WHERE     MKD.TR_SN = TS.TR_SN
                     AND TC.CUST_KP_NO = TS.CUST_KP_NO
                     AND TC.MFR_KP_NO = TS.MFR_KP_NO
            ORDER BY TR_SN, CUST_KP_NO, WORK_TIME;
    ELSIF IN_EVENT = 'CHECK_TRSN_OPEN_PACK'
    THEN
        T_TR_SN := JSON_EXT.GET_STRING (T_IN_DATA, 'TR_SN');

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_TR_SN
         WHERE    TR_SN = UPPER (T_TR_SN)
               OR PKG_ID = UPPER (T_TR_SN)
               OR PKG_ID = SUBSTR (UPPER (T_TR_SN), 2);

        IF T_COUNT = 0
        THEN
            RES := 'IQC - ' || T_TR_SN || ' : TR_SN NOT EXIST ON SYSTEM.';
            RAISE T_EXIT;
        END IF;

        SELECT TR_SN
          INTO T_TR_SN
          FROM MES4.R_TR_SN
         WHERE    TR_SN = UPPER (T_TR_SN)
               OR PKG_ID = UPPER (T_TR_SN)
               OR PKG_ID = SUBSTR (UPPER (T_TR_SN), 2) AND ROWNUM = 1;

        SELECT CUST_KP_NO
          INTO T_CUST_KP_NO
          FROM MES4.R_TR_SN
         WHERE    TR_SN = UPPER (T_TR_SN)
               OR PKG_ID = UPPER (T_TR_SN)
               OR PKG_ID = SUBSTR (UPPER (T_TR_SN), 2) AND ROWNUM = 1;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_TR_SN
         WHERE TR_SN = T_TR_SN AND WORK_FLAG = '1';

        IF T_COUNT > 0
        THEN
            RES := 'KITTING - ' || T_TR_SN || ' : TR_SN USE UP.';
            RAISE T_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_TR_SN_WIP
         WHERE TR_SN = T_TR_SN AND WORK_FLAG = '1';

        IF T_COUNT > 0
        THEN
            RES :=
                   'KITTING - ('
                || T_TR_SN
                || ') : TR_SN IS ONLINE, NOT INSPECTION.';
            RAISE T_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_TR_SN A, MES1.C_KP_TIME_CONTROL B, MES1.C_MFR_CONFIG C
         WHERE     A.TR_SN = T_TR_SN
               AND A.CUST_KP_NO = B.CUST_KP_NO
               AND A.MFR_KP_NO = B.MFR_KP_NO
               AND A.MFR_CODE = C.MFR_CODE
               AND B.MFR_NAME = C.MFR_NAME;

        IF T_COUNT = 0
        THEN
            RES :=
                   'KITTING - TR_SN ('
                || T_TR_SN
                || ') CORRESPONDING KP ('
                || T_CUST_KP_NO
                || ') IT IS NOT INCLUDED IN THE TIMEOUT CONTROL';
            RAISE T_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_MSD_KP_CONTROL   RMKC,
               MES1.C_KP_TIME_CONTROL  CKTC,
               MES4.R_TR_SN            RTS
         WHERE     RMKC.TR_SN = T_TR_SN
               AND RTS.CUST_KP_NO = CKTC.CUST_KP_NO
               AND RMKC.KP_LEVEL = CKTC.KP_LEVEL
               AND RTS.TR_SN = RMKC.TR_SN
               AND ROWNUM = 1;

        IF T_COUNT = 0
        THEN
            SELECT COUNT (*)
              INTO T_COUNT
              FROM MES1.C_KP_TIME_CONTROL  CKTC,
                   MES4.R_TR_SN            RTS,
                   MES1.C_MFR_CONFIG       MFR
             WHERE     RTS.TR_SN = T_TR_SN
                   AND RTS.CUST_KP_NO = CKTC.CUST_KP_NO
                   AND RTS.MFR_KP_NO = CKTC.MFR_KP_NO
                   AND RTS.MFR_CODE = MFR.MFR_CODE
                   AND CKTC.MFR_NAME = MFR.MFR_NAME;

            IF T_COUNT = 0
            THEN
                RES := 'NO KP_TIME_CONTROL OR TR_SN DATA.';
                RAISE T_EXIT;
            ELSE
                OPEN RES_TABLE FOR
                    SELECT DECODE (CKTC.KP_LEVEL,
                                   'NA', 'NA',
                                   SUBSTR (CKTC.KP_LEVEL, 1, 1))
                               MSD_LEVEL,
                           CKTC.CONTROL_TIME
                               FLOOR_LIFE,
                           CKTC.CONTROL_TIME
                               LEFT_LIFE
                      FROM MES1.C_KP_TIME_CONTROL  CKTC,
                           MES4.R_TR_SN            RTS,
                           MES1.C_MFR_CONFIG       MFR
                     WHERE     RTS.TR_SN = T_TR_SN
                           AND RTS.CUST_KP_NO = CKTC.CUST_KP_NO
                           AND RTS.MFR_KP_NO = CKTC.MFR_KP_NO
                           AND RTS.MFR_CODE = MFR.MFR_CODE
                           AND CKTC.MFR_NAME = MFR.MFR_NAME
                           AND ROWNUM = 1;
            END IF;
        ELSE
            SELECT DECODE (CKTC.KP_LEVEL,
                           'NA', 'NA',
                           SUBSTR (CKTC.KP_LEVEL, 1, 1))    KP_LEVEL,
                   CKTC.CONTROL_TIME,
                   RMKC.LOCATION_FLAG,
                   RMKC.TOTAL_TIME
              INTO T_MSD_LEVEL,
                   T_CONTROL_TIME,
                   T_LOCATION_FLAG,
                   T_TOTAL_TIME
              FROM MES4.R_MSD_KP_CONTROL   RMKC,
                   MES1.C_KP_TIME_CONTROL  CKTC,
                   MES4.R_TR_SN            RTS
             WHERE     RMKC.TR_SN = T_TR_SN
                   AND RTS.CUST_KP_NO = CKTC.CUST_KP_NO
                   AND RMKC.KP_LEVEL = CKTC.KP_LEVEL
                   AND RTS.TR_SN = RMKC.TR_SN
                   AND ROWNUM = 1;

            IF T_LOCATION_FLAG <> '1'
            THEN
                IF T_LOCATION_FLAG = '0'
                THEN
                    RES := 'EXPOSED IN AIR';
                ELSIF T_LOCATION_FLAG = '1'
                THEN
                    RES := 'PACKING';
                ELSIF T_LOCATION_FLAG = '2'
                THEN
                    RES := 'IN DRYING BOX';
                ELSIF T_LOCATION_FLAG = '3'
                THEN
                    RES := 'IN ROAST BOX';
                ELSE
                    RES := 'IN OTHER LOCATION';
                END IF;

                RES := 'TR_SN IS ' || RES || ', NOT IN PACKING.';
                RAISE T_EXIT;
            ELSE
                IF (T_CONTROL_TIME - T_TOTAL_TIME) <= 0
                THEN
                    RES :=
                        'THE MATERIAL HAS PASSED CONTROL TIME, PLEASE TAKE IT TO BAKE.';
                    RAISE T_EXIT;
                ELSE
                    OPEN RES_TABLE FOR
                        SELECT DECODE (CKTC.KP_LEVEL,
                                       'NA', 'NA',
                                       SUBSTR (CKTC.KP_LEVEL, 1, 1))
                                   MSD_LEVEL,
                               CKTC.CONTROL_TIME
                                   FLOOR_LIFE,
                               (T_CONTROL_TIME - T_TOTAL_TIME)
                                   LEFT_LIFE
                          FROM MES4.R_MSD_KP_CONTROL   RMKC,
                               MES1.C_KP_TIME_CONTROL  CKTC,
                               MES4.R_TR_SN            RTS
                         WHERE     RMKC.TR_SN = T_TR_SN
                               AND RTS.CUST_KP_NO = CKTC.CUST_KP_NO
                               AND RMKC.KP_LEVEL = CKTC.KP_LEVEL
                               AND RTS.TR_SN = RMKC.TR_SN
                               AND ROWNUM = 1;
                END IF;
            END IF;
        END IF;
    ELSIF IN_EVENT = 'OPEN_PACK'
    THEN
        T_TR_SN := JSON_EXT.GET_STRING (T_IN_DATA, 'TR_SN');
        T_MSD_LEVEL := JSON_EXT.GET_STRING (T_IN_DATA, 'MSD_LEVEL');
        T_EMP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'EMP_NO');

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_TR_SN
         WHERE    TR_SN = UPPER (T_TR_SN)
               OR PKG_ID = UPPER (T_TR_SN)
               OR PKG_ID = SUBSTR (UPPER (T_TR_SN), 2);

        IF T_COUNT = 0
        THEN
            RES := 'IQC - ' || T_TR_SN || ' : TR_SN NOT EXIST ON SYSTEM.';
            RAISE T_EXIT;
        END IF;

        SELECT TR_SN
          INTO T_TR_SN
          FROM MES4.R_TR_SN
         WHERE    TR_SN = UPPER (T_TR_SN)
               OR PKG_ID = UPPER (T_TR_SN)
               OR PKG_ID = SUBSTR (UPPER (T_TR_SN), 2) AND ROWNUM = 1;

        SELECT CUST_KP_NO
          INTO T_CUST_KP_NO
          FROM MES4.R_TR_SN
         WHERE    TR_SN = UPPER (T_TR_SN)
               OR PKG_ID = UPPER (T_TR_SN)
               OR PKG_ID = SUBSTR (UPPER (T_TR_SN), 2) AND ROWNUM = 1;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_TR_SN
         WHERE TR_SN = T_TR_SN AND WORK_FLAG = '1';

        IF T_COUNT > 0
        THEN
            RES := 'KITTING - ' || T_TR_SN || ' : TR_SN USE UP.';
            RAISE T_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_TR_SN_WIP
         WHERE TR_SN = T_TR_SN AND WORK_FLAG = '1';

        IF T_COUNT > 0
        THEN
            RES :=
                   'KITTING - ('
                || T_TR_SN
                || ') : TR_SN IS ONLINE, NOT INSPECTION.';
            RAISE T_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_TR_SN A, MES1.C_KP_TIME_CONTROL B, MES1.C_MFR_CONFIG C
         WHERE     A.TR_SN = T_TR_SN
               AND A.CUST_KP_NO = B.CUST_KP_NO
               AND A.MFR_KP_NO = B.MFR_KP_NO
               AND A.MFR_CODE = C.MFR_CODE
               AND B.MFR_NAME = C.MFR_NAME;

        IF T_COUNT = 0
        THEN
            RES :=
                   'KITTING - TR_SN ('
                || T_TR_SN
                || ') CORRESPONDING KP ('
                || T_CUST_KP_NO
                || ') IT IS NOT INCLUDED IN THE TIMEOUT CONTROL';
            RAISE T_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_MSD_KP_CONTROL
         WHERE TR_SN = T_TR_SN;

        IF T_COUNT = 0
        THEN
            INSERT INTO MES4.R_MSD_KP_CONTROL (TR_SN,
                                               LOCATION_FLAG,
                                               TOTAL_TIME,
                                               WORK_TIME,
                                               ACTION_CODE,
                                               WORK_FLAG,
                                               EMP_NO,
                                               KP_LEVEL)
                 VALUES (T_TR_SN,
                         '0',
                         '0',
                         SYSDATE,
                         '10',
                         '1',
                         T_EMP_NO,
                         T_MSD_LEVEL);
        ELSE
            UPDATE MES4.R_MSD_KP_CONTROL
               SET WORK_TIME = SYSDATE,
                   LOCATION_FLAG = '0',
                   ACTION_CODE = '10',
                   WORK_FLAG = '1',
                   EMP_NO = T_EMP_NO
             WHERE TR_SN = T_TR_SN;
        END IF;

        SELECT TOTAL_TIME
          INTO T_TOTAL_TIME
          FROM MES4.R_MSD_KP_CONTROL
         WHERE TR_SN = T_TR_SN AND ROWNUM = 1;

        INSERT INTO MES4.R_MSD_KP_DETAIL (TR_SN,
                                          LOCATION_FLAG,
                                          TOTAL_TIME,
                                          KP_FLAG,
                                          WORK_FLAG,
                                          ACTION_CODE,
                                          WORK_TIME,
                                          EMP_NO)
             VALUES (T_TR_SN,
                     '0',
                     T_TOTAL_TIME,
                     '1',
                     '1',
                     '10',
                     SYSDATE,
                     T_EMP_NO);
    ELSIF IN_EVENT = 'CHECK_TRSN_CLOSE_PACK'
    THEN
        T_TR_SN := JSON_EXT.GET_STRING (T_IN_DATA, 'TR_SN');

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_TR_SN
         WHERE    TR_SN = UPPER (T_TR_SN)
               OR PKG_ID = UPPER (T_TR_SN)
               OR PKG_ID = SUBSTR (UPPER (T_TR_SN), 2);

        IF T_COUNT = 0
        THEN
            RES := 'IQC - ' || T_TR_SN || ' : TR_SN NOT EXIST ON SYSTEM.';
            RAISE T_EXIT;
        END IF;

        SELECT TR_SN
          INTO T_TR_SN
          FROM MES4.R_TR_SN
         WHERE    TR_SN = UPPER (T_TR_SN)
               OR PKG_ID = UPPER (T_TR_SN)
               OR PKG_ID = SUBSTR (UPPER (T_TR_SN), 2) AND ROWNUM = 1;

        SELECT CUST_KP_NO
          INTO T_CUST_KP_NO
          FROM MES4.R_TR_SN
         WHERE    TR_SN = UPPER (T_TR_SN)
               OR PKG_ID = UPPER (T_TR_SN)
               OR PKG_ID = SUBSTR (UPPER (T_TR_SN), 2) AND ROWNUM = 1;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_TR_SN
         WHERE TR_SN = T_TR_SN AND WORK_FLAG = '1';

        IF T_COUNT > 0
        THEN
            RES := 'KITTING - ' || T_TR_SN || ' : TR_SN USE UP.';
            RAISE T_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_TR_SN_WIP
         WHERE TR_SN = T_TR_SN AND WORK_FLAG = '1';

        IF T_COUNT > 0
        THEN
            RES :=
                   'KITTING - ('
                || T_TR_SN
                || ') : TR_SN IS ONLINE, NOT PACKED.';
            RAISE T_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_TR_SN A, MES1.C_KP_TIME_CONTROL B, MES1.C_MFR_CONFIG C
         WHERE     A.TR_SN = T_TR_SN
               AND A.CUST_KP_NO = B.CUST_KP_NO
               AND A.MFR_KP_NO = B.MFR_KP_NO
               AND A.MFR_CODE = C.MFR_CODE
               AND B.MFR_NAME = C.MFR_NAME;

        IF T_COUNT = 0
        THEN
            RES :=
                   'KITTING - TR_SN ('
                || T_TR_SN
                || ') CORRESPONDING KP ('
                || T_CUST_KP_NO
                || ') IT IS NOT INCLUDED IN THE TIMEOUT CONTROL';
            RAISE T_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_MSD_KP_CONTROL   RMKC,
               MES1.C_KP_TIME_CONTROL  CKTC,
               MES4.R_TR_SN            RTS
         WHERE     RMKC.TR_SN = T_TR_SN
               AND RTS.CUST_KP_NO = CKTC.CUST_KP_NO
               AND RMKC.KP_LEVEL = CKTC.KP_LEVEL
               AND RTS.TR_SN = RMKC.TR_SN
               AND ROWNUM = 1;

        IF T_COUNT = 0
        THEN
            RES :=
                'THERE IS NO UNPACKING RECORD FOR THIS MATERIAL, NO NEED TO RECORD.';
            RAISE T_EXIT;
        ELSE
            SELECT RMKC.LOCATION_FLAG,
                   TO_CHAR (
                       (  CKTC.CONTROL_TIME
                        - RMKC.TOTAL_TIME
                        - (SYSDATE - RMKC.WORK_TIME) * 24),
                       '99999.99999')
              INTO T_LOCATION_FLAG, T_INTV_TIME
              FROM MES4.R_MSD_KP_CONTROL   RMKC,
                   MES1.C_KP_TIME_CONTROL  CKTC,
                   MES4.R_TR_SN            RTS
             WHERE     RMKC.TR_SN = T_TR_SN
                   AND RTS.CUST_KP_NO = CKTC.CUST_KP_NO
                   AND RMKC.KP_LEVEL = CKTC.KP_LEVEL
                   AND RTS.TR_SN = RMKC.TR_SN
                   AND ROWNUM = 1;

            IF T_LOCATION_FLAG <> '0'
            THEN
                IF T_LOCATION_FLAG = '0'
                THEN
                    RES := 'EXPOSED IN AIR';
                ELSIF T_LOCATION_FLAG = '1'
                THEN
                    RES := 'PACKING';
                ELSIF T_LOCATION_FLAG = '2'
                THEN
                    RES := 'IN DRYING BOX';
                ELSIF T_LOCATION_FLAG = '3'
                THEN
                    RES := 'IN ROAST BOX';
                ELSE
                    RES := 'IN OTHER LOCATION';
                END IF;

                RES := 'TR_SN IS ' || RES || ', NOT EXPOSED IN AIR.';
                RAISE T_EXIT;
            ELSE
                IF T_INTV_TIME <= 0
                THEN
                    RES :=
                        'THE MATERIAL HAS PASSED CONTROL TIME, PLEASE TAKE IT TO BAKE.';
                    RAISE T_EXIT;
                ELSE
                    OPEN RES_TABLE FOR
                        SELECT DECODE (CKTC.KP_LEVEL,
                                       'NA', 'NA',
                                       SUBSTR (CKTC.KP_LEVEL, 1, 1))
                                   MSD_LEVEL,
                               CKTC.CONTROL_TIME
                                   FLOOR_LIFE,
                               TRIM (
                                   TO_CHAR (
                                       (  CKTC.CONTROL_TIME
                                        - RMKC.TOTAL_TIME
                                        - (SYSDATE - RMKC.WORK_TIME) * 24),
                                       '99999.99999'))
                                   LEFT_LIFE
                          FROM MES4.R_MSD_KP_CONTROL   RMKC,
                               MES1.C_KP_TIME_CONTROL  CKTC,
                               MES4.R_TR_SN            RTS
                         WHERE     RMKC.TR_SN = T_TR_SN
                               AND RTS.CUST_KP_NO = CKTC.CUST_KP_NO
                               AND RMKC.KP_LEVEL = CKTC.KP_LEVEL
                               AND RTS.TR_SN = RMKC.TR_SN
                               AND ROWNUM = 1;
                END IF;
            END IF;
        END IF;
    ELSIF IN_EVENT = 'CLOSE_PACK'
    THEN
        T_TR_SN := JSON_EXT.GET_STRING (T_IN_DATA, 'TR_SN');

        UPDATE MES4.R_MSD_KP_DETAIL
           SET END_TIME = SYSDATE
         WHERE TR_SN = T_TR_SN;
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
        RES := 'EXCEPTION MES1.TEST_SHOW_DATA';
        ROLLBACK;
END;
