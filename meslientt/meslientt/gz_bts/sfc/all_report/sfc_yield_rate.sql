CREATE OR REPLACE PROCEDURE AP.SFC_YIELD_RATE (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     VARCHAR2,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Create by Simba 2024/04/27--------------------------
    Q_IN_DATA          JSON;
    Q_SKUNO            VARCHAR2 (30);
    Q_WORKORDERNO      VARCHAR2 (20);
    Q_REWORK           VARCHAR2 (10);
    Q_SQL              VARCHAR2 (1000);
    Q_REPAIRED         VARCHAR2 (30);
    Q_ROUTEID          VARCHAR2 (50);
    Q_TRANTYPE         VARCHAR2 (30);
    Q_POSTDATE         VARCHAR2 (30);
    Q_SHIFT            VARCHAR2 (20);
    Q_EVENTPOINT       VARCHAR2 (50);
    Q_MODULENO         VARCHAR2 (50);
    Q_PRODUCTIONLINE   VARCHAR2 (20);
    Q_START_DATE       VARCHAR2 (50);
    Q_END_DATE         VARCHAR2 (50);
    Q_CODENAME         VARCHAR2 (50);
    Q_TYPE             VARCHAR2 (20);
    Q_COUNT            INT;
    Q_EXIT             EXCEPTION;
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
    ELSIF IN_EVENT = 'GET_MODULE'
    THEN
        OPEN RES_TABLE FOR   SELECT DISTINCT CODENAME
                               FROM SFCCODELIKE
                           ORDER BY CODENAME;

        RES := 'OK GET_MODULE';
    ELSIF IN_EVENT = 'GET_WO'
    THEN
        OPEN RES_TABLE FOR SELECT *
                             FROM (  SELECT WORKORDERNO
                                       FROM MFWORKORDER
                                   ORDER BY WORKORDERDATE DESC)
                            WHERE ROWNUM <= 5000;

        RES := 'OK GET_WO';
    ELSIF IN_EVENT = 'GET_ROUTE'
    THEN
        Q_IN_DATA := JSON (IN_DATA);
        Q_WORKORDERNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'WORKORDERNO');
        Q_SKUNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SKUNO');
        Q_CODENAME := JSON_EXT.GET_STRING (Q_IN_DATA, 'CODENAME');
        Q_TYPE := JSON_EXT.GET_STRING (Q_IN_DATA, 'TYPE');

        IF Q_WORKORDERNO <> 'ALL'
        THEN
            SELECT ROUTEID
              INTO Q_ROUTEID
              FROM MFWORKORDER
             WHERE WORKORDERNO = Q_WORKORDERNO;
        ELSE
            --            SELECT SFCROUTE
            --              INTO Q_ROUTEID
            --              FROM SFCCODELIKE
            --             WHERE SKUNO = Q_SKUNO;

            IF Q_TYPE = 'HWS'
            THEN
                SELECT DISTINCT SFCROUTE
                  INTO Q_ROUTEID
                  FROM SFCCODELIKE
                 WHERE     (SKUNO = Q_SKUNO OR CODENAME = Q_CODENAME)
                       AND PLANT = 'VNEC'
                       AND ROWNUM = 1;
            ELSE
                SELECT DISTINCT SFCROUTE
                  INTO Q_ROUTEID
                  FROM SFCCODELIKE
                 WHERE     (SKUNO = Q_SKUNO OR CODENAME = Q_CODENAME)
                       AND (PLANT != 'VNEC' OR PLANT IS NULL)
                       AND ROWNUM = 1;
            END IF;
        END IF;

        IF Q_ROUTEID IN ('MIMO-UNIT-AEQK',
                         'MIMO-UNIT-AEQU',
                         'MIMO-UNIT-AEQE',
                         'MIMO-UNIT-AEQE_I',
                         'MIMO-UNIT-AEQK_I',
                         'MIMO-UNIT-AEQM',
                         'MIMO-UNIT-AEQP',
                         'MIMO-UNIT-AEQP_I')
        THEN
            OPEN RES_TABLE FOR
                  SELECT *
                    FROM SFCROUTEDEFB
                   WHERE     ROUTEID = Q_ROUTEID
                         AND EVENTPOINT NOT IN ('M5_LH',
                                                'M3_FILTER',
                                                'SMP_1',
                                                'M4_ANT',
                                                'VI_7',
                                                'WEIGHT',
                                                'INLINE_AOI2',
                                                'INLINE_AOI1',
                                                'M4_TRX_C',
                                                'MIMO-UNIT-AEQP_I',
                                                'AMBER-UNIT-AEQI')
                ORDER BY EVENTSEQNO ASC;
        ELSIF Q_ROUTEID = 'AMBER-UNIT-AEQI'
        THEN
            OPEN RES_TABLE FOR   SELECT *
                                   FROM SFCROUTEDEFB
                                  WHERE     ROUTEID = Q_ROUTEID
                                        AND EVENTPOINT NOT IN ('INLINE_AOI2',
                                                               'M5_LH',
                                                               'SMP_1',
                                                               'M3_FILTER',
                                                               'M4_ANT',
                                                               'VI_7')
                                        AND BYPASSROUTE <> '1'
                               ORDER BY EVENTSEQNO ASC;
        ELSE
            OPEN RES_TABLE FOR   SELECT *
                                   FROM SFCROUTEDEFB
                                  WHERE ROUTEID = Q_ROUTEID
                               ORDER BY EVENTSEQNO ASC;
        END IF;

        RES := 'OK GET_ROUTE';
    ELSIF IN_EVENT = 'SEARCH_DATA'
    THEN
        Q_IN_DATA := JSON (IN_DATA);
        Q_TRANTYPE := JSON_EXT.GET_STRING (Q_IN_DATA, 'TRANTYPE');
        Q_POSTDATE := JSON_EXT.GET_STRING (Q_IN_DATA, 'POSTDATE');
        Q_SHIFT := JSON_EXT.GET_STRING (Q_IN_DATA, 'SHIFT');
        Q_EVENTPOINT := JSON_EXT.GET_STRING (Q_IN_DATA, 'EVENTPOINT');
        Q_WORKORDERNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'WORKORDERNO');
        Q_SKUNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SKUNO');
        Q_MODULENO := JSON_EXT.GET_STRING (Q_IN_DATA, 'MODULENO');
        Q_PRODUCTIONLINE := JSON_EXT.GET_STRING (Q_IN_DATA, 'PRODUCTIONLINE');
        Q_START_DATE := JSON_EXT.GET_STRING (Q_IN_DATA, 'START_DATE');
        Q_END_DATE := JSON_EXT.GET_STRING (Q_IN_DATA, 'END_DATE');
        Q_TYPE := JSON_EXT.GET_STRING (Q_IN_DATA, 'TYPE');

        IF Q_WORKORDERNO <> 'ALL'
        THEN
            SELECT ROUTEID
              INTO Q_ROUTEID
              FROM MFWORKORDER
             WHERE WORKORDERNO = Q_WORKORDERNO;
        ELSE
            --            SELECT SFCROUTE
            --              INTO Q_ROUTEID
            --              FROM SFCCODELIKE
            --             WHERE SKUNO = Q_SKUNO;
            IF Q_TYPE = 'HWS'
            THEN
                SELECT DISTINCT SFCROUTE
                  INTO Q_ROUTEID
                  FROM SFCCODELIKE
                 WHERE     (SKUNO = Q_SKUNO OR CODENAME = Q_CODENAME)
                       AND PLANT = 'VNEC'
                       AND ROWNUM = 1;
            ELSE
                SELECT DISTINCT SFCROUTE
                  INTO Q_ROUTEID
                  FROM SFCCODELIKE
                 WHERE     (SKUNO = Q_SKUNO OR CODENAME = Q_CODENAME)
                       AND (PLANT != 'VNEC' OR PLANT IS NULL)
                       AND ROWNUM = 1;
            END IF;
        END IF;

        AP.SFCYIELDRATEDETAIL_SP (Q_TRANTYPE,
                                  Q_POSTDATE,
                                  Q_SHIFT,
                                  Q_EVENTPOINT,
                                  '',
                                  Q_WORKORDERNO,
                                  Q_SKUNO,
                                  Q_MODULENO,
                                  Q_ROUTEID,
                                  Q_PRODUCTIONLINE,
                                  Q_START_DATE,
                                  Q_END_DATE,
                                  Q_TYPE,
                                  RES_TABLE);
        RES := 'OK SEARCH SUMBYWORKORDER';
    ELSIF IN_EVENT = 'SEARCH_DETAIL_STATION'
    THEN
        Q_IN_DATA := JSON (IN_DATA);
        Q_POSTDATE := JSON_EXT.GET_STRING (Q_IN_DATA, 'POSTDATE');
        Q_SHIFT := JSON_EXT.GET_STRING (Q_IN_DATA, 'SHIFT');
        Q_EVENTPOINT := JSON_EXT.GET_STRING (Q_IN_DATA, 'EVENTPOINT');
        Q_SKUNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SKUNO');
        Q_PRODUCTIONLINE := JSON_EXT.GET_STRING (Q_IN_DATA, 'PRODUCTIONLINE');

        --        Q_POSTDATE := '2024-05-12';
        --        Q_SHIFT := 'ALL';
        --        Q_EVENTPOINT := 'SILOADING';
        --        Q_SKUNO := '474914A.101';
        --        Q_PRODUCTIONLINE := 'ALL';

        Q_SQL := 'SELECT UPHDATE,
                           HOURPERIOD,
                           EVENTPOINT,';

        IF Q_PRODUCTIONLINE <> 'ALL'
        THEN
            Q_SQL := Q_SQL || 'PRODUCTIONLINE,';
        END IF;

        IF Q_SHIFT <> 'ALL'
        THEN
            Q_SQL := Q_SQL || 'SHIFT,';
        END IF;

        Q_SQL :=
               Q_SQL
            || 'SUM (INPUTUNIT)                                                 TOTAL_QTY,
                           SUM (OUTPUTUNIT)                                                PASS_QTY,
                           SUM (INPUTUNIT) - SUM (OUTPUTUNIT)                              FIAL_QTY,
                           ROUND ((SUM (OUTPUTUNIT) / SUM (INPUTUNIT)) * 100, 2) || ''%''    YIELD_RATE
                      FROM SFCUPHRATEDETAIL
                     WHERE     UPHDATE = '''
            || Q_POSTDATE
            || '''
                           AND EVENTPOINT = '''
            || Q_EVENTPOINT
            || '''
                           AND WORKORDERNO IN (SELECT WORKORDERNO FROM MFWORKORDER WHERE FACTORYID=''VNEB'' and SKUNO='''
            || Q_SKUNO
            || ''')';

        IF Q_PRODUCTIONLINE <> 'ALL'
        THEN
            Q_SQL :=
                   Q_SQL
                || 'AND PRODUCTIONLINE = '''
                || Q_PRODUCTIONLINE
                || '''';
        END IF;

        IF Q_SHIFT <> 'ALL'
        THEN
            Q_SQL := Q_SQL || 'AND SHIFT = ''' || Q_SHIFT || '''';
        END IF;

        Q_SQL := Q_SQL || 'GROUP BY HOURPERIOD,UPHDATE,EVENTPOINT';

        IF Q_PRODUCTIONLINE <> 'ALL'
        THEN
            Q_SQL := Q_SQL || ',PRODUCTIONLINE';
        END IF;

        IF Q_SHIFT <> 'ALL'
        THEN
            Q_SQL := Q_SQL || ',SHIFT';
        END IF;

        OPEN RES_TABLE FOR Q_SQL;

        RES := 'OK SEARCH DETAIL STATION';
    --RES := Q_SQL;
    ELSIF IN_EVENT = 'SEARCH_DATA_REPAIR'
    THEN
        Q_IN_DATA := JSON (IN_DATA);
        Q_TRANTYPE := JSON_EXT.GET_STRING (Q_IN_DATA, 'TRANTYPE');
        Q_SHIFT := JSON_EXT.GET_STRING (Q_IN_DATA, 'SHIFT');
        Q_EVENTPOINT := JSON_EXT.GET_STRING (Q_IN_DATA, 'EVENTPOINT');
        Q_WORKORDERNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'WORKORDERNO');
        Q_SKUNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SKUNO');
        Q_PRODUCTIONLINE := JSON_EXT.GET_STRING (Q_IN_DATA, 'PRODUCTIONLINE');
        Q_START_DATE := JSON_EXT.GET_STRING (Q_IN_DATA, 'START_DATE');
        Q_END_DATE := JSON_EXT.GET_STRING (Q_IN_DATA, 'END_DATE');
        Q_REWORK := JSON_EXT.GET_STRING (Q_IN_DATA, 'REWORK');
        Q_REPAIRED := 'ALL';
        Q_TYPE := JSON_EXT.GET_STRING (Q_IN_DATA, 'TYPE');


        --        Q_SKUNO       := chr(39)||Q_SKUNO      ||chr(39);
        --        Q_EVENTPOINT  := chr(39)||Q_EVENTPOINT ||chr(39);
        --        Q_PRODUCTIONLINE       := chr(39)||Q_PRODUCTIONLINE      ||chr(39);
        --        Q_REPAIRED := chr(39)||Q_REPAIRED||chr(39);
        --        Q_WORKORDERNO := chr(39)||Q_WORKORDERNO||chr(39);

        MES_REPAIRREPORT_SP (Q_TRANTYPE,
                             Q_SKUNO,
                             Q_EVENTPOINT,
                             Q_START_DATE,
                             Q_END_DATE,
                             Q_WORKORDERNO,
                             'ALL',
                             Q_REPAIRED,
                             Q_SHIFT,
                             Q_REWORK,
                             Q_PRODUCTIONLINE,
                             'ALL',
                             'ALL',
                             'ALL',
                             Q_TYPE,
                             RES_TABLE);
        RES := 'OK SEARCH_DATA_REPAIR';
    ELSE
        RES := 'NO EVENT, PLEASE CALL IT CHECK!';

        OPEN RES_TABLE FOR SELECT 'NO TABLE RETURN' MESSAGE FROM DUAL;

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
