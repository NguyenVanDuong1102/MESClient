CREATE OR REPLACE PROCEDURE AP.SMT_RMA (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     VARCHAR2,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Create by Simba 2024/04/16--------------------------
    Q_IN_DATA       JSON;
    Q_SYSSERIALNO   VARCHAR2 (20);
    Q_EMP_NO        VARCHAR2 (20);
    Q_WORKORDERNO   VARCHAR2 (20);
    Q_STATION       VARCHAR2 (30);
    Q_LANGUAGE       VARCHAR2 (30);
    Q_LIST_SN       CLOB;
    Q_COUNT INT;
    Q_EXIT          EXCEPTION;
BEGIN
    RES := 'NG';

    OPEN RES_TABLE FOR SELECT 'SMT_RMA NO TABLE RETURN' MESSAGE FROM DUAL;

    IF IN_EVENT = 'CHECK_WO'
    THEN
        Q_IN_DATA := JSON (IN_DATA);
        Q_WORKORDERNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'WORKORDERNO');
        Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
        Q_LANGUAGE := JSON_EXT.GET_STRING (Q_IN_DATA, 'LANGUAGE');
        
         SELECT COUNT (*)
          INTO Q_COUNT
          FROM MFWORKORDER
         WHERE WORKORDERNO = Q_WORKORDERNO;

        IF Q_COUNT = 0
        THEN
            RES := AP.FNC_GET_MESSAGE_BY_EC(Q_LANGUAGE, 'BTSSFC00009');
            RAISE Q_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM MFWORKORDER
         WHERE     WORKORDERNO = Q_WORKORDERNO
               AND SUBSTR (Q_WORKORDERNO, 1, 5) = '00273';

        IF Q_COUNT = 0
        THEN
            RES := AP.FNC_GET_MESSAGE_BY_EC(Q_LANGUAGE, 'BTSSFC00096');
            RAISE Q_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM MFWORKORDER
         WHERE WORKORDERNO = Q_WORKORDERNO AND CLOSED = '1';

        IF Q_COUNT > 0
        THEN
            RES := AP.FNC_GET_MESSAGE_BY_EC(Q_LANGUAGE, 'BTSSFC00068'); 
            RAISE Q_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM MFWORKORDER
         WHERE WORKORDERNO = Q_WORKORDERNO AND JOBSTARTED = '0';

        IF Q_COUNT > 0
        THEN
            RES := AP.FNC_GET_MESSAGE_BY_EC(Q_LANGUAGE, 'BTSSFC00052');
            RAISE Q_EXIT;
        END IF;

          SELECT COUNT (*)
            INTO Q_COUNT
            FROM SFCROUTEDEFB
           WHERE     ROUTEID =
                     (SELECT ROUTEID
                        FROM MFWORKORDER
                       WHERE WORKORDERNO = Q_WORKORDERNO AND ROWNUM = 1)
                 AND EVENTSEQNO <> '10'
        ORDER BY EVENTSEQNO;

        IF Q_COUNT = 0
        THEN
            RES := AP.FNC_GET_MESSAGE_BY_EC(Q_LANGUAGE, 'BTSSFC00094'); 
            RAISE Q_EXIT;
        END IF;

        OPEN RES_TABLE FOR
              SELECT EVENTPOINT
                FROM SFCROUTEDEFB
               WHERE     ROUTEID =
                         (SELECT ROUTEID
                            FROM MFWORKORDER
                           WHERE WORKORDERNO = Q_WORKORDERNO AND ROWNUM = 1)
                     AND EVENTSEQNO <> '10'
            ORDER BY EVENTSEQNO;

        RES := 'OK RMA_CHECK_WO';
    ELSIF IN_EVENT = 'CHECK_SN'
    THEN
        Q_IN_DATA := JSON (IN_DATA);
        Q_WORKORDERNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'WORKORDERNO');
        Q_SYSSERIALNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SYSSERIALNO');
        Q_STATION := JSON_EXT.GET_STRING (Q_IN_DATA, 'STATION');
        Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
        Q_LANGUAGE := JSON_EXT.GET_STRING (Q_IN_DATA, 'LANGUAGE');
        
        AP.CMC_RMA_SP (RES,
                          Q_WORKORDERNO,
                          Q_STATION,
                          Q_SYSSERIALNO,
                          Q_EMP_NO,
                          Q_LANGUAGE);
    ELSIF IN_EVENT = 'IMPORT_EXCEL' THEN
        Q_IN_DATA := JSON (IN_DATA);
        Q_WORKORDERNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'WORKORDERNO');
        Q_LIST_SN := JSON_EXT.GET_STRING (Q_IN_DATA, 'LIST_SN');
        Q_STATION := JSON_EXT.GET_STRING (Q_IN_DATA, 'EVENTNAME');
        Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
        Q_LANGUAGE := JSON_EXT.GET_STRING (Q_IN_DATA, 'LANGUAGE');
         SELECT COUNT (*)
          INTO Q_COUNT
          FROM MFWORKORDER
         WHERE WORKORDERNO = Q_WORKORDERNO;

        IF Q_COUNT = 0
        THEN
            RES := AP.FNC_GET_MESSAGE_BY_EC(Q_LANGUAGE, 'BTSSFC00009');
            RAISE Q_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM MFWORKORDER
         WHERE     WORKORDERNO = Q_WORKORDERNO
               AND SUBSTR (Q_WORKORDERNO, 1, 5) = '00273';

        IF Q_COUNT = 0
        THEN
            RES := AP.FNC_GET_MESSAGE_BY_EC(Q_LANGUAGE, 'BTSSFC00096');
            RAISE Q_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM MFWORKORDER
         WHERE WORKORDERNO = Q_WORKORDERNO AND CLOSED = '1';

        IF Q_COUNT > 0
        THEN
            RES := AP.FNC_GET_MESSAGE_BY_EC(Q_LANGUAGE, 'BTSSFC00068'); 
            RAISE Q_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM MFWORKORDER
         WHERE WORKORDERNO = Q_WORKORDERNO AND JOBSTARTED = '0';

        IF Q_COUNT > 0
        THEN
            RES := AP.FNC_GET_MESSAGE_BY_EC(Q_LANGUAGE, 'BTSSFC00052');
            RAISE Q_EXIT;
        END IF;

          SELECT COUNT (*)
            INTO Q_COUNT
            FROM SFCROUTEDEFB
           WHERE     ROUTEID =
                     (SELECT ROUTEID
                        FROM MFWORKORDER
                       WHERE WORKORDERNO = Q_WORKORDERNO AND ROWNUM = 1)
                 AND EVENTSEQNO <> '10'
        ORDER BY EVENTSEQNO;

        IF Q_COUNT = 0
        THEN
            RES := AP.FNC_GET_MESSAGE_BY_EC(Q_LANGUAGE, 'BTSSFC00094'); 
            RAISE Q_EXIT;
        END IF;
        
         SELECT COUNT (*)
          INTO Q_COUNT
          FROM SFCROUTEDEFB
         WHERE     ROUTEID = (SELECT ROUTEID FROM MFWORKORDER WHERE WORKORDERNO = Q_WORKORDERNO)
               AND NEXTEVENTPOINT = Q_STATION;
        IF Q_COUNT = 0 THEN
            RES := 'SMT - EVENTNAME ERROR!';     
            RAISE Q_EXIT;
        END IF;
        
        <<INSERT_LOOP>>
        FOR I IN 1 .. REGEXP_COUNT (Q_LIST_SN, ',') + 1
        LOOP
            Q_SYSSERIALNO :=
                REGEXP_SUBSTR (Q_LIST_SN,
                               '[^,]+',
                               1,
                               I);
                
          SELECT COUNT (*)
          INTO Q_COUNT
          FROM MFWORKSTATUS
         WHERE SYSSERIALNO = Q_SYSSERIALNO;

        IF Q_COUNT = 0
        THEN
            RES := AP.FNC_GET_MESSAGE_BY_EC(Q_LANGUAGE, 'BTSSFC00006'); 
            GOTO SFCRETURN;
        END IF;

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM MFWORKSTATUS
         WHERE SYSSERIALNO = Q_SYSSERIALNO AND PARENTSN LIKE 'RM%';

        IF Q_COUNT = 1
        THEN
            RES := 'SI - SN ALREADY UPLOAD RMA.';
            GOTO SFCRETURN;
        END IF;

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM MFWORKSTATUS
         WHERE SYSSERIALNO = Q_SYSSERIALNO AND PARENTSN IS NOT NULL;

        IF Q_COUNT = 1
        THEN
            RES := AP.FNC_GET_MESSAGE_BY_EC(Q_LANGUAGE, 'BTSSFC00005'); 
            GOTO SFCRETURN;
        END IF;

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM MFWORKSTATUS
         WHERE     SYSSERIALNO = Q_SYSSERIALNO
               AND CURRENTEVENT = 'CBS'
               AND NEXTEVENT = 'JOBFINISH';

        IF Q_COUNT = 0
        THEN
            RES := 'SMT - THIS SN IS NOT A UNIT';
            GOTO SFCRETURN;
        END IF;

        UPDATE MFWORKSTATUS
           SET PARENTSN = 'RM' || SUBSTR (SYSSERIALNO, 3, 9),
               LASTEDITDT = SYSDATE,
               LASTEDITBY = Q_EMP_NO
         WHERE SYSSERIALNO = Q_SYSSERIALNO;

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
                                ORGSYSSERIALNO,
                                EVENTPASS,
                                EVENTFAIL)
             VALUES (Q_SYSSERIALNO,
                     'UPLOAD_RMA',
                     SYSDATE,
                     'VNEB',
                     'RMA',
                     'SHIFT 1',
                     Q_EMP_NO,
                     'FRESH',
                     '',
                     '',
                     '',
                     1,
                     0);
                     
            AP.CMC_RMA_SP (RES,
                              Q_WORKORDERNO,
                              Q_STATION,
                              Q_SYSSERIALNO,
                              Q_EMP_NO,
                              Q_LANGUAGE);
    <<SFCRETURN>>
        RES:= 'NEXT';
    END LOOP; 
    RES := 'OK IMPORT EXCEL';
    OPEN RES_TABLE FOR
    SELECT  ROW_NUMBER () OVER (ORDER BY LASTEDITDT DESC)     AS NO, A.* FROM ( SELECT SYSSERIALNO,
       A.WORKORDERNO,
       SKUNO,
       A.FACTORYID,
       BUILDNO,
       CURRENTEVENT,
       NEXTEVENT,
       A.LASTEDITBY,
       A.LASTEDITDT
          FROM R107 A, R105 B
         WHERE A.WORKORDERNO = Q_WORKORDERNO AND A.WORKORDERNO = B.WORKORDERNO ) A;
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
               'EXCEPTION AP.SMT_RMA:'
            || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
        ROLLBACK;
END;
/

