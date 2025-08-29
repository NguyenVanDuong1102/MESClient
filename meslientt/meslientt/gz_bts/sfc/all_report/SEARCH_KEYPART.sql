CREATE OR REPLACE PROCEDURE AP.SEARCH_KEYPART (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     VARCHAR2,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Create by Simba 2023/12/11--------------------------
    Q_IN_DATA            JSON;
    Q_SYSSERIALNO        SFCRUNTIME.MFWORKSTATUS.SYSSERIALNO%TYPE;
    Q_EXIT               EXCEPTION;
BEGIN
    RES := 'NG';
    Q_IN_DATA := JSON (IN_DATA);

    OPEN RES_TABLE FOR SELECT 'NO TABLE RETURN' MESSAGE FROM DUAL;

    ----------------NCT CHANGE FORMAT IN_DATA WITH JSON  14/11/23----------------------

    IF IN_EVENT = 'SEARCH_KEYPART'
    THEN
        Q_SYSSERIALNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SYSSERIALNO');

        IF Q_SYSSERIALNO = 'ALL'
        THEN
            OPEN RES_TABLE FOR
                SELECT  ROW_NUMBER () OVER (ORDER BY LASTEDITDT)
                           AS NO, SYSSERIALNO,
                   CSERIALNO,
                   EVENTPOINT,
                   PARTNO,
                   CATEGORYNAME,
                   ORIGINALCSN                                       SN,
                   TO_CHAR (LASTEDITDT, 'yyyy-mm-dd HH24:MI:SS')     AS LASTEDITDT
              FROM MFSYSCSERIAL
             WHERE ROWNUM < 21;
            
        ELSE
           OPEN RES_TABLE FOR
                SELECT  ROW_NUMBER () OVER (ORDER BY LASTEDITDT)
                           AS NO, SYSSERIALNO,
                   CSERIALNO,
                   EVENTPOINT,
                   PARTNO,
                   CATEGORYNAME,
                   ORIGINALCSN                                       SN,
                   TO_CHAR (LASTEDITDT, 'yyyy-mm-dd HH24:MI:SS')     AS LASTEDITDT
              FROM MFSYSCSERIAL
             WHERE SYSSERIALNO = Q_SYSSERIALNO
             UNION
             SELECT  ROW_NUMBER () OVER (ORDER BY LASTEDITDT)
                           AS NO, SYSSERIALNO,
                   CSERIALNO,
                   EVENTPOINT,
                   PARTNO,
                   CATEGORYNAME,
                   ORIGINALCSN                                       SN,
                   TO_CHAR (LASTEDITDT, 'yyyy-mm-dd HH24:MI:SS')     AS LASTEDITDT
              FROM MFSYSCSERIAL
             WHERE CSERIALNO = Q_SYSSERIALNO
            ORDER BY LASTEDITDT;
        END IF;

        RES := 'OK SEARCH_KEYPART';
    ELSIF IN_EVENT = 'SEARCH_KEYPART_HIS'
    THEN
        Q_SYSSERIALNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SYSSERIALNO');

        OPEN RES_TABLE FOR
                SELECT  ROW_NUMBER () OVER (ORDER BY LASTEDITDT)
                           AS NO, SYSSERIALNO,
                   CSERIALNO,
                   EVENTPOINT,
                   PARTNO,
                   CATEGORYNAME,
                   ORIGINALCSN                                       SN,
                   TO_CHAR (LASTEDITDT, 'yyyy-mm-dd HH24:MI:SS')     AS LASTEDITDT
              FROM MFSYSCSERIAL_KEYPART_DEL
             WHERE SYSSERIALNO = Q_SYSSERIALNO OR CSERIALNO = Q_SYSSERIALNO ORDER BY LASTEDITDT;

        RES := 'OK SEARCH_KEYPART_HIS';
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
            'EXCEPTION AP.MES_SEARCH_KEYPART:' || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
        ROLLBACK;
END;
/