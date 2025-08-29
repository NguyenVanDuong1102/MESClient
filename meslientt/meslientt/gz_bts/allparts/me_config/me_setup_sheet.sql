/* Formatted on 5/24/2025 1:36:57 PM (QP5 v5.391) */
CREATE OR REPLACE PROCEDURE MES1.ME_SETUP_SHEET (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     VARCHAR2,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Create by Duong Nguyen 2025/05/16--------------------------
    Q_COUNT             NUMBER;
    Q_PROGRAM_NAME      VARCHAR2 (50 BYTE);
    Q_DOC_VERSION       VARCHAR2 (50 BYTE);
    Q_PROGRAM_COMMENT   VARCHAR2 (50 BYTE);
    Q_MACHINE_SN        VARCHAR2 (50 BYTE);
    Q_SHEET_NAME        VARCHAR2 (50 BYTE);
    Q_SMT_TYPE          VARCHAR2 (50 BYTE);
    Q_P_NO              VARCHAR2 (50 BYTE);
    Q_SUPPORTPIN        VARCHAR2 (50 BYTE);
    Q_REMARK            VARCHAR2 (50 BYTE);
    Q_P_VERSION         VARCHAR2 (50 BYTE);
    Q_IP                VARCHAR2 (50 BYTE);
    Q_SMT_CODE          VARCHAR2 (150 BYTE);
    Q_MAXCODE           NUMBER;
    Q_EMP_NO            VARCHAR2 (50 BYTE);
    Q_FTP_DIR           VARCHAR2 (50 BYTE);
    Q_SLOT_NO           VARCHAR2 (50 BYTE);
    Q_FEEDER_TYPE       VARCHAR2 (50 BYTE);
    Q_KP_NO             VARCHAR2 (50 BYTE);
    Q_QTY               VARCHAR2 (50 BYTE);
    Q_SEQ               VARCHAR2 (50 BYTE);
    Q_PROCESS_FLAG      VARCHAR2 (50 BYTE);
    Q_REPLACEKP_FLAG    VARCHAR2 (50 BYTE);
    Q_NOZZLE_TYPE       VARCHAR2 (50 BYTE);
    Q_NOZZLE_VALUE      VARCHAR2 (50 BYTE);
    Q_PITCH             VARCHAR2 (50 BYTE);
    Q_SHARESLOT_FLAG    VARCHAR2 (50 BYTE);
    Q_AVL               VARCHAR2 (50 BYTE);
    Q_LOCATION          VARCHAR2 (200 BYTE);
    Q_SLOT_REPLACE      VARCHAR2 (50 BYTE);
    Q_PARENT_MATERIAL   VARCHAR2 (50 BYTE);
    Q_REPLACE_QTY       VARCHAR2 (50 BYTE);
    Q_CUST_CODE         VARCHAR2 (50 BYTE);
    Q_BU_CODE           VARCHAR2 (50 BYTE);

    Q_EXIT              EXCEPTION;
BEGIN
    RES := 'NG';

    OPEN RES_TABLE FOR SELECT 'NO TABLE RETURN' MESSAGE FROM DUAL;

    IF IN_EVENT = 'GET_DATA'
    THEN
        OPEN RES_TABLE FOR
            SELECT DISTINCT A.LINE_NAME,
                            A.STATION_NAME,
                            NVL (B.MACHINE_SN, '')     AS MACHINE_SN,
                            ''                         AS P_NO,
                            ''                         AS P_VERSION,
                            ''                         AS P_DESC
              FROM MES1.C_LINE_STATION  A
                   LEFT JOIN MES1.C_MACHINE_SN B
                       ON B.MACHINE_P_NO = A.STATION_NAME
             WHERE A.STATION_FLAG = '1' AND A.LINE_SECTION = 'A'
            UNION
            SELECT DISTINCT ''     LINE_NAME,
                            ''     STATION_NAME,
                            ''     MACHINE_SN,
                            P_NO,
                            P_VERSION,
                            P_DESC
              FROM MES1.C_PRODUCT_CONFIG
            ORDER BY LINE_NAME,STATION_NAME,P_NO,P_VERSION DESC;

        RES := 'OK GET LINE';
    ELSIF IN_EVENT = 'CHECK_SETUP_SHEET'
    THEN
        Q_PROGRAM_NAME := TRIM (SUBSTR (IN_DATA, 1, 30));

        Q_SHEET_NAME := TRIM (SUBSTR (IN_DATA, 31, 30));

        Q_P_NO := TRIM (SUBSTR (IN_DATA, 61, 30));

        Q_P_VERSION := TRIM (SUBSTR (IN_DATA, 91, 30));

        Q_MACHINE_SN := TRIM (SUBSTR (IN_DATA, 121, 30));

        Q_SMT_TYPE := TRIM (SUBSTR (IN_DATA, 151, 30));

        Q_DOC_VERSION := TRIM (SUBSTR (IN_DATA, 181, 30));

        Q_SUPPORTPIN := TRIM (SUBSTR (IN_DATA, 211, 30));

        Q_PROGRAM_COMMENT := TRIM (SUBSTR (IN_DATA, 241, 30));

        --       F07: SELECT COUNT (*)
        --          INTO Q_COUNT
        --          FROM MES1.C_SMT_AP C, MES1.C_SMT_AP_MACHINE M
        --         WHERE     C.SMT_CODE = M.SMT_CODE
        --               AND C.PROGRAM_NAME = Q_PROGRAM_NAME
        --               AND M.MACHINE_SN = Q_MACHINE_SN
        --               AND SMT_TYPE = Q_SMT_TYPE
        --               AND DOC_VERSION = Q_DOC_VERSION
        --               AND PROGRAM_COMMENT = Q_PROGRAM_COMMENT;
        --
        --        IF Q_COUNT > 0
        --        THEN
        --            RES := 'The setup sheet have exist allpart,please  check!';
        --            RAISE Q_EXIT;
        --        END IF;

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM MES1.C_SMT_AP          C,
               MES1.C_SMT_AP_MACHINE  M,
               MES1.C_SMT_AP_PRODUCT  P
         WHERE     C.PROGRAM_NAME = Q_PROGRAM_NAME
               AND C.DOC_VERSION = Q_DOC_VERSION
               AND C.PROGRAM_COMMENT = Q_PROGRAM_COMMENT
               AND M.MACHINE_SN = Q_MACHINE_SN
               AND C.SHEET_NAME = Q_SHEET_NAME
               AND C.SMT_TYPE = Q_SMT_TYPE
               AND P.P_NO = Q_P_NO
               AND P.P_VERSION = P_VERSION
               AND C.SMT_CODE = M.SMT_CODE
               AND C.SMT_CODE = P.SMT_CODE
               AND C.UNUSABLE_FLAG = '0'
               AND M.UNUSABLE_FLAG = '0'
               AND P.UNUSABLE_FLAG = '0';

        IF Q_COUNT > 0
        THEN
            RES := 'The Excel sheet had been setuped in:' || Q_SHEET_NAME;
            RAISE Q_EXIT;
        END IF;

        RES := 'OK CHECK SETUP_SHEET';
    ELSIF IN_EVENT = 'SAVE_SETUP_SHEET'
    THEN
        Q_PROGRAM_NAME := TRIM (SUBSTR (IN_DATA, 1, 30));

        Q_SHEET_NAME := TRIM (SUBSTR (IN_DATA, 31, 30));

        Q_P_NO := TRIM (SUBSTR (IN_DATA, 61, 30));

        Q_P_VERSION := TRIM (SUBSTR (IN_DATA, 91, 30));

        Q_MACHINE_SN := TRIM (SUBSTR (IN_DATA, 121, 30));

        Q_SMT_TYPE := TRIM (SUBSTR (IN_DATA, 151, 30));

        Q_DOC_VERSION := TRIM (SUBSTR (IN_DATA, 181, 30));

        Q_SUPPORTPIN := TRIM (SUBSTR (IN_DATA, 211, 30));

        Q_PROGRAM_COMMENT := TRIM (SUBSTR (IN_DATA, 241, 30));

        Q_REMARK := TRIM (SUBSTR (IN_DATA, 271, 30));

        Q_IP := TRIM (SUBSTR (IN_DATA, 201, 30));

        Q_EMP_NO := TRIM (SUBSTR (IN_DATA, 331, 30));

        SELECT MAX (TO_NUMBER (SUBSTR (TRIM (SMT_CODE), 2)))
          INTO Q_MAXCODE
          FROM MES1.C_SMT_AP;

        Q_MAXCODE := Q_MAXCODE + 1;

        CASE
            WHEN LENGTH (Q_MAXCODE) = 1
            THEN
                Q_SMT_CODE := 'Y0000' || Q_MAXCODE;
            WHEN LENGTH (Q_MAXCODE) = 2
            THEN
                Q_SMT_CODE := 'Y000' || Q_MAXCODE;
            WHEN LENGTH (Q_MAXCODE) = 3
            THEN
                Q_SMT_CODE := 'Y00' || Q_MAXCODE;
            WHEN LENGTH (Q_MAXCODE) = 4
            THEN
                Q_SMT_CODE := 'Y0' || Q_MAXCODE;
            WHEN LENGTH (Q_MAXCODE) = 5
            THEN
                Q_SMT_CODE := 'Y' || Q_MAXCODE;
        END CASE;

        --   F07     MES1.Z_GET_SMT_CODE (Q_IP, Q_SMT_CODE, RES);
        --
        --        IF RES <> 'OK'
        --        THEN
        --            Q_SMT_CODE := '';
        --        ELSE
        --            Q_SMT_CODE := 'Y' || Q_SMT_CODE;
        --            Q_SMT_CODE := SUBSTR (Q_SMT_CODE, 1, 6);
        --        END IF;

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM MES1.C_PRODUCT_CONFIG
         WHERE P_NO = Q_P_NO;

        IF Q_COUNT = 0
        THEN
            RES := 'FTP path no is null !' || Q_SHEET_NAME;
            RAISE Q_EXIT;
        END IF;

        SELECT CUST_CODE, BU_CODE
          INTO Q_CUST_CODE, Q_BU_CODE
          FROM mes1.C_PRODUCT_CONFIG
         WHERE P_NO = Q_P_NO;

        Q_FTP_DIR :=
               '/SMT_DATA/SMT_SETUPSHEET/'
            || Q_CUST_CODE
            || '/'
            || Q_BU_CODE
            || '/'
            || Q_P_NO;



        INSERT INTO MES1.C_SMT_AP (SMT_CODE,
                                   PROGRAM_NAME,
                                   PROGRAM_COMMENT,
                                   SMT_TYPE,
                                   SHEET_NAME,
                                   DOC_VERSION,
                                   FTP_DIR,
                                   SUPPORT_PIN,
                                   REMARKS,
                                   EDIT_TIME,
                                   EDIT_EMP)
             VALUES (Q_SMT_CODE,
                     Q_PROGRAM_NAME,
                     Q_PROGRAM_COMMENT,
                     Q_SMT_TYPE,
                     Q_SHEET_NAME,
                     Q_DOC_VERSION,
                     Q_FTP_DIR,
                     Q_SUPPORTPIN,
                     Q_REMARK,
                     SYSDATE,
                     Q_EMP_NO);

        INSERT INTO MES1.C_SMT_AP_PRODUCT (SMT_CODE,
                                           P_NO,
                                           P_VERSION,
                                           EDIT_TIME,
                                           EDIT_EMP)
             VALUES (Q_SMT_CODE,
                     Q_P_NO,
                     Q_P_VERSION,
                     SYSDATE,
                     Q_EMP_NO);

        INSERT INTO MES1.C_SMT_AP_MACHINE (SMT_CODE,
                                           MACHINE_SN,
                                           EDIT_TIME,
                                           EDIT_EMP)
             VALUES (Q_SMT_CODE,
                     Q_MACHINE_SN,
                     SYSDATE,
                     Q_EMP_NO);

        RES := 'OK ' || Q_SMT_CODE || ' CHECK SETUP_SHEET';
    ELSIF IN_EVENT = 'SAVE_FEEDER'
    THEN
        Q_SMT_CODE := TRIM (SUBSTR (IN_DATA, 1, 30));

        Q_SLOT_NO := TRIM (SUBSTR (IN_DATA, 31, 30));

        Q_FEEDER_TYPE := TRIM (SUBSTR (IN_DATA, 61, 30));

        Q_KP_NO := TRIM (SUBSTR (IN_DATA, 91, 30));

        Q_QTY := TRIM (SUBSTR (IN_DATA, 121, 30));

        Q_SEQ := TRIM (SUBSTR (IN_DATA, 151, 30));

        Q_PROCESS_FLAG := TRIM (SUBSTR (IN_DATA, 181, 30));

        Q_REPLACEKP_FLAG := TRIM (SUBSTR (IN_DATA, 211, 30));

        Q_NOZZLE_TYPE := TRIM (SUBSTR (IN_DATA, 241, 30));

        Q_NOZZLE_VALUE := TRIM (SUBSTR (IN_DATA, 271, 30));

        Q_PITCH := TRIM (SUBSTR (IN_DATA, 301, 30));

        Q_EMP_NO := TRIM (SUBSTR (IN_DATA, 331, 30));

        Q_AVL := TRIM (SUBSTR (IN_DATA, 371, 30));


        IF Q_QTY = '0'
        THEN
            Q_SHARESLOT_FLAG := '1';
        ELSE
            Q_SHARESLOT_FLAG := '0';
        END IF;

        INSERT INTO MES1.C_SMT_AP_LIST (SMT_CODE,
                                        SLOT_NO,
                                        FEEDER_TYPE,
                                        AVL,
                                        KP_NO,
                                        STANDARD_QTY,
                                        SEQUENCE,
                                        SHARESLOT_FLAG,
                                        PROCESS_FLAG,
                                        REPLACEKP_FLAG)
             VALUES (Q_SMT_CODE,
                     Q_SLOT_NO,
                     Q_FEEDER_TYPE,
                     Q_AVL,
                     Q_KP_NO,
                     Q_QTY,
                     Q_SEQ,
                     Q_SHARESLOT_FLAG,
                     Q_PROCESS_FLAG,
                     Q_REPLACEKP_FLAG);



        RES := 'OK SAVE_FEEDER';
    ELSIF IN_EVENT = 'SAVE_LOCATION'
    THEN
        Q_SMT_CODE := TRIM (SUBSTR (IN_DATA, 1, 30));

        Q_SLOT_NO := TRIM (SUBSTR (IN_DATA, 31, 30));

        Q_KP_NO := TRIM (SUBSTR (IN_DATA, 61, 30));

        Q_LOCATION := TRIM (SUBSTR (IN_DATA, 91, 30));


        INSERT INTO MES1.C_SMT_AP_LOCATION (SMT_CODE,
                                            SLOT_NO,
                                            KP_NO,
                                            LOCATION)
             VALUES (Q_SMT_CODE,
                     Q_SLOT_NO,
                     Q_KP_NO,
                     Q_LOCATION);


        RES := 'OK SAVE_LOCATION';
    ELSIF IN_EVENT = 'SAVE_FEEDER_SLOT_REPLACE'
    THEN
        Q_SMT_CODE := TRIM (SUBSTR (IN_DATA, 1, 30));
        Q_SLOT_REPLACE := TRIM (SUBSTR (IN_DATA, 31, 30));
        Q_P_NO := TRIM (SUBSTR (IN_DATA, 61, 30));
        Q_P_VERSION := TRIM (SUBSTR (IN_DATA, 91, 30));
        Q_PARENT_MATERIAL := TRIM (SUBSTR (IN_DATA, 121, 30));
        Q_KP_NO := TRIM (SUBSTR (IN_DATA, 151, 30));
        Q_REPLACE_QTY := TRIM (SUBSTR (IN_DATA, 181, 30));

        Q_EMP_NO := TRIM (SUBSTR (IN_DATA, 211, 30));
        Q_LOCATION := TRIM (SUBSTR (IN_DATA, 241, 200));

        INSERT INTO MES1.C_REPLACE_KP (SMT_CODE,
                                       SLOT_NO,
                                       P_NO,
                                       P_VERSION,
                                       KP_NO,
                                       REPLACE_KP_NO,
                                       STANDARD_QTY,
                                       EDIT_TIME,
                                       EDIT_EMP)
             VALUES (Q_SMT_CODE,
                     Q_SLOT_REPLACE,
                     Q_P_NO,
                     Q_P_VERSION,
                     Q_PARENT_MATERIAL,
                     Q_KP_NO,
                     Q_REPLACE_QTY,
                     SYSDATE,
                     Q_EMP_NO);


        RES := 'OK SAVE_FEEDER_SLOT_REPLACE';
    ELSIF IN_EVENT = 'ROLL_BACK'
    THEN
        Q_SMT_CODE := TRIM (SUBSTR (IN_DATA, 1, 150));

        EXECUTE IMMEDIATE   'DELETE MES1.C_SMT_AP WHERE SMT_CODE IN ('
                         || Q_SMT_CODE
                         || ')';

        EXECUTE IMMEDIATE   'DELETE MES1.C_SMT_AP_PRODUCT WHERE SMT_CODE IN('
                         || Q_SMT_CODE
                         || ')';

        EXECUTE IMMEDIATE   'DELETE MES1.C_SMT_AP_MACHINE WHERE SMT_CODE IN('
                         || Q_SMT_CODE
                         || ')';

        EXECUTE IMMEDIATE   'DELETE MES1.C_SMT_AP_LIST WHERE SMT_CODE IN('
                         || Q_SMT_CODE
                         || ')';

        EXECUTE IMMEDIATE   'DELETE MES1.C_REPLACE_KP WHERE SMT_CODE IN('
                         || Q_SMT_CODE
                         || ')';

        EXECUTE IMMEDIATE   'DELETE MES1.C_SMT_AP_LOCATION WHERE SMT_CODE IN('
                         || Q_SMT_CODE
                         || ')';



        RES := 'OK ROLL_BACK';
    ELSE
        RES := 'NO EVENT, PLEASE CALL IT CHECK!';
        RAISE Q_EXIT;
    END IF;

    COMMIT;
EXCEPTION
    WHEN Q_EXIT
    THEN
        ROLLBACK;
    WHEN OTHERS
    THEN
        RES :=
               'EXCEPTION : MES1.ME_SETUP_SHEET'
            || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
        ROLLBACK;
END;
/
