CREATE OR REPLACE FUNCTION MES1.CHECK_HOLD (T_STR_CUSTKP    IN VARCHAR2,
                                            T_STR_MFRCODE   IN VARCHAR2,
                                            T_STR_MFRKP     IN VARCHAR2,
                                            T_STR_DC        IN VARCHAR2,
                                            T_STR_LC        IN VARCHAR2)
    RETURN VARCHAR2
IS
    ------------------Created by Tuan Tran 2024/10/12 (Use for MES1.IQC_EGRN_SOLDER_ACCEPT)------------------------
    T_COUNT       NUMBER;
    T_DATE_CODE   VARCHAR2 (50);
    T_DC          NUMBER;
    T_DC_CODE     NUMBER;
    T_EDC_CODE    NUMBER;
BEGIN
    -- Check 1
    SELECT COUNT (*)
      INTO T_COUNT
      FROM MES4.R_HOLD_SETUP
     WHERE     CUST_KP_NO = T_STR_CUSTKP
           AND MFR_KP_NO IS NULL
           AND MFR_NO IS NULL
           AND DATE_CODE IS NULL
           AND LOT_CODE IS NULL
           AND WORK_FLAG = '0'
           AND END_TIME IS NULL;

    IF T_COUNT > 0
    THEN
        RETURN 'TRUE';
    END IF;

    -- CHECK 2
    SELECT COUNT (*)
      INTO T_COUNT
      FROM MES4.R_HOLD_SETUP
     WHERE     CUST_KP_NO = T_STR_CUSTKP
           AND MFR_NO = (SELECT MFR_NO
                           FROM MES1.C_MFR_CONFIG
                          WHERE MFR_CODE = T_STR_MFRCODE)
           AND MFR_KP_NO IS NULL
           AND DATE_CODE IS NULL
           AND LOT_CODE IS NULL
           AND WORK_FLAG = '0'
           AND END_TIME IS NULL;

    IF T_COUNT > 0
    THEN
        RETURN 'TRUE';
    END IF;

    -- CHECK 3
    SELECT COUNT (*)
      INTO T_COUNT
      FROM MES4.R_HOLD_SETUP
     WHERE     CUST_KP_NO = T_STR_CUSTKP
           AND MFR_NO = (SELECT MFR_NO
                           FROM MES1.C_MFR_CONFIG
                          WHERE MFR_CODE = T_STR_MFRCODE)
           AND MFR_KP_NO = T_STR_MFRKP
           AND DATE_CODE IS NULL
           AND LOT_CODE IS NULL
           AND WORK_FLAG = '0'
           AND END_TIME IS NULL;

    IF T_COUNT > 0
    THEN
        RETURN 'TRUE';
    END IF;

    -- CHECK 4 (WITH DATE_CODE)
    SELECT COUNT (*)
      INTO T_COUNT
      FROM MES4.R_HOLD_SETUP
     WHERE     CUST_KP_NO = T_STR_CUSTKP
           AND MFR_NO = (SELECT MFR_NO
                           FROM MES1.C_MFR_CONFIG
                          WHERE MFR_CODE = T_STR_MFRCODE)
           AND MFR_KP_NO = T_STR_MFRKP
           AND DATE_CODE = T_STR_DC
           AND LOT_CODE IS NULL
           AND WORK_FLAG = '0'
           AND END_TIME IS NULL;

    IF T_COUNT > 0
    THEN
        RETURN 'TRUE';
    END IF;

    -- CHECK DATE_CODE IN A RANGE
    FOR REC IN (SELECT DATE_CODE
                  FROM MES4.R_HOLD_SETUP
                 WHERE     CUST_KP_NO = T_STR_CUSTKP
                       AND MFR_NO = (SELECT MFR_NO
                                       FROM MES1.C_MFR_CONFIG
                                      WHERE MFR_CODE = T_STR_MFRCODE)
                       AND MFR_KP_NO = T_STR_MFRKP
                       AND DATE_CODE IS NOT NULL
                       AND WORK_FLAG = '0'
                       AND END_TIME IS NULL)
    LOOP
        T_DATE_CODE := REC.DATE_CODE;
        T_DC := TO_NUMBER (T_STR_DC);

        IF     T_DATE_CODE LIKE '|%'
           AND LENGTH (T_DATE_CODE) - 1 = LENGTH (T_STR_DC)
        THEN
            T_DC_CODE := TO_NUMBER (SUBSTR (T_DATE_CODE, 2));

            IF T_DC_CODE <> 0 AND T_DC_CODE >= T_DC
            THEN
                RETURN 'TRUE';
            END IF;
        ELSIF     T_DATE_CODE LIKE '%|'
              AND LENGTH (T_DATE_CODE) - 1 = LENGTH (T_STR_DC)
        THEN
            T_DC_CODE :=
                TO_NUMBER (SUBSTR (T_DATE_CODE, 1, LENGTH (T_DATE_CODE) - 1));

            IF T_DC_CODE <> 0 AND T_DC_CODE <= T_DC
            THEN
                RETURN 'TRUE';
            END IF;
        ELSIF     INSTR (T_DATE_CODE, '|') > 2
              AND INSTR (T_DATE_CODE, '|') < LENGTH (T_DATE_CODE) - 2
        THEN
            T_DC_CODE :=
                TO_NUMBER (
                    SUBSTR (T_DATE_CODE, 1, INSTR (T_DATE_CODE, '|') - 1));
            T_EDC_CODE :=
                TO_NUMBER (
                    SUBSTR (T_DATE_CODE, INSTR (T_DATE_CODE, '|') + 1));

            IF T_DC >= T_DC_CODE AND T_DC < T_EDC_CODE
            THEN
                RETURN 'TRUE';
            END IF;
        ELSIF T_DATE_CODE = T_STR_DC
        THEN
            RETURN 'TRUE';
        END IF;
    END LOOP;

    -- CHECK LOT_CODE
    SELECT COUNT (*)
      INTO T_COUNT
      FROM MES4.R_HOLD_SETUP
     WHERE     CUST_KP_NO = T_STR_CUSTKP
           AND MFR_NO = (SELECT MFR_NO
                           FROM MES1.C_MFR_CONFIG
                          WHERE MFR_CODE = T_STR_MFRCODE)
           AND MFR_KP_NO = T_STR_MFRKP
           AND LOT_CODE = T_STR_LC
           AND DATE_CODE IS NULL
           AND WORK_FLAG = '0'
           AND END_TIME IS NULL;

    IF T_COUNT > 0
    THEN
        RETURN 'TRUE';
    END IF;

    -- CHECK LOT_CODE AND DATE_CODE
    SELECT COUNT (*)
      INTO T_COUNT
      FROM MES4.R_HOLD_SETUP
     WHERE     CUST_KP_NO = T_STR_CUSTKP
           AND MFR_NO = (SELECT MFR_NO
                           FROM MES1.C_MFR_CONFIG
                          WHERE MFR_CODE = T_STR_MFRCODE)
           AND MFR_KP_NO = T_STR_MFRKP
           AND LOT_CODE = T_STR_LC
           AND DATE_CODE = T_STR_DC
           AND WORK_FLAG = '0'
           AND END_TIME IS NULL;

    IF T_COUNT > 0
    THEN
        RETURN 'TRUE';
    END IF;

    RETURN 'FALSE';
END;
/
