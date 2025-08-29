CREATE OR REPLACE PROCEDURE MES1.MES_ME_FIXTUREWHS (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     CLOB,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Created by Tuan Tran 2024/05/03-------------------------
    T_IN_DATA            JSON;
    T_COUNT              NUMBER;
    T_MFR_SN             VARCHAR2 (20);
    T_WO                 VARCHAR2 (20);
    T_FIXTURE_SN         VARCHAR2 (30);
    T_LOCATION           VARCHAR2 (20);
    T_TEMP               VARCHAR2 (20);
    T_EMP_NO             VARCHAR2 (20);
    T_LINE_NAME          VARCHAR2 (20);
    T_STATION_NAME       VARCHAR2 (20);
    T_STATION            VARCHAR2 (20);
    T_LINE               VARCHAR2 (20);
    T_TOTAL_USE_TIMES    MES1.C_FIXTURE_BASE.TOTAL_USE_TIMES%TYPE;
    T_WORK_FLAG          MES1.C_FIXTURE_BASE.WORK_FLAG%TYPE;
    T_DEFECT_TYPE_CODE   MES1.C_FIXTURE_DEFECT.DEFECT_TYPE_CODE%TYPE;
    T_DUTY_LOCATION      MES4.R_FIXTURE_DEFECT.DUTY_LOCATION%TYPE;
    T_DEFECT_CODE        MES4.R_FIXTURE_DEFECT.DEFECT_CODE%TYPE;
    T_DUTY_AREA          VARCHAR2 (20);
    T_LOAN_EMP           VARCHAR2 (20);
    T_SEND_EMP           VARCHAR2 (20);
    T_DELIVER_EMP        VARCHAR2 (20);
    T_RECEIVE_EMP        VARCHAR2 (20);
    T_EXIT               EXCEPTION;
BEGIN
    RES := 'NG';
    T_IN_DATA := JSON (IN_DATA);

    OPEN RES_TABLE FOR SELECT 'NO TABLE RETURN' MESSAGE FROM DUAL;

    IF IN_EVENT = 'GET_FIXTURE_LIST_DATA'
    THEN
        OPEN RES_TABLE FOR
              SELECT ROW_NUMBER () OVER (ORDER BY FIXTURE_SN)
                         AS NO,
                     FIXTURE_SN,
                     MFR_SN,
                     DECODE (WORK_FLAG,
                             '0', 'ME ACCEPT',
                             '1', 'TOOLROOM',
                             '2', 'LINE SIDE',
                             '3', 'ONLINE',
                             '4', 'ABNORMITY',
                             '5', 'REPAIR',
                             '6', 'WASHING',
                             '7', 'SCRAPT',
                             'OTHER')
                         STATUS,
                     DECODE (FIXTURE_PROCESS,
                             'T', 'TOP',
                             'B', 'BOTTOM',
                             'D', 'DOUBLE',
                             'OTHER')
                         FIXTURE_PROCESS,
                     LOCATION
                FROM MES1.C_FIXTURE_BASE
               WHERE WORK_FLAG <> '7'
            ORDER BY FIXTURE_SN;
    ELSIF IN_EVENT = 'GET_CMB_MFR'
    THEN
        OPEN RES_TABLE FOR   SELECT MFR_SN
                               FROM MES1.C_FIXTURE_BASE
                              WHERE FIXTURE_SN IS NULL
                           ORDER BY MFR_SN;
    ELSIF IN_EVENT = 'MAKE_NEW_FIXTURESN'
    THEN
        T_MFR_SN := JSON_EXT.GET_STRING (T_IN_DATA, 'MFR_SN');
        T_LOCATION := JSON_EXT.GET_STRING (T_IN_DATA, 'LOCATION');

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES1.C_FIXTURE_BASE
         WHERE MFR_SN = T_MFR_SN;

        IF T_COUNT = 0
        THEN
            RES := 'MFR_SN DOES NOT EXIST.';
            RAISE T_EXIT;
        END IF;

        SELECT FIXTURE_SN, WORK_FLAG
          INTO T_FIXTURE_SN, T_WORK_FLAG
          FROM MES1.C_FIXTURE_BASE
         WHERE MFR_SN = T_MFR_SN;

        IF T_FIXTURE_SN <> ''
        THEN
            RES := 'FIXTURE_SN HAS BEEN ASSIGNED.';
            RAISE T_EXIT;
        END IF;

        IF T_WORK_FLAG <> '0'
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
          FROM MES1.C_FIXTURE_BASE
         WHERE LOCATION = T_LOCATION AND WORK_FLAG <> '7';

        IF T_COUNT > 0
        THEN
            RES := 'LOCATION ALREADY USED.';
            RAISE T_EXIT;
        END IF;

        MES1.GET_FIXTURE_SN (T_MFR_SN,
                             T_LOCATION,
                             T_FIXTURE_SN,
                             RES);

        IF SUBSTR (RES, 1, 2) <> 'OK'
        THEN
            RES := 'GET_FIXTURE_SN FAILED: ' || RES;
            RAISE T_EXIT;
        END IF;

        OPEN RES_TABLE FOR SELECT T_FIXTURE_SN AS FIXTURE_SN FROM DUAL;
    ELSIF IN_EVENT = 'RECEIVE_FIXTURE'
    THEN
        T_MFR_SN := JSON_EXT.GET_STRING (T_IN_DATA, 'MFR_SN');
        T_LOCATION := JSON_EXT.GET_STRING (T_IN_DATA, 'LOCATION');
        T_FIXTURE_SN := JSON_EXT.GET_STRING (T_IN_DATA, 'FIXTURE_SN');
        T_EMP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'EMP_NO');

        UPDATE MES1.C_FIXTURE_BASE
           SET FIXTURE_SN = T_FIXTURE_SN,
               LOCATION = T_LOCATION,
               WORK_FLAG = '1',
               STORE_EMP = T_EMP_NO,
               STORE_TIME = SYSDATE
         WHERE MFR_SN = T_MFR_SN;

        UPDATE MES1.C_FIXTURE_PRODUCT
           SET FIXTURE_SN = T_FIXTURE_SN
         WHERE MFR_SN = T_MFR_SN;

        INSERT INTO MES4.R_CHECK_SN_DUP (SN, WORK_TIME)
             VALUES (T_FIXTURE_SN, SYSDATE);
    ELSIF IN_EVENT = 'GET_CMB_LINE'
    THEN
        OPEN RES_TABLE FOR   SELECT DISTINCT LINE_NAME
                               FROM MES1.C_LINE_STATION
                           ORDER BY LINE_NAME;
    ELSIF IN_EVENT = 'GET_CMB_WO'
    THEN
        OPEN RES_TABLE FOR   SELECT WO
                               FROM MES4.R_WO_BASE
                              WHERE WORK_FLAG = '1' AND WO LIKE '002%'
                           ORDER BY WO DESC;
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

        OPEN RES_TABLE FOR
              SELECT A.WO
                FROM MES4.R_WO_BASE A,
                     (SELECT P_NO, P_VERSION
                        FROM MES1.C_FIXTURE_PRODUCT
                       WHERE FIXTURE_SN = T_FIXTURE_SN) B
               WHERE     A.P_NO = B.P_NO
                     AND A.P_VERSION = B.P_VERSION
                     AND A.WORK_FLAG = '1'
            ORDER BY WO DESC;
    ELSIF IN_EVENT = 'DISTRIBUTE_FIXTURE'
    THEN
        T_FIXTURE_SN := JSON_EXT.GET_STRING (T_IN_DATA, 'FIXTURE_SN');
        T_LINE_NAME := JSON_EXT.GET_STRING (T_IN_DATA, 'LINE_NAME');
        T_STATION_NAME := JSON_EXT.GET_STRING (T_IN_DATA, 'STATION_NAME');
        T_WO := JSON_EXT.GET_STRING (T_IN_DATA, 'WO');
        T_LOAN_EMP := JSON_EXT.GET_STRING (T_IN_DATA, 'LOAN_EMP');
        T_DELIVER_EMP := JSON_EXT.GET_STRING (T_IN_DATA, 'DELIVER_EMP');

        SELECT SUBSTR (STATION_NAME, 1, 3) -- Start add Control Fixture on PFT,Delpanel by Oliver 2024/08/17
          INTO T_STATION
          FROM MES1.C_LINE_STATION
         WHERE STATION_NAME = T_STATION_NAME AND ROWNUM = 1;

        IF T_STATION <> 'PFT' AND T_STATION <> 'DEP'
        THEN
            SELECT COUNT (*)
              INTO T_COUNT
              FROM MES1.C_FIXTURE_BASE
             WHERE FIXTURE_SN = T_FIXTURE_SN;

            IF T_COUNT = 0
            THEN
                RES := 'FIXTURE_SN DOES NOT EXIST.';
                RAISE T_EXIT;
            END IF;
        END IF;                      --End add Control Fixture on PFT,Delpanel

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES1.C_FIXTURE_BASE
         WHERE FIXTURE_SN = T_FIXTURE_SN;

        IF T_COUNT = 0
        THEN
            RES := 'FIXTURE_SN DOES NOT EXIST.';
            RAISE T_EXIT;
        END IF;

        SELECT WORK_FLAG, TO_CHAR (TOTAL_USE_TIMES)
          INTO T_WORK_FLAG, T_TOTAL_USE_TIMES
          FROM MES1.C_FIXTURE_BASE
         WHERE FIXTURE_SN = T_FIXTURE_SN;

        IF T_WORK_FLAG <> '1'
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
          FROM (SELECT P_NO, P_VERSION
                  FROM MES1.C_FIXTURE_PRODUCT
                 WHERE FIXTURE_SN = T_FIXTURE_SN) A,
               (SELECT P_NO, P_VERSION, WORK_FLAG
                  FROM MES4.R_WO_BASE
                 WHERE WO = T_WO) B
         WHERE A.P_NO = B.P_NO AND A.P_VERSION = B.P_VERSION;

        IF T_COUNT = 0
        THEN
            RES := 'THE CORRESPONDING PRODUCT INFORMATION IS INCONSISTENT.';
            RAISE T_EXIT;
        END IF;

        SELECT SUBSTR (STATION_NAME, 1, 3) -- Start add Control Fixture on PFT,Delpanel by Oliver 2024/08/17
          INTO T_STATION
          FROM MES1.C_LINE_STATION
         WHERE STATION_NAME = T_STATION_NAME AND ROWNUM = 1;

        IF T_STATION <> 'PFT' AND T_STATION <> 'DEP'
        THEN
            SELECT B.WORK_FLAG
              INTO T_WORK_FLAG
              FROM (SELECT P_NO, P_VERSION
                      FROM MES1.C_FIXTURE_PRODUCT
                     WHERE FIXTURE_SN = T_FIXTURE_SN) A,
                   (SELECT P_NO, P_VERSION, WORK_FLAG
                      FROM MES4.R_WO_BASE
                     WHERE WO = T_WO) B
             WHERE     A.P_NO = B.P_NO
                   AND A.P_VERSION = B.P_VERSION
                   AND ROWNUM = 1;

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
        END IF;                      --End add Control Fixture on PFT,Delpanel


        /*SELECT B.WORK_FLAG
          INTO T_WORK_FLAG
          FROM (SELECT P_NO, P_VERSION
                  FROM MES1.C_FIXTURE_PRODUCT
                 WHERE FIXTURE_SN = T_FIXTURE_SN) A,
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
        END IF;*/

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES1.C_EMP
         WHERE EMP_NO = T_LOAN_EMP;

        IF T_COUNT = 0
        THEN
            RES := 'LOAN_EMP_NO DOES NOT EXIST.';
            RAISE T_EXIT;
        END IF;

        INSERT INTO MES4.R_FIXTURE_WHS (FIXTURE_SN,
                                        TOTAL_USE_TIMES,
                                        LINE_NAME,
                                        STATION_NAME,
                                        WO,
                                        LOAN_EMP,
                                        LOAN_TIME,
                                        DELIEVE_EMP)
             VALUES (T_FIXTURE_SN,
                     T_TOTAL_USE_TIMES,
                     T_LINE_NAME,
                     T_STATION_NAME,
                     T_WO,
                     T_LOAN_EMP,
                     SYSDATE,
                     T_DELIVER_EMP);

        /*INSERT INTO MES4.R_FIXTURE_WHS (FIXTURE_SN,
                           TOTAL_USE_TIMES,
                           LINE_NAME,
                            WO,
                           LOAN_EMP,
                           LOAN_TIME,
                           DELIEVE_EMP)
VALUES (T_FIXTURE_SN,
        T_TOTAL_USE_TIMES,
        T_LINE_NAME,
        T_WO,
        T_LOAN_EMP,
        SYSDATE,
        T_DELIVER_EMP);*/


        UPDATE MES1.C_FIXTURE_BASE
           SET WORK_FLAG = '2'
         WHERE FIXTURE_SN = T_FIXTURE_SN;
    ELSIF IN_EVENT = 'RETURN_FIXTURE'
    THEN
        T_FIXTURE_SN := JSON_EXT.GET_STRING (T_IN_DATA, 'FIXTURE_SN');
        T_EMP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'RETURN_EMP');
        T_RECEIVE_EMP := JSON_EXT.GET_STRING (T_IN_DATA, 'RECEIVE_EMP');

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
          FROM MES1.C_EMP
         WHERE EMP_NO = T_EMP_NO;

        IF T_COUNT = 0
        THEN
            RES := 'RETURN_EMP DOES NOT EXIST.';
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

        UPDATE MES4.R_FIXTURE_WHS
           SET RETURN_EMP = T_EMP_NO,
               RETURN_TIME = SYSDATE,
               RECEIVE_EMP = T_RECEIVE_EMP
         WHERE FIXTURE_SN = T_FIXTURE_SN AND RETURN_TIME IS NULL;

        UPDATE MES1.C_FIXTURE_BASE
           SET WORK_FLAG = '1'
         WHERE FIXTURE_SN = T_FIXTURE_SN;
    ELSIF IN_EVENT = 'GET_CMB_DUTY_LOCATION'
    THEN
        OPEN RES_TABLE FOR   SELECT STATION_NAME
                               FROM MES1.C_LINE_STATION
                              WHERE STATION_FLAG = '3'
                           ORDER BY STATION_NAME;
    ELSIF IN_EVENT = 'GET_CMB_DEFECT_TYPE'
    THEN
        OPEN RES_TABLE FOR   SELECT DEFECT_TYPE_CODE, DEFECT_TYPE_DESC
                               FROM MES1.C_FIXTURE_DEFECT_TYPE
                           ORDER BY DEFECT_TYPE_CODE;
    ELSIF IN_EVENT = 'GET_CMB_DEFECT_CODE'
    THEN
        T_DEFECT_TYPE_CODE :=
            JSON_EXT.GET_STRING (T_IN_DATA, 'DEFECT_TYPE_CODE');

        OPEN RES_TABLE FOR   SELECT DEFECT_CODE, DEFECT_DESC
                               FROM MES1.C_FIXTURE_DEFECT
                           --WHERE DEFECT_TYPE_CODE = T_DEFECT_TYPE_CODE
                           ORDER BY DEFECT_CODE;
    ELSIF IN_EVENT = 'DEFECT_FIXTURE'
    THEN
        T_FIXTURE_SN := JSON_EXT.GET_STRING (T_IN_DATA, 'FIXTURE_SN');
        T_DUTY_AREA := JSON_EXT.GET_STRING (T_IN_DATA, 'DUTY_AREA');
        T_DUTY_LOCATION := JSON_EXT.GET_STRING (T_IN_DATA, 'DUTY_LOCATION');
        T_SEND_EMP := JSON_EXT.GET_STRING (T_IN_DATA, 'DUTY_EMP');
        T_DEFECT_CODE := JSON_EXT.GET_STRING (T_IN_DATA, 'DEFECT_CODE');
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
         WHERE FIXTURE_SN = T_FIXTURE_SN;

        IF T_WORK_FLAG <> '1' AND T_WORK_FLAG <> '2'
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

        INSERT INTO MES4.R_FIXTURE_DEFECT (FIXTURE_SN,
                                           DUTY_AREA,
                                           DUTY_LOCATION,
                                           DUTY_EMP,
                                           DEFECT_FLAG,
                                           RECORD_TIME,
                                           RECORD_EMP,
                                           DEFECT_CODE)
             VALUES (T_FIXTURE_SN,
                     T_TEMP,
                     T_DUTY_LOCATION,
                     T_SEND_EMP,
                     0,
                     SYSDATE,
                     T_EMP_NO,
                     T_DEFECT_CODE);

        UPDATE MES1.C_FIXTURE_BASE
           SET WORK_FLAG = '4'
         WHERE FIXTURE_SN = T_FIXTURE_SN;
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
               'EXCEPTION MES1.MES_ME_FIXTUREWHS: '
            || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
        ROLLBACK;
END;
/
