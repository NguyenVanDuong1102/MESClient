CREATE OR REPLACE PROCEDURE MES1.SMT_STENCIL (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     CLOB,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Created by Tuan Tran 2024/03/22-------------------------
    T_IN_DATA        JSON;
    T_COUNT          NUMBER;
    T_WO             VARCHAR2 (20);
    T_OLD_WO         VARCHAR2 (20);
    T_EMP_NO         VARCHAR2 (20);
    T_STENCIL_SN     MES1.C_STENCIL_BASE.STENCIL_SN%TYPE;
    T_LINE_NAME      MES4.R_STENCIL_WHS.LINE_NAME%TYPE;
    T_STATION_NAME   MES4.R_STENCIL_WHS.STATION_NAME%TYPE;
    T_WORK_FLAG      MES1.C_STENCIL_BASE.WORK_FLAG%TYPE;
    T_EXIT           EXCEPTION;
BEGIN
    RES := 'NG';
    T_IN_DATA := JSON (IN_DATA);

    OPEN RES_TABLE FOR SELECT 'NO TABLE RETURN' MESSAGE FROM DUAL;

    IF IN_EVENT = 'GET_STENCIL_LIST_DATA'
    THEN
        OPEN RES_TABLE FOR
              SELECT ROW_NUMBER () OVER (ORDER BY A.STENCIL_SN)    AS NO,
                     A.STENCIL_SN,
                     A.MFR_SN,
                     DECODE (A.WORK_FLAG,
                             '2', 'READY',
                             '3', 'ONLINE',
                             'OTHER')                              STATUS,
                     A.PROCESS,
                     A.LOCATION,
                     B.LINE_NAME,
                     B.STATION_NAME,
                     B.WO
                FROM (SELECT STENCIL_SN,
                             MFR_SN,
                             WORK_FLAG,
                             PROCESS,
                             LOCATION
                        FROM MES1.C_STENCIL_BASE
                       WHERE WORK_FLAG = '2' OR WORK_FLAG = '3') A,
                     (SELECT STENCIL_SN,
                             LINE_NAME,
                             STATION_NAME,
                             WO
                        FROM MES4.R_STENCIL_WIP) B
               WHERE A.STENCIL_SN = B.STENCIL_SN(+)
            ORDER BY STENCIL_SN;
    ELSIF IN_EVENT = 'GET_ALARM_LIST_DATA'
    THEN
        OPEN RES_TABLE FOR
              SELECT ROW_NUMBER () OVER (ORDER BY CW.STATION_NAME)
                         AS NO,
                     CW.STATION_NAME
                         STATION,
                     DECODE (
                         DECODE (GA.ALARM_FLAG,
                                 '0', '',
                                 '1', GA.ALARM_REASON),
                         '0', 'NO STENCIL USED',
                         '1', 'STENCIL EXCEEDS STANDARD',
                         '2', 'STENCIL TIMEOUT')
                         ALERT_REASON,
                     WB.P_NO
                         PRODUCT,
                     WB.P_VERSION
                         VERSION,
                     TW.WO
                         WO,
                     TW.STENCIL_SN
                         STENCIL_SN,
                     TW.USE_TIMES
                         CURRENT_USE_TIMES,
                     CB.ALERT_TIMES
                         ALERT_TIMES,
                     CB.TOTAL_USE_TIMES
                         TOTAL_USE_TIMES,
                     TW.START_TIME
                         START_LINE_TIME,
                     EM.EMP_NAME
                         EMP_NAME
                FROM MES1.C_GW26_CONFIG CW,
                     MES4.R_GW26_ALARM  GA,
                     MES4.R_WO_BASE     WB,
                     MES4.R_STENCIL_WIP TW,
                     MES1.C_STENCIL_BASE CB,
                     MES1.C_EMP         EM
               WHERE     GA.ALARM_FLAG = '1'
                     AND CW.INOUT_FLAG = '0'
                     AND CW.GW26_ID = GA.GW26_ID
                     AND CW.STATION_NO = GA.STATION_NO
                     AND CW.STATION_NAME = TW.STATION_NAME(+)
                     AND TW.WO = WB.WO(+)
                     AND TW.STENCIL_SN = CB.STENCIL_SN(+)
                     AND TW.START_EMP = EM.EMP_NO(+)
            ORDER BY CW.STATION_NAME;
    ELSIF IN_EVENT = 'GET_STENCIL_DATA'
    THEN
        T_STENCIL_SN := JSON_EXT.GET_STRING (T_IN_DATA, 'STENCIL_SN');

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES1.C_STENCIL_BASE
         WHERE STENCIL_SN = T_STENCIL_SN;

        IF T_COUNT = 0
        THEN
            RES := 'STENCIL_SN DOES NOT EXIST.';
            RAISE T_EXIT;
        END IF;

        SELECT WORK_FLAG
          INTO T_WORK_FLAG
          FROM MES1.C_STENCIL_BASE
         WHERE STENCIL_SN = T_STENCIL_SN;

        IF T_WORK_FLAG <> '2'
        THEN
            IF T_WORK_FLAG = '0'
            THEN
                RES := 'PE ACCEPTED';
            ELSIF T_WORK_FLAG = '1'
            THEN
                RES := 'STENCIL IS IN STORAGE';
            ELSIF T_WORK_FLAG = '2'
            THEN
                RES := 'STENCIL IS OFFLINE';
            ELSIF T_WORK_FLAG = '3'
            THEN
                RES := 'STENCIL IS ONLINE';
            ELSIF T_WORK_FLAG = '4'
            THEN
                RES := 'STENCIL DEFECT';
            ELSIF T_WORK_FLAG = '5'
            THEN
                RES := 'STENCIL HAS BEEN REPAIR';
            ELSIF T_WORK_FLAG = '6'
            THEN
                RES := 'STENCIL HAS BEEN WASH';
            ELSIF T_WORK_FLAG = '7'
            THEN
                RES := 'STENCIL HAS BEEN SCRAP';
            ELSE
                RES := 'STENCIL IS IN STORAGE OR LINE';
            END IF;

            RAISE T_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_STENCIL_WHS
         WHERE STENCIL_SN = T_STENCIL_SN AND RETURN_TIME IS NULL;

        IF T_COUNT = 0
        THEN
            RES := 'STENCIL_SN HAS NOT BEEN LENT.';
            RAISE T_EXIT;
        END IF;

        OPEN RES_TABLE FOR
            SELECT LINE_NAME, STATION_NAME, WO
              FROM MES4.R_STENCIL_WHS
             WHERE STENCIL_SN = T_STENCIL_SN AND RETURN_TIME IS NULL;
    ELSIF IN_EVENT = 'GET_CMB_WO'
    THEN
        T_STATION_NAME := JSON_EXT.GET_STRING (T_IN_DATA, 'STATION_NAME');

        OPEN RES_TABLE FOR
            SELECT DISTINCT WO
              FROM MES4.R_TRAVEL_SN
             WHERE SUBSTR (STATION, 1, 6) = SUBSTR (T_STATION_NAME, 1, 6);
    ELSIF IN_EVENT = 'ONLINE_STENCIL'
    THEN
        T_STENCIL_SN := JSON_EXT.GET_STRING (T_IN_DATA, 'STENCIL_SN');
        T_LINE_NAME := JSON_EXT.GET_STRING (T_IN_DATA, 'LINE_NAME');
        T_STATION_NAME := JSON_EXT.GET_STRING (T_IN_DATA, 'STATION_NAME');
        T_WO := JSON_EXT.GET_STRING (T_IN_DATA, 'WO');
        T_EMP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'EMP_NO');

        SELECT WORK_FLAG
          INTO T_WORK_FLAG
          FROM MES1.C_STENCIL_BASE
         WHERE STENCIL_SN = T_STENCIL_SN;

        IF T_WORK_FLAG <> '2'
        THEN
            IF T_WORK_FLAG = '0'
            THEN
                RES := 'PE ACCEPTED';
            ELSIF T_WORK_FLAG = '1'
            THEN
                RES := 'STENCIL IS IN STORAGE';
            ELSIF T_WORK_FLAG = '2'
            THEN
                RES := 'STENCIL IS OFFLINE';
            ELSIF T_WORK_FLAG = '3'
            THEN
                RES := 'STENCIL IS ONLINE';
            ELSIF T_WORK_FLAG = '4'
            THEN
                RES := 'STENCIL DEFECT';
            ELSIF T_WORK_FLAG = '5'
            THEN
                RES := 'STENCIL HAS BEEN REPAIR';
            ELSIF T_WORK_FLAG = '6'
            THEN
                RES := 'STENCIL HAS BEEN WASH';
            ELSIF T_WORK_FLAG = '7'
            THEN
                RES := 'STENCIL HAS BEEN SCRAP';
            ELSE
                RES := 'STENCIL IS IN STORAGE OR LINE';
            END IF;

            RAISE T_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_STENCIL_WHS
         WHERE STENCIL_SN = T_STENCIL_SN AND RETURN_TIME IS NULL;

        IF T_COUNT = 0
        THEN
            RES := 'STENCIL_SN HAS NOT BEEN LENT.';
            RAISE T_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_STENCIL_WIP
         WHERE STATION_NAME = T_STATION_NAME;

        IF T_COUNT > 0
        THEN
            RES := 'STATION ' || T_STATION_NAME || ' IS ALREADY ONLINE';
            RAISE T_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES1.C_EMP
         WHERE EMP_NO = T_EMP_NO;

        IF T_COUNT = 0
        THEN
            RES := 'EMP_NO DOES NOT EXIST.';
            RAISE T_EXIT;
        END IF;

        -- CHECK STENCIL_SN
        MES1.CHECK_STENCIL_SN (T_STENCIL_SN,
                               T_STATION_NAME,
                               T_WO,
                               '0',
                               RES);

        IF SUBSTR (RES, 1, 2) <> 'OK'
        THEN
            RES := 'CHECK STENCIL_SN FAILED: ' || RES;
            RAISE T_EXIT;
        END IF;

        -- ONLINE STENCIL_SN
        MES1.Z_INSERT_STENCIL (T_STENCIL_SN,
                               T_STATION_NAME,
                               T_WO,
                               T_EMP_NO,
                               RES);

        IF SUBSTR (RES, 1, 2) <> 'OK'
        THEN
            RES := 'ONLINE STENCIL_SN FAILED: ' || RES;
            RAISE T_EXIT;
        END IF;
    ELSIF IN_EVENT = 'OFFLINE_STENCIL'
    THEN
        T_STENCIL_SN := JSON_EXT.GET_STRING (T_IN_DATA, 'STENCIL_SN');
        T_EMP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'EMP_NO');

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES1.C_STENCIL_BASE
         WHERE STENCIL_SN = T_STENCIL_SN;

        IF T_COUNT = 0
        THEN
            RES := 'STENCIL_SN DOES NOT EXIST.';
            RAISE T_EXIT;
        END IF;

        SELECT WORK_FLAG
          INTO T_WORK_FLAG
          FROM MES1.C_STENCIL_BASE
         WHERE STENCIL_SN = T_STENCIL_SN;

        IF T_WORK_FLAG <> '3'
        THEN
            IF T_WORK_FLAG = '0'
            THEN
                RES := 'PE ACCEPTED';
            ELSIF T_WORK_FLAG = '1'
            THEN
                RES := 'STENCIL IS IN STORAGE';
            ELSIF T_WORK_FLAG = '2'
            THEN
                RES := 'STENCIL IS OFFLINE';
            ELSIF T_WORK_FLAG = '3'
            THEN
                RES := 'STENCIL IS ONLINE';
            ELSIF T_WORK_FLAG = '4'
            THEN
                RES := 'STENCIL DEFECT';
            ELSIF T_WORK_FLAG = '5'
            THEN
                RES := 'STENCIL HAS BEEN REPAIR';
            ELSIF T_WORK_FLAG = '6'
            THEN
                RES := 'STENCIL HAS BEEN WASH';
            ELSIF T_WORK_FLAG = '7'
            THEN
                RES := 'STENCIL HAS BEEN SCRAP';
            ELSE
                RES := 'STENCIL IS IN STORAGE OR LINE';
            END IF;

            RAISE T_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_STENCIL_WHS
         WHERE STENCIL_SN = T_STENCIL_SN AND RETURN_TIME IS NULL;

        IF T_COUNT = 0
        THEN
            RES := 'STENCIL_SN HAS NOT BEEN LENT.';
            RAISE T_EXIT;
        END IF;

        SELECT STATION_NAME
          INTO T_STATION_NAME
          FROM MES4.R_STENCIL_WHS
         WHERE STENCIL_SN = T_STENCIL_SN AND RETURN_TIME IS NULL;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES1.C_EMP
         WHERE EMP_NO = T_EMP_NO;

        IF T_COUNT = 0
        THEN
            RES := 'EMP_NO DOES NOT EXIST.';
            RAISE T_EXIT;
        END IF;

        -- OFFLINE STENCIL
        MES1.OFF_STATION_STENCIL (T_STENCIL_SN,
                                  T_STATION_NAME,
                                  T_EMP_NO,
                                  RES);

        IF SUBSTR (RES, 1, 2) <> 'OK'
        THEN
            RES := 'OFFLINE STENCIL_SN FAILED: ' || RES;
            RAISE T_EXIT;
        END IF;
    ELSIF IN_EVENT = 'GET_STENCIL_OLDWO_DATA'
    THEN
        T_STENCIL_SN := JSON_EXT.GET_STRING (T_IN_DATA, 'STENCIL_SN');

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES1.C_STENCIL_BASE
         WHERE STENCIL_SN = T_STENCIL_SN;

        IF T_COUNT = 0
        THEN
            RES := 'STENCIL_SN DOES NOT EXIST.';
            RAISE T_EXIT;
        END IF;

        SELECT WORK_FLAG
          INTO T_WORK_FLAG
          FROM MES1.C_STENCIL_BASE
         WHERE STENCIL_SN = T_STENCIL_SN;

        IF T_WORK_FLAG <> '3'
        THEN
            IF T_WORK_FLAG = '0'
            THEN
                RES := 'PE ACCEPTED';
            ELSIF T_WORK_FLAG = '1'
            THEN
                RES := 'STENCIL IS IN STORAGE';
            ELSIF T_WORK_FLAG = '2'
            THEN
                RES := 'STENCIL IS OFFLINE';
            ELSIF T_WORK_FLAG = '3'
            THEN
                RES := 'STENCIL IS ONLINE';
            ELSIF T_WORK_FLAG = '4'
            THEN
                RES := 'STENCIL DEFECT';
            ELSIF T_WORK_FLAG = '5'
            THEN
                RES := 'STENCIL HAS BEEN REPAIR';
            ELSIF T_WORK_FLAG = '6'
            THEN
                RES := 'STENCIL HAS BEEN WASH';
            ELSIF T_WORK_FLAG = '7'
            THEN
                RES := 'STENCIL HAS BEEN SCRAP';
            ELSE
                RES := 'STENCIL IS IN STORAGE OR LINE';
            END IF;

            RAISE T_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_STENCIL_WIP
         WHERE STENCIL_SN = T_STENCIL_SN;

        IF T_COUNT = 0
        THEN
            RES := 'STENCIL_SN IS NOT ONLINE';
            RAISE T_EXIT;
        END IF;

        IF T_COUNT > 1
        THEN
            RES := 'THE ONLINE DATA OF THIS STENCIL_SN > 1, SYSTEM ERROR.';
            RAISE T_EXIT;
        END IF;

        SELECT WO, STATION_NAME
          INTO T_WO, T_STATION_NAME
          FROM MES4.R_STENCIL_WIP
         WHERE STENCIL_SN = T_STENCIL_SN;

        IF T_WO = ''
        THEN
            RES := 'WO CANNOT BE EMPTY.';
            RAISE T_EXIT;
        END IF;

        IF T_STATION_NAME = ''
        THEN
            RES := 'STATION_NAME CANNOT BE EMPTY.';
            RAISE T_EXIT;
        END IF;

        OPEN RES_TABLE FOR SELECT STENCIL_SN,
                                  WO,
                                  LINE_NAME,
                                  STATION_NAME,
                                  USE_TIMES,
                                  START_TIME
                             FROM MES4.R_STENCIL_WIP
                            WHERE STENCIL_SN = T_STENCIL_SN;
    ELSIF IN_EVENT = 'GET_CMB_NEW_WO'
    THEN
        T_STATION_NAME := JSON_EXT.GET_STRING (T_IN_DATA, 'STATION_NAME');
        T_OLD_WO := JSON_EXT.GET_STRING (T_IN_DATA, 'OLD_WO');

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_TRAVEL_SN
         WHERE     SUBSTR (STATION, 1, 6) = SUBSTR (T_STATION_NAME, 1, 6)
               AND WO <> T_OLD_WO;

        IF T_COUNT = 0
        THEN
            RES :=
                'SYSTEM DOES NOT HAVE TRAVEL_SN OF THE STATION WHERE THE WO IS TO BE EXCHANGED';
            RAISE T_EXIT;
        END IF;

        OPEN RES_TABLE FOR
            SELECT DISTINCT WO
              FROM MES4.R_TRAVEL_SN
             WHERE     SUBSTR (STATION, 1, 6) = SUBSTR (T_STATION_NAME, 1, 6)
                   AND WO <> T_OLD_WO;
    ELSIF IN_EVENT = 'CHANGE_STENCIL_WO'
    THEN
        T_STENCIL_SN := JSON_EXT.GET_STRING (T_IN_DATA, 'STENCIL_SN');
        T_LINE_NAME := JSON_EXT.GET_STRING (T_IN_DATA, 'LINE_NAME');
        T_STATION_NAME := JSON_EXT.GET_STRING (T_IN_DATA, 'STATION_NAME');
        T_OLD_WO := JSON_EXT.GET_STRING (T_IN_DATA, 'OLD_WO');
        T_WO := JSON_EXT.GET_STRING (T_IN_DATA, 'NEW_WO');
        T_EMP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'EMP_NO');

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES1.C_STENCIL_BASE
         WHERE STENCIL_SN = T_STENCIL_SN;

        IF T_COUNT = 0
        THEN
            RES := 'STENCIL_SN DOES NOT EXIST.';
            RAISE T_EXIT;
        END IF;

        IF T_COUNT > 1
        THEN
            RES :=
                'THE NUMBER OF BASIC STENCIL INFORMATION > 1, SYSTEM ERROR.';
            RAISE T_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES1.C_EMP
         WHERE EMP_NO = T_EMP_NO;

        IF T_COUNT = 0
        THEN
            RES := 'EMP_NO INCORRECT.';
            RAISE T_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_TRAVEL_SN
         WHERE     WO = T_WO
               AND SUBSTR (STATION, 1, 6) = SUBSTR (T_STATION_NAME, 1, 6);

        IF T_COUNT = 0
        THEN
            RES :=
                'SYSTEM DOES NOT HAVE TRAVEL_SN OF THE STATION WHERE THE WO IS TO BE EXCHANGED';
            RAISE T_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_STENCIL_WHS RSW, MES1.C_STENCIL_BASE CSB
         WHERE     RSW.STENCIL_SN = CSB.STENCIL_SN
               AND CSB.WORK_FLAG = 3
               AND RSW.STENCIL_SN = T_STENCIL_SN
               AND RSW.RETURN_TIME IS NULL
               AND RSW.LINE_NAME = T_LINE_NAME
               AND RSW.STATION_NAME = T_STATION_NAME;

        IF T_COUNT = 0
        THEN
            RES :=
                'THIS STENCIL_SN HAS NOT BEEN SENT TO THIS MACHINE TO ONLINE';
            RAISE T_EXIT;
        END IF;

        IF T_COUNT > 1
        THEN
            RES :=
                'A STENCIL_SN CANNOT BE SENT TO MULTIPLE MACHINES AT THE SAME TIME';
            RAISE T_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES1.C_STENCIL_PRODUCT A
         WHERE     STENCIL_SN = T_STENCIL_SN
               AND EXISTS
                       (SELECT 'D'
                          FROM MES4.R_WO_BASE
                         WHERE     WO = T_WO
                               AND P_NO = A.P_NO
                               AND P_VERSION = A.P_VERSION);

        IF T_COUNT = 0
        THEN
            RES := 'THE NEW WO DOES NOT MATCH THIS STENCIL_SN.';
            RAISE T_EXIT;
        END IF;

        MES1.OFF_STATION_STENCIL (T_STENCIL_SN,
                                  T_STATION_NAME,
                                  T_EMP_NO,
                                  RES);

        IF SUBSTR (RES, 1, 2) <> 'OK'
        THEN
            RES := 'CHANGE_STENCIL_WO: CANNOT OFFLINE STENCIL, ' || RES;
            RAISE T_EXIT;
        END IF;

        SELECT WORK_FLAG
          INTO T_WORK_FLAG
          FROM MES1.C_STENCIL_BASE
         WHERE STENCIL_SN = T_STENCIL_SN;

        IF T_WORK_FLAG <> '2'
        THEN
            IF T_WORK_FLAG = '0'
            THEN
                RES := 'PE ACCEPTED';
            ELSIF T_WORK_FLAG = '1'
            THEN
                RES := 'STENCIL IS IN STORAGE';
            ELSIF T_WORK_FLAG = '2'
            THEN
                RES := 'STENCIL IS OFFLINE';
            ELSIF T_WORK_FLAG = '3'
            THEN
                RES := 'STENCIL IS ONLINE';
            ELSIF T_WORK_FLAG = '4'
            THEN
                RES := 'STENCIL DEFECT';
            ELSIF T_WORK_FLAG = '5'
            THEN
                RES := 'STENCIL HAS BEEN REPAIR';
            ELSIF T_WORK_FLAG = '6'
            THEN
                RES := 'STENCIL HAS BEEN WASH';
            ELSIF T_WORK_FLAG = '7'
            THEN
                RES := 'STENCIL HAS BEEN SCRAP';
            ELSE
                RES := 'STENCIL IS IN STORAGE OR LINE';
            END IF;

            RES := 'CHANGE_STENCIL_WO: ' || RES;
            RAISE T_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_STENCIL_DEFECT
         WHERE     STENCIL_SN = T_STENCIL_SN
               AND END_TIME > START_TIME
               AND END_TIME >
                   (SELECT LOAN_TIME
                      FROM MES4.R_STENCIL_WHS
                     WHERE     STENCIL_SN = T_STENCIL_SN
                           AND STATION_NAME = T_STATION_NAME
                           AND RETURN_TIME IS NULL);

        IF T_COUNT <> 0
        THEN
            SELECT COUNT (*)
              INTO T_COUNT
              FROM MES4.R_STENCIL_WASH
             WHERE     STENCIL_SN = T_STENCIL_SN
                   AND END_TIME >
                       (SELECT END_TIME
                          FROM MES4.R_STENCIL_DEFECT
                         WHERE     STENCIL_SN = T_STENCIL_SN
                               AND END_TIME > START_TIME
                               AND END_TIME >
                                   (SELECT LOAN_TIME
                                      FROM MES4.R_STENCIL_WHS
                                     WHERE     STENCIL_SN = T_STENCIL_SN
                                           AND STATION_NAME = T_STATION_NAME
                                           AND RETURN_TIME IS NULL));

            IF T_COUNT = 0
            THEN
                RES := 'THE STENCIL NEEDS TO BE CLEANED AFTER REPAIR.';
                RAISE T_EXIT;
            END IF;
        END IF;

        MES1.Z_INSERT_STENCIL (T_STENCIL_SN,
                               T_STATION_NAME,
                               T_WO,
                               T_EMP_NO,
                               RES);

        UPDATE MES4.R_STENCIL_WIP
           SET START_TIME =
                   (SELECT MAX (START_TIME)
                      FROM MES4.R_STENCIL_DETAIL
                     WHERE     STENCIL_SN = T_STENCIL_SN
                           AND WO = T_OLD_WO
                           AND STATION_NAME = T_STATION_NAME),
               START_EMP = T_EMP_NO
         WHERE STENCIL_SN = T_STENCIL_SN AND WO = T_WO;

        IF SUBSTR (RES, 1, 2) <> 'OK'
        THEN
            RES := 'CANNOT ONLINE STENCIL, STENCIL_SN: ' || RES;
            RAISE T_EXIT;
        END IF;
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
               'EXCEPTION MES1.SMT_STENCIL: '
            || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
        ROLLBACK;
END;
/
