CREATE OR REPLACE PROCEDURE AP.WIP_REPORT (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     VARCHAR2,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Create by Simba 2024/04/19--------------------------
    Q_IN_DATA       JSON;
    Q_SKUNO         VARCHAR2 (30);
    Q_WORKORDERNO   VARCHAR2 (20);
    Q_CLOSED        VARCHAR2 (10);
    Q_WO_TYPE       VARCHAR2 (20);
    Q_STATION       VARCHAR2 (30);
    Q_SQL           VARCHAR2 (1000);
    Q_FACTORY       VARCHAR2 (20);
    Q_EXIT          EXCEPTION;
BEGIN
    RES := 'NG';

    IF IN_EVENT = 'GET_SKUNO'
    THEN
        OPEN RES_TABLE FOR   SELECT DISTINCT SKUNO
                               FROM SFCCODELIKE
                           ORDER BY SKUNO;

        RES := 'OK GET_SKUNO';
    ELSIF IN_EVENT = 'SEARCH_BY_WO'
    THEN
        Q_WORKORDERNO := IN_DATA;
        AP.WIP_REPORT_SP (Q_WORKORDERNO, RES_TABLE);
        RES := 'OK SEARCH BY WO';
    ELSIF IN_EVENT = 'SEARCH_DETAIL_STATION'
    THEN
        Q_IN_DATA := JSON (IN_DATA);
        Q_WORKORDERNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'WORKORDERNO');
        Q_STATION := JSON_EXT.GET_STRING (Q_IN_DATA, 'STATION');
        Q_SKUNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SKUNO');
        Q_CLOSED := JSON_EXT.GET_STRING (Q_IN_DATA, 'CLOSED');
        Q_WO_TYPE := JSON_EXT.GET_STRING (Q_IN_DATA, 'WO_TYPE');

        --                Q_WORKORDERNO := 'TOTAL_WIP';
        --                Q_STATION := 'CARTON';
        --                Q_SKUNO := '475266A.103';
        --                Q_CLOSED := 'N';
        --                Q_WO_TYPE := 'HWS';
        IF Q_WORKORDERNO = 'TOTAL_WIP'
        THEN
            IF Q_STATION LIKE '%LOADING%'
            THEN
                Q_SQL :=
                    'SELECT * FROM (SELECT SYSSERIALNO, A.WORKORDERNO, A.FACTORYID, NEXTEVENT, REPAIRHELD, PACKED, COMPLETED,SHIPPED FROM MFWORKSTATUS A, MFWORKORDER B';
                Q_SQL :=
                       Q_SQL
                    || ' WHERE A.WORKORDERNO = B.WORKORDERNO AND SKUNO = '''
                    || Q_SKUNO
                    || ''' AND NEXTEVENT IN (''SILOADING'', ''SMT_LOADING'') AND  REPAIRHELD = 0';

                IF Q_CLOSED = 'N'
                THEN
                    Q_SQL := Q_SQL || ' AND CLOSED = 0';
                ELSIF Q_CLOSED = 'Y'
                THEN
                    Q_SQL := Q_SQL || ' AND CLOSED = 1';
                END IF;

                IF Q_WO_TYPE = 'RMA'
                THEN
                    Q_SQL :=
                        Q_SQL || ' AND SUBSTR(WORKORDERNO, 1, 5) = ''00273''';
                ELSIF Q_WO_TYPE = 'HWS'
                THEN
                    Q_SQL := Q_SQL || ' AND B.FACTORYID = ''VNEC''';
                ELSIF Q_WO_TYPE = 'NORMAL'
                THEN
                    Q_SQL :=
                           Q_SQL
                        || ' AND SUBSTR(WORKORDERNO, 1, 5) <> ''00273'' AND B.FACTORYID = ''VNEB''';
                END IF;

                Q_SQL :=
                       Q_SQL
                    || ' UNION SELECT A.SERIALNO, A.WORKORDERNO, FACTORYID, '''' NEXTEVENT, 0 REPAIRHELD, 0 PACKED, 0 COMPLETED, 0 SHIPPED FROM MFWORKORDER B,';
                Q_SQL :=
                       Q_SQL
                    || ' (SELECT SERIALNO, WORKORDERNO FROM MFPRINTRECORD WHERE SKUNO = '''
                    || Q_SKUNO
                    || ''' AND WORKORDERNO IS NOT NULL AND SERIALNO NOT IN';
                Q_SQL :=
                       Q_SQL
                    || ' (SELECT SYSSERIALNO FROM MFWORKSTATUS WHERE WORKORDERNO IN (SELECT WORKORDERNO FROM MFWORKORDER WHERE SKUNO ='''
                    || Q_SKUNO
                    || ''' ))) A';
                Q_SQL :=
                       Q_SQL
                    || ' WHERE     SKUNO = '''
                    || Q_SKUNO
                    || ''' AND A.WORKORDERNO = B.WORKORDERNO';

                IF Q_CLOSED = 'N'
                THEN
                    Q_SQL := Q_SQL || ' AND CLOSED = 0';
                ELSIF Q_CLOSED = 'Y'
                THEN
                    Q_SQL := Q_SQL || ' AND CLOSED = 1';
                END IF;

                IF Q_WO_TYPE = 'RMA'
                THEN
                    Q_SQL :=
                        Q_SQL || ' AND SUBSTR(WORKORDERNO, 1, 5) = ''00273''';
                ELSIF Q_WO_TYPE = 'HWS'
                THEN
                    Q_SQL := Q_SQL || ' AND FACTORYID = ''VNEC''';
                ELSIF Q_WO_TYPE = 'NORMAL'
                THEN
                    Q_SQL :=
                           Q_SQL
                        || ' AND SUBSTR(WORKORDERNO, 1, 5) <> ''00273'' AND FACTORYID = ''VNEB''';
                END IF;

                Q_SQL := Q_SQL || ' ) ORDER BY SYSSERIALNO';

                OPEN RES_TABLE FOR Q_SQL;
            --                OPEN RES_TABLE FOR
            --                      SELECT *
            --                        FROM (SELECT SYSSERIALNO,
            --                                     A.WORKORDERNO,
            --                                     A.FACTORYID,
            --                                     NEXTEVENT,
            --                                     REPAIRHELD,
            --                                     PACKED,
            --                                     COMPLETED,
            --                                     SHIPPED
            --                                FROM MFWORKSTATUS A, MFWORKORDER B
            --                               WHERE     A.WORKORDERNO = B.WORKORDERNO
            --                                     --AND CLOSED = 0
            --                                     AND SKUNO = Q_SKUNO
            --                                     AND NEXTEVENT IN
            --                                             ('SILOADING', 'SMT_LOADING') AND  REPAIRHELD = '0'
            --                              UNION
            --                              SELECT A.SERIALNO,
            --                                     A.WORKORDERNO,
            --                                     FACTORYID,
            --                                     ''     NEXTEVENT,
            --                                     0      REPAIRHELD,
            --                                     0      PACKED,
            --                                     0      COMPLETED,
            --                                     0      SHIPPED
            --                                FROM MFWORKORDER B,
            --                                     (SELECT SERIALNO, WORKORDERNO
            --                                        FROM MFPRINTRECORD
            --                                       WHERE     SKUNO = Q_SKUNO
            --                                             AND WORKORDERNO IS NOT NULL
            --                                             AND SERIALNO NOT IN
            --                                                     (SELECT SYSSERIALNO
            --                                                        FROM MFWORKSTATUS
            --                                                       WHERE WORKORDERNO IN
            --                                                                 (SELECT WORKORDERNO
            --                                                                    FROM MFWORKORDER
            --                                                                   WHERE     SKUNO =
            --                                                                             Q_SKUNO
            --                                                                         )))
            --                                     A
            --                               WHERE     SKUNO = Q_SKUNO
            --                                     AND CLOSED = 0
            --                                     AND A.WORKORDERNO = B.WORKORDERNO)
            --                    ORDER BY SYSSERIALNO;
            ELSIF Q_STATION = 'SHIPPEDOUT'
            THEN
                Q_SQL :=
                       Q_SQL
                    || 'SELECT SYSSERIALNO, A.WORKORDERNO, A.FACTORYID, CURRENTEVENT, NEXTEVENT, PARENTSN, LOCATION, REPAIRHELD,';
                Q_SQL :=
                       Q_SQL
                    || ' PACKED, COMPLETED, SHIPPED, A.LASTEDITDT, A.LASTEDITBY FROM MFWORKSTATUS A, MFWORKORDER B WHERE A.WORKORDERNO = B.WORKORDERNO AND SKUNO = '''
                    || Q_SKUNO
                    || ''' AND SHIPPED = 1';

                IF Q_CLOSED = 'N'
                THEN
                    Q_SQL := Q_SQL || ' AND CLOSED = 0';
                ELSIF Q_CLOSED = 'Y'
                THEN
                    Q_SQL := Q_SQL || ' AND CLOSED = 1';
                END IF;

                IF Q_WO_TYPE = 'RMA'
                THEN
                    Q_SQL :=
                           Q_SQL
                        || ' AND SUBSTR(A.WORKORDERNO, 1, 5) = ''00273''';
                ELSIF Q_WO_TYPE = 'HWS'
                THEN
                    Q_SQL := Q_SQL || ' AND B.FACTORYID = ''VNEC''';
                ELSIF Q_WO_TYPE = 'NORMAL'
                THEN
                    Q_SQL :=
                           Q_SQL
                        || ' AND SUBSTR(A.WORKORDERNO, 1, 5) <> ''00273'' AND B.FACTORYID = ''VNEB''';
                END IF;

                Q_SQL := Q_SQL || ' ORDER BY SYSSERIALNO';

                OPEN RES_TABLE FOR Q_SQL;
            --   OPEN RES_TABLE FOR Q_SQL;
            --                OPEN RES_TABLE FOR
            --                      SELECT SYSSERIALNO,
            --                             A.WORKORDERNO,
            --                             A.FACTORYID,
            --                             CURRENTEVENT,
            --                             NEXTEVENT,
            --                             PARENTSN,
            --                             LOCATION,
            --                             REPAIRHELD,
            --                             PACKED,
            --                             COMPLETED,
            --                             SHIPPED,
            --                             A.LASTEDITDT,
            --                             A.LASTEDITBY
            --                        FROM MFWORKSTATUS A, MFWORKORDER B
            --                       WHERE     A.WORKORDERNO = B.WORKORDERNO
            --                             AND SKUNO = Q_SKUNO
            --                             --AND CLOSED = 0
            --                             AND SHIPPED = 1
            --                    ORDER BY SYSSERIALNO;
            ELSIF Q_STATION = 'REWORK'
            THEN
                Q_SQL :=
                    'SELECT A.SYSSERIALNO, A.WORKORDERNO, FACTORYID, CURRENTEVENT, A.NEXTEVENT, TO_STORAGE, PARENTSN, LOCATION, PACKED,';
                Q_SQL :=
                       Q_SQL
                    || ' LASTEDITDT, A.LASTEDITBY FROM MFWORKSTATUS A, R_MRB B WHERE A.WORKORDERNO IN (SELECT WORKORDERNO FROM MFWORKORDER WHERE SKUNO =  '''
                    || Q_SKUNO
                    || '''';

                IF Q_CLOSED = 'N'
                THEN
                    Q_SQL := Q_SQL || ' AND CLOSED = 0';
                ELSIF Q_CLOSED = 'Y'
                THEN
                    Q_SQL := Q_SQL || ' AND CLOSED = 1';
                END IF;

                IF Q_WO_TYPE = 'RMA'
                THEN
                    Q_SQL :=
                        Q_SQL || ' AND SUBSTR(WORKORDERNO, 1, 5) = ''00273''';
                ELSIF Q_WO_TYPE = 'HWS'
                THEN
                    Q_SQL := Q_SQL || ' AND B.FACTORYID = ''VNEC''';
                ELSIF Q_WO_TYPE = 'NORMAL'
                THEN
                    Q_SQL :=
                           Q_SQL
                        || ' AND SUBSTR(WORKORDERNO, 1, 5) <> ''00273'' AND B.FACTORYID = ''VNEB''';
                END IF;

                Q_SQL := Q_SQL || ')';
                Q_SQL :=
                       Q_SQL
                    || ' AND A.NEXTEVENT = ''REWORK'' AND SUBSTR (A.SYSSERIALNO, 1, 2) <> ''RW'' AND A.SYSSERIALNO = B.SYSSERIALNO AND A.WORKORDERNO = B.WORKORDERNO';


                Q_SQL :=
                       Q_SQL
                    || ' ORDER BY B.TO_STORAGE, B.LASTEDITBY, A.SYSSERIALNO';

                OPEN RES_TABLE FOR Q_SQL;
            --                OPEN RES_TABLE FOR
            --                      SELECT A.SYSSERIALNO,
            --                             A.WORKORDERNO,
            --                             FACTORYID,
            --                             CURRENTEVENT,
            --                             A.NEXTEVENT,
            --                             TO_STORAGE,
            --                             PARENTSN,
            --                             LOCATION,
            --                             PACKED,
            --                             LASTEDITDT,
            --                             A.LASTEDITBY
            --                        FROM MFWORKSTATUS A, R_MRB B
            --                       WHERE     A.WORKORDERNO IN (SELECT WORKORDERNO FROM MFWORKORDER WHERE SKUNO = Q_SKUNO )
            --                             AND A.NEXTEVENT = 'REWORK'
            --                             AND SUBSTR (A.SYSSERIALNO, 1, 2) <> 'RW'
            --                             AND A.SYSSERIALNO = B.SYSSERIALNO
            --                             AND A.WORKORDERNO = B.WORKORDERNO
            --                    ORDER BY B.TO_STORAGE, B.LASTEDITBY, A.SYSSERIALNO;
            ELSIF Q_STATION = 'REWORKED'
            THEN
                Q_SQL :=
                    'SELECT SYSSERIALNO, A.WORKORDERNO, A.FACTORYID, CURRENTEVENT, NEXTEVENT, PARENTSN, LOCATION, REPAIRHELD,';
                Q_SQL :=
                       Q_SQL
                    || ' PACKED, A.LASTEDITDT, A.LASTEDITBY FROM MFWORKSTATUS A, MFWORKORDER B WHERE A.WORKORDERNO = B.WORKORDERNO AND SKUNO =  '''
                    || Q_SKUNO
                    || '''';
                Q_SQL :=
                       Q_SQL
                    || ' AND NEXTEVENT = ''REWORK'' AND SUBSTR (SYSSERIALNO, 1, 2) = ''RW''';

                IF Q_CLOSED = 'N'
                THEN
                    Q_SQL := Q_SQL || ' AND CLOSED = 0';
                ELSIF Q_CLOSED = 'Y'
                THEN
                    Q_SQL := Q_SQL || ' AND CLOSED = 1';
                END IF;

                IF Q_WO_TYPE = 'RMA'
                THEN
                    Q_SQL :=
                        Q_SQL || ' AND SUBSTR(WORKORDERNO, 1, 5) = ''00273''';
                ELSIF Q_WO_TYPE = 'HWS'
                THEN
                    Q_SQL := Q_SQL || ' AND B.FACTORYID = ''VNEC''';
                ELSIF Q_WO_TYPE = 'NORMAL'
                THEN
                    Q_SQL :=
                           Q_SQL
                        || ' AND SUBSTR(WORKORDERNO, 1, 5) <> ''00273'' AND B.FACTORYID = ''VNEB''';
                END IF;

                Q_SQL := Q_SQL || ' ORDER BY SYSSERIALNO';

                OPEN RES_TABLE FOR Q_SQL;
            --                OPEN RES_TABLE FOR
            --                      SELECT SYSSERIALNO,
            --                             A.WORKORDERNO,
            --                             A.FACTORYID,
            --                             CURRENTEVENT,
            --                             NEXTEVENT,
            --                             PARENTSN,
            --                             LOCATION,
            --                             REPAIRHELD,
            --                             PACKED,
            --                             A.LASTEDITDT,
            --                             A.LASTEDITBY
            --                        FROM MFWORKSTATUS A, MFWORKORDER B
            --                       WHERE     A.WORKORDERNO = B.WORKORDERNO AND SKUNO = Q_SKUNO
            --                             AND NEXTEVENT = 'REWORK'
            --                             AND SUBSTR (SYSSERIALNO, 1, 2) = 'RW'
            --                    ORDER BY SYSSERIALNO;
            ELSIF Q_STATION = 'REPAIR'
            THEN
                Q_SQL :=
                       'SELECT SYSSERIALNO, A.WORKORDERNO, A.FACTORYID, CURRENTEVENT,
                           NEXTEVENT,
                           PARENTSN,
                           LOCATION,
                           REPAIRHELD,
                           PACKED,
                           A.LASTEDITDT,
                           A.LASTEDITBY
                      FROM MFWORKSTATUS A, MFWORKORDER B 
                     WHERE A.WORKORDERNO = B.WORKORDERNO AND SKUNO = '''
                    || Q_SKUNO
                    || ''' AND REPAIRHELD = 1';

                IF Q_CLOSED = 'N'
                THEN
                    Q_SQL := Q_SQL || ' AND CLOSED = 0';
                ELSIF Q_CLOSED = 'Y'
                THEN
                    Q_SQL := Q_SQL || ' AND CLOSED = 1';
                END IF;

                IF Q_WO_TYPE = 'RMA'
                THEN
                    Q_SQL :=
                        Q_SQL || ' AND SUBSTR(WORKORDERNO, 1, 5) = ''00273''';
                ELSIF Q_WO_TYPE = 'HWS'
                THEN
                    Q_SQL := Q_SQL || ' AND B.FACTORYID = ''VNEC''';
                ELSIF Q_WO_TYPE = 'NORMAL'
                THEN
                    Q_SQL :=
                           Q_SQL
                        || ' AND SUBSTR(WORKORDERNO, 1, 5) <> ''00273'' AND B.FACTORYID = ''VNEB''';
                END IF;

                OPEN RES_TABLE FOR Q_SQL;
            --                    SELECT SYSSERIALNO,
            --                           A.WORKORDERNO,
            --                           A.FACTORYID,
            --                           CURRENTEVENT,
            --                           NEXTEVENT,
            --                           PARENTSN,
            --                           LOCATION,
            --                           REPAIRHELD,
            --                           PACKED,
            --                           A.LASTEDITDT,
            --                           A.LASTEDITBY
            --                      FROM MFWORKSTATUS A, MFWORKORDER B
            --                     WHERE A.WORKORDERNO = B.WORKORDERNO AND SKUNO = Q_SKUNO AND REPAIRHELD = 1;
            ELSIF Q_STATION = 'REPAIR_AOI'
            THEN
                Q_SQL :=
                       'SELECT SYSSERIALNO,
                           A.WORKORDERNO,
                           A.FACTORYID,
                           CURRENTEVENT,
                           NEXTEVENT,
                           PARENTSN,
                           LOCATION,
                           REPAIRHELD,
                           PACKED,
                           A.LASTEDITDT,
                           A.LASTEDITBY
                      FROM MFWORKSTATUS A, MFWORKORDER B 
                     WHERE A.WORKORDERNO = B.WORKORDERNO AND SKUNO = '''
                    || Q_SKUNO
                    || ''' AND REPAIRHELD = 1 AND NEXTEVENT LIKE ''AOI%''';

                IF Q_CLOSED = 'N'
                THEN
                    Q_SQL := Q_SQL || ' AND CLOSED = 0';
                ELSIF Q_CLOSED = 'Y'
                THEN
                    Q_SQL := Q_SQL || ' AND CLOSED = 1';
                END IF;

                IF Q_WO_TYPE = 'RMA'
                THEN
                    Q_SQL :=
                        Q_SQL || ' AND SUBSTR(WORKORDERNO, 1, 5) = ''00273''';
                ELSIF Q_WO_TYPE = 'HWS'
                THEN
                    Q_SQL := Q_SQL || ' AND B.FACTORYID = ''VNEC''';
                ELSIF Q_WO_TYPE = 'NORMAL'
                THEN
                    Q_SQL :=
                           Q_SQL
                        || ' AND SUBSTR(WORKORDERNO, 1, 5) <> ''00273'' AND B.FACTORYID = ''VNEB''';
                END IF;

                OPEN RES_TABLE FOR Q_SQL;
            --                OPEN RES_TABLE FOR
            --                    SELECT SYSSERIALNO,
            --                           A.WORKORDERNO,
            --                           A.FACTORYID,
            --                           CURRENTEVENT,
            --                           NEXTEVENT,
            --                           PARENTSN,
            --                           LOCATION,
            --                           REPAIRHELD,
            --                           PACKED,
            --                           A.LASTEDITDT,
            --                           A.LASTEDITBY
            --                      FROM MFWORKSTATUS A, MFWORKORDER B
            --                     WHERE A.WORKORDERNO = B.WORKORDERNO AND SKUNO = Q_SKUNO AND REPAIRHELD = 1 AND NEXTEVENT LIKE 'AOI%';
            ELSIF Q_STATION = 'REPAIR_NOAOI'
            THEN
                Q_SQL :=
                       ' SELECT SYSSERIALNO,
                           A.WORKORDERNO,
                           A.FACTORYID,
                           CURRENTEVENT,
                           NEXTEVENT,
                           PARENTSN,
                           LOCATION,
                           REPAIRHELD,
                           PACKED,
                           A.LASTEDITDT,
                           A.LASTEDITBY
                      FROM MFWORKSTATUS A, MFWORKORDER B 
                     WHERE A.WORKORDERNO = B.WORKORDERNO AND SKUNO = '''
                    || Q_SKUNO
                    || ''' AND REPAIRHELD = 1 AND NEXTEVENT NOT LIKE ''AOI%''';

                IF Q_CLOSED = 'N'
                THEN
                    Q_SQL := Q_SQL || ' AND CLOSED = 0';
                ELSIF Q_CLOSED = 'Y'
                THEN
                    Q_SQL := Q_SQL || ' AND CLOSED = 1';
                END IF;

                IF Q_WO_TYPE = 'RMA'
                THEN
                    Q_SQL :=
                        Q_SQL || ' AND SUBSTR(WORKORDERNO, 1, 5) = ''00273''';
                ELSIF Q_WO_TYPE = 'HWS'
                THEN
                    Q_SQL := Q_SQL || ' AND B.FACTORYID = ''VNEC''';
                ELSIF Q_WO_TYPE = 'NORMAL'
                THEN
                    Q_SQL :=
                           Q_SQL
                        || ' AND SUBSTR(WORKORDERNO, 1, 5) <> ''00273'' AND B.FACTORYID = ''VNEB''';
                END IF;

                OPEN RES_TABLE FOR Q_SQL;
            --                OPEN RES_TABLE FOR
            --                    SELECT SYSSERIALNO,
            --                           A.WORKORDERNO,
            --                           A.FACTORYID,
            --                           CURRENTEVENT,
            --                           NEXTEVENT,
            --                           PARENTSN,
            --                           LOCATION,
            --                           REPAIRHELD,
            --                           PACKED,
            --                           A.LASTEDITDT,
            --                           A.LASTEDITBY
            --                      FROM MFWORKSTATUS A, MFWORKORDER B
            --                     WHERE A.WORKORDERNO = B.WORKORDERNO AND SKUNO = Q_SKUNO AND REPAIRHELD = 1 AND NEXTEVENT NOT LIKE 'AOI%';
            ELSIF Q_STATION = 'TODAY_SHIPPING'
            THEN
                Q_SQL :=
                       'SELECT SYSSERIALNO,
                           B.WORKORDERNO,
                           P_NO     SKUNO,
                           DN_NO,
                           PALLET_NO,
                           SHIPDATE,
                           B.LASTEDITDT,
                           B.LASTEDITBY
                      FROM R_SHIPPING_DETAIL A, MFWORKSTATUS B, MFWORKORDER C
                     WHERE     A.P_SN = B.SYSSERIALNO AND B.WORKORDERNO = C.WORKORDERNO AND SKUNO = '''
                    || Q_SKUNO
                    || '''
                           AND CONTAINER_TIME BETWEEN TO_DATE (
                                                             TO_CHAR (SYSDATE, ''YYYYMMDD'')
                                                          || ''00:00:00'',
                                                          ''YYYYMMDD HH24:MI:SS'')
                              AND SYSDATE';

                IF Q_CLOSED = 'N'
                THEN
                    Q_SQL := Q_SQL || ' AND CLOSED = 0';
                ELSIF Q_CLOSED = 'Y'
                THEN
                    Q_SQL := Q_SQL || ' AND CLOSED = 1';
                END IF;

                IF Q_WO_TYPE = 'RMA'
                THEN
                    Q_SQL :=
                        Q_SQL || ' AND SUBSTR(WORKORDERNO, 1, 5) = ''00273''';
                ELSIF Q_WO_TYPE = 'HWS'
                THEN
                    Q_SQL := Q_SQL || ' AND B.FACTORYID = ''VNEC''';
                ELSIF Q_WO_TYPE = 'NORMAL'
                THEN
                    Q_SQL :=
                           Q_SQL
                        || ' AND SUBSTR(WORKORDERNO, 1, 5) <> ''00273'' AND B.FACTORYID = ''VNEB''';
                END IF;

                OPEN RES_TABLE FOR Q_SQL;
            ELSE
                Q_SQL :=
                       Q_SQL
                    || 'SELECT SYSSERIALNO, A.WORKORDERNO, A.FACTORYID, CURRENTEVENT, NEXTEVENT, PARENTSN, LOCATION,';
                Q_SQL :=
                       Q_SQL
                    || ' REPAIRHELD, PACKED, COMPLETED, A.LASTEDITDT, A.LASTEDITBY FROM MFWORKSTATUS A, MFWORKORDER B';
                Q_SQL :=
                       Q_SQL
                    || ' WHERE     A.WORKORDERNO = B.WORKORDERNO AND SKUNO = '''
                    || Q_SKUNO
                    || ''' AND NEXTEVENT = '''
                    || Q_STATION
                    || ''' AND SHIPPED = 0 AND REPAIRHELD = 0';

                IF Q_CLOSED = 'N'
                THEN
                    Q_SQL := Q_SQL || ' AND CLOSED = 0';
                ELSIF Q_CLOSED = 'Y'
                THEN
                    Q_SQL := Q_SQL || ' AND CLOSED = 1';
                END IF;

                IF Q_WO_TYPE = 'RMA'
                THEN
                    Q_SQL :=
                        Q_SQL || ' AND SUBSTR(WORKORDERNO, 1, 5) = ''00273''';
                ELSIF Q_WO_TYPE = 'HWS'
                THEN
                    Q_SQL := Q_SQL || ' AND B.FACTORYID = ''VNEC''';
                ELSIF Q_WO_TYPE = 'NORMAL'
                THEN
                    Q_SQL :=
                           Q_SQL
                        || ' AND SUBSTR(WORKORDERNO, 1, 5) <> ''00273'' AND B.FACTORYID = ''VNEB''';
                END IF;

                Q_SQL := Q_SQL || ' ORDER BY SYSSERIALNO';

                OPEN RES_TABLE FOR Q_SQL;
            --                OPEN RES_TABLE FOR
            --                      SELECT SYSSERIALNO,
            --                             A.WORKORDERNO,
            --                             A.FACTORYID,
            --                             CURRENTEVENT,
            --                             NEXTEVENT,
            --                             PARENTSN,
            --                             LOCATION,
            --                             REPAIRHELD,
            --                             PACKED,
            --                             COMPLETED,
            --                             A.LASTEDITDT,
            --                             A.LASTEDITBY
            --                        FROM MFWORKSTATUS A, MFWORKORDER B
            --                       WHERE     A.WORKORDERNO = B.WORKORDERNO AND SKUNO = Q_SKUNO
            --                             AND NEXTEVENT = Q_STATION
            --                             AND SHIPPED = 0 AND REPAIRHELD = '0'
            --                    ORDER BY SYSSERIALNO;
            END IF;
        ELSE
            IF Q_STATION LIKE '%LOADING%'
            THEN
                OPEN RES_TABLE FOR
                      SELECT *
                        FROM (SELECT SYSSERIALNO,
                                     WORKORDERNO,
                                     FACTORYID,
                                     NEXTEVENT,
                                     REPAIRHELD,
                                     PACKED,
                                     COMPLETED,
                                     SHIPPED
                                FROM MFWORKSTATUS
                               WHERE     WORKORDERNO = Q_WORKORDERNO
                                     AND REPAIRHELD = '0'
                                     AND NEXTEVENT IN
                                             ('SILOADING', 'SMT_LOADING')
                              UNION
                              SELECT A.SERIALNO,
                                     WORKORDERNO,
                                     FACTORYID,
                                     Q_STATION     NEXTEVENT,
                                     0             REPAIRHELD,
                                     0             PACKED,
                                     0             COMPLETED,
                                     0             SHIPPED
                                FROM MFWORKORDER,
                                     (SELECT SERIALNO
                                        FROM MFPRINTRECORD
                                       WHERE     WORKORDERNO = Q_WORKORDERNO
                                             AND SERIALNO NOT IN
                                                     (SELECT SYSSERIALNO
                                                        FROM MFWORKSTATUS)) A
                               WHERE WORKORDERNO = Q_WORKORDERNO)
                    ORDER BY SYSSERIALNO;
            ELSIF Q_STATION = 'SHIPPEDOUT'
            THEN
                OPEN RES_TABLE FOR
                      SELECT SYSSERIALNO,
                             WORKORDERNO,
                             FACTORYID,
                             CURRENTEVENT,
                             NEXTEVENT,
                             PARENTSN,
                             LOCATION,
                             REPAIRHELD,
                             PACKED,
                             COMPLETED,
                             SHIPPED,
                             LASTEDITDT,
                             LASTEDITBY
                        FROM MFWORKSTATUS
                       WHERE WORKORDERNO = Q_WORKORDERNO AND SHIPPED = 1
                    ORDER BY SYSSERIALNO;
            ELSIF Q_STATION = 'REWORK'
            THEN
                OPEN RES_TABLE FOR
                      SELECT A.SYSSERIALNO,
                             A.WORKORDERNO,
                             FACTORYID,
                             CURRENTEVENT,
                             A.NEXTEVENT,
                             TO_STORAGE,
                             PARENTSN,
                             LOCATION,
                             PACKED,
                             LASTEDITDT,
                             A.LASTEDITBY
                        FROM MFWORKSTATUS A, R_MRB B
                       WHERE     A.WORKORDERNO = Q_WORKORDERNO
                             AND A.NEXTEVENT = 'REWORK'
                             AND SUBSTR (A.SYSSERIALNO, 1, 2) <> 'RW'
                             AND A.SYSSERIALNO = B.SYSSERIALNO
                             AND A.WORKORDERNO = B.WORKORDERNO
                    ORDER BY B.TO_STORAGE, B.LASTEDITBY, A.SYSSERIALNO;
            ELSIF Q_STATION = 'REWORKED'
            THEN
                OPEN RES_TABLE FOR
                      SELECT SYSSERIALNO,
                             WORKORDERNO,
                             FACTORYID,
                             CURRENTEVENT,
                             NEXTEVENT,
                             PARENTSN,
                             LOCATION,
                             REPAIRHELD,
                             PACKED,
                             LASTEDITDT,
                             LASTEDITBY
                        FROM MFWORKSTATUS
                       WHERE     WORKORDERNO = Q_WORKORDERNO
                             AND NEXTEVENT = 'REWORK'
                             AND SUBSTR (SYSSERIALNO, 1, 2) = 'RW'
                    ORDER BY SYSSERIALNO;
            ELSIF Q_STATION = 'REPAIR'
            THEN
                OPEN RES_TABLE FOR
                    SELECT SYSSERIALNO,
                           WORKORDERNO,
                           FACTORYID,
                           CURRENTEVENT,
                           NEXTEVENT,
                           PARENTSN,
                           LOCATION,
                           REPAIRHELD,
                           PACKED,
                           LASTEDITDT,
                           LASTEDITBY
                      FROM MFWORKSTATUS
                     WHERE WORKORDERNO = Q_WORKORDERNO AND REPAIRHELD = 1;
            ELSIF Q_STATION = 'REPAIR_AOI'
            THEN
                OPEN RES_TABLE FOR
                    SELECT SYSSERIALNO,
                           WORKORDERNO,
                           FACTORYID,
                           CURRENTEVENT,
                           NEXTEVENT,
                           PARENTSN,
                           LOCATION,
                           REPAIRHELD,
                           PACKED,
                           LASTEDITDT,
                           LASTEDITBY
                      FROM MFWORKSTATUS
                     WHERE     WORKORDERNO = Q_WORKORDERNO
                           AND REPAIRHELD = 1
                           AND NEXTEVENT LIKE 'AOI%';
            ELSIF Q_STATION = 'REPAIR_NOAOI'
            THEN
                OPEN RES_TABLE FOR
                    SELECT SYSSERIALNO,
                           WORKORDERNO,
                           FACTORYID,
                           CURRENTEVENT,
                           NEXTEVENT,
                           PARENTSN,
                           LOCATION,
                           REPAIRHELD,
                           PACKED,
                           LASTEDITDT,
                           LASTEDITBY
                      FROM MFWORKSTATUS
                     WHERE     WORKORDERNO = Q_WORKORDERNO
                           AND REPAIRHELD = 1
                           AND NEXTEVENT NOT LIKE 'AOI%';
            ELSIF Q_STATION = 'TODAY_SHIPPING'
            THEN
                OPEN RES_TABLE FOR
                    SELECT SYSSERIALNO,
                           WORKORDERNO,
                           P_NO     SKUNO,
                           DN_NO,
                           PALLET_NO,
                           SHIPDATE,
                           LASTEDITDT,
                           LASTEDITBY
                      FROM R_SHIPPING_DETAIL A, MFWORKSTATUS B
                     WHERE     A.P_SN = B.SYSSERIALNO
                           AND B.WORKORDERNO = Q_WORKORDERNO
                           AND CONTAINER_TIME BETWEEN TO_DATE (
                                                             TO_CHAR (
                                                                 SYSDATE,
                                                                 'YYYYMMDD')
                                                          || ' 00:00:00',
                                                          'YYYYMMDD HH24:MI:SS')
                                                  AND SYSDATE;
            ELSE
                OPEN RES_TABLE FOR
                      SELECT SYSSERIALNO,
                             WORKORDERNO,
                             FACTORYID,
                             CURRENTEVENT,
                             NEXTEVENT,
                             PARENTSN,
                             LOCATION,
                             REPAIRHELD,
                             PACKED,
                             COMPLETED,
                             LASTEDITDT,
                             LASTEDITBY
                        FROM MFWORKSTATUS
                       WHERE     WORKORDERNO = Q_WORKORDERNO
                             AND NEXTEVENT = Q_STATION
                             AND REPAIRHELD = '0'
                             AND SHIPPED = 0
                    ORDER BY SYSSERIALNO;
            END IF;
        END IF;

        RES := 'OK SEARCH_DETAIL_STATION';
    --RES := Q_SQL;
    ELSIF IN_EVENT = 'GET_WO_BY_SKU'
    THEN
        Q_IN_DATA := JSON (IN_DATA);
        Q_SKUNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SKUNO');
        Q_WO_TYPE := JSON_EXT.GET_STRING (Q_IN_DATA, 'WO_TYPE');
        Q_CLOSED := JSON_EXT.GET_STRING (Q_IN_DATA, 'CLOSED');
        Q_FACTORY := JSON_EXT.GET_STRING (Q_IN_DATA, 'FACTORY');

        CASE Q_CLOSED
            WHEN 'N'
            THEN
                Q_CLOSED := '0';
            WHEN 'Y'
            THEN
                Q_CLOSED := '1';
            ELSE
                Q_CLOSED := '0,1';
        END CASE;

        IF Q_FACTORY = 'SFCHU'
        THEN
            Q_FACTORY := 'HUBA';
        ELSE
            Q_FACTORY := 'VNEB';
        END IF;

        CASE Q_WO_TYPE
            WHEN 'NORMAL'
            THEN
                OPEN RES_TABLE FOR
                      SELECT WORKORDERNO,
                             WORKORDERQTY,
                             SKUNO,
                             ROUND ((SYSDATE - WORKORDERDATE), 0)
                                 AS CYCLEDAYS,
                             SCHEDULEDATE
                                 AS STARTDATE
                        FROM MFWORKORDER
                       WHERE     SKUNO = Q_SKUNO
                             AND FACTORYID = Q_FACTORY
                             AND WORKORDERNO NOT LIKE '00273%'
                             AND CLOSED IN
                                     (    SELECT DISTINCT
                                                 REGEXP_SUBSTR (
                                                     '' || Q_CLOSED || '',
                                                     '[^,]+',
                                                     1,
                                                     LEVEL)
                                            FROM DUAL
                                      CONNECT BY LEVEL <=
                                                   REGEXP_COUNT (
                                                       '' || Q_CLOSED || '',
                                                       ',')
                                                 + 1)
                    ORDER BY SCHEDULEDATE;
            WHEN 'RMA'
            THEN
                IF Q_FACTORY = 'HUBA'
                THEN
                    OPEN RES_TABLE FOR
                          SELECT WORKORDERNO,
                                 WORKORDERQTY,
                                 SKUNO,
                                 ROUND ((SYSDATE - WORKORDERDATE), 0)
                                     AS CYCLEDAYS,
                                 SCHEDULEDATE
                                     AS STARTDATE
                            FROM MFWORKORDER
                           WHERE     SKUNO = Q_SKUNO
                                 AND (   WORKORDERNO LIKE '0027%'
                                      OR WORKORDERNO LIKE '0026%'
                                      OR WORKORDERNO LIKE '000099%')
                                 AND CLOSED IN
                                         (    SELECT DISTINCT
                                                     REGEXP_SUBSTR (
                                                         '' || Q_CLOSED || '',
                                                         '[^,]+',
                                                         1,
                                                         LEVEL)
                                                FROM DUAL
                                          CONNECT BY LEVEL <=
                                                       REGEXP_COUNT (
                                                           '' || Q_CLOSED || '',
                                                           ',')
                                                     + 1)
                        ORDER BY SCHEDULEDATE;
                ELSE
                    OPEN RES_TABLE FOR
                          SELECT WORKORDERNO,
                                 WORKORDERQTY,
                                 SKUNO,
                                 ROUND ((SYSDATE - WORKORDERDATE), 0)
                                     AS CYCLEDAYS,
                                 SCHEDULEDATE
                                     AS STARTDATE
                            FROM MFWORKORDER
                           WHERE     SKUNO = Q_SKUNO
                                 AND WORKORDERNO LIKE '00273%'
                                 AND CLOSED IN
                                         (    SELECT DISTINCT
                                                     REGEXP_SUBSTR (
                                                         '' || Q_CLOSED || '',
                                                         '[^,]+',
                                                         1,
                                                         LEVEL)
                                                FROM DUAL
                                          CONNECT BY LEVEL <=
                                                       REGEXP_COUNT (
                                                           '' || Q_CLOSED || '',
                                                           ',')
                                                     + 1)
                        ORDER BY SCHEDULEDATE;
                END IF;
            WHEN 'HWS'
            THEN
                OPEN RES_TABLE FOR
                      SELECT WORKORDERNO,
                             WORKORDERQTY,
                             SKUNO,
                             ROUND ((SYSDATE - WORKORDERDATE), 0)
                                 AS CYCLEDAYS,
                             SCHEDULEDATE
                                 AS STARTDATE
                        FROM MFWORKORDER
                       WHERE     SKUNO = Q_SKUNO
                             AND FACTORYID = 'VNEC'
                             AND CLOSED IN
                                     (    SELECT DISTINCT
                                                 REGEXP_SUBSTR (
                                                     '' || Q_CLOSED || '',
                                                     '[^,]+',
                                                     1,
                                                     LEVEL)
                                            FROM DUAL
                                      CONNECT BY LEVEL <=
                                                   REGEXP_COUNT (
                                                       '' || Q_CLOSED || '',
                                                       ',')
                                                 + 1)
                    ORDER BY SCHEDULEDATE;
            WHEN 'SMT'
            THEN
                OPEN RES_TABLE FOR
                      SELECT WORKORDERNO,
                             WORKORDERQTY,
                             SKUNO,
                             ROUND ((SYSDATE - WORKORDERDATE), 0)
                                 AS CYCLEDAYS,
                             SCHEDULEDATE
                                 AS STARTDATE
                        FROM MFWORKORDER A
                       WHERE     SKUNO = Q_SKUNO
                             AND CLOSED IN
                                     (    SELECT DISTINCT
                                                 REGEXP_SUBSTR (
                                                     '' || Q_CLOSED || '',
                                                     '[^,]+',
                                                     1,
                                                     LEVEL)
                                            FROM DUAL
                                      CONNECT BY LEVEL <=
                                                   REGEXP_COUNT (
                                                       '' || Q_CLOSED || '',
                                                       ',')
                                                 + 1)
                             AND (    EXISTS
                                          (SELECT 1
                                             FROM SFCROUTEDEFB B
                                            WHERE     A.ROUTEID = B.ROUTEID
                                                  AND B.EVENTPOINT =
                                                      'SMTLOADING')
                                  AND A.WORKORDERNO NOT LIKE '002723%')
                    ORDER BY SCHEDULEDATE;
            WHEN 'SI'
            THEN
                OPEN RES_TABLE FOR
                      SELECT WORKORDERNO,
                             WORKORDERQTY,
                             SKUNO,
                             ROUND ((SYSDATE - WORKORDERDATE), 0)
                                 AS CYCLEDAYS,
                             SCHEDULEDATE
                                 AS STARTDATE
                        FROM MFWORKORDER A
                       WHERE     SKUNO = Q_SKUNO
                             AND CLOSED IN
                                     (    SELECT DISTINCT
                                                 REGEXP_SUBSTR (
                                                     '' || Q_CLOSED || '',
                                                     '[^,]+',
                                                     1,
                                                     LEVEL)
                                            FROM DUAL
                                      CONNECT BY LEVEL <=
                                                   REGEXP_COUNT (
                                                       '' || Q_CLOSED || '',
                                                       ',')
                                                 + 1)
                             AND (   EXISTS
                                         (SELECT 1
                                            FROM SFCROUTEDEFB B
                                           WHERE     A.ROUTEID = B.ROUTEID
                                                 AND B.EVENTPOINT = 'SILOADING')
                                  OR A.WORKORDERNO LIKE '002723%')
                    ORDER BY SCHEDULEDATE;
            WHEN 'REWORK'
            THEN
                OPEN RES_TABLE FOR
                      SELECT WORKORDERNO,
                             WORKORDERQTY,
                             SKUNO,
                             ROUND ((SYSDATE - WORKORDERDATE), 0)
                                 AS CYCLEDAYS,
                             SCHEDULEDATE
                                 AS STARTDATE
                        FROM MFWORKORDER
                       WHERE     SKUNO = Q_SKUNO
                             AND CLOSED IN
                                     (    SELECT DISTINCT
                                                 REGEXP_SUBSTR (
                                                     '' || Q_CLOSED || '',
                                                     '[^,]+',
                                                     1,
                                                     LEVEL)
                                            FROM DUAL
                                      CONNECT BY LEVEL <=
                                                   REGEXP_COUNT (
                                                       '' || Q_CLOSED || '',
                                                       ',')
                                                 + 1)
                             AND WORKORDERTYPE = 'REWORK'
                    ORDER BY SCHEDULEDATE;
            ELSE
                IF Q_CLOSED = '0'
                THEN
                    OPEN RES_TABLE FOR
                          SELECT WORKORDERNO,
                                 WORKORDERQTY,
                                 SKUNO,
                                 ROUND ((SYSDATE - WORKORDERDATE), 0)
                                     AS CYCLEDAYS,
                                 SCHEDULEDATE
                                     AS STARTDATE
                            FROM MFWORKORDER
                           WHERE SKUNO = Q_SKUNO AND CLOSED = '0'
                        ORDER BY SCHEDULEDATE;
                ELSIF Q_CLOSED = '1'
                THEN
                    OPEN RES_TABLE FOR
                          SELECT WORKORDERNO,
                                 WORKORDERQTY,
                                 SKUNO,
                                 ROUND ((SYSDATE - WORKORDERDATE), 0)
                                     AS CYCLEDAYS,
                                 SCHEDULEDATE
                                     AS STARTDATE
                            FROM MFWORKORDER
                           WHERE     SKUNO = Q_SKUNO
                                 AND CLOSED = '1'
                                 AND FACTORYID IN (Q_FACTORY, 'VNER', 'VNEC')
                        ORDER BY SCHEDULEDATE;
                ELSE
                    OPEN RES_TABLE FOR
                          SELECT WORKORDERNO,
                                 WORKORDERQTY,
                                 SKUNO,
                                 ROUND ((SYSDATE - WORKORDERDATE), 0)
                                     AS CYCLEDAYS,
                                 SCHEDULEDATE
                                     AS STARTDATE
                            FROM MFWORKORDER
                           WHERE     SKUNO = Q_SKUNO
                                 AND FACTORYID IN (Q_FACTORY, 'VNER', 'VNEC')
                        ORDER BY SCHEDULEDATE;
                END IF;
        END CASE;

        RES := 'OK GET_WO_BY_SKU';
    ELSIF IN_EVENT = 'GET_SKU_TO_SEARCH_ALL'
    THEN
        Q_IN_DATA := JSON (IN_DATA);
        Q_WO_TYPE := JSON_EXT.GET_STRING (Q_IN_DATA, 'WO_TYPE');
        Q_CLOSED := JSON_EXT.GET_STRING (Q_IN_DATA, 'CLOSED');
        Q_FACTORY := JSON_EXT.GET_STRING (Q_IN_DATA, 'FACTORY');

        CASE Q_CLOSED
            WHEN 'N'
            THEN
                Q_CLOSED := '0';
            WHEN 'Y'
            THEN
                Q_CLOSED := '1';
            ELSE
                Q_CLOSED := '0,1';
        END CASE;

        IF Q_FACTORY = 'SFCHU'
        THEN
            Q_FACTORY := 'HUBA';
        ELSE
            Q_FACTORY := 'VNEB';
        END IF;

        CASE Q_WO_TYPE
            WHEN 'NORMAL'
            THEN
                OPEN RES_TABLE FOR
                      SELECT SKUNO, COUNT (SKUNO) COUNT_WO
                        FROM MFWORKORDER
                       WHERE     FACTORYID = Q_FACTORY
                             AND (   WORKORDERNO LIKE '0021%'
                                  OR WORKORDERNO LIKE '0022%'
                                  OR WORKORDERNO LIKE '0023%'
                                  OR WORKORDERNO LIKE '0024%')
                             AND CLOSED IN
                                     (    SELECT DISTINCT
                                                 REGEXP_SUBSTR (
                                                     '' || Q_CLOSED || '',
                                                     '[^,]+',
                                                     1,
                                                     LEVEL)
                                            FROM DUAL
                                      CONNECT BY LEVEL <=
                                                   REGEXP_COUNT (
                                                       '' || Q_CLOSED || '',
                                                       ',')
                                                 + 1)
                    GROUP BY SKUNO
                    ORDER BY COUNT (SKUNO);
            WHEN 'RMA'
            THEN
                OPEN RES_TABLE FOR
                      SELECT SKUNO, COUNT (SKUNO) COUNT_WO
                        FROM MFWORKORDER
                       WHERE     (   WORKORDERNO LIKE '0027%'
                                  OR WORKORDERNO LIKE '0026%'
                                  OR WORKORDERNO LIKE '000099%')
                             AND CLOSED IN
                                     (    SELECT DISTINCT
                                                 REGEXP_SUBSTR (
                                                     '' || Q_CLOSED || '',
                                                     '[^,]+',
                                                     1,
                                                     LEVEL)
                                            FROM DUAL
                                      CONNECT BY LEVEL <=
                                                   REGEXP_COUNT (
                                                       '' || Q_CLOSED || '',
                                                       ',')
                                                 + 1)
                    GROUP BY SKUNO
                    ORDER BY COUNT (SKUNO);
            WHEN 'HWS'
            THEN
                OPEN RES_TABLE FOR
                      SELECT SKUNO, COUNT (SKUNO) COUNT_WO
                        FROM MFWORKORDER
                       WHERE     FACTORYID = 'VNEC'
                             AND CLOSED IN
                                     (    SELECT DISTINCT
                                                 REGEXP_SUBSTR (
                                                     '' || Q_CLOSED || '',
                                                     '[^,]+',
                                                     1,
                                                     LEVEL)
                                            FROM DUAL
                                      CONNECT BY LEVEL <=
                                                   REGEXP_COUNT (
                                                       '' || Q_CLOSED || '',
                                                       ',')
                                                 + 1)
                    GROUP BY SKUNO
                    ORDER BY COUNT (SKUNO);
            WHEN 'SMT'
            THEN
                OPEN RES_TABLE FOR
                      SELECT SKUNO, COUNT (SKUNO) COUNT_WO
                        FROM MFWORKORDER A
                       WHERE     CLOSED IN
                                     (    SELECT DISTINCT
                                                 REGEXP_SUBSTR (
                                                     '' || Q_CLOSED || '',
                                                     '[^,]+',
                                                     1,
                                                     LEVEL)
                                            FROM DUAL
                                      CONNECT BY LEVEL <=
                                                   REGEXP_COUNT (
                                                       '' || Q_CLOSED || '',
                                                       ',')
                                                 + 1)
                             AND (    EXISTS
                                          (SELECT 1
                                             FROM SFCROUTEDEFB B
                                            WHERE     A.ROUTEID = B.ROUTEID
                                                  AND B.EVENTPOINT =
                                                      'SMTLOADING')
                                  AND A.WORKORDERNO NOT LIKE '002723%')
                    GROUP BY SKUNO
                    ORDER BY COUNT (SKUNO);
            WHEN 'SI'
            THEN
                OPEN RES_TABLE FOR
                      SELECT SKUNO, COUNT (SKUNO) COUNT_WO
                        FROM MFWORKORDER A
                       WHERE     CLOSED IN
                                     (    SELECT DISTINCT
                                                 REGEXP_SUBSTR (
                                                     '' || Q_CLOSED || '',
                                                     '[^,]+',
                                                     1,
                                                     LEVEL)
                                            FROM DUAL
                                      CONNECT BY LEVEL <=
                                                   REGEXP_COUNT (
                                                       '' || Q_CLOSED || '',
                                                       ',')
                                                 + 1)
                             AND (   EXISTS
                                         (SELECT 1
                                            FROM SFCROUTEDEFB B
                                           WHERE     A.ROUTEID = B.ROUTEID
                                                 AND B.EVENTPOINT = 'SILOADING')
                                  OR A.WORKORDERNO LIKE '002723%')
                    GROUP BY SKUNO
                    ORDER BY COUNT (SKUNO);
            WHEN 'REWORK'
            THEN
                OPEN RES_TABLE FOR
                      SELECT SKUNO, COUNT (SKUNO) COUNT_WO
                        FROM MFWORKORDER A
                       WHERE     CLOSED IN
                                     (    SELECT DISTINCT
                                                 REGEXP_SUBSTR (
                                                     '' || Q_CLOSED || '',
                                                     '[^,]+',
                                                     1,
                                                     LEVEL)
                                            FROM DUAL
                                      CONNECT BY LEVEL <=
                                                   REGEXP_COUNT (
                                                       '' || Q_CLOSED || '',
                                                       ',')
                                                 + 1)
                             AND WORKORDERTYPE = 'REWORK'
                    GROUP BY SKUNO
                    ORDER BY COUNT (SKUNO);
            ELSE
                OPEN RES_TABLE FOR
                      SELECT SKUNO, COUNT (SKUNO) COUNT_WO
                        FROM MFWORKORDER
                       WHERE CLOSED IN
                                 (    SELECT DISTINCT
                                             REGEXP_SUBSTR ('' || Q_CLOSED || '',
                                                            '[^,]+',
                                                            1,
                                                            LEVEL)
                                        FROM DUAL
                                  CONNECT BY LEVEL <=
                                               REGEXP_COUNT (
                                                   '' || Q_CLOSED || '',
                                                   ',')
                                             + 1)
                    GROUP BY SKUNO
                    ORDER BY COUNT (SKUNO);
        END CASE;

        RES := 'OK GET_SKU_TO_SEARCH_ALL';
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