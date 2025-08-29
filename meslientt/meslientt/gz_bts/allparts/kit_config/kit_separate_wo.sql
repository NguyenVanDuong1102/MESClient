CREATE OR REPLACE PROCEDURE MES1.KIT_SEPARATE_WO (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     CLOB,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Created by Tuan Tran 2024/10/30------------------------
    T_IN_DATA       JSON;
    T_COUNT         NUMBER;
    T_TRSN          VARCHAR2 (50);
    T_WO            VARCHAR2 (50);
    T_ACTION_DESC   MES4.R_MES_LOG.ACTION_DESC%TYPE;
    T_CUST_KP_NO    MES4.R_TR_SN.CUST_KP_NO%TYPE;
    T_EXT_QTY       MES4.R_TR_SN.EXT_QTY%TYPE;
    T_EMP_NO        VARCHAR2 (20);
    T_IP_CLIENT     VARCHAR2 (50);
    T_EXIT          EXCEPTION;
BEGIN
    RES := 'NG';
    T_IN_DATA := JSON (IN_DATA);

    OPEN RES_TABLE FOR SELECT 'NO TABLE RETURN' MESSAGE FROM DUAL;

    IF IN_EVENT = 'SEPARATE_WO'
    THEN
        T_TRSN := JSON_EXT.GET_STRING (T_IN_DATA, 'TR_SN');
        T_WO := JSON_EXT.GET_STRING (T_IN_DATA, 'WO');
        T_EMP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'EMP_NO');
        T_IP_CLIENT := JSON_EXT.GET_STRING (T_IN_DATA, 'IP_CLIENT');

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
               AND LOCATION_FLAG = 1
               AND WORK_FLAG = 0
               AND EXT_QTY > 0
               AND KITTING_FLAG IN (NULL, 'a')
               AND AREA LIKE 'F%';

        IF T_COUNT = 0
        THEN
            RES := 'TR_SN IS NOT IN A SEPARATE LIST.';
            RAISE T_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_WO_REQUEST
         WHERE WO = T_WO;

        IF T_COUNT = 0
        THEN
            RES := 'WO DOES NOT EXIST: ' || T_WO;
            RAISE T_EXIT;
        END IF;

        SELECT CUST_KP_NO, EXT_QTY
          INTO T_CUST_KP_NO, T_EXT_QTY
          FROM MES4.R_TR_SN
         WHERE TR_SN = T_TRSN AND ROWNUM = 1;

        INSERT INTO MES4.R_WO_REQUEST (WO,
                                       WO_QTY,
                                       P_NO,
                                       P_NAME,
                                       CUST_KP_NO,
                                       STANDARD_QTY,
                                       REPLACE_KP_NO,
                                       WO_REQUEST,
                                       DELIVER_QTY,
                                       DOWNLOAD_TIME,
                                       CHECKOUT_QTY,
                                       RETURN_QTY,
                                       ITEM_NO,
                                       WASTAGE_QTY,
                                       RETURN_TEMP)
            SELECT WO,
                   WO_QTY,
                   P_NO,
                   P_NAME,
                   T_CUST_KP_NO,
                   1,
                   REPLACE_KP_NO,
                   T_EXT_QTY,
                   0,
                   SYSDATE,
                   0,
                   0,
                   '999',
                   0,
                   0
              FROM MES4.R_WO_REQUEST
             WHERE WO = T_WO AND ROWNUM = 1;

        T_ACTION_DESC := T_WO;

        IF INSTR (T_CUST_KP_NO, 'A') > 0 OR INSTR (T_CUST_KP_NO, 'C') > 0
        THEN
            UPDATE MES4.R_WO_REQUEST
               SET CUST_KP_NO = '*P437048'
             WHERE     WO = T_WO
                   AND CUST_KP_NO = 'P437048'
                   AND STANDARD_QTY = 4
                   AND ROWNUM = 1;

            T_ACTION_DESC :=
                T_WO || '; ' || 'P437048' || ' ==> ' || '*P437048';
        ELSIF INSTR (T_CUST_KP_NO, 'B') > 0 OR INSTR (T_CUST_KP_NO, 'D') > 0
        THEN
            UPDATE MES4.R_WO_REQUEST
               SET CUST_KP_NO = '*P585524'
             WHERE     WO = T_WO
                   AND CUST_KP_NO = 'P585524'
                   AND STANDARD_QTY = 4
                   AND ROWNUM = 1;

            T_ACTION_DESC :=
                T_WO || '; ' || 'P585524' || ' ==> ' || '*P585524';
        END IF;

        INSERT INTO MES4.R_MES_LOG (EMP_NO,
                                    PRG_NAME,
                                    IP_CLIENT,
                                    ACTION_TYPE,
                                    ACTION_DESC,
                                    TIME)
             VALUES (T_EMP_NO,
                     'CLOUD_MES_WEB(KIT_SEPARATE_WO)',
                     T_IP_CLIENT,
                     IN_EVENT,
                     T_ACTION_DESC,
                     SYSDATE);

        OPEN RES_TABLE FOR SELECT *
                             FROM MES4.R_WO_REQUEST
                            WHERE WO = T_WO;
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
               'EXCEPTION MES1.KIT_SEPARATE_WO:'
            || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
        ROLLBACK;
END;
/
