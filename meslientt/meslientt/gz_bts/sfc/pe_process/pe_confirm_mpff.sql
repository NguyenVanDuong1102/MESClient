/* Formatted on 4/11/2024 9:04:19 AM (QP5 v5.391) */
CREATE OR REPLACE PROCEDURE AP.PE_CONFIRM_MPFF (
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
    Q_EXIT          EXCEPTION;
BEGIN
    RES := 'NG';

    OPEN RES_TABLE FOR SELECT 'NO TABLE RETURN' MESSAGE FROM DUAL;

    IF IN_EVENT = 'SEARCH_CONFIRM_MPFF2'
    THEN
        OPEN RES_TABLE FOR
            SELECT SYSSERIALNO                                       CHECKBOX,
                   ROW_NUMBER () OVER (ORDER BY LASTEDITDT DESC)     AS NO,
                   A.*
              FROM (SELECT A.SYSSERIALNO,
                           A.WORKORDERNO,
                           CURRENTEVENT,
                           NEXTEVENT,
                           FAILCODE,
                           FAILCATEGORY,
                           SOLUTION,
                           FAILPROCESS,
                           'MPFF2'     DESCRIPTION,
                           REPAIRBY,
                           C.CREATEDATE,
                           B.LASTEDITDT
                      FROM MFWORKSTATUS       A,
                           SFCREPAIRFAILCODE  B,
                           SFCREPAIRMAIN      C
                     WHERE     A.SYSSERIALNO = B.SYSSERIALNO
                           AND B.SYSSERIALNO = C.SYSSERIALNO
                           AND FAILCODE = 'MPFF2'
                           AND REPAIRED = '1'
                           AND B.FAILTIME = C.CREATEDATE
                           AND B.FAILCATEGORY = 'SYMPTOM'
                           AND C.CREATEDATE >
                               TO_DATE ('04/01/2024 01:01:01',
                                        'MM/DD/YYYY HH24:MI:SS')
                           AND REPAIRHELD = '1'
                    UNION
                    SELECT A.SYSSERIALNO,
                           A.WORKORDERNO,
                           CURRENTEVENT,
                           NEXTEVENT,
                           FAILCODE,
                           FAILCATEGORY,
                           SOLUTION,
                           FAILPROCESS,
                           'Assembled more than 3 times'     DESCRIPTION,
                           REPAIRBY,
                           C.CREATEDATE,
                           B.LASTEDITDT
                      FROM MFWORKSTATUS       A,
                           SFCREPAIRFAILCODE  B,
                           SFCREPAIRMAIN      C,
                           (  SELECT CSERIALNO, COUNT (CSERIALNO)
                                FROM MFSYSCSERIAL_KEYPART_DEL
                            GROUP BY CSERIALNO
                              HAVING COUNT (CSERIALNO) > 3) D
                     WHERE     A.SYSSERIALNO = B.SYSSERIALNO
                           AND B.SYSSERIALNO = C.SYSSERIALNO
                           AND B.FAILTIME = C.CREATEDATE
                           AND B.FAILCATEGORY = 'DEFECT'
                           AND REPAIRHELD = '1'
                           AND A.SYSSERIALNO = D.CSERIALNO
                           AND C.CREATEDATE >
                               TO_DATE ('04/01/2024 01:01:01',
                                        'MM/DD/YYYY HH24:MI:SS')
                           AND REPAIRED = '1') A;

        RES := 'OK  SEARCH_CONFIRM_MPFF2';
    ELSIF IN_EVENT = 'CONFIRM_MPFF2'
    THEN
        Q_IN_DATA := JSON (IN_DATA);
        Q_LIST_SN := JSON_EXT.GET_STRING (Q_IN_DATA, 'LIST_SN');
        Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');

        FOR I IN 1 .. REGEXP_COUNT (Q_LIST_SN, ',') + 1
        LOOP
            Q_SYSSERIALNO :=
                REGEXP_SUBSTR (Q_LIST_SN,
                               '[^,]+',
                               1,
                               I);

            UPDATE MFWORKSTATUS
               SET REPAIRHELD = 0
             WHERE SYSSERIALNO = Q_SYSSERIALNO AND REPAIRHELD = 1;

            INSERT INTO MFSYSEVENT (SYSSERIALNO,
                                    EVENTNAME,
                                    SCANDATETIME,
                                    FACTORYID,
                                    PRODUCTIONLINE,
                                    SHIFT,
                                    SCANBY,
                                    PRODUCTSTATUS,
                                    SKUNO,
                                    WORKORDERNO,
                                    EVENTPASS)
                SELECT SYSSERIALNO,
                       'PE_CONFIRM_MPFF',
                       SYSDATE,
                       FACTORYID,
                       'RE',
                       SHIFT,
                       Q_EMP_NO,
                       PRODUCTSTATUS,
                       SKUNO,
                       WORKORDERNO,
                       EVENTPASS
                  FROM R117
                 WHERE SYSSERIALNO = Q_SYSSERIALNO AND ROWNUM = 1;
        END LOOP;
        
        OPEN RES_TABLE FOR
            SELECT SYSSERIALNO                                       CHECKBOX,
                   ROW_NUMBER () OVER (ORDER BY LASTEDITDT DESC)     AS NO,
                   A.*
              FROM (SELECT A.SYSSERIALNO,
                           A.WORKORDERNO,
                           CURRENTEVENT,
                           NEXTEVENT,
                           FAILCODE,
                           FAILCATEGORY,
                           SOLUTION,
                           FAILPROCESS,
                           'MPFF2'     DESCRIPTION,
                           REPAIRBY,
                           C.CREATEDATE,
                           B.LASTEDITDT
                      FROM MFWORKSTATUS       A,
                           SFCREPAIRFAILCODE  B,
                           SFCREPAIRMAIN      C
                     WHERE     A.SYSSERIALNO = B.SYSSERIALNO
                           AND B.SYSSERIALNO = C.SYSSERIALNO
                           AND FAILCODE = 'MPFF2'
                           AND REPAIRED = '1'
                           AND B.FAILTIME = C.CREATEDATE
                           AND B.FAILCATEGORY = 'SYMPTOM'
                           AND C.CREATEDATE >
                               TO_DATE ('04/01/2024 01:01:01',
                                        'MM/DD/YYYY HH24:MI:SS')
                           AND REPAIRHELD = '1'
                    UNION
                    SELECT A.SYSSERIALNO,
                           A.WORKORDERNO,
                           CURRENTEVENT,
                           NEXTEVENT,
                           FAILCODE,
                           FAILCATEGORY,
                           SOLUTION,
                           FAILPROCESS,
                           'Assembled more than 3 times'     DESCRIPTION,
                           REPAIRBY,
                           C.CREATEDATE,
                           B.LASTEDITDT
                      FROM MFWORKSTATUS       A,
                           SFCREPAIRFAILCODE  B,
                           SFCREPAIRMAIN      C,
                           (  SELECT CSERIALNO, COUNT (CSERIALNO)
                                FROM MFSYSCSERIAL_KEYPART_DEL
                            GROUP BY CSERIALNO
                              HAVING COUNT (CSERIALNO) > 3) D
                     WHERE     A.SYSSERIALNO = B.SYSSERIALNO
                           AND B.SYSSERIALNO = C.SYSSERIALNO
                           AND B.FAILTIME = C.CREATEDATE
                           AND B.FAILCATEGORY = 'DEFECT'
                           AND REPAIRHELD = '1'
                           AND A.SYSSERIALNO = D.CSERIALNO
                           AND C.CREATEDATE >
                               TO_DATE ('04/01/2024 01:01:01',
                                        'MM/DD/YYYY HH24:MI:SS')
                           AND REPAIRED = '1') A;
        RES := 'OK  CONFIRM_MPFF2';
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
               'EXCEPTION AP.PE_CONFIRM_MPFF:'
            || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
        ROLLBACK;
END;
/
