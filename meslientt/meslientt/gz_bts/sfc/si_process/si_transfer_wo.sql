CREATE OR REPLACE PROCEDURE AP.SI_TRANSFER_WO (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     CLOB,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Create by Bui Xuan Hieu 2023/11/07--------------------------
    Q_IN_DATA        JSON;
    Q_SYSSERIALNO    SFCRUNTIME.MFWORKSTATUS.SYSSERIALNO%TYPE;
    Q_WO             SFCRUNTIME.MFWORKSTATUS.WORKORDERNO%TYPE;
    Q_ROUTEID        SFCRUNTIME.MFWORKSTATUS.ROUTEID%TYPE;
    Q_EVENTPOINT     SFCRUNTIME.MFWORKSTATUS.NEXTEVENT%TYPE;
    Q_FACTORYID      SFCRUNTIME.MFWORKORDER.FACTORYID%TYPE;
    Q_SKUNO          SFCRUNTIME.MFWORKORDER.SKUNO%TYPE;
    Q_SKUNON         SFCRUNTIME.MFWORKORDER.SKUNO%TYPE;
    Q_SKUNOO         SFCRUNTIME.MFWORKORDER.SKUNO%TYPE;
    Q_WORKORDERQTY   SFCRUNTIME.MFWORKORDER.WORKORDERQTY%TYPE;
    Q_STATION        SFCCONFIG.SFCROUTEDEFB.EVENTPOINT%TYPE;
    Q_ACTION_DESC    SFISM4.R_MES_LOG.ACTION_DESC%TYPE;
    Q_ACTION_TYPE    SFISM4.R_MES_LOG.ACTION_TYPE%TYPE;
    Q_IP_CLIENT      SFISM4.R_MES_LOG.IP_CLIENT%TYPE;
    Q_PACKED         SFCRUNTIME.MFWORKSTATUS.PACKED%TYPE;
    Q_COMPLETED      SFCRUNTIME.MFWORKSTATUS.COMPLETED%TYPE;
    Q_SHIPPED        SFCRUNTIME.MFWORKSTATUS.SHIPPED%TYPE;
    Q_NEXTEVENT      SFCRUNTIME.MFWORKSTATUS.NEXTEVENT%TYPE;
    Q_CURRENTEVENT   SFCRUNTIME.MFWORKSTATUS.CURRENTEVENT%TYPE;
    Q_PARENTSN       SFCRUNTIME.MFWORKSTATUS.PARENTSN%TYPE;
    Q_REPAIRHELD     SFCRUNTIME.MFWORKSTATUS.REPAIRHELD%TYPE;
    Q_JOBSTARTED     SFCRUNTIME.MFWORKORDER.JOBSTARTED%TYPE;
    Q_CLOSED         SFCRUNTIME.MFWORKORDER.CLOSED%TYPE;
    Q_SCANNED_QTY    NUMBER;
    Q_SN_TEMP        VARCHAR2 (20);
    Q_EMP_NO         VARCHAR2 (20);
    Q_SKUNO_SMT      VARCHAR2 (20);
    Q_COUNT          NUMBER;
    Q_WOQTY          VARCHAR2 (20);
    Q_WOCOUNT        VARCHAR2 (20);
    Q_LANGUAGE       VARCHAR2 (20);
    Q_EXIT           EXCEPTION;

    CURSOR Q_TABLE_WO_INFOR (Q_WO_IN IN VARCHAR2)
    IS
        SELECT FACTORYID,
               SUBSTR (SKUNO, 0, 7)     SKUNO,
               ROUTEID,
               WORKORDERQTY
          FROM MFWORKORDER
         WHERE WORKORDERNO = Q_WO_IN;

    CURSOR Q_TABLE_STATION (Q_ROUTEID_IN IN VARCHAR2)
    IS
          SELECT EVENTPOINT
            FROM SFCROUTEDEFB
           WHERE ROUTEID = Q_ROUTEID_IN
        ORDER BY EVENTSEQNO;
BEGIN
    RES := 'NG';

    Q_IN_DATA := JSON (IN_DATA);

    OPEN RES_TABLE FOR SELECT 'NO DATA RETURN' MESSAGE FROM DUAL;

    IF IN_EVENT = 'CHECK_WO'
    THEN
        Q_WO := JSON_EXT.GET_STRING (Q_IN_DATA, 'WO');
        Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
        Q_LANGUAGE := JSON_EXT.GET_STRING (Q_IN_DATA, 'LANGUAGE');

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM MFWORKORDER
         WHERE WORKORDERNO = Q_WO;

        IF Q_COUNT = 0
        THEN
            RES := AP.FNC_GET_MESSAGE_BY_EC (Q_LANGUAGE, 'BTSSFC00009');
            RAISE Q_EXIT;
        END IF;

        SELECT JOBSTARTED, CLOSED
          INTO Q_JOBSTARTED, Q_CLOSED
          FROM MFWORKORDER
         WHERE WORKORDERNO = Q_WO;

        IF Q_JOBSTARTED <> 1
        THEN
            RES := AP.FNC_GET_MESSAGE_BY_EC (Q_LANGUAGE, 'BTSSFC00052');
            RAISE Q_EXIT;
        END IF;

        IF Q_CLOSED <> 0
        THEN
            RES := AP.FNC_GET_MESSAGE_BY_EC (Q_LANGUAGE, 'BTSSFC00068');
            RAISE Q_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM MFWORKORDERSPACE
         WHERE     WORKORDERNO = Q_WO
               AND SYSSERIALNO >= '*PCBA'
               AND SYSSERIALNO <= '*PCBA-99999999'
               AND ROWNUM = 1;

        IF Q_COUNT = 0
        THEN
            RES := AP.FNC_GET_MESSAGE_BY_EC (Q_LANGUAGE, 'BTSSFC00016');
            RAISE Q_EXIT;
        END IF;

        --PE request orderno: 2024061317085894
        --(always FI, except EMP_NO who has 'TRANSFER_WO_UNCHECK_SKUNO' permission, be able to select others station )
        SELECT COUNT (*)
          INTO Q_COUNT
          FROM SFIS1.C_MES_PRIVILEGE
         WHERE EMP_NO = Q_EMP_NO AND MENU_CODE = 'transfer_wo_uncheck_skuno';

        IF Q_COUNT > 0
        THEN
            OPEN RES_TABLE FOR SELECT SYSSERIALNO,
                                      WORKORDERNO,
                                      FACTORYID,
                                      PACKED,
                                      COMPLETED,
                                      SHIPPED,
                                      REPAIRHELD,
                                      CURRENTEVENT,
                                      NEXTEVENT,
                                      LASTEDITBY,
                                      LASTEDITDT,
                                      ''     EVENTPOINT,
                                      0      EVENTSEQNO
                                 FROM MFWORKSTATUS
                                WHERE WORKORDERNO = Q_WO
                               UNION
                               SELECT '',
                                      '',
                                      '',
                                      0,
                                      0,
                                      0,
                                      0,
                                      '',
                                      '',
                                      '',
                                      SYSDATE,
                                      EVENTPOINT,
                                      EVENTSEQNO
                                 FROM SFCROUTEDEFB
                                WHERE ROUTEID IN (SELECT ROUTEID
                                                    FROM MFWORKORDER
                                                   WHERE WORKORDERNO = Q_WO)
                               ORDER BY EVENTSEQNO;
        ELSE
            OPEN RES_TABLE FOR
                SELECT SYSSERIALNO,
                       WORKORDERNO,
                       FACTORYID,
                       PACKED,
                       COMPLETED,
                       SHIPPED,
                       REPAIRHELD,
                       CURRENTEVENT,
                       NEXTEVENT,
                       LASTEDITBY,
                       LASTEDITDT,
                       ''     EVENTPOINT,
                       0      EVENTSEQNO
                  FROM MFWORKSTATUS
                 WHERE WORKORDERNO = Q_WO
                UNION
                SELECT '',
                       '',
                       '',
                       0,
                       0,
                       0,
                       0,
                       '',
                       '',
                       '',
                       SYSDATE,
                       'FI'     AS EVENTPOINT,
                       1        EVENTSEQNO
                  FROM DUAL;
        END IF;

        RES := 'OK Check Workorder --> ' || Q_WO;
    ELSIF IN_EVENT = 'CHECK_DATA'
    THEN
        Q_SYSSERIALNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SYSSERIALNO');
        Q_WO := JSON_EXT.GET_STRING (Q_IN_DATA, 'WORKORDERNO');
        Q_STATION := JSON_EXT.GET_STRING (Q_IN_DATA, 'TO_STATION');
        Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
        Q_LANGUAGE := JSON_EXT.GET_STRING (Q_IN_DATA, 'LANGUAGE');
        Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');

        SELECT COUNT (*)
          INTO Q_WOCOUNT
          FROM MFWORKSTATUS
         WHERE WORKORDERNO = Q_WO;

        IF Q_SYSSERIALNO IS NULL
        THEN
            RES :=
                'IN_EVENT = CHECK_DATA => IN_DATA DO NOT HAVE Q_SYSSERIALNO. PLEASE CALL IT CHECK!';

            RAISE Q_EXIT;
        END IF;

        IF Q_WO IS NULL
        THEN
            RES :=
                'IN_EVENT = CHECK_DATA => IN_DATA DO NOT HAVE Q_WO. PLEASE CALL IT CHECK!';

            RAISE Q_EXIT;
        END IF;

        IF Q_EMP_NO IS NULL
        THEN
            RES :=
                'IN_EVENT = CHECK_DATA => IN_DATA DO NOT HAVE Q_EMP_NO. PLEASE CALL IT CHECK!';

            RAISE Q_EXIT;
        END IF;


        --        IF Q_SKUNON IN ('092848A.101A')
        --        THEN    -- Simba add 2024/06/14 , PE request orderno: 2024061317085894
        --            IF Q_EVENTPOINT <> 'FI'
        --            THEN
        --                RES :=
        --                       'FOR SKUNO ('
        --                    || Q_SKUNON
        --                    || '), PLEASE CHOOSE STATION IS: FI';
        --                RAISE Q_EXIT;
        --            END IF;
        --        END IF;


        SELECT COUNT (*)
          INTO Q_COUNT
          FROM MFWORKSTATUS
         WHERE SYSSERIALNO = Q_SYSSERIALNO;

        IF Q_COUNT = 0
        THEN
            RES := AP.FNC_GET_MESSAGE_BY_EC (Q_LANGUAGE, 'BTSSFC00006');
            RAISE Q_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM MFWORKSTATUS
         WHERE SYSSERIALNO = Q_SYSSERIALNO AND WORKORDERNO = Q_WO;

        IF Q_COUNT > 0
        THEN
            RES := 'This SN is included in the WO: ' || Q_WO;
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

        IF Q_COMPLETED = 0
        THEN
            SELECT COUNT (*)
              INTO Q_COUNT
              FROM SFIS1.C_MES_PRIVILEGE
             WHERE     EMP_NO = Q_EMP_NO
                   AND MENU_CODE = 'transfer_wo_uncheck_jobfinish';

            IF Q_COUNT = 0
            THEN
                RES := AP.FNC_GET_MESSAGE_BY_EC (Q_LANGUAGE, 'BTSSFC00147');
                RAISE Q_EXIT;
            END IF;
        END IF;

        IF Q_SHIPPED = 1
        THEN
            RES :=
                   AP.FNC_GET_MESSAGE_BY_EC (Q_LANGUAGE, 'BTSSFC00004')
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

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM MFWORKORDER A, MFWORKSTATUS B
         WHERE     A.WORKORDERNO = B.WORKORDERNO
               AND SYSSERIALNO = Q_SYSSERIALNO
               AND SKUNO IN ('092848A.101',
                             '092848B.102',
                             '091914A.101',
                             '090485A.101',
                             '093489A.102',
                             '093489D.102',
                             '093489D.103',
                             '093548A.102',
                             '093548D.102',
                             '093548D.103',
                             '093563A.102',
                             '093563D.102',
                             '093563D.103',
                             '093562A.102',
                             '093562D.102',
                             '093562D.103',
                             '092848A.102');

        IF Q_COUNT = 0
        THEN
            SELECT COUNT (*)
              INTO Q_COUNT
              FROM SFCREPAIRMAIN
             WHERE    SYSSERIALNO = Q_SYSSERIALNO
                   OR SUBSTR (SYSSERIALNO, 4) = Q_SYSSERIALNO;

            IF Q_COUNT > 0
            THEN
                RES :=
                       AP.FNC_GET_MESSAGE_BY_EC (Q_LANGUAGE, 'BTSSFC00144')
                    || ' --> '
                    || Q_SYSSERIALNO;
                RAISE Q_EXIT;
            END IF;
        END IF;

        SELECT SKUNO
          INTO Q_SKUNON
          FROM MFWORKORDER
         WHERE WORKORDERNO = Q_WO;

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM MFSYSEVENT
         WHERE     SYSSERIALNO = Q_SYSSERIALNO
               AND EVENTNAME IN ('SILOADING', 'SMTLOADING');

        IF Q_COUNT = 0
        THEN
            RES := 'NO DATA LOADING';
            RAISE Q_EXIT;
        END IF;

        SELECT SUBSTR (SKUNO, 0, 8)
          INTO Q_SKUNOO
          FROM MFSYSEVENT
         WHERE     SYSSERIALNO = Q_SYSSERIALNO
               AND EVENTNAME IN ('SILOADING', 'SMTLOADING');

        IF Q_SKUNOO <> Q_SKUNON
        THEN
            SELECT COUNT (*)
              INTO Q_COUNT
              FROM SFIS1.C_MES_PRIVILEGE
             WHERE     MENU_CODE = 'transfer_wo_uncheck_skuno'
                   AND EMP_NO = Q_EMP_NO; -- Simba add 2024/05/17 for not check skuno if NOKIA request

            IF Q_COUNT = 0
            THEN
                RES := 'SKUNO IS WRONG！ ' || Q_SKUNON || ' <> ' || Q_SKUNOO;
                RAISE Q_EXIT;
            END IF;
        END IF;

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM MFSYSCSERIAL
         WHERE CSERIALNO = Q_SYSSERIALNO;

        IF Q_COUNT > 0
        THEN
            RES := AP.FNC_GET_MESSAGE_BY_EC (Q_LANGUAGE, 'BTSSFC00112');
            RAISE Q_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM MFWORKORDERSPACE
         WHERE     WORKORDERNO = Q_WO
               AND SYSSERIALNO >= '*PCBA'
               AND SYSSERIALNO <= '*PCBA-99999999'
               AND ROWNUM = 1;

        IF Q_COUNT = 0
        THEN
            RES := 'WO IS FULL!';
            RAISE Q_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO Q_SCANNED_QTY
          FROM MFWORKSTATUS
         WHERE WORKORDERNO = Q_WO;

        SELECT WORKORDERQTY
          INTO Q_WOQTY
          FROM MFWORKORDER
         WHERE WORKORDERNO = Q_WO;

        IF Q_SCANNED_QTY >= Q_WOQTY
        THEN
            RES := 'WO IS FULL!';
            RAISE Q_EXIT;
        END IF;

        ---------------------SIMBA ADD FOR CONTROL SEMI-FINISHED GOODS CMS202411131219312456-----------------
        IF LENGTH (Q_SKUNON) = 8
        THEN
            SELECT COUNT (*)
              INTO Q_COUNT
              FROM MFWORKSTATUS
             WHERE WORKORDERNO = Q_WO;

            IF Q_COUNT > 0
            THEN
                SELECT SYSSERIALNO
                  INTO Q_SN_TEMP
                  FROM MFWORKSTATUS
                 WHERE WORKORDERNO = Q_WO AND ROWNUM = 1;

                SELECT SKUNO
                  INTO Q_SKUNO_SMT
                  FROM MFSYSEVENT
                 WHERE     SYSSERIALNO = Q_SN_TEMP
                       AND EVENTNAME IN ('SMTLOADING', 'SILOADING')
                       AND ROWNUM = 1;

                SELECT COUNT (*)
                  INTO Q_COUNT
                  FROM MFSYSEVENT
                 WHERE     SYSSERIALNO = Q_SYSSERIALNO
                       AND EVENTNAME IN ('SMTLOADING', 'SILOADING')
                       AND SKUNO <> Q_SKUNO_SMT;

                IF Q_COUNT > 0
                THEN
                    RES :=
                        AP.FNC_GET_MESSAGE_BY_EC (Q_LANGUAGE, 'BTSSFC00138');
                    RAISE Q_EXIT;
                END IF;
            END IF;
        END IF;

        ---------------------END SIMBA ADD FOR CONTROL SEMI-FINISHED GOODS CMS202411131219312456-----------------


        SELECT MIN (SYSSERIALNO)
          INTO Q_SN_TEMP
          FROM MFWORKORDERSPACE
         WHERE WORKORDERNO = Q_WO AND SYSSERIALNO <= '*PCBA-99999999';

        UPDATE MFWORKORDERSPACE
           SET SYSSERIALNO = Q_SYSSERIALNO
         WHERE WORKORDERNO = Q_WO AND SYSSERIALNO = Q_SN_TEMP;

        INSERT INTO MFWORKSTATUS
            SELECT 'TR1' || SYSSERIALNO     AS SYSSERIALNO,
                   WORKORDERNO,
                   FACTORYID,
                   BUILDNO,
                   ROUTEID,
                   PACKED,
                   PACKDATE,
                   COMPLETED,
                   COMPLETEDATE,
                   '1'                      AS SHIPPED,
                   SHIPDATE,
                   REPAIRHELD,
                   CURRENTEVENT,
                   NEXTEVENT,
                   QUITED,
                   QUITDATE,
                   PRODUCTSTATUS,
                   RESEATCOUNT,
                   RESEAT,
                   LASTEDITBY,
                   LASTEDITDT,
                   LOCATION,
                   ''                       AS BOXSN,
                   STOCKSTATUS,
                   STOCKINTIME,
                   STOCKOUTTIME,
                   PRODUCTIONLINE,
                   PARENTSN
              FROM MFWORKSTATUS
             WHERE SYSSERIALNO = Q_SYSSERIALNO;

        SELECT ROUTEID, FACTORYID
          INTO Q_ROUTEID, Q_FACTORYID
          FROM MFWORKORDER
         WHERE WORKORDERNO = Q_WO;

        --update new data
        UPDATE MFWORKSTATUS
           SET WORKORDERNO = Q_WO,
               FACTORYID = Q_FACTORYID,
               ROUTEID = Q_ROUTEID,
               COMPLETED = '0',
               PACKED = '0',
               CURRENTEVENT = 'TRANSFER_WO',
               NEXTEVENT = 'FI',
               LASTEDITBY = Q_EMP_NO,
               LASTEDITDT = SYSDATE,
               BOXSN = Q_SYSSERIALNO,
               PRODUCTIONLINE = 'BTS',
               LOCATION = ''
         WHERE SYSSERIALNO = Q_SYSSERIALNO;

        --insert event into r117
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
                     'TRANSFER_WO',
                     SYSDATE,
                     Q_FACTORYID,
                     'TRANSFER_WO',
                     'SHIFT',
                     Q_EMP_NO,
                     'FRESH',
                     Q_SKUNON,
                     Q_WO,
                     Q_SYSSERIALNO,
                     '1',
                     '0');

        INSERT INTO SFISM4.R_MES_LOG (EMP_NO,
                                      PRG_NAME,
                                      IP_CLIENT,
                                      ACTION_TYPE,
                                      ACTION_DESC,
                                      TIME)
                 VALUES (
                            Q_EMP_NO,
                            'CLOUD_MES_WEB',
                            Q_IP_CLIENT,
                            'Transfer WO',
                               'Transfer SN('
                            || Q_SYSSERIALNO
                            || ') into WO('
                            || Q_WO
                            || ')',
                            SYSDATE);

        OPEN RES_TABLE FOR
              SELECT ROW_NUMBER () OVER (ORDER BY LASTEDITDT DESC)     AS NO,
                     SYSSERIALNO,
                     WORKORDERNO,
                     FACTORYID,
                     PACKED,
                     COMPLETED,
                     SHIPPED,
                     REPAIRHELD,
                     CURRENTEVENT,
                     NEXTEVENT,
                     LASTEDITBY,
                     LASTEDITDT
                FROM MFWORKSTATUS
               WHERE WORKORDERNO = Q_WO
            ORDER BY LASTEDITDT DESC;

        RES := 'OK Tranfer WO --> ' || Q_SYSSERIALNO;
    END IF;

    COMMIT;
EXCEPTION
    WHEN Q_EXIT
    THEN
        ROLLBACK;
    WHEN OTHERS
    THEN
        RES :=
               'EXCEPTION AP.TRANSFER_WO:'
            || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;

        ROLLBACK;
END;
/