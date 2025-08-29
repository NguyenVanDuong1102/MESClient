/* Formatted on 6/9/2025 7:52:32 AM (QP5 v5.391) */
CREATE OR REPLACE PROCEDURE MES1.KIT_COMBINE_WO (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     CLOB,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Create by Nguyen Van Duong 2024/01/11--------------------------
    Q_IN_DATA       JSON;
    Q_ROWID         VARCHAR2 (20 BYTE);
    Q_WO            VARCHAR2 (20 BYTE);
    Q_ADD_WO        VARCHAR2 (20 BYTE);
    Q_V_WO          VARCHAR2 (20 BYTE);
    Q_SEQ_NO        NUMBER;
    Q_MEMO          CLOB;
    Q_LASTEDITDT    VARCHAR2 (50 BYTE);
    Q_LASTEDITBY    VARCHAR2 (20 BYTE);
    Q_COUNT         INT;
    Q_IP_CLIENT     VARCHAR2 (25 BYTE);
    Q_ACTION_DESC   MES4.R_MES_LOG.ACTION_DESC%TYPE;
    Q_ACTION_TYPE   MES4.R_MES_LOG.ACTION_TYPE%TYPE;
    Q_EXIT          EXCEPTION;
BEGIN
    RES := 'NG';
    Q_IN_DATA := JSON (IN_DATA);

    OPEN RES_TABLE FOR SELECT 'NO TABLE RETURN' MESSAGE FROM DUAL;

    IF IN_EVENT = 'FIND_ALL'
    THEN
        OPEN RES_TABLE FOR
              SELECT A.V_WO,
                     A.SEQ_NO,
                     A.T_WO,
                     B.P_NO,
                     B.WO_QTY,
                     ROWIDTOCHAR (A.ROWID)     ACTION
                FROM (SELECT V_WO, SEQ_NO, T_WO
                        FROM MES4.R_V_WO
                       WHERE V_WO IN (SELECT V_WO FROM MES4.R_V_WO)) A,
                     MES4.R_WO_BASE B
               WHERE A.T_WO = B.WO
            ORDER BY A.SEQ_NO;

        RES := 'OK FIND ALL';
    ELSIF IN_EVENT = 'SEARCH_BINDING'
    THEN
        Q_WO := JSON_EXT.GET_STRING (Q_IN_DATA, 'WO');


        SELECT COUNT (*)
          INTO Q_COUNT
          FROM MES4.R_WO_BASE
         WHERE WO = Q_WO;

        IF Q_COUNT = 0
        THEN
            RES := 'The WO IS NOT EXIST';
            RAISE Q_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM MES4.R_V_WO
         WHERE T_WO = Q_WO;

        IF Q_COUNT = 0
        THEN
            OPEN RES_TABLE FOR SELECT ''     V_WO,
                                      ''     SEQ_NO,
                                      B.WO,
                                      B.P_NO,
                                      B.WO_QTY
                                 FROM MES4.R_WO_BASE B
                                WHERE B.WO = Q_WO;
        ELSE
            OPEN RES_TABLE FOR
                  SELECT A.V_WO,
                         A.SEQ_NO,
                         A.T_WO,
                         B.P_NO,
                         B.WO_QTY,
                         ROWIDTOCHAR (A.ROWID)     ACTION
                    FROM (SELECT V_WO, SEQ_NO, T_WO
                            FROM MES4.R_V_WO
                           WHERE V_WO IN (SELECT V_WO
                                            FROM MES4.R_V_WO
                                           WHERE T_WO = Q_WO)) A,
                         MES4.R_WO_BASE B
                   WHERE A.T_WO = B.WO
                ORDER BY A.SEQ_NO;
        END IF;

        RES := 'OK SEARCH_STATION_BINDING';
    ELSIF IN_EVENT = 'CHECK_WO_ADD'
    THEN
        Q_WO := JSON_EXT.GET_STRING (Q_IN_DATA, 'WO');
        Q_ADD_WO := JSON_EXT.GET_STRING (Q_IN_DATA, 'ADD_WO');

        IF Q_WO = Q_ADD_WO
        THEN
            RES := 'WO THE SAME!';
            RAISE Q_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM MES4.R_WO_BASE
         WHERE WO = Q_ADD_WO;

        IF Q_COUNT = 0
        THEN
            RES := 'The WO IS NOT EXIST';
            RAISE Q_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM MES4.R_WO_BASE
         WHERE     WO = Q_ADD_WO
               AND P_NO = (SELECT P_NO
                             FROM MES4.R_WO_BASE
                            WHERE WO = Q_WO);

        IF Q_COUNT = 0
        THEN
            RES := 'WO have different P_NO!';
            RAISE Q_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM MES4.R_V_WO
         WHERE T_WO = Q_ADD_WO;

        IF Q_COUNT > 0
        THEN
            RES := 'WO ' || Q_ADD_WO || ' ALREADY EXIST, PLEASE CHECK!!';
            RAISE Q_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM MES4.R_V_WO
         WHERE T_WO = Q_WO;

        IF Q_COUNT = 0
        THEN
            OPEN RES_TABLE FOR SELECT ''     V_WO,
                                      ''     SEQ_NO,
                                      B.WO,
                                      B.P_NO,
                                      B.WO_QTY
                                 FROM MES4.R_WO_BASE B
                                WHERE B.WO IN (Q_WO, Q_ADD_WO);
        ELSE
            OPEN RES_TABLE FOR
                SELECT A.V_WO,
                       A.SEQ_NO,
                       A.T_WO,
                       B.P_NO,
                       B.WO_QTY,
                       ROWIDTOCHAR (A.ROWID)     ACTION
                  FROM (SELECT V_WO, SEQ_NO, T_WO
                          FROM MES4.R_V_WO
                         WHERE V_WO IN (SELECT V_WO
                                          FROM MES4.R_V_WO
                                         WHERE T_WO = Q_WO)) A,
                       MES4.R_WO_BASE  B
                 WHERE A.T_WO = B.WO
                UNION
                SELECT ''           V_WO,
                       ''           SEQ_NO,
                       Q_ADD_WO     T_WO,
                       B.P_NO,
                       B.WO_QTY,
                       ''           ACTION
                  FROM MES4.R_WO_BASE B
                 WHERE B.WO = Q_ADD_WO;
        END IF;

        RES := 'OK SEARCH_STATION_BINDING';
    ELSIF IN_EVENT = 'CONFIRM'
    THEN
        Q_WO := JSON_EXT.GET_STRING (Q_IN_DATA, 'WO');
        Q_ADD_WO := JSON_EXT.GET_STRING (Q_IN_DATA, 'ADD_WO');
        Q_LASTEDITBY := JSON_EXT.GET_STRING (Q_IN_DATA, 'LASTEDITBY');
        Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');

        IF Q_WO = Q_ADD_WO
        THEN
            RES := 'WO THE SAME!';
            RAISE Q_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM MES4.R_WO_BASE
         WHERE WO = Q_ADD_WO;

        IF Q_COUNT = 0
        THEN
            RES := 'The WO IS NOT EXIST';
            RAISE Q_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM MES4.R_WO_BASE
         WHERE     WO = Q_ADD_WO
               AND P_NO = (SELECT P_NO
                             FROM MES4.R_WO_BASE
                            WHERE WO = Q_WO);

        IF Q_COUNT = 0
        THEN
            RES := 'WO have different P_NO!';
            RAISE Q_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM MES4.R_V_WO
         WHERE T_WO = Q_ADD_WO;

        IF Q_COUNT > 0
        THEN
            RES := 'WO ' || Q_ADD_WO || ' ALREADY EXIST, PLEASE CHECK!!';
            RAISE Q_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM MES4.R_V_WO
         WHERE T_WO = Q_WO;

        IF Q_COUNT = 0
        THEN
            Q_V_WO := 'V' || SUBSTR (Q_WO, 5, 8);

            INSERT INTO MES4.R_V_WO (V_WO,
                                     SEQ_NO,
                                     T_WO,
                                     EDIT_EMP,
                                     EDIT_TIME)
                 VALUES (Q_V_WO,
                         1,
                         Q_WO,
                         Q_LASTEDITBY,
                         SYSDATE);

            INSERT INTO MES4.R_V_WO (V_WO,
                                     SEQ_NO,
                                     T_WO,
                                     EDIT_EMP,
                                     EDIT_TIME)
                 VALUES (Q_V_WO,
                         2,
                         Q_ADD_WO,
                         Q_LASTEDITBY,
                         SYSDATE);
        ELSE
            SELECT V_WO
              INTO Q_V_WO
              FROM MES4.R_V_WO
             WHERE T_WO = Q_WO;

            SELECT MAX (SEQ_NO)
              INTO Q_SEQ_NO
              FROM MES4.R_V_WO
             WHERE V_WO = Q_V_WO;

            INSERT INTO MES4.R_V_WO (V_WO,
                                     SEQ_NO,
                                     T_WO,
                                     EDIT_EMP,
                                     EDIT_TIME)
                 VALUES (Q_V_WO,
                         Q_SEQ_NO + 1,
                         Q_ADD_WO,
                         Q_LASTEDITBY,
                         SYSDATE);
        END IF;



        INSERT INTO MES4.R_MES_LOG (EMP_NO,
                                    PRG_NAME,
                                    IP_CLIENT,
                                    ACTION_TYPE,
                                    ACTION_DESC,
                                    TIME)
                 VALUES (
                            Q_LASTEDITBY,
                            'CLOUD_MES_WEB',
                            Q_IP_CLIENT,
                            'KIT_COMBINE_WO',
                               'ADD '
                            || Q_WO
                            || ' , '
                            || Q_ADD_WO
                            || ' , V_WO '
                            || Q_V_WO,
                            SYSDATE);

        OPEN RES_TABLE FOR   SELECT A.V_WO,
                                    A.SEQ_NO,
                                    A.T_WO,
                                    B.WO_QTY,
                                    ROWIDTOCHAR (A.ROWID)     ACTION
                               FROM MES4.R_V_WO A, MES4.R_WO_BASE B
                              WHERE A.T_WO = B.WO AND A.V_WO = Q_V_WO
                           ORDER BY A.SEQ_NO;

        RES := 'OK UPDATE VIRTUAL WO SUCCESS!! ';
    ELSIF IN_EVENT = 'DELETE'
    THEN
        Q_ROWID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROWID');
        Q_LASTEDITBY := JSON_EXT.GET_STRING (Q_IN_DATA, 'LASTEDITBY');
        Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');

         
       
        SELECT COUNT (*)
          INTO Q_COUNT
          FROM MES4.R_V_WO
         WHERE ROWID = Q_ROWID;
         
        IF Q_COUNT = 0
        THEN
            RES := 'NO DATA';
            RAISE Q_EXIT;
        END IF;

        SELECT V_WO
          INTO Q_V_WO
          FROM MES4.R_V_WO
         WHERE ROWID = Q_ROWID;

        FOR REC IN (SELECT T_WO
                      FROM MES4.R_V_WO
                     WHERE V_WO = Q_V_WO)
        LOOP
            Q_ACTION_DESC := Q_ACTION_DESC || REC.T_WO || ',';
        END LOOP;

        DELETE FROM MES4.R_V_WO
              WHERE V_WO = Q_V_WO;

        INSERT INTO MES4.R_MES_LOG (EMP_NO,
                                    PRG_NAME,
                                    IP_CLIENT,
                                    ACTION_TYPE,
                                    ACTION_DESC,
                                    TIME)
             VALUES (Q_LASTEDITBY,
                     'CLOUD_MES_WEB',
                     Q_IP_CLIENT,
                     'KIT_COMBINE_WO',
                     'V_WO ' || Q_V_WO || ' ,T_WO : ' || Q_ACTION_DESC,
                     SYSDATE);

        RES := 'OK DELETE VIRTUAL WO SUCCESS!! ';
    END IF;


    COMMIT;
EXCEPTION
    WHEN Q_EXIT
    THEN
        ROLLBACK;
    WHEN OTHERS
    THEN
        RES :=
            'EXCEPTION AP.ME_UNLOCK:' || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
        ROLLBACK;

        INSERT INTO MES4.R_ABNORMAL_DATA_T (RISK_LEVEL,
                                            PROGRAM_TYPE,
                                            PROGRAM_NAME,
                                            INPUT_DATA,
                                            DATA_TYPE,
                                            SECTION,
                                            IN_STATION_TIME,
                                            IP_ADDRESS,
                                            ERROR_CODE,
                                            ERROR_DESC,
                                            OWNER,
                                            EMP_NO,
                                            ROWS_EFFECTED,
                                            DB_SESSIONS)
             VALUES ('HIGH',
                     'CLOUD_MES_3.0',
                     'ME_UNLOCK',
                     IN_DATA,
                     'JSON',
                     'ME_UNLOCK',
                     SYSDATE,
                     SYS_CONTEXT ('USERENV', 'IP_ADDRESS'),
                     'IT001',
                     RES,
                     'IT',
                     'IT',
                     0,
                     0);
END;
/
