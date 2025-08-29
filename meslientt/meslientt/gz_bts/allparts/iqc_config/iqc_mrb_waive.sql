CREATE OR REPLACE PROCEDURE MES1.IQC_MRB_WAIVE (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     CLOB,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Created by Tuan Tran 2024/06/20------------------------
    T_IN_DATA        JSON;
    T_COUNT          NUMBER;
    T_DOC_NO         VARCHAR2 (20);
    T_MOVE_FLAG      MES4.R_MRB.MOVE_FLAG%TYPE;
    T_MOVE_TYPE      MES4.R_MRB.MOVE_TYPE%TYPE;
    T_CUST_KP_NO     MES4.R_MRB.CUST_KP_NO%TYPE;
    T_MFR_KP_NO      MES4.R_MRB.MFR_KP_NO%TYPE;
    T_MOVE_QTY       MES4.R_MRB.MOVE_QTY%TYPE;
    T_CUST_NAME      MES4.R_MRB.CUST_CODE%TYPE;
    T_MFR_CODE       MES4.R_MRB.MFR_CODE%TYPE;
    T_MRB_FLAG       MES4.R_MRB_REJECT.WORK_FLAG%TYPE;
    T_EMP_NO         MES4.R_MRB_REJECT.EMP_NO%TYPE;
    T_WAIVE_REASON   MES4.R_MRB_REJECT.REJECT_REASON%TYPE;
    T_PLANT          MES4.R_MRB_REJECT.PLANT%TYPE;
    H_UNIT_PRICE     VARCHAR2(30);
    H_UNIT           VARCHAR2(30);
    H_MOVE_TYPE      VARCHAR2(30);
    H_FROM_LOCATION  VARCHAR2(30);
    H_TO_LOCATION    VARCHAR2(30);
    H_BUYER_CODE     VARCHAR2(30);
    H_BUYER_NAME     VARCHAR2(30);
    H_MOVE_TIME      VARCHAR2(30);
    T_COUNT_QTY      NUMBER;
    T_QTY            NUMBER;
    T_REJECT_QTY     MES4.R_MRB_REJECT.REJECT_QTY%TYPE;
    T_EXIT           EXCEPTION;
BEGIN
    RES := 'NG';
    T_IN_DATA := JSON (IN_DATA);

    OPEN RES_TABLE FOR SELECT 'NO TABLE RETURN' MESSAGE FROM DUAL;

    IF IN_EVENT = 'GET_CMB_CUST_NAME'
    THEN
        OPEN RES_TABLE FOR SELECT DISTINCT CUST_CODE, CUST_NAME
                             FROM MES1.C_CUST_CONFIG;
    ELSIF IN_EVENT = 'CHECK_DOC_NO'
    THEN
        T_DOC_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'DOC_NO');

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_MRB
         WHERE DOC_NO = T_DOC_NO;

        IF T_COUNT = 0
        THEN
            RES := 'DOC_NO IS NOT IN MRB.';
            RAISE T_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_MRB
         WHERE     DOC_NO = T_DOC_NO
               AND MOVE_FLAG IS NOT NULL
               AND MOVE_TYPE IS NOT NULL
               AND ROWNUM = 1;

        IF T_COUNT = 0
        THEN
            RES := 'MOVE_FLAG AND MOVE_TYPE ARE NULL.';
            RAISE T_EXIT;
        END IF;

        SELECT MOVE_FLAG, MOVE_TYPE
          INTO T_MOVE_FLAG, T_MOVE_TYPE
          FROM MES4.R_MRB
         WHERE DOC_NO = T_DOC_NO AND ROWNUM = 1;

        IF T_MOVE_FLAG <> '1' OR T_MOVE_TYPE <> '311'
        THEN
            RES := 'DOC_NO IS NOT FROM MRB.';
            RAISE T_EXIT;
        END IF;

        OPEN RES_TABLE FOR SELECT PLANT
                             FROM MES4.R_MRB
                            WHERE DOC_NO = T_DOC_NO;
    ELSIF IN_EVENT = 'GET_CMB_CUST_KP_NO'
    THEN
        T_DOC_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'DOC_NO');

        OPEN RES_TABLE FOR   SELECT DISTINCT CUST_KP_NO, MOVE_QTY
                               FROM MES4.R_MRB
                              WHERE DOC_NO = T_DOC_NO
                           ORDER BY CUST_KP_NO;
    ELSIF IN_EVENT = 'INSERT_DOC_NO'
    THEN
        --20/3/2025: HIEU BUI ADD EVENT TO INSERT DATA FROM SAP
        T_DOC_NO        := JSON_EXT.GET_STRING (T_IN_DATA, 'DOC_NO');
        T_CUST_KP_NO    := JSON_EXT.GET_STRING (T_IN_DATA, 'CUST_KP_NO');
        T_MOVE_FLAG     := JSON_EXT.GET_STRING (T_IN_DATA, 'MOVE_FLAG');
        T_MOVE_QTY      := JSON_EXT.GET_STRING (T_IN_DATA, 'MOVE_QTY');
        H_UNIT_PRICE    := JSON_EXT.GET_STRING (T_IN_DATA, 'UNIT_PRICE');
        H_UNIT          := JSON_EXT.GET_STRING (T_IN_DATA, 'UNIT');
        H_MOVE_TYPE     := JSON_EXT.GET_STRING (T_IN_DATA, 'MOVE_TYPE');
        H_FROM_LOCATION := JSON_EXT.GET_STRING (T_IN_DATA, 'FROM_LOCATION');
        H_TO_LOCATION   := JSON_EXT.GET_STRING (T_IN_DATA, 'TO_LOCATION');
        H_BUYER_CODE    := JSON_EXT.GET_STRING (T_IN_DATA, 'BUYER_CODE');
        H_BUYER_NAME    := JSON_EXT.GET_STRING (T_IN_DATA, 'BUYER_NAME');
        H_MOVE_TIME     := JSON_EXT.GET_STRING (T_IN_DATA, 'MOVE_TIME');
        T_PLANT         := JSON_EXT.GET_STRING (T_IN_DATA, 'PLANT');
        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_MRB
         WHERE DOC_No = T_DOC_NO AND CUST_KP_NO = T_CUST_KP_NO;

        IF T_COUNT = 0
        THEN
            INSERT INTO MES4.R_MRB (PLANT,
                                    DOC_NO,
                                    PO_NO,
                                    CUST_KP_NO,
                                    BUYER_CODE,
                                    BUYER_NAME,
                                    GRN_NO,
                                    MOVE_QTY,
                                    UNIT_PRICE,
                                    CURRENCY,
                                    UNIT,
                                    MOVE_TYPE,
                                    FROM_LOCATION,
                                    TO_LOCATION,
                                    MOVE_FLAG,
                                    MOVE_TIME,
                                    DOWNLOAD_TIME)
                 VALUES (T_PLANT,
                         T_DOC_NO,
                         '',
                         T_CUST_KP_NO,
                         H_BUYER_CODE,
                         H_BUYER_NAME,
                         '',
                         T_MOVE_QTY,
                         H_UNIT_PRICE,
                         'USD',
                         H_UNIT,
                         H_MOVE_TYPE,
                         H_FROM_LOCATION,
                         H_TO_LOCATION,
                         DECODE (T_MOVE_FLAG, 'S', 0, 1),
                         TO_DATE (H_MOVE_TIME, 'MM/DD/YYYY HH:MI:SS AM'),
                         SYSDATE);
        END IF;

        RES := 'OK ' || IN_EVENT;
    ELSIF IN_EVENT = 'CHECK_CUST_KP_NO'
    THEN
        T_DOC_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'DOC_NO');
        T_CUST_KP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'CUST_KP_NO');

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_MRB
         WHERE     DOC_NO = T_DOC_NO
               AND CUST_KP_NO = T_CUST_KP_NO
               AND WORK_TIME IS NULL;

        IF T_COUNT = 0
        THEN
            RES := 'CUST_KP_NO HAVE FINISHED.';
            RAISE T_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_MRB
         WHERE     DOC_NO = T_DOC_NO
               AND CUST_KP_NO = T_CUST_KP_NO
               AND GRN_NO IS NULL;

        IF T_COUNT > 0
        THEN
            OPEN RES_TABLE FOR
                SELECT DISTINCT CUST_KP_NO, MOVE_QTY, '2' AS MRB_FLAG
                  FROM MES4.R_MRB
                 WHERE DOC_NO = T_DOC_NO AND CUST_KP_NO = T_CUST_KP_NO;
        ELSE
            OPEN RES_TABLE FOR
                SELECT DISTINCT CUST_KP_NO, MOVE_QTY, '3' AS MRB_FLAG
                  FROM MES4.R_MRB
                 WHERE DOC_NO = T_DOC_NO AND CUST_KP_NO = T_CUST_KP_NO;
        END IF;
    ELSIF IN_EVENT = 'GET_CMB_MFR_KP_NO'
    THEN
        T_DOC_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'DOC_NO');
        T_CUST_KP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'CUST_KP_NO');

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES1.C_MFR_KP_RELATION A, MES1.C_MFR_CONFIG B
         WHERE A.CUST_KP_NO = T_CUST_KP_NO AND A.MFR_CODE = B.MFR_CODE;

        IF T_COUNT = 0
        THEN
            RES := 'NO DATA IN MATERIAL_MPN CONFIG OR MANUFACTURE CONFIG.';
            RAISE T_EXIT;
        END IF;

        OPEN RES_TABLE FOR
              SELECT DISTINCT A.MFR_KP_NO, B.MFR_NAME, A.MFR_CODE
                FROM MES1.C_MFR_KP_RELATION A, MES1.C_MFR_CONFIG B
               WHERE A.CUST_KP_NO = T_CUST_KP_NO AND A.MFR_CODE = B.MFR_CODE
            ORDER BY A.MFR_KP_NO;
    ELSIF IN_EVENT = 'CHECK_MFR_KP_NO'
    THEN
        T_DOC_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'DOC_NO');
        T_CUST_KP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'CUST_KP_NO');
        T_MOVE_QTY := JSON_EXT.GET_STRING (T_IN_DATA, 'MOVE_QTY');

        SELECT SUM (REJECT_QTY)
          INTO T_REJECT_QTY
          FROM MES4.R_MRB_REJECT
         WHERE DOC_NO = T_DOC_NO AND CUST_KP_NO = T_CUST_KP_NO;

        IF T_REJECT_QTY IS NULL
        THEN
            T_REJECT_QTY := 0;
        END IF;

        IF T_REJECT_QTY = T_MOVE_QTY
        THEN
            RES := 'DOC_NO HAVE FINISHED.';
            RAISE T_EXIT;
        END IF;

        IF T_REJECT_QTY > T_MOVE_QTY
        THEN
            RES := 'DOC_NO IS ERROR.';
            RAISE T_EXIT;
        END IF;

        OPEN RES_TABLE FOR SELECT T_REJECT_QTY AS REJECT_QTY FROM DUAL;
    ELSIF IN_EVENT = 'SAVE_DATA'
    THEN
        T_DOC_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'DOC_NO');
        T_CUST_KP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'CUST_KP_NO');
        T_MFR_KP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'MFR_KP_NO');
        T_MOVE_QTY := JSON_EXT.GET_STRING (T_IN_DATA, 'MOVE_QTY');
        T_COUNT_QTY := JSON_EXT.GET_STRING (T_IN_DATA, 'COUNT_QTY');
        T_WAIVE_REASON := JSON_EXT.GET_STRING (T_IN_DATA, 'WAIVE_REASON');
        T_CUST_NAME := JSON_EXT.GET_STRING (T_IN_DATA, 'CUST_NAME');
        T_MFR_CODE := JSON_EXT.GET_STRING (T_IN_DATA, 'MFR_CODE');
        T_PLANT := JSON_EXT.GET_STRING (T_IN_DATA, 'PLANT');
        T_QTY := JSON_EXT.GET_STRING (T_IN_DATA, 'QTY');
        T_MRB_FLAG := JSON_EXT.GET_STRING (T_IN_DATA, 'MRB_FLAG');
        T_EMP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'EMP_NO');

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_MRB_REJECT
         WHERE     DOC_NO = T_DOC_NO
               AND CUST_KP_NO = T_CUST_KP_NO
               AND MFR_KP_NO = T_MFR_KP_NO;

        IF T_COUNT > 0
        THEN
            RES := 'THERE IS ALREADY THIS DATA.';
            RAISE T_EXIT;
        END IF;

        IF T_COUNT_QTY = T_MOVE_QTY
        THEN
            UPDATE MES4.R_MRB
               SET MFR_KP_NO = T_MFR_KP_NO,
                   CUST_CODE = T_CUST_NAME,
                   MFR_CODE = T_MFR_CODE,
                   WORK_TIME = SYSDATE
             WHERE DOC_NO = T_DOC_NO AND CUST_KP_NO = T_CUST_KP_NO;

            INSERT INTO MES4.R_MRB_REJECT (PLANT,
                                           DOC_NO,
                                           CUST_KP_NO,
                                           CUST_CODE,
                                           MFR_KP_NO,
                                           MFR_CODE,
                                           REJECT_QTY,
                                           REJECT_REASON,
                                           WORK_FLAG,
                                           WORK_TIME,
                                           EMP_NO)
                 VALUES (T_PLANT,
                         T_DOC_NO,
                         T_CUST_KP_NO,
                         T_CUST_NAME,
                         T_MFR_KP_NO,
                         T_MFR_CODE,
                         T_QTY,
                         T_WAIVE_REASON,
                         T_MRB_FLAG,
                         SYSDATE,
                         T_EMP_NO);
        ELSIF T_COUNT_QTY > T_MOVE_QTY
        THEN
            RES := 'THE QTY IS TOO LARGE.';
            RAISE T_EXIT;
        ELSE
            UPDATE MES4.R_MRB
               SET MFR_KP_NO = T_MFR_KP_NO,
                   CUST_CODE = T_CUST_NAME,
                   MFR_CODE = T_MFR_CODE
             WHERE DOC_NO = T_DOC_NO AND CUST_KP_NO = T_CUST_KP_NO;

            INSERT INTO MES4.R_MRB_REJECT (PLANT,
                                           DOC_NO,
                                           CUST_KP_NO,
                                           CUST_CODE,
                                           MFR_KP_NO,
                                           MFR_CODE,
                                           REJECT_QTY,
                                           REJECT_REASON,
                                           WORK_FLAG,
                                           WORK_TIME,
                                           EMP_NO)
                 VALUES (T_PLANT,
                         T_DOC_NO,
                         T_CUST_KP_NO,
                         T_CUST_NAME,
                         T_MFR_KP_NO,
                         T_MFR_CODE,
                         T_QTY,
                         T_WAIVE_REASON,
                         T_MRB_FLAG,
                         SYSDATE,
                         T_EMP_NO);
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
               'EXCEPTION MES1.IQC_MRB_WAIVE:'
            || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
        ROLLBACK;
END;
/
