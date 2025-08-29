CREATE OR REPLACE PROCEDURE MES1.IQC_OEM_BTS (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     CLOB,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Created by Tuan Tran 2023/11/15-------------------------
    T_IN_DATA       JSON;
    T_COUNT         NUMBER;
    T_GRN           VARCHAR2 (20);
    T_TRSN          VARCHAR2 (20);
    T_GRN_EVENT     MES4.R_GRN.GRN_EVENT%TYPE;
    T_QTY           MES4.R_TR_SN.QTY%TYPE;
    T_ACCEPT_QTY    MES4.R_WHS.ACCEPT_QTY%TYPE;
    T_RECEIVE_QTY   MES4.R_WHS.RECEIVE_QTY%TYPE;
    T_EXT_QTY       MES4.R_TR_SN.EXT_QTY%TYPE;
    T_MFR_CODE      MES4.R_TR_SN.MFR_CODE%TYPE;
    T_CUST_KP_NO    MES4.R_TR_SN.CUST_KP_NO%TYPE;
    T_MFR_KP_NO     MES4.R_TR_SN.MFR_KP_NO%TYPE;
    T_DOC_NO        MES4.R_TR_SN.DOC_NO%TYPE;
    T_EXIT          EXCEPTION;
BEGIN
    RES := 'NG';
    T_IN_DATA := JSON (IN_DATA);

    OPEN RES_TABLE FOR SELECT 'NO TABLE RETURN' MESSAGE FROM DUAL;

    IF IN_EVENT = 'CHECK_GRN'
    THEN
        T_GRN := JSON_EXT.GET_STRING (T_IN_DATA, 'GRN');

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_GRN A, MES4.R_WHS B
         WHERE     A.DOC_NO = B.DOC_NO
               AND A.CUST_KP_NO = B.CUST_KP_NO
               AND A.DOC_NO = T_GRN;

        IF T_COUNT = 0
        THEN
            RES := 'GRN DOES NOT EXIST.';
            RAISE T_EXIT;
        END IF;

        SELECT A.GRN_EVENT, B.ACCEPT_QTY, B.RECEIVE_QTY
          INTO T_GRN_EVENT, T_ACCEPT_QTY, T_RECEIVE_QTY
          FROM MES4.R_GRN A, MES4.R_WHS B
         WHERE     A.DOC_NO = B.DOC_NO
               AND A.CUST_KP_NO = B.CUST_KP_NO
               AND A.DOC_NO = T_GRN;

        IF T_GRN_EVENT <> 'IQC_LABEL'
        THEN
            RES := 'GRN_EVENT IS NOT IQC_LABEL.';
            RAISE T_EXIT;
        END IF;

        IF T_ACCEPT_QTY = T_RECEIVE_QTY
        THEN
            RES :=
                   'GRN IS FULL (ACCEPT_QTY = '
                || T_ACCEPT_QTY
                || ' / RECEIVE_QTY = '
                || T_RECEIVE_QTY
                || ')';
            RAISE T_EXIT;
        END IF;

        OPEN RES_TABLE FOR
            SELECT A.DOC_NO,
                   A.CUST_KP_NO,
                   A.GRN_EVENT,
                   B.RECEIVE_QTY,
                   B.ACCEPT_QTY
              FROM MES4.R_GRN A, MES4.R_WHS B
             WHERE     A.DOC_NO = B.DOC_NO
                   AND A.CUST_KP_NO = B.CUST_KP_NO
                   AND A.DOC_NO = T_GRN;
    ELSIF IN_EVENT = 'CHECK_TRSN'
    THEN
        T_GRN := JSON_EXT.GET_STRING (T_IN_DATA, 'GRN');
        T_TRSN := JSON_EXT.GET_STRING (T_IN_DATA, 'TRSN');

        SELECT COUNT (1)
          INTO T_COUNT
          FROM MES4.R_TR_SN@SHBTSAPS
         WHERE TR_SN = T_TRSN;

        IF T_COUNT = 0
        THEN
            RES := 'THIS TR_SN DOES NOT EXIST IN SHANGHAI DATABASE.';
            RAISE T_EXIT;
        END IF;

        SELECT COUNT (1)
          INTO T_COUNT
          FROM MES4.R_TR_SN@SHBTSAPS
         WHERE     TR_SN = T_TRSN
               AND TRUNC (SYSDATE) > TO_DATE (OVER_TIME, 'YYYYMMDD');

        IF T_COUNT > 0
        THEN
            RES := 'THIS TR_SN HAS EXPIRED DATECODE.';
            RAISE T_EXIT;
        END IF;

        SELECT COUNT (1)
          INTO T_COUNT
          FROM MES4.R_TR_SN
         WHERE TR_SN = T_TRSN;

        IF T_COUNT > 0
        THEN
            RES := 'THIS TR_SN HAS ALREADY BEEN SCANNED.';
            RAISE T_EXIT;
        END IF;

        SELECT COUNT (1)
          INTO T_COUNT
          FROM MES1.C_MFR_CONFIG
         WHERE MFR_NAME IN (SELECT MFR_NAME
                              FROM MES1.C_MFR_CONFIG@SHBTSAPS
                             WHERE MFR_CODE = (SELECT MFR_CODE
                                                 FROM MES4.R_TR_SN@SHBTSAPS
                                                WHERE TR_SN = T_TRSN));

        IF T_COUNT = 0
        THEN
            RES := 'VN HAS NO CORRESPONDING MANUFACTURER NAME TO SH.';
            RAISE T_EXIT;
        END IF;

        SELECT MFR_CODE
          INTO T_MFR_CODE
          FROM (  SELECT *
                    FROM MES1.C_MFR_CONFIG
                   WHERE MFR_NAME IN
                             (SELECT MFR_NAME
                                FROM MES1.C_MFR_CONFIG@SHBTSAPS
                               WHERE MFR_CODE = (SELECT MFR_CODE
                                                   FROM MES4.R_TR_SN@SHBTSAPS
                                                  WHERE TR_SN = T_TRSN))
                ORDER BY EDIT_TIME DESC)
         WHERE ROWNUM = '1';

        IF T_MFR_CODE IS NULL
        THEN
            RES := 'MFR_NAME AND MFR_CODE RELATION DO NOT EXIST.';
            RAISE T_EXIT;
        END IF;

        SELECT COUNT (1)
          INTO T_COUNT
          FROM MES4.R_GRN
         WHERE     DOC_NO = T_GRN
               AND CUST_KP_NO IN (SELECT CUST_KP_NO
                                    FROM MES4.R_TR_SN@SHBTSAPS
                                   WHERE TR_SN = T_TRSN);

        IF T_COUNT = 0
        THEN
            RES := 'CUST_KP_NO OF GRN AND TR_SN ARE NOT THE SAME.';
            RAISE T_EXIT;
        END IF;

        SELECT EXT_QTY
          INTO T_EXT_QTY
          FROM MES4.R_TR_SN@SHBTSAPS
         WHERE TR_SN = T_TRSN AND ROWNUM = 1;

        SELECT RECEIVE_QTY, ACCEPT_QTY
          INTO T_RECEIVE_QTY, T_ACCEPT_QTY
          FROM MES4.R_WHS
         WHERE DOC_NO = T_GRN AND ROWNUM = 1;

        IF (T_ACCEPT_QTY + T_EXT_QTY) > T_RECEIVE_QTY
        THEN
            RES :=
                   'GRN: '
                || T_GRN
                || ' IS FULL, '
                || T_ACCEPT_QTY
                || '+'
                || T_EXT_QTY
                || '>'
                || T_RECEIVE_QTY;
            RAISE T_EXIT;
        END IF;

        INSERT INTO MES4.R_TR_SN (TR_SN,
                                  DOC_NO,
                                  DOC_FLAG,
                                  CUST_KP_NO,
                                  MFR_KP_NO,
                                  MFR_CODE,
                                  DATE_CODE,
                                  LOT_CODE,
                                  QTY,
                                  EXT_QTY,
                                  LOCATION_FLAG,
                                  WORK_FLAG,
                                  START_TIME,
                                  END_TIME,
                                  EMP_NO,
                                  DATA1,
                                  DATA2,
                                  DATA3,
                                  KP_TYPE,
                                  TR_SN_DESC,
                                  LTB_FLAG,
                                  KP_ROHS_STATUS,
                                  KITTING_FLAG,
                                  KITTING_WO,
                                  SAP_STOCK,
                                  FLOOR,
                                  ACTUAL_KP_NO,
                                  STANDARD_DC,
                                  OVER_TIME,
                                  AREA)
            SELECT TR_SN,
                   DOC_NO,
                   DOC_FLAG,
                   CUST_KP_NO,
                   MFR_KP_NO,
                   T_MFR_CODE     AS MFR_CODE,
                   DATE_CODE,
                   LOT_CODE,
                   QTY,
                   EXT_QTY,
                   '0',
                   WORK_FLAG,
                   START_TIME,
                   END_TIME,
                   EMP_NO,
                   DATA1,
                   DATA2,
                   DATA3,
                   '3',
                   TR_SN_DESC,
                   LTB_FLAG,
                   KP_ROHS_STATUS,
                   '',
                   KITTING_WO,
                   SAP_STOCK,
                   FLOOR,
                   ACTUAL_KP_NO,
                   STANDARD_DC,
                   OVER_TIME,
                   'F-WHS'
              FROM MES4.R_TR_SN@SHBTSAPS
             WHERE TR_SN = T_TRSN;

        SELECT QTY, EXT_QTY, CUST_KP_NO
          INTO T_QTY, T_EXT_QTY, T_CUST_KP_NO
          FROM MES4.R_TR_SN
         WHERE TR_SN = T_TRSN;

        INSERT INTO MES4.R_WHS_LOCATION (LOCATION,
                                         TR_SN,
                                         QTY,
                                         CUST_KP_NO,
                                         PRINT_TYPE,
                                         PRINT_DATA,
                                         START_TIME,
                                         AREA)
             VALUES ('0-0-0',
                     T_TRSN,
                     T_QTY,
                     T_CUST_KP_NO,
                     '0',
                     'N/A',
                     SYSDATE,
                     'F-WHS');

        INSERT INTO MES4.R_TR_SN_DETAIL (TR_SN,
                                         CUST_KP_NO,
                                         MFR_KP_NO,
                                         MFR_CODE,
                                         DATE_CODE,
                                         LOT_CODE,
                                         QTY,
                                         EXT_QTY,
                                         LOCATION_FLAG,
                                         WORK_FLAG,
                                         WORK_TIME,
                                         EMP_NO,
                                         REMARK,
                                         DOC_NO)
            SELECT TR_SN,
                   CUST_KP_NO,
                   MFR_KP_NO,
                   T_MFR_CODE     AS MFR_CODE,
                   DATE_CODE,
                   LOT_CODE,
                   QTY,
                   EXT_QTY,
                   '1',
                   '0',
                   SYSDATE,
                   'V0953390',
                   'SHBTS',
                   T_GRN
              FROM MES4.R_TR_SN
             WHERE TR_SN = T_TRSN;

        SELECT DOC_NO, CUST_KP_NO, MFR_KP_NO
          INTO T_DOC_NO, T_CUST_KP_NO, T_MFR_KP_NO
          FROM MES4.R_TR_SN
         WHERE TR_SN = T_TRSN;

        SELECT COUNT (1)
          INTO T_COUNT
          FROM MES4.R_WHS
         WHERE DOC_NO = T_DOC_NO;

        IF T_COUNT = 0
        THEN
            INSERT INTO MES4.R_WHS (PLANT,
                                    DOC_NO,
                                    DOC_TYPE,
                                    PO_NO,
                                    CUST_CODE,
                                    CUST_KP_NO,
                                    MFR_KP_NO,
                                    MFR_CODE,
                                    VENDOR_CODE,
                                    BUYER_CODE,
                                    BUYER_NAME,
                                    RECEIVE_QTY,
                                    ACCEPT_QTY,
                                    REJECT_QTY,
                                    REJECT_REASON,
                                    RECEIVE_TIME,
                                    ACCEPT_FLAG,
                                    ACCEPT_DATA,
                                    KP_STATUS,
                                    DOWNLOAD_TIME,
                                    GT_FLAG,
                                    NEW_PART)
                SELECT 'VNEB',
                       DOC_NO,
                       DOC_TYPE,
                       PO_NO,
                       CUST_CODE,
                       CUST_KP_NO,
                       MFR_KP_NO,
                       T_MFR_CODE     AS MFR_CODE,
                       VENDOR_CODE,
                       BUYER_CODE,
                       BUYER_NAME,
                       RECEIVE_QTY,
                       ACCEPT_QTY,
                       '0',
                       REJECT_REASON,
                       RECEIVE_TIME,
                       ACCEPT_FLAG,
                       ACCEPT_DATA,
                       KP_STATUS,
                       DOWNLOAD_TIME,
                       GT_FLAG,
                       NEW_PART
                  FROM MES4.R_WHS@SHBTSAPS
                 WHERE DOC_NO = T_DOC_NO;
        END IF;

        SELECT COUNT (1)
          INTO T_COUNT
          FROM MES1.C_MFR_KP_RELATION
         WHERE     CUST_KP_NO = T_CUST_KP_NO
               AND MFR_KP_NO = T_MFR_KP_NO
               AND MFR_CODE = T_MFR_CODE;

        IF T_COUNT = 0
        THEN
            INSERT INTO MES1.C_MFR_KP_RELATION (CUST_KP_NO,
                                                MFR_KP_NO,
                                                MFR_CODE,
                                                EDIT_TIME,
                                                EDIT_EMP)
                 VALUES (T_CUST_KP_NO,
                         T_MFR_KP_NO,
                         T_MFR_CODE,
                         SYSDATE,
                         'SHBTS');
        END IF;

        IF (T_ACCEPT_QTY + T_EXT_QTY) < T_RECEIVE_QTY
        THEN
            UPDATE MES4.R_WHS
               SET ACCEPT_QTY = ACCEPT_QTY + T_EXT_QTY
             WHERE DOC_NO = T_GRN;
        END IF;

        IF (T_ACCEPT_QTY + T_EXT_QTY) = T_RECEIVE_QTY
        THEN
            UPDATE MES4.R_WHS
               SET ACCEPT_QTY = ACCEPT_QTY + T_EXT_QTY
             WHERE DOC_NO = T_GRN;

            UPDATE MES4.R_GRN
               SET GRN_EVENT = 'WHS_STOCKIN'
             WHERE DOC_NO = T_GRN;

            UPDATE MES4.R_WHS
               SET WORK_TIME = SYSDATE
             WHERE DOC_NO = T_GRN;
        END IF;
    ELSIF IN_EVENT = 'GET_GRN_DATA'
    THEN
        T_GRN := JSON_EXT.GET_STRING (T_IN_DATA, 'GRN');

        OPEN RES_TABLE FOR
            SELECT A.DOC_NO,
                   A.CUST_KP_NO,
                   A.GRN_EVENT,
                   B.RECEIVE_QTY,
                   B.ACCEPT_QTY
              FROM MES4.R_GRN A, MES4.R_WHS B
             WHERE     A.DOC_NO = B.DOC_NO
                   AND A.CUST_KP_NO = B.CUST_KP_NO
                   AND A.DOC_NO = T_GRN;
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
               'EXCEPTION MES1.IQC_OEM_BTS:'
            || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
        ROLLBACK;
END;
/
