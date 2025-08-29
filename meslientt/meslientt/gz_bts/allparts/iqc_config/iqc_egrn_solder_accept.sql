CREATE OR REPLACE PROCEDURE MES1.IQC_EGRN_SOLDER_ACCEPT (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     CLOB,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Created by Tuan Tran 2024/10/12------------------------
    T_IN_DATA             JSON;
    T_COUNT               NUMBER;
    T_FLAG                VARCHAR2 (10);
    T_DOC_NO              VARCHAR2 (20);
    T_CUST_KP_NO          VARCHAR2 (20);
    T_ROHS_STATUS         VARCHAR2 (30);
    T_KP_TYPE             VARCHAR2 (1);
    T_DATE_CODE           VARCHAR2 (20);
    T_STANDARD_DC         VARCHAR2 (20);
    T_LOT_CODE            VARCHAR2 (50);
    T_PKG_ID              VARCHAR2 (100);
    T_EMP_NO              VARCHAR2 (20);
    T_SINGLE_QTY          NUMBER;
    T_A_QTY               NUMBER;
    T_PO_NO_TEMP          MES4.R_WHS.PO_NO%TYPE;
    T_CUST_KP_NO_TEMP     MES4.R_WHS.CUST_KP_NO%TYPE;
    T_MFR_KP_NO_TEMP      MES4.R_WHS.MFR_KP_NO%TYPE;
    T_MFR_NAME_TEMP       MES1.C_MFR_CONFIG.MFR_NAME%TYPE;
    T_ACCEPTED_QTY_TEMP   MES4.R_WHS.ACCEPT_QTY%TYPE;
    T_REJECT_QTY_TEMP     MES4.R_WHS.REJECT_QTY%TYPE;
    T_RECEIVE_QTY_TEMP    MES4.R_WHS.RECEIVE_QTY%TYPE;
    T_RECEIVE_QTY         MES4.R_WHS.RECEIVE_QTY%TYPE;
    T_MFR_CODE_TEMP       MES4.R_WHS.MFR_CODE%TYPE;
    T_MFR_CODE            MES4.R_WHS.MFR_CODE%TYPE;
    T_ACCEPT_QTY          MES4.R_WHS.ACCEPT_QTY%TYPE;
    T_ACCEPTED_QTY        MES4.R_WHS.ACCEPT_QTY%TYPE;
    T_WORK_TIME           MES4.R_WHS.WORK_TIME%TYPE;
    T_ACTUAL_MFR_NO       MES4.R_TR_SN.ACTUAL_KP_NO%TYPE;
    T_IP_CLIENT           VARCHAR2 (50 BYTE);
    T_EXIT                EXCEPTION;
BEGIN
    RES := 'NG';
    T_IN_DATA := JSON (IN_DATA);

    OPEN RES_TABLE FOR SELECT 'NO TABLE RETURN' MESSAGE FROM DUAL;

    IF IN_EVENT = 'CHECK_DOC_NO'
    THEN
        T_DOC_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'DOC_NO');

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_WHS  A
               INNER JOIN MES4.R_GRN B
                   ON A.DOC_NO = B.DOC_NO AND A.DOC_NO = T_DOC_NO;

        IF T_COUNT = 0
        THEN
            RES :=
                'DOC_NO [' || T_DOC_NO || '] DOES NOT EXIST, PLEASE CHECK.';
            RAISE T_EXIT;
        END IF;

        OPEN RES_TABLE FOR
            SELECT A.*
              FROM MES4.R_WHS  A
                   INNER JOIN MES4.R_GRN B
                       ON A.DOC_NO = B.DOC_NO AND A.DOC_NO = T_DOC_NO;
    ELSIF IN_EVENT = 'GET_TR_SN'
    THEN
        T_DOC_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'DOC_NO');

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_TR_SN
         WHERE DOC_NO = T_DOC_NO;

        IF T_COUNT > 0
        THEN
            OPEN RES_TABLE FOR SELECT TR_SN,
                                      PKG_ID,
                                      CUST_KP_NO,
                                      DATE_CODE,
                                      LOT_CODE,
                                      EXT_QTY
                                 FROM MES4.R_TR_SN
                                WHERE DOC_NO = T_DOC_NO;
        END IF;
    ELSIF IN_EVENT = 'IMPORT_DATA'
    THEN
        T_DOC_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'DOC_NO');
        T_CUST_KP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'CUST_KP_NO');
        T_DATE_CODE := JSON_EXT.GET_STRING (T_IN_DATA, 'DATE_CODE');
        T_LOT_CODE := JSON_EXT.GET_STRING (T_IN_DATA, 'LOT_CODE');
        T_PKG_ID := JSON_EXT.GET_STRING (T_IN_DATA, 'PKG_ID');
        T_ACCEPT_QTY := JSON_EXT.GET_STRING (T_IN_DATA, 'ACCEPT_QTY');
        T_ACCEPTED_QTY := JSON_EXT.GET_STRING (T_IN_DATA, 'ACCEPTED_QTY');
        T_STANDARD_DC := JSON_EXT.GET_STRING (T_IN_DATA, 'STANDARD_DC');
        T_ACTUAL_MFR_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'ACTUAL_MFR_NO');
        T_EMP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'EMP_NO');
        T_IP_CLIENT := JSON_EXT.GET_STRING (T_IN_DATA, 'IP_CLIENT');

        IF T_DOC_NO = '' OR T_DOC_NO IS NULL
        THEN
            RES := 'DOC_NO IS NULL.';
            RAISE T_EXIT;
        END IF;

        IF T_CUST_KP_NO = '' OR T_CUST_KP_NO IS NULL
        THEN
            RES := 'CUST_KP_NO IS NULL.';
            RAISE T_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_TR_SN
         WHERE PKG_ID = T_PKG_ID;

        IF T_COUNT > 0
        THEN
            RES := 'THIS PKG_ID ALREADY EXISTS: ' || T_PKG_ID;
            RAISE T_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_WHS  A
               INNER JOIN MES4.R_GRN B
                   ON A.DOC_NO = B.DOC_NO AND A.DOC_NO = T_DOC_NO;

        IF T_COUNT = 0
        THEN
            RES :=
                'DOC_NO [' || T_DOC_NO || '] DOES NOT EXIST, PLEASE CHECK.';
            RAISE T_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES1.C_ROHS_AGILE_KP
         WHERE CUST_KP_NO = T_CUST_KP_NO AND ROHS_STATUS IS NOT NULL;

        IF T_COUNT = 0
        THEN
            RES := 'ROHS STATUS NOT CONFIGURED.';
            RAISE T_EXIT;
        END IF;

        SELECT ROHS_STATUS
          INTO T_ROHS_STATUS
          FROM MES1.C_ROHS_AGILE_KP
         WHERE     CUST_KP_NO = T_CUST_KP_NO
               AND ROHS_STATUS IS NOT NULL
               AND ROWNUM = 1;

        IF T_ROHS_STATUS IN ('ROHS6',
                             'ROHS 6',
                             'ROHS  6',
                             'ROHS   6')
        THEN
            T_KP_TYPE := '3';
        ELSIF T_ROHS_STATUS = 'NON-ROHS'
        THEN
            T_KP_TYPE := '0';
        ELSIF T_ROHS_STATUS IN ('ROHS52', 'ROHS')
        THEN
            T_KP_TYPE := '1';
        ELSE
            T_KP_TYPE := '4';
        END IF;

        IF REGEXP_LIKE (T_DATE_CODE, '[一-龥]')
        THEN
            RES := 'DATE_CODE CONTAINS CHINESE CHARACTERS: ' || T_DATE_CODE;
            RAISE T_EXIT;
        END IF;

        IF REGEXP_LIKE (T_LOT_CODE, '[一-龥]')
        THEN
            RES := 'LOT_CODE CONTAINS CHINESE CHARACTERS: ' || T_LOT_CODE;
            RAISE T_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES1.C_PROGRAM_PARAMETER
         WHERE     PROGRAM_TYPE = 'AP'
               AND PROGRAM_NAME = 'TR-IQC'
               AND FUNCTION_NAME = 'IQC-PRINT'
               AND FUNCTION_OBJECT = 'CHECK-DC'
               AND FUNCTION_VALUE1 = 'Y'
               AND DATA1 = 'NORMAL';

        IF T_COUNT > 0
        THEN
            RES := 'CHECK-DC CONFIGURED. PLEASE CALL IT TO CHECK!';
            RAISE T_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_WHS A, MES1.C_MFR_CONFIG B
         WHERE A.DOC_NO = T_DOC_NO AND A.MFR_CODE = B.MFR_CODE;

        IF T_COUNT = 0
        THEN
            RES :=
                'MFR_NAME IS ERROR, PLEASE DEPLOY MFR_NAME INFORMATION FOR IQC REPORT DEMAND';
            RAISE T_EXIT;
        END IF;

        SELECT PO_NO,
               CUST_KP_NO,
               MFR_KP_NO,
               MFR_NAME,
               REJECT_QTY,
               RECEIVE_QTY,
               A.MFR_CODE
          INTO T_PO_NO_TEMP,
               T_CUST_KP_NO_TEMP,
               T_MFR_KP_NO_TEMP,
               T_MFR_NAME_TEMP,
               T_REJECT_QTY_TEMP,
               T_RECEIVE_QTY_TEMP,
               T_MFR_CODE_TEMP
          FROM MES4.R_WHS A, MES1.C_MFR_CONFIG B
         WHERE A.DOC_NO = T_DOC_NO AND A.MFR_CODE = B.MFR_CODE;

        T_ACCEPTED_QTY_TEMP := T_ACCEPTED_QTY;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES1.C_SOLDER_BASE
         WHERE KP_NO = T_CUST_KP_NO_TEMP;

        IF T_COUNT = 0
        THEN
            RES := 'THE KP_NO IS NOT SOLDER: ' || T_CUST_KP_NO_TEMP;
            RAISE T_EXIT;
        END IF;

        IF T_ACCEPT_QTY <= 0
        THEN
            RES := 'ACCEPT_QTY <= 0';
            RAISE T_EXIT;
        END IF;

        IF T_DATE_CODE = '' AND T_LOT_CODE = ''
        THEN
            RES := 'DATE_CODE AND LOT_CODE ARE NULL';
            RAISE T_EXIT;
        END IF;

        IF T_RECEIVE_QTY_TEMP <
           (T_ACCEPTED_QTY_TEMP + T_REJECT_QTY_TEMP + T_ACCEPT_QTY)
        THEN
            RES := 'OUT OF RECEIVE QTY.';
            RAISE T_EXIT;
        END IF;

        SELECT MFR_CODE
          INTO T_MFR_CODE
          FROM MES4.R_WHS
         WHERE DOC_NO = T_DOC_NO AND ROWNUM = 1;

        T_FLAG :=
            MES1.CHECK_HOLD (T_CUST_KP_NO_TEMP,
                             T_MFR_CODE,
                             T_MFR_KP_NO_TEMP,
                             T_DATE_CODE,
                             T_LOT_CODE);

        IF T_FLAG = 'TRUE'
        THEN
            RES := 'MATERIAL IS HOLD';
            RAISE T_EXIT;
        END IF;

        MES1.IQC_ACCEPT_NEW_PKG_1 (T_DOC_NO,
                                   '0',
                                   'N/A',
                                   'N/A',
                                   T_ACCEPT_QTY,
                                   '1',
                                   T_DATE_CODE,
                                   T_STANDARD_DC,
                                   T_LOT_CODE,
                                   T_EMP_NO,
                                   TO_CHAR (SYSDATE, 'YYYYMMDDHH24MISS'),
                                   T_IP_CLIENT,
                                   '0',
                                   'N/A',
                                   'N/A',
                                   'Y0000000',
                                   T_KP_TYPE,
                                   '',
                                   'N/A',
                                   T_KP_TYPE,
                                   T_PKG_ID,
                                   RES);

        IF SUBSTR (RES, 1, 2) <> 'OK'
        THEN
            RES := 'ERROR IN MES1.IQC_ACCEPT_NEW_PKG_1: ' || RES;
            RAISE T_EXIT;
        END IF;

        IF T_ACTUAL_MFR_NO = ''
        THEN
            UPDATE MES4.R_TR_SN
               SET ACTUAL_KP_NO = T_ACTUAL_MFR_NO
             WHERE DOC_NO = T_DOC_NO;
        END IF;

        -- FOR REC IN (SELECT A.DATA5 AS TR_SN,
        --                 B.CUST_KP_NO,
        --                 B.DATE_CODE,
        --                 B.LOT_CODE,
        --                 B.EXT_QTY AS QTY
        --             FROM MES4.R_AP_TEMP A, MES4.R_TR_SN B
        --             WHERE A.DATA5 = B.TR_SN(+)
        --             AND A.DATA1 = 'SP'
        --             AND A.DATA2 = 'IQC_ACCEPT'
        --             AND A.DATA3 = 'GET_TR_SN'
        --             AND A.DATA4 = T_IP_CLIENT
        --         ORDER BY A.DATA5)
        -- LOOP
        --     INSERT INTO MES4.R_TR_SN (TR_SN,
        --                               PKG_ID,
        --                               CUST_KP_NO,
        --                               MFR_KP_NO,
        --                               MFR_CODE,
        --                               DATE_CODE,
        --                               LOT_CODE,
        --                               CREATED_DATE,
        --                               CREATED_BY,
        --                               BARCODE_TYPE,
        --                               ROSH_FLAG)
        --     VALUES (REC.TR_SN,
        --             T_PKG_ID,
        --             T_CUST_KP_NO,
        --             T_MFR_KP_NO_TEMP,
        --             T_MFR_CODE_TEMP,
        --             T_DATE_CODE,
        --             T_LOT_CODE,
        --             SYSDATE,
        --             'HX',
        --             '2D',
        --             T_ROHS_STATUS);
        -- END LOOP;

        DELETE MES4.R_AP_TEMP
         WHERE     DATA1 = 'SP'
               AND DATA2 = 'IQC_ACCEPT'
               AND DATA3 = 'GET_TR_SN'
               AND DATA4 = T_IP_CLIENT;

        IF LENGTH (T_ACCEPT_QTY) > 2
        THEN
            IF SUBSTR (T_ACCEPT_QTY, LENGTH (T_ACCEPT_QTY) - 1, 2) = '.5'
            THEN
                SELECT COUNT (TR_SN)
                  INTO T_COUNT
                  FROM MES4.R_TR_SN
                 WHERE DOC_NO = T_DOC_NO;

                IF MOD (NVL (T_COUNT, 0), 2) != 0
                THEN
                    T_SINGLE_QTY := TO_NUMBER (T_ACCEPT_QTY) - 0.5;
                ELSE
                    T_SINGLE_QTY := TO_NUMBER (T_ACCEPT_QTY) + 0.5;
                END IF;
            END IF;
        END IF;

        T_A_QTY := TO_NUMBER (T_ACCEPTED_QTY) + NVL (T_SINGLE_QTY, 0);

        SELECT RECEIVE_QTY, WORK_TIME
          INTO T_RECEIVE_QTY, T_WORK_TIME
          FROM MES4.R_WHS
         WHERE DOC_NO = T_DOC_NO AND ROWNUM = 1;

        UPDATE MES4.R_WHS
           SET ACCEPT_QTY = T_A_QTY
         WHERE DOC_NO = T_DOC_NO;

        IF T_RECEIVE_QTY > T_A_QTY AND T_WORK_TIME IS NOT NULL
        THEN
            UPDATE MES4.R_WHS
               SET WORK_TIME = NULL
             WHERE DOC_NO = T_DOC_NO;
        END IF;

        IF LENGTH (T_DOC_NO) = 12
        THEN
            UPDATE MES4.R_WHS
               SET QC_EMP = 'V0970303'
             WHERE DOC_NO IN (SELECT WHS_DOC_NO
                                FROM MES4.R_DOC_NO
                               WHERE DOC_NO = '091129203726'
                              UNION
                              SELECT DOC_NO
                                FROM MES4.R_DOC_NO
                               WHERE DOC_NO = T_DOC_NO);
        ELSE
            UPDATE MES4.R_WHS
               SET QC_EMP = 'V0970303'
             WHERE DOC_NO = T_DOC_NO;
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
               'EXCEPTION MES1.IQC_EGRN_SOLDER_ACCEPT:'
            || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
        ROLLBACK;
END;
/
