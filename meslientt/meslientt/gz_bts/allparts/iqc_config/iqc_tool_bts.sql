CREATE OR REPLACE PROCEDURE MES1.MES_IQC_TOOL_BTS (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     CLOB,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Created by Tuan Tran 2024/05/15-------------------------
    T_IN_DATA          JSON;
    T_COUNT            NUMBER;
    T_DOC_NO           VARCHAR2 (20);
    T_CUST_KP_NO       VARCHAR2 (20);
    T_QUALIFY_STATUS   VARCHAR2 (20);
    T_ROHS_STATUS      VARCHAR2 (20);
    T_EMP_NO           VARCHAR2 (20);
    T_EXIT             EXCEPTION;
BEGIN
    RES := 'NG';
    T_IN_DATA := JSON (IN_DATA);

    OPEN RES_TABLE FOR SELECT 'NO TABLE RETURN' MESSAGE FROM DUAL;

    IF IN_EVENT = 'CHECK_DATA'
    THEN
        T_CUST_KP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'CUST_KP_NO');
        T_DOC_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'DOC_NO');

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_GRN A, MES1.C_MFR_CONFIG B, MES1.C_ROHS_AGILE_KP C
         WHERE     A.CUST_KP_NO = T_CUST_KP_NO
               AND A.DOC_NO = T_DOC_NO
               AND A.MFR_CODE = B.MFR_CODE
               AND A.MFR_KP_NO = C.MFR_KP_NO;

        IF T_COUNT = 0
        THEN
            RES := 'CUST_KP_NO OR DOC_NO DOES NOT EXIST.';
            RAISE T_EXIT;
        END IF;

        OPEN RES_TABLE FOR
            SELECT A.DOC_NO,
                   A.CUST_KP_NO,
                   A.MFR_CODE,
                   A.MFR_KP_NO,
                   B.MFR_NAME,
                   C.QUALIFY_STATUS,
                   C.ROHS_STATUS,
                   C.EDIT_TIME
              FROM MES4.R_GRN A, MES1.C_MFR_CONFIG B, MES1.C_ROHS_AGILE_KP C
             WHERE     A.CUST_KP_NO = T_CUST_KP_NO
                   AND A.DOC_NO = T_DOC_NO
                   AND A.MFR_CODE = B.MFR_CODE
                   AND A.MFR_KP_NO = C.MFR_KP_NO;
    ELSIF IN_EVENT = 'FIX_MFR_NAME'
    THEN
        T_CUST_KP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'CUST_KP_NO');
        T_DOC_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'DOC_NO');

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_GRN
         WHERE CUST_KP_NO = T_CUST_KP_NO AND DOC_NO = T_DOC_NO;

        IF T_COUNT = 0
        THEN
            RES := 'CUST_KP_NO OR DOC_NO DOES NOT EXIST.';
            RAISE T_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES1.C_MFR_CONFIG
         WHERE MFR_CODE =
               (SELECT MFR_CODE
                  FROM MES4.R_GRN
                 WHERE CUST_KP_NO = T_CUST_KP_NO AND DOC_NO = T_DOC_NO);

        IF T_COUNT > 0
        THEN
            RES := 'THIS CUST_KP_NO ALREADY HAS MFR_NAME.';
            RAISE T_EXIT;
        END IF;

        -- SELECT COUNT (*)
        --   INTO T_COUNT
        --   FROM MES1.C_MFR_CONFIG@SHBTSAPS
        --  WHERE MFR_CODE =
        --        (SELECT MFR_CODE
        --           FROM MES4.R_GRN
        --          WHERE CUST_KP_NO = T_CUST_KP_NO AND DOC_NO = T_DOC_NO);

        -- IF T_COUNT > 0
        -- THEN
        --     INSERT INTO MES1.C_MFR_CONFIG
        --         SELECT *
        --           FROM MES1.C_MFR_CONFIG@SHBTSAPS
        --          WHERE MFR_CODE =
        --                (SELECT MFR_CODE
        --                   FROM MES4.R_GRN
        --                  WHERE     CUST_KP_NO = T_CUST_KP_NO
        --                        AND DOC_NO = T_DOC_NO);
        -- ELSE
        --     RES := 'NO MFR_NAME DATA.';
        --     RAISE T_EXIT;
        -- END IF;

        RES := 'NO MFR_NAME DATA.';
        RAISE T_EXIT;
    ELSIF IN_EVENT = 'FIX_ROHS_QUALIFICATION'
    THEN
        T_CUST_KP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'CUST_KP_NO');
        T_DOC_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'DOC_NO');

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_GRN
         WHERE CUST_KP_NO = T_CUST_KP_NO AND DOC_NO = T_DOC_NO;

        IF T_COUNT = 0
        THEN
            RES := 'CUST_KP_NO OR DOC_NO DOES NOT EXIST.';
            RAISE T_EXIT;
        END IF;

        -- SELECT COUNT (*)
        --   INTO T_COUNT
        --   FROM MES1.C_ROHS_AGILE_KP
        --  WHERE     MFR_KP_NO =
        --            (SELECT MFR_KP_NO
        --               FROM MES4.R_GRN
        --              WHERE CUST_KP_NO = T_CUST_KP_NO AND DOC_NO = T_DOC_NO)
        --        AND CUST_KP_NO = T_CUST_KP_NO;

        -- IF T_COUNT > 0
        -- THEN
        --       SELECT COUNT (*)
        --         INTO T_COUNT
        --         FROM MES1.C_ROHS_AGILE_KP
        --        WHERE     MFR_KP_NO =
        --                  (SELECT MFR_KP_NO
        --                     FROM MES4.R_GRN
        --                    WHERE     CUST_KP_NO = T_CUST_KP_NO
        --                          AND DOC_NO = T_DOC_NO)
        --              AND CUST_KP_NO = T_CUST_KP_NO
        --              AND (QUALIFY_STATUS IS NULL OR ROHS_STATUS IS NULL)
        --              AND ROWNUM = 1
        --     ORDER BY CUST_KP_NO DESC;

        --     IF T_COUNT > 0
        --     THEN
        --           SELECT QUALIFY_STATUS, ROHS_STATUS
        --             INTO T_QUALIFY_STATUS, T_ROHS_STATUS
        --             FROM MES1.C_ROHS_AGILE_KP@SHBTSAPS
        --            WHERE     MFR_KP_NO =
        --                      (SELECT MFR_KP_NO
        --                         FROM MES4.R_GRN
        --                        WHERE     CUST_KP_NO = '1431794'
        --                              AND DOC_NO = '5065337260')
        --                  AND CUST_KP_NO = '1431794'
        --                  AND ROWNUM = 1
        --         ORDER BY MFR_KP_NO DESC;

        --           SELECT COUNT (*)
        --             INTO T_COUNT
        --             FROM MES1.C_ROHS_AGILE_KP
        --            WHERE     MFR_KP_NO =
        --                      (SELECT MFR_KP_NO
        --                         FROM MES4.R_GRN
        --                        WHERE     CUST_KP_NO = T_CUST_KP_NO
        --                              AND DOC_NO = T_DOC_NO)
        --                  AND CUST_KP_NO = T_CUST_KP_NO
        --                  AND QUALIFY_STATUS IS NULL
        --                  AND ROWNUM = 1
        --         ORDER BY CUST_KP_NO DESC;

        --         IF T_COUNT > 0
        --         THEN
        --             UPDATE MES1.C_ROHS_AGILE_KP
        --                SET QUALIFY_STATUS = T_QUALIFY_STATUS
        --              WHERE     MFR_KP_NO =
        --                        (SELECT MFR_KP_NO
        --                           FROM MES4.R_GRN
        --                          WHERE     CUST_KP_NO = T_CUST_KP_NO
        --                                AND DOC_NO = T_DOC_NO)
        --                    AND CUST_KP_NO = T_CUST_KP_NO
        --                    AND QUALIFY_STATUS IS NULL
        --                    AND ROWNUM = 1;
        --         END IF;

        --           SELECT COUNT (*)
        --             INTO T_COUNT
        --             FROM MES1.C_ROHS_AGILE_KP
        --            WHERE     MFR_KP_NO =
        --                      (SELECT MFR_KP_NO
        --                         FROM MES4.R_GRN
        --                        WHERE     CUST_KP_NO = T_CUST_KP_NO
        --                              AND DOC_NO = T_DOC_NO)
        --                  AND CUST_KP_NO = T_CUST_KP_NO
        --                  AND ROHS_STATUS IS NULL
        --                  AND ROWNUM = 1
        --         ORDER BY CUST_KP_NO DESC;

        --         IF T_COUNT > 0
        --         THEN
        --             UPDATE MES1.C_ROHS_AGILE_KP
        --                SET ROHS_STATUS = T_ROHS_STATUS
        --              WHERE     MFR_KP_NO =
        --                        (SELECT MFR_KP_NO
        --                           FROM MES4.R_GRN
        --                          WHERE     CUST_KP_NO = T_CUST_KP_NO
        --                                AND DOC_NO = T_DOC_NO)
        --                    AND CUST_KP_NO = T_CUST_KP_NO
        --                    AND ROHS_STATUS IS NULL
        --                    AND ROWNUM = 1;
        --         END IF;
        --     ELSE
        --         RES := 'THIS CUST_KP_NO ALREADY HAS ROHS DATA.';
        --         RAISE T_EXIT;
        --     END IF;
        -- ELSE
        --     SELECT COUNT (*)
        --       INTO T_COUNT
        --       FROM MES1.C_ROHS_AGILE_KP@SHBTSAPS
        --      WHERE     MFR_KP_NO =
        --                (SELECT MFR_KP_NO
        --                   FROM MES4.R_GRN
        --                  WHERE     CUST_KP_NO = T_CUST_KP_NO
        --                        AND DOC_NO = T_DOC_NO)
        --            AND CUST_KP_NO = T_CUST_KP_NO;

        --     IF T_COUNT = 0
        --     THEN
        --         RES := 'NO ROHS DATA.';
        --         RAISE T_EXIT;
        --     ELSE
        --         INSERT INTO MES1.C_ROHS_AGILE_KP
        --             SELECT *
        --               FROM MES1.C_ROHS_AGILE_KP@SHBTSAPS
        --              WHERE     MFR_KP_NO =
        --                        (SELECT MFR_KP_NO
        --                           FROM MES4.R_GRN
        --                          WHERE     CUST_KP_NO = T_CUST_KP_NO
        --                                AND DOC_NO = T_DOC_NO)
        --                    AND CUST_KP_NO = T_CUST_KP_NO;
        --     END IF;
        --     RES := 'NO ROHS DATA.';
        --     RAISE T_EXIT;
        -- END IF;

        RES := 'PLEASE CONTACT AGILE FOR PROCESSING.';
        RAISE T_EXIT;
    ELSIF IN_EVENT = 'FIX_C6'
    THEN
        T_CUST_KP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'CUST_KP_NO');
        T_DOC_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'DOC_NO');
        T_EMP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'EMP_NO');

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_GRN
         WHERE CUST_KP_NO = T_CUST_KP_NO AND DOC_NO = T_DOC_NO;

        IF T_COUNT = 0
        THEN
            RES := 'CUST_KP_NO OR DOC_NO DOES NOT EXIST.';
            RAISE T_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES1.C_ROHS_LIMIT_KP
         WHERE CUST_KP_NO = T_CUST_KP_NO;

        IF T_COUNT > 0
        THEN
            SELECT COUNT (*)
              INTO T_COUNT
              FROM MES1.C_ROHS_LIMIT_KP
             WHERE CUST_KP_NO = T_CUST_KP_NO AND LIMIT_STATUS <> 'C6';

            IF T_COUNT > 0
            THEN
                UPDATE MES1.C_ROHS_LIMIT_KP
                   SET LIMIT_STATUS = 'C6'
                 WHERE CUST_KP_NO = T_CUST_KP_NO;
            ELSE
                RES := 'THIS CUST_KP_NO ALREADY HAS LIMIT_STATUS = C6.';
                RAISE T_EXIT;
            END IF;
        ELSE
            -- SELECT COUNT (*)
            --   INTO T_COUNT
            --   FROM MES1.C_ROHS_LIMIT_KP@SHBTSAPS
            --  WHERE CUST_KP_NO = T_CUST_KP_NO;

            -- IF T_COUNT > 0
            -- THEN
            --     INSERT INTO MES1.C_ROHS_LIMIT_KP
            --         SELECT *
            --           FROM MES1.C_ROHS_LIMIT_KP@SHBTSAPS
            --          WHERE CUST_KP_NO = T_CUST_KP_NO;
            -- ELSE
            --     INSERT INTO MES1.C_ROHS_LIMIT_KP (CUST_KP_NO,
            --                                       LIMIT_STATUS,
            --                                       UPDATE_TIME,
            --                                       EDIT_TIME,
            --                                       EDIT_EMP,
            --                                       VERSION)
            --          VALUES (T_CUST_KP_NO,
            --                  'C6',
            --                  SYSDATE,
            --                  SYSDATE,
            --                  T_EMP_NO,
            --                  'A0');
            -- END IF;

            INSERT INTO MES1.C_ROHS_LIMIT_KP (CUST_KP_NO,
                                              LIMIT_STATUS,
                                              UPDATE_TIME,
                                              EDIT_TIME,
                                              EDIT_EMP,
                                              VERSION)
                 VALUES (T_CUST_KP_NO,
                         'C6',
                         SYSDATE,
                         SYSDATE,
                         T_EMP_NO,
                         'A0');
        END IF;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES1.C_ROHS_LIMIT_KP
         WHERE CUST_KP_NO = T_CUST_KP_NO AND LIMIT_STATUS = 'C6';

        IF T_COUNT = 0
        THEN
            RES := 'FIX_C6 FAILED.';
            RAISE T_EXIT;
        END IF;

        OPEN RES_TABLE FOR SELECT *
                             FROM MES1.C_ROHS_LIMIT_KP
                            WHERE CUST_KP_NO = T_CUST_KP_NO;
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
               'EXCEPTION MES1.MES_IQC_TOOL_BTS:'
            || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
        ROLLBACK;
END;
/
