/* Formatted on 14/09/2024 8:50:44 SA (QP5 v5.391) */
CREATE OR REPLACE PROCEDURE AP.Mrb (IN_EVENT    IN     VARCHAR2,
                                    IN_DATA     IN     VARCHAR2,
                                    RES            OUT VARCHAR2,
                                    RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Create by Simba 2024/04/03--------------------------
    Q_IN_DATA       JSON;
    Q_SYSSERIALNO   VARCHAR2 (20);
    Q_STOCKIN       VARCHAR2 (10);
    Q_EMP_NO        VARCHAR2 (20);
    Q_FROMDATE      VARCHAR2 (20);
    Q_TODATE        VARCHAR2 (20);
    Q_LANGUAGE      VARCHAR2 (20);
    Q_COUNT         INT;
    Q_EXIT          EXCEPTION;
BEGIN
    RES := 'NG';

    OPEN RES_TABLE FOR SELECT 'MRB NO TABLE RETURN' MESSAGE FROM DUAL;

    IF IN_EVENT = 'CHECK_MRB_PERMISSION'
    THEN
        Q_IN_DATA := Json (IN_DATA);
        Q_EMP_NO := JSON_EXT.Get_string (Q_IN_DATA, 'EMP_NO');
        Q_LANGUAGE := JSON_EXT.Get_string (Q_IN_DATA, 'LANGUAGE');

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM WH_MRBPERMISSION
         WHERE USERNAME = Q_EMP_NO;

        IF Q_COUNT = 0
        THEN
            RES := AP.FNC_GET_MESSAGE_BY_EC (Q_LANGUAGE, 'BTSSFC00036');
            RAISE Q_EXIT;
        END IF;

        OPEN RES_TABLE FOR SELECT M_STORAGE
                             FROM WH_MRBPERMISSION
                            WHERE USERNAME = IN_DATA;

        RES := 'OK MRB CHECK PERMISSION';
    ELSIF IN_EVENT = 'MRB_CHECK_SN'
    THEN
        Q_IN_DATA := Json (IN_DATA);
        Q_SYSSERIALNO := JSON_EXT.Get_string (Q_IN_DATA, 'SYSSERIALNO');
        Q_STOCKIN := JSON_EXT.Get_string (Q_IN_DATA, 'STOCKIN');
        Q_EMP_NO := JSON_EXT.Get_string (Q_IN_DATA, 'EMP_NO');
        Q_LANGUAGE := JSON_EXT.Get_string (Q_IN_DATA, 'LANGUAGE');

        AP.CMC_MRB_SP (RES,
                       'MRBIN',
                       Q_SYSSERIALNO,
                       Q_STOCKIN,
                       Q_EMP_NO,
                       Q_LANGUAGE);
    ELSIF IN_EVENT = 'SEARCH'
    THEN
        Q_IN_DATA := Json (IN_DATA);
        Q_FROMDATE := JSON_EXT.Get_string (Q_IN_DATA, 'FROMDATE');
        Q_TODATE := JSON_EXT.Get_string (Q_IN_DATA, 'TODATE');

        OPEN RES_TABLE FOR
            SELECT X.*,
                   COALESCE (Y.NEXTEVENT, '')     AS UNIT_NEXTEVENT,
                   NVL (Y.SHIPPED, '')            AS UNIT_SHIPPED
              FROM (SELECT A.SYSSERIALNO,
                           A.SKUNO,
                           A.TO_STORAGE                    AS MRB_TYPE,
                           A.MRBTIME,
                           A.LASTEDITBY                    AS MRB_BY,
                           CASE
                               WHEN B.REPAIRHELD = '1' THEN 'REPAIR'
                               ELSE B.NEXTEVENT
                           END                             AS NEXTEVENT,
                           B.SHIPPED,
                           COALESCE (C.SYSSERIALNO, '')    AS UNIT_SYSSERIALNO
                      FROM R_MRB  A
                           JOIN R107 B ON A.SYSSERIALNO = B.SYSSERIALNO
                           LEFT JOIN MFSYSCSERIAL C
                               ON     A.SYSSERIALNO = C.CSERIALNO
                                  AND C.CSERIALNO = C.ORIGINALCSN
                     WHERE     TO_CHAR (A.MRBTIME, 'YYYY-MM-DD') >=
                               Q_FROMDATE
                           AND TO_CHAR (A.MRBTIME, 'YYYY-MM-DD') <= Q_TODATE
                           AND A.TO_STORAGE IS NOT NULL) X
                   LEFT JOIN R107 Y ON Y.SYSSERIALNO = X.UNIT_SYSSERIALNO;

        RES := 'OK SEARCH';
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
        RES := 'EXCEPTION AP.MRB:' || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;

        ROLLBACK;
END;
/
