CREATE OR REPLACE PROCEDURE MES1.IQC_CONFIRM_MSL (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     VARCHAR2,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    --===================== CREATE BY OGGY 2025/03/10 ====================
    H_IN_DATA   JSON;
    H_IP        MES4.R_MES_LOG.IP_CLIENT%TYPE;
    H_TR_SN     MES4.R_TR_SN.TR_SN%TYPE;
    H_CONFIRM   MES4.R_TR_SN.DATA3%TYPE;
    H_EMP       VARCHAR2 (10);
    H_LANG      VARCHAR2 (5);
    H_COUNT     NUMBER;
    H_EXIT      EXCEPTION;
BEGIN
    RES := 'NG';

    OPEN RES_TABLE FOR SELECT 'NO TABLE RETURN' MESSAGE FROM DUAL;

    CASE IN_EVENT
        WHEN 'LOAD_DATA'
        THEN
            OPEN res_table FOR SELECT TR_SN,
                                      DOC_NO,
                                      CUST_KP_NO       AS CUST_PN,
                                      MFR_KP_NO        AS MFR_PN,
                                      MFR_CODE,
                                      DATE_CODE        AS DC,
                                      LOT_CODE         AS LC,
                                      QTY,
                                      EXT_QTY,
                                      WORK_FLAG,
                                      START_TIME,
                                      END_TIME,
                                      EMP_NO,
                                      MSL_EXT          AS EXT_DATE,
                                      MSL_EXT_FLAG     AS CONFIRM,
                                      KP_TYPE,
                                      KITTING_WO,
                                      OVER_TIME
                                 FROM MES4.R_TR_SN
                                WHERE MSL_EXT_FLAG = 'N';

            RES := 'OK' || IN_EVENT;
        WHEN 'CONFIRM_EXT_DATE'
        THEN
            H_IN_DATA := JSON (IN_DATA);
            H_TR_SN := JSON_EXT.GET_STRING (H_IN_DATA, 'TR_SN');
            H_IP := JSON_EXT.GET_STRING (H_IN_DATA, 'IP');
            H_EMP := JSON_EXT.GET_STRING (H_IN_DATA, 'EMP_NO');
            H_LANG := JSON_EXT.GET_STRING (H_IN_DATA, 'LANGUAGE');

            SELECT COUNT (*)
              INTO H_COUNT
              FROM MES4.R_TR_SN
             WHERE TR_SN = H_TR_SN;

            IF H_COUNT > 1
            THEN
                RES := 'THIS SN IS DUPLICATE, PLS CHECK AGAIN!';
                RAISE H_EXIT;
            ELSIF H_COUNT <= 0
            THEN
                RES := 'SN DOES NOT EXIST IN THE SYSTEM!';
                RAISE H_EXIT;
            ELSE
                SELECT MSL_EXT
                  INTO H_CONFIRM
                  FROM MES4.R_TR_SN
                 WHERE TR_SN = H_TR_SN;

                UPDATE MES4.R_TR_SN
                   SET MSL_EXT_FLAG = 'Y'
                 WHERE TR_SN = H_TR_SN;
            END IF;

            INSERT INTO MES4.R_MES_LOG (EMP_NO,
                                        PRG_NAME,
                                        IP_CLIENT,
                                        ACTION_TYPE,
                                        ACTION_DESC,
                                        TIME)
                     VALUES (
                                H_EMP,
                                'CLOUD_MES_WEB',
                                H_IP,
                                'IQC-CONFIRM_MSL',
                                   'CONFIRM SN: '
                                || H_TR_SN
                                || ' FROM '
                                || H_CONFIRM
                                || ' => Y.',
                                SYSDATE);

            RES := 'OK' || IN_EVENT;
        ELSE
            RES := 'NO EVENT, PLEASE CALL IT CHECK!';
            RAISE H_EXIT;
    END CASE;
EXCEPTION
    WHEN H_EXIT
    THEN
        ROLLBACK;
    WHEN NO_DATA_FOUND
    THEN
        RES := 'NO_DATA_FOUND: ' || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
        ROLLBACK;
    WHEN OTHERS
    THEN
        RES :=
               'EXCEPTION MES1.IQC_CONFIRM_MSL:'
            || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
        ROLLBACK;
END;