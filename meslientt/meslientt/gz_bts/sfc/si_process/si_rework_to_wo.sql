/* Formatted on 14/09/2024 2:52:56 CH (QP5 v5.391) */
CREATE OR REPLACE PROCEDURE AP.CMC_REWORK_SP (
    VAR_O_MESSAGE     OUT VARCHAR2,
    VAR_WORKORDERNO       VARCHAR2 := '',
    VAR_NEXTEVENT         VARCHAR2 := '',
    VAR_SYSSERIALNO       VARCHAR2 := '',
    VAR_LASTEDITBY        VARCHAR2 := '',
    VAR_LANGUAGE VARCHAR2)
AS
    L_EXIT                    EXCEPTION;
    VAR_COMPLETED             INT;
    VAR_PROD_LINE             VARCHAR2 (30);
    VAR_SERIALNO              VARCHAR2 (30);
    VAR_OLDQTY                INT;
    VAR_NEWQTY                INT;
    VAR_PREFIX                VARCHAR2 (10);
    VAR_STRTYPE               VARCHAR2 (6);
    VAR_DELETEDATE            DATE;
    VAR_DUMMYSN               VARCHAR2 (20);
    VAR_ROUTEID               VARCHAR2 (30);
    VAR_BOXSN                 VARCHAR2 (50);
    VAR_STARTEVENTPOINT       VARCHAR2 (20);
    VAR_MRB_SKUNO             VARCHAR2 (30);
    VAR_PRE_SKUNO             VARCHAR2 (30);
    VAR_REWORK_SKUNO          VARCHAR2 (30);
    VAR_MRB_VERSION           VARCHAR2 (30);
    VAR_REWORK_VERSION        VARCHAR2 (30);
    VAR_CUSTPARTNO            VARCHAR2 (30);
    VAR_PRODUCTDESC           VARCHAR2 (100);
    VAR_WORKORDERTYPE         VARCHAR2 (30);
    VAR_FACTORYID             VARCHAR2 (30);
    VAR_STARTEVENT            VARCHAR2 (30);
    VAR_CURRENTEVENT          VARCHAR2 (30);
    VAR_PRODUCTIONTYPE        VARCHAR2 (30);
    VAR_CUSTOMERID            VARCHAR2 (30);
    VAR_MRB_WORKORDERNO       VARCHAR2 (20);
    VAR_REWORKEDORDERNO       VARCHAR2 (20);
    VAR_TEMP_SN               VARCHAR2 (20);
    VAR_ROUTE                 VARCHAR2 (30);
    VAR_SCANDT                DATE;
    VAR_REPAIRDATE            DATE;
    VAR_COMPLETEDATE          DATE;
    I                         INT;
    VAR_SEQNO                 INT;
    VAR_REPAIRHELD            INT;
    VAR_ROWCOUNT              INT;
    VAR_ROWCOUNTP             INT;
    VAR_FINISHEDQTY           INT;
    VAR_WORKORDERQTY          INT;
    VAR_DEFBEVENTSEQNO        INT;
    VAR_FQASEQNO              INT;
    VAR_CARTONSEQNO           INT;
    VAR_MRBNEXTEVENT          VARCHAR2 (30);
    VAR_STOCKCODE             VARCHAR2 (20);
    VAR_REWORKED              INT;
    VAR_MRBFACTORY            VARCHAR2 (10);
    VAR_OLDEVENTSEQNO         INT;
    VAR_NEWEVENTSEQNO         INT;
    VAR_PACKED                INT;
    VAR_NEWNEXTEVENT          VARCHAR2 (20);
    VAR_PARENTSN              VARCHAR2 (30);
    VAR_TEMP_SKUNO            VARCHAR2 (30);
    VAR_WORKROUTETYPESN       VARCHAR2 (30);
    VAR_WORKROUTETYPEREWORK   VARCHAR2 (30);
