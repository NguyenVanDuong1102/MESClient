CREATE OR REPLACE PROCEDURE MES1.MES_ME_STENCILWHS (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     CLOB,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Created by Tuan Tran 2024/04/10-------------------------
    T_IN_DATA            JSON;
    T_COUNT              NUMBER;
    T_TEMP               VARCHAR2 (20);
    T_MFR_SN             VARCHAR2 (20);
    T_STENCIL_SN         VARCHAR2 (20);
    T_WO                 VARCHAR2 (20);
    T_WORK_FLAG          MES1.C_STENCIL_BASE.WORK_FLAG%TYPE;
    T_START_TIME         MES4.R_STENCIL_WASH.START_TIME%TYPE;
    T_TOTAL_USE_TIMES    MES1.C_STENCIL_BASE.TOTAL_USE_TIMES%TYPE;
    T_ALERT_TIMES        MES1.C_STENCIL_BASE.ALERT_TIMES%TYPE;
    T_RETURN_TIME        MES4.R_STENCIL_WHS.RETURN_TIME%TYPE;
    T_SHIFT              MES4.R_STENCIL_WASH.SHIFT%TYPE;
    T_DEFECT_TYPE_CODE   MES1.C_STENCIL_DEFECT_TYPE.DEFECT_TYPE_CODE%TYPE;
    T_DUTY_LOCATION      MES4.R_STENCIL_DEFECT.DUTY_LOCATION%TYPE;
    T_DEFECT_CODE        MES4.R_STENCIL_DEFECT.DEFECT_CODE%TYPE;
    T_LINE_NAME          VARCHAR2 (20);
    T_STATION_NAME       VARCHAR2 (20);
    T_LOCATION           VARCHAR2 (20);
    T_EMP_NO             VARCHAR2 (20);
    T_PASSWORD           VARCHAR2 (20);
    T_LOAN_EMP           VARCHAR2 (20);
    T_DELIVER_EMP        VARCHAR2 (20);
    T_RECEIVE_EMP        VARCHAR2 (20);
    T_SEND_EMP           VARCHAR2 (20);
    T_ACTION             VARCHAR2 (20);
    T_DUTY_AREA          VARCHAR2 (20);
    T_TENSION_FLAG       VARCHAR2 (1);
    T_TENSION1           NUMBER;
    T_TENSION2           NUMBER;
    T_TENSION3           NUMBER;
    T_TENSION4           NUMBER;
    T_TENSION5           NUMBER;
    T_TENSION6           NUMBER;
    T_TENSION7           NUMBER;
    T_TENSION8           NUMBER;
    T_EXIT               EXCEPTION;
BEGIN
    RES := 'NG';
    T_IN_DATA := JSON (IN_DATA);

    OPEN RES_TABLE FOR SELECT 'NO TABLE RETURN' MESSAGE FROM DUAL;

    IF IN_EVENT = 'GET_STENCIL_LIST_DATA'
    THEN
        OPEN RES_TABLE FOR
              SELECT ROW_NUMBER () OVER (ORDER BY STENCIL_SN)    AS NO,
                     STENCIL_SN,
                     MFR_SN,
                     DECODE (WORK_FLAG,
                             '0', 'PE ACCEPTED',
                             '1', 'IN STORAGE',
                             '2', 'OFFLINE',
                             '3', 'ONLINE',
                             '4', 'DEFECT',
                             '5', 'REPAIR',
                             '6', 'WASH',
                             '7', 'SCRAPPED',
                             'OTHER')                            STATUS,
                     DECODE (PROCESS,
                             'T', 'TOP',
                             'B', 'BOTTOM',
                             'D', 'DOUBLE',
                             'OTHER')                            PROCESS,
                     LOCATION
                FROM MES1.C_STENCIL_BASE
               WHERE     (   LOCATION LIKE 'K%'
                          OR LOCATION LIKE 'S%'
                          OR LOCATION IS NULL)
                     AND WORK_FLAG <> '7'
            ORDER BY STENCIL_SN;
    ELSIF IN_EVENT = 'GET_CMB_MFR'
    THEN
        OPEN RES_TABLE FOR   SELECT MFR_SN
                               FROM MES1.C_STENCIL_BASE
                              WHERE STENCIL_SN IS NULL
                           ORDER BY MFR_SN;
    ELSIF IN_EVENT = 'MAKE_NEW_STENCILSN'
    THEN
        T_MFR_SN := JSON_EXT.GET_STRING (T_IN_DATA, 'MFR_SN');
        T_LOCATION := JSON_EXT.GET_STRING (T_IN_DATA, 'LOCATION');

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES1.C_STENCIL_BASE
         WHERE MFR_SN = T_MFR_SN;

        IF T_COUNT = 0
        THEN
            RES := 'MFR_SN DOES NOT EXIST.';
            RAISE T_EXIT;
        END IF;

        SELECT STENCIL_SN, WORK_FLAG
          INTO T_STENCIL_SN, T_WORK_FLAG
          FROM MES1.C_STENCIL_BASE
         WHERE MFR_SN = T_MFR_SN;

        IF T_STENCIL_SN <> ''
        THEN
            RES := 'STENCIL_SN HAS BEEN ASSIGNED.';
            RAISE T_EXIT;
        END IF;

        IF T_WORK_FLAG <> '0'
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
          FROM MES1.C_STENCIL_BASE
         WHERE LOCATION = T_LOCATION AND WORK_FLAG <> '7';

        IF T_COUNT > 0
        THEN
            RES := 'LOCATION ALREADY USED.';
            RAISE T_EXIT;
        END IF;

        MES1.GET_STENCIL_SN (T_MFR_SN,
                             T_LOCATION,
                             T_STENCIL_SN,
                             RES);

        IF SUBSTR (RES, 1, 2) <> 'OK'
        THEN
            RES := 'GET_STENCIL_SN FAILED: ' || RES;
            RAISE T_EXIT;
        END IF;

        OPEN RES_TABLE FOR SELECT T_STENCIL_SN AS STENCIL_SN FROM DUAL;
    ELSIF IN_EVENT = 'RECEIVE_STENCIL'
    THEN
        T_MFR_SN := JSON_EXT.GET_STRING (T_IN_DATA, 'MFR_SN');
        T_LOCATION := JSON_EXT.GET_STRING (T_IN_DATA, 'LOCATION');
        T_STENCIL_SN := JSON_EXT.GET_STRING (T_IN_DATA, 'STENCIL_SN');
        T_EMP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'EMP_NO');

        UPDATE MES1.C_STENCIL_BASE
           SET STENCIL_SN = T_STENCIL_SN,
               LOCATION = T_LOCATION,
               WORK_FLAG = '1',
               STORE_EMP = T_EMP_NO,
               STOCK_TIME = SYSDATE
         WHERE MFR_SN = T_MFR_SN;

        UPDATE MES1.C_STENCIL_PRODUCT
           SET STENCIL_SN = T_STENCIL_SN
         WHERE MFR_SN = T_MFR_SN;

        INSERT INTO MES4.R_CHECK_SN_DUP (SN, WORK_TIME)
             VALUES (T_STENCIL_SN, SYSDATE);
    ELSIF IN_EVENT = 'GET_CMB_LINE'
    THEN
        OPEN RES_TABLE FOR   SELECT DISTINCT LINE_NAME
                               FROM MES1.C_LINE_STATION
                           ORDER BY LINE_NAME;
    ELSIF IN_EVENT = 'GET_CMB_WO'
    THEN
        OPEN RES_TABLE FOR   SELECT DISTINCT (WO)
                               FROM MES4.R_WO_BASE
                              WHERE WORK_FLAG = '1' AND WO LIKE '002%'
                           ORDER BY WO;
    ELSIF IN_EVENT = 'GET_CMB_STATION'
    THEN
        T_LINE_NAME := JSON_EXT.GET_STRING (T_IN_DATA, 'LINE_NAME');

        OPEN RES_TABLE FOR
              SELECT STATION_NAME
                FROM MES1.C_LINE_STATION
               WHERE LINE_NAME = T_LINE_NAME AND STATION_FLAG = '3'
            ORDER BY STATION_NAME;
    ELSIF IN_EVENT = 'GET_PRODUCT_DATA'
    THEN
        T_WO := JSON_EXT.GET_STRING (T_IN_DATA, 'WO');

        OPEN RES_TABLE FOR SELECT P_NO, P_VERSION, P_DESC
                             FROM MES1.C_PRODUCT_CONFIG
                            WHERE P_NO IN (SELECT P_NO
                                             FROM MES4.R_WO_BASE
                                            WHERE WO = T_WO);
    ELSIF IN_EVENT = 'GET_CMB_WO_FILTER'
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

        OPEN RES_TABLE FOR
            SELECT DISTINCT (A.WO)
              FROM MES4.R_WO_BASE  A,
                   (SELECT P_NO, P_VERSION
                      FROM MES1.C_STENCIL_PRODUCT
                     WHERE STENCIL_SN = T_STENCIL_SN) B
             WHERE     A.P_NO = B.P_NO
                   AND A.P_VERSION = B.P_VERSION
                   AND A.WORK_FLAG = '1';
    ELSIF IN_EVENT = 'DISTRIBUTE_STENCIL'
    THEN
        T_STENCIL_SN := JSON_EXT.GET_STRING (T_IN_DATA, 'STENCIL_SN');
        T_LINE_NAME := JSON_EXT.GET_STRING (T_IN_DATA, 'LINE_NAME');
        T_STATION_NAME := JSON_EXT.GET_STRING (T_IN_DATA, 'STATION_NAME');
        T_WO := JSON_EXT.GET_STRING (T_IN_DATA, 'WO');
        T_LOAN_EMP := JSON_EXT.GET_STRING (T_IN_DATA, 'LOAN_EMP');
        T_DELIVER_EMP := JSON_EXT.GET_STRING (T_IN_DATA, 'DELIVER_EMP');

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES1.C_STENCIL_BASE
         WHERE STENCIL_SN = T_STENCIL_SN;

        IF T_COUNT = 0
        THEN
            RES := 'STENCIL_SN DOES NOT EXIST.';
            RAISE T_EXIT;
        END IF;

        SELECT WORK_FLAG, TO_CHAR (TOTAL_USE_TIMES)
          INTO T_WORK_FLAG, T_TOTAL_USE_TIMES
          FROM MES1.C_STENCIL_BASE
         WHERE STENCIL_SN = T_STENCIL_SN;

        IF T_WORK_FLAG <> '1'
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
          FROM (SELECT P_NO, P_VERSION
                  FROM MES1.C_STENCIL_PRODUCT
                 WHERE STENCIL_SN = T_STENCIL_SN) A,
               (SELECT P_NO, P_VERSION, WORK_FLAG
                  FROM MES4.R_WO_BASE
                 WHERE WO = T_WO) B
         WHERE A.P_NO = B.P_NO AND A.P_VERSION = B.P_VERSION;

        IF T_COUNT = 0
        THEN
            RES := 'THE CORRESPONDING PRODUCT INFORMATION IS INCONSISTENT.';
            RAISE T_EXIT;
        END IF;

        SELECT B.WORK_FLAG
          INTO T_WORK_FLAG
          FROM (SELECT P_NO, P_VERSION
                  FROM MES1.C_STENCIL_PRODUCT
                 WHERE STENCIL_SN = T_STENCIL_SN) A,
               (SELECT P_NO, P_VERSION, WORK_FLAG
                  FROM MES4.R_WO_BASE
                 WHERE WO = T_WO) B
         WHERE A.P_NO = B.P_NO AND A.P_VERSION = B.P_VERSION AND ROWNUM = 1;

        IF T_WORK_FLAG <> '1'
        THEN
            RES :=
                   'WO ('
                || T_WO
                || ') IS NOT IN THE SCHEDULED STATE AND CANNOT BE OPERATED.';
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
                   'WO ('
                || T_WO
                || ') DOES NOT MATCH STATION ('
                || T_STATION_NAME
                || ').';
            RAISE T_EXIT;
        END IF;

        MES1.CHECK_STENCIL_DEVIATION (T_STENCIL_SN, T_WO, RES);

        IF SUBSTR (RES, 1, 2) <> 'OK'
        THEN
            RES := 'CHECK_STENCIL_DEVIATION: ' || RES;
            RAISE T_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES1.C_EMP
         WHERE EMP_NO = T_LOAN_EMP;

        IF T_COUNT = 0
        THEN
            RES := 'LOAN_EMP_NO DOES NOT EXIST.';
            RAISE T_EXIT;
        END IF;

        INSERT INTO MES4.R_STENCIL_WHS (STENCIL_SN,
                                        TOTAL_USE_TIMES,
                                        LINE_NAME,
                                        STATION_NAME,
                                        WO,
                                        LOAN_EMP,
                                        LOAN_TIME,
                                        DELIVER_EMP)
             VALUES (T_STENCIL_SN,
                     T_TOTAL_USE_TIMES,
                     T_LINE_NAME,
                     T_STATION_NAME,
                     T_WO,
                     T_LOAN_EMP,
                     SYSDATE,
                     T_DELIVER_EMP);

        UPDATE MES1.C_STENCIL_BASE
           SET WORK_FLAG = '2'
         WHERE STENCIL_SN = T_STENCIL_SN;
    ELSIF IN_EVENT = 'RETURN_STENCIL'
    THEN
        T_STENCIL_SN := JSON_EXT.GET_STRING (T_IN_DATA, 'STENCIL_SN');
        T_EMP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'RETURN_EMP');
        T_RECEIVE_EMP := JSON_EXT.GET_STRING (T_IN_DATA, 'RECEIVE_EMP');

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
          FROM MES1.C_EMP
         WHERE EMP_NO = T_EMP_NO;

        IF T_COUNT = 0
        THEN
            RES := 'RETURN_EMP DOES NOT EXIST.';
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

        SELECT STATION_NAME, WO
          INTO T_STATION_NAME, T_WO
          FROM MES4.R_STENCIL_WHS
         WHERE STENCIL_SN = T_STENCIL_SN AND RETURN_TIME IS NULL;


        MES1.CHECK_STENCIL_SN (T_STENCIL_SN,
                               T_STATION_NAME,
                               T_WO,
                               '1',
                               RES);

        IF SUBSTR (RES, 1, 2) <> 'OK'
        THEN
            RES := 'CHECK STENCIL_SN FAILED: ' || RES;
            RAISE T_EXIT;
        END IF;

        UPDATE MES4.R_STENCIL_WHS
           SET RETURN_EMP = T_EMP_NO,
               RETURN_TIME = SYSDATE,
               RECEIVE_EMP = T_RECEIVE_EMP
         WHERE STENCIL_SN = T_STENCIL_SN AND RETURN_TIME IS NULL;

        UPDATE MES1.C_STENCIL_BASE
           SET WORK_FLAG = '1'
         WHERE STENCIL_SN = T_STENCIL_SN;
    ELSIF IN_EVENT = 'START_WASH_STENCIL'
    THEN
        T_STENCIL_SN := JSON_EXT.GET_STRING (T_IN_DATA, 'STENCIL_SN');
        T_SEND_EMP := JSON_EXT.GET_STRING (T_IN_DATA, 'SEND_EMP');
        T_ACTION := JSON_EXT.GET_STRING (T_IN_DATA, 'ACTION');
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

        IF T_WORK_FLAG <> '1' AND T_WORK_FLAG <> '2'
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
          FROM MES1.C_EMP
         WHERE EMP_NO = T_SEND_EMP;

        IF T_COUNT = 0
        THEN
            RES := 'SEND_EMP DOES NOT EXIST.';
            RAISE T_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_STENCIL_DETAIL
         WHERE     STENCIL_SN = T_STENCIL_SN
               AND END_TIME = (SELECT MAX (END_TIME)
                                 FROM MES4.R_STENCIL_DETAIL
                                WHERE STENCIL_SN = T_STENCIL_SN);

        IF T_COUNT = 0
        THEN
            RES :=
                'NO DATA OF STENCIL_SN IN MES4.R_STENCIL_DETAIL. PLEASE CHECK!';
            RAISE T_EXIT;
        END IF;

        SELECT LINE_NAME, STATION_NAME
          INTO T_LINE_NAME, T_STATION_NAME
          FROM MES4.R_STENCIL_DETAIL
         WHERE     STENCIL_SN = T_STENCIL_SN
               AND END_TIME = (SELECT MAX (END_TIME)
                                 FROM MES4.R_STENCIL_DETAIL
                                WHERE STENCIL_SN = T_STENCIL_SN);

        IF T_ACTION = 'Wash'
        THEN
            T_TEMP := 'W';
        ELSE
            T_TEMP := 'R';
        END IF;

        INSERT INTO MES4.R_STENCIL_WASH (STENCIL_SN,
                                         LINE_NAME,
                                         STATION_NAME,
                                         SEND_EMP,
                                         START_TIME,
                                         SHIFT,
                                         WASH_EMP)
             VALUES (T_STENCIL_SN,
                     T_LINE_NAME,
                     T_STATION_NAME,
                     T_SEND_EMP,
                     SYSDATE + 1 / 48,
                     T_TEMP,
                     T_EMP_NO);

        UPDATE MES1.C_STENCIL_BASE
           SET WORK_FLAG = '6'
         WHERE STENCIL_SN = T_STENCIL_SN;
    ELSIF IN_EVENT = 'END_WASH_STENCIL'
    THEN
        T_STENCIL_SN := JSON_EXT.GET_STRING (T_IN_DATA, 'STENCIL_SN');
        T_TENSION1 := JSON_EXT.GET_STRING (T_IN_DATA, 'TENSION1');
        T_TENSION2 := JSON_EXT.GET_STRING (T_IN_DATA, 'TENSION2');
        T_TENSION3 := JSON_EXT.GET_STRING (T_IN_DATA, 'TENSION3');
        T_TENSION4 := JSON_EXT.GET_STRING (T_IN_DATA, 'TENSION4');
        T_TENSION5 := JSON_EXT.GET_STRING (T_IN_DATA, 'TENSION5');
        T_TENSION6 := JSON_EXT.GET_STRING (T_IN_DATA, 'TENSION6');
        T_TENSION7 := JSON_EXT.GET_STRING (T_IN_DATA, 'TENSION7');
        T_TENSION8 := JSON_EXT.GET_STRING (T_IN_DATA, 'TENSION8');
        T_SEND_EMP := JSON_EXT.GET_STRING (T_IN_DATA, 'SEND_EMP');
        T_PASSWORD := JSON_EXT.GET_STRING (T_IN_DATA, 'PASSWORD');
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

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES1.C_EMP
         WHERE EMP_NO = T_SEND_EMP AND EMP_PASSWORD = T_PASSWORD;

        IF T_COUNT = 0
        THEN
            RES := 'EMP_NO OR EMP_PASSWORD INCORRECT.';
            RAISE T_EXIT;
        END IF;

        SELECT WORK_FLAG
          INTO T_WORK_FLAG
          FROM MES1.C_STENCIL_BASE
         WHERE STENCIL_SN = T_STENCIL_SN;

        IF T_WORK_FLAG <> '6'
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
          FROM MES4.R_STENCIL_WASH
         WHERE STENCIL_SN = T_STENCIL_SN;

        IF T_COUNT > 0
        THEN
            -- SELECT MAX (START_TIME)
            --   INTO T_START_TIME
            --   FROM MES4.R_STENCIL_WASH
            --  WHERE     STENCIL_SN = T_STENCIL_SN
            --        AND SHIFT = 'W'
            --        AND END_TIME IS NULL
            --        AND ROWNUM = 1;

            SELECT START_TIME
              INTO T_START_TIME
              FROM MES4.R_STENCIL_WASH
             WHERE STENCIL_SN = T_STENCIL_SN AND ROWNUM = 1;

            IF (SYSDATE - 16 / (24 * 60)) < T_START_TIME
            THEN
                RES := 'WASHING TIME < 16 MINUTES. CANNOT END WASH STENCIL';
                RAISE T_EXIT;
            END IF;
        END IF;

        IF    T_TENSION1 < 30
           OR T_TENSION2 < 30
           OR T_TENSION3 < 30
           OR T_TENSION4 < 30
           OR T_TENSION5 < 30
           OR T_TENSION6 < 30
           OR T_TENSION7 < 30
           OR T_TENSION8 < 30
        THEN
            T_TENSION_FLAG := '1';

            SELECT TOTAL_USE_TIMES, ALERT_TIMES
              INTO T_TOTAL_USE_TIMES, T_ALERT_TIMES
              FROM MES1.C_STENCIL_BASE
             WHERE STENCIL_SN = T_STENCIL_SN;

            INSERT INTO MES4.R_STENCIL_DEFECT (STENCIL_SN,
                                               DUTY_AREA,
                                               DUTY_LOCATION,
                                               DUTY_EMP,
                                               TOTAL_USE_TIMES,
                                               ALERT_TIMES,
                                               DEFECT_FLAG,
                                               RECORD_TIME,
                                               RECORD_EMP,
                                               DEFECT_CODE)
                 VALUES (T_STENCIL_SN,
                         1,
                         'TOOLROOM',
                         T_SEND_EMP,
                         T_TOTAL_USE_TIMES,
                         T_ALERT_TIMES,
                         0,
                         SYSDATE,
                         T_EMP_NO,
                         101);
        ELSE
            T_TENSION_FLAG := '0';
        END IF;

        INSERT INTO MES4.R_STENCIL_TEST (STENCIL_SN,
                                         TENSION1,
                                         TENSION2,
                                         TENSION3,
                                         TENSION4,
                                         TENSION5,
                                         TENSION6,
                                         TENSION7,
                                         TENSION8,
                                         WASH_EMP,
                                         WASH_TIME,
                                         TENSION_FLAG)
             VALUES (T_STENCIL_SN,
                     T_TENSION1,
                     T_TENSION2,
                     T_TENSION3,
                     T_TENSION4,
                     T_TENSION5,
                     T_TENSION6,
                     T_TENSION7,
                     T_TENSION8,
                     T_SEND_EMP,
                     SYSDATE,
                     T_TENSION_FLAG);

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_STENCIL_WHS
         WHERE     LOAN_TIME = (SELECT MAX (LOAN_TIME)
                                  FROM MES4.R_STENCIL_WHS
                                 WHERE STENCIL_SN = T_STENCIL_SN)
               AND STENCIL_SN = T_STENCIL_SN;

        IF T_COUNT = 0
        THEN
            IF T_TENSION_FLAG = '1'
            THEN
                T_WORK_FLAG := '4';
            ELSE
                T_WORK_FLAG := '1';
            END IF;
        ELSE
            SELECT RETURN_TIME
              INTO T_RETURN_TIME
              FROM MES4.R_STENCIL_WHS
             WHERE     LOAN_TIME = (SELECT MAX (LOAN_TIME)
                                      FROM MES4.R_STENCIL_WHS
                                     WHERE STENCIL_SN = T_STENCIL_SN)
                   AND STENCIL_SN = T_STENCIL_SN;

            IF T_RETURN_TIME IS NOT NULL
            THEN
                IF T_TENSION_FLAG = '1'
                THEN
                    T_WORK_FLAG := '4';
                ELSE
                    T_WORK_FLAG := '1';
                END IF;
            ELSE
                IF T_TENSION_FLAG = '1'
                THEN
                    T_WORK_FLAG := '4';
                ELSE
                    SELECT SHIFT, SEND_EMP
                      INTO T_SHIFT, T_SEND_EMP
                      FROM MES4.R_STENCIL_WASH
                     WHERE     STENCIL_SN = T_STENCIL_SN
                           AND START_TIME =
                               (SELECT MAX (START_TIME)
                                  FROM MES4.R_STENCIL_WASH
                                 WHERE STENCIL_SN = T_STENCIL_SN)
                           AND ROWNUM = 1;

                    IF T_SHIFT = 'W'
                    THEN
                        T_WORK_FLAG := '2';
                    ELSIF T_SHIFT = 'R'
                    THEN
                        T_WORK_FLAG := '1';

                        UPDATE MES4.R_STENCIL_WHS
                           SET RETURN_EMP = T_SEND_EMP,
                               RETURN_TIME = SYSDATE + 1 / 48,
                               RECEIVE_EMP = T_EMP_NO
                         WHERE     STENCIL_SN = T_STENCIL_SN
                               AND RETURN_TIME IS NULL;
                    END IF;
                END IF;
            END IF;
        END IF;

        UPDATE MES4.R_STENCIL_WASH
           SET END_TIME = SYSDATE + 1 / 48
         WHERE STENCIL_SN = T_STENCIL_SN AND END_TIME IS NULL;

        UPDATE MES1.C_STENCIL_BASE
           SET WORK_FLAG = T_WORK_FLAG
         WHERE STENCIL_SN = T_STENCIL_SN;
    ELSIF IN_EVENT = 'GET_CMB_DEFECT_TYPE'
    THEN
        OPEN RES_TABLE FOR   SELECT DEFECT_TYPE_CODE, DEFECT_TYPE_DESC
                               FROM MES1.C_STENCIL_DEFECT_TYPE
                           ORDER BY DEFECT_TYPE_CODE;
    ELSIF IN_EVENT = 'GET_CMB_DEFECT_CODE'
    THEN
        T_DEFECT_TYPE_CODE :=
            JSON_EXT.GET_STRING (T_IN_DATA, 'DEFECT_TYPE_CODE');

        OPEN RES_TABLE FOR   SELECT DEFECT_CODE, DEFECT_DESC
                               FROM MES1.C_STENCIL_DEFECT
                              WHERE DEFECT_TYPE_CODE = T_DEFECT_TYPE_CODE
                           ORDER BY DEFECT_CODE;
    ELSIF IN_EVENT = 'GET_CMB_DUTY_LOCATION'
    THEN
        OPEN RES_TABLE FOR   SELECT STATION_NAME
                               FROM MES1.C_LINE_STATION
                              WHERE STATION_FLAG = '3'
                           ORDER BY STATION_NAME;
    ELSIF IN_EVENT = 'DEFECT_STENCIL'
    THEN
        T_STENCIL_SN := JSON_EXT.GET_STRING (T_IN_DATA, 'STENCIL_SN');
        T_DUTY_AREA := JSON_EXT.GET_STRING (T_IN_DATA, 'DUTY_AREA');
        T_DUTY_LOCATION := JSON_EXT.GET_STRING (T_IN_DATA, 'DUTY_LOCATION');
        T_SEND_EMP := JSON_EXT.GET_STRING (T_IN_DATA, 'DUTY_EMP');
        T_DEFECT_CODE := JSON_EXT.GET_STRING (T_IN_DATA, 'DEFECT_CODE');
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

        SELECT WORK_FLAG, TOTAL_USE_TIMES, ALERT_TIMES
          INTO T_WORK_FLAG, T_TOTAL_USE_TIMES, T_ALERT_TIMES
          FROM MES1.C_STENCIL_BASE
         WHERE STENCIL_SN = T_STENCIL_SN;

        IF T_WORK_FLAG <> '1' AND T_WORK_FLAG <> '2'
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
          FROM MES1.C_EMP
         WHERE EMP_NO = T_SEND_EMP;

        IF T_COUNT = 0
        THEN
            RES := 'DUTY_EMP DOES NOT EXIST.';
            RAISE T_EXIT;
        END IF;

        IF T_DUTY_AREA = 'line'
        THEN
            T_TEMP := '0';
        ELSIF T_DUTY_AREA = 'toolroom'
        THEN
            T_TEMP := '1';
        ELSIF T_DUTY_AREA = 'pe'
        THEN
            T_TEMP := '2';
        END IF;

        INSERT INTO MES4.R_STENCIL_DEFECT (STENCIL_SN,
                                           DUTY_AREA,
                                           DUTY_LOCATION,
                                           DUTY_EMP,
                                           TOTAL_USE_TIMES,
                                           ALERT_TIMES,
                                           DEFECT_FLAG,
                                           RECORD_TIME,
                                           RECORD_EMP,
                                           DEFECT_CODE)
             VALUES (T_STENCIL_SN,
                     T_TEMP,
                     T_DUTY_LOCATION,
                     T_SEND_EMP,
                     T_TOTAL_USE_TIMES,
                     T_ALERT_TIMES,
                     0,
                     SYSDATE,
                     T_EMP_NO,
                     T_DEFECT_CODE);

        UPDATE MES1.C_STENCIL_BASE
           SET WORK_FLAG = '4'
         WHERE STENCIL_SN = T_STENCIL_SN;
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
               'EXCEPTION MES1.MES_ME_STENCILWHS: '
            || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
        ROLLBACK;
END;
/
