CREATE OR REPLACE PROCEDURE AP.PALT_WEIGHT (IN_EVENT    IN     VARCHAR2,
                                            IN_DATA     IN     CLOB,
                                            RES            OUT VARCHAR2,
                                            RES_TABLE      OUT SYS_REFCURSOR)
IS
    ------------------Create by Bui Xuan Hieu 2023/11/07--------------------------
    Q_IN_DATA        JSON;
    Q_COUNT          NUMBER;
    Q_PALLETID       SFCRUNTIME.R_PALLET_WEIGHT_T.PALLET_NO%TYPE;
    Q_GROSS_WEIGHT   SFCRUNTIME.R_PALLET_WEIGHT_T.GROSS_WEIGHT%TYPE;
    Q_SHIPPED        SFCRUNTIME.MFWORKSTATUS.SHIPPED%TYPE;
    Q_SKUNO          SFCRUNTIME.MFWORKORDER.SKUNO%TYPE;
    Q_DIMENSION      SFCRUNTIME.R_PALLET_WEIGHT_T.DIMENSION%TYPE;
    Q_EMP_NO         VARCHAR2 (20 BYTE);
    Q_LANGUAGE       VARCHAR2 (20 BYTE);
    Q_IP_CLIENT      SFISM4.R_MES_LOG.IP_CLIENT%TYPE;
    Q_ACTION_DESC    SFCRUNTIME.R_SYSTEM_LOG_T.ACTION_DESC%TYPE;
    Q_ACTION_TYPE    SFCRUNTIME.R_SYSTEM_LOG_T.ACTION_TYPE%TYPE;
    Q_EDIT_TIME      VARCHAR2 (20 BYTE);
    Q_MAIL_ID        VARCHAR2 (20 BYTE);
    Q_MAIL_SUBJECT   VARCHAR2 (200 BYTE);
    Q_MAIL_PROGRAM   VARCHAR2 (100 BYTE);
    Q_MAIL_TO        VARCHAR2 (500 BYTE);
    Q_MAIL_CC        VARCHAR2 (100 BYTE);
    Q_MAIL_DES       VARCHAR2 (100 BYTE);
    Q_MAIL_CONTENT   CLOB;
    Q_EXIT           EXCEPTION;
BEGIN
    RES := 'NG';
    Q_IN_DATA := JSON (IN_DATA);

    OPEN RES_TABLE FOR SELECT 'PALT_WEIGHT NO TABLE RETURN' MESSAGE FROM DUAL;

    IF IN_EVENT = 'CHECK_DEPARTMENT'
    THEN
        Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');

        OPEN RES_TABLE FOR
            SELECT SUBSTR (MENU_CODE, 0, INSTR (MENU_CODE, '-') - 1)    FUNCTIONNAME
              FROM SFIS1.C_MES_PRIVILEGE
             WHERE     MENU_CODE IN
                           ('PDMAINTAIN-PALT_WEIGHT', 'QA-PALT_WEIGHT')
                   AND EMP_NO = Q_EMP_NO;

        RES := 'OK! CHECK_DEPARTMENT';
    ELSIF IN_EVENT = 'CHECK_PALLET'
    THEN
        Q_PALLETID := JSON_EXT.GET_STRING (Q_IN_DATA, 'PALLETID');
        Q_LANGUAGE := JSON_EXT.GET_STRING (Q_IN_DATA, 'LANGUAGE');

        ------------Simba add 2024/12/02-------------------------------
        SELECT COUNT (*)
          INTO Q_COUNT
          FROM SFCSHIPPACK
         WHERE PACKNO = Q_PALLETID;

        IF Q_COUNT = 0
        THEN
            RES := AP.FNC_GET_MESSAGE_BY_EC (Q_LANGUAGE, 'BTSSFC00025');
            RAISE Q_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM SFCSHIPPACK
         WHERE PACKNO = Q_PALLETID AND STUFFINGINFULL = 0;

        IF Q_COUNT > 0
        THEN
            RES := AP.FNC_GET_MESSAGE_BY_EC (Q_LANGUAGE, 'BTSSFC00037');
            RAISE Q_EXIT;
        END IF;

        SELECT COUNT (*)
          INTO Q_COUNT
          FROM SFCSHIPPACK
         WHERE PACKNO = Q_PALLETID AND DEFAULTUOMQTY = STUFFINGQTY; -- neu la pallet chan

        IF Q_COUNT > 0
        THEN
            SELECT SKUNO
              INTO Q_SKUNO
              FROM SFCSHIPPACK
             WHERE PACKNO = Q_PALLETID;


            /*SELECT COUNT (*)
              INTO Q_COUNT
              FROM SFIS1.C_MES_CONFIG -- kiểm tra nếu pe chưa config gross weight thì có thể đóng pallet chẵn bằng phương pháp đóng lẻ
             WHERE     MES_TYPE = 'GROSS_WEIGHT'
                   AND MENU_CODE = 'CARTON'
                   AND FLAG = 'Y'
                   AND FUNCTION_NAME = Q_SKUNO;*/

            SELECT COUNT (*)
              INTO Q_COUNT
              FROM SFCCONFIG.C_WEIGHT_DIMENSION -- kiểm tra nếu pe chưa config gross weight thì có thể đóng pallet chẵn bằng phương pháp đóng lẻ
             WHERE SKUNO = Q_SKUNO AND EXPIRED_TIME > SYSDATE;


            IF Q_COUNT > 0
            THEN
                RES := AP.FNC_GET_MESSAGE_BY_EC (Q_LANGUAGE, 'BTSSFC00148'); -- ko phai pallet le
                RAISE Q_EXIT;
            END IF;
        END IF;

        ------------Close Simba add 2024/12/02-------------------------------
        SELECT COUNT (*)
          INTO Q_COUNT
          FROM MFWORKSTATUS
         WHERE LOCATION = Q_PALLETID;

        IF Q_COUNT > 0
        THEN
            SELECT DISTINCT SHIPPED
              INTO Q_SHIPPED
              FROM MFWORKSTATUS
             WHERE LOCATION = Q_PALLETID;

            IF Q_SHIPPED = 1
            THEN
                RES := AP.FNC_GET_MESSAGE_BY_EC (Q_LANGUAGE, 'BTSSFC00004');
            ELSE
                SELECT COUNT (*)
                  INTO Q_COUNT
                  FROM R_PALLET_WEIGHT_T
                 WHERE PALLET_NO = Q_PALLETID;

                IF Q_COUNT > 0
                THEN
                    OPEN RES_TABLE FOR SELECT *
                                         FROM R_PALLET_WEIGHT_T
                                        WHERE PALLET_NO = Q_PALLETID;

                    RES := 'OK! READY FOR QA_CONFIRM OR PD_MODIFY';
                ELSE
                    SELECT SKUNO
                      INTO Q_SKUNO
                      FROM MFWORKORDER
                     WHERE WORKORDERNO IN
                               (SELECT DISTINCT WORKORDERNO
                                  FROM MFWORKSTATUS
                                 WHERE LOCATION = Q_PALLETID AND ROWNUM = 1);

                    OPEN RES_TABLE FOR SELECT *
                                         FROM MFWORKSTATUS
                                        WHERE LOCATION = Q_PALLETID;

                    RES := 'OK! READY FOR PD_MAINTAIN (' || Q_SKUNO || ')';
                END IF;
            END IF;
        ELSE
            RES :=
                   'PLEASE CONFIRM THIS PALLETID ('
                || Q_PALLETID
                || ') EXISTS OR NOT!!!';
        END IF;
    ELSIF IN_EVENT = 'PD_MODIFY_WEIGHT'
    THEN
        Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
        Q_PALLETID := JSON_EXT.GET_STRING (Q_IN_DATA, 'PALLETID');
        Q_GROSS_WEIGHT := JSON_EXT.GET_STRING (Q_IN_DATA, 'GROSS_WEIGHT');
        Q_DIMENSION := JSON_EXT.GET_STRING (Q_IN_DATA, 'DIMENSION');

        UPDATE R_PALLET_WEIGHT_T
           SET GROSS_WEIGHT = Q_GROSS_WEIGHT,
               DIMENSION = Q_DIMENSION,
               LASTEDITBY = Q_EMP_NO,
               CONFIRM_EMPNO = '',
               CONFIRM_DATE = '',
               CONFIRM_FLAG = 'N',
               LASTEDITDT = SYSDATE
         WHERE PALLET_NO = Q_PALLETID;


        Q_ACTION_TYPE := 'PALT_WEIGHT_PD_MODIFY';
        Q_ACTION_DESC :=
               'Modify pallet:'
            || Q_PALLETID
            || ' weight:'
            || Q_GROSS_WEIGHT
            || ' dimension:'
            || Q_DIMENSION;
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

        OPEN RES_TABLE FOR SELECT *
                             FROM R_PALLET_WEIGHT_T
                            WHERE PALLET_NO = Q_PALLETID;

        RES := 'OK PD_MODIFY_WEIGHT';
    ELSIF IN_EVENT = 'QA_CONFIRM'
    THEN
        Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
        Q_PALLETID := JSON_EXT.GET_STRING (Q_IN_DATA, 'PALLETID');

        UPDATE R_PALLET_WEIGHT_T
           SET CONFIRM_FLAG = 'Y',
               CONFIRM_DATE = SYSDATE,
               CONFIRM_EMPNO = Q_EMP_NO
         WHERE PALLET_NO = Q_PALLETID;

        ------------Simba add 2024/12/02-------------------------------
        SELECT COUNT (*)
          INTO Q_COUNT
          FROM SFCSHIPPACK
         WHERE PACKNO = Q_PALLETID AND DEFAULTUOMQTY = STUFFINGQTY; --Nếu đóng sử dụng phương pháp đóng lẻ cho những pallet chẵn chưa được config gross weight thì gửi mail cho PE

        IF Q_COUNT > 0
        THEN
            SELECT SKUNO
              INTO Q_SKUNO
              FROM SFCSHIPPACK
             WHERE PACKNO = Q_PALLETID;

            /*SELECT COUNT (*)
              INTO Q_COUNT
              FROM SFIS1.C_MES_CONFIG
             WHERE     MES_TYPE = 'GROSS_WEIGHT'
                   AND MENU_CODE = 'CARTON'
                   AND FLAG = 'Y'
                   AND FUNCTION_NAME = Q_SKUNO;*/

            SELECT COUNT (*)
              INTO Q_COUNT
              FROM SFCCONFIG.C_WEIGHT_DIMENSION
             WHERE SKUNO = Q_SKUNO;


            IF Q_COUNT = 0
            THEN
                SELECT GROSS_WEIGHT,
                       DIMENSION,
                       TO_CHAR (LASTEDITDT, 'YYYY/MM/DD HH24:MI:SS')
                  INTO Q_GROSS_WEIGHT, Q_DIMENSION, Q_EDIT_TIME
                  FROM R_PALLET_WEIGHT_T
                  WHERE PALLET_NO = Q_PALLETID;

                SELECT TO_CHAR (SYSDATE, 'YYYYMMDDHH24MISS')
                  INTO Q_MAIL_ID
                  FROM DUAL;

                Q_MAIL_ID := 'PE_' || Q_MAIL_ID;
                Q_MAIL_SUBJECT :=
                       '[Alarm] Cảnh báo pallet '
                    || Q_PALLETID
                    || 'được đóng bằng phương pháp đóng lẻ, vui lòng kiểm tra!';

                Q_MAIL_PROGRAM := 'AUTO_SEND_MAIL_GROSS_WEIGHT';
                Q_MAIL_TO :=
                    'mason.gh.yang@mail.foxconn.com, cris.ww.zhu@mail.foxconn.com,callie.ws.wu@mail.foxconn.com,ekko.z.gao@mail.foxconn.com, xiang.ss.ruan@mail.foxconn.com';
                --Q_MAIL_TO := 'simba.dr.huang@mail.foxconn.com';
                Q_MAIL_CC := 'simba.dr.huang@mail.foxconn.com';
                Q_MAIL_CONTENT :=
                       '<html>
                        <body>
                        <p>Dear All,<br /><br />
                        Cảnh báo pallet '
                    || Q_PALLETID
                    || ' được đóng bằng phương pháp đóng lẻ, vui lòng kiểm tra!<br />
                        Please check pallet:<br />
                        </p>
                        <table bgColor=white style =''border-collapse: collapse; text-align: center;''>
                        <thead>
                        <tr style = ''font: 15px arial; color: white; background-color: #0e8190;''>
                        <th style = ''border-bottom: none; padding: 6px;border: 1px solid black; text-align: center;''><b>SKUNO</b></th>
                        <th style = ''border-bottom: none; padding: 6px;border: 1px solid black; text-align: center;''><b>PALLETNO</b></th>
                        <th style = ''border-bottom: none; padding: 6px;border: 1px solid black; text-align: center;''><b>GROSS_WEIGHT</b></th>
                        <th style = ''border-bottom: none; padding: 6px;border: 1px solid black; text-align: center;''><b>LASTEDITDT</b></th>
                        <th style = ''border-bottom: none; padding: 6px;border: 1px solid black; text-align: center;''><b>DESCRIPTION</b></th>
                        </tr> </thead>
                        <tbody>';

                Q_MAIL_DES :=
                    'Pallet SN is packed using the single packing method';
                Q_MAIL_CONTENT :=
                       Q_MAIL_CONTENT
                    || '<tr style=''font: 14px arial;''  ><td style = ''padding: 6px;border: 1px solid black; text-align: center;''>'
                    || Q_SKUNO
                    || '</td><td style = ''padding: 6px;border: 1px solid black; text-align: center;''>'
                    || Q_PALLETID
                    || '</td><td style = ''padding: 6px;border: 1px solid black; text-align: center;''>'
                    || Q_GROSS_WEIGHT
                    || '</td><td style = ''padding: 6px;border: 1px solid black; text-align: center;''>'
                    || Q_EDIT_TIME
                    || '</td><td style = ''padding: 6px;border: 1px solid black; text-align: center;''>'
                    || Q_MAIL_DES
                    || '</td></tr> ';

                Q_MAIL_CONTENT :=
                    Q_MAIL_CONTENT || '</tbody> </table></body></hmtl>';

                INSERT INTO SFISM4.R_MAIL_AUTO (MAIL_ID,
                                                MAIL_TYPE,
                                                MAIL_TO,
                                                MAIL_CC,
                                                MAIL_SUBJECT,
                                                MAIL_CONTENT_TEXT,
                                                MAIL_CONTENT_HTML,
                                                MAIL_ATTACH_NAME,
                                                MAIL_FLAG,
                                                MAIL_DATE,
                                                MAIL_PROGRAM)
                     VALUES (Q_MAIL_ID,
                             'HTML',
                             Q_MAIL_TO,
                             Q_MAIL_CC,
                             Q_MAIL_SUBJECT,
                             '',
                             Q_MAIL_CONTENT,
                             'PE_',
                             '0',
                             SYSDATE,
                             Q_MAIL_PROGRAM);
            END IF;
        END IF;

        Q_ACTION_TYPE := 'PALT_WEIGHT_QA';
        Q_ACTION_DESC :=
               'Confirm pallet:'
            || Q_PALLETID
            || ' weight:'
            || Q_GROSS_WEIGHT
            || ' dimension:'
            || Q_DIMENSION;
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

        OPEN RES_TABLE FOR SELECT *
                             FROM R_PALLET_WEIGHT_T
                            WHERE PALLET_NO = Q_PALLETID;

        RES := 'OK QA_CONFIRM';
    ELSIF IN_EVENT = 'PD_CONFIRM_MAINTAIN'
    THEN
        Q_EMP_NO := JSON_EXT.GET_STRING (Q_IN_DATA, 'EMP_NO');
        Q_PALLETID := JSON_EXT.GET_STRING (Q_IN_DATA, 'PALLETID');
        Q_GROSS_WEIGHT := JSON_EXT.GET_STRING (Q_IN_DATA, 'GROSS_WEIGHT');
        Q_DIMENSION := JSON_EXT.GET_STRING (Q_IN_DATA, 'DIMENSION');
        Q_SKUNO := JSON_EXT.GET_STRING (Q_IN_DATA, 'SKUNO');

        INSERT INTO R_PALLET_WEIGHT_T (SKUNO,
                                       PALLET_NO,
                                       GROSS_WEIGHT,
                                       DIMENSION,
                                       LASTEDITBY,
                                       LASTEDITDT,
                                       CONFIRM_FLAG)
             VALUES (Q_SKUNO,
                     Q_PALLETID,
                     Q_GROSS_WEIGHT,
                     Q_DIMENSION,
                     Q_EMP_NO,
                     SYSDATE,
                     'N');

        Q_ACTION_TYPE := 'PALT_WEIGHT_PD_MAINTAIN';
        Q_ACTION_DESC :=
               'Create odd pallet:'
            || Q_PALLETID
            || ' weight:'
            || Q_GROSS_WEIGHT
            || ' dimension:'
            || Q_DIMENSION;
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

        OPEN RES_TABLE FOR SELECT *
                             FROM R_PALLET_WEIGHT_T
                            WHERE PALLET_NO = Q_PALLETID;

        RES := 'OK PD_CONFIRM_MAINTAIN';
    ELSE
        RES :=
               'IN_EVENT "'
            || IN_EVENT
            || '" NOT EXISTED ON SP: AP.PALT_WEIGHT ! PLEASE CALL IT CHECK';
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