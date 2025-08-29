CREATE OR REPLACE PROCEDURE MES1.KIT_WOAPLIST (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     CLOB,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Created by Tuan Tran 2024/01/30-------------------------
    T_IN_DATA      JSON;
    T_COUNT        NUMBER;
    T_WO           VARCHAR2 (20);
    T_P_NO         MES4.R_WO_BASE.P_NO%TYPE;
    T_P_VERSION    MES4.R_WO_BASE.P_VERSION%TYPE;
    T_LINE         VARCHAR2 (20);
    T_FACE         VARCHAR2 (20);
    T_TR_SN        VARCHAR2 (20);
    T_QUERY_TYPE   VARCHAR2 (30);
    T_EXIT         EXCEPTION;
BEGIN
    RES := 'NG';
    T_IN_DATA := JSON (IN_DATA);

    OPEN RES_TABLE FOR SELECT 'NO TABLE RETURN' MESSAGE FROM DUAL;

    IF IN_EVENT = 'GET_WO_DATA'
    THEN
        T_WO := JSON_EXT.GET_STRING (T_IN_DATA, 'WO');

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES4.R_WO_BASE
         WHERE WO = T_WO;

        IF T_COUNT = 0
        THEN
            RES := 'PLEASE ENTER THE CORRECT WO NUMBER.';
            RAISE T_EXIT;
        END IF;

        OPEN RES_TABLE FOR SELECT WO,
                                  P_NO,
                                  P_VERSION,
                                  PROCESS_SIDE
                             FROM MES4.R_WO_BASE
                            WHERE WO = T_WO;
    ELSIF IN_EVENT = 'GET_CMB_LINE'
    THEN
        T_P_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'P_NO');
        T_P_VERSION := JSON_EXT.GET_STRING (T_IN_DATA, 'P_VERSION');

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES1.C_SMT_AP_MACHINE A, MES1.C_SMT_AP_PRODUCT B
         WHERE     A.SMT_CODE = B.SMT_CODE
               AND B.P_NO = T_P_NO
               AND B.P_VERSION = T_P_VERSION;

        IF T_COUNT = 0
        THEN
            RES := 'THE CORRESPONDING MATERIAL TABLE CANNOT BE FOUND.';
            RAISE T_EXIT;
        END IF;

        OPEN RES_TABLE FOR
              SELECT DISTINCT (SUBSTR (A.MACHINE_SN, 1, 5))     LINE
                FROM MES1.C_SMT_AP_MACHINE A, MES1.C_SMT_AP_PRODUCT B
               WHERE     A.SMT_CODE = B.SMT_CODE
                     AND B.P_NO = T_P_NO
                     AND B.P_VERSION = T_P_VERSION
            ORDER BY LINE;
    ELSIF IN_EVENT = 'GET_CMB_FACE'
    THEN
        T_P_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'P_NO');
        T_P_VERSION := JSON_EXT.GET_STRING (T_IN_DATA, 'P_VERSION');
        T_LINE := JSON_EXT.GET_STRING (T_IN_DATA, 'LINE');

        SELECT COUNT (*)
          INTO T_COUNT
          FROM MES1.C_SMT_AP_MACHINE  A,
               MES1.C_SMT_AP_PRODUCT  B,
               MES1.C_SMT_AP_LIST     C
         WHERE     B.P_NO = T_P_NO
               AND B.P_VERSION = T_P_VERSION
               AND SUBSTR (A.MACHINE_SN, 1, 5) = T_LINE
               AND B.SMT_CODE = A.SMT_CODE
               AND B.SMT_CODE = C.SMT_CODE;

        IF T_COUNT = 0
        THEN
            RES :=
                'THE CORRESPONDING FACE TYPE IN THE MATERIAL TABLE CANNOT BE FOUND.';
            RAISE T_EXIT;
        END IF;

        OPEN RES_TABLE FOR
            SELECT DISTINCT C.PROCESS_FLAG     PROCESS_FLAG
              FROM MES1.C_SMT_AP_PRODUCT  B,
                   MES1.C_SMT_AP_MACHINE  A,
                   MES1.C_SMT_AP_LIST     C
             WHERE     B.P_NO = T_P_NO
                   AND B.P_VERSION = T_P_VERSION
                   AND SUBSTR (A.MACHINE_SN, 1, 5) = T_LINE
                   AND B.SMT_CODE = A.SMT_CODE
                   AND B.SMT_CODE = C.SMT_CODE;
    ELSIF IN_EVENT = 'GET_DATA'
    THEN
        T_WO := JSON_EXT.GET_STRING (T_IN_DATA, 'WO');
        T_P_NO := JSON_EXT.GET_STRING (T_IN_DATA, 'P_NO');
        T_P_VERSION := JSON_EXT.GET_STRING (T_IN_DATA, 'P_VERSION');
        T_LINE := JSON_EXT.GET_STRING (T_IN_DATA, 'LINE');
        T_FACE := JSON_EXT.GET_STRING (T_IN_DATA, 'FACE');
        T_TR_SN := JSON_EXT.GET_STRING (T_IN_DATA, 'TR_SN');
        T_QUERY_TYPE := JSON_EXT.GET_STRING (T_IN_DATA, 'QUERY_TYPE');

        IF T_QUERY_TYPE = 'TRACK_AREA_QUERY'
        THEN
            SELECT COUNT (*)
              INTO T_COUNT
              FROM MES1.C_SMT_AP_LIST     A,
                   MES1.C_SMT_AP_MACHINE  B,
                   MES4.R_TR_SN           C
             WHERE     A.KP_NO = C.CUST_KP_NO
                   AND C.TR_SN = T_TR_SN
                   AND A.SMT_CODE = B.SMT_CODE
                   AND A.SMT_CODE IN
                           (SELECT SMT_CODE
                              FROM (SELECT DISTINCT A.SMT_CODE,
                                                    A.MACHINE_SN,
                                                    A.EDIT_TIME,
                                                    C.PROCESS_FLAG
                                      FROM MES1.C_SMT_AP_MACHINE  A,
                                           MES1.C_SMT_AP_PRODUCT  B,
                                           MES1.C_SMT_AP_LIST     C
                                     WHERE     B.P_NO = T_P_NO
                                           AND B.P_VERSION = T_P_VERSION
                                           AND B.SMT_CODE = A.SMT_CODE
                                           AND B.SMT_CODE = C.SMT_CODE(+)
                                           AND SUBSTR (A.MACHINE_SN, 1, 5) =
                                               T_LINE
                                           AND C.PROCESS_FLAG = T_FACE) PR
                             WHERE PR.EDIT_TIME =
                                   (SELECT MAX (EDIT_TIME)
                                      FROM (SELECT DISTINCT A.SMT_CODE,
                                                            A.MACHINE_SN,
                                                            A.EDIT_TIME,
                                                            C.PROCESS_FLAG
                                              FROM MES1.C_SMT_AP_MACHINE  A,
                                                   MES1.C_SMT_AP_PRODUCT  B,
                                                   MES1.C_SMT_AP_LIST     C
                                             WHERE     B.P_NO = T_P_NO
                                                   AND B.P_VERSION =
                                                       T_P_VERSION
                                                   AND B.SMT_CODE =
                                                       A.SMT_CODE
                                                   AND B.SMT_CODE =
                                                       C.SMT_CODE(+)
                                                   AND SUBSTR (A.MACHINE_SN,
                                                               1,
                                                               5) =
                                                       T_LINE
                                                   AND C.PROCESS_FLAG =
                                                       T_FACE) TR
                                     WHERE TR.MACHINE_SN = PR.MACHINE_SN));

            IF T_COUNT = 0
            THEN
                RES :=
                    'THERE IS NO MATERIAL NUMBER CORRESPONDING TO THIS TR_SN IN THE LATEST MATERIAL LIST.';
                RAISE T_EXIT;
            END IF;

            OPEN RES_TABLE FOR
                SELECT A.SMT_CODE,
                       B.MACHINE_SN,
                       A.SLOT_NO,
                       A.PROCESS_FLAG,
                       A.STANDARD_QTY,
                       C.QTY,
                       C.EXT_QTY,
                       C.DATE_CODE,
                       C.LOT_CODE,
                       C.LOCATION_FLAG,
                       C.WORK_FLAG,
                       A.REPLACEKP_FLAG
                  FROM MES1.C_SMT_AP_LIST     A,
                       MES1.C_SMT_AP_MACHINE  B,
                       MES4.R_TR_SN           C
                 WHERE     A.KP_NO = C.CUST_KP_NO
                       AND C.TR_SN = T_TR_SN
                       AND A.SMT_CODE = B.SMT_CODE
                       AND A.SMT_CODE IN
                               (SELECT SMT_CODE
                                  FROM (SELECT DISTINCT A.SMT_CODE,
                                                        A.MACHINE_SN,
                                                        A.EDIT_TIME,
                                                        C.PROCESS_FLAG
                                          FROM MES1.C_SMT_AP_MACHINE  A,
                                               MES1.C_SMT_AP_PRODUCT  B,
                                               MES1.C_SMT_AP_LIST     C
                                         WHERE     B.P_NO = T_P_NO
                                               AND B.P_VERSION = T_P_VERSION
                                               AND B.SMT_CODE = A.SMT_CODE
                                               AND B.SMT_CODE = C.SMT_CODE(+)
                                               AND SUBSTR (A.MACHINE_SN,
                                                           1,
                                                           5) =
                                                   T_LINE
                                               AND C.PROCESS_FLAG = T_FACE)
                                       PR
                                 WHERE PR.EDIT_TIME =
                                       (SELECT MAX (EDIT_TIME)
                                          FROM (SELECT DISTINCT
                                                       A.SMT_CODE,
                                                       A.MACHINE_SN,
                                                       A.EDIT_TIME,
                                                       C.PROCESS_FLAG
                                                  FROM MES1.C_SMT_AP_MACHINE
                                                       A,
                                                       MES1.C_SMT_AP_PRODUCT
                                                       B,
                                                       MES1.C_SMT_AP_LIST  C
                                                 WHERE     B.P_NO = T_P_NO
                                                       AND B.P_VERSION =
                                                           T_P_VERSION
                                                       AND B.SMT_CODE =
                                                           A.SMT_CODE
                                                       AND B.SMT_CODE =
                                                           C.SMT_CODE(+)
                                                       AND SUBSTR (
                                                               A.MACHINE_SN,
                                                               1,
                                                               5) =
                                                           T_LINE
                                                       AND C.PROCESS_FLAG =
                                                           T_FACE) TR
                                         WHERE TR.MACHINE_SN = PR.MACHINE_SN));
        ELSIF T_QUERY_TYPE = 'BT_MATERIAL_PREPARATION'
        THEN
            SELECT COUNT (*)
              INTO T_COUNT
              FROM MES4.R_WO_BASE               A,
                   (SELECT *
                      FROM MES4.R_WO_REQUEST
                     WHERE     WO_REQUEST <> 0
                           AND CUST_KP_NO NOT IN
                                   (SELECT CUST_KP_NO
                                      FROM MES1.C_KITTING_STOCK_CONFIG
                                     WHERE PART_USE IN ('PTH', 'SI'))) B,
                   MES1.C_KITTING_STOCK_CONFIG  C,
                   MES1.C_SMT_AP_LIST           D,
                   MES1.C_EMP                   E,
                   MES1.C_SMT_AP_MACHINE        F
             WHERE     A.WO = T_WO
                   AND A.WO = B.WO
                   AND C.KEEPER_EMP = E.EMP_NO
                   AND B.CUST_KP_NO = C.CUST_KP_NO(+)
                   AND B.CUST_KP_NO = D.KP_NO(+)
                   AND D.PROCESS_FLAG = T_FACE
                   AND F.SMT_CODE = D.SMT_CODE
                   AND D.UNUSABLE_FLAG = '0'
                   AND F.EDIT_TIME = (SELECT MAX (EDIT_TIME)
                                        FROM MES1.C_SMT_AP_MACHINE
                                       WHERE SMT_CODE = D.SMT_CODE)
                   AND D.SMT_CODE IN
                           (SELECT SMT_CODE
                              FROM (SELECT DISTINCT A.SMT_CODE,
                                                    A.MACHINE_SN,
                                                    A.EDIT_TIME,
                                                    C.PROCESS_FLAG
                                      FROM MES1.C_SMT_AP_MACHINE  A,
                                           MES1.C_SMT_AP_PRODUCT  B,
                                           MES1.C_SMT_AP_LIST     C
                                     WHERE     B.P_NO = T_P_NO
                                           AND B.P_VERSION = T_P_VERSION
                                           AND A.UNUSABLE_FLAG = 0
                                           AND B.SMT_CODE = A.SMT_CODE
                                           AND B.SMT_CODE = C.SMT_CODE(+)
                                           AND SUBSTR (A.MACHINE_SN, 1, 5) =
                                               T_LINE
                                           AND C.PROCESS_FLAG = T_FACE) PR
                             WHERE PR.EDIT_TIME =
                                   (SELECT MAX (EDIT_TIME)
                                      FROM (SELECT DISTINCT A.SMT_CODE,
                                                            A.MACHINE_SN,
                                                            A.EDIT_TIME,
                                                            C.PROCESS_FLAG
                                              FROM MES1.C_SMT_AP_MACHINE  A,
                                                   MES1.C_SMT_AP_PRODUCT  B,
                                                   MES1.C_SMT_AP_LIST     C
                                             WHERE     B.P_NO = T_P_NO
                                                   AND B.P_VERSION =
                                                       T_P_VERSION
                                                   AND A.UNUSABLE_FLAG = 0
                                                   AND B.SMT_CODE =
                                                       A.SMT_CODE
                                                   AND B.SMT_CODE =
                                                       C.SMT_CODE(+)
                                                   AND SUBSTR (A.MACHINE_SN,
                                                               1,
                                                               5) =
                                                       T_LINE
                                                   AND C.PROCESS_FLAG =
                                                       T_FACE) TR
                                     WHERE TR.MACHINE_SN = PR.MACHINE_SN));

            IF T_COUNT = 0
            THEN
                RES :=
                    'THE WORK ORDER DID NOT FIND THE CORRESPONDING MATERIAL REQUIREMENTS.';
                RAISE T_EXIT;
            END IF;

            OPEN RES_TABLE FOR
                  SELECT A.WO,
                         B.CUST_KP_NO,
                         D.PROCESS_FLAG,
                         A.WO_QTY,
                         WMSYS.Wm_concat (D.STANDARD_QTY)
                             STANDARD_QTY,
                         SUM (B.WO_QTY * D.STANDARD_QTY)
                             WO_REQUEST,
                         WMSYS.Wm_concat (
                             SUBSTR (F.MACHINE_SN, -2) || '-' || D.SLOT_NO)
                             SLOT,
                         C.LOCATION,
                         E.EMP_NAME,
                         DECODE (C.PART_TYPE,
                                 '0', '貴重物料',
                                 '1', 'A類物料',
                                 '2', 'BC類物料>20NTD',
                                 '3', 'BC類物料<20NTD',
                                 '4', 'COPY-IC',
                                 '5', '其它')
                             PART_TYPE,
                         ''
                             QTY
                    FROM MES4.R_WO_BASE             A,
                         (SELECT *
                            FROM MES4.R_WO_REQUEST
                           WHERE     WO_REQUEST <> 0
                                 AND CUST_KP_NO NOT IN
                                         (SELECT CUST_KP_NO
                                            FROM MES1.C_KITTING_STOCK_CONFIG
                                           WHERE PART_USE IN ('PTH', 'SI'))) B,
                         MES1.C_KITTING_STOCK_CONFIG C,
                         MES1.C_SMT_AP_LIST         D,
                         MES1.C_EMP                 E,
                         MES1.C_SMT_AP_MACHINE      F
                   WHERE     A.WO = T_WO
                         AND A.WO = B.WO
                         AND C.KEEPER_EMP = E.EMP_NO
                         AND B.CUST_KP_NO = C.CUST_KP_NO(+)
                         AND B.CUST_KP_NO = D.KP_NO(+)
                         AND D.PROCESS_FLAG = T_FACE
                         AND F.SMT_CODE = D.SMT_CODE
                         AND D.UNUSABLE_FLAG = '0'
                         AND F.EDIT_TIME = (SELECT MAX (EDIT_TIME)
                                              FROM MES1.C_SMT_AP_MACHINE
                                             WHERE SMT_CODE = D.SMT_CODE)
                         AND D.SMT_CODE IN
                                 (SELECT SMT_CODE
                                    FROM (SELECT DISTINCT A.SMT_CODE,
                                                          A.MACHINE_SN,
                                                          A.EDIT_TIME,
                                                          C.PROCESS_FLAG
                                            FROM MES1.C_SMT_AP_MACHINE A,
                                                 MES1.C_SMT_AP_PRODUCT B,
                                                 MES1.C_SMT_AP_LIST   C
                                           WHERE     B.P_NO = T_P_NO
                                                 AND B.P_VERSION = T_P_VERSION
                                                 AND A.UNUSABLE_FLAG = 0
                                                 AND B.SMT_CODE = A.SMT_CODE
                                                 AND B.SMT_CODE = C.SMT_CODE(+)
                                                 AND SUBSTR (A.MACHINE_SN,
                                                             1,
                                                             5) =
                                                     T_LINE
                                                 AND C.PROCESS_FLAG = T_FACE)
                                         PR
                                   WHERE PR.EDIT_TIME =
                                         (SELECT MAX (EDIT_TIME)
                                            FROM (SELECT DISTINCT
                                                         A.SMT_CODE,
                                                         A.MACHINE_SN,
                                                         A.EDIT_TIME,
                                                         C.PROCESS_FLAG
                                                    FROM MES1.C_SMT_AP_MACHINE
                                                         A,
                                                         MES1.C_SMT_AP_PRODUCT
                                                         B,
                                                         MES1.C_SMT_AP_LIST C
                                                   WHERE     B.P_NO = T_P_NO
                                                         AND B.P_VERSION =
                                                             T_P_VERSION
                                                         AND A.UNUSABLE_FLAG =
                                                             0
                                                         AND B.SMT_CODE =
                                                             A.SMT_CODE
                                                         AND B.SMT_CODE =
                                                             C.SMT_CODE(+)
                                                         AND SUBSTR (
                                                                 A.MACHINE_SN,
                                                                 1,
                                                                 5) =
                                                             T_LINE
                                                         AND C.PROCESS_FLAG =
                                                             T_FACE) TR
                                           WHERE TR.MACHINE_SN = PR.MACHINE_SN))
                GROUP BY A.WO,
                         B.CUST_KP_NO,
                         D.PROCESS_FLAG,
                         A.WO_QTY,
                         E.EMP_NAME,
                         C.PART_TYPE,
                         C.LOCATION
                ORDER BY B.CUST_KP_NO, E.EMP_NAME;
        END IF;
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
               'EXCEPTION MES1.KIT_WOAPLIST: '
            || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
        ROLLBACK;
END;
/
