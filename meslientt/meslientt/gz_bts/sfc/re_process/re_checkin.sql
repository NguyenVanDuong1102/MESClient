CREATE OR REPLACE PROCEDURE AP.RE_CHECKIN (
    IN_EVENT    IN     VARCHAR2,
    IN_DATA     IN     VARCHAR2,
    RES            OUT VARCHAR2,
    RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Create by Simba 2024/04/19--------------------------
    Q_IN_DATA       JSON;
    Q_SYSSERIALNO   VARCHAR2 (20);
    Q_EMP_NO        VARCHAR2 (20);
    Q_LANGUAGE      VARCHAR2 (20);
    Q_EXIT          EXCEPTION;
BEGIN
    RES := 'NG';

    OPEN RES_TABLE FOR SELECT 'RE_CHECKIN NO TABLE RETURN' MESSAGE FROM DUAL;

    IF IN_EVENT = 'CHECK_SN'
    THEN     
        Q_IN_DATA := JSON (IN_DATA);
        Q_SYSSERIALNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SYSSERIALNO');
        Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
        Q_LANGUAGE := JSON_EXT.GET_STRING (Q_IN_DATA, 'LANGUAGE');

        AP.CMC_CHECKIN_SP (RES,
                           'SNSCAN',
                           Q_SYSSERIALNO,
                           Q_EMP_NO,
                           'CHECKIN',
                           'F02',
                           Q_LANGUAGE);
                           
    ELSE
        RES := 'NO EVENT, PLEASE CALL IT CHECK!';
        RAISE Q_EXIT;
    END IF;

    COMMIT;
EXCEPTION
    WHEN Q_EXIT
    THEN
        ROLLBACK;
    WHEN OTHERS
    THEN
        RES :=
               'EXCEPTION AP.RE_CHECKIN:'
            || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
        ROLLBACK;
END;
/

