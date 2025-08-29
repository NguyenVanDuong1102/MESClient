CREATE OR REPLACE PROCEDURE AP.PC_INFORMATION_WO (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     CLOB,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Create by Bui Xuan Hieu 2023/11/07--------------------------
    Q_IN_DATA         JSON;
    Q_ROWID           VARCHAR2 (20 BYTE);
    Q_CLOSED          SFCRUNTIME.MFWORKORDER.CLOSED%TYPE;
    Q_FINISHEDQTY     SFCRUNTIME.MFWORKORDER.FINISHEDQTY%TYPE;
    Q_SKUVERSION      SFCRUNTIME.MFWORKORDER.SKUVERSION%TYPE;
    Q_WORKORDERTYPE   SFCRUNTIME.MFWORKORDER.WORKORDERTYPE%TYPE;
    Q_ROUTEID         SFCRUNTIME.MFWORKORDER.ROUTEID%TYPE;
    Q_WORKORDERNO     SFCRUNTIME.MFWORKORDER.WORKORDERNO%TYPE;
    Q_SKUNO           SFCRUNTIME.MFWORKORDER.SKUNO%TYPE;
    Q_WORKORDERQTY    SFCRUNTIME.MFWORKORDER.WORKORDERQTY%TYPE;
    Q_LASTEDITBY      VARCHAR2 (20 BYTE);
    Q_IP_CLIENT       VARCHAR2 (25 BYTE);
    Q_EMP_NO          VARCHAR2 (20 BYTE);
    Q_ACTION_DESC     SFISM4.R_MES_LOG.ACTION_DESC%TYPE;
    Q_ACTION_TYPE     SFISM4.R_MES_LOG.ACTION_TYPE%TYPE;
    Q_EXIT            EXCEPTION;
BEGIN
    RES := 'NG';
    Q_IN_DATA := JSON (IN_DATA);

    OPEN RES_TABLE FOR SELECT 'NO TABLE RETURN' MESSAGE FROM DUAL;

    IF IN_EVENT = 'FIND_ALL'
    THEN
        OPEN RES_TABLE FOR
            SELECT *
              FROM (  SELECT ROW_NUMBER () OVER (ORDER BY A.LASTEDITDT DESC)
                                 AS NO,
                             WORKORDERNO,
                             WORKORDERTYPE,
                             SKUNO,
                             ROUTEID,
                             WORKORDERDATE,
                             PRODUCTFAMILY,
                             RELEASED,
                             JOBSTARTED,
                             CLOSED,
                             WORKORDERQTY,
                             FINISHEDQTY,
                             LASTEDITBY
                                 AS EMP_EDIT,
                             ROWIDTOCHAR (ROWID)
                                 ACTION
                        FROM MFWORKORDER A
                    ORDER BY A.LASTEDITDT DESC)
             WHERE ROWNUM <= 200;

        RES := 'OK FIND_ALL_SFC_WO_STATUS';
    ELSIF IN_EVENT = 'FIND_WO_DETAIL'
    THEN
        Q_WORKORDERNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'WO');

        OPEN RES_TABLE FOR
            SELECT A.WORKORDERNO,
                   A.FACTORYID,
                   A.SKUNO,
                   A.SKUVERSION,
                   A.WORKORDERQTY,
                   A.FINISHEDQTY,
                   DECODE (A.CLOSED,  '1', 'YES',  '0', 'NO')
                       AS CLOSED,
                   A.CLOSEDATE,
                   B.PRODUCTIONLINE,
                   B.SHIFT,
                   B.ASSIGNDATE,
                   0
                       AS NO,
                   NULL
                       AS SYSSERIALNO,
                   NULL
                       AS CURRENTSTATE,
                   NULL
                       AS COMPLETED,
                   NULL
                       AS REPAIRHELD
              FROM MFWORKORDER  A
                   JOIN MFWORKLAYOUT B
                       ON     A.WORKORDERNO = B.WORKORDERNO
                          AND A.FACTORYID = B.FACTORYID
             WHERE A.WORKORDERNO = Q_WORKORDERNO
            UNION
            SELECT NULL
                       AS WORKORDERNO,
                   NULL
                       AS FACTORYID,
                   NULL
                       AS SKUNO,
                   NULL
                       AS SKUVERSION,
                   NULL
                       AS WORKORDERQTY,
                   NULL
                       AS FINISHEDQTY,
                   NULL
                       AS CLOSED,
                   NULL
                       AS CLOSEDATE,
                   NULL
                       AS PRODUCTIONLINE,
                   NULL
                       AS SHIFT,
                   NULL
                       AS ASSIGNDATE,
                   BUILDNO
                       AS NO,
                   SYSSERIALNO,
                   DECODE (REPAIRHELD,  '1', 'REPAIRED',  '0', NEXTEVENT)
                       AS CURRENTSTATE,
                   DECODE (COMPLETED,  '1', 'YES',  '0', 'NO')
                       AS COMPLETED,
                   DECODE (REPAIRHELD,  '1', 'YES',  '0', 'NO')
                       AS REPAIRHELD
              FROM MFWORKSTATUS
             WHERE WORKORDERNO = Q_WORKORDERNO
            ORDER BY NO;

        RES := 'OK FIND_ALL_SFC_WO_STATUS';
    ELSIF IN_EVENT = 'FIND_ONE'
    THEN
        Q_WORKORDERNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'WO');

        OPEN RES_TABLE FOR
            SELECT ROW_NUMBER () OVER (ORDER BY A.LASTEDITDT DESC)
                       AS NO,
                   WORKORDERNO,
                   WORKORDERTYPE,
                   SKUNO,
                   ROUTEID,
                   WORKORDERDATE,
                   PRODUCTFAMILY,
                   RELEASED,
                   JOBSTARTED,
                   CLOSED,
                   WORKORDERQTY,
                   FINISHEDQTY,
                   LASTEDITBY
                       AS EMP_EDIT,
                   ROWIDTOCHAR (ROWID)
                       ACTION
              FROM MFWORKORDER A
             WHERE WORKORDERNO = Q_WORKORDERNO;

        RES := 'OK FIND_ONE_SFC_WO_STATUS';
    ELSIF IN_EVENT = 'ROWID'
    THEN
        Q_ROWID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROWID');

        OPEN RES_TABLE FOR SELECT A.*, ROWIDTOCHAR (ROWID) ACTION
                             FROM MFWORKORDER A
                            WHERE ROWID = Q_ROWID;

        RES := 'OK FIND ROWID';
    ELSIF IN_EVENT = 'MODIFY'
    THEN
        Q_ROWID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROWID');
        Q_WORKORDERNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'WORKORDERNO');
        Q_WORKORDERTYPE := JSON_EXT.GET_STRING (Q_IN_DATA, 'WORKORDERTYPE');
        Q_LASTEDITBY := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
        Q_SKUNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SKUNO');
        Q_ROUTEID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROUTEID');
        Q_SKUVERSION := JSON_EXT.GET_STRING (Q_IN_DATA, 'SKUVERSION');
        Q_WORKORDERQTY := JSON_EXT.GET_STRING (Q_IN_DATA, 'WORKORDERQTY');
        Q_FINISHEDQTY := JSON_EXT.GET_STRING (Q_IN_DATA, 'FINISHEDQTY');
        Q_CLOSED := JSON_EXT.GET_STRING (Q_IN_DATA, 'CLOSED');
        Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');
        Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
        Q_ACTION_TYPE := 'PC_INFORMATION_WO';
        Q_ACTION_DESC := 'UPDATE =>';

        SELECT    Q_ACTION_DESC
               || WORKORDERNO
               || ';'
               || WORKORDERTYPE
               || ';'
               || SKUNO
               || ';'
               || SKUVERSION
               || ';'
               || ROUTEID
               || ';'
               || WORKORDERQTY
               || ';'
               || FINISHEDQTY
               || ';'
               || CLOSED
               || '; => '
          INTO Q_ACTION_DESC
          FROM SFCRUNTIME.MFWORKORDER
         WHERE ROWID = Q_ROWID;

        -----
        UPDATE SFCRUNTIME.MFWORKORDER
           SET CLOSED = Q_CLOSED,
               WORKORDERTYPE = Q_WORKORDERTYPE,
               SKUVERSION = Q_SKUVERSION,
               ROUTEID = Q_ROUTEID,
               WORKORDERQTY = Q_WORKORDERQTY,
               LASTEDITBY = Q_LASTEDITBY,
               LASTEDITDT = SYSDATE
         WHERE ROWID = Q_ROWID;

        ----
        SELECT    Q_ACTION_DESC
               || Q_WORKORDERNO
               || ';'
               || Q_WORKORDERTYPE
               || ';'
               || Q_SKUNO
               || ';'
               || Q_SKUVERSION
               || ';'
               || Q_ROUTEID
               || ';'
               || Q_WORKORDERQTY
               || ';'
               || Q_FINISHEDQTY
               || ';'
               || Q_CLOSED
               || ';'
          INTO Q_ACTION_DESC
          FROM SFCRUNTIME.MFWORKORDER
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

        RES := 'OK MODIFY';
    END IF;


    COMMIT;
EXCEPTION
    WHEN Q_EXIT
    THEN
        ROLLBACK;
    WHEN OTHERS
    THEN
        RES :=
               'EXCEPTION AP.PC_INFORMATION_WO:'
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
                     'PC_INFORMATION_WO',
                     'DATA_JSON',
                     'JSON',
                     'SFC_CONFIG',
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