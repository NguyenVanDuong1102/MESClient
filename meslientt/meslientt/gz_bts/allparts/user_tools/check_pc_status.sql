create or replace PROCEDURE                  MES1.CHECK_PC_STATUS(
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     VARCHAR2,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    T_IN_DATA         JSON;
    T_COUNT           NUMBER;

    T_HOST_NAME       VARCHAR2 (50);
    T_EMP_NO          VARCHAR2 (50);
    T_EMP_NAME        VARCHAR2 (50);
    T_SITE            VARCHAR2 (50);
    T_ASSET_TYPE      VARCHAR2 (50);
    T_STATUS          VARCHAR2 (50);
    T_LOCATION        VARCHAR2 (50);
    T_MAC             VARCHAR2 (50);
    T_IP              VARCHAR2 (50);
    T_CATEGORYOWNER   VARCHAR2 (50);
    T_GROUP_NAME      VARCHAR2 (50);
    T_AGENT_TYPE      VARCHAR2 (50);
    T_DATA            VARCHAR2 (50);
    T_EXIT            EXCEPTION;
BEGIN
    RES := 'NG';

    OPEN RES_TABLE FOR SELECT 'NO TABLE RETURN' MESSAGE FROM DUAL;



    IF IN_EVENT = 'CHECK_DATA'
    THEN
        T_IN_DATA := JSON (IN_DATA);
        T_HOST_NAME := JSON_EXT.GET_STRING (T_IN_DATA, 'host_name');
        T_EMP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'emp_no');
        T_EMP_NAME := JSON_EXT.GET_STRING (T_IN_DATA, 'emp_name');
        T_SITE := JSON_EXT.GET_STRING (T_IN_DATA, 'site');
        T_ASSET_TYPE := JSON_EXT.GET_STRING (T_IN_DATA, 'asset_type');
        T_STATUS := JSON_EXT.GET_STRING (T_IN_DATA, 'status');
        T_LOCATION := JSON_EXT.GET_STRING (T_IN_DATA, 'location');
        T_MAC := JSON_EXT.GET_STRING (T_IN_DATA, 'mac');
        T_IP := JSON_EXT.GET_STRING (T_IN_DATA, 'ip');
        T_CATEGORYOWNER := JSON_EXT.GET_STRING (T_IN_DATA, 'categoryowner');
        T_GROUP_NAME := JSON_EXT.GET_STRING (T_IN_DATA, 'group_name');
        T_AGENT_TYPE := JSON_EXT.GET_STRING (T_IN_DATA, 'agent_type');

        IF T_MAC IS NULL
        THEN
            RES := 'THE MAC IS NULL';
            RAISE T_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.WOODPECKER_ASSET
         WHERE MAC = T_MAC;

        IF T_COUNT = 0
        THEN
            RES := 'FAIL ' || IN_EVENT;
            RAISE T_EXIT;

        ELSE

            DELETE FROM MES4.WOODPECKER_ASSET
            WHERE MAC = T_MAC;


            INSERT INTO MES4.WOODPECKER_ASSET (HOSTNAME,
                                               EMP_NO,
                                               EMP_NAME,
                                               SITE,
                                               ASSET_TYPE,
                                               STATUS,
                                               LOCATION,
                                               MAC,
                                               IP,
                                               CATEGORYOWNER,
                                               GROUP_NAME,
                                               AGENT_TYPE)
                 VALUES (T_HOST_NAME,
                         T_EMP_NO,
                         T_EMP_NAME,
                         T_SITE,
                         T_ASSET_TYPE,
                         T_STATUS,
                         T_LOCATION,
                         T_MAC,
                         T_IP,
                         T_CATEGORYOWNER,
                         T_GROUP_NAME,
                         T_AGENT_TYPE);


           OPEN RES_TABLE FOR
                SELECT *
                  FROM MES4.WOODPECKER_ASSET
                 WHERE MAC = T_MAC;

            RES := 'OK ' || IN_EVENT;

        END IF;
    END IF;

    IF IN_EVENT = 'CHECK_HOSTNAME'
    THEN
        T_IN_DATA := JSON (IN_DATA);
        T_HOST_NAME := JSON_EXT.GET_STRING (T_IN_DATA, 'HOSTNAME');
        
        IF  T_HOST_NAME IS NULL
        THEN
            RES := 'THE HOSTNAME IS NULL';
            RAISE T_EXIT;
        END IF;
        
        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.WOODPECKER_ASSET
         WHERE HOSTNAME = T_HOST_NAME;

        IF T_COUNT = 0
        THEN
            RES := 'FAIL ' || IN_EVENT;
            RAISE T_EXIT;
        ELSE
            RES := 'OK ' || IN_EVENT;
        END IF;
    END IF;

    IF IN_EVENT = 'CHECK_PASS_OR_FAIL' 
    THEN
        T_IN_DATA := JSON (IN_DATA);
        T_DATA := JSON_EXT.GET_STRING (T_IN_DATA, 'DATA');


        IF  T_DATA IS NULL
        THEN
            RES := 'THE DATA IS NULL';
            RAISE T_EXIT;
        END IF;


        OPEN RES_TABLE FOR
        WITH DA AS (SELECT TO_CHAR (A.SERVERTIME, 'YYYY/MM/DD HH24:MI:SS')
        WOODPECKER_UPDATE_TIME, HOST_GROUP HOST_GROUP, A.HOSTNAME HOST_NAME,
        EMP_NO || '-' || EMP_NAME OWNER, A.SOURCE_IP IP, A.MAC, OS_NAME OS, 
        A.HOST_ID WOODPECKER_ID, TO_CHAR (FULLSCANENDTIME, 'YYYY/MM/DD HH24:MI:SS')
        FULL_SCAN_TIME,
    CASE
       WHEN (SYSDATE - A.SERVERTIME) <= 7 THEN 'Pass'
            ELSE 'Fail'
           END
        WOODPECKER,
        DECODE (UNPATCHED_COUNT, 0, 'Pass', 'Fail')
        UNPATCHED,
        CASE
           WHEN (SYSDATE - FULLSCANENDTIME) <= 30 THEN 'Pass'
                ELSE 'Fail'
               END
            FULL_SCAN,
            DECODE (STATUS, NULL, 'Fail', 'Pass')
            ASSET_SYSTEM
            FROM MES4.WOODPECKER_VIRUS  A, MES4.WOODPECKER_PATCH  B,
            (SELECT * FROM MES4.WOODPECKER_ASSET
             WHERE UPPER (STATUS) = 'IN SERVICE') C
            WHERE A.SOURCE_IP = B.SOURCE_IP(+) AND A.SOURCE_IP = C.IP(+))
        SELECT DISTINCT DA.*
        FROM DA WHERE IP LIKE '%'||T_DATA||'%'
             OR HOST_NAME LIKE '%'||T_DATA||'%'
             OR MAC LIKE '%'||T_DATA||'%'
             OR OWNER LIKE '%'||T_DATA||'%'
        ORDER BY ASSET_SYSTEM DESC,
             WOODPECKER_UPDATE_TIME DESC,
             UNPATCHED DESC,
             FULL_SCAN_TIME DESC;


        IF RES_TABLE IS NULL
        THEN
            RES:= 'FAIL ' || IN_EVENT;
            ELSE
            RES:= 'OK ' || IN_EVENT;
        END IF;

    END IF;

    COMMIT;

EXCEPTION
    WHEN T_EXIT
    THEN
        ROLLBACK;
    WHEN OTHERS
    THEN
        RES := 'EXCEPTION MES1.CHECK_PC_STATUS';
        ROLLBACK;
END;