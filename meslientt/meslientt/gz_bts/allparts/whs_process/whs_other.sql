/* Formatted on 1/8/2025 2:41:49 PM (QP5 v5.391) */
CREATE OR REPLACE PROCEDURE MES1.WHS_OTHER (IN_EVENT    IN     VARCHAR2,
                                            IN_DATA     IN     VARCHAR2,
                                            RES            OUT VARCHAR2,
                                            RES_TABLE      OUT SYS_REFCURSOR)
IS
    T_IN_DATA   JSON;
    T_COUNT     NUMBER;
    T_TR_SN     MES4.R_TR_SN.TR_SN%TYPE;
    T_QTY       MES4.R_TR_SN.QTY%TYPE;
    T_SAP_DOC   VARCHAR2 (50);
    T_TO        VARCHAR2 (100);
    T_REASON    VARCHAR2 (50);
    T_EMP       VARCHAR2 (20);
    T_MAC       VARCHAR2 (30);
    T_IP        VARCHAR2 (20);
    T_MESS      VARCHAR2 (100);

    T_EXIT      EXCEPTION;
------ create by OGGY 04/01/2025 ------------
BEGIN
    RES := 'NG';

    OPEN RES_TABLE FOR SELECT 'NO TABLE RETURN' MESSAGE FROM DUAL;

    IF IN_EVENT = 'CHECK_SN'
    THEN
        --        T_TO := TRIM (SUBSTR (IN_DATA, 1, 50));
        --        T_SAP_DOC := TRIM (SUBSTR (IN_DATA, 51, 50));
        --        T_REASON := TRIM (SUBSTR (IN_DATA, 101, 50));
        --        T_TR_SN := TRIM (SUBSTR (IN_DATA, 151, 30));
        --        T_MAC := TRIM (SUBSTR (IN_DATA, 181, 30));
        --        T_IP := TRIM (SUBSTR (IN_DATA, 211, 20));
        --        T_EMP := TRIM (SUBSTR (IN_DATA, 231, 20));

        T_IN_DATA := JSON (IN_DATA);
        T_TO := JSON_EXT.GET_STRING (T_IN_DATA, 'TO');
        T_SAP_DOC := JSON_EXT.GET_STRING (T_IN_DATA, 'SAP_DOC');
        T_REASON := JSON_EXT.GET_STRING (T_IN_DATA, 'REASON');
        T_TR_SN := JSON_EXT.GET_STRING (T_IN_DATA, 'TR_SN');
        T_MAC := JSON_EXT.GET_STRING (T_IN_DATA, 'MAC');
        T_IP := JSON_EXT.GET_STRING (T_IN_DATA, 'IP');
        T_EMP := JSON_EXT.GET_STRING (T_IN_DATA, 'EMP');


        IF T_TO IS NULL OR T_TO = ''
        THEN
            RES := 'TO IS NULL';
            RAISE T_EXIT;
        END IF;

        IF T_SAP_DOC IS NULL OR T_SAP_DOC = ''
        THEN
            RES := 'SAP_DOC IS NULL';
            RAISE T_EXIT;
        END IF;

        IF T_TR_SN IS NULL OR T_TR_SN = ''
        THEN
            RES := 'TR_SN IS NULL';
            RAISE T_EXIT;
        END IF;

        IF T_MAC IS NULL OR T_MAC = ''
        THEN
            T_MAC := '000000';
        END IF;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_WHS_LOCATION
         WHERE TR_SN = T_TR_SN;

        SELECT QTY
          INTO T_QTY
          FROM MES4.R_TR_SN
         WHERE TR_SN = T_TR_SN;

        IF T_COUNT > 0 OR T_TO = 'NHAN-LIEU-RTV-TU-F02'
        THEN
            CASE T_TO
                WHEN 'NHAN-LIEU-RTV-TU-F02'
                THEN
                    MES1.CHECK_PRIVILEGE_FUNCTION (T_EMP,
                                                   'TR-WHS',
                                                   'RTV-F02',
                                                   T_MAC,
                                                   T_IP,
                                                   T_MESS,
                                                   RES);

                    IF T_MESS = 'OK'
                    THEN
                        MES1.CHECK_TRSN_WHS (T_TR_SN,
                                             'RTV-F02',
                                             T_QTY,
                                             T_EMP,
                                             '',
                                             RES);
                    ELSE
                        MES1.GET_PROMPT_MESSAGE ('00484', T_MESS);
                        RES := T_MESS;
                        RAISE T_EXIT;
                    END IF;
                WHEN 'COST-OTHER'
                THEN
                    MES1.CHECK_TRSN_WHS (T_TR_SN,
                                         T_TO,
                                         T_QTY,
                                         T_EMP,
                                         '',
                                         RES);
                WHEN 'COST-KITTING-F02'
                THEN
                    MES1.CHECK_PRIVILEGE_FUNCTION (T_EMP,
                                                   'TR-WHS',
                                                   'COST-KITTING-F02',
                                                   T_MAC,
                                                   T_IP,
                                                   T_MESS,
                                                   RES);

                    IF T_MESS = 'OK'
                    THEN
                        MES1.CHECK_TRSN_WHS (T_TR_SN,
                                             'RTV-F02',
                                             T_QTY,
                                             T_EMP,
                                             '',
                                             RES);
                    ELSE
                        MES1.GET_PROMPT_MESSAGE ('00484', T_MESS);
                        RES := T_MESS;
                        RAISE T_EXIT;
                    END IF;
                WHEN 'RTV'
                THEN
                    MES1.CHECK_TRSN_WHS (T_TR_SN,
                                         T_TO,
                                         T_QTY,
                                         T_EMP,
                                         '',
                                         RES);
                WHEN 'MRB'
                THEN
                    MES1.CHECK_TRSN_WHS (T_TR_SN,
                                         T_TO,
                                         T_QTY,
                                         T_EMP,
                                         '',
                                         RES);
                WHEN 'F21'
                THEN
                    MES1.CHECK_TRSN_WHS (T_TR_SN,
                                         T_TO,
                                         T_QTY,
                                         T_EMP,
                                         '',
                                         RES);
                WHEN 'B36N-IN'
                THEN
                    MES1.CHECK_TRSN_WHS (T_TR_SN,
                                         T_TO,
                                         T_QTY,
                                         T_EMP,
                                         '',
                                         RES);
            END CASE;

            IF RES = '' OR RES IS NULL
            THEN
                MES1.GET_PROMPT_MESSAGE ('00485', T_MESS);
                RES := T_MESS;
                RAISE T_EXIT;
            END IF;
        ELSIF T_TO = 'B36N'
        THEN
            MES1.CHECK_TRSN_WHS (T_TR_SN,
                                 T_TO,
                                 T_QTY,
                                 T_EMP,
                                 '',
                                 RES);
        ELSE
            MES1.GET_PROMPT_MESSAGE ('00486', T_MESS);
            RES := T_MESS;
            RAISE T_EXIT;
        END IF;
    END IF;

    IF RES <> 'OK'
    THEN
        RAISE T_EXIT;
    END IF;

    OPEN RES_TABLE FOR SELECT A.TR_SN          AS TR_SN,
                              A.CUST_KP_NO     AS CUST_PN,
                              A.MFR_KP_NO      AS MFR_PN,
                              A.MFR_CODE       AS MFR_CODE,
                              A.DATE_CODE      AS DC,
                              A.LOT_CODE       AS LC,
                              A.EXT_QTY        QTY,
                              B.MFR_NAME       AS MFR_NAME
                         FROM MES4.R_TR_SN A, MES1.C_MFR_CONFIG B
                        WHERE A.TR_SN = T_TR_SN AND A.MFR_CODE = B.MFR_CODE;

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
        SELECT T_TR_SN,
               A.CUST_KP_NO,
               A.MFR_KP_NO,
               A.MFR_CODE,
               A.DATE_CODE,
               A.LOT_CODE,
               '0'           AS WORK_FLAG,
               A.EXT_QTY     AS QTY,
               '0'           AS MOVE_TYPE,
               T_TO          AS MOVE_DESC,
               T_REASON      AS MOVE_REASON,
               T_SAP_DOC     AS SAP_DOC,
               SYSDATE       AS WORK_TIME,
               T_EMP         AS EMP_NO
          FROM MES4.R_TR_SN  A
               JOIN MES1.C_MFR_CONFIG B ON A.MFR_CODE = B.MFR_CODE
         WHERE A.TR_SN = T_TR_SN;


    INSERT INTO MES4.R_MES_LOG (EMP_NO,
                                PRG_NAME,
                                IP_CLIENT,
                                ACTION_TYPE,
                                ACTION_DESC,
                                TIME)
             VALUES (
                        T_EMP,
                        'CLOUD_MES_WEB',
                        T_IP,
                        'WHS-OTHER',
                           'TO: '
                        || T_TO
                        || ', SAPDOC: '
                        || T_SAP_DOC
                        || ', REASON: '
                        || T_REASON
                        || ', TR/SN: '
                        || T_TR_SN,
                        SYSDATE);

    RES := 'OK ' || IN_EVENT;
EXCEPTION
    WHEN T_EXIT
    THEN
        ROLLBACK;
    WHEN OTHERS
    THEN
        RES := 'EXCEPTION MES1.WHS_OTHER';

        DECLARE
            T_ERROR_MESSAGE   VARCHAR2 (4000);
            T_BACKTRACE       VARCHAR2 (4000);
        BEGIN
            T_ERROR_MESSAGE := SQLERRM;
            T_BACKTRACE := DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;

            RES :=
                   RES
                || ' | ERROR MESSAGE: '
                || T_ERROR_MESSAGE
                || ' | BACKTRACE: '
                || T_BACKTRACE;

            ROLLBACK;
        END;
END;
/
