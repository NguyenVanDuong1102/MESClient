CREATE OR REPLACE FUNCTION MES1.CHECK_KP_QTY (T_WO        IN VARCHAR2,
                                              T_STATION   IN VARCHAR2,
                                              T_EMP_NO    IN VARCHAR2)
    RETURN VARCHAR2
IS
    T_EXT_QTY      NUMBER;
    T_SECOND_QTY   NUMBER;
    SQTY           NUMBER;
    EQTY           NUMBER;
    T_COUNT        NUMBER;
    KP_NO          VARCHAR2 (50);
    T_TR_SN        VARCHAR2 (50);
    T_EXT_QTY2     NUMBER;
    RESULT         VARCHAR2 (50);

    CURSOR C1 IS
        SELECT A.TR_SN,
               A.WO,
               A.KP_NO,
               A.QTY,
               B.STANDARD_QTY     SQTY,
               A.EXT_QTY          EQTY,
               A.STATION
          FROM MES4.R_TR_SN_WIP A, MES4.R_STATION_WIP B
         WHERE     A.STATION = T_STATION
               AND A.WO = T_WO
               AND A.TR_SN = B.TR_SN
               AND A.EXT_QTY < B.STANDARD_QTY;
BEGIN
    SELECT COUNT (*)
      INTO T_COUNT
      FROM MES4.R_TR_SN_WIP A, MES4.R_STATION_WIP B
     WHERE     A.STATION = T_STATION
           AND A.WO = T_WO
           AND A.TR_SN = B.TR_SN
           AND A.EXT_QTY < B.STANDARD_QTY;

    IF T_COUNT = 0
    THEN
        RETURN 'TRUE';
    ELSE
        FOR REC1 IN C1
        LOOP
            IF REC1.EQTY = 0
            THEN
                RETURN 'FALSE';
            END IF;

            T_SECOND_QTY := REC1.SQTY - REC1.EQTY;

            SELECT COUNT (*)
              INTO T_COUNT
              FROM MES4.R_PTH_QTY_TEMP
             WHERE     STATION_NAME = T_STATION
                   AND WO = T_WO
                   AND KP_NO = REC1.KP_NO;

            IF T_COUNT = 0
            THEN
                INSERT INTO MES4.R_PTH_QTY_TEMP (TR_SN,
                                                 WO,
                                                 KP_NO,
                                                 STATION_NAME,
                                                 EXT_QTY,
                                                 DATA1,
                                                 DATA2,
                                                 EDIT_EMP,
                                                 EDIT_TIME)
                     VALUES (REC1.TR_SN,
                             REC1.WO,
                             REC1.KP_NO,
                             REC1.STATION,
                             T_SECOND_QTY,
                             '',
                             '',
                             T_EMP_NO,
                             SYSDATE);

                COMMIT;

                RETURN 'TRUE';
            ELSE
                SELECT TR_SN, EXT_QTY
                  INTO T_TR_SN, T_EXT_QTY2
                  FROM MES4.R_PTH_QTY_TEMP
                 WHERE     STATION_NAME = T_STATION
                       AND WO = T_WO
                       AND KP_NO = REC1.KP_NO
                       AND ROWNUM = 1;

                IF REC1.TR_SN = T_TR_SN
                THEN
                    T_EXT_QTY := 0;
                ELSE
                    T_EXT_QTY := REC1.EQTY;
                END IF;

                IF REC1.SQTY <= T_EXT_QTY2 + T_EXT_QTY
                THEN
                    RESULT := 'TRUE';
                ELSE
                    RETURN 'TRUE';
                END IF;
            END IF;
        END LOOP;
    END IF;

    RETURN RESULT;
EXCEPTION
    WHEN OTHERS
    THEN
        ROLLBACK;
END;
/
