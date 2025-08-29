CREATE OR REPLACE PROCEDURE MES1.KIT_SEPARATE_TRSN (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     CLOB,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Created by Tuan Tran 2024/10/30------------------------
    T_IN_DATA          JSON;
    T_COUNT            NUMBER;
    T_TRSN             VARCHAR2 (50);
    T_VERSION          VARCHAR2 (50);
    T_NEW_CUST_KP_NO   MES4.R_TR_SN.CUST_KP_NO%TYPE;
    T_ACTION_DESC      MES4.R_MES_LOG.ACTION_DESC%TYPE;
    T_EMP_NO           VARCHAR2 (20);
    T_IP_CLIENT        VARCHAR2 (50);
    T_EXIT             EXCEPTION;
BEGIN
    RES := 'NG';
    T_IN_DATA := JSON (IN_DATA);

    OPEN RES_TABLE FOR SELECT 'NO TABLE RETURN' MESSAGE FROM DUAL;

    IF IN_EVENT = 'SEPARATE_TRSN'
    THEN
        T_TRSN := JSON_EXT.GET_STRING (T_IN_DATA, 'TR_SN');
        T_VERSION := JSON_EXT.GET_STRING (T_IN_DATA, 'VERSION');
        T_EMP_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'EMP_NO');
        T_IP_CLIENT := JSON_EXT.GET_STRING (T_IN_DATA, 'IP_CLIENT');

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_TR_SN
         WHERE TR_SN = T_TRSN;

        IF T_COUNT = 0
        THEN
            RES := 'TR_SN DOES NOT EXIST.';
            RAISE T_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_TR_SN
         WHERE     TR_SN = T_TRSN
               AND LOCATION_FLAG = 1
               AND WORK_FLAG = 0
               AND EXT_QTY > 0
               AND KITTING_FLAG IN (NULL, 'a')
               AND AREA LIKE 'F%';

        IF T_COUNT = 0
        THEN
            RES := 'TR_SN IS NOT IN A SEPARATE LIST.';
            RAISE T_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_TR_SN
         WHERE     TR_SN = T_TRSN
               AND LOCATION_FLAG = 1
               AND WORK_FLAG = 0
               AND EXT_QTY > 0
               AND KITTING_FLAG IN (NULL, 'a')
               AND AREA LIKE 'F%'
               AND (   INSTR (UPPER (CUST_KP_NO), UPPER (T_VERSION)) > 0
                    OR LENGTH (CUST_KP_NO) >= 9);

        IF T_COUNT > 0
        THEN
            RES := 'CUST_KP_NO HAS ALREADY EXISTED.';
            RAISE T_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES1.C_PROGRAM_PARAMETER
         WHERE FUNCTION_VALUE1 IN ('A1',
                                   'A2',
                                   'A3',
                                   'A4',
                                   'C1',
                                   'C2',
                                   'C3',
                                   'C4');

        IF T_COUNT = 0
        THEN
            RES := 'NO VERSION DATA (MES1.C_PROGRAM_PARAMETER).';
            RAISE T_EXIT;
        END IF;

        SELECT CUST_KP_NO || UPPER (T_VERSION)
          INTO T_NEW_CUST_KP_NO
          FROM MES4.R_TR_SN
         WHERE     TR_SN = T_TRSN
               AND LOCATION_FLAG = 1
               AND WORK_FLAG = 0
               AND EXT_QTY > 0
               AND KITTING_FLAG IN (NULL, 'a')
               AND AREA LIKE 'F%'
               AND ROWNUM = 1;

        SELECT 'OLD: ' || TR_SN || ', ' || CUST_KP_NO
          INTO T_ACTION_DESC
          FROM MES4.R_TR_SN
         WHERE TR_SN = T_TRSN AND ROWNUM = 1;

        UPDATE MES4.R_TR_SN
           SET CUST_KP_NO = T_NEW_CUST_KP_NO
         WHERE TR_SN = T_TRSN AND ROWNUM = 1;

        T_ACTION_DESC :=
               T_ACTION_DESC
            || ' ==> NEW: '
            || T_TRSN
            || ', '
            || T_NEW_CUST_KP_NO;

        INSERT INTO MES4.R_MES_LOG (EMP_NO,
                                    PRG_NAME,
                                    IP_CLIENT,
                                    ACTION_TYPE,
                                    ACTION_DESC,
                                    TIME)
             VALUES (T_EMP_NO,
                     'CLOUD_MES_WEB(KIT_SEPARATE_TRSN)',
                     T_IP_CLIENT,
                     IN_EVENT,
                     T_ACTION_DESC,
                     SYSDATE);

        OPEN RES_TABLE FOR SELECT TR_SN, CUST_KP_NO, 'OK TR_SN' MESSAGE
                             FROM MES4.R_TR_SN
                            WHERE TR_SN = T_TRSN;
    ELSE
        RES := 'IN_EVENT DOES NOT EXIST. PLEASE CALL IT CHECK!';
        RAISE T_EXIT;
    END IF;

    RES := 'OK ' || IN_EVENT;

    COMMIT;
EXCEPTION
    WHEN T_EXIT
    THEN
        ROLLBACK;
    WHEN OTHERS
    THEN
        RES :=
               'EXCEPTION MES1.KIT_SEPARATE_TRSN:'
            || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
        ROLLBACK;
END;
/
