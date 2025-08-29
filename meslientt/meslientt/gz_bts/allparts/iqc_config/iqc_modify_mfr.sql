CREATE OR REPLACE PROCEDURE MES1.IQC_MODIFY_MFR (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     CLOB,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Created by Tuan Tran 2024/06/20------------------------
    T_IN_DATA         JSON;
    T_COUNT           NUMBER;
    T_DOC_NO          VARCHAR2 (20);
    T_MULTI_FLAG      VARCHAR2 (1);
    T_MFR_KP_NO       MES4.R_WHS.MFR_KP_NO%TYPE;
    T_MFR_CODE        MES4.R_WHS.MFR_CODE%TYPE;
    T_CUST_KP_NO      MES4.R_WHS.CUST_KP_NO%TYPE;
    T_VENDOR_CODE     MES4.R_WHS.VENDOR_CODE%TYPE;
    T_MFR_KP_NO_OLD   MES4.R_WHS.MFR_KP_NO%TYPE;
    T_MFR_CODE_OLD    MES4.R_WHS.MFR_CODE%TYPE;
    T_EXIT            EXCEPTION;
BEGIN
    RES := 'NG';
    T_IN_DATA := JSON (IN_DATA);

    OPEN RES_TABLE FOR SELECT 'NO TABLE RETURN' MESSAGE FROM DUAL;

    IF IN_EVENT = 'GET_DOCNO_DATA'
    THEN
        T_DOC_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'DOC_NO');

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_WHS
         WHERE DOC_NO = T_DOC_NO;

        IF T_COUNT = 0
        THEN
            RES := 'DOC_NO DOES NOT EXIST.';
            RAISE T_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_WHS
         WHERE DOC_NO IN
                   (SELECT WHS_DOC_NO
                      FROM MES4.R_DOC_NO
                     WHERE DOC_NO IN
                               (SELECT DOC_NO
                                  FROM MES4.R_DOC_NO
                                 WHERE    WHS_DOC_NO = T_DOC_NO
                                       OR DOC_NO = T_DOC_NO));

        IF T_COUNT = 0
        THEN
            SELECT COUNT (*)
              INTO T_COUNT
              FROM MES4.R_WHS
             WHERE DOC_NO = T_DOC_NO AND WORK_TIME IS NOT NULL;

            IF T_COUNT > 0
            THEN
                RES := 'THE DOC_NO IS FINISHED, CANNOT BE MODIFIED.';
                RAISE T_EXIT;
            ELSE
                T_MULTI_FLAG := '0';
            END IF;
        ELSE
            T_MULTI_FLAG := '1';
        END IF;

        SELECT MFR_KP_NO, MFR_CODE
          INTO T_MFR_KP_NO, T_MFR_CODE
          FROM MES4.R_WHS
         WHERE DOC_NO = T_DOC_NO;

        IF T_MULTI_FLAG = '0' AND T_MFR_KP_NO = 'N' AND T_MFR_CODE = 'N'
        THEN
            OPEN RES_TABLE FOR SELECT 'N'     VENDOR_CODE,
                                      'N'     MFR_KP_NO,
                                      'N'     MFR_CODE,
                                      'N'     MFR_NAME,
                                      CUST_KP_NO
                                 FROM MES4.R_WHS
                                WHERE DOC_NO = T_DOC_NO;
        ELSE
            SELECT COUNT (*)
              INTO T_COUNT
              FROM MES4.R_WHS WHS, MES1.C_MFR_CONFIG MFR
             WHERE WHS.MFR_CODE = MFR.MFR_CODE AND WHS.DOC_NO = T_DOC_NO;

            IF T_COUNT > 0
            THEN
                OPEN RES_TABLE FOR
                    SELECT WHS.DOC_NO,
                           WHS.MFR_KP_NO,
                           WHS.MFR_CODE,
                           WHS.CUST_KP_NO,
                           MFR.MFR_NAME
                      FROM MES4.R_WHS WHS, MES1.C_MFR_CONFIG MFR
                     WHERE     WHS.MFR_CODE = MFR.MFR_CODE
                           AND WHS.DOC_NO = T_DOC_NO;
            ELSE
                SELECT COUNT (*)
                  INTO T_COUNT
                  FROM MES4.R_WHS WHS
                 WHERE WHS.DOC_NO = T_DOC_NO;

                IF T_COUNT > 0
                THEN
                    OPEN RES_TABLE FOR SELECT WHS.DOC_NO,
                                              WHS.MFR_KP_NO,
                                              WHS.MFR_CODE,
                                              WHS.CUST_KP_NO,
                                              ''     MFR_NAME
                                         FROM MES4.R_WHS WHS
                                        WHERE WHS.DOC_NO = T_DOC_NO;
                ELSE
                    RES := 'DATA ERROR. PLEASE CHECK!';
                    RAISE T_EXIT;
                END IF;
            END IF;
        END IF;
    ELSIF IN_EVENT = 'GET_CMB_MFR_KP_NO'
    THEN
        T_CUST_KP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'CUST_KP_NO');

        OPEN RES_TABLE FOR SELECT DISTINCT MFR_KP_NO
                             FROM MES1.C_MFR_KP_RELATION
                            WHERE CUST_KP_NO = T_CUST_KP_NO;
    ELSIF IN_EVENT = 'GET_CMB_MFR_CODE'
    THEN
        T_CUST_KP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'CUST_KP_NO');
        T_MFR_KP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'MFR_KP_NO');

        OPEN RES_TABLE FOR
            SELECT DISTINCT MFR_CODE
              FROM MES1.C_MFR_KP_RELATION
             WHERE MFR_KP_NO = T_MFR_KP_NO AND CUST_KP_NO = T_CUST_KP_NO;
    ELSIF IN_EVENT = 'GET_MFR_NAME'
    THEN
        T_MFR_CODE := JSON_EXT.GET_STRING (T_IN_DATA, 'MFR_CODE');

        OPEN RES_TABLE FOR SELECT DISTINCT MFR_NAME
                             FROM MES1.C_MFR_CONFIG
                            WHERE MFR_CODE = T_MFR_CODE;
    ELSIF IN_EVENT = 'MODIFY_MFR'
    THEN
        T_DOC_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'DOC_NO');
        T_CUST_KP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'CUST_KP_NO');
        T_MFR_KP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'MFR_KP_NO');
        T_MFR_CODE := JSON_EXT.GET_STRING (T_IN_DATA, 'MFR_CODE');
        T_VENDOR_CODE := JSON_EXT.GET_STRING (T_IN_DATA, 'VENDOR_CODE');

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_WHS
         WHERE DOC_NO = T_DOC_NO;

        IF T_COUNT = 0
        THEN
            RES := 'DOC_NO DOES NOT EXIST.';
            RAISE T_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES1.C_CUST_KP_INSPECTION
         WHERE MFR_KP_NO = T_MFR_KP_NO AND CUST_KP_NO = T_CUST_KP_NO;

        IF T_COUNT = 0
        THEN
            SELECT COUNT (*)
              INTO T_COUNT
              FROM MES1.C_CUST_KP_INSPECTION
             WHERE CUST_KP_NO = T_CUST_KP_NO AND MATERIAL_TYPE = 'PCB';

            IF T_COUNT = 0
            THEN
                RES :=
                    'SQE HAS NOT SET MATERIAL DIMENSIONS ON ALLPARTS WEB, PLEASE CHECK.';
                RAISE T_EXIT;
            END IF;
        END IF;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_WHS
         WHERE DOC_NO IN
                   (SELECT WHS_DOC_NO
                      FROM MES4.R_DOC_NO
                     WHERE DOC_NO IN
                               (SELECT DOC_NO
                                  FROM MES4.R_DOC_NO
                                 WHERE    WHS_DOC_NO = T_DOC_NO
                                       OR DOC_NO = T_DOC_NO));

        IF T_COUNT = 0
        THEN
            SELECT COUNT (*)
              INTO T_COUNT
              FROM MES4.R_WHS
             WHERE DOC_NO = T_DOC_NO AND WORK_TIME IS NOT NULL;

            IF T_COUNT > 0
            THEN
                RES := 'THE DOC_NO IS FINISHED, CANNOT BE MODIFIED.';
                RAISE T_EXIT;
            ELSE
                T_MULTI_FLAG := '0';
            END IF;
        ELSE
            T_MULTI_FLAG := '1';
        END IF;

        SELECT MFR_KP_NO, MFR_CODE
          INTO T_MFR_KP_NO_OLD, T_MFR_CODE_OLD
          FROM MES4.R_WHS
         WHERE DOC_NO = T_DOC_NO;

        IF     T_MULTI_FLAG = '0'
           AND T_MFR_KP_NO_OLD = 'N'
           AND T_MFR_CODE_OLD = 'N'
        THEN
            IF T_VENDOR_CODE IS NULL
            THEN
                RES := 'VENDOR_CODE IS NULL, PLEASE CHECK.';
                RAISE T_EXIT;
            END IF;

            UPDATE MES4.R_WHS
               SET MFR_KP_NO = T_MFR_KP_NO,
                   MFR_CODE = T_MFR_CODE,
                   VENDOR_CODE = T_VENDOR_CODE
             WHERE DOC_NO = T_DOC_NO;

            UPDATE MES4.R_GRN
               SET MFR_KP_NO = T_MFR_KP_NO,
                   MFR_CODE = T_MFR_CODE,
                   VENDOR_CODE = T_VENDOR_CODE
             WHERE DOC_NO = T_DOC_NO;
        ELSIF T_MULTI_FLAG = '1'
        THEN
            UPDATE MES4.R_WHS
               SET MFR_KP_NO = T_MFR_KP_NO, MFR_CODE = T_MFR_CODE
             WHERE DOC_NO IN
                       (SELECT WHS_DOC_NO
                          FROM MES4.R_DOC_NO
                         WHERE DOC_NO IN
                                   (SELECT DOC_NO
                                      FROM MES4.R_DOC_NO
                                     WHERE    WHS_DOC_NO = T_DOC_NO
                                           OR DOC_NO = T_DOC_NO)
                        UNION
                        SELECT DOC_NO
                          FROM MES4.R_GRN
                         WHERE DOC_NO = T_DOC_NO);

            UPDATE MES4.R_GRN
               SET MFR_KP_NO = T_MFR_KP_NO, MFR_CODE = T_MFR_CODE
             WHERE DOC_NO IN
                       (SELECT WHS_DOC_NO
                          FROM MES4.R_DOC_NO
                         WHERE DOC_NO IN
                                   (SELECT DOC_NO
                                      FROM MES4.R_DOC_NO
                                     WHERE    WHS_DOC_NO = T_DOC_NO
                                           OR DOC_NO = T_DOC_NO)
                        UNION
                        SELECT DOC_NO
                          FROM MES4.R_GRN
                         WHERE DOC_NO = T_DOC_NO);

            UPDATE MES4.R_WHS
               SET MFR_KP_NO = T_MFR_KP_NO, MFR_CODE = T_MFR_CODE
             WHERE DOC_NO = T_DOC_NO;

            UPDATE MES4.R_GRN
               SET MFR_KP_NO = T_MFR_KP_NO, MFR_CODE = T_MFR_CODE
             WHERE DOC_NO = T_DOC_NO;
        ELSE
            UPDATE MES4.R_WHS
               SET MFR_KP_NO = T_MFR_KP_NO, MFR_CODE = T_MFR_CODE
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
               'EXCEPTION MES1.IQC_MODIFY_MFR:'
            || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
        ROLLBACK;
END;
/
