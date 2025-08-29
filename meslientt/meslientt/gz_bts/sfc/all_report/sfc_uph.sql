CREATE OR REPLACE PROCEDURE AP.SFC_UPH (IN_EVENT    IN     VARCHAR2,
                                        IN_DATA     IN     VARCHAR2,
                                        RES            OUT VARCHAR2,
                                        RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Create by DuongNguyen 2024/05/15--------------------------
    Q_IN_DATA   JSON;
    Q_SKUNO     VARCHAR2 (30);
    Q_DATE      VARCHAR2 (20);
    Q_LINE      VARCHAR2 (20);
    Q_EXIT      EXCEPTION;
BEGIN
    RES := 'NG';

    IF IN_EVENT = 'GET_SKUNO'
    THEN
        OPEN RES_TABLE FOR   SELECT DISTINCT SKUNO
                               FROM SFCCODELIKE
                           ORDER BY SKUNO;

        RES := 'OK GET_SKUNO';
    ELSIF IN_EVENT = 'GET_LINE'
    THEN
        OPEN RES_TABLE FOR   SELECT DISTINCT LINE_NAME
                               FROM C_GW28_CONFIG
                           ORDER BY LINE_NAME;

        RES := 'OK GET_LINE';
    ELSIF IN_EVENT = 'SEARCH'
    THEN
        Q_IN_DATA := JSON (IN_DATA);

        Q_SKUNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SKUNO');

        OPEN RES_TABLE FOR
              SELECT EVENTPOINT
                FROM SFCROUTEDEFB
               WHERE ROUTEID = (SELECT SFCROUTE
                                  FROM SFCCODELIKE
                                 WHERE SKUNO = Q_SKUNO AND ROWNUM = 1)
            ORDER BY EVENTSEQNO;

        RES := 'OK GET EVENT POINT';
    ELSIF IN_EVENT = 'REPORT'
    THEN
        Q_IN_DATA := JSON (IN_DATA);
        Q_DATE := JSON_EXT.GET_STRING (Q_IN_DATA, 'DATE');
        Q_SKUNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SKUNO');
        Q_LINE := JSON_EXT.GET_STRING (Q_IN_DATA, 'LINE');

        OPEN RES_TABLE FOR
              SELECT HOURPERIOD, EVENTPOINT, SUM (INPUTUNIT) QTY
                FROM SFCUPHRATEDETAIL A, MFWORKORDER B
               WHERE     A.UPHDATE = Q_DATE
                     AND (A.PRODUCTIONLINE = Q_LINE OR 'ALL' = Q_LINE)
                     AND A.WORKORDERNO = B.WORKORDERNO
                     AND B.SKUNO = Q_SKUNO
            GROUP BY HOURPERIOD, EVENTPOINT
              HAVING COUNT (*) >= 1
            ORDER BY HOURPERIOD;

        RES := 'OK GET EVENT POINT';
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
            'EXCEPTION AP.WIP_REPORT:' || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
        ROLLBACK;
END;
/
