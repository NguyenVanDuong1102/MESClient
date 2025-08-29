/* Formatted on 3/2/2024 3:40:38 PM (QP5 v5.391) */
CREATE OR REPLACE PROCEDURE AP.REPLACE_SN (IN_EVENT    IN     VARCHAR2,
                                           IN_DATA     IN     CLOB,
                                           RES            OUT VARCHAR2,
                                           RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Create by Bui Xuan Hieu 2023/11/07--------------------------
    Q_IN_DATA       JSON;

    Q_SERIALNO      SFCRUNTIME.MFPRINTRECORD.SERIALNO%TYPE;
    Q_WORKORDERNO   SFCRUNTIME.MFWORKSTATUS.WORKORDERNO%TYPE;
    Q_OLD_SN        SFCRUNTIME.MFPRINTRECORD.SERIALNO%TYPE;
    Q_NEW_SN        SFCRUNTIME.MFPRINTRECORD.SERIALNO%TYPE;
    Q_ACTION_DESC   SFISM4.R_MES_LOG.ACTION_DESC%TYPE;
    Q_ACTION_TYPE   SFISM4.R_MES_LOG.ACTION_TYPE%TYPE;
    Q_IP_CLIENT     SFISM4.R_MES_LOG.IP_CLIENT%TYPE;
    Q_EMP_NO        VARCHAR2 (20);
    Q_COUNT         NUMBER;
    Q_EXIT          EXCEPTION;
BEGIN
    RES := 'NG';
    Q_IN_DATA := JSON (IN_DATA);

    OPEN RES_TABLE FOR SELECT 'NO DATA RETURN' MESSAGE FROM DUAL;

    IF IN_EVENT = 'CHECK_OLD_SN'
    THEN
        Q_SERIALNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SERIALNO');

        IF Q_SERIALNO IS NULL
        THEN
            RES :=
                'IN_EVENT = CHECK_OLD_SN => IN_DATA do not have Q_SERIALNO. Please call IT check!';
            RAISE Q_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM MFPRINTRECORD
         WHERE SERIALNO = Q_SERIALNO;

        IF Q_COUNT > 0
        THEN
            SELECT COUNT (*)
              INTO Q_COUNT
              FROM MFWORKSTATUS
             WHERE SYSSERIALNO = Q_SERIALNO;

            IF Q_COUNT > 0
            THEN
                SELECT COUNT (*)
                  INTO Q_COUNT
                  FROM MFWORKSTATUS
                 WHERE     SYSSERIALNO = Q_SERIALNO
                       AND (   CURRENTEVENT IN ('DEPANEL', 'AOI2')
                            OR NEXTEVENT IN ('AOI2',
                                             'AOI4',
                                             'ICT',
                                             'DEPANEL'));

                IF Q_COUNT > 0
                THEN
                    OPEN RES_TABLE FOR SELECT *
                                         FROM MFWORKSTATUS
                                        WHERE SYSSERIALNO = Q_SERIALNO;

                    RES := 'OK! OLD SN CAN BE REPLACED!';
                ELSE
                    RES := 'REPLACEMENT IN THIS STATION IS NOT ALLOWED!!';
                END IF;
            ELSE
                RES := 'OLD SN IS NOT EXISTED  IN MFWORKSTATUS(R107)';
            END IF;
        ELSE
            RES := 'OLD SN ERROR!!';
        END IF;
    ELSIF IN_EVENT = 'CHECK_NEW_SN'
    THEN
        Q_SERIALNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SERIALNO');
        Q_WORKORDERNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'WORKORDERNO'); --workorder of old SN

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM MFPRINTRECORD
         WHERE SERIALNO = Q_SERIALNO;

        IF Q_COUNT > 0
        THEN
            SELECT COUNT (*)
              INTO Q_COUNT
              FROM MFPRINTRECORD
             WHERE     SERIALNO = Q_SERIALNO
                   AND SKUNO IN (SELECT SKUNO
                                   FROM MFWORKORDER
                                  WHERE WORKORDERNO = Q_WORKORDERNO);

            IF Q_COUNT = 1
            THEN
                
                SELECT COUNT (*)
              INTO Q_COUNT
              FROM MFWORKSTATUS
             WHERE     SYSSERIALNO = Q_SERIALNO;
                IF Q_COUNT > 0 THEN
                   RES := 'NEW SN HAS EXISTED IN SYSTEM (R107)!';
                ELSE
                   RES := 'OK! CAN START REPLACE!';
                END IF;   
            ELSE
                RES := 'OLD_SN AND NEW_SN ARE DIFFERENT SKUNO!!';
            END IF;
        ELSE
            RES := 'NEW SN ERROR!!';
        END IF;
    ELSIF IN_EVENT = 'REPLACE_SN'
    THEN
        Q_OLD_SN := JSON_EXT.GET_STRING (Q_IN_DATA, 'OLD_SN');
        Q_NEW_SN := JSON_EXT.GET_STRING (Q_IN_DATA, 'NEW_SN');
        Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');

        IF Q_OLD_SN IS NULL
        THEN
            RES :=
                'IN_EVENT = REPLACE_SN => IN_DATA do not have Q_OLD_SN. Please call IT check!';
            RAISE Q_EXIT;
        END IF;

        IF Q_NEW_SN IS NULL
        THEN
            RES :=
                'IN_EVENT = REPLACE_SN => IN_DATA do not have Q_NEW_SN. Please call IT check!';
            RAISE Q_EXIT;
        END IF;

        --update r107
        UPDATE MFWORKSTATUS
           SET SYSSERIALNO = Q_NEW_SN
         WHERE SYSSERIALNO = Q_OLD_SN;

        --update r117
        UPDATE MFSYSEVENT
           SET SYSSERIALNO = Q_NEW_SN
         WHERE SYSSERIALNO = Q_OLD_SN;

        --update data link
--        UPDATE MES4.R_SN_LINK@BTSAPS
--           SET P_SN = Q_NEW_SN
--         WHERE P_SN = Q_OLD_SN;

        --update data autoscan
--        UPDATE MES4.R_TR_PRODUCT_DETAIL@BTSAPS
--           SET P_SN = Q_NEW_SN
--         WHERE P_SN = Q_OLD_SN;

        OPEN RES_TABLE FOR SELECT *
                             FROM MFWORKSTATUS
                            WHERE SYSSERIALNO = Q_NEW_SN;

        RES := 'OK! REPLACE SUCCESSFUL!!';
    ELSIF IN_EVENT = 'SAVE_LOG'
    THEN
        Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
        Q_ACTION_TYPE := JSON_EXT.GET_STRING (Q_IN_DATA, 'ACTION_TYPE');
        Q_ACTION_DESC := JSON_EXT.GET_STRING (Q_IN_DATA, 'ACTION_DESC');
        Q_IP_CLIENT := JSON_EXT.GET_STRING (Q_IN_DATA, 'IP_CLIENT');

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

        RES := 'OK! SAVE LOG REWORK SUCCESSFUL!';
    END IF;


    COMMIT;
EXCEPTION
    WHEN Q_EXIT
    THEN
        ROLLBACK;
    WHEN OTHERS
    THEN
        RES :=
            'EXCEPTION AP.REPLACE_SN:' || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
        ROLLBACK;
END;
/
