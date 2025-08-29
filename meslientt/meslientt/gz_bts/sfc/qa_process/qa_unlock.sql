/* Formatted on 4/11/2024 8:51:27 AM (QP5 v5.391) */
CREATE OR REPLACE PROCEDURE AP.QA_UNLOCK (IN_EVENT    IN     VARCHAR2,
                                          IN_DATA     IN     VARCHAR2,
                                          RES            OUT VARCHAR2,
                                          RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Create by Simba 2024/04/03--------------------------
    Q_IN_DATA         JSON;
    Q_SYSSERIALNO     VARCHAR2 (20);
    Q_LIST_SN_ROWID   CLOB;
    Q_ROWID           VARCHAR2 (30);
    Q_EMP_NO          VARCHAR2 (20);
    Q_COUNT           INT;
    Q_EXIT            EXCEPTION;
BEGIN
    RES := 'NG';

    OPEN RES_TABLE FOR SELECT 'NO TABLE RETURN' MESSAGE FROM DUAL;

    IF IN_EVENT = 'SEARCH_UNLOCK'
    THEN
        OPEN RES_TABLE FOR
            SELECT ROWID_SN                                          CHECKBOX,
                   ROW_NUMBER () OVER (ORDER BY A.LOCKDATE DESC)     AS NO,
                   CTRNO,
                   SYSSERIALNO,
                   STATION,
                   SKUNO,
                   REASON,
                   LOCKBY,
                   LOCKDATE,
                   STATUS
              FROM (SELECT B.ROWID                              AS ROWID_SN,
                           A.CTRNO,
                           CTRSN                                SYSSERIALNO,
                           STATION,
                           SKUNO,
                           REASON,
                           LOCKBY,
                           LOCKDATE,
                           DECODE (B.STATUS, '0', 'LOCKED')     STATUS
                      FROM SFCCONTROLRUN A, sfccontrolrun_dtl B
                     WHERE A.CTRNO = B.CTRNO AND B.STATUS = 0
                    UNION
                    SELECT B.ROWID            AS ROWID_SN,
                           A.CTRNO,
                           SYSSERIALNO,
                           'HOLD WIP'         STATION,
                           B.SKUNO,
                           REASON,
                           HOLDBY,
                           A.LASTEDITDATE     LOCKDATE,
                           DECODE (B.HOLDFLAG, '2', 'LOCKED')
                      FROM SFCCONTROLRUN A, sfccontrolrun_HOLD B
                     WHERE A.CTRNO = B.CTRNO AND HOLDFLAG = 2) A;

        RES := 'OK  SEARCH_UNLOCK';
    ELSIF IN_EVENT = 'UNLOCK_SN'
    THEN
        Q_IN_DATA := JSON (IN_DATA);
        Q_LIST_SN_ROWID := JSON_EXT.GET_STRING (Q_IN_DATA, 'LIST_SN_ROWID');
        Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');

       <<UPDATE_LOOP>>
        FOR I IN 1 .. REGEXP_COUNT (Q_LIST_SN_ROWID, ',') + 1
        LOOP
            Q_ROWID :=
                REGEXP_SUBSTR (Q_LIST_SN_ROWID,
                               '[^,]+',
                               1,
                               I);

            SELECT COUNT (*)
              INTO Q_COUNT
              FROM SFCCONTROLRUN_DTL
             WHERE ROWIDTOCHAR (ROWID) = Q_ROWID;

            IF Q_COUNT > 0
            THEN
                UPDATE SFCCONTROLRUN_DTL
                   SET STATUS = 1, UNLOCKBY = Q_EMP_NO, UNLOCKDATE = SYSDATE
                 WHERE ROWID = Q_ROWID;

                SELECT CTRSN
                  INTO Q_SYSSERIALNO
                  FROM SFCCONTROLRUN_DTL
                 WHERE ROWID = Q_ROWID;
            ELSE
                UPDATE SFCCONTROLRUN_HOLD
                   SET HOLDFLAG = '1',
                       UNHOLDBY1 = Q_EMP_NO,
                       LASTEDITDATE = SYSDATE
                 WHERE ROWID = Q_ROWID;

                SELECT SYSSERIALNO
                  INTO Q_SYSSERIALNO
                  FROM SFCCONTROLRUN_HOLD
                 WHERE ROWID = Q_ROWID;
            END IF;

            UPDATE mfworkstatus
               SET parentsn = ''
             WHERE sysserialno = Q_SYSSERIALNO;
        END LOOP;

        OPEN RES_TABLE FOR
            SELECT ROWID_SN                                          CHECKBOX,
                   ROW_NUMBER () OVER (ORDER BY A.LOCKDATE DESC)     AS NO,
                   CTRNO,
                   SYSSERIALNO,
                   STATION,
                   SKUNO,
                   REASON,
                   LOCKBY,
                   LOCKDATE,
                   STATUS
              FROM (SELECT B.ROWID                              AS ROWID_SN,
                           A.CTRNO,
                           CTRSN                                SYSSERIALNO,
                           STATION,
                           SKUNO,
                           REASON,
                           LOCKBY,
                           LOCKDATE,
                           DECODE (B.STATUS, '0', 'LOCKED')     STATUS
                      FROM SFCCONTROLRUN A, sfccontrolrun_dtl B
                     WHERE A.CTRNO = B.CTRNO AND B.STATUS = 0
                    UNION
                    SELECT B.ROWID            AS ROWID_SN,
                           A.CTRNO,
                           SYSSERIALNO,
                           'HOLD WIP'         STATION,
                           B.SKUNO,
                           REASON,
                           HOLDBY,
                           A.LASTEDITDATE     LOCKDATE,
                           DECODE (B.HOLDFLAG, '2', 'LOCKED')
                      FROM SFCCONTROLRUN A, sfccontrolrun_HOLD B
                     WHERE A.CTRNO = B.CTRNO AND HOLDFLAG = 2) A;

        RES := 'OK  UNLOCK SN!';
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
            'EXCEPTION AP.QA_UNLOCK:' || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
        ROLLBACK;
END;
/
