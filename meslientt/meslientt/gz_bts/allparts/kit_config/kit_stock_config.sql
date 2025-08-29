CREATE OR REPLACE PROCEDURE MES1.KIT_STOCK_CONFIG (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     CLOB,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Create by Nguyen Van Duong 2025/01/11--------------------------
    Q_IN_DATA           JSON;
    Q_ROWID             VARCHAR2 (20 BYTE);
    Q_CUST_KP_NO        VARCHAR2 (20 BYTE);
    Q_UNIT_PRICE        VARCHAR2 (20 BYTE);
    Q_CONTROL_TYPE      VARCHAR2 (20 BYTE);
    Q_PART_TYPE         VARCHAR2 (20 BYTE);
    Q_KEEPER_EMP        VARCHAR2 (20 BYTE);
    Q_SECOND_EMP        VARCHAR2 (20 BYTE);
    Q_LANGUAGE          VARCHAR2 (20 BYTE);
    Q_R105_SKUVERSION   VARCHAR2 (20 BYTE);
    Q_LASTEDITDT        VARCHAR2 (50 BYTE);
    Q_LASTEDITBY        VARCHAR2 (20 BYTE);
    
     Q_PART_USE  VARCHAR2 (20 BYTE);
     Q_LOCATION  VARCHAR2 (20 BYTE);
               
     Q_USER_ADMIN  VARCHAR2 (20 BYTE);
     Q_IP_CLIENT         VARCHAR2 (25 BYTE);
    Q_ACTION_DESC       mes4.R_MES_LOG.ACTION_DESC%TYPE;
    Q_ACTION_TYPE       mes4.R_MES_LOG.ACTION_TYPE%TYPE;
    Q_EXIT              EXCEPTION;
BEGIN
    RES := 'NG';
    Q_IN_DATA := JSON (IN_DATA);

    OPEN RES_TABLE FOR SELECT 'NO TABLE RETURN' MESSAGE FROM DUAL;

    IF IN_EVENT = 'FIND_ALL'
    THEN
        OPEN RES_TABLE FOR
              SELECT   ROWIDTOCHAR (ROWID)
                                 AS "RADIO",
                             ROW_NUMBER () OVER (ORDER BY EDIT_TIME DESC)
                                 AS NO,cust_kp_no,
                     DECODE (control_type,
                             '0', 'Not controlled',
                             '1', 'SCAN',
                             '2', 'KEY-IN')    control_type,
                     area,
                     LOCATION,
                     keeper_emp,
                     second_emp,
                     unit_price,
                     DECODE (part_type,
                             '0', 'Precious',
                             '1', 'Class A materials',
                             '2', 'Class BC materials>20NTD',
                             '3', 'Class BC materials<20NTD',
                             '4', 'Class BC materials>100NTD',
                             '5', 'COPY-IC',
                             '6', 'Processing materials',
                             '7', 'Others')    part_type,
                     part_use,
                     user_admin,
                     ROWIDTOCHAR (ROWID)       ACTION
                FROM mes1.c_kitting_stock_config
               WHERE UPPER (AREA) NOT LIKE 'P%'
            ORDER BY cust_kp_no;

        RES := 'OK FIND ALL';
    ELSIF IN_EVENT = 'ROWID'
    THEN
        Q_ROWID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROWID');

        OPEN RES_TABLE FOR
            SELECT cust_kp_no,
                     control_type,
                   area,
                   LOCATION,
                   keeper_emp,
                   second_emp,
                   unit_price,
                     part_type,
                   part_use,
                   user_admin,
                   ROWIDTOCHAR (ROWID)       ACTION
              FROM mes1.c_kitting_stock_config
             WHERE ROWID = Q_ROWID;

        RES := 'OK SEARCH ROWID';
    ELSIF IN_EVENT = 'DELETE'
    THEN
        Q_LASTEDITBY := JSON_EXT.GET_STRING (Q_IN_DATA, 'LASTEDITBY');
        Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');
        Q_ACTION_TYPE := 'KIT_STOCK_CONFIG';
        Q_ACTION_DESC := 'DELETE =>';
        Q_ROWID := JSON_EXT.GET_STRING (Q_IN_DATA, 'ROWID');

        SELECT    CUST_KP_NO
               || ';'
               || CONTROL_TYPE
               || ';'
               || AREA
               || ';'
               || LOCATION
               || ';'
               || UNIT_PRICE
               || ';'
               || PART_TYPE
               || ';'
               || PART_USE
          INTO Q_ACTION_DESC
          FROM mes1.c_kitting_stock_config
         WHERE ROWID = Q_ROWID;

        DELETE FROM mes1.c_kitting_stock_config
              WHERE ROWID = Q_ROWID;

        RES := 'OK THE RECORD DELETED!';

        INSERT INTO MES4.R_MES_LOG (EMP_NO,
                                    PRG_NAME,
                                    IP_CLIENT,
                                    ACTION_TYPE,
                                    ACTION_DESC,
                                    TIME)
             VALUES (Q_LASTEDITBY,
                     'CLOUD_MES_WEB',
                     Q_IP_CLIENT,
                     Q_ACTION_TYPE,
                     Q_ACTION_DESC,
                     SYSDATE);
    ELSIF IN_EVENT = 'ADD'
    THEN
        Q_CUST_KP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'CUST_KP_NO');
        Q_UNIT_PRICE := JSON_EXT.GET_STRING (Q_IN_DATA, 'UNIT_PRICE');
        Q_CONTROL_TYPE := JSON_EXT.GET_STRING (Q_IN_DATA, 'CONTROL_TYPE');
        Q_PART_TYPE := JSON_EXT.GET_STRING (Q_IN_DATA, 'PART_TYPE');
        Q_KEEPER_EMP := JSON_EXT.GET_STRING (Q_IN_DATA, 'KEEPER_EMP');
        Q_SECOND_EMP := JSON_EXT.GET_STRING (Q_IN_DATA, 'SECOND_EMP');
        Q_PART_USE := JSON_EXT.GET_STRING (Q_IN_DATA, 'PART_USE');
        Q_LOCATION := JSON_EXT.GET_STRING (Q_IN_DATA, 'LOCATION');
        Q_USER_ADMIN := JSON_EXT.GET_STRING (Q_IN_DATA, 'USER_ADMIN');
        Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');
        Q_LASTEDITBY := JSON_EXT.GET_STRING (Q_IN_DATA, 'LASTEDITBY');
        Q_ACTION_TYPE := 'KIT_STOCK_CONFIG';
        Q_ACTION_DESC :=
               'ADD =>'
            || Q_CUST_KP_NO
            || ' ; '
            || Q_CONTROL_TYPE
            || ' ; '
            || Q_LOCATION
            || ' ; '
            || Q_KEEPER_EMP
            || ' ; '
            || Q_SECOND_EMP
            || ' ; '
            || Q_PART_USE
            || ' ; '
            || Q_UNIT_PRICE
            || ' ; '
            || Q_PART_TYPE
            || ' ; '
            || Q_USER_ADMIN
            || ' ; ';

        DELETE FROM MES1.C_KITTING_STOCK_CONFIG
              WHERE area LIKE 'F%' AND CUST_KP_NO = Q_CUST_KP_NO;


        INSERT INTO MES1.C_KITTING_STOCK_CONFIG (CUST_KP_NO,
                                                 CONTROL_TYPE,
                                                 AREA,
                                                 LOCATION,
                                                 KEEPER_EMP,
                                                 SECOND_EMP,
                                                 UNIT_PRICE,
                                                 PART_TYPE,
                                                 PART_USE,
                                                 EDIT_TIME,
                                                 EDIT_EMP,
                                                 USER_ADMIN)
             VALUES (Q_CUST_KP_NO,
                     Q_CONTROL_TYPE,
                     'F02',
                     Q_LOCATION,
                     Q_KEEPER_EMP,
                     Q_SECOND_EMP,
                     Q_UNIT_PRICE,
                     Q_PART_TYPE,
                     Q_PART_USE,
                     SYSDATE,
                     Q_LASTEDITBY,
                     Q_USER_ADMIN);



        RES := 'OK ADD ';

        INSERT INTO MES4.R_MES_LOG (EMP_NO,
                                    PRG_NAME,
                                    IP_CLIENT,
                                    ACTION_TYPE,
                                    ACTION_DESC,
                                    TIME)
             VALUES (Q_LASTEDITBY,
                     'CLOUD_MES_WEB',
                     Q_IP_CLIENT,
                     Q_ACTION_TYPE,
                     Q_ACTION_DESC,
                     SYSDATE);
   
    END IF;


    COMMIT;
EXCEPTION
    WHEN Q_EXIT
    THEN
        ROLLBACK;
    WHEN OTHERS
    THEN
        RES :=
               'EXCEPTION AP.BARCODE_CONTROL:'
            || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
        ROLLBACK;

        INSERT INTO mes4.R_ABNORMAL_DATA_T (RISK_LEVEL,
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
                     'BARCODE_CONTROL',
                     IN_DATA,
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
