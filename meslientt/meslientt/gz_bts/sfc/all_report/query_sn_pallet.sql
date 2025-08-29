CREATE OR REPLACE PROCEDURE AP.QUERY_SN_PALT (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     CLOB,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Create by Bui Xuan Hieu 2023/11/07--------------------------
    Q_IN_DATA      JSON;
    Q_INPUT_DATA   VARCHAR2 (20 BYTE);
    Q_COUNT        NUMBER;
    Q_EXIT         EXCEPTION;
BEGIN
    RES := 'NG';
    Q_IN_DATA := JSON (IN_DATA);

    OPEN RES_TABLE FOR SELECT 'NO DATA RETURN' MESSAGE FROM DUAL;

    IF IN_EVENT = 'SN'
    THEN
        Q_INPUT_DATA := JSON_EXT.GET_STRING (Q_IN_DATA, 'INPUT_DATA');

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM MFWORKSTATUS
         WHERE SYSSERIALNO = Q_INPUT_DATA;

        IF Q_COUNT > 0
        THEN
            OPEN RES_TABLE FOR SELECT *
                                 FROM MFWORKSTATUS
                                WHERE SYSSERIALNO = Q_INPUT_DATA;
        END IF;

        RES := 'OK! SEARCH BY SN';
    ELSIF IN_EVENT = 'PALLET_NO'
    THEN
        Q_INPUT_DATA := JSON_EXT.GET_STRING (Q_IN_DATA, 'INPUT_DATA');

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM MFWORKSTATUS
         WHERE LOCATION = Q_INPUT_DATA;

        IF Q_COUNT > 0
        THEN
            OPEN RES_TABLE FOR SELECT *
                                 FROM MFWORKSTATUS
                                WHERE LOCATION = Q_INPUT_DATA;
        END IF;

        RES := 'OK! SEARCH BY SN';
    ELSIF IN_EVENT = 'DN_NO'
    THEN
        Q_INPUT_DATA := JSON_EXT.GET_STRING (Q_IN_DATA, 'INPUT_DATA');

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM R_SHIPPING_DETAIL
         WHERE PALLET_NO = Q_INPUT_DATA OR DN_NO = Q_INPUT_DATA;

        IF Q_COUNT > 0
        THEN
            OPEN RES_TABLE FOR
                SELECT *
                  FROM R_SHIPPING_DETAIL
                 WHERE PALLET_NO = Q_INPUT_DATA OR DN_NO = Q_INPUT_DATA;
        END IF;

        RES := 'OK PD_MODIFY_WEIGHT';
    END IF;


    COMMIT;
EXCEPTION
    WHEN Q_EXIT
    THEN
        ROLLBACK;
    WHEN OTHERS
    THEN
        RES :=
               'EXCEPTION AP.PALT_WEIGHT:'
            || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
        ROLLBACK;
END;
/

