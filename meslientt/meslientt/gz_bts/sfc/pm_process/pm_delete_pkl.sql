CREATE OR REPLACE PROCEDURE AP.PM_DELETE_PKL (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     CLOB,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Create by Bui Xuan Hieu 2023/11/07--------------------------
    Q_IN_DATA       JSON;
    Q_DN_NO         SFCRUNTIME.R_SHIPPING_PALLET_DETAIL.DN_NO%TYPE;
    Q_ROWID         VARCHAR2 (50 BYTE);
    Q_IP_CLIENT     VARCHAR2 (25 BYTE);
    Q_EMP_NO        VARCHAR2 (20 BYTE);
    Q_LANGUAGE      VARCHAR2 (20 BYTE);
    Q_COUNT         NUMBER;
    Q_REASON        SFISM4.R_MES_LOG.ACTION_DESC%TYPE;
    Q_ACTION_DESC   SFISM4.R_MES_LOG.ACTION_DESC%TYPE;
    Q_ACTION_TYPE   SFISM4.R_MES_LOG.ACTION_TYPE%TYPE;
    Q_EXIT          EXCEPTION;
BEGIN
    RES := 'NG';
    Q_IN_DATA := JSON (IN_DATA);

    OPEN RES_TABLE FOR SELECT 'PM_DELETE_PKL NO TABLE RETURN' MESSAGE FROM DUAL;

    IF IN_EVENT = 'FIND_ALL'
    THEN
            OPEN RES_TABLE FOR
                SELECT A.*, ROWIDTOCHAR (ROWID) ACTION
                  FROM (  SELECT DN_NO,
                                 SKUNO,
                                 PALLETNO,
                                 PALLET_INDEX,
                                 PO,
                                 CUSTPO,
                                 LABELCHECK
                            FROM R_SHIPPING_PALLET_DETAIL
                           WHERE PALLETNO IN
                                     (SELECT DISTINCT LOCATION
                                        FROM MFWORKSTATUS
                                       WHERE     (SHIPPED = 0 OR SHIPPED = '0')
                                             AND LOCATION LIKE '20%')
                        ORDER BY PALLETNO DESC) A
                 WHERE ROWNUM <= 200;

        RES := 'OK FIND_ALL_INPLANT_CONTROL';
    ELSIF IN_EVENT = 'FIND_ONE'
    THEN
        Q_DN_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'DN_NO');
        Q_LANGUAGE := JSON_EXT.GET_STRING (Q_IN_DATA, 'LANGUAGE');

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM R_SHIPPING_PALLET_DETAIL
         WHERE     PALLETNO IN
                       (SELECT DISTINCT LOCATION
                          FROM MFWORKSTATUS
                         WHERE     (SHIPPED = 0 OR SHIPPED = '0')
                               AND LOCATION LIKE '20%')
               AND DN_NO = Q_DN_NO;

        IF Q_COUNT > 0
        THEN
            OPEN RES_TABLE FOR
                SELECT DN_NO,
                       SKUNO,
                       PALLETNO,
                       PALLET_INDEX,
                       PO,
                       CUSTPO,
                       LABELCHECK,
                       ROWIDTOCHAR (ROWID)     ACTION
                  FROM R_SHIPPING_PALLET_DETAIL
                 WHERE     DN_NO = Q_DN_NO
                       AND PALLETNO IN
                               (SELECT DISTINCT LOCATION
                                  FROM MFWORKSTATUS
                                 WHERE     (SHIPPED = 0 OR SHIPPED = '0')
                                       AND LOCATION LIKE '20%');
        ELSE
            OPEN RES_TABLE FOR
                SELECT AP.FNC_GET_MESSAGE_BY_EC(Q_LANGUAGE, 'BTSSFC00101') MESSAGE FROM DUAL;
        END IF;

        RES := 'OK FIND_ONE_SHIPPING_DATA_REPORT';
    ELSIF IN_EVENT = 'FIND_HISTORY'
    THEN
        Q_DN_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'DN_NO');
        Q_LANGUAGE := JSON_EXT.GET_STRING (Q_IN_DATA, 'LANGUAGE');

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM SFISM4.R_MES_LOG
         WHERE     INSTR (ACTION_DESC, Q_DN_NO) > 0
               AND ACTION_TYPE IN ('PM_DELETE_DN', 'PM_DELETE_PALLET');

        IF Q_COUNT > 0
        THEN
            OPEN RES_TABLE FOR
                SELECT EMP_NO,
                       IP_CLIENT,
                       SUBSTR (ACTION_DESC, 4, 10)
                           DN_NO,
                       REPLACE (
                           SUBSTR (ACTION_DESC,
                                   24,
                                   INSTR (ACTION_DESC, ';REASON') - 24),
                           '-',
                           ' ')
                           PALLET_NO,
                       SUBSTR (ACTION_DESC,
                               INSTR (ACTION_DESC, ';REASON:') + 8)
                           REASON_DELETE,
                       TO_CHAR (TIME, 'YYYY-MM-DD HH24:MI:SS')
                           AS DELETE_TIME
                  FROM SFISM4.R_MES_LOG
                 WHERE     INSTR (ACTION_DESC, Q_DN_NO) > 0
                       AND ACTION_TYPE IN
                               ('PM_DELETE_DN', 'PM_DELETE_PALLET');
        ELSE
            OPEN RES_TABLE FOR
                SELECT AP.FNC_GET_MESSAGE_BY_EC(Q_LANGUAGE, 'BTSSFC00101') MESSAGE FROM DUAL;
        END IF;

        RES := 'OK FIND_HISTORY_DELETE';
    ELSIF IN_EVENT = 'DELETE_PALLETID'
    THEN
        Q_ROWID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROWID');

        Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');
        Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
        Q_REASON := JSON_EXT.GET_STRING (Q_IN_DATA, 'REASON');
        Q_ACTION_TYPE := 'PM_DELETE_PALLET';
        Q_ACTION_DESC := '';

        SELECT DN_NO
          INTO Q_DN_NO
          FROM R_SHIPPING_PALLET_DETAIL
         WHERE ROWID = Q_ROWID;

        SELECT    'DN:'
               || DN_NO
               || ';PALLETID:'
               || PALLETNO
               || ';REASON:'
               || Q_REASON
          INTO Q_ACTION_DESC
          FROM R_SHIPPING_PALLET_DETAIL
         WHERE ROWID = Q_ROWID;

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

        DELETE FROM R_SHIPPING_PALLET_DETAIL
              WHERE ROWID = Q_ROWID;

        OPEN RES_TABLE FOR
            SELECT DN_NO,
                   SKUNO,
                   PALLETNO,
                   PALLET_INDEX,
                   PO,
                   CUSTPO,
                   LABELCHECK,
                   ROWIDTOCHAR (ROWID)     ACTION
              FROM R_SHIPPING_PALLET_DETAIL
             WHERE     DN_NO = Q_DN_NO
                   AND PALLETNO IN
                           (SELECT DISTINCT LOCATION
                              FROM MFWORKSTATUS
                             WHERE     (SHIPPED = 0 OR SHIPPED = '0')
                                   AND LOCATION LIKE '20%');

        RES := 'OK DELETE PALLET';
    ELSIF IN_EVENT = 'DELETE_DNNO'
    THEN
        Q_DN_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'DN_NO');

        Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');
        Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
        Q_REASON := JSON_EXT.GET_STRING (Q_IN_DATA, 'REASON');
        Q_LANGUAGE := JSON_EXT.GET_STRING (Q_IN_DATA, 'LANGUAGE');
        Q_ACTION_TYPE := 'PM_DELETE_DN';
        Q_ACTION_DESC := 'DN:' || Q_DN_NO || ';PALLETID:';

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM R_SHIPPING_PALLET_DETAIL
         WHERE     DN_NO = Q_DN_NO
               AND PALLETNO IN
                       (SELECT DISTINCT LOCATION
                          FROM MFWORKSTATUS
                         WHERE     (SHIPPED = 0 OR SHIPPED = '0')
                               AND LOCATION LIKE '20%');

        IF Q_COUNT > 0
        THEN
            -- SU DUNG CURSOR DE LAY TAT CA CAC PALLETID TRONG DN
            FOR PALLETID
                IN (SELECT PALLETNO
                      FROM R_SHIPPING_PALLET_DETAIL
                     WHERE     DN_NO = Q_DN_NO
                           AND PALLETNO IN
                                   (SELECT DISTINCT LOCATION
                                      FROM MFWORKSTATUS
                                     WHERE     (SHIPPED = 0 OR SHIPPED = '0')
                                           AND LOCATION LIKE '20%'))
            LOOP
                -- GHEP CAC PALLEDID LAI VOI NHAU, CACH NHAU BOI DAU '-'
                Q_ACTION_DESC := Q_ACTION_DESC || PALLETID.PALLETNO || '-';
            END LOOP;

            -- XOA DA GACH NGANG CUOI CUNG
            Q_ACTION_DESC := RTRIM (Q_ACTION_DESC, '-');
            --THEM REASON
            Q_ACTION_DESC := Q_ACTION_DESC || ';REASON:' || Q_REASON;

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

            DELETE R_SHIPPING_PALLET_DETAIL
             WHERE     DN_NO = Q_DN_NO
                   AND PALLETNO IN
                           (SELECT DISTINCT LOCATION
                              FROM MFWORKSTATUS
                             WHERE     (SHIPPED = 0 OR SHIPPED = '0')
                                   AND LOCATION LIKE '20%');

            RES := 'OK DELETE DN';
        ELSE
            RES := AP.FNC_GET_MESSAGE_BY_EC(Q_LANGUAGE, 'BTSSFC00102');
        END IF;
    END IF;


    COMMIT;
EXCEPTION
    WHEN Q_EXIT
    THEN
        ROLLBACK;
    WHEN OTHERS
    THEN
        RES :=
               'EXCEPTION AP.PM_DELETE_PKL:'
            || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
        ROLLBACK;

        INSERT INTO SFISM4.R_ABNORMAL_DATA_T (RISK_LEVEL,
                                              PROGRAM_TYPE,
                                              PROGRAM_NAME,
                                              INPUT_DATA,
                                              DATA_TYPE,
                                              SECTION,
                                              IN_STATION_TIME,
                                              IP_ADDRESS,
                                              ERROR_CODE,
                                              ERROR_DESC,
                                              OWNER,
                                              EMP_NO,
                                              ROWS_EFFECTED,
                                              DB_SESSIONS)
             VALUES ('HIGH',
                     'CLOUD_MES_3.0',
                     'PM_DELETE_PKL',
                     'DATA_JSON',
                     'JSON',
                     'PM_PROCESS',
                     SYSDATE,
                     SYS_CONTEXT ('USERENV', 'IP_ADDRESS'),
                     'IT001',
                     RES,
                     'IT',
                     'IT',
                     0,
                     0);
END;
/

