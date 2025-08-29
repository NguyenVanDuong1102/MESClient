CREATE OR REPLACE PROCEDURE MES1.CUT_KP_QTY (T_WO        IN     VARCHAR2,
                                             T_STATION   IN     VARCHAR2,
                                             T_EMP_NO    IN     VARCHAR2,
                                             RES            OUT VARCHAR2)
IS
    T_CUT_QTY            NUMBER;
    T_EXT_QTY            NUMBER;
    T_TRSN_WIP_EXT_QTY   NUMBER;
    T_SECOND_QTY         NUMBER;
    T_COUNT_TEMP         NUMBER;
    T_COUNT_TRSN_WIP     NUMBER;
    T_COUNT_1            NUMBER;
    T_COUNT_2            NUMBER;

    CURSOR T_CUR_WIP IS
        SELECT STANDARD_QTY, TR_SN, KP_NO
          FROM MES4.R_STATION_WIP
         WHERE STATION = T_STATION AND WO = T_WO;
BEGIN
    RES := 'OK';

    FOR T_RECORD IN T_CUR_WIP
    LOOP
        SELECT COUNT (*)
          INTO T_COUNT_TEMP
          FROM MES4.R_PTH_QTY_TEMP
         WHERE     STATION_NAME = T_STATION
               AND WO = T_WO
               AND KP_NO = T_RECORD.KP_NO
               AND EXT_QTY > 0;

        IF T_COUNT_TEMP = 0
        THEN
            T_CUT_QTY := T_RECORD.STANDARD_QTY;
        ELSE
            SELECT EXT_QTY
              INTO T_EXT_QTY
              FROM MES4.R_PTH_QTY_TEMP
             WHERE     STATION_NAME = T_STATION
                   AND WO = T_WO
                   AND KP_NO = T_RECORD.KP_NO
                   AND EXT_QTY > 0
                   AND ROWNUM = 1;

            T_CUT_QTY := T_RECORD.STANDARD_QTY - T_EXT_QTY;
            T_SECOND_QTY := T_RECORD.STANDARD_QTY + T_EXT_QTY;
        END IF;

        SELECT COUNT (*)
          INTO T_COUNT_TRSN_WIP
          FROM MES4.R_TR_SN_WIP
         WHERE     STATION = T_STATION
               AND WO = T_WO
               AND KP_NO = T_RECORD.KP_NO
               AND WORK_FLAG = '1';

        IF T_COUNT_TRSN_WIP > 0
        THEN
            SELECT EXT_QTY
              INTO T_TRSN_WIP_EXT_QTY
              FROM MES4.R_TR_SN_WIP
             WHERE     STATION = T_STATION
                   AND WO = T_WO
                   AND KP_NO = T_RECORD.KP_NO
                   AND WORK_FLAG = '1'
                   AND ROWNUM = 1;

            SELECT COUNT (*)
              INTO T_COUNT_1
              FROM MES4.R_TR_SN_WIP A, MES4.R_PTH_QTY_TEMP B
             WHERE     A.KP_NO = B.KP_NO
                   AND A.WO = B.WO
                   AND A.STATION = B.STATION_NAME
                   AND A.KP_NO = T_RECORD.KP_NO
                   AND A.STATION = T_STATION
                   AND A.WO = T_WO;

            IF T_COUNT_1 > 0
            THEN
                SELECT COUNT (*)
                  INTO T_COUNT_2
                  FROM MES4.R_TR_SN_WIP A, MES4.R_PTH_QTY_TEMP B
                 WHERE     A.TR_SN = B.TR_SN
                       AND A.WO = B.WO
                       AND A.STATION = B.STATION_NAME
                       AND A.TR_SN = T_RECORD.TR_SN
                       AND A.STATION = T_STATION
                       AND A.WO = T_WO;

                IF T_COUNT_2 > 0
                THEN
                    UPDATE MES4.R_TR_SN_WIP
                       SET EXT_QTY = EXT_QTY - T_CUT_QTY
                     WHERE     TR_SN = T_RECORD.TR_SN
                           AND STATION = T_STATION
                           AND WO = T_WO;
                ELSE
                    UPDATE MES4.R_TR_SN_WIP
                       SET EXT_QTY = EXT_QTY - T_SECOND_QTY
                     WHERE     TR_SN = T_RECORD.TR_SN
                           AND STATION = T_STATION
                           AND WO = T_WO;

                    DELETE FROM
                        MES4.R_PTH_QTY_TEMP
                          WHERE     KP_NO = T_RECORD.KP_NO
                                AND STATION_NAME = T_STATION
                                AND WO = T_WO;
                END IF;
            ELSE
                IF T_TRSN_WIP_EXT_QTY >= T_CUT_QTY
                THEN
                    UPDATE MES4.R_TR_SN_WIP
                       SET EXT_QTY = EXT_QTY - T_CUT_QTY
                     WHERE     TR_SN = T_RECORD.TR_SN
                           AND STATION = T_STATION
                           AND WO = T_WO
                           AND WORK_FLAG = '1';

                    DELETE FROM
                        MES4.R_PTH_QTY_TEMP
                          WHERE     STATION_NAME = T_STATION
                                AND WO = T_WO
                                AND KP_NO = T_RECORD.KP_NO;
                ELSE
                    UPDATE MES4.R_TR_SN_WIP
                       SET EXT_QTY = 0
                     WHERE     TR_SN = T_RECORD.TR_SN
                           AND STATION = T_STATION
                           AND WO = T_WO
                           AND WORK_FLAG = '1';

                    IF T_TRSN_WIP_EXT_QTY > 0
                    THEN
                        INSERT INTO MES4.R_PTH_QTY_TEMP (STATION_NAME,
                                                         WO,
                                                         KP_NO,
                                                         TR_SN,
                                                         EXT_QTY,
                                                         EDIT_EMP,
                                                         EDIT_TIME)
                             VALUES (T_STATION,
                                     T_WO,
                                     T_RECORD.KP_NO,
                                     T_RECORD.TR_SN,
                                     T_TRSN_WIP_EXT_QTY,
                                     T_EMP_NO,
                                     SYSDATE);
                    END IF;
                END IF;
            END IF;
        ELSE
            RES :=
                   'TR_SN_WIP NOT FIND SERIAL_NUMBER '
                || T_RECORD.KP_NO
                || ' DATE, PLEASE GO TO WHS SWEEP OUT.';
        END IF;

        COMMIT;
    END LOOP;

    RES := 'OK';

    COMMIT;
EXCEPTION
    WHEN OTHERS
    THEN
        RES :=
               'EXCEPTION MES1.CUT_KP_QTY: '
            || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
        ROLLBACK;
END;
/
