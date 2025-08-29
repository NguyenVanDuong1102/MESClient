CREATE OR REPLACE PROCEDURE MES1.MES_IQC_MANAGE (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     CLOB,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Created by Tuan Tran 2023/12/02-------------------------
    T_IN_DATA           JSON;
    T_COUNT             NUMBER;
    T_FLAG              VARCHAR2 (20);
    T_ROWID             VARCHAR2 (50 BYTE);
    T_DOC_NO            MES4.R_TR_SN.DOC_NO%TYPE;
    T_DOC_NO_SELECTED   MES4.R_TR_SN.DOC_NO%TYPE;
    T_MFR_KP_NO         MES4.R_TR_SN.MFR_KP_NO%TYPE;
    T_EMP_NO            MES4.R_TR_SN.EMP_NO%TYPE;
    T_RECEIVE_QTY       MES4.R_GRN.RECEIVE_QTY%TYPE;
    T_IQC_QTY           MES4.R_GRN.IQC_QTY%TYPE;
    T_STOCKIN_QTY       MES4.R_GRN.STOCKIN_QTY%TYPE;
    T_EXIT              EXCEPTION;
BEGIN
    RES := 'NG';
    T_IN_DATA := JSON (IN_DATA);

    OPEN RES_TABLE FOR SELECT 'NO TABLE RETURN' MESSAGE FROM DUAL;

    IF IN_EVENT = 'GET_DOCNO_DATA'
    THEN
        T_DOC_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'DOC_NO');

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_MRB
         WHERE DOC_NO = T_DOC_NO;

        IF T_COUNT > 0
        THEN
            RES := 'DOC_NO IS WAIVE.';
            RAISE T_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_DOC_NO
         WHERE WHS_DOC_NO = T_DOC_NO;

        IF T_COUNT > 0
        THEN
            RES := 'DOC_NO HAS BEEN BOUND AS A MULTI-ORDER.';
            RAISE T_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_TR_SN
         WHERE DOC_NO = T_DOC_NO;

        IF T_COUNT = 0
        THEN
            SELECT COUNT (*)
              INTO T_COUNT
              FROM MES4.R_WHS
             WHERE DOC_NO = T_DOC_NO;

            IF T_COUNT = 0
            THEN
                RES := 'DOC_NO DOES NOT EXIST / DOES NOT HAVE TR_SN';
                RAISE T_EXIT;
            END IF;

            OPEN RES_TABLE FOR SELECT DOC_NO,
                                      CUST_CODE,
                                      CUST_KP_NO,
                                      MFR_KP_NO,
                                      MFR_CODE,
                                      ACCEPT_QTY,
                                      REJECT_QTY,
                                      KP_STATUS,
                                      DOWNLOAD_TIME
                                 FROM MES4.R_WHS
                                WHERE DOC_NO = T_DOC_NO;
        ELSE
            OPEN RES_TABLE FOR   SELECT TR_SN,
                                        DOC_FLAG,
                                        CUST_KP_NO,
                                        MFR_KP_NO,
                                        MFR_CODE,
                                        DATE_CODE,
                                        LOT_CODE,
                                        QTY,
                                        LOCATION_FLAG,
                                        WORK_FLAG,
                                        START_TIME,
                                        END_TIME,
                                        EMP_NO
                                   FROM MES4.R_TR_SN
                                  WHERE DOC_NO = T_DOC_NO
                               ORDER BY START_TIME;
        END IF;
    ELSIF IN_EVENT = 'REWORK_DOC_NO'
    THEN
        T_DOC_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'DOC_NO');
        T_EMP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'EMP_NO');

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_GRN
         WHERE     DOC_NO = T_DOC_NO
               AND GRN_EVENT IN ('MRB_RECEIVE', 'PENDING_MRB', 'PRINT_GR');

        IF T_COUNT > 0
        THEN
            RES :=
                'DOC_NO MAY HAVE BEEN ACCOUNTED FOR IN SAP, CANNOT BE RETURNED TO IQC_INSPECT.';
            RAISE T_EXIT;
        END IF;

        T_FLAG := 'NO DATA';

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_TR_SN
         WHERE DOC_NO = T_DOC_NO;

        IF T_COUNT = 0
        THEN
            SELECT COUNT (*)
              INTO T_COUNT
              FROM MES4.R_WHS
             WHERE DOC_NO = T_DOC_NO;

            IF T_COUNT > 0
            THEN
                T_FLAG := 'MES4.R_WHS';
            END IF;
        ELSE
            T_FLAG := 'MES4.R_TR_SN';
        END IF;

        IF T_FLAG = 'MES4.R_WHS'
        THEN
            SELECT COUNT (*)
              INTO T_COUNT
              FROM MES4.R_TR_SN
             WHERE DOC_NO = T_DOC_NO;

            IF T_COUNT > 0
            THEN
                RES :=
                    'THIS DOC_NO HAS PRINTED LABEL, CANNOT BE RETURNED TO IQC_INSPECT';
                RAISE T_EXIT;
            END IF;

            SELECT COUNT (*)
              INTO T_COUNT
              FROM MES4.R_WHS
             WHERE DOC_NO = T_DOC_NO AND MFR_KP_NO IS NOT NULL;

            IF T_COUNT > 0
            THEN
                SELECT MFR_KP_NO
                  INTO T_MFR_KP_NO
                  FROM MES4.R_WHS
                 WHERE DOC_NO = T_DOC_NO AND ROWNUM = 1;

                IF T_MFR_KP_NO = 'M'
                THEN
                    SELECT COUNT (*)
                      INTO T_COUNT
                      FROM MES4.R_WHS_DETAIL
                     WHERE DOC_NO = T_DOC_NO;

                    IF T_COUNT > 0
                    THEN
                        INSERT INTO MES4.R_WHS_CHANGE (DOC_NO,
                                                       DOC_TYPE,
                                                       PO_NO,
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
                                                       DOWNLOAD_TIME,
                                                       CHANGE_FLAG,
                                                       WORK_TIME,
                                                       EMP_NO)
                            SELECT A.DOC_NO,
                                   A.DOC_TYPE,
                                   A.PO_NO,
                                   A.CUST_KP_NO,
                                   B.MFR_KP_NO,
                                   B.MFR_CODE,
                                   A.VENDOR_CODE,
                                   A.BUYER_CODE,
                                   A.BUYER_NAME,
                                   A.RECEIVE_QTY,
                                   A.ACCEPT_QTY,
                                   A.REJECT_QTY,
                                   A.REJECT_REASON,
                                   A.RECEIVE_TIME,
                                   A.DOWNLOAD_TIME,
                                   '0',
                                   SYSDATE,
                                   T_EMP_NO
                              FROM MES4.R_WHS A, MES4.R_WHS_DETAIL B
                             WHERE     A.DOC_NO = B.DOC_NO
                                   AND A.DOC_NO = T_DOC_NO;

                        DELETE FROM MES4.R_WHS_DETAIL
                              WHERE DOC_NO = T_DOC_NO;
                    END IF;
                ELSE
                    INSERT INTO MES4.R_WHS_CHANGE (DOC_NO,
                                                   DOC_TYPE,
                                                   PO_NO,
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
                                                   DOWNLOAD_TIME,
                                                   CHANGE_FLAG,
                                                   WORK_TIME,
                                                   EMP_NO)
                        SELECT DOC_NO,
                               DOC_TYPE,
                               PO_NO,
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
                               DOWNLOAD_TIME,
                               '0',
                               SYSDATE,
                               T_EMP_NO
                          FROM MES4.R_WHS
                         WHERE DOC_NO = T_DOC_NO;
                END IF;
            END IF;

            UPDATE MES4.R_WHS
               SET ACCEPT_QTY = 0, REJECT_QTY = 0, WORK_TIME = ''
             WHERE DOC_NO = T_DOC_NO;

            UPDATE MES4.R_GRN
               SET IQC_REMARK = '', GRN_EVENT = 'IQC_INSPECT'
             WHERE DOC_NO = T_DOC_NO;

            DELETE FROM MES4.R_INSPECTION_RESULT
                  WHERE DOC_NO = T_DOC_NO;

            DELETE FROM MES4.R_OTHER_INSPECTION
                  WHERE DOC_NO = T_DOC_NO;

            DELETE FROM MES4.R_PCB_INSPECTION
                  WHERE DOC_NO = T_DOC_NO;

            DELETE FROM MES4.R_NCMR_REJECT
                  WHERE DOC_NO = T_DOC_NO;

            DELETE FROM MES4.R_NCMR_REJECT_ACTION
                  WHERE DOC_NO = T_DOC_NO;
        ELSIF T_FLAG = 'MES4.R_TR_SN'
        THEN
            SELECT COUNT (*)
              INTO T_COUNT
              FROM MES4.R_TR_SN
             WHERE DOC_NO = T_DOC_NO AND LOCATION_FLAG IN ('1', '2');

            IF T_COUNT > 0
            THEN
                RES :=
                    'SOME TR_SN ARE IN KITTING OR PRODUCTION LINE, PLEASE RETURN THEM FIRST';
                RAISE T_EXIT;
            END IF;

            INSERT INTO MES4.R_TR_SN_CHANGE (TR_SN,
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
                                             CHANGE_FLAG,
                                             WORK_TIME,
                                             EMP_NO)
                SELECT TR_SN,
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
                       '1',
                       SYSDATE,
                       T_EMP_NO
                  FROM MES4.R_TR_SN
                 WHERE DOC_NO = T_DOC_NO;

            DELETE FROM MES4.R_WHS_LOCATION
                  WHERE TR_SN IN (SELECT TR_SN
                                    FROM MES4.R_TR_SN
                                   WHERE DOC_NO = T_DOC_NO);

            DELETE FROM MES4.R_TR_SN
                  WHERE DOC_NO = T_DOC_NO;

            SELECT COUNT (*)
              INTO T_COUNT
              FROM MES4.R_WHS
             WHERE DOC_NO = T_DOC_NO AND MFR_KP_NO IS NOT NULL;

            IF T_COUNT > 0
            THEN
                SELECT MFR_KP_NO
                  INTO T_MFR_KP_NO
                  FROM MES4.R_WHS
                 WHERE DOC_NO = T_DOC_NO AND ROWNUM = 1;

                IF T_MFR_KP_NO = 'M'
                THEN
                    SELECT COUNT (*)
                      INTO T_COUNT
                      FROM MES4.R_WHS_DETAIL
                     WHERE DOC_NO = T_DOC_NO;

                    IF T_COUNT > 0
                    THEN
                        INSERT INTO MES4.R_WHS_CHANGE (DOC_NO,
                                                       DOC_TYPE,
                                                       PO_NO,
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
                                                       DOWNLOAD_TIME,
                                                       CHANGE_FLAG,
                                                       WORK_TIME,
                                                       EMP_NO)
                            SELECT A.DOC_NO,
                                   A.DOC_TYPE,
                                   A.PO_NO,
                                   A.CUST_KP_NO,
                                   B.MFR_KP_NO,
                                   B.MFR_CODE,
                                   A.VENDOR_CODE,
                                   A.BUYER_CODE,
                                   A.BUYER_NAME,
                                   A.RECEIVE_QTY,
                                   A.ACCEPT_QTY,
                                   A.REJECT_QTY,
                                   A.REJECT_REASON,
                                   A.RECEIVE_TIME,
                                   A.DOWNLOAD_TIME,
                                   '0',
                                   SYSDATE,
                                   T_EMP_NO
                              FROM MES4.R_WHS A, MES4.R_WHS_DETAIL B
                             WHERE     A.DOC_NO = B.DOC_NO
                                   AND A.DOC_NO = T_DOC_NO;
                    END IF;
                ELSE
                    INSERT INTO MES4.R_WHS_CHANGE (DOC_NO,
                                                   DOC_TYPE,
                                                   PO_NO,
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
                                                   DOWNLOAD_TIME,
                                                   CHANGE_FLAG,
                                                   WORK_TIME,
                                                   EMP_NO)
                        SELECT DOC_NO,
                               DOC_TYPE,
                               PO_NO,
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
                               DOWNLOAD_TIME,
                               '0',
                               SYSDATE,
                               T_EMP_NO
                          FROM MES4.R_WHS
                         WHERE DOC_NO = T_DOC_NO;
                END IF;
            END IF;

            UPDATE MES4.R_WHS
               SET ACCEPT_QTY = 0, REJECT_QTY = 0, WORK_TIME = ''
             WHERE DOC_NO = T_DOC_NO;

            UPDATE MES4.R_GRN
               SET GRN_EVENT = 'IQC_LABEL'
             WHERE DOC_NO = T_DOC_NO;

            DELETE FROM MES4.R_KP_SN
                  WHERE DOC_NO = T_DOC_NO;
        ELSE
            RES := 'THERE IS NO DATA IN WHS AND NO LABEL DATA.';
            RAISE T_EXIT;
        END IF;
    ELSIF IN_EVENT = 'GET_GRN_DATA'
    THEN
        T_DOC_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'GRN');

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_DOC_NO
         WHERE DOC_NO = T_DOC_NO;

        IF T_COUNT = 0
        THEN
            RES := 'GRN DOES NOT EXIST.';
            RAISE T_EXIT;
        END IF;

        OPEN RES_TABLE FOR SELECT ROWIDTOCHAR (ROWID)     AS "RADIO",
                                  DOC_NO,
                                  RECEIVE_QTY,
                                  ACCEPT_QTY
                             FROM MES4.R_WHS
                            WHERE DOC_NO IN (SELECT WHS_DOC_NO
                                               FROM MES4.R_DOC_NO
                                              WHERE DOC_NO = T_DOC_NO);
    ELSIF IN_EVENT = 'SPLIT_GRN'
    THEN
        T_DOC_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'GRN');
        T_EMP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'EMP_NO');
        T_ROWID := JSON_EXT.GET_STRING (T_IN_DATA, 'ROW_ID');

        SELECT DOC_NO
          INTO T_DOC_NO_SELECTED
          FROM MES4.R_WHS
         WHERE ROWID = T_ROWID;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_WHS
         WHERE DOC_NO IN (SELECT WHS_DOC_NO
                            FROM MES4.R_DOC_NO
                           WHERE DOC_NO = T_DOC_NO);

        IF T_COUNT > 2
        THEN
            SELECT COUNT (*)
              INTO T_COUNT
              FROM MES4.R_WHS
             WHERE ROWID = T_ROWID AND ACCEPT_QTY <> 0;

            IF T_COUNT > 0
            THEN
                RES :=
                    'SPLIT GRN MUST BE ACCEPTED AND THE QUANTITY MUST BE 0';
                RAISE T_EXIT;
            END IF;

            SELECT SUM (RECEIVE_QTY),
                   NVL (SUM (IQC_QTY), 0),
                   NVL (SUM (STOCKIN_QTY), 0)
              INTO T_RECEIVE_QTY, T_IQC_QTY, T_STOCKIN_QTY
              FROM MES4.R_GRN
             WHERE     DOC_NO IN (SELECT WHS_DOC_NO
                                    FROM MES4.R_DOC_NO
                                   WHERE DOC_NO = T_DOC_NO)
                   AND DOC_NO <> T_DOC_NO_SELECTED;

            UPDATE MES4.R_GRN
               SET RECEIVE_QTY = T_RECEIVE_QTY,
                   IQC_QTY = T_IQC_QTY,
                   STOCKIN_QTY = T_STOCKIN_QTY
             WHERE DOC_NO = T_DOC_NO;

            UPDATE MES4.R_WHS
               SET RECEIVE_QTY = T_RECEIVE_QTY
             WHERE DOC_NO = T_DOC_NO;

            DELETE MES4.R_DOC_NO
             WHERE WHS_DOC_NO = T_DOC_NO_SELECTED;

            UPDATE MES4.R_GRN
               SET GRN_FLAG = '0', GRN_EVENT = 'IQC_INSPECT'
             WHERE DOC_NO = T_DOC_NO_SELECTED;

            UPDATE MES4.R_GRN
               SET GRN_EVENT = 'WHS_STOCKIN'
             WHERE DOC_NO IN
                       (SELECT DOC_NO
                          FROM MES4.R_WHS
                         WHERE DOC_NO = T_DOC_NO AND RECEIVE_QTY = ACCEPT_QTY);

            UPDATE MES4.R_WHS
               SET WORK_TIME = SYSDATE
             WHERE DOC_NO = T_DOC_NO AND RECEIVE_QTY = ACCEPT_QTY;
        ELSE
            DELETE MES4.R_WHS
             WHERE DOC_NO = T_DOC_NO;

            DELETE MES4.R_GRN
             WHERE DOC_NO = T_DOC_NO;

            DELETE MES4.R_NCMR_REJECT
             WHERE DOC_NO = T_DOC_NO;

            DELETE MES4.R_NCMR_REJECT_ACTION
             WHERE DOC_NO = T_DOC_NO;

            UPDATE MES4.R_GRN
               SET GRN_FLAG = '0', GRN_EVENT = 'IQC_INSPECT'
             WHERE DOC_NO IN (SELECT WHS_DOC_NO
                                FROM MES4.R_DOC_NO
                               WHERE DOC_NO = T_DOC_NO);

            DELETE MES4.R_DOC_NO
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
               'EXCEPTION MES1.MES_IQC_MANAGE:'
            || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
        ROLLBACK;
END;
/
