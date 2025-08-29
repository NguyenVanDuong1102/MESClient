CREATE OR REPLACE PROCEDURE AP.EFOX_TOOLS_QUERY_SFC (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     VARCHAR2,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    Q_IN_DATA   JSON;
    H_SQL       CLOB;
    C_CURSOR    INTEGER;
    RC          INTEGER;
    Q_EXIT      EXCEPTION;
BEGIN
    RES := 'NG';
    Q_IN_DATA := JSON (IN_DATA);

    -- Return default message
    OPEN RES_TABLE FOR
        SELECT 'EFOX_TOOLS_QUERY_SFC NO TABLE RETURN' MESSAGE FROM DUAL;

    IF IN_EVENT = 'SEARCH'
    THEN
        H_SQL := JSON_EXT.GET_STRING (Q_IN_DATA, 'SQL');
        H_SQL := REPLACE (H_SQL, '$', '''');

        -- Check for long queries
        IF LENGTH (H_SQL) < 32000
        THEN
            -- For shorter queries, use normal OPEN FOR

            OPEN RES_TABLE FOR H_SQL;

            RES := 'OK EXECUTE SQL';
        ELSE
            RES := 'SQL TOO LONG!';
        END IF;
    END IF;
EXCEPTION
    WHEN Q_EXIT
    THEN
        ROLLBACK;
    WHEN OTHERS
    THEN
        OPEN RES_TABLE FOR
            SELECT 'EFOX_TOOLS_QUERY_SFC NO TABLE RETURN' MESSAGE FROM DUAL;

        RES := 'CAU LENH SAI, VUI LONG KIEM TRA LAI!';
        ROLLBACK;
END;
/