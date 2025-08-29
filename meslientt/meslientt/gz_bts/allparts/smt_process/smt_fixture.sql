CREATE OR REPLACE PROCEDURE MES1.SMT_FIXTURE (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     CLOB,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Created by Tuan Tran 2024/04/03-------------------------
    T_IN_DATA        JSON;
    T_COUNT          NUMBER;
    T_TEMP           VARCHAR2 (20);
    T_WO             VARCHAR2 (20);
    T_OLD_WO         VARCHAR2 (20);
    T_EMP_NO         VARCHAR2 (20);
    T_PASSWORD       VARCHAR2 (20);
    T_FIXTURE_SN     VARCHAR2 (30);
    T_STATION        VARCHAR2 (20);
    T_LINE           VARCHAR2 (20);
    T_LINE_NAME      MES4.R_FIXTURE_WHS.LINE_NAME%TYPE;
    T_STATION_NAME   MES4.R_FIXTURE_WHS.STATION_NAME%TYPE;
    T_WORK_FLAG      MES1.C_FIXTURE_BASE.WORK_FLAG%TYPE;
    T_EXIT           EXCEPTION;
BEGIN
    RES := 'NG';
    T_IN_DATA := JSON (IN_DATA);

    OPEN RES_TABLE FOR SELECT 'NO TABLE RETURN' MESSAGE FROM DUAL;

    IF IN_EVENT = 'GET_FIXTURE_LIST_DATA'
    THEN
        OPEN RES_TABLE FOR
              SELECT ROW_NUMBER () OVER (ORDER BY A.FIXTURE_SN)    AS NO,
                     A.FIXTURE_SN,
                     A.MFR_SN,
                     DECODE (A.WORK_FLAG,
                             '2', 'READY',
                             '3', 'ONLINE',
                             'OTHER')                              STATUS,
                     A.FIXTURE_PROCESS,
                     A.LOCATION,
                     B.LINE_NAME,
                     B.STATION_NAME,
                     B.WO
                FROM (SELECT FIXTURE_SN,
                             MFR_SN,
                             WORK_FLAG,
                             FIXTURE_PROCESS,
                             LOCATION
                        FROM MES1.C_FIXTURE_BASE
                       WHERE WORK_FLAG = '2' OR WORK_FLAG = '3') A,
                     (SELECT FIXTURE_SN,
                             LINE_NAME,
                             STATION_NAME,
                             WO
                        FROM MES4.R_FIXTURE_WIP) B
               WHERE A.FIXTURE_SN = B.FIXTURE_SN(+)
            ORDER BY FIXTURE_SN;
    ELSIF IN_EVENT = 'GET_FIXTURE_ALARM_LIST'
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
                         '0', 'NO FIXTURE USED',
                         '1', 'FIXTURE EXCEEDS STANDARD',
                         '2', 'FIXTURE TIMEOUT')
                         ALERT_REASON,
                     WB.P_NO
                         PRODUCT,
                     WB.P_VERSION
                         VERSION,
                     TW.WO
                         WO,
                     TW.FIXTURE_SN
                         FIXTURE_SN,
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
                     MES4.R_FIXTURE_WIP TW,
                     MES1.C_FIXTURE_BASE CB,
                     MES1.C_EMP         EM
               WHERE     GA.ALARM_FLAG = '1'
                     AND CW.INOUT_FLAG = '0'
                     AND CW.GW26_ID = GA.GW26_ID
                     AND CW.STATION_NO = GA.STATION_NO
                     AND CW.STATION_NAME = TW.STATION_NAME(+)
                     AND TW.WO = WB.WO(+)
                     AND TW.FIXTURE_SN = CB.FIXTURE_SN(+)
                     AND TW.START_EMP = EM.EMP_NO(+)
            ORDER BY CW.STATION_NAME;
    ELSIF IN_EVENT = 'GET_FIXTURE_DATA'
    THEN
        T_FIXTURE_SN := JSON_EXT.GET_STRING (T_IN_DATA, 'FIXTURE_SN');

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES1.C_FIXTURE_BASE
         WHERE FIXTURE_SN = T_FIXTURE_SN;

        IF T_COUNT = 0
        THEN
            RES := 'FIXTURE_SN DOES NOT EXIST.';
            RAISE T_EXIT;
        END IF;

        SELECT WORK_FLAG
          INTO T_WORK_FLAG
          FROM MES1.C_FIXTURE_BASE
         WHERE FIXTURE_SN = T_FIXTURE_SN;

        IF T_WORK_FLAG <> '2'
        THEN
            IF T_WORK_FLAG = '0'
            THEN
                RES := 'PE ACCEPTED';
            ELSIF T_WORK_FLAG = '1'
            THEN
                RES := 'FIXTURE IS IN STORAGE';
            ELSIF T_WORK_FLAG = '2'
            THEN
                RES := 'FIXTURE IS OFFLINE';
            ELSIF T_WORK_FLAG = '3'
            THEN
                RES := 'FIXTURE IS ONLINE';
            ELSIF T_WORK_FLAG = '4'
            THEN
                RES := 'FIXTURE DEFECT';
            ELSIF T_WORK_FLAG = '5'
            THEN
                RES := 'FIXTURE HAS BEEN REPAIR';
            ELSIF T_WORK_FLAG = '6'
            THEN
                RES := 'FIXTURE HAS BEEN WASH';
            ELSIF T_WORK_FLAG = '7'
            THEN
                RES := 'FIXTURE HAS BEEN SCRAP';
            ELSE
                RES := 'FIXTURE IS IN STORAGE OR LINE';
            END IF;

            RAISE T_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_FIXTURE_WHS
         WHERE FIXTURE_SN = T_FIXTURE_SN AND RETURN_TIME IS NULL;

        IF T_COUNT = 0
        THEN
            RES := 'FIXTURE_SN HAS NOT BEEN LENT.';
            RAISE T_EXIT;
        END IF;

        OPEN RES_TABLE FOR
            SELECT LINE_NAME, STATION_NAME, WO
              FROM MES4.R_FIXTURE_WHS
             WHERE FIXTURE_SN = T_FIXTURE_SN AND RETURN_TIME IS NULL;
    ELSIF IN_EVENT = 'GET_FIXTURE_CMB_WO'
    THEN
        T_STATION_NAME := JSON_EXT.GET_STRING (T_IN_DATA, 'STATION_NAME');
        T_LINE_NAME := JSON_EXT.GET_STRING (T_IN_DATA, 'LINE_NAME');

        SELECT SUBSTR (STATION_NAME, 1, 3) -- Start add Control Fixture on PFT,Delpanel by Oliver 2024/08/17
          INTO T_STATION
          FROM MES1.C_LINE_STATION
         WHERE STATION_NAME = T_STATION_NAME AND ROWNUM = 1;

        IF T_STATION = 'PFT' OR T_STATION = 'DEP'
        THEN
            OPEN RES_TABLE FOR   SELECT DISTINCT WO
                                   FROM MES4.R_FIXTURE_WHS
                                  WHERE STATION_NAME = T_STATION_NAME
                               ORDER BY WO DESC;
        ELSE
            OPEN RES_TABLE FOR
                SELECT DISTINCT WO
                  FROM MES4.R_TRAVEL_SN
                 WHERE SUBSTR (STATION, 1, 6) = SUBSTR (T_STATION_NAME, 1, 6);
        END IF;                      --End add Control Fixture on PFT,Delpanel
    /*OPEN RES_TABLE FOR
        SELECT DISTINCT WO
          FROM MES4.R_TRAVEL_SN
         WHERE SUBSTR (STATION, 1, 6) = SUBSTR (T_STATION_NAME, 1, 6);*/
    ELSIF IN_EVENT = 'ONLINE_FIXTURE'
    THEN
        T_FIXTURE_SN := JSON_EXT.GET_STRING (T_IN_DATA, 'FIXTURE_SN');
        T_LINE_NAME := JSON_EXT.GET_STRING (T_IN_DATA, 'LINE_NAME');
        T_STATION_NAME := JSON_EXT.GET_STRING (T_IN_DATA, 'STATION_NAME');
        T_WO := JSON_EXT.GET_STRING (T_IN_DATA, 'WO');
        T_EMP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'EMP_NO');

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES1.C_FIXTURE_BASE
         WHERE FIXTURE_SN = T_FIXTURE_SN;

        IF T_COUNT = 0
        THEN
            RES := 'FIXTURE_SN DOES NOT EXIST.';
            RAISE T_EXIT;
        END IF;

        SELECT WORK_FLAG
          INTO T_WORK_FLAG
          FROM MES1.C_FIXTURE_BASE
         WHERE FIXTURE_SN = T_FIXTURE_SN AND ROWNUM = 1;

        IF T_WORK_FLAG <> '2'
        THEN
            IF T_WORK_FLAG = '0'
            THEN
                RES := 'PE ACCEPTED';
            ELSIF T_WORK_FLAG = '1'
            THEN
                RES := 'FIXTURE IS IN STORAGE';
            ELSIF T_WORK_FLAG = '2'
            THEN
                RES := 'FIXTURE IS OFFLINE';
            ELSIF T_WORK_FLAG = '3'
            THEN
                RES := 'FIXTURE IS ONLINE';
            ELSIF T_WORK_FLAG = '4'
            THEN
                RES := 'FIXTURE DEFECT';
            ELSIF T_WORK_FLAG = '5'
            THEN
                RES := 'FIXTURE HAS BEEN REPAIR';
            ELSIF T_WORK_FLAG = '6'
            THEN
                RES := 'FIXTURE HAS BEEN WASH';
            ELSIF T_WORK_FLAG = '7'
            THEN
                RES := 'FIXTURE HAS BEEN SCRAP';
            ELSE
                RES := 'FIXTURE IS IN STORAGE OR LINE';
            END IF;

            RAISE T_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_FIXTURE_WHS
         WHERE FIXTURE_SN = T_FIXTURE_SN AND RETURN_TIME IS NULL;

        IF T_COUNT = 0
        THEN
            RES := 'FIXTURE_SN HAS NOT BEEN LENT.';
            RAISE T_EXIT;
        END IF;

        --Add by Oliver

        SELECT SUBSTR (STATION_NAME, 1, 3)
          INTO T_STATION
          FROM MES1.C_LINE_STATION
         WHERE STATION_NAME = T_STATION_NAME AND ROWNUM = 1;

        IF T_STATION = 'PFT' OR T_STATION = 'DEP'
        THEN
            SELECT COUNT (*)
              INTO T_COUNT
              FROM MES4.R_FIXTURE_WIP
             WHERE STATION_NAME = 'DEPANEL' AND LINE_NAME = T_LINE_NAME;

            IF T_COUNT > 0
            THEN
                RES := 'LINE ' || T_LINE_NAME || ' IS ALREADY ONLINE';
                RAISE T_EXIT;
            END IF;
        ELSE
            SELECT COUNT (*)
              INTO T_COUNT
              FROM MES4.R_FIXTURE_WIP
             WHERE STATION_NAME = T_STATION_NAME;

            IF T_COUNT > 0
            THEN
                RES := 'STATION ' || T_STATION_NAME || ' IS ALREADY ONLINE';
                RAISE T_EXIT;
            END IF;
        END IF;


        --End Add
        /*SELECT COUNT (*)
      INTO T_COUNT
      FROM MES4.R_FIXTURE_WIP
     WHERE STATION_NAME = T_STATION_NAME;

    IF T_COUNT > 0
    THEN
        RES := 'STATION ' || T_STATION_NAME || ' IS ALREADY ONLINE';
        RAISE T_EXIT;
    END IF;*/

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES1.C_EMP
         WHERE EMP_NO = T_EMP_NO;

        IF T_COUNT = 0
        THEN
            RES := 'EMP_NO DOES NOT EXIST.';
            RAISE T_EXIT;
        END IF;

        -- CHECK FIXTURE_SN
        MES1.CHECK_FIXTURE_SN (T_FIXTURE_SN,
                               T_STATION_NAME,
                               T_WO,
                               '0',
                               RES);

        IF SUBSTR (RES, 1, 2) <> 'OK'
        THEN
            RES := 'CHECK FIXTURE_SN FAILED: ' || RES;
            RAISE T_EXIT;
        END IF;

        -- Lấy giá trị STATION_NAME từ JSON              -- Add by Oliver
        T_LINE_NAME := JSON_EXT.GET_STRING (T_IN_DATA, 'LINE_NAME');

        -- Kiểm tra nếu LINE_NAME là 'DEPANEL'
        IF T_LINE_NAME IN ('DEPANEL1',
                           'DEPANEL2',
                           'DEPANEL3',
                           'DEPANEL4')
        THEN
            -- Đếm số lượng bản ghi trong bảng MES4.R_FIXTURE_WIP
            SELECT COUNT (*)
              INTO T_COUNT
              FROM MES4.R_FIXTURE_WIP
             WHERE STATION_NAME = 'DEPANEL' AND FIXTURE_SN = T_FIXTURE_SN;

            -- Kiểm tra nếu số lượng bản ghi lớn hơn hoặc bằng 4
            IF T_COUNT >= 4
            THEN
                RES :=
                    'The number of online fixtures at the Depanel station must not exceed 4';
                RAISE T_EXIT;
            END IF;
        END IF;                                                         -- End


        -- ONLINE FIXTURE_SN

        SELECT SUBSTR (STATION_NAME, 1, 3) -- Start add Control Fixture on PFT,Delpanel by Oliver 2024/08/17
          INTO T_STATION
          FROM MES1.C_LINE_STATION
         WHERE STATION_NAME = T_STATION_NAME AND ROWNUM = 1;

        IF T_STATION = 'PFT' OR T_LINE = 'DEP'
        THEN
            MES1.Z_INSERT_FIXTURE_DEPANEL (T_FIXTURE_SN,
                                           T_STATION,
                                           T_LINE_NAME,
                                           T_WO,
                                           T_EMP_NO,
                                           RES);

            IF SUBSTR (RES, 1, 2) <> 'OK'
            THEN
                RES := 'ONLINE FIXTURE_SN FAILED: ' || RES;
                RAISE T_EXIT;
            END IF;
        ELSE
            MES1.Z_INSERT_FIXTURE (T_FIXTURE_SN,
                                   T_STATION_NAME,
                                   T_WO,
                                   T_EMP_NO,
                                   RES);

            IF SUBSTR (RES, 1, 2) <> 'OK'
            THEN
                RES := 'ONLINE FIXTURE_SN FAILED: ' || RES;
                RAISE T_EXIT;
            END IF;
        END IF;
    ELSIF IN_EVENT = 'OFFLINE_FIXTURE'
    THEN
        T_FIXTURE_SN := JSON_EXT.GET_STRING (T_IN_DATA, 'FIXTURE_SN');
        T_EMP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'EMP_NO');
        T_PASSWORD := JSON_EXT.GET_STRING (T_IN_DATA, 'PASSWORD');

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES1.C_FIXTURE_BASE
         WHERE FIXTURE_SN = T_FIXTURE_SN;

        IF T_COUNT = 0
        THEN
            RES := 'FIXTURE_SN DOES NOT EXIST.';
            RAISE T_EXIT;
        END IF;

        SELECT WORK_FLAG
          INTO T_WORK_FLAG
          FROM MES1.C_FIXTURE_BASE
         WHERE FIXTURE_SN = T_FIXTURE_SN;

        IF T_WORK_FLAG <> '3'
        THEN
            IF T_WORK_FLAG = '0'
            THEN
                RES := 'PE ACCEPTED';
            ELSIF T_WORK_FLAG = '1'
            THEN
                RES := 'FIXTURE IS IN STORAGE';
            ELSIF T_WORK_FLAG = '2'
            THEN
                RES := 'FIXTURE IS OFFLINE';
            ELSIF T_WORK_FLAG = '3'
            THEN
                RES := 'FIXTURE IS ONLINE';
            ELSIF T_WORK_FLAG = '4'
            THEN
                RES := 'FIXTURE DEFECT';
            ELSIF T_WORK_FLAG = '5'
            THEN
                RES := 'FIXTURE HAS BEEN REPAIR';
            ELSIF T_WORK_FLAG = '6'
            THEN
                RES := 'FIXTURE HAS BEEN WASH';
            ELSIF T_WORK_FLAG = '7'
            THEN
                RES := 'FIXTURE HAS BEEN SCRAP';
            ELSE
                RES := 'FIXTURE IS IN STORAGE OR LINE';
            END IF;

            RAISE T_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_FIXTURE_WHS
         WHERE FIXTURE_SN = T_FIXTURE_SN AND RETURN_TIME IS NULL;

        IF T_COUNT = 0
        THEN
            RES := 'FIXTURE_SN HAS NOT BEEN LENT.';
            RAISE T_EXIT;
        END IF;

        SELECT STATION_NAME
          INTO T_STATION_NAME
          FROM MES4.R_FIXTURE_WHS
         WHERE FIXTURE_SN = T_FIXTURE_SN AND RETURN_TIME IS NULL;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES1.C_EMP
         WHERE EMP_NO = T_EMP_NO AND EMP_PASSWORD = T_PASSWORD;

        IF T_COUNT = 0
        THEN
            RES := 'EMP_NO OR EMP_PASSWORD INCORRECT.';
            RAISE T_EXIT;
        END IF;

        -- OFFLINE FIXTURE
        MES1.OFF_STATION_FIXTURE (T_FIXTURE_SN,
                                  T_STATION_NAME,
                                  T_EMP_NO,
                                  RES);

        IF SUBSTR (RES, 1, 2) <> 'OK'
        THEN
            RES := 'OFFLINE FIXTURE_SN FAILED: ' || RES;
            RAISE T_EXIT;
        END IF;
    ELSIF IN_EVENT = 'GET_FIXTURE_OLDWO_DATA'
    THEN
        T_FIXTURE_SN := JSON_EXT.GET_STRING (T_IN_DATA, 'FIXTURE_SN');

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES1.C_FIXTURE_BASE
         WHERE FIXTURE_SN = T_FIXTURE_SN;

        IF T_COUNT = 0
        THEN
            RES := 'FIXTURE_SN DOES NOT EXIST.';
            RAISE T_EXIT;
        END IF;

        SELECT WORK_FLAG
          INTO T_WORK_FLAG
          FROM MES1.C_FIXTURE_BASE
         WHERE FIXTURE_SN = T_FIXTURE_SN;

        IF T_WORK_FLAG <> '3'
        THEN
            IF T_WORK_FLAG = '0'
            THEN
                RES := 'PE ACCEPTED';
            ELSIF T_WORK_FLAG = '1'
            THEN
                RES := 'FIXTURE IS IN STORAGE';
            ELSIF T_WORK_FLAG = '2'
            THEN
                RES := 'FIXTURE IS OFFLINE';
            ELSIF T_WORK_FLAG = '3'
            THEN
                RES := 'FIXTURE IS ONLINE';
            ELSIF T_WORK_FLAG = '4'
            THEN
                RES := 'FIXTURE DEFECT';
            ELSIF T_WORK_FLAG = '5'
            THEN
                RES := 'FIXTURE HAS BEEN REPAIR';
            ELSIF T_WORK_FLAG = '6'
            THEN
                RES := 'FIXTURE HAS BEEN WASH';
            ELSIF T_WORK_FLAG = '7'
            THEN
                RES := 'FIXTURE HAS BEEN SCRAP';
            ELSE
                RES := 'FIXTURE IS IN STORAGE OR LINE';
            END IF;

            RAISE T_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_FIXTURE_WIP
         WHERE FIXTURE_SN = T_FIXTURE_SN;

        IF T_COUNT = 0
        THEN
            RES := 'FIXTURE_SN IS NOT ONLINE';
            RAISE T_EXIT;
        END IF;

        IF T_COUNT > 1
        THEN
            RES := 'THE ONLINE DATA OF THIS FIXTURE_SN > 1, SYSTEM ERROR.';
            RAISE T_EXIT;
        END IF;

        SELECT WO, STATION_NAME
          INTO T_WO, T_STATION_NAME
          FROM MES4.R_FIXTURE_WIP
         WHERE FIXTURE_SN = T_FIXTURE_SN;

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

        OPEN RES_TABLE FOR SELECT FIXTURE_SN,
                                  WO,
                                  LINE_NAME,
                                  STATION_NAME,
                                  START_TIME
                             FROM MES4.R_FIXTURE_WIP
                            WHERE FIXTURE_SN = T_FIXTURE_SN;
    ELSIF IN_EVENT = 'GET_FIXTURE_CMB_NEW_WO'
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
                'THE SYSTEM DOES NOT HAVE TRAVEL_SN OF THE STATION WHERE THE WO IS TO BE EXCHANGED';
            RAISE T_EXIT;
        END IF;

        OPEN RES_TABLE FOR
            SELECT DISTINCT WO
              FROM MES4.R_TRAVEL_SN
             WHERE     SUBSTR (STATION, 1, 6) = SUBSTR (T_STATION_NAME, 1, 6)
                   AND WO <> T_OLD_WO;
    ELSIF IN_EVENT = 'CHANGE_FIXTURE_WO'
    THEN
        T_FIXTURE_SN := JSON_EXT.GET_STRING (T_IN_DATA, 'FIXTURE_SN');
        T_LINE_NAME := JSON_EXT.GET_STRING (T_IN_DATA, 'LINE_NAME');
        T_STATION_NAME := JSON_EXT.GET_STRING (T_IN_DATA, 'STATION_NAME');
        T_OLD_WO := JSON_EXT.GET_STRING (T_IN_DATA, 'OLD_WO');
        T_WO := JSON_EXT.GET_STRING (T_IN_DATA, 'NEW_WO');
        T_EMP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'EMP_NO');
        T_PASSWORD := JSON_EXT.GET_STRING (T_IN_DATA, 'PASSWORD');

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES1.C_FIXTURE_BASE
         WHERE FIXTURE_SN = T_FIXTURE_SN;

        IF T_COUNT = 0
        THEN
            RES := 'FIXTURE_SN DOES NOT EXIST.';
            RAISE T_EXIT;
        END IF;

        IF T_COUNT > 1
        THEN
            RES :=
                'THE NUMBER OF BASIC FIXTURE INFORMATION > 1, SYSTEM ERROR.';
            RAISE T_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES1.C_EMP
         WHERE EMP_NO = T_EMP_NO AND EMP_PASSWORD = T_PASSWORD;

        IF T_COUNT = 0
        THEN
            RES := 'EMP_NO OR EMP_PASSWORD INCORRECT.';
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
                'THE SYSTEM DOES NOT HAVE TRAVEL_SN OF THE STATION WHERE THE WO IS TO BE EXCHANGED';
            RAISE T_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_FIXTURE_WHS RSW, MES1.C_FIXTURE_BASE CSB
         WHERE     RSW.FIXTURE_SN = CSB.FIXTURE_SN
               AND CSB.WORK_FLAG = 3
               AND RSW.FIXTURE_SN = T_FIXTURE_SN
               AND RSW.RETURN_TIME IS NULL
               AND RSW.LINE_NAME = T_LINE_NAME
               AND RSW.STATION_NAME = T_STATION_NAME;

        IF T_COUNT = 0
        THEN
            RES :=
                'THIS FIXTURE_SN HAS NOT BEEN SENT TO THIS MACHINE TO ONLINE';
            RAISE T_EXIT;
        END IF;

        IF T_COUNT > 1
        THEN
            RES :=
                'A FIXTURE_SN CANNOT BE SENT TO MULTIPLE MACHINES AT THE SAME TIME';
            RAISE T_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES1.C_FIXTURE_PRODUCT A
         WHERE     FIXTURE_SN = T_FIXTURE_SN
               AND EXISTS
                       (SELECT 'D'
                          FROM MES4.R_WO_BASE
                         WHERE     WO = T_WO
                               AND P_NO = A.P_NO
                               AND P_VERSION = A.P_VERSION);

        IF T_COUNT = 0
        THEN
            RES := 'THE NEW WO DOES NOT MATCH THIS FIXTURE_SN.';
            RAISE T_EXIT;
        END IF;

        MES1.OFF_STATION_FIXTURE (T_FIXTURE_SN,
                                  T_STATION_NAME,
                                  T_EMP_NO,
                                  RES);

        IF SUBSTR (RES, 1, 2) <> 'OK'
        THEN
            RES := 'CHANGE_FIXTURE_WO: CANNOT OFFLINE FIXTURE, ' || RES;
            RAISE T_EXIT;
        END IF;

        SELECT WORK_FLAG
          INTO T_WORK_FLAG
          FROM MES1.C_FIXTURE_BASE
         WHERE FIXTURE_SN = T_FIXTURE_SN;

        IF T_WORK_FLAG <> '2'
        THEN
            IF T_WORK_FLAG = '0'
            THEN
                RES := 'PE ACCEPTED';
            ELSIF T_WORK_FLAG = '1'
            THEN
                RES := 'FIXTURE IS IN STORAGE';
            ELSIF T_WORK_FLAG = '2'
            THEN
                RES := 'FIXTURE IS OFFLINE';
            ELSIF T_WORK_FLAG = '3'
            THEN
                RES := 'FIXTURE IS ONLINE';
            ELSIF T_WORK_FLAG = '4'
            THEN
                RES := 'FIXTURE DEFECT';
            ELSIF T_WORK_FLAG = '5'
            THEN
                RES := 'FIXTURE HAS BEEN REPAIR';
            ELSIF T_WORK_FLAG = '6'
            THEN
                RES := 'FIXTURE HAS BEEN WASH';
            ELSIF T_WORK_FLAG = '7'
            THEN
                RES := 'FIXTURE HAS BEEN SCRAP';
            ELSE
                RES := 'FIXTURE IS IN STORAGE OR LINE';
            END IF;

            RES := 'CHANGE_FIXTURE_WO: ' || RES;
            RAISE T_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_FIXTURE_DEFECT
         WHERE     FIXTURE_SN = T_FIXTURE_SN
               AND END_TIME > START_TIME
               AND END_TIME >
                   (SELECT LOAN_TIME
                      FROM MES4.R_FIXTURE_WHS
                     WHERE     FIXTURE_SN = T_FIXTURE_SN
                           AND STATION_NAME = T_STATION_NAME
                           AND RETURN_TIME IS NULL);

        IF T_COUNT <> 0
        THEN
            SELECT COUNT (*)
              INTO T_COUNT
              FROM MES4.R_FIXTURE_WASH
             WHERE     FIXTURE_SN = T_FIXTURE_SN
                   AND END_TIME >
                       (SELECT END_TIME
                          FROM MES4.R_FIXTURE_DEFECT
                         WHERE     FIXTURE_SN = T_FIXTURE_SN
                               AND END_TIME > START_TIME
                               AND END_TIME >
                                   (SELECT LOAN_TIME
                                      FROM MES4.R_FIXTURE_WHS
                                     WHERE     FIXTURE_SN = T_FIXTURE_SN
                                           AND STATION_NAME = T_STATION_NAME
                                           AND RETURN_TIME IS NULL));

            IF T_COUNT = 0
            THEN
                RES := 'THE FIXTURE NEEDS TO BE CLEANED AFTER REPAIR.';
                RAISE T_EXIT;
            END IF;
        END IF;

        MES1.Z_INSERT_FIXTURE (T_FIXTURE_SN,
                               T_STATION_NAME,
                               T_WO,
                               T_EMP_NO,
                               RES);

        UPDATE MES4.R_FIXTURE_WIP
           SET START_TIME =
                   (SELECT MAX (START_TIME)
                      FROM MES4.R_FIXTURE_DETAIL
                     WHERE     FIXTURE_SN = T_FIXTURE_SN
                           AND WO = T_OLD_WO
                           AND STATION_NAME = T_STATION_NAME),
               START_EMP = T_EMP_NO
         WHERE FIXTURE_SN = T_FIXTURE_SN AND WO = T_WO;

        IF SUBSTR (RES, 1, 2) <> 'OK'
        THEN
            RES := 'CHANGE_FIXTURE_WO: CANNOT ONLINE FIXTURE, ' || RES;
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
               'EXCEPTION MES1.SMT_FIXTURE: '
            || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
        ROLLBACK;
END;
/
