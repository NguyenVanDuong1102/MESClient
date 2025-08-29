CREATE OR REPLACE PROCEDURE AP.HWS_SKIP_STATION (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     VARCHAR2,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Create by Simba 2024/11/25--------------------------
    Q_IN_DATA           JSON;
    Q_SYSSERIALNO       SFCRUNTIME.MFWORKSTATUS.SYSSERIALNO%TYPE;
    Q_EMP_NO            VARCHAR2 (20);
    Q_NEXT_STATION      VARCHAR2 (30);
    Q_CURRENT_STATION   VARCHAR2 (30);
    Q_IP_CLIENT         VARCHAR2 (20);
    Q_REASON            VARCHAR2 (1000);
    Q_LANGUAGE          VARCHAR2 (10);
    Q_PACKED            SFCRUNTIME.MFWORKSTATUS.PACKED%TYPE;
    Q_COMPLETED         SFCRUNTIME.MFWORKSTATUS.COMPLETED%TYPE;
    Q_SHIPPED           SFCRUNTIME.MFWORKSTATUS.SHIPPED%TYPE;
    Q_NEXTEVENT         SFCRUNTIME.MFWORKSTATUS.NEXTEVENT%TYPE;
    Q_CURRENTEVENT      SFCRUNTIME.MFWORKSTATUS.CURRENTEVENT%TYPE;
    Q_PARENTSN          SFCRUNTIME.MFWORKSTATUS.PARENTSN%TYPE;
    Q_FACTORYID         SFCRUNTIME.MFWORKSTATUS.FACTORYID%TYPE;
    Q_REPAIRHELD        SFCRUNTIME.MFWORKSTATUS.REPAIRHELD%TYPE;
    Q_COUNT             INT;
    Q_EXIT              EXCEPTION;
BEGIN
    RES := 'NG';

    OPEN RES_TABLE FOR
        SELECT 'HWS SKIP STATION NO DATA RETURN' MESSAGE FROM DUAL;

    IF IN_EVENT = 'SEARCH_ALL'
    THEN
        Q_EMP_NO := IN_DATA;

        OPEN RES_TABLE FOR
            SELECT * FROM (
            SELECT ROW_NUMBER () OVER (ORDER BY LASTEDITDT DESC)     AS NO,
               SYSSERIALNO,
               WORKORDERNO,
               FACTORYID,
               CURRENTEVENT,
               NEXTEVENT,
               ACTION_DESC REASON,
               SHIPPED,
               EMP_NO,
               TIME,
               LOCATION                                          PALLETNO,
               PARENTSN                                          HOLDSN
          FROM MFWORKSTATUS  A
               JOIN SFISM4.R_MES_LOG B
                   ON     B.ACTION_TYPE = A.SYSSERIALNO
                      AND B.PRG_NAME = 'HWS_SKIP_STATION') WHERE ROWNUM <= 3000;

        RES := 'OK  SEARCH';
    ELSIF IN_EVENT = 'SEARCH_BY_SN'
    THEN
        Q_IN_DATA := JSON (IN_DATA);
        Q_SYSSERIALNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SYSSERIALNO');
        Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
        OPEN RES_TABLE FOR
            SELECT ROW_NUMBER () OVER (ORDER BY LASTEDITDT DESC)     AS NO,
               SYSSERIALNO,
               WORKORDERNO,
               FACTORYID,
               CURRENTEVENT,
               NEXTEVENT,
               ACTION_DESC REASON,
               SHIPPED,
               EMP_NO,
               TIME,
               LOCATION                                          PALLETNO,
               PARENTSN                                          HOLDSN
          FROM MFWORKSTATUS  A
               JOIN SFISM4.R_MES_LOG B
                   ON     B.ACTION_TYPE = A.SYSSERIALNO AND A.SYSSERIALNO = Q_SYSSERIALNO
                      AND B.PRG_NAME = 'HWS_SKIP_STATION';
        RES := 'OK  SEARCH BY SN';
    ELSIF IN_EVENT = 'CHECK_SN'
    THEN
        OPEN RES_TABLE FOR
            SELECT 'HWS_SKIP_STATION CHECK_SN NO TABLE RETURN'     MESSAGE
              FROM DUAL;

        Q_IN_DATA := JSON (IN_DATA);
        Q_SYSSERIALNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SYSSERIALNO');
        Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
        Q_LANGUAGE := JSON_EXT.GET_STRING (Q_IN_DATA, 'LANGUAGE');

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM MFWORKSTATUS
         WHERE SYSSERIALNO = Q_SYSSERIALNO;

        IF Q_COUNT = 0
        THEN
            RES :=
                   AP.FNC_GET_MESSAGE_BY_EC (Q_LANGUAGE, 'BTSSFC00006')
                || ' --> '
                || Q_SYSSERIALNO;
            RAISE Q_EXIT;
        END IF;

        SELECT PACKED,
               COMPLETED,
               SHIPPED,
               NEXTEVENT,
               PARENTSN,
               REPAIRHELD,
               CURRENTEVENT,
               FACTORYID
          INTO Q_PACKED,
               Q_COMPLETED,
               Q_SHIPPED,
               Q_NEXTEVENT,
               Q_PARENTSN,
               Q_REPAIRHELD,
               Q_CURRENTEVENT,
               Q_FACTORYID
          FROM MFWORKSTATUS
         WHERE SYSSERIALNO = Q_SYSSERIALNO;

        IF Q_PACKED = 1
        THEN
            RES :=
                   AP.FNC_GET_MESSAGE_BY_EC (Q_LANGUAGE, 'BTSSFC00140')
                || ' --> '
                || Q_SYSSERIALNO;
            RAISE Q_EXIT;
        END IF;

        IF Q_COMPLETED = 1
        THEN
            RES :=
                   AP.FNC_GET_MESSAGE_BY_EC (Q_LANGUAGE, 'BTSSFC00007')
                || ' --> '
                || Q_SYSSERIALNO;
            RAISE Q_EXIT;
        END IF;

        IF Q_SHIPPED = 1
        THEN
            RES :=
                   AP.FNC_GET_MESSAGE_BY_EC (Q_LANGUAGE, 'BTSSFC00004')
                || ' --> '
                || Q_SYSSERIALNO;
            RAISE Q_EXIT;
        END IF;

        IF Q_NEXTEVENT = 'JOBFINISH'
        THEN
            RES :=
                   AP.FNC_GET_MESSAGE_BY_EC (Q_LANGUAGE, 'BTSSFC00007')
                || ' --> '
                || Q_SYSSERIALNO;
            RAISE Q_EXIT;
        END IF;

        IF Q_CURRENTEVENT = 'MRB'
        THEN
            RES :=
                   AP.FNC_GET_MESSAGE_BY_EC (Q_LANGUAGE, 'BTSSFC00003')
                || ' --> '
                || Q_SYSSERIALNO;
            RAISE Q_EXIT;
        END IF;

        IF Q_PARENTSN IS NOT NULL
        THEN
            RES :=
                   AP.FNC_GET_MESSAGE_BY_EC (Q_LANGUAGE, 'BTSSFC00005')
                || ' --> '
                || Q_SYSSERIALNO;
            RAISE Q_EXIT;
        END IF;

        IF Q_REPAIRHELD = 1
        THEN
            RES :=
                   AP.FNC_GET_MESSAGE_BY_EC (Q_LANGUAGE, 'BTSSFC00008')
                || ' --> '
                || Q_SYSSERIALNO;
            RAISE Q_EXIT;
        END IF;

        IF Q_FACTORYID <> 'VNEC'
        THEN
            RES :=
                   AP.FNC_GET_MESSAGE_BY_EC (Q_LANGUAGE, 'BTSSFC00141')
                || ' --> '
                || Q_SYSSERIALNO;
            RAISE Q_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM MFWORKSTATUS A, SFCROUTEDEFB B
         WHERE A.ROUTEID = B.ROUTEID AND SYSSERIALNO = Q_SYSSERIALNO;

        IF Q_COUNT = 0
        THEN
            RES := AP.FNC_GET_MESSAGE_BY_EC (Q_LANGUAGE, 'BTSSFC00094');
            RAISE Q_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM SFCROUTEDEFB  A
               JOIN MFWORKSTATUS B
                   ON     A.ROUTEID = B.ROUTEID
                      AND SYSSERIALNO = Q_SYSSERIALNO
                      AND EVENTSEQNO <> '10'
                      AND EVENTPOINT <> 'CBS'
                      AND VIRTUALSTATION = 'N'
                      AND EVENTSEQNO >
                          (SELECT EVENTSEQNO
                             FROM SFCROUTEDEFB
                            WHERE     ROUTEID = B.ROUTEID
                                  AND EVENTPOINT = B.NEXTEVENT);

        IF Q_COUNT = 0
        THEN
            RES := 'The SN is at the final station';
            RAISE Q_EXIT;
        END IF;

        OPEN RES_TABLE FOR   SELECT EVENTPOINT, NEXTEVENT
                               FROM SFCROUTEDEFB A
                                    JOIN MFWORKSTATUS B
                                        ON     A.ROUTEID = B.ROUTEID
                                           AND SYSSERIALNO = Q_SYSSERIALNO
                                           AND EVENTSEQNO <> '10'
                                           AND EVENTPOINT <> 'CBS'
                                           AND VIRTUALSTATION = 'N'
                                           AND EVENTSEQNO >
                                               (SELECT EVENTSEQNO
                                                  FROM SFCROUTEDEFB
                                                 WHERE     ROUTEID = B.ROUTEID
                                                       AND EVENTPOINT =
                                                           B.NEXTEVENT)
                           ORDER BY EVENTSEQNO;

        RES := 'OK CHECK_SN';
    ELSIF IN_EVENT = 'SKIP_STATION'
    THEN
        Q_IN_DATA := JSON (IN_DATA);
        Q_SYSSERIALNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SYSSERIALNO');
        Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
        Q_LANGUAGE := JSON_EXT.GET_STRING (Q_IN_DATA, 'LANGUAGE');
        Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');
        Q_CURRENT_STATION :=
            JSON_EXT.GET_STRING (Q_IN_DATA, 'CURRENT_STATION');
        Q_NEXT_STATION := JSON_EXT.GET_STRING (Q_IN_DATA, 'NEXT_STATION');
        Q_REASON := JSON_EXT.GET_STRING (Q_IN_DATA, 'REASON');

        UPDATE MFWORKSTATUS
           SET NEXTEVENT = Q_NEXT_STATION,
               LASTEDITDT = SYSDATE,
               LASTEDITBY = Q_EMP_NO
         WHERE SYSSERIALNO = Q_SYSSERIALNO;

        INSERT INTO SFISM4.R_MES_LOG (EMP_NO,
                                      PRG_NAME,
                                      IP_CLIENT,
                                      ACTION_TYPE,
                                      ACTION_DESC,
                                      TIME)
                 VALUES (
                            Q_EMP_NO,
                            'HWS_SKIP_STATION',
                            Q_IP_CLIENT,
                            Q_SYSSERIALNO,
                               Q_CURRENT_STATION
                            || ' --> '
                            || Q_NEXT_STATION
                            || ' | Reason: '
                            || Q_REASON,
                            SYSDATE);

        RES :=
               'OK  Skip station '
            || Q_SYSSERIALNO
            || ': '
            || Q_CURRENT_STATION
            || ' --> '
            || Q_NEXT_STATION;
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
               'EXCEPTION AP.HWS_SKIP_STATION:'
            || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
        ROLLBACK;
END;
/

