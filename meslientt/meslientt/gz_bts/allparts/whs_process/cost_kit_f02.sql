CREATE OR REPLACE PROCEDURE MES1.COST_KITTING_F02 (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     VARCHAR2,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    V_IN_DATA   JSON;
    V_COUNT     NUMBER;
    V_TR_SN     MES4.R_TR_SN.TR_SN%TYPE;
    V_QTY       MES4.R_TR_SN.QTY%TYPE;
    V_SAP_DOC   MES4.R_WHS_MOVE.SAP_DOC%TYPE;
    V_REASON    MES4.R_WHS_MOVE.MOVE_REASON%TYPE;
    V_EMP       MES4.R_MES_LOG.EMP_NO%TYPE;
    V_IP        MES4.R_MES_LOG.IP_CLIENT%TYPE;
    V_LANG      VARCHAR2 (10);

    V_EXIT      EXCEPTION;
------------ Create by NCT (2025/02/19) ------------
BEGIN
    RES := 'NG';

    OPEN RES_TABLE FOR SELECT 'NO TABLE RETURN' MESSAGE FROM DUAL;

    V_IN_DATA := JSON (IN_DATA);
    V_SAP_DOC := JSON_EXT.GET_STRING (V_IN_DATA, 'SAP_DOC');
    V_REASON := JSON_EXT.GET_STRING (V_IN_DATA, 'REASON');
    V_TR_SN := JSON_EXT.GET_STRING (V_IN_DATA, 'TR_SN');
    V_IP := JSON_EXT.GET_STRING (V_IN_DATA, 'IP');
    V_EMP := JSON_EXT.GET_STRING (V_IN_DATA, 'EMP');
    V_LANG := JSON_EXT.GET_STRING (V_IN_DATA, 'LANG');


    IF V_SAP_DOC IS NULL OR V_SAP_DOC = ''
    THEN
        RES := 'SAV_DOC IS NULL';
        RAISE V_EXIT;
    END IF;

    IF V_TR_SN IS NULL OR V_TR_SN = ''
    THEN
        RES := 'TR_SN IS NULL';
        RAISE V_EXIT;
    END IF;

    SELECT COUNT (*)
      INTO V_COUNT
      FROM MES4.R_WHS_LOCATION
     WHERE TR_SN = V_TR_SN;

    IF V_COUNT > 0
    THEN
        SELECT NVL (QTY, 0)
          INTO V_QTY
          FROM MES4.R_TR_SN
         WHERE TR_SN = V_TR_SN;

        MES1.CHECK_TRSN_WHS (V_TR_SN,
                             'COST-KITTING-F02',
                             V_QTY,
                             V_EMP,
                             '',
                             RES);

        IF RES = '' OR RES IS NULL
        THEN
            RES := MES1.GET_MESSAGE_BY_EC (V_LANG, 'BTSAPS00485');
            RAISE V_EXIT;
        ELSIF RES = 'OK'
        THEN
            OPEN RES_TABLE FOR
                SELECT A.TR_SN          AS TR_SN,
                       A.CUST_KP_NO     AS CUST_PN,
                       A.MFR_KP_NO      AS MFR_PN,
                       A.MFR_CODE       AS MFR_CODE,
                       A.DATE_CODE      AS DC,
                       A.LOT_CODE       AS LC,
                       A.EXT_QTY        QTY,
                       B.MFR_NAME,
                       TO_CHAR(SYSDATE, 'YYYY/MM/DD HH24:MI:SS') SCAN_TIME
                  FROM MES4.R_TR_SN A, MES1.C_MFR_CONFIG B
                 WHERE A.TR_SN = V_TR_SN AND A.MFR_CODE = B.MFR_CODE;

            INSERT INTO MES4.R_WHS_MOVE (TR_SN,
                                         CUST_KP_NO,
                                         MFR_KP_NO,
                                         MFR_CODE,
                                         DATE_CODE,
                                         LOT_CODE,
                                         WORK_FLAG,
                                         QTY,
                                         MOVE_TYPE,
                                         MOVE_DESC,
                                         MOVE_REASON,
                                         SAP_DOC,
                                         WORK_TIME,
                                         EMP_NO)
                SELECT V_TR_SN,
                       A.CUST_KP_NO,
                       A.MFR_KP_NO,
                       A.MFR_CODE,
                       A.DATE_CODE,
                       A.LOT_CODE,
                       '0'                    AS WORK_FLAG,
                       A.EXT_QTY              AS QTY,
                       '0'                    AS MOVE_TYPE,
                       'COST-KITTING-F02'     AS MOVE_DESC,
                       V_REASON               AS MOVE_REASON,
                       V_SAP_DOC              AS SAP_DOC,
                       SYSDATE                AS WORK_TIME,
                       V_EMP                  AS EMP_NO
                  FROM MES4.R_TR_SN  A
                       JOIN MES1.C_MFR_CONFIG B ON A.MFR_CODE = B.MFR_CODE
                 WHERE A.TR_SN = V_TR_SN;


            INSERT INTO MES4.R_MES_LOG (EMP_NO,
                                        PRG_NAME,
                                        IP_CLIENT,
                                        ACTION_TYPE,
                                        ACTION_DESC,
                                        TIME)
                     VALUES (
                                V_EMP,
                                'CLOUD_MES_WEB',
                                V_IP,
                                'COST_KITTING_F02',
                                   ', SAPDOC: '
                                || V_SAP_DOC
                                || ', REASON: '
                                || V_REASON
                                || ', TR/SN: '
                                || V_TR_SN,
                                SYSDATE);
        ELSE
            RAISE V_EXIT;
        END IF;
    ELSE
        RES := MES1.GET_MESSAGE_BY_EC (V_LANG, 'BTSAPS00486');
        RAISE V_EXIT;
    END IF;
EXCEPTION
    WHEN V_EXIT
    THEN
        ROLLBACK;
    WHEN OTHERS
    THEN
        RES :=
               'EXCEPTION MES1.COST_KITTING_F02: '
            || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;

        ROLLBACK;
END;
/