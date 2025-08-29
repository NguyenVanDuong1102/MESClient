/* Formatted on 06/06/2025 9:45:00 SA (QP5 v5.391) */
CREATE OR REPLACE PROCEDURE AP.SEARCH_LOCK_DATA (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     VARCHAR2,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Create by Simba 2025/05/06--------------------------
    Q_IN_DATA          JSON;
    Q_SYSSERIALNO      VARCHAR2 (30);
    Q_STATION          VARCHAR2 (30);
    Q_SKUNO            VARCHAR2 (20);
    Q_WORKORDERNO      VARCHAR2 (12);
    Q_LOCK_TIME_FROM   VARCHAR2 (20);
    Q_LOCK_TIME_TO     VARCHAR2 (20);
    Q_ROWID            VARCHAR2 (30);
    Q_DEPARTMENT       VARCHAR2 (10);
    Q_STATUS           VARCHAR2 (20);
    Q_REASON           VARCHAR2 (1000);
    Q_LOCKBY           VARCHAR2 (10);
    Q_UNLOCKBY         VARCHAR2 (10);
    Q_IPUNLOCK         VARCHAR2 (20);
    Q_EXIT             EXCEPTION;
    Q_SQL              CLOB;
    Q_SQL_DK           CLOB;
BEGIN
    RES := 'NG';

    --Q_IN_DATA := JSON (IN_DATA);

    OPEN RES_TABLE FOR SELECT 'NO TABLE RETURN' MESSAGE FROM DUAL;

    IF IN_EVENT = 'SEARCH'
    THEN
        Q_IN_DATA := JSON (IN_DATA);
        Q_SKUNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SKUNO');
        Q_SYSSERIALNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SYSSERIALNO');
        Q_WORKORDERNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'WORKORDERNO');
        Q_STATION := JSON_EXT.GET_STRING (Q_IN_DATA, 'STATION');
        Q_STATUS := JSON_EXT.GET_STRING (Q_IN_DATA, 'STATUS');
        Q_REASON := JSON_EXT.GET_STRING (Q_IN_DATA, 'REASON');
        Q_LOCKBY := JSON_EXT.GET_STRING (Q_IN_DATA, 'LOCKBY');
        Q_UNLOCKBY := JSON_EXT.GET_STRING (Q_IN_DATA, 'UNLOCKBY');
        Q_DEPARTMENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'DEPARTMENT');
        Q_IPUNLOCK := JSON_EXT.GET_STRING (Q_IN_DATA, 'IPUNLOCK');
        Q_LOCK_TIME_FROM := JSON_EXT.GET_STRING (Q_IN_DATA, 'LOCK_TIME_FROM');
        Q_LOCK_TIME_TO := JSON_EXT.GET_STRING (Q_IN_DATA, 'LOCK_TIME_TO');

        IF Q_SKUNO IS NOT NULL AND LENGTH (Q_SKUNO) > 0 AND Q_SKUNO <> 'ALL'
        THEN
            Q_SQL_DK := Q_SQL_DK || ' AND SKUNO = ''' || Q_SKUNO || '''';
        END IF;

        IF Q_SYSSERIALNO IS NOT NULL AND LENGTH (Q_SYSSERIALNO) > 0
        THEN
            Q_SQL_DK :=
                Q_SQL_DK || ' AND SYSSERIALNO = ''' || Q_SYSSERIALNO || '''';
        END IF;

        IF Q_WORKORDERNO IS NOT NULL AND LENGTH (Q_WORKORDERNO) > 0
        THEN
            Q_SQL_DK :=
                Q_SQL_DK || ' AND WORKORDERNO = ''' || Q_WORKORDERNO || '''';
        END IF;

        IF Q_STATION IS NOT NULL AND LENGTH (Q_STATION) > 0
        THEN
            Q_SQL_DK := Q_SQL_DK || ' AND STATION = ''' || Q_STATION || '''';
        END IF;

        IF     Q_STATUS IS NOT NULL
           AND LENGTH (Q_STATUS) > 0
           AND Q_STATUS <> 'ALL'
        THEN
            Q_SQL_DK := Q_SQL_DK || ' AND STATUS = ''' || Q_STATUS || '''';
        END IF;

        IF Q_REASON IS NOT NULL AND LENGTH (Q_REASON) > 0
        THEN
            Q_SQL_DK := Q_SQL_DK || ' AND NOTE LIKE ''%' || Q_REASON || '%''';
        END IF;

        IF Q_LOCKBY IS NOT NULL AND LENGTH (Q_LOCKBY) > 0
        THEN
            Q_SQL_DK := Q_SQL_DK || ' AND LOCKBY = ''' || Q_LOCKBY || '''';
        END IF;

        IF Q_UNLOCKBY IS NOT NULL AND LENGTH (Q_UNLOCKBY) > 0
        THEN
            Q_SQL_DK :=
                Q_SQL_DK || ' AND UNLOCKBY = ''' || Q_UNLOCKBY || '''';
        END IF;

        IF Q_DEPARTMENT IS NOT NULL AND LENGTH (Q_DEPARTMENT) > 0
        THEN
            Q_SQL_DK := Q_SQL_DK || ' AND DEPT = ''' || Q_DEPARTMENT || '''';
        END IF;

        IF Q_IPUNLOCK IS NOT NULL AND LENGTH (Q_IPUNLOCK) > 0
        THEN
            Q_SQL_DK :=
                Q_SQL_DK || ' AND IP_UNLOCK = ''' || Q_IPUNLOCK || '''';
        END IF;

        IF     Q_LOCK_TIME_FROM IS NOT NULL
           AND LENGTH (Q_LOCK_TIME_FROM) > 0
           AND Q_LOCK_TIME_TO IS NOT NULL
           AND LENGTH (Q_LOCK_TIME_TO) > 0
        THEN
            Q_SQL_DK :=
                   Q_SQL_DK
                || ' AND LOCKDATE BETWEEN TO_DATE ('''
                || Q_LOCK_TIME_FROM
                || ''',''YYYY/MM/DD HH24:MI:SS'') AND TO_DATE ('''
                || Q_LOCK_TIME_TO
                || ''',''YYYY/MM/DD HH24:MI:SS'')';
        END IF;

        Q_SQL :=
            'SELECT ROW_NUMBER () OVER (ORDER BY LOCKDATE DESC) AS NO, SYSSERIALNO, SKUNO, WORKORDERNO, DECODE(STATUS, 0 ,''Locked'', ''Unlocked'') STATUS, STATION, NOTE, LOCKBY, LOCKDATE, UNLOCKBY, UNLOCKDATE, DEPT, IP_UNLOCK, REASON_UNLOCK FROM CONTROL_AFTER_REPAIR_N A WHERE 1 = 1';
        Q_SQL := Q_SQL || Q_SQL_DK || ' ORDER BY LOCKDATE DESC';

        OPEN RES_TABLE FOR Q_SQL;
    ELSIF IN_EVENT = 'GET_SKUNO'
    THEN
        OPEN RES_TABLE FOR   SELECT DISTINCT SKUNO
                               FROM CONTROL_AFTER_REPAIR_N
                           ORDER BY SKUNO;
    ELSE
        RES := 'NO EVENT, PLEASE CALL IT CHECK!';
        RAISE Q_EXIT;
    END IF;

    RES := 'OK' || IN_EVENT;
EXCEPTION
    WHEN Q_EXIT
    THEN
        ROLLBACK;
    WHEN OTHERS
    THEN
        RES :=
               'EXCEPTION AP.SEARCH_LOCK_DATA:'
            || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
        ROLLBACK;
END;