BEGIN
    VAR_COMPLETED := 0;
    VAR_O_MESSAGE := 'UNIT REWORK FAILED';
    VAR_PROD_LINE := 'LINE 1';
    VAR_MRBFACTORY := '';

    IF VAR_SYSSERIALNO LIKE '[)>%'
    THEN
        VAR_SERIALNO := SUBSTR (VAR_SYSSERIALNO, 20, 11);
    ELSE
        VAR_SERIALNO := VAR_SYSSERIALNO;
    END IF;

    ------------Add by Tony 2015/04/03----------------
    --Fileter?????????????0022????????0022
    IF VAR_WORKORDERNO LIKE '0021%'
    THEN
        VAR_O_MESSAGE := 'Workorder type is not rework,please confirm!';
        GOTO ENDPROC;
    END IF;

    IF VAR_WORKORDERNO LIKE '00273%'
    THEN
        VAR_O_MESSAGE := 'Workorder type is RMA,please confirm!';
        GOTO ENDPROC;
    END IF;

    -------------------------------------------------
    --
    --    SELECT COUNT(SYSSERIALNO)
    --    INTO VAR_ROWCOUNT
    --    FROM R_MRB
    --   WHERE SYSSERIALNO = VAR_SERIALNO
    --    AND REWORK_NO = VAR_WORKORDERNO;
    --
    --  IF VAR_ROWCOUNT > 0 THEN
    --    VAR_O_MESSAGE := 'Product cannot rework with MO: '||VAR_WORKORDERNO||' ,please confirm!';
    --    RAISE L_EXIT;
    --  END IF;


    SELECT COUNT (1)
      INTO VAR_ROWCOUNT
      FROM MFWORKSTATUS
     WHERE SYSSERIALNO = VAR_SERIALNO OR BOXSN = VAR_SERIALNO;

    IF VAR_ROWCOUNT > 0
    THEN
        VAR_O_MESSAGE := 'Wrong SN! ';

        SELECT SYSSERIALNO,
               BOXSN,
               PACKED,
               ROUTEID,
               PARENTSN
          INTO VAR_SERIALNO,
               VAR_BOXSN,
               VAR_PACKED,
               VAR_ROUTE,
               VAR_PARENTSN
          FROM MFWORKSTATUS
         WHERE SYSSERIALNO = VAR_SERIALNO OR BOXSN = VAR_SERIALNO;

        VAR_O_MESSAGE := AP.FNC_GET_MESSAGE_BY_EC(VAR_LANGUAGE, 'BTSSFC00095'); 

        SELECT A.REWORK_NO,
               A.WORKORDERNO,
               A.NEXTEVENT,
               B.SKUNO,
               B.SKUVERSION
          INTO VAR_REWORKEDORDERNO,
               VAR_MRB_WORKORDERNO,
               VAR_MRBNEXTEVENT,
               VAR_MRB_SKUNO,
               VAR_MRB_VERSION
          FROM (  SELECT *
                    FROM R_MRB
                   WHERE SYSSERIALNO = VAR_SERIALNO
                ORDER BY MRBTIME DESC) A,
               MFWORKORDER  B
         WHERE A.WORKORDERNO = B.WORKORDERNO AND ROWNUM = 1;

        IF NOT (VAR_REWORKEDORDERNO IS NULL)
        THEN
            --VAR_O_MESSAGE := 'THE UNIT HAS BEEN REWORKED !';
            VAR_O_MESSAGE :=
                   'This product has enter into the rework workorder!2'
                || '--'
                || VAR_REWORKEDORDERNO;
            RAISE L_EXIT;
        END IF;

        -- QIAO MODIFY TYPE OF WO REWORK

        SELECT COUNT (1)
          INTO VAR_ROWCOUNT
          FROM MFWORKORDER
         WHERE     WORKORDERNO = VAR_MRB_WORKORDERNO
               AND WORKROUTETYPE IS NOT NULL
               AND ROWNUM = 1;

        IF VAR_ROWCOUNT = 0
        THEN
            VAR_WORKROUTETYPESN := 'VN';
        ELSE
            SELECT WORKROUTETYPE
              INTO VAR_WORKROUTETYPESN
              FROM MFWORKORDER
             WHERE WORKORDERNO = VAR_MRB_WORKORDERNO AND ROWNUM = 1;
        END IF;

        SELECT COUNT (1)
          INTO VAR_ROWCOUNT
          FROM MFWORKORDER
         WHERE     WORKORDERNO = VAR_WORKORDERNO
               AND WORKROUTETYPE IS NOT NULL
               AND ROWNUM = 1;

        IF VAR_ROWCOUNT = 0
        THEN
            VAR_WORKROUTETYPEREWORK := 'VN';
        ELSE
            SELECT WORKROUTETYPE
              INTO VAR_WORKROUTETYPEREWORK
              FROM MFWORKORDER
             WHERE WORKORDERNO = VAR_WORKORDERNO AND ROWNUM = 1;
        END IF;

        IF VAR_WORKROUTETYPESN <> VAR_WORKROUTETYPEREWORK
        THEN
            VAR_O_MESSAGE :=
                   'WOSN is '
                || VAR_WORKROUTETYPESN
                || ' but WO Rework is  '
                || VAR_WORKROUTETYPEREWORK
                || ' Can not scan!!Please check';
            RAISE L_EXIT;
        END IF;

        --close 12/14/2021
        /*SELECT FACTORYID INTO VAR_FACTORYUNIT FROM MFWORKORDER WHERE WORKORDERNO=VAR_MRB_WORKORDERNO  and rownum=1;
        SELECT FACTORYID INTO VAR_FACTORYWO FROM MFWORKORDER  WHERE WORKORDERNO=VAR_WORKORDERNO  and rownum=1;
        IF VAR_FACTORYUNIT<>VAR_FACTORYWO THEN
           VAR_O_MESSAGE := 'WOSN is ' || VAR_FACTORYUNIT ||' but WO Rework is  ' ||VAR_FACTORYWO ||' Can not scan!!Please check';
          RAISE L_EXIT;
        END IF;*/

        IF VAR_MRB_WORKORDERNO = VAR_WORKORDERNO
        THEN
            --VAR_O_MESSAGE := 'THE UNIT HAS BEEN REWORKED !';
            VAR_O_MESSAGE :=
                   'Original workorder is same as the workorder to convert into--'
                || VAR_WORKORDERNO
                || ',please confirm if you have scan MRB repeatedly!';
            RAISE L_EXIT;
        END IF;

        IF VAR_PARENTSN IS NOT NULL
        THEN
            --Add by Tony 14/09/17
            VAR_O_MESSAGE :=
                  AP.FNC_GET_MESSAGE_BY_EC(VAR_LANGUAGE, 'BTSSFC00005');
            RAISE L_EXIT;
        END IF;

        VAR_O_MESSAGE := 'Cannot find this rework workorder!';
    ELSE
        VAR_O_MESSAGE := AP.FNC_GET_MESSAGE_BY_EC(VAR_LANGUAGE, 'BTSSFC00006');
        GOTO ENDPROC;
    END IF;

    SELECT SKUNO,
           PRODUCTIONTYPE,
           WORKORDERTYPE,
           CUSTOMERID,
           SOFTWARE,
           WORKORDERQTY,
           FINISHEDQTY,
           ROUTEID,
           FACTORYID,
           CUSTPARTNO,
           SKUDESC,
           SOFTWARE,
           SKUVERSION,
           REWORKED
      INTO VAR_REWORK_SKUNO,
           VAR_PRODUCTIONTYPE,
           VAR_WORKORDERTYPE,
           VAR_CUSTOMERID,
           VAR_STARTEVENT,
           VAR_WORKORDERQTY,
           VAR_FINISHEDQTY,
           VAR_ROUTEID,
           VAR_FACTORYID,
           VAR_CUSTPARTNO,
           VAR_PRODUCTDESC,
           VAR_STARTEVENTPOINT,
           VAR_REWORK_VERSION,
           VAR_REWORKED
      FROM MFWORKORDER
     WHERE WORKORDERNO = VAR_WORKORDERNO;

    -- TEST VERSION
    IF VAR_MRB_SKUNO <> VAR_REWORK_SKUNO
    THEN
        VAR_O_MESSAGE := 'VERSION NOT RIGHT. Can not scan!!Please check';
        RAISE L_EXIT;
    END IF;

    VAR_STARTEVENTPOINT := VAR_NEXTEVENT;             --Add bt Tony 2012/11/07
    --Add by Tony 2015/07/17 for HWS???????'G'?'S'
    --??????
    VAR_TEMP_SKUNO := VAR_REWORK_SKUNO;

    IF    VAR_TEMP_SKUNO LIKE 'G%'
       OR VAR_TEMP_SKUNO LIKE 'S%'
       OR VAR_TEMP_SKUNO LIKE 'W%'
       OR VAR_TEMP_SKUNO LIKE 'B%'
    THEN
        IF (SUBSTR (VAR_REWORK_SKUNO, 1, 2) = 'WB')
        THEN
            VAR_TEMP_SKUNO := SUBSTR (VAR_REWORK_SKUNO, 3);
        ELSE
            VAR_TEMP_SKUNO := SUBSTR (VAR_REWORK_SKUNO, 2);
        END IF;
    END IF;

    VAR_PRE_SKUNO := VAR_MRB_SKUNO;

    IF    VAR_MRB_SKUNO LIKE 'G%'
       OR VAR_MRB_SKUNO LIKE 'S%'
       OR VAR_MRB_SKUNO LIKE 'W%'
       OR VAR_MRB_SKUNO LIKE 'B%'
    THEN
        IF (SUBSTR (VAR_MRB_SKUNO, 1, 2) = 'WB')
        THEN
            VAR_MRB_SKUNO := SUBSTR (VAR_MRB_SKUNO, 3);
        ELSE
            VAR_MRB_SKUNO := SUBSTR (VAR_MRB_SKUNO, 2);
        END IF;
    END IF;

    IF VAR_ROUTEID LIKE 'MODULE-HWS%'
    THEN
        IF SUBSTR (VAR_TEMP_SKUNO, 1, 8) <> SUBSTR (VAR_MRB_SKUNO, 1, 8)
        THEN
            VAR_O_MESSAGE :=
                   'Route : '
                || VAR_ROUTEID
                || ' -SKUNO MUST SAME, Pls contact PC!!';
            RAISE L_EXIT;
        END IF;
    ELSE
        IF VAR_REWORKED = 0
        THEN
            IF    (VAR_TEMP_SKUNO <> VAR_MRB_SKUNO)
               OR ((REPLACE (VAR_REWORK_VERSION, 'A', '10')) <>
                   (REPLACE (VAR_MRB_VERSION, 'A', '10')))
            THEN
                IF     LEFT (VAR_TEMP_SKUNO || VAR_REWORK_VERSION, 11) <>
                       LEFT (VAR_MRB_SKUNO || VAR_MRB_VERSION, 11)
                   AND (VAR_TEMP_SKUNO <> 'B087414A.')
                THEN
                    VAR_O_MESSAGE :=
                        '(MO_Regular)SKU AND VERSION IS DIFF, Pls contact PC!!';
                    RAISE L_EXIT;
                END IF;

                IF (VAR_TEMP_SKUNO = 'B087414A.')
                THEN
                    IF LEFT (
                              SUBSTR (VAR_TEMP_SKUNO,
                                      2,
                                      LENGTH (VAR_TEMP_SKUNO))
                           || VAR_REWORK_VERSION,
                           11) <>
                       LEFT (VAR_MRB_SKUNO || VAR_MRB_VERSION, 11)
                    THEN
                        VAR_O_MESSAGE :=
                            'Product number is not conform to rework workorder,pls contact PC!!';
                        RAISE L_EXIT;
                    END IF;
                END IF;
            END IF;
        ELSIF VAR_REWORKED = 1
        THEN
            IF SUBSTR (VAR_TEMP_SKUNO, 1, 8) <> SUBSTR (VAR_MRB_SKUNO, 1, 8)
            THEN
                VAR_O_MESSAGE := '(MO_Rework)SKU IS DIFF, Pls contact PC!!';
                RAISE L_EXIT;
            END IF;
        ELSIF VAR_REWORKED = 2
        THEN
            IF (VAR_MRB_SKUNO || VAR_MRB_VERSION) NOT LIKE
                      '%'
                   || LEFT (VAR_TEMP_SKUNO || VAR_REWORK_VERSION, 11)
                   || '%'
            THEN
                VAR_O_MESSAGE :=
                    '(Waibao_SH)SKU AND VERSION IS DIFF, Pls contact PC!!';
                RAISE L_EXIT;
            END IF;
        ELSE
            VAR_O_MESSAGE := 'Bat duoc thang nghich bay!!';
            RAISE L_EXIT;
        END IF;
    END IF;

    --ADD BY Robin ON 2007/11/30 if the rework station is SI/SMTLOADING,FORBID  TO USR "REWORK",MUST USE  CMC TO'LOADING""
    IF Right (VAR_STARTEVENTPOINT, 7) = 'LOADING'
    THEN
        VAR_O_MESSAGE :=
            'The rework station of this workorder is in LOADING,you must use CMC LOADING to scan!';
        RAISE L_EXIT;
    END IF;

    VAR_REPAIRHELD := 0;
    VAR_REPAIRDATE := '';
    VAR_COMPLETED := 0;
    VAR_COMPLETEDATE := '';
    VAR_CURRENTEVENT := 'START';

    VAR_O_MESSAGE := 'No Found: Release label!Call PC convert Workorder!';

    --  VAR_O_MESSAGE := VAR_WORKORDERNO || '  NO Dummy SSN,?????????! ';
    SELECT SYSSERIALNO, SEQNO
      INTO VAR_DUMMYSN, VAR_SEQNO
      FROM MFWORKORDERSPACE
     WHERE     WORKORDERNO = VAR_WORKORDERNO
           AND SYSSERIALNO >= '*PCBA'
           AND SYSSERIALNO <= '*PCBA-99999999'
           AND ROWNUM = 1;

    VAR_O_MESSAGE := 'Invalid SerialNo !';

    IF VAR_MRBFACTORY = 'LHBPD'
    THEN
        ---?????LHBPD???add by billy 2011/12/21
        INSERT INTO MFWORKSTATUS (SYSSERIALNO,
                                  WORKORDERNO,
                                  FACTORYID,
                                  BUILDNO,
                                  ROUTEID,
                                  CURRENTEVENT,
                                  NEXTEVENT,
                                  PRODUCTSTATUS,
                                  LASTEDITBY,
                                  LASTEDITDT,
                                  RESEATCOUNT,
                                  BOXSN)
             VALUES (VAR_SERIALNO,
                     VAR_WORKORDERNO,
                     VAR_FACTORYID,
                     VAR_SEQNO,
                     VAR_ROUTEID,
                     VAR_CURRENTEVENT,
                     VAR_STARTEVENTPOINT,
                     'FRESH',
                     VAR_LASTEDITBY,
                     SYSDATE,
                     1,
                     VAR_BOXSN);

        VAR_O_MESSAGE := 'REWORK FAILED at [mfworkorderspace]!';

        UPDATE MFWORKORDERSPACE
           SET SYSSERIALNO = VAR_SERIALNO
         WHERE WORKORDERNO = VAR_WORKORDERNO AND SYSSERIALNO = VAR_DUMMYSN;

        UPDATE MFWORKSTATUS_LHBPD
           SET REWORKORDER = VAR_WORKORDERNO
         WHERE SYSSERIALNO = VAR_SERIALNO;

        ------------Add by Tony 2015/10/23-----------------------
        --????HWS????CORE SN??CORE SN?REWORK???????????????????
        IF     VAR_ROUTEID = 'MODULE-HWS-FSMF'
           AND SUBSTR (VAR_SERIALNO, 7, 1) = '6'
        THEN
            VAR_TEMP_SN :=
                   SUBSTR (VAR_SERIALNO, 1, 6)
                || '5'
                || SUBSTR (VAR_SERIALNO, 8, 4);

            UPDATE MFSYSCSERIAL
               SET CSERIALNO = 'HWS_' || CSERIALNO
             WHERE     CATEGORYNAME IN ('FSPD S/N', 'FCTB S/N')
                   AND SYSSERIALNO = VAR_TEMP_SN;
        END IF;

        --Add by Tony 2016/05/21 FSIH HWS????CORE SN??CORE SN?REWORK???????????????????
        IF     VAR_ROUTEID = 'MODULE-HWS-FSIH'
           AND SUBSTR (VAR_SERIALNO, 7, 1) = '3'
        THEN
            VAR_TEMP_SN :=
                   SUBSTR (VAR_SERIALNO, 1, 6)
                || '2'
                || SUBSTR (VAR_SERIALNO, 8, 4);

            UPDATE MFSYSCSERIAL
               SET CSERIALNO = 'HWS_' || CSERIALNO
             WHERE     CATEGORYNAME IN ('FSPM S/N', 'FCTF S/N')
                   AND SYSSERIALNO = VAR_TEMP_SN;
        END IF;

        ---------------------------------------------------------
        VAR_O_MESSAGE := 'OK ReWork OK!';
        GOTO ENDPROC;
    ELSE
        SELECT RESEATCOUNT
          INTO I
          FROM MFWORKSTATUS
         WHERE SYSSERIALNO = VAR_SERIALNO;
    END IF;

    -------------Add by Tony 2012/03/01--------------??????????
    VAR_O_MESSAGE := VAR_NEXTEVENT || 'NOT IN2' || VAR_ROUTEID || ' !';

    SELECT EVENTSEQNO
      INTO VAR_NEWEVENTSEQNO
      FROM SFCROUTEDEFB
     WHERE     ROUTEID = VAR_ROUTEID
           AND EVENTPOINT = VAR_NEXTEVENT
           AND ROWNUM = 1;

    VAR_O_MESSAGE := VAR_MRBNEXTEVENT || ' NOT IN1' || VAR_ROUTEID || ' !';

    IF VAR_MRBNEXTEVENT <> 'JOBFINISH'
    THEN
        SELECT EVENTSEQNO
          INTO VAR_OLDEVENTSEQNO
          FROM SFCROUTEDEFB
         WHERE     ROUTEID = VAR_ROUTEID
               AND EVENTPOINT = VAR_MRBNEXTEVENT
               AND ROWNUM = 1;
    --  ELSE
    --     VAR_O_MESSAGE := 'STATUS PCB IS JOBFINISH, CAN NOT REWORK!!';
    --     GOTO ENDPROC;
    END IF;

    IF (VAR_NEWEVENTSEQNO > VAR_OLDEVENTSEQNO) AND VAR_PACKED = 0
    THEN
        VAR_O_MESSAGE :=
            'Now choosed start station is after the station of product when enter into MRB! ';
        RAISE L_EXIT;
    END IF;

    ------------Add by Tony 2012/03/01--------------??????????

    IF I IS NULL
    THEN
        I := 0;
    END IF;

    VAR_O_MESSAGE :=
        'Cannot find the choosed station in the route corresponding to the SN!';
    ---------Add by Tony 2013/06/05----------------------
    VAR_NEWNEXTEVENT := VAR_NEXTEVENT;

    IF VAR_NEXTEVENT = 'BTS_FI'
    THEN
        VAR_NEWNEXTEVENT := RIGHT (VAR_NEXTEVENT, 2);
    END IF;

    --------????,??????????????--------
    BEGIN
        SELECT A.EVENTSEQNO, B.ROUTEID
          INTO VAR_DEFBEVENTSEQNO, VAR_ROUTE
          FROM SFCROUTEDEFB A, MFWORKSTATUS B
         WHERE     A.ROUTEID = B.ROUTEID
               AND B.SYSSERIALNO = VAR_SERIALNO
               --AND A.EVENTPOINT = VAR_NEXTEVENT;
               AND A.EVENTPOINT = VAR_NEWNEXTEVENT;
    EXCEPTION
        WHEN OTHERS
        THEN
            NULL;
    END;

    VAR_DELETEDATE := SYSDATE;
    VAR_STRTYPE := 'RW';
    VAR_PREFIX := VAR_STRTYPE || TO_CHAR (I + 1);
    /*
      VAR_O_MESSAGE := 'REWORK FAILED at [mfsysevent]';
      UPDATE MFSYSEVENT SET SYSSERIALNO=VAR_PREFIX||SYSSERIALNO
        WHERE  SYSSERIALNO=VAR_SERIALNO;
    */
    VAR_O_MESSAGE := 'REWORK FAILED at [mfsyscserial]!';

    -----------ADD BY CYY 2008/1/29 FOR AFTER KEYPART STATION NOT CLEAR KEYPART----------------
    IF    (VAR_MRB_WORKORDERNO NOT IN ('002210005917', '002200006378'))
       OR (VAR_MRB_WORKORDERNO IS NULL)
    THEN
        SELECT COUNT (*)
          INTO VAR_ROWCOUNT
          FROM SFCROUTECATEGORY
         WHERE     ROUTEID = VAR_ROUTEID
               AND EVENTPOINT IN
                       (SELECT A.EVENTPOINT
                          FROM SFCROUTEDEFB A, SFCROUTEDEFB B, SFCROUTEDEFB C
                         WHERE     A.ROUTEID = B.ROUTEID
                               AND A.ROUTEID = C.ROUTEID
                               AND A.EVENTSEQNO >= B.EVENTSEQNO
                               AND A.EVENTSEQNO <= C.EVENTSEQNO
                               AND C.ROUTEID = VAR_ROUTEID
                               AND (   C.EVENTPOINT = VAR_MRBNEXTEVENT
                                    OR C.NEXTEVENTPOINT = VAR_MRBNEXTEVENT)
                               AND B.EVENTPOINT = VAR_STARTEVENTPOINT)
               AND EVENTPOINT <> 'SILOADING';

        SELECT COUNT (*)
          INTO VAR_ROWCOUNTP
          FROM sfcroutedefb
         WHERE     routeid = VAR_ROUTEID
               AND eventpoint = VAR_STARTEVENTPOINT
               AND eventseqno <=
                   (SELECT eventseqno
                      FROM sfcroutedefb
                     WHERE routeid = VAR_ROUTEID AND eventpoint = 'BOXLABEL');

        IF VAR_ROWCOUNTP > 0
        THEN
            UPDATE MFSYSCSERIAL
               SET SYSSERIALNO = VAR_PREFIX || SYSSERIALNO,
                   CSERIALNO = VAR_PREFIX || CSERIALNO
             WHERE SYSSERIALNO = VAR_SERIALNO AND EVENTPOINT = 'BOXLABEL';
        END IF;
    ELSE
        SELECT COUNT (*)
          INTO VAR_ROWCOUNT
          FROM SFCCODELIKEBOM
         WHERE     SKUNO = VAR_PRE_SKUNO
               AND EVENTPOINT IN
                       (SELECT A.EVENTPOINT
                          FROM SFCROUTEDEFB A, SFCROUTEDEFB B, SFCROUTEDEFB C
                         WHERE     A.ROUTEID = B.ROUTEID
                               AND A.ROUTEID = C.ROUTEID
                               AND A.EVENTSEQNO >= B.EVENTSEQNO
                               AND A.EVENTSEQNO <= C.EVENTSEQNO
                               AND C.ROUTEID = VAR_ROUTEID
                               AND (   C.EVENTPOINT = VAR_MRBNEXTEVENT
                                    OR C.NEXTEVENTPOINT = VAR_MRBNEXTEVENT)
                               AND B.EVENTPOINT = VAR_STARTEVENTPOINT)
               AND ISCHECK = 1
               AND EVENTPOINT <> 'SILOADING';
    END IF;

    IF VAR_ROWCOUNT > 0
    THEN
        UPDATE MFSYSCSERIAL
           SET SYSSERIALNO = VAR_PREFIX || SYSSERIALNO,
               CSERIALNO = VAR_PREFIX || CSERIALNO
         WHERE     SYSSERIALNO = VAR_SERIALNO
               AND EVENTPOINT IN
                       (SELECT A.EVENTPOINT
                          FROM SFCROUTEDEFB A, SFCROUTEDEFB B, SFCROUTEDEFB C
                         WHERE     A.ROUTEID = B.ROUTEID
                               AND A.ROUTEID = C.ROUTEID
                               AND A.EVENTSEQNO >= B.EVENTSEQNO
                               AND A.EVENTSEQNO <= C.EVENTSEQNO
                               AND C.ROUTEID = VAR_ROUTEID
                               AND (   C.EVENTPOINT = VAR_MRBNEXTEVENT
                                    OR C.NEXTEVENTPOINT = VAR_MRBNEXTEVENT)
                               AND B.EVENTPOINT = VAR_STARTEVENTPOINT)
               AND EVENTPOINT <> 'SILOADING';
    END IF;

    VAR_O_MESSAGE := 'REWORK FAILED at [mfworkstatus]!';

    UPDATE MFWORKSTATUS
       SET SYSSERIALNO = VAR_PREFIX || SYSSERIALNO,
           RESEATCOUNT = RESEATCOUNT + 1,
           BOXSN = VAR_PREFIX || BOXSN
     WHERE SYSSERIALNO = VAR_SERIALNO;

    VAR_O_MESSAGE := 'REWORK FAILED at [mfworkstatus_sn_his]!';

    UPDATE MFWORKSTATUS_SN_HIS
       SET SYSSERIALNO = VAR_PREFIX || SYSSERIALNO
     WHERE SYSSERIALNO = VAR_SERIALNO;

    VAR_O_MESSAGE := 'REWORK FAILED at [sfcrepairmain]!';

    --Add by Tony 2012/08/13 REPAIRED='1'
    UPDATE SFCREPAIRMAIN
       SET SYSSERIALNO = VAR_PREFIX || SYSSERIALNO,
           REPAIRED = '1',
           REPAIRBY = 'MRB'
     WHERE SYSSERIALNO = VAR_SERIALNO AND REPAIRED = '0';

    VAR_O_MESSAGE := 'REWORK FAILED at [sfcrepairmain]!';

    UPDATE SFCREPAIRMAIN
       SET SYSSERIALNO = VAR_PREFIX || SYSSERIALNO
     WHERE SYSSERIALNO = VAR_SERIALNO;

    VAR_O_MESSAGE := 'REWORK FAILED at [sfcrepairfailcode]!';

    UPDATE SFCREPAIRFAILCODE
       SET SYSSERIALNO = VAR_PREFIX || SYSSERIALNO
     WHERE SYSSERIALNO = VAR_SERIALNO;

    VAR_O_MESSAGE := 'REWORK FAILED at [sfcrepairaction]!';

    UPDATE SFCREPAIRACTION
       SET SYSSERIALNO = VAR_PREFIX || SYSSERIALNO
     WHERE SYSSERIALNO = VAR_SERIALNO;

    VAR_O_MESSAGE := 'REWORK FAILED at [sfcrepairpart]!';

    UPDATE SFCREPAIRPART
       SET SYSSERIALNO = VAR_PREFIX || SYSSERIALNO
     WHERE SYSSERIALNO = VAR_SERIALNO;

    --------------------------------------------------------------------------------

    IF VAR_ROWCOUNT > 0 AND VAR_ROUTEID = 'FILTER-SI3'
    THEN
        --VAR_NEWSERIALNO:=VAR_PREFIX || VAR_SERIALNO;
        --VAR_BOXSN1:=VAR_PREFIX || VAR_BOXSN;
        INSERT INTO MFWORKSTATUS (sysserialno,
                                  WORKORDERNO,
                                  FACTORYID,
                                  BUILDNO,
                                  ROUTEID,
                                  CURRENTEVENT,
                                  NEXTEVENT,
                                  PRODUCTSTATUS,
                                  LASTEDITBY,
                                  LASTEDITDT,
                                  RESEATCOUNT)
             VALUES (VAR_SERIALNO,
                     VAR_WORKORDERNO,
                     VAR_FACTORYID,
                     VAR_SEQNO,
                     VAR_ROUTEID,
                     VAR_CURRENTEVENT,
                     VAR_STARTEVENTPOINT,
                     'FRESH',
                     VAR_LASTEDITBY,
                     SYSDATE,
                     I + 1);
    ELSE
        --VAR_NEWSERIALNO:=VAR_PREFIX || VAR_SERIALNO;
        --VAR_BOXSN1:=VAR_PREFIX || VAR_BOXSN;

        INSERT INTO MFWORKSTATUS (sysserialno,
                                  WORKORDERNO,
                                  FACTORYID,
                                  BUILDNO,
                                  ROUTEID,
                                  CURRENTEVENT,
                                  NEXTEVENT,
                                  PRODUCTSTATUS,
                                  LASTEDITBY,
                                  LASTEDITDT,
                                  RESEATCOUNT,
                                  BOXSN)
             VALUES (VAR_SERIALNO,
                     VAR_WORKORDERNO,
                     VAR_FACTORYID,
                     VAR_SEQNO,
                     VAR_ROUTEID,
                     VAR_CURRENTEVENT,
                     VAR_STARTEVENTPOINT,
                     'FRESH',
                     VAR_LASTEDITBY,
                     SYSDATE,
                     I + 1,
                     VAR_BOXSN);
    END IF;

    VAR_O_MESSAGE := VAR_DUMMYSN || 'REWORK FAILED at [mfworkorderspace]!';

    SELECT WORKORDERQTY
      INTO VAR_OLDQTY
      FROM MFWORKORDER
     WHERE WORKORDERNO = VAR_WORKORDERNO;

    SELECT COUNT (1)
      INTO VAR_NEWQTY
      FROM MFWORKORDERSPACE
     WHERE WORKORDERNO = VAR_WORKORDERNO;

    IF VAR_OLDQTY = VAR_NEWQTY
    THEN
        UPDATE MFWORKORDERSPACE
           SET SYSSERIALNO = '--' || VAR_SERIALNO,
               WORKORDERNO = '--' || WORKORDERNO
         WHERE WORKORDERNO = VAR_WORKORDERNO AND SYSSERIALNO = VAR_DUMMYSN;
    END IF;

    UPDATE MFWORKORDERSPACE
       SET SYSSERIALNO = VAR_PREFIX || VAR_SERIALNO
     WHERE WORKORDERNO = VAR_WORKORDERNO AND SYSSERIALNO = VAR_DUMMYSN;

    SELECT M_STORAGE
      INTO VAR_STOCKCODE
      FROM WH_MRBPERMISSION
     WHERE USERNAME = VAR_LASTEDITBY AND ROWNUM = 1;

    VAR_O_MESSAGE := 'REWORK FAILED at [R_MRB]!';

    BEGIN
        INSERT INTO R_MRB (SYSSERIALNO,
                           WORKORDERNO,
                           NEXTEVENT,
                           SKUNO,
                           FROM_STORAGE,
                           TO_STORAGE,
                           REWORK_NO,
                           MRBTIME,
                           ID_FLAG,
                           SAP_FLAG,
                           REASON_CODE,
                           LASTEDITBY)
             VALUES (VAR_SERIALNO,
                     VAR_MRB_WORKORDERNO,
                     VAR_NEXTEVENT,
                     VAR_REWORK_SKUNO,
                     VAR_STOCKCODE,
                     '',
                     VAR_WORKORDERNO,
                     SYSDATE,
                     '2',
                     '0',
                     '',
                     VAR_LASTEDITBY);
    EXCEPTION
        WHEN OTHERS
        THEN
            VAR_O_MESSAGE := 'REWORK FAILED at [R_MRB]!';
    END;

    --RE-FIND EVENT DATA
    SELECT COUNT (*)
      INTO VAR_ROWCOUNT
      FROM MFSYSEVENT
     WHERE     SYSSERIALNO = VAR_PREFIX || VAR_SERIALNO
           AND EVENTNAME = VAR_NEXTEVENT;

    IF VAR_ROWCOUNT > 0
    THEN
        SELECT SCANDATETIME
          INTO VAR_SCANDT
          FROM MFSYSEVENT
         WHERE     SYSSERIALNO = VAR_SERIALNO
               AND EVENTNAME = VAR_NEXTEVENT
               AND ROWNUM = 1;
    END IF;

    IF VAR_SCANDT IS NULL
    THEN
        VAR_SCANDT := SYSDATE;
    END IF;

    UPDATE MFSYSEVENT
       SET SYSSERIALNO = VAR_SERIALNO
     WHERE     SYSSERIALNO = VAR_PREFIX || VAR_SERIALNO
           AND SCANDATETIME > VAR_SCANDT;

    --RE-FIND KEYPART DATA
    --------- REMARK BY SUYUN 2007/11/21-----
    /*
    UPDATE MFSYSCSERIAL
         SET SYSSERIALNO= VAR_SERIALNO,CSERIALNO=SUBSTR(CSERIALNO,4,LENGTH(CSERIALNO)-3)
         WHERE SYSSERIALNO=VAR_PREFIX||VAR_SERIALNO
         AND LASTEDITDT<VAR_SCANDT;
    */


    SELECT COUNT (*)
      INTO VAR_ROWCOUNT
      FROM SFCROUTEDEFB
     WHERE ROUTEID = VAR_ROUTE AND EVENTPOINT IN ('OBA');

    IF VAR_ROWCOUNT > 0
    THEN
        SELECT EVENTSEQNO
          INTO VAR_FQASEQNO
          FROM SFCROUTEDEFB
         WHERE ROUTEID = VAR_ROUTE AND EVENTPOINT IN ('OBA');

        IF VAR_DEFBEVENTSEQNO <= VAR_FQASEQNO
        THEN
            VAR_O_MESSAGE := 'UPDATE FAILED at [WH_OBALOTPALLETLIST]!';

            UPDATE WH_OBALOTPALLETLIST
               SET PALLETID = VAR_PREFIX || PALLETID
             WHERE PALLETID = VAR_SERIALNO;
        END IF;
    END IF;

    SELECT COUNT (*)
      INTO VAR_ROWCOUNT
      FROM SFCROUTEDEFB
     WHERE ROUTEID = VAR_ROUTE AND EVENTPOINT = 'CARTON';

    IF VAR_ROWCOUNT > 0
    THEN
        SELECT EVENTSEQNO
          INTO VAR_CARTONSEQNO
          FROM SFCROUTEDEFB
         WHERE ROUTEID = VAR_ROUTE AND EVENTPOINT = 'CARTON';

        IF VAR_DEFBEVENTSEQNO <= VAR_CARTONSEQNO
        THEN
            VAR_O_MESSAGE := 'UPDATE FAILED at [MFWORKSTATUS]!';

            UPDATE MFWORKSTATUS
               SET LOCATION = VAR_PREFIX || LOCATION
             WHERE SYSSERIALNO = VAR_PREFIX || VAR_SERIALNO;

            VAR_O_MESSAGE := 'UPDATE FAILED at [SFCSHIPPACK]!';

            UPDATE SFCSHIPPACK
               SET PACKNO = VAR_PREFIX || PACKNO,
                   PARENTBUNDLENO = VAR_PREFIX || PARENTBUNDLENO
             WHERE PACKNO = VAR_SERIALNO;
        END IF;
    END IF;

    VAR_O_MESSAGE := 'OK ReWork OK!';

   <<ENDPROC>>
    VAR_O_MESSAGE := VAR_O_MESSAGE;
    COMMIT;
EXCEPTION
    WHEN L_EXIT
    THEN
        ROLLBACK;
        VAR_O_MESSAGE := VAR_O_MESSAGE;
    WHEN OTHERS
    THEN
        ROLLBACK;
        VAR_O_MESSAGE :=
            VAR_O_MESSAGE;

END;
/
