CREATE OR REPLACE PROCEDURE AP.CONTROL_AFTER_REPAIR (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     VARCHAR2,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Create by Simba 2024/04/03--------------------------
    Q_IN_DATA       JSON;
    Q_SYSSERIALNO   VARCHAR2 (20);
    Q_LIST_SN       CLOB;
    Q_EMP_NO        VARCHAR2 (20);
    Q_DEPT          VARCHAR2 (20);
    Q_SKUNO         VARCHAR2 (30);
    Q_STATION       VARCHAR2 (30);
    Q_UNLOCK_QTY    INT;
    Q_TOTAL         INT;
    Q_WORKORDERNO   VARCHAR2 (20);
    Q_NOTE          VARCHAR2 (1000);
    Q_LANGUAGE      VARCHAR2 (10);
    H_IP_CLIENT     VARCHAR2 (30);
    Q_COUNT         INT;
    Q_EXIT          EXCEPTION;
BEGIN
    RES := 'NG';

    IF IN_EVENT = 'SEARCH'
    THEN
        Q_EMP_NO := IN_DATA;

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM SFIS1.C_EMP
         WHERE EMP_NO = Q_EMP_NO AND DPT_NAME IS NOT NULL;

        IF Q_COUNT = 0
        THEN
            RES := 'DEPARTMENT CODE IS NULL. PLEASE CALL IT CHECK!';
            RAISE Q_EXIT;
        END IF;

        SELECT DPT_NAME
          INTO Q_DEPT
          FROM SFIS1.C_EMP
         WHERE EMP_NO = Q_EMP_NO AND DPT_NAME IS NOT NULL;

        OPEN RES_TABLE FOR
            SELECT *
              FROM (SELECT SYSSERIALNO
                               CHECKBOX,
                           ROW_NUMBER () OVER (ORDER BY LOCKDATE DESC)
                               AS NO,
                           A.*
                      FROM (  SELECT SYSSERIALNO,
                                     SKUNO,
                                     WORKORDERNO,
                                     'LOCKED'     STATUS,
                                     STATION,
                                     NOTE,
                                     LOCKBY,
                                     LOCKDATE,
                                     DEPT
                                FROM CONTROL_AFTER_REPAIR_N
                               WHERE     STATUS = 0
                                     AND (   DEPT LIKE '%' || Q_DEPT || '%'
                                          OR Q_DEPT = 'IT'
                                          OR Q_DEPT = 'ADMIN')
                            ORDER BY LOCKDATE DESC) A)
             WHERE ROWNUM <= 3000;

        RES := 'OK  SEARCH';
    ELSIF IN_EVENT = 'SEARCH_BY_SN'
    THEN
        Q_IN_DATA := JSON (IN_DATA);
        Q_SYSSERIALNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SYSSERIALNO');
        Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM SFIS1.C_EMP
         WHERE EMP_NO = Q_EMP_NO AND DPT_NAME IS NOT NULL;

        IF Q_COUNT = 0
        THEN
            RES := 'DEPARTMENT CODE IS NULL. PLEASE CALL IT CHECK!';
            RAISE Q_EXIT;
        END IF;

        SELECT DPT_NAME
          INTO Q_DEPT
          FROM SFIS1.C_EMP
         WHERE EMP_NO = Q_EMP_NO AND DPT_NAME IS NOT NULL;

        OPEN RES_TABLE FOR
            SELECT SYSSERIALNO                                     CHECKBOX,
                   ROW_NUMBER () OVER (ORDER BY LOCKDATE DESC)     AS NO,
                   A.*
              FROM (  SELECT SYSSERIALNO,
                             SKUNO,
                             WORKORDERNO,
                             'LOCKED'     STATUS,
                             STATION,
                             NOTE,
                             LOCKBY,
                             LOCKDATE,
                             DEPT
                        FROM CONTROL_AFTER_REPAIR_N
                       WHERE     STATUS = 0
                             AND (   DEPT LIKE '%' || Q_DEPT || '%'
                                  OR Q_DEPT = 'IT'
                                  OR Q_DEPT = 'ADMIN')
                             AND SYSSERIALNO = Q_SYSSERIALNO
                    ORDER BY LOCKDATE DESC) A;

        RES := 'OK  SEARCH BY SN';
    ELSIF IN_EVENT = 'SEARCH_BY_SN_HISTORY'
    THEN
        OPEN RES_TABLE FOR
            SELECT ROW_NUMBER () OVER (ORDER BY UNLOCKDATE DESC) AS NO, A.*
              FROM (  SELECT SYSSERIALNO,
                             SKUNO,
                             WORKORDERNO,
                             'LOCKED'                           STATUS,
                             STATION,
                             NOTE,
                             LOCKBY,
                             LOCKDATE,
                             REASON_UNLOCK,
                             UNLOCKBY || '-' || BB.EMP_NAME     UNLOCK_BY,
                             UNLOCKDATE,
                             IP_UNLOCK,
                             DEPT
                        FROM CONTROL_AFTER_REPAIR_N AA
                             JOIN SFIS1.C_EMP BB ON AA.UNLOCKBY = BB.EMP_NO
                       WHERE     STATUS = 1
                             AND (   DEPT LIKE '%' || Q_DEPT || '%'
                                  OR Q_DEPT = 'IT'
                                  OR Q_DEPT = 'ADMIN')
                             AND SYSSERIALNO = IN_DATA
                    ORDER BY UNLOCKDATE DESC) A;

        RES := 'OK  SEARCH BY SN HISTORY';
    ELSIF IN_EVENT = 'SEARCH_HISTORY'
    THEN
        OPEN RES_TABLE FOR
            SELECT *
              FROM (SELECT ROW_NUMBER () OVER (ORDER BY UNLOCKDATE DESC)
                               AS NO,
                           A.*
                      FROM (  SELECT SYSSERIALNO,
                                     SKUNO,
                                     WORKORDERNO,
                                     'LOCKED'
                                         STATUS,
                                     STATION,
                                     NOTE,
                                     LOCKBY,
                                     LOCKDATE,
                                     REASON_UNLOCK,
                                     UNLOCKBY || '-' || BB.EMP_NAME
                                         UNLOCK_BY,
                                     UNLOCKDATE,
                                     IP_UNLOCK,
                                     DEPT
                                FROM CONTROL_AFTER_REPAIR_N AA
                                     JOIN SFIS1.C_EMP BB
                                         ON AA.UNLOCKBY = BB.EMP_NO
                               WHERE STATUS = 1
                            ORDER BY UNLOCKDATE DESC) A)
             WHERE ROWNUM <= 1000;

        RES := 'OK  SEARCH HISTORY';
    ELSIF IN_EVENT = 'SAVE_LOCK'
    THEN
        OPEN RES_TABLE FOR
            SELECT 'CONTROL_AFTER_REPAIR SAVE_LOCK NO TABLE RETURN'    MESSAGE
              FROM DUAL;

        Q_IN_DATA := JSON (IN_DATA);
        Q_SYSSERIALNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SYSSERIALNO');
        Q_STATION := JSON_EXT.GET_STRING (Q_IN_DATA, 'STATION');
        Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
        Q_NOTE := JSON_EXT.GET_STRING (Q_IN_DATA, 'NOTE');
        Q_LANGUAGE := JSON_EXT.GET_STRING (Q_IN_DATA, 'LANGUAGE');

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM CONTROL_AFTER_REPAIR_N
         WHERE SYSSERIALNO = Q_SYSSERIALNO AND STATUS = 0;

        IF Q_COUNT > 0
        THEN
            RES := AP.FNC_GET_MESSAGE_BY_EC (Q_LANGUAGE, 'BTSSFC00088');
            RAISE Q_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM MFWORKSTATUS A, MFWORKORDER B
         WHERE A.WORKORDERNO = B.WORKORDERNO AND SYSSERIALNO = Q_SYSSERIALNO;

        IF Q_COUNT = 0
        THEN
            SELECT COUNT (*)
              INTO Q_COUNT
              FROM MFSYSCSERIAL_KEYPART_DEL
             WHERE CSERIALNO = Q_SYSSERIALNO;

            IF Q_COUNT = 0
            THEN
                RES := AP.FNC_GET_MESSAGE_BY_EC (Q_LANGUAGE, 'BTSSFC00089');
                RAISE Q_EXIT;
            END IF;

            SELECT PARTNO
              INTO Q_SKUNO
              FROM MFSYSCSERIAL_KEYPART_DEL
             WHERE CSERIALNO = Q_SYSSERIALNO AND ROWNUM = 1;

            Q_WORKORDERNO := '';
        ELSE
            SELECT SKUNO, A.WORKORDERNO
              INTO Q_SKUNO, Q_WORKORDERNO
              FROM MFWORKSTATUS A, MFWORKORDER B
             WHERE     A.WORKORDERNO = B.WORKORDERNO
                   AND SYSSERIALNO = Q_SYSSERIALNO;
        END IF;

        SELECT DEPARTMENTCODE
          INTO Q_DEPT
          FROM EUSER
         WHERE LOGONNAME = Q_EMP_NO AND DEPARTMENTCODE IS NOT NULL;

        INSERT INTO CONTROL_AFTER_REPAIR_N (SYSSERIALNO,
                                            SKUNO,
                                            WORKORDERNO,
                                            STATUS,
                                            NOTE,
                                            STATION,
                                            LOCKBY,
                                            LOCKDATE,
                                            DEPT)
             VALUES (Q_SYSSERIALNO,
                     Q_SKUNO,
                     Q_WORKORDERNO,
                     '0',
                     Q_NOTE,
                     Q_STATION,
                     Q_EMP_NO,
                     SYSDATE,
                     Q_DEPT);

        OPEN RES_TABLE FOR
            SELECT *
              FROM (SELECT SYSSERIALNO
                               CHECKBOX,
                           ROW_NUMBER () OVER (ORDER BY LOCKDATE DESC)
                               AS NO,
                           A.*
                      FROM (  SELECT SYSSERIALNO,
                                     SKUNO,
                                     WORKORDERNO,
                                     'LOCKED'     STATUS,
                                     STATION,
                                     NOTE,
                                     LOCKBY,
                                     LOCKDATE,
                                     DEPT
                                FROM CONTROL_AFTER_REPAIR_N
                               WHERE     STATUS = 0
                                     AND (   DEPT LIKE '%' || Q_DEPT || '%'
                                          OR Q_DEPT = 'IT'
                                          OR Q_DEPT = 'ADMIN')
                            ORDER BY LOCKDATE DESC) A)
             WHERE ROWNUM <= 1000;

        RES := 'OK  SAVE LOCK';
    ELSIF IN_EVENT = 'UNLOCK'
    THEN
        Q_IN_DATA := JSON (IN_DATA);
        Q_LIST_SN := JSON_EXT.GET_STRING (Q_IN_DATA, 'LIST_SN');
        Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
        Q_NOTE := JSON_EXT.GET_STRING (Q_IN_DATA, 'NOTE');
        H_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');

        FOR I IN 1 .. REGEXP_COUNT (Q_LIST_SN, ',') + 1
        LOOP
            Q_SYSSERIALNO :=
                REGEXP_SUBSTR (Q_LIST_SN,
                               '[^,]+',
                               1,
                               I);

            UPDATE CONTROL_AFTER_REPAIR_N
               SET STATUS = 1,
                   REASON_UNLOCK = Q_NOTE,
                   IP_UNLOCK = H_IP_CLIENT,
                   UNLOCKBY = Q_EMP_NO,
                   UNLOCKDATE = SYSDATE
             WHERE SYSSERIALNO = Q_SYSSERIALNO AND STATUS = 0;

            DELETE LOCK_REPAIR_TEMP
             WHERE TRIM (SYSSERIALNO) = Q_SYSSERIALNO;
        END LOOP;

        SELECT DEPARTMENTCODE
          INTO Q_DEPT
          FROM EUSER
         WHERE LOGONNAME = Q_EMP_NO AND DEPARTMENTCODE IS NOT NULL;

        OPEN RES_TABLE FOR
            SELECT *
              FROM (SELECT SYSSERIALNO
                               CHECKBOX,
                           ROW_NUMBER () OVER (ORDER BY LOCKDATE DESC)
                               AS NO,
                           A.*
                      FROM (  SELECT SYSSERIALNO,
                                     SKUNO,
                                     WORKORDERNO,
                                     'LOCKED'     STATUS,
                                     STATION,
                                     NOTE,
                                     LOCKBY,
                                     LOCKDATE,
                                     DEPT
                                FROM CONTROL_AFTER_REPAIR_N
                               WHERE     STATUS = 0
                                     AND (   DEPT LIKE '%' || Q_DEPT || '%'
                                          OR Q_DEPT = 'IT'
                                          OR Q_DEPT = 'ADMIN')
                            ORDER BY LOCKDATE DESC) A)
             WHERE ROWNUM <= 1000;

        RES := 'OK  UNLOCK';
    ELSIF IN_EVENT = 'IMPORT_EXCEL'
    THEN
        Q_IN_DATA := JSON (IN_DATA);
        Q_LIST_SN := JSON_EXT.GET_STRING (Q_IN_DATA, 'LIST_SN');
        Q_NOTE := JSON_EXT.GET_STRING (Q_IN_DATA, 'NOTE');
        Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
        H_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');
        Q_UNLOCK_QTY := 0;
        Q_TOTAL := 0;

       <<UPDATE_LOOP>>
        FOR I IN 1 .. REGEXP_COUNT (Q_LIST_SN, ',') + 1
        LOOP
            Q_SYSSERIALNO :=
                REGEXP_SUBSTR (Q_LIST_SN,
                               '[^,]+',
                               1,
                               I);

            SELECT COUNT (*)
              INTO Q_COUNT
              FROM CONTROL_AFTER_REPAIR_N
             WHERE SYSSERIALNO = Q_SYSSERIALNO AND STATUS = 0;

            IF Q_COUNT > 0
            THEN
                UPDATE CONTROL_AFTER_REPAIR_N
                   SET STATUS = 1,
                       REASON_UNLOCK = Q_NOTE,
                       IP_UNLOCK = H_IP_CLIENT,
                       UNLOCKBY = Q_EMP_NO,
                       UNLOCKDATE = SYSDATE
                 WHERE SYSSERIALNO = Q_SYSSERIALNO AND STATUS = 0;

                DELETE LOCK_REPAIR_TEMP
                 WHERE TRIM (SYSSERIALNO) = Q_SYSSERIALNO;

                Q_UNLOCK_QTY := Q_UNLOCK_QTY + 1;
            END IF;

            Q_TOTAL := Q_TOTAL + 1;
        END LOOP;

        OPEN RES_TABLE FOR
            SELECT *
              FROM (SELECT SYSSERIALNO
                               CHECKBOX,
                           ROW_NUMBER () OVER (ORDER BY LOCKDATE DESC)
                               AS NO,
                           A.*
                      FROM (  SELECT SYSSERIALNO,
                                     SKUNO,
                                     WORKORDERNO,
                                     'LOCKED'     STATUS,
                                     STATION,
                                     NOTE,
                                     LOCKBY,
                                     LOCKDATE,
                                     DEPT
                                FROM CONTROL_AFTER_REPAIR_N
                               WHERE     STATUS = 0
                                     AND (   DEPT LIKE '%' || Q_DEPT || '%'
                                          OR Q_DEPT = 'IT')
                            ORDER BY LOCKDATE DESC) A)
             WHERE ROWNUM <= 1000;

        RES :=
               'OK  IMPORT EXCEL SUCCESSFUL: '
            || Q_UNLOCK_QTY
            || ' / '
            || Q_TOTAL
            || ' OK!';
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
               'EXCEPTION AP.CONTROL_AFTER_REPAIR:'
            || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
        ROLLBACK;
END;
/