CREATE OR REPLACE PROCEDURE MES1.IQC_CHECK_BY_DOCNO (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     CLOB,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Created by Tuan Tran 2023/12/15-------------------------
    T_IN_DATA        JSON;
    T_COUNT          NUMBER;
    T_TR_SN_QTY      NUMBER;
    T_CHECKED_QTY    NUMBER;
    T_WRONG_QTY      NUMBER;
    T_REMAIN_QTY     NUMBER;
    T_DOC_NO         VARCHAR2 (50);
    T_TR_SN          MES4.R_TR_SN.TR_SN%TYPE;
    T_CUST_KP_NO     MES4.R_TR_SN.CUST_KP_NO%TYPE;
    T_EMP_NO         MES4.R_TR_SN.EMP_NO%TYPE;
    T_EMP_NAME       MES1.C_EMP.EMP_NAME%TYPE;
    T_WRONG_REASON   MES4.R_IQC_CHECK.WRONG_REASON%TYPE;
    T_GRN_EVENT      MES4.R_GRN.GRN_EVENT%TYPE;
    T_ACTION_DESC    MES4.R_MES_LOG.ACTION_DESC%TYPE;
    T_IP_CLIENT      VARCHAR2 (50 BYTE);
    T_START_DATE     VARCHAR2 (20);
    T_END_DATE       VARCHAR2 (20);
    T_FLAG           VARCHAR2 (20);
    T_AQL            VARCHAR2 (10);
    T_EXIT           EXCEPTION;
BEGIN
    RES := 'NG';
    T_IN_DATA := JSON (IN_DATA);

    OPEN RES_TABLE FOR SELECT 'NO TABLE RETURN' MESSAGE FROM DUAL;

    IF IN_EVENT = 'GET_DATA'
    THEN
        T_TR_SN := JSON_EXT.GET_STRING (T_IN_DATA, 'TR_SN');

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_IQC_CHECK
         WHERE TR_SN = T_TR_SN AND ISWRONG = 'N';

        IF T_COUNT > 0
        THEN
            RES := 'THIS TR_SN HAS ALREADY CHECKED.';
            RAISE T_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_WHS
         WHERE DOC_NO IN (SELECT DOC_NO
                            FROM MES4.R_TR_SN
                           WHERE TR_SN = T_TR_SN);

        IF T_COUNT = 0
        THEN
            RES := 'THIS TR_SN IS WRONG OR THERE IS NO PRINTED DATA.';
            RAISE T_EXIT;
        END IF;

        OPEN RES_TABLE FOR SELECT A.DOC_NO,
                                  A.CUST_KP_NO      AS PN,
                                  A.MFR_KP_NO       AS MPN,
                                  A.VENDOR_CODE     AS VENDOR,
                                  B.DATE_CODE       AS DC,
                                  B.LOT_CODE        AS LC,
                                  B.QTY
                             FROM MES4.R_WHS A, MES4.R_TR_SN B
                            WHERE A.DOC_NO = B.DOC_NO AND B.TR_SN = T_TR_SN;
    ELSIF IN_EVENT = 'GET_QTY'
    THEN
        T_DOC_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'DOC_NO');

        SELECT COUNT (*)
          INTO T_TR_SN_QTY
          FROM MES4.R_TR_SN
         WHERE DOC_NO = T_DOC_NO;

        SELECT COUNT (*)
          INTO T_CHECKED_QTY
          FROM MES4.R_IQC_CHECK
         WHERE DOC_NO = T_DOC_NO AND ISWRONG = 'N';

        SELECT COUNT (*)
          INTO T_WRONG_QTY
          FROM MES4.R_IQC_CHECK
         WHERE DOC_NO = T_DOC_NO AND ISWRONG = 'Y';

        OPEN RES_TABLE FOR
            SELECT T_TR_SN_QTY       AS TR_SN_QTY,
                   T_CHECKED_QTY     AS CHECKED_QTY,
                   T_WRONG_QTY       AS WRONG_QTY
              FROM DUAL;
    ELSIF IN_EVENT = 'CONFIRM_CORRECT'
    THEN
        T_TR_SN := JSON_EXT.GET_STRING (T_IN_DATA, 'TR_SN');
        T_DOC_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'DOC_NO');
        T_CUST_KP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'CUST_KP_NO');
        T_REMAIN_QTY := JSON_EXT.GET_STRING (T_IN_DATA, 'REMAIN_QTY');
        T_AQL := JSON_EXT.GET_STRING (T_IN_DATA, 'AQL');
        T_FLAG := JSON_EXT.GET_STRING (T_IN_DATA, 'FLAG');
        T_WRONG_REASON := JSON_EXT.GET_STRING (T_IN_DATA, 'WRONG_REASON');
        T_EMP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'LOGIN_EMP');

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_TR_SN
         WHERE DOC_NO = T_DOC_NO AND EMP_NO = T_EMP_NO;

        IF T_COUNT > 0
        THEN
            RES :=
                'THE LOGIN ACCOUNT IS THE SAME AS THE IQC_LABEL ACCOUNT. PLEASE LOGIN WITH ANOTHER ACCOUNT.';
            RAISE T_EXIT;
        END IF;

        IF T_REMAIN_QTY > 1
        THEN
            SELECT EMP_NAME
              INTO T_EMP_NAME
              FROM MES1.C_EMP
             WHERE EMP_NO = T_EMP_NO AND ROWNUM = 1;

            INSERT INTO MES4.R_IQC_CHECK (TR_SN,
                                          DOC_NO,
                                          CUST_KP_NO,
                                          EMPNO,
                                          EMPNAME,
                                          WORK_TIME,
                                          AQL,
                                          ISWRONG,
                                          WRONG_REASON)
                 VALUES (T_TR_SN,
                         T_DOC_NO,
                         T_CUST_KP_NO,
                         T_EMP_NO,
                         T_EMP_NAME,
                         SYSDATE,
                         T_AQL,
                         T_FLAG,
                         T_WRONG_REASON);
        ELSIF T_REMAIN_QTY = 1
        THEN
            SELECT COUNT (*)
              INTO T_COUNT
              FROM MES4.R_WHS
             WHERE DOC_NO = T_DOC_NO AND RECEIVE_QTY = ACCEPT_QTY;

            IF T_COUNT > 0
            THEN
                INSERT INTO MES4.R_IQC_CHECK (TR_SN,
                                              DOC_NO,
                                              CUST_KP_NO,
                                              EMPNO,
                                              EMPNAME,
                                              WORK_TIME,
                                              AQL,
                                              ISWRONG,
                                              WRONG_REASON)
                     VALUES (T_TR_SN,
                             T_DOC_NO,
                             T_CUST_KP_NO,
                             T_EMP_NO,
                             T_EMP_NAME,
                             SYSDATE,
                             T_AQL,
                             T_FLAG,
                             T_WRONG_REASON);

                SELECT COUNT (*)
                  INTO T_COUNT
                  FROM MES4.R_DOC_NO
                 WHERE DOC_NO = T_DOC_NO;

                IF T_COUNT > 0
                THEN
                    UPDATE MES4.R_GRN
                       SET GRN_EVENT = 'WHS_STOCKIN'
                     WHERE DOC_NO IN (SELECT WHS_DOC_NO
                                        FROM MES4.R_DOC_NO
                                       WHERE DOC_NO = T_DOC_NO);
                END IF;

                UPDATE MES4.R_GRN
                   SET GRN_EVENT = 'WHS_STOCKIN'
                 WHERE DOC_NO = T_DOC_NO;
            ELSE
                RES := 'PRINT ALL LABELS FIRST BEFORE CHECK THE LAST LABEL.';
                RAISE T_EXIT;
            END IF;
        ELSE
            RES := 'THIS DOC_NO HAS ALREADY REACHED THE STANDARD.';
            RAISE T_EXIT;
        END IF;
    ELSIF IN_EVENT = 'CONFIRM_WRONG'
    THEN
        T_TR_SN := JSON_EXT.GET_STRING (T_IN_DATA, 'TR_SN');
        T_DOC_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'DOC_NO');
        T_CUST_KP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'CUST_KP_NO');
        T_AQL := JSON_EXT.GET_STRING (T_IN_DATA, 'AQL');
        T_FLAG := JSON_EXT.GET_STRING (T_IN_DATA, 'FLAG');
        T_WRONG_REASON := JSON_EXT.GET_STRING (T_IN_DATA, 'WRONG_REASON');
        T_EMP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'LOGIN_EMP');

        SELECT EMP_NAME
          INTO T_EMP_NAME
          FROM MES1.C_EMP
         WHERE EMP_NO = T_EMP_NO AND ROWNUM = 1;

        INSERT INTO MES4.R_IQC_CHECK (TR_SN,
                                      DOC_NO,
                                      CUST_KP_NO,
                                      EMPNO,
                                      EMPNAME,
                                      WORK_TIME,
                                      AQL,
                                      ISWRONG,
                                      WRONG_REASON)
             VALUES (T_TR_SN,
                     T_DOC_NO,
                     T_CUST_KP_NO,
                     T_EMP_NO,
                     T_EMP_NAME,
                     SYSDATE,
                     T_AQL,
                     T_FLAG,
                     T_WRONG_REASON);
    ELSIF IN_EVENT = 'SEARCH_DATA'
    THEN
        T_DOC_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'DOC_NO');
        T_START_DATE := JSON_EXT.GET_STRING (T_IN_DATA, 'START_DATE');
        T_END_DATE := JSON_EXT.GET_STRING (T_IN_DATA, 'END_DATE');
        T_FLAG := JSON_EXT.GET_STRING (T_IN_DATA, 'SEARCH_FLAG');

        IF T_FLAG = 'SEARCH_BY_DOCNO'
        THEN
            SELECT COUNT (*)
              INTO T_COUNT
              FROM MES4.R_IQC_CHECK
             WHERE DOC_NO = T_DOC_NO;

            IF T_COUNT = 0
            THEN
                RES := 'NO DATA (' || T_DOC_NO || ').';
                RAISE T_EXIT;
            END IF;

            OPEN RES_TABLE FOR   SELECT *
                                   FROM MES4.R_IQC_CHECK
                                  WHERE DOC_NO = T_DOC_NO
                               ORDER BY WORK_TIME DESC;
        ELSE
            SELECT COUNT (*)
              INTO T_COUNT
              FROM MES4.R_IQC_CHECK
             WHERE TO_CHAR (WORK_TIME, 'YYYYMMDD') BETWEEN T_START_DATE
                                                       AND T_END_DATE;

            IF T_COUNT = 0
            THEN
                RES := 'NO DATA FOR THIS DATE.';
                RAISE T_EXIT;
            END IF;

            OPEN RES_TABLE FOR
                  SELECT *
                    FROM MES4.R_IQC_CHECK
                   WHERE TO_CHAR (WORK_TIME, 'YYYYMMDD') BETWEEN T_START_DATE
                                                             AND T_END_DATE
                ORDER BY WORK_TIME DESC;
        END IF;
    ELSIF IN_EVENT = 'HISTORY_SKIP_STATION'
    THEN
        T_DOC_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'DOC_NO');

        IF T_DOC_NO <> 'NULL'
        THEN
            OPEN RES_TABLE FOR
                  SELECT EMP_NO,
                         IP_CLIENT,
                         ACTION_TYPE,
                         ACTION_DESC     AS DOC_NO,
                         TIME
                    FROM MES4.R_MES_LOG
                   WHERE     PRG_NAME = 'IQC_CHECK_BY_DOCNO'
                         AND ACTION_TYPE = 'PASS_STATION'
                         AND ACTION_DESC LIKE '%' || T_DOC_NO || '%'
                ORDER BY TIME DESC;
        ELSE
            OPEN RES_TABLE FOR
                  SELECT EMP_NO,
                         IP_CLIENT,
                         ACTION_TYPE,
                         ACTION_DESC     AS DOC_NO,
                         TIME
                    FROM MES4.R_MES_LOG
                   WHERE     PRG_NAME = 'IQC_CHECK_BY_DOCNO'
                         AND ACTION_TYPE = 'PASS_STATION'
                ORDER BY TIME DESC;
        END IF;
    ELSIF IN_EVENT = 'CHECK_PERMISSION'
    THEN
        T_EMP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'EMP_NO');

        IF T_EMP_NO NOT IN ('AS', 'V0970303', 'V1049151')
        THEN
            RES := 'EMP_NO HAS NO PASS_STATION PERMISSION.';
            RAISE T_EXIT;
        END IF;
    ELSIF IN_EVENT = 'PASS_STATION'
    THEN
        T_DOC_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'DOC_NO');
        T_EMP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'EMP_NO');
        T_IP_CLIENT := JSON_EXT.GET_STRING (T_IN_DATA, 'IP_CLIENT');

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_GRN
         WHERE DOC_NO = T_DOC_NO;

        IF T_COUNT = 0
        THEN
            RES := 'DOC_NO DOES NOT EXIST.';
            RAISE T_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_WHS
         WHERE DOC_NO = T_DOC_NO AND RECEIVE_QTY = ACCEPT_QTY + REJECT_QTY;

        IF T_COUNT = 0
        THEN
            RES :=
                'DOC_NO DOES NOT EXIST OR RECEIVE_QTY <> (ACCEPT_QTY + REJECT_QTY).';
            RAISE T_EXIT;
        END IF;

        SELECT GRN_EVENT
          INTO T_GRN_EVENT
          FROM MES4.R_GRN
         WHERE DOC_NO = T_DOC_NO AND ROWNUM = 1;

        IF T_GRN_EVENT <> 'IQC_LABEL'
        THEN
            RES :=
                   'DOC_NO IS IN ('
                || T_GRN_EVENT
                || '), NOT IN (IQC_LABEL). PLEASE CHECK.';
            RAISE T_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_DOC_NO
         WHERE DOC_NO = T_DOC_NO;

        T_ACTION_DESC := T_DOC_NO;

        IF T_COUNT > 0
        THEN
            UPDATE MES4.R_GRN
               SET GRN_EVENT = 'WHS_STOCKIN'
             WHERE DOC_NO IN (SELECT WHS_DOC_NO
                                FROM MES4.R_DOC_NO
                               WHERE DOC_NO = T_DOC_NO);


            FOR DOC IN (SELECT WHS_DOC_NO
                          FROM MES4.R_DOC_NO
                         WHERE DOC_NO = T_DOC_NO)
            LOOP
                T_ACTION_DESC := T_ACTION_DESC || ', ' || DOC.WHS_DOC_NO;
            END LOOP;
        END IF;

        UPDATE MES4.R_GRN
           SET GRN_EVENT = 'WHS_STOCKIN'
         WHERE DOC_NO = T_DOC_NO;

        INSERT INTO MES4.R_MES_LOG (EMP_NO,
                                    PRG_NAME,
                                    IP_CLIENT,
                                    ACTION_TYPE,
                                    ACTION_DESC,
                                    TIME)
             VALUES (T_EMP_NO,
                     'IQC_CHECK_BY_DOCNO',
                     T_IP_CLIENT,
                     IN_EVENT,
                     T_ACTION_DESC,
                     SYSDATE);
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
               'EXCEPTION MES1.IQC_CHECK_BY_DOCNO:'
            || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
        ROLLBACK;
END;
/
