CREATE OR REPLACE PROCEDURE MES1.SMT_ADD_RECORD (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     CLOB,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Created by Tuan Tran 2024/06/05-------------------------
    T_IN_DATA        JSON;
    T_COUNT          NUMBER;
    T_TRSN           MES4.R_TR_SN.TR_SN%TYPE;
    T_WO             VARCHAR2 (20);
    T_STATION        VARCHAR2 (20);
    T_QTY            MES4.R_TR_SN.QTY%TYPE;
    T_EXT_QTY        MES4.R_TR_SN.EXT_QTY%TYPE;
    T_CUST_KP_NO     MES4.R_TR_SN.CUST_KP_NO%TYPE;
    T_STATION_FLAG   MES4.R_TR_SN_WIP.STATION_FLAG%TYPE;
    T_EXIT           EXCEPTION;
BEGIN
    RES := 'NG';
    T_IN_DATA := JSON (IN_DATA);

    OPEN RES_TABLE FOR SELECT 'NO TABLE RETURN' MESSAGE FROM DUAL;

    IF IN_EVENT = 'CHECK_TRSN'
    THEN
        T_TRSN := JSON_EXT.GET_STRING (T_IN_DATA, 'TR_SN');

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_TR_SN
         WHERE TR_SN = T_TRSN;

        IF T_COUNT = 0
        THEN
            RES := 'TR_SN DOES NOT EXIST.';
            RAISE T_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_TR_SN_DETAIL
         WHERE TR_SN = T_TRSN AND WO IS NOT NULL;

        IF T_COUNT = 0
        THEN
            RES := 'TR_SN HAS NOT BEEN CHECKOUT.';
            RAISE T_EXIT;
        END IF;

        OPEN RES_TABLE FOR
              SELECT A.TR_SN,
                     A.CUST_KP_NO,
                     A.DATE_CODE,
                     A.LOT_CODE,
                     B.MFR_NAME,
                     A.QTY,
                     A.EXT_QTY,
                     DECODE (LOCATION_FLAG,
                             '0', 'WHS',
                             '1', 'KITTING',
                             '2', 'LINE',
                             '3', 'MRB')    LOCATION
                FROM MES4.R_TR_SN A, MES1.C_MFR_CONFIG B
               WHERE     A.MFR_CODE = B.MFR_CODE
                     AND A.LOCATION_FLAG IN ('0',
                                             '1',
                                             '2',
                                             '3')
                     AND A.TR_SN = T_TRSN
            ORDER BY LOCATION;
    ELSIF IN_EVENT = 'GET_CMB_WO'
    THEN
        T_TRSN := JSON_EXT.GET_STRING (T_IN_DATA, 'TR_SN');

        OPEN RES_TABLE FOR
            SELECT DISTINCT (WO)
              FROM MES4.R_TR_SN_DETAIL
             WHERE TR_SN = T_TRSN AND WO IS NOT NULL AND STATION IS NOT NULL;
    ELSIF IN_EVENT = 'GET_CMB_STATION'
    THEN
        T_TRSN := JSON_EXT.GET_STRING (T_IN_DATA, 'TR_SN');

        OPEN RES_TABLE FOR
            SELECT DISTINCT (STATION)
              FROM MES4.R_TR_SN_DETAIL
             WHERE TR_SN = T_TRSN AND WO IS NOT NULL AND STATION IS NOT NULL;
    ELSIF IN_EVENT = 'RESTORE_TRSN'
    THEN
        T_TRSN := JSON_EXT.GET_STRING (T_IN_DATA, 'TR_SN');
        T_WO := JSON_EXT.GET_STRING (T_IN_DATA, 'WO');
        T_STATION := JSON_EXT.GET_STRING (T_IN_DATA, 'STATION');
        T_EXT_QTY := JSON_EXT.GET_STRING (T_IN_DATA, 'EXT_QTY');

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_TR_SN
         WHERE TR_SN = T_TRSN;

        IF T_COUNT = 0
        THEN
            RES := 'TR_SN DOES NOT EXIST.';
            RAISE T_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_TR_SN
         WHERE     TR_SN = T_TRSN
               AND WORK_FLAG = '1'
               AND LOCATION_FLAG = '2'
               AND ROWNUM = 1;

        IF T_COUNT = 0
        THEN
            RES :=
                'TR_SN HAS NOT BEEN USED UP YET (NOT IN LINE AND EXT_QTY <> 0).';
            RAISE T_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_TR_SN_DETAIL
         WHERE TR_SN = T_TRSN AND WO = T_WO AND STATION = T_STATION;

        IF T_COUNT = 0
        THEN
            RES := 'TR_SN CHECKOUT NOT RIGHT WITH STATION OR WO.';
            RAISE T_EXIT;
        END IF;

        SELECT QTY
          INTO T_QTY
          FROM MES4.R_TR_SN
         WHERE TR_SN = T_TRSN AND ROWNUM = 1;

        IF (T_QTY - T_EXT_QTY) < 0
        THEN
            RES := 'THE TR_SN QTY < 0. PLEASE CHECK.';
            RAISE T_EXIT;
        END IF;

        SELECT CUST_KP_NO
          INTO T_CUST_KP_NO
          FROM MES4.R_TR_SN
         WHERE TR_SN = T_TRSN;

        IF INSTR (UPPER (T_STATION), 'P') > 0
        THEN
            T_STATION_FLAG := '3';
        ELSE
            T_STATION_FLAG := '1';
        END IF;

        UPDATE MES4.R_TR_SN
           SET LOCATION_FLAG = '2', WORK_FLAG = '0', EXT_QTY = T_EXT_QTY
         WHERE TR_SN = T_TRSN;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_TR_SN_WIP
         WHERE TR_SN = T_TRSN;

        IF T_COUNT = 0
        THEN
            INSERT INTO MES4.R_TR_SN_WIP (TR_SN,
                                          WO,
                                          KP_NO,
                                          MFR_KP_NO,
                                          MFR_CODE,
                                          DATE_CODE,
                                          LOT_CODE,
                                          QTY,
                                          EXT_QTY,
                                          WORK_TIME,
                                          STATION,
                                          STATION_FLAG,
                                          START_TIME,
                                          WORK_FLAG,
                                          EMP_NO,
                                          PROCESS_FLAG,
                                          SLOT_NO)
                SELECT TR_SN,
                       T_WO,
                       T_CUST_KP_NO,
                       MFR_KP_NO,
                       MFR_CODE,
                       DATE_CODE,
                       LOT_CODE,
                       QTY,
                       T_EXT_QTY,
                       WORK_TIME,
                       T_STATION,
                       T_STATION_FLAG,
                       SYSDATE,
                       '0',
                       EMP_NO,
                       '',
                       ''
                  FROM MES4.R_TR_SN_DETAIL
                 WHERE     TR_SN = T_TRSN
                       AND WO = T_WO
                       AND STATION = T_STATION
                       AND ROWNUM = 1;
        ELSE
            UPDATE MES4.R_TR_SN_WIP
               SET WORK_FLAG = '0', EXT_QTY = T_EXT_QTY
             WHERE TR_SN = T_TRSN;
        END IF;

        OPEN RES_TABLE FOR
              SELECT A.TR_SN,
                     A.CUST_KP_NO,
                     A.DATE_CODE,
                     A.LOT_CODE,
                     B.MFR_NAME,
                     A.QTY,
                     A.EXT_QTY,
                     DECODE (LOCATION_FLAG,
                             '0', 'WHS',
                             '1', 'KITTING',
                             '2', 'LINE',
                             '3', 'MRB')    LOCATION
                FROM MES4.R_TR_SN A, MES1.C_MFR_CONFIG B
               WHERE     A.MFR_CODE = B.MFR_CODE
                     AND A.LOCATION_FLAG IN ('0',
                                             '1',
                                             '2',
                                             '3')
                     AND A.TR_SN = T_TRSN
            ORDER BY LOCATION;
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
               'EXCEPTION MES1.SMT_ADD_RECORD: '
            || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
        ROLLBACK;
END;
/
