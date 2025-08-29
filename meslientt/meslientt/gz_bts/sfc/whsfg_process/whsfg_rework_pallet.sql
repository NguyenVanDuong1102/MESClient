/* Formatted on 9/27/2024 10:33:32 AM (QP5 v5.391) */
CREATE OR REPLACE PROCEDURE AP.WHSFG_REWORK_PALLET (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     CLOB,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Create by Bui Xuan Hieu 2023/11/07--------------------------
    Q_IN_DATA       JSON;
    Q_PALLET_NO     SFCRUNTIME.MFWORKSTATUS.LOCATION%TYPE;
    Q_ROUTEID       SFCRUNTIME.MFWORKSTATUS.ROUTEID%TYPE;
    Q_OLD_STATION   SFCRUNTIME.MFWORKSTATUS.NEXTEVENT%TYPE;
    Q_NEW_STATION   SFCRUNTIME.MFWORKSTATUS.NEXTEVENT%TYPE;
    Q_NEXTEVENT     SFCRUNTIME.MFWORKSTATUS.NEXTEVENT%TYPE;
    Q_SHIPPED       SFCRUNTIME.MFWORKSTATUS.SHIPPED%TYPE;
    Q_ACTION_DESC   SFISM4.R_MES_LOG.ACTION_DESC%TYPE;
    Q_ACTION_TYPE   SFISM4.R_MES_LOG.ACTION_TYPE%TYPE;
    Q_IP_CLIENT     SFISM4.R_MES_LOG.IP_CLIENT%TYPE;
    Q_EMP_NO        VARCHAR2 (20);
    Q_LANGUAGE      VARCHAR2 (20);
    Q_COUNT         NUMBER;
    Q_EXIT          EXCEPTION;
BEGIN
    RES := 'NG';

    Q_IN_DATA := Json (IN_DATA);

    OPEN RES_TABLE FOR SELECT 'NO DATA RETURN' MESSAGE FROM DUAL;

    IF IN_EVENT = 'CHECK_PALLET'
    THEN
        Q_PALLET_NO := JSON_EXT.Get_string (Q_IN_DATA, 'PALLET_NO');
        Q_LANGUAGE := JSON_EXT.Get_string (Q_IN_DATA, 'LANGUAGE');

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM MFWORKSTATUS
         WHERE LOCATION = Q_PALLET_NO;

        IF Q_COUNT > 0
        THEN
            SELECT ROUTEID, SHIPPED, NEXTEVENT
              INTO Q_ROUTEID, Q_SHIPPED, Q_NEXTEVENT
              FROM MFWORKSTATUS
             WHERE LOCATION = Q_PALLET_NO AND ROWNUM = 1;

            IF     LENGTH (Q_ROUTEID) > 16
               AND Q_PALLET_NO <> '2024090578'
               AND INSTR (Q_ROUTEID, 'NSG SMT ROUTE-BPD') > 0
            THEN
                RES := AP.FNC_GET_MESSAGE_BY_EC (Q_LANGUAGE, 'BTSSFC00108');
            ELSE
                IF Q_SHIPPED = '1'
                THEN
                    RES :=
                        AP.FNC_GET_MESSAGE_BY_EC (Q_LANGUAGE, 'BTSSFC00004');
                ELSE
                    IF Q_NEXTEVENT = 'REWORK'
                    THEN
                        RES :=
                            'NEXTEVENT OF THIS PALLET IS REWORK, CANNOT BE DONE!';
                    ELSE
                        SELECT COUNT (*)
                          INTO Q_COUNT
                          FROM R_SHIPPING_PALLET_DETAIL
                         WHERE PALLETNO = Q_PALLET_NO;

                        IF Q_COUNT > 0
                        THEN
                            RES :=
                                AP.FNC_GET_MESSAGE_BY_EC (Q_LANGUAGE,
                                                          'BTSSFC00109');
                        ELSE
                            IF Q_NEXTEVENT = 'JOBFINISH'
                            THEN
                                --do someting when nextevent = 'JOBFINISH'
                                SELECT COUNT (*)
                                  INTO Q_COUNT
                                  FROM SFCROUTEDEFB
                                 WHERE ROUTEID IN
                                           (SELECT DISTINCT ROUTEID
                                              FROM MFWORKSTATUS
                                             WHERE LOCATION = Q_PALLET_NO);

                                IF Q_COUNT > 0
                                THEN
                                    OPEN RES_TABLE FOR
                                          SELECT *
                                            FROM SFCROUTEDEFB
                                           WHERE ROUTEID IN
                                                     (SELECT DISTINCT ROUTEID
                                                        FROM MFWORKSTATUS
                                                       WHERE LOCATION =
                                                             Q_PALLET_NO)
                                        ORDER BY EVENTSEQNO;

                                    RES := 'OK CHECK PALLET AND GET STATION';
                                ELSE
                                    RES :=
                                        AP.FNC_GET_MESSAGE_BY_EC (
                                            Q_LANGUAGE,
                                            'BTSSFC00094');
                                END IF;
                            ELSE
                                  --do someting when nextevent != 'JOBFINISH'
                                  SELECT COUNT (*)
                                    INTO Q_COUNT
                                    FROM SFCROUTEDEFB
                                   WHERE     EVENTSEQNO <=
                                             (SELECT EVENTSEQNO
                                                FROM SFCROUTEDEFB
                                               WHERE     EVENTPOINT IN
                                                             (SELECT DISTINCT
                                                                     NEXTEVENT
                                                                FROM MFWORKSTATUS
                                                               WHERE LOCATION =
                                                                     Q_PALLET_NO)
                                                     AND ROUTEID IN
                                                             (SELECT DISTINCT
                                                                     ROUTEID
                                                                FROM MFWORKSTATUS
                                                               WHERE LOCATION =
                                                                     Q_PALLET_NO))
                                         AND ROUTEID IN
                                                 (SELECT DISTINCT ROUTEID
                                                    FROM MFWORKSTATUS
                                                   WHERE LOCATION = Q_PALLET_NO)
                                ORDER BY EVENTSEQNO;

                                IF Q_COUNT > 0
                                THEN
                                    OPEN RES_TABLE FOR
                                          SELECT *
                                            FROM SFCROUTEDEFB
                                           WHERE     EVENTSEQNO <=
                                                     (SELECT EVENTSEQNO
                                                        FROM SFCROUTEDEFB
                                                       WHERE     EVENTPOINT IN
                                                                     (SELECT DISTINCT
                                                                             NEXTEVENT
                                                                        FROM MFWORKSTATUS
                                                                       WHERE LOCATION =
                                                                             Q_PALLET_NO)
                                                             AND ROUTEID IN
                                                                     (SELECT DISTINCT
                                                                             ROUTEID
                                                                        FROM MFWORKSTATUS
                                                                       WHERE LOCATION =
                                                                             Q_PALLET_NO))
                                                 AND ROUTEID IN
                                                         (SELECT DISTINCT
                                                                 ROUTEID
                                                            FROM MFWORKSTATUS
                                                           WHERE LOCATION =
                                                                 Q_PALLET_NO)
                                        ORDER BY EVENTSEQNO;

                                    RES := 'OK CHECK PALLET AND GET STATION';
                                ELSE
                                    RES :=
                                        AP.FNC_GET_MESSAGE_BY_EC (
                                            Q_LANGUAGE,
                                            'BTSSFC00094');
                                END IF;
                            END IF;
                        END IF;
                    END IF;
                END IF;
            END IF;
        ELSE
            RES := AP.FNC_GET_MESSAGE_BY_EC (Q_LANGUAGE, 'BTSSFC00025');
        END IF;
    ELSIF IN_EVENT = 'GET_SN_FROM_PALLET'
    THEN
        Q_PALLET_NO := JSON_EXT.Get_string (Q_IN_DATA, 'PALLET_NO');
        Q_LANGUAGE := JSON_EXT.Get_string (Q_IN_DATA, 'LANGUAGE');

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM MFWORKSTATUS
         WHERE LOCATION = Q_PALLET_NO;

        IF Q_COUNT > 0
        THEN
            OPEN RES_TABLE FOR SELECT *
                                 FROM MFWORKSTATUS
                                WHERE LOCATION = Q_PALLET_NO;

            RES := 'OK GET_SN_FROM_PALLET';
        ELSE
            RES := AP.FNC_GET_MESSAGE_BY_EC (Q_LANGUAGE, 'BTSSFC00025');
        END IF;
    ELSIF IN_EVENT = 'REWORK_BY_PALT_WHS'
    THEN
        Q_PALLET_NO := JSON_EXT.Get_string (Q_IN_DATA, 'PALLET_NO');
        Q_OLD_STATION := JSON_EXT.Get_string (Q_IN_DATA, 'OLD_STATION');
        Q_NEW_STATION := JSON_EXT.Get_string (Q_IN_DATA, 'NEW_STATION');
        Q_EMP_NO := JSON_EXT.Get_string (Q_IN_DATA, 'EMP_NO');
        Q_ROUTEID := JSON_EXT.Get_string (Q_IN_DATA, 'ROUTEID');
        Q_LANGUAGE := JSON_EXT.Get_string (Q_IN_DATA, 'LANGUAGE');

        IF Q_ROUTEID IS NULL
        THEN
            RES :=
                'IN_EVENT = REWORK_BY_PALT => IN_DATA do not have Q_ROUTEID. Please call IT check!';

            RAISE Q_EXIT;
        END IF;

        IF Q_EMP_NO IS NULL
        THEN
            RES :=
                'IN_EVENT = REWORK_BY_PALT => IN_DATA do not have EMP_NO. Please call IT check!';

            RAISE Q_EXIT;
        END IF;

        IF Q_PALLET_NO IS NULL
        THEN
            RES :=
                'IN_EVENT = REWORK_BY_PALT => IN_DATA do not have Q_PALLET_NO. Please call IT check!';

            RAISE Q_EXIT;
        END IF;

        IF Q_OLD_STATION IS NULL
        THEN
            RES :=
                'IN_EVENT = REWORK_BY_PALT => IN_DATA do not have Q_OLD_STATION. Please call IT check!';

            RAISE Q_EXIT;
        END IF;

        IF Q_NEW_STATION IS NULL
        THEN
            RES :=
                'IN_EVENT = REWORK_BY_PALT => IN_DATA do not have Q_NEW_STATION. Please call IT check!';

            RAISE Q_EXIT;
        END IF;

        IF Q_OLD_STATION = 'JOBFINISH'
        THEN
            --unlink keypart
            DELETE MFSYSCSERIAL
             WHERE     SYSSERIALNO IN (SELECT SYSSERIALNO
                                         FROM MFWORKSTATUS
                                        WHERE LOCATION = Q_PALLET_NO)
                   AND EVENTPOINT IN
                           (SELECT EVENTPOINT
                              FROM SFCROUTEDEFB
                             WHERE     ROUTEID = Q_ROUTEID
                                   AND EVENTSEQNO >=
                                       (SELECT EVENTSEQNO
                                          FROM SFCROUTEDEFB
                                         WHERE     ROUTEID = Q_ROUTEID
                                               AND EVENTPOINT = Q_NEW_STATION));

            --update SFCSHIPPACK
            UPDATE SFCSHIPPACK
               SET STUFFINGQTY = '0'
             WHERE PACKNO = Q_PALLET_NO;

            --update finsihed qty r105
            FOR GET_WO IN (  SELECT WORKORDERNO, COUNT (*) PQTY
                               FROM MFWORKSTATUS
                              WHERE LOCATION = Q_PALLET_NO
                           GROUP BY WORKORDERNO)
            LOOP
                UPDATE MFWORKORDER
                   SET FINISHEDQTY = FINISHEDQTY - GET_WO.PQTY, CLOSED = '0'
                 WHERE WORKORDERNO = GET_WO.WORKORDERNO;
            END LOOP;

            --update r107
            UPDATE MFWORKSTATUS
               SET NEXTEVENT = Q_NEW_STATION,
                   LOCATION = '',
                   COMPLETED = '0',
                   PACKED = '0'
             WHERE LOCATION = Q_PALLET_NO;

            --get sn
            OPEN RES_TABLE FOR
                SELECT *
                  FROM MFWORKSTATUS
                 WHERE SYSSERIALNO IN
                           (SELECT SYSSERIALNO
                              FROM MFWORKSTATUS
                                       AS OF TIMESTAMP SYSDATE - 10 / 1440
                             WHERE LOCATION = Q_PALLET_NO);

            RES := 'OK! REWORK SUCCESSFUL!!';
        ELSE
            RES :=
                'THIS PALLET HAS NOT BEEN FINISHED!! CANNOT REWORK BY THIS FUNCTION!!';
        END IF;
    ELSIF IN_EVENT = 'SAVE_LOG'
    THEN
        Q_EMP_NO := JSON_EXT.Get_string (Q_IN_DATA, 'EMP_NO');

        Q_ACTION_TYPE := JSON_EXT.Get_string (Q_IN_DATA, 'ACTION_TYPE');

        Q_ACTION_DESC := JSON_EXT.Get_string (Q_IN_DATA, 'ACTION_DESC');

        Q_IP_CLIENT := JSON_EXT.Get_string (Q_IN_DATA, 'IP_CLIENT');

        INSERT INTO SFISM4.R_MES_LOG (EMP_NO,
                                      PRG_NAME,
                                      IP_CLIENT,
                                      ACTION_TYPE,
                                      ACTION_DESC,
                                      TIME)
             VALUES (Q_EMP_NO,
                     'CLOUD_MES_WEB',
                     Q_IP_CLIENT,
                     Q_ACTION_TYPE,
                     Q_ACTION_DESC,
                     SYSDATE);

        RES := 'OK! SAVE LOG REWORK SUCCESSFUL!';
    END IF;

    COMMIT;
EXCEPTION
    WHEN Q_EXIT
    THEN
        ROLLBACK;
    WHEN OTHERS
    THEN
        RES :=
               'EXCEPTION AP.WHSFG_REWORK_PALLET:'
            || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;

        ROLLBACK;
END;
/
