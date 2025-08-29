CREATE OR REPLACE PROCEDURE AP.QA_UNLOCK_INFOR (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     VARCHAR2,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Create by Simba 2024/04/01--------------------------
    Q_IN_DATA   JSON;
    Q_ACTION    VARCHAR2 (20 BYTE);
    Q_SKUNO     VARCHAR2 (20 BYTE);
    Q_CTRNO     VARCHAR2 (20 BYTE);
    Q_SN        VARCHAR2 (30 BYTE);

    Q_EXIT      EXCEPTION;
BEGIN
    RES := 'NG';
    Q_IN_DATA := JSON (IN_DATA);

    OPEN RES_TABLE FOR SELECT 'NO TABLE RETURN' MESSAGE FROM DUAL;

    IF IN_EVENT = 'UNLOCK_INFOR_SEARCH'
    THEN
        Q_ACTION := JSON_EXT.GET_STRING (Q_IN_DATA, 'ACTION');

        IF Q_ACTION IS NULL
        THEN
            RES :=
                'IN_EVENT = UNLOCK_INFOR_SEARCH => IN_DATA DO NOT HAVE ACTION. PLEASE CALL IT CHECK!';
            RAISE Q_EXIT;
        ELSIF Q_ACTION = 'ALL'
        THEN
            OPEN RES_TABLE FOR
                SELECT ROW_NUMBER () OVER (ORDER BY A.UNLOCKDATE DESC)
                           AS NO,
                       A.*
                  FROM (SELECT A.CTRNO,
                               REASON,
                               SKUNO,
                               WORKORDERNO,
                               STATION,
                               CTRSN,
                               LOCKBY,
                               LOCKDATE,
                               UNLOCKBY,
                               NICKNAME,
                               UNLOCKDATE
                          FROM SFCCONTROLRUN A, SFCCONTROLRUN_DTL B, EUSER C
                         WHERE     A.CTRNO = B.CTRNO
                               AND UNLOCKDATE IS NOT NULL
                               AND UNLOCKBY = LOGONNAME
                        UNION
                        SELECT A.CTRNO,
                               REASON,
                               B.SKUNO,
                               ''                 WORKORDERNO,
                               ''                 STATION,
                               SYSSERIALNO        CTRSN,
                               HOLDBY             LOCKBY,
                               A.LASTEDITDATE     LOCKDATE,
                               UNHOLDBY1,
                               NICKNAME,
                               B.LASTEDITDATE     UNLOCKDATE
                          FROM SFCCONTROLRUN A, SFCCONTROLRUN_HOLD B, EUSER C
                         WHERE     A.CTRNO = B.CTRNO
                               AND HOLDFLAG = 1
                               AND UNHOLDBY1 = LOGONNAME
                        ORDER BY UNLOCKDATE DESC) A
                 WHERE ROWNUM <= 1000;
        ELSIF Q_ACTION = 'SEARCH_BY_SN'
        THEN
            Q_SN := JSON_EXT.GET_STRING (Q_IN_DATA, 'SN');

            OPEN RES_TABLE FOR
                SELECT ROW_NUMBER () OVER (ORDER BY A.UNLOCKDATE DESC)
                           AS NO,
                       A.*
                  FROM (SELECT A.CTRNO,
                               REASON,
                               SKUNO,
                               WORKORDERNO,
                               STATION,
                               CTRSN,
                               LOCKBY,
                               LOCKDATE,
                               UNLOCKBY,
                               NICKNAME,
                               UNLOCKDATE
                          FROM SFCCONTROLRUN A, SFCCONTROLRUN_DTL B, EUSER C
                         WHERE     A.CTRNO = B.CTRNO
                               AND UNLOCKDATE IS NOT NULL
                               AND UNLOCKBY = LOGONNAME
                               AND (   WORKORDERNO = Q_SN
                                    OR CTRSN = Q_SN)
                        UNION
                        SELECT A.CTRNO,
                               REASON,
                               B.SKUNO,
                               ''                 WORKORDERNO,
                               ''                 STATION,
                               SYSSERIALNO        CTRSN,
                               HOLDBY             LOCKBY,
                               A.LASTEDITDATE     LOCKDATE,
                               UNHOLDBY1,
                               NICKNAME,
                               B.LASTEDITDATE     UNLOCKDATE
                          FROM SFCCONTROLRUN A, SFCCONTROLRUN_HOLD B, EUSER C
                         WHERE     A.CTRNO = B.CTRNO
                               AND HOLDFLAG = 1
                               AND UNHOLDBY1 = LOGONNAME
                               AND SYSSERIALNO = Q_SN
                        ORDER BY UNLOCKDATE DESC) A;
        ELSIF Q_ACTION = 'SEARCH_BY_CTRNO'
        THEN
            Q_CTRNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'CTRNO');

            OPEN RES_TABLE FOR
                SELECT ROW_NUMBER () OVER (ORDER BY A.UNLOCKDATE DESC)
                           AS NO,
                       A.*
                  FROM (SELECT A.CTRNO,
                               REASON,
                               SKUNO,
                               WORKORDERNO,
                               STATION,
                               CTRSN,
                               LOCKBY,
                               LOCKDATE,
                               UNLOCKBY,
                               NICKNAME,
                               UNLOCKDATE
                          FROM SFCCONTROLRUN A, SFCCONTROLRUN_DTL B, EUSER C
                         WHERE     A.CTRNO = B.CTRNO
                               AND UNLOCKDATE IS NOT NULL
                               AND UNLOCKBY = LOGONNAME
                               AND A.CTRNO = Q_CTRNO
                        UNION
                        SELECT A.CTRNO,
                               REASON,
                               B.SKUNO,
                               ''                 WORKORDERNO,
                               ''                 STATION,
                               SYSSERIALNO        CTRSN,
                               HOLDBY             LOCKBY,
                               A.LASTEDITDATE     LOCKDATE,
                               UNHOLDBY1,
                               NICKNAME,
                               B.LASTEDITDATE     UNLOCKDATE
                          FROM SFCCONTROLRUN A, SFCCONTROLRUN_HOLD B, EUSER C
                         WHERE     A.CTRNO = B.CTRNO
                               AND HOLDFLAG = 1
                               AND UNHOLDBY1 = LOGONNAME
                               AND A.CTRNO = Q_CTRNO
                        ORDER BY UNLOCKDATE DESC) A;
        ELSIF Q_ACTION = 'SEARCH_BY_SKUNO'
        THEN
            Q_SKUNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SKUNO');

            OPEN RES_TABLE FOR
                SELECT ROW_NUMBER () OVER (ORDER BY A.UNLOCKDATE DESC)
                           AS NO,
                       A.*
                  FROM (SELECT A.CTRNO,
                               REASON,
                               SKUNO,
                               WORKORDERNO,
                               STATION,
                               CTRSN,
                               LOCKBY,
                               LOCKDATE,
                               UNLOCKBY,
                               NICKNAME,
                               UNLOCKDATE
                          FROM SFCCONTROLRUN A, SFCCONTROLRUN_DTL B, EUSER C
                         WHERE     A.CTRNO = B.CTRNO
                               AND UNLOCKDATE IS NOT NULL
                               AND UNLOCKBY = LOGONNAME
                               AND SKUNO = ''
                        UNION
                        SELECT A.CTRNO,
                               REASON,
                               B.SKUNO,
                               ''                 WORKORDERNO,
                               ''                 STATION,
                               SYSSERIALNO        CTRSN,
                               HOLDBY             LOCKBY,
                               A.LASTEDITDATE     LOCKDATE,
                               UNHOLDBY1,
                               NICKNAME,
                               B.LASTEDITDATE     UNLOCKDATE
                          FROM SFCCONTROLRUN A, SFCCONTROLRUN_HOLD B, EUSER C
                         WHERE     A.CTRNO = B.CTRNO
                               AND HOLDFLAG = 1
                               AND UNHOLDBY1 = LOGONNAME
                               AND B.SKUNO = Q_SKUNO
                        ORDER BY UNLOCKDATE DESC) A;
        END IF;

        RES := 'OK  FQA_DETAIL_SEARCH';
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
               'EXCEPTION AP.QA_UNLOCK_INFOR:'
            || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
        ROLLBACK;

        INSERT INTO SFISM4.R_ABNORMAL_DATA_T (RISK_LEVEL,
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
                     'QA_UNLOCK_INFOR',
                     'DATA_JSON',
                     'JSON',
                     'SFC_CONFIG',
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

