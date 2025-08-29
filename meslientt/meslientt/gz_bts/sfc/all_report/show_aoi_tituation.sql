CREATE OR REPLACE PROCEDURE AP.SHOW_AOI_TITUATION (
    IN_DATA     IN     VARCHAR2,
    IN_EVENT    IN     VARCHAR2,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
/* Creatted on 3/27/2025 2:07:11 PM by Hieu Bui */
    H_LINE         VARCHAR2 (50);
    H_STATION      VARCHAR2 (50);
    H_START_TIME   VARCHAR2 (50);
    H_END_TIME     VARCHAR2 (50);
    H_EXIT         EXCEPTION;
    V_SQL          VARCHAR2 (4000);          -- Biến để chứa câu lệnh SQL động
BEGIN
    -- Mặc định trả về 'NO_DATA_RETURN' nếu không có dữ liệu
    OPEN RES_TABLE FOR SELECT 'NO_DATA_RETURN' FROM DUAL;

    IF IN_EVENT = 'SEARCH'
    THEN
        -- Lấy giá trị từ IN_DATA
        H_START_TIME := TRIM (SUBSTR (IN_DATA, 1, 30));
        H_END_TIME := TRIM (SUBSTR (IN_DATA, 31, 30));
        H_LINE := TRIM (SUBSTR (IN_DATA, 61, 20));
        H_STATION := TRIM (SUBSTR (IN_DATA, 81));

        -- Xây dựng câu lệnh SQL động
        V_SQL :=
            '
            SELECT *
            FROM (
                SELECT TO_CHAR(SCANDATETIME, ''YYYY/MM/DD'') AS DATETIME,
                       SHIFT,
                       PRODUCTIONLINE,
                       SKUNO,
                       WORKORDERNO AS WO,
                       EVENTNAME
                FROM R117
                WHERE ((EVENTNAME IN (''AOI4'', ''AOI2'', ''BST'') AND :1 = ''ALL'') 
                       OR (EVENTNAME = :2 AND :3 <> ''ALL''))
                      AND SCANDATETIME >= TO_DATE(:4 || '' 00:00:00'', ''YYYY/MM/DD HH24:MI:SS'')
                      AND SCANDATETIME <= TO_DATE(:5 || '' 23:59:59'', ''YYYY/MM/DD HH24:MI:SS'')';

        -- Thêm điều kiện cho H_LINE
        IF H_LINE <> 'ALL'
        THEN
            V_SQL := V_SQL || ' AND PRODUCTIONLINE LIKE :6 || ''%''';
        END IF;

        V_SQL := V_SQL || '
            )
            PIVOT (
                COUNT(*) FOR EVENTNAME IN (';

        -- Thêm các cột động dựa trên H_STATION
        IF H_STATION = 'ALL'
        THEN
            V_SQL :=
                V_SQL || '''AOI4'' AS AOI4, ''AOI2'' AS AOI2, ''BST'' AS BST';
        ELSIF H_STATION IN ('AOI4', 'AOI2', 'BST')
        THEN
            V_SQL := V_SQL || '''' || H_STATION || ''' AS ' || H_STATION;
        ELSE
            RES := 'INVALID STATION: ' || H_STATION;
            RAISE H_EXIT;
        END IF;

        V_SQL := V_SQL || ')
            )';

        -- Mở cursor với câu lệnh động
        IF H_LINE = 'ALL'
        THEN
            OPEN RES_TABLE FOR V_SQL
                USING H_STATION,
            H_STATION,
            H_STATION,
            H_START_TIME,
            H_END_TIME;
        ELSE
            OPEN RES_TABLE FOR V_SQL
                USING H_STATION,
            H_STATION,
            H_STATION,
            H_START_TIME,
            H_END_TIME,
            H_LINE;
        END IF;

        -- Trả về kết quả thành công
        RES := 'OK' || IN_EVENT;
    ELSE
        RES :=
               'NO EVENT '
            || IN_EVENT
            || ' IN MES1.SMT_KIT_REPORT, CALL IT CHECK!';
        RAISE H_EXIT;
    END IF;
EXCEPTION
    WHEN H_EXIT
    THEN
        ROLLBACK;
    WHEN OTHERS
    THEN
        RES := 'Error: ' || SQLERRM;
END;
/
