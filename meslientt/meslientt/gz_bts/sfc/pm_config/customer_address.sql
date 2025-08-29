CREATE OR REPLACE PROCEDURE AP.CUSTOMER_ADDRESS (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     CLOB,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Create by Bui Xuan Hieu 2023/11/07--------------------------
    Q_IN_DATA       JSON;
    Q_COUNT         NUMBER;
    Q_ACTION        VARCHAR2 (20 BYTE);
    Q_ROWID         VARCHAR2 (20 BYTE);
    Q_ADDRESSID     VARCHAR2 (50 BYTE);
    Q_REFID         VARCHAR2 (200 BYTE);
    Q_ADDRESSNAME   VARCHAR2 (200 BYTE);
    Q_ADDRESS1      VARCHAR2 (200 BYTE);
    Q_ADDRESS2      VARCHAR2 (200 BYTE);
    Q_CITY          VARCHAR2 (200 BYTE);
    Q_COUNTY        VARCHAR2 (200 BYTE);
    Q_ADDRESSTYPE   VARCHAR2 (200 BYTE);
    Q_REF1          VARCHAR2 (200 BYTE);
    Q_REF2          VARCHAR2 (200 BYTE);
    Q_REF3          VARCHAR2 (200 BYTE);
    Q_REF4          VARCHAR2 (200 BYTE);
    Q_REF5          VARCHAR2 (200 BYTE);
    Q_LANGUAGE      VARCHAR2 (20 BYTE);
    Q_LASTEDITBY    VARCHAR2 (20 BYTE);
    Q_LASTEDITDT    VARCHAR2 (50 BYTE);
    Q_IP_CLIENT     VARCHAR2 (25 BYTE);
    Q_ACTION_DESC   VARCHAR2 (3000 BYTE);
    Q_EXIT          EXCEPTION;
BEGIN
    RES := 'NG';
    Q_IN_DATA := JSON (IN_DATA);

    OPEN RES_TABLE FOR SELECT 'CUSTOMER_ADDRESS NO TABLE RETURN' MESSAGE FROM DUAL;

    Q_ACTION := JSON_EXT.GET_STRING (Q_IN_DATA, 'ACTION');

    IF IN_EVENT = 'FIND_ALL'
    THEN
        OPEN RES_TABLE FOR
            SELECT  ROWIDTOCHAR (ROWID)
                             AS "RADIO", ROW_NUMBER () OVER (ORDER BY LASTEDITDT DESC)
                             AS NO, ADDRESSID,
                   REFID,
                   ADDRESSNAME,
                   ADDRESS1,
                   ADDRESS2,
                   CITY,
                   COUNTY,
                   addresstype,
                   REF1,
                   REF2,
                   REF3,
                   REF4,
                   REF5,
                   LASTEDITBY,
                   LASTEDITDT,
                   ROWIDTOCHAR (ROWID)     ACTION
              FROM eaddress ORDER BY LASTEDITDT DESC;

        RES := 'OK FIND_ALL_CUSTOMER_ADDRESS';
       ELSIF IN_EVENT = 'SEARCH_BINDING'
    THEN
      Q_ADDRESSID			:=JSON_EXT.GET_STRING(Q_IN_DATA,'ADDRESSID');

        OPEN RES_TABLE FOR
            SELECT ROWIDTOCHAR (ROWID)
                             AS "RADIO", ROW_NUMBER () OVER (ORDER BY A.LASTEDITDT DESC)
                             AS NO,ADDRESSID,
                   REFID,
                   ADDRESSNAME,
                   ADDRESS1,
                   ADDRESS2,
                   CITY,
                   COUNTY,
                   addresstype,
                   REF1,
                   REF2,
                   REF3,
                   REF4,
                   REF5,
                   LASTEDITBY,
                   LASTEDITDT, ROWIDTOCHAR (ROWID) ACTION
                             FROM eaddress A WHERE A.ADDRESSID   LIKE '%' || Q_ADDRESSID || '%';
        RES := 'OK SEARCH_STATION_BINDING';
  
    ELSIF IN_EVENT = 'ADD'
    THEN
        Q_ADDRESSID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ADDRESSID');
        Q_REFID := JSON_EXT.GET_STRING (Q_IN_DATA, 'REFID');
        Q_ADDRESSNAME := JSON_EXT.GET_STRING (Q_IN_DATA, 'ADDRESSNAME');
        Q_ADDRESS1 := JSON_EXT.GET_STRING (Q_IN_DATA, 'ADDRESS1');
        Q_ADDRESS2 := JSON_EXT.GET_STRING (Q_IN_DATA, 'ADDRESS2');
        Q_CITY := JSON_EXT.GET_STRING (Q_IN_DATA, 'CITY');
        Q_COUNTY := JSON_EXT.GET_STRING (Q_IN_DATA, 'COUNTY');
        Q_ADDRESSTYPE := JSON_EXT.GET_STRING (Q_IN_DATA, 'ADDRESSTYPE');
        Q_REF1 := JSON_EXT.GET_STRING (Q_IN_DATA, 'REF1');
        Q_REF2 := JSON_EXT.GET_STRING (Q_IN_DATA, 'REF2');
        Q_REF3 := JSON_EXT.GET_STRING (Q_IN_DATA, 'REF3');
        Q_REF4 := JSON_EXT.GET_STRING (Q_IN_DATA, 'REF4');
        Q_REF5 := JSON_EXT.GET_STRING (Q_IN_DATA, 'REF5');
        Q_LASTEDITBY := JSON_EXT.GET_STRING (Q_IN_DATA, 'LASTEDITBY');
        Q_LASTEDITDT := JSON_EXT.GET_STRING (Q_IN_DATA, 'LASTEDITDT');
        Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');
        Q_LANGUAGE := JSON_EXT.GET_STRING (Q_IN_DATA, 'LANGUAGE');

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM EADDRESS
         WHERE ADDRESSID = Q_ADDRESSID;

        IF Q_COUNT = 0
        THEN
            INSERT INTO SFCCONFIG.EADDRESS (ADDRESSID,
                                            REFID,
                                            ADDRESSNAME,
                                            ADDRESS1,
                                            ADDRESS2,
                                            CITY,
                                            COUNTY,
                                            ADDRESSTYPE,
                                            REF1,
                                            REF2,
                                            REF3,
                                            REF4,
                                            REF5,
                                            ZIP,
                                            LASTEDITBY,
                                            LASTEDITDT)
                 VALUES (Q_ADDRESSID,
                         Q_REFID,
                         Q_ADDRESSNAME,
                         Q_ADDRESS1,
                         Q_ADDRESS2,
                         Q_CITY,
                         Q_COUNTY,
                         Q_ADDRESSTYPE,
                         Q_REF1,
                         Q_REF2,
                         Q_REF3,
                         Q_REF4,
                         Q_REF5,
                         Q_IP_CLIENT,
                         Q_LASTEDITBY,
                         TO_DATE (Q_LASTEDITDT, 'MM/DD/YYYY HH:MI:SS AM'));

            Q_ACTION_DESC :=
                   Q_LASTEDITBY
                || ';'
                || Q_ADDRESSID
                || ';'
                || Q_REFID
                || ';'
                || Q_ADDRESSNAME
                || ';'
                || Q_ADDRESS1
                || ';'
                || Q_ADDRESS2
                || ';'
                || Q_CITY
                || ';'
                || Q_COUNTY
                || ';'
                || Q_ADDRESSTYPE
                || ';'
                || Q_REF1
                || ';'
                || Q_REF2
                || ';'
                || Q_REF3
                || ';'
                || Q_REF4
                || ';'
                || Q_REF5;

            INSERT INTO SFISM4.R_MES_LOG (EMP_NO,
                                          PRG_NAME,
                                          IP_CLIENT,
                                          ACTION_TYPE,
                                          ACTION_DESC,
                                          TIME)
                 VALUES (Q_LASTEDITBY,
                         'CLOUD_MES_WEB',
                         Q_IP_CLIENT,
                         'CUSTOMER_ADDRESS_INSERT',
                         Q_ACTION_DESC,
                         SYSDATE);

            RES := 'OK ADD_CUSTOMER_ADDRESS';
        ELSE
            RES := AP.FNC_GET_MESSAGE_BY_EC(Q_LANGUAGE, 'BTSSFC00084');
        END IF;
    ELSIF IN_EVENT = 'DELETE'
    THEN
        Q_ROWID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROWID');
        Q_LASTEDITBY := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
        Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');

        SELECT    LASTEDITBY
               || ';'
               || ADDRESSID
               || ';'
               || REFID
               || ';'
               || ADDRESSNAME
               || ';'
               || ADDRESS1
               || ';'
               || ADDRESS2
               || ';'
               || CITY
               || ';'
               || COUNTY
               || ';'
               || ADDRESSTYPE
               || ';'
               || REF1
               || ';'
               || REF2
               || ';'
               || REF3
               || ';'
               || REF4
               || ';'
               || REF5
          INTO Q_ACTION_DESC
          FROM EADDRESS
         WHERE ROWID = Q_ROWID;

        DELETE EADDRESS
         WHERE ROWID = Q_ROWID;

        INSERT INTO SFISM4.R_MES_LOG (EMP_NO,
                                      PRG_NAME,
                                      IP_CLIENT,
                                      ACTION_TYPE,
                                      ACTION_DESC,
                                      TIME)
             VALUES (Q_LASTEDITBY,
                     'CLOUD_MES_WEB',
                     Q_IP_CLIENT,
                     'CUSTOMER_ADDRESS_DELETE',
                     Q_ACTION_DESC,
                     SYSDATE);

        RES := 'OK DELETE';
    ELSIF IN_EVENT = 'ROWID'
    THEN
        Q_ROWID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROWID');

        OPEN RES_TABLE FOR SELECT ADDRESSID,
                                  REFID,
                                  ADDRESSNAME,
                                  ADDRESS1,
                                  ADDRESS2,
                                  CITY,
                                  COUNTY,
                                  addresstype,
                                  REF1,
                                  REF2,
                                  REF3,
                                  REF4,
                                  REF5
                             FROM eaddress
                            WHERE ROWID = Q_ROWID;

        RES := 'OK SEARCH ROWID';
    ELSIF IN_EVENT = 'MODIFY'
    THEN
        Q_ROWID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROWID');
        Q_ADDRESSID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ADDRESSID');
        Q_REFID := JSON_EXT.GET_STRING (Q_IN_DATA, 'REFID');
        Q_ADDRESSNAME := JSON_EXT.GET_STRING (Q_IN_DATA, 'ADDRESSNAME');
        Q_ADDRESS1 := JSON_EXT.GET_STRING (Q_IN_DATA, 'ADDRESS1');
        Q_ADDRESS2 := JSON_EXT.GET_STRING (Q_IN_DATA, 'ADDRESS2');
        Q_CITY := JSON_EXT.GET_STRING (Q_IN_DATA, 'CITY');
        Q_COUNTY := JSON_EXT.GET_STRING (Q_IN_DATA, 'COUNTY');
        Q_ADDRESSTYPE := JSON_EXT.GET_STRING (Q_IN_DATA, 'ADDRESSTYPE');
        Q_REF1 := JSON_EXT.GET_STRING (Q_IN_DATA, 'REF1');
        Q_REF2 := JSON_EXT.GET_STRING (Q_IN_DATA, 'REF2');
        Q_REF3 := JSON_EXT.GET_STRING (Q_IN_DATA, 'REF3');
        Q_REF4 := JSON_EXT.GET_STRING (Q_IN_DATA, 'REF4');
        Q_REF5 := JSON_EXT.GET_STRING (Q_IN_DATA, 'REF5');
        Q_LASTEDITBY := JSON_EXT.GET_STRING (Q_IN_DATA, 'LASTEDITBY');
        Q_LASTEDITDT := JSON_EXT.GET_STRING (Q_IN_DATA, 'LASTEDITDT');
        Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');

        SELECT    LASTEDITBY
               || ';'
               || ADDRESSID
               || ';'
               || REFID
               || ';'
               || ADDRESSNAME
               || ';'
               || ADDRESS1
               || ';'
               || ADDRESS2
               || ';'
               || CITY
               || ';'
               || COUNTY
               || ';'
               || ADDRESSTYPE
               || ';'
               || REF1
               || ';'
               || REF2
               || ';'
               || REF3
               || ';'
               || REF4
               || ';'
               || REF5
          INTO Q_ACTION_DESC
          FROM EADDRESS
         WHERE ROWID = Q_ROWID;

        Q_ACTION_DESC :=
               Q_ACTION_DESC
            || ' --> '
            || Q_LASTEDITBY
            || ';'
            || Q_ADDRESSID
            || ';'
            || Q_REFID
            || ';'
            || Q_ADDRESSNAME
            || ';'
            || Q_ADDRESS1
            || ';'
            || Q_ADDRESS2
            || ';'
            || Q_CITY
            || ';'
            || Q_COUNTY
            || ';'
            || Q_ADDRESSTYPE
            || ';'
            || Q_REF1
            || ';'
            || Q_REF2
            || ';'
            || Q_REF3
            || ';'
            || Q_REF4
            || ';'
            || Q_REF5;

        UPDATE eaddress
           SET ADDRESSID = Q_ADDRESSID,
               REFID = Q_REFID,
               ADDRESSNAME = Q_ADDRESSNAME,
               ADDRESS1 = Q_ADDRESS1,
               ADDRESS2 = Q_ADDRESS2,
               CITY = Q_CITY,
               COUNTY = Q_COUNTY,
               ADDRESSTYPE = Q_ADDRESSTYPE,
               REF1 = Q_REF1,
               REF2 = Q_REF2,
               REF3 = Q_REF3,
               REF4 = Q_REF4,
               REF5 = Q_REF5,
               ZIP = Q_IP_CLIENT,
               LASTEDITBY = Q_LASTEDITBY,
               LASTEDITDT = TO_DATE (Q_LASTEDITDT, 'MM/DD/YYYY HH:MI:SS AM')
         WHERE ROWID = Q_ROWID;

        INSERT INTO SFISM4.R_MES_LOG (EMP_NO,
                                      PRG_NAME,
                                      IP_CLIENT,
                                      ACTION_TYPE,
                                      ACTION_DESC,
                                      TIME)
             VALUES (Q_LASTEDITBY,
                     'CLOUD_MES_WEB',
                     Q_IP_CLIENT,
                     'CUSTOMER_ADDRESS_UPDATE',
                     Q_ACTION_DESC,
                     SYSDATE);

        RES := 'OK MODIFY MODEL LABEL';
    END IF;


    COMMIT;
EXCEPTION
    WHEN Q_EXIT
    THEN
        ROLLBACK;
    WHEN OTHERS
    THEN
        RES :=
               'EXCEPTION AP.CUSTOMER_ADDRESS:'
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
                 'CUSTOMER_ADDRESS',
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

