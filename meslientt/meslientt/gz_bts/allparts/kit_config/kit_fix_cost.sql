CREATE OR REPLACE PROCEDURE MES1.KIT_FIX_COST (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     CLOB,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Created by Tuan Tran 2024/07/24------------------------
    T_IN_DATA         JSON;
    T_COUNT           NUMBER;
    T_TR_SN           MES4.R_TR_SN.TR_SN%TYPE;
    T_LOCATION_FLAG   MES4.R_TR_SN.LOCATION_FLAG%TYPE;
    T_ACTION_DESC     MES4.R_MES_LOG.ACTION_DESC%TYPE;
    T_EMP_NO          VARCHAR2 (10 BYTE);
    T_IP_CLIENT       VARCHAR2 (50 BYTE);
    T_EXIT            EXCEPTION;
BEGIN
    RES := 'NG';
    T_IN_DATA := JSON (IN_DATA);

    OPEN RES_TABLE FOR SELECT 'NO TABLE RETURN' MESSAGE FROM DUAL;

    IF IN_EVENT = 'SUBMIT'
    THEN
        T_TR_SN := JSON_EXT.GET_STRING (T_IN_DATA, 'TR_SN');
        T_EMP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'LOGIN_EMP');
        T_IP_CLIENT := JSON_EXT.GET_STRING (T_IN_DATA, 'IP_CLIENT');

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_TR_SN
         WHERE TR_SN = T_TR_SN;

        IF T_COUNT = 0
        THEN
            RES := 'TR_SN DOES NOT EXIST.';
            RAISE T_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_TR_SN
         WHERE TR_SN = T_TR_SN AND WORK_FLAG = 0 AND EXT_QTY <> 0;

        IF T_COUNT = 0
        THEN
            RES :=
                'TR_SN IS USED UP OR LOCKED (EXT_QTY = 0 OR WORK_FLAG <> 0).';
            RAISE T_EXIT;
        END IF;

        SELECT LOCATION_FLAG
          INTO T_LOCATION_FLAG
          FROM MES4.R_TR_SN
         WHERE TR_SN = T_TR_SN AND WORK_FLAG = 0 AND EXT_QTY <> 0;

        IF T_LOCATION_FLAG = '0'
        THEN
            SELECT COUNT (*)
              INTO T_COUNT
              FROM MES4.R_WHS_LOCATION
             WHERE TR_SN = T_TR_SN;

            IF T_COUNT = 0
            THEN
                INSERT INTO MES4.R_WHS_LOCATION (LOCATION,
                                                 TR_SN,
                                                 QTY,
                                                 CUST_KP_NO,
                                                 DATA2,
                                                 OVER_TIME,
                                                 PRINT_TYPE,
                                                 PRINT_DATA,
                                                 START_TIME,
                                                 AREA)
                    SELECT '0-0-0',
                           TR_SN,
                           EXT_QTY,
                           CUST_KP_NO,
                           '',
                           '',
                           '0',
                           'N/A',
                           SYSDATE,
                           'A'
                      FROM MES4.R_TR_SN
                     WHERE TR_SN = T_TR_SN AND LOCATION_FLAG = 0;
            ELSE
                RES := 'TR_SN HAS INFORMATION, NO NEED TO FIX.';
                RAISE T_EXIT;
            END IF;
        ELSIF T_LOCATION_FLAG = '1'
        THEN
            SELECT COUNT (*)
              INTO T_COUNT
              FROM MES4.R_WHS_LOCATION
             WHERE TR_SN = T_TR_SN;

            IF T_COUNT <> 0
            THEN
                SELECT    'DELETE ==> '
                       || LOCATION
                       || '; '
                       || TR_SN
                       || '; '
                       || QTY
                       || '; '
                       || CUST_KP_NO
                       || '; '
                       || DATA2
                       || '; '
                       || OVER_TIME
                       || '; '
                       || PRINT_TYPE
                       || '; '
                       || PRINT_DATA
                       || '; '
                       || START_TIME
                       || '; '
                       || AREA
                  INTO T_ACTION_DESC
                  FROM MES4.R_WHS_LOCATION
                 WHERE TR_SN = T_TR_SN;

                DELETE MES4.R_WHS_LOCATION
                 WHERE TR_SN = T_TR_SN;

                INSERT INTO MES4.R_MES_LOG (EMP_NO,
                                            PRG_NAME,
                                            IP_CLIENT,
                                            ACTION_TYPE,
                                            ACTION_DESC,
                                            TIME)
                     VALUES (T_EMP_NO,
                             'CLOUD_MES_WEB',
                             T_IP_CLIENT,
                             IN_EVENT,
                             T_ACTION_DESC,
                             SYSDATE);
            END IF;
        ELSE
            RES := 'TR_SN IS NOT IN WHS OR KITTING. PLEASE CHECK!';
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
               'EXCEPTION MES1.KIT_FIX_COST:'
            || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
        ROLLBACK;
END;
/
