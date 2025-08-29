me_fixturewhs_in_dp = sessionStorage.getItem("DB_NAME");
me_fixturewhs_in_sp = "MES1.MES_ME_FIXTUREWHS";

var script_input = '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';

$(function(){
    me_fixturewhs_get_list_fixture();

    $('#me_fixturewhs_btn_refresh').click(function(){
        me_fixturewhs_reset_data_table();
        me_fixturewhs_get_list_fixture();
    })


    //#region ---------------- Begin: Receive fixture ----------------
    $('#me_fixturewhs_btn_receive_fixture').click(function(){
        me_fixturewhs_init_receive_fixture();
        me_fixturewhs_get_cmb_mfr();
    });

    $('#me_fixturewhs_mfr_sn_1').on('change keyup', function(){
        $('#me_fixturewhs_fixturesn_1').val('');
    });

    $('#me_fixturewhs_location_1').on('input', function(){
        $('#me_fixturewhs_fixturesn_1').val('');
    });

    $('#me_fixturewhs_location_1').keypress(function(event){
        if (event.which === 13){
            var mfr_sn = $('#me_fixturewhs_mfr_sn_1').val();
            var location = $('#me_fixturewhs_location_1').val();

            if (mfr_sn === '' || location === '') {
                me_fixturewhs_show_message("Error", "PLEASE ENTER FULL DATA.", "#EF5350", "error");
            }
            else {
                if (location.length < 4) {
                    me_fixturewhs_show_message("Error", "LOCATION LENGTH < 4. PLEASE CHECK.", "#EF5350", "error");
                }
                else {
                    me_fixturewhs_make_new_fixturesn(mfr_sn, location);
                }
            }
        }
    });

    $('#me_fixturewhs_btnconfirm_1').click(function(){
        var mfr_sn = $('#me_fixturewhs_mfr_sn_1').val();
        var location = $('#me_fixturewhs_location_1').val();
        var fixture_sn = $('#me_fixturewhs_fixturesn_1').val().trim();
        var emp_no = sessionStorage.getItem("EMP_NO").trim();

        if (mfr_sn === '' || location === '' || fixture_sn === '') {
            me_fixturewhs_show_message("Error", "PLEASE ENTER FULL DATA.", "#EF5350", "error");
        }
        else {
            me_fixturewhs_receive_fixture(mfr_sn, location, fixture_sn, emp_no);
        }
    });
    //#endregion ---------------- End: Receive fixture ----------------


    //#region ---------------- Begin: Distribute fixture ----------------
    $('#me_fixturewhs_btn_distribute_fixture').click(function(){
        me_fixturewhs_init_distribute_fixture();
        me_fixturewhs_get_cmb_line();
        me_fixturewhs_get_cmb_wo();
    });

    $('#me_fixturewhs_line_1').change(function(event){
        var line_name = $('#me_fixturewhs_line_1').val();
        me_fixturewhs_get_cmb_station(line_name);
    });

    $('#me_fixturewhs_wo_1').change(function(event){
        var wo = $('#me_fixturewhs_wo_1').val();
        $('#me_fixturewhs_pno_1').val('');
        $('#me_fixturewhs_pversion_1').val('');
        $('#me_fixturewhs_pdesc_1').val('');
        if (wo !== '') {
            me_fixturewhs_get_product_data(wo);
        }
    });

    $('#me_fixturewhs_fixturesn_2').keypress(function(event){
        if (event.which === 13){
            var fixture_sn = $('#me_fixturewhs_fixturesn_2').val().trim();
            $('#me_fixturewhs_pno_1').val('');
            $('#me_fixturewhs_pversion_1').val('');
            $('#me_fixturewhs_pdesc_1').val('');
            me_fixturewhs_get_cmb_wo_filter(fixture_sn);
        }
    });

    $('#me_fixturewhs_btnconfirm_2').click(function(){
        var fixture_sn = $('#me_fixturewhs_fixturesn_2').val().trim();
        var line = $('#me_fixturewhs_line_1').val();
        var station = $('#me_fixturewhs_station_1').val();
        var wo = $('#me_fixturewhs_wo_1').val();
        var loan_emp = $('#me_fixturewhs_loan_empno_1').val().toUpperCase();
        var deliver_emp = sessionStorage.getItem("EMP_NO").trim();

        if (fixture_sn === '' || line === '' || station === '' || wo === '' || loan_emp === '') {
            me_fixturewhs_show_message("Error", "PLEASE ENTER FULL DATA.", "#EF5350", "error");
        }
        else {
            me_fixturewhs_distribute_fixture(fixture_sn, line, station, wo, loan_emp, deliver_emp);
        }
    });

    //#endregion ---------------- End: Distribute fixture ----------------


    //#region ---------------- Begin: Return fixture ----------------

    $('#me_fixturewhs_btn_return_fixture').click(function(){
        me_fixturewhs_init_return_fixture();
    });

    $('#me_fixturewhs_btnconfirm_3').click(function(){
        var fixture_sn = $('#me_fixturewhs_fixturesn_3').val().trim();
        var return_emp = $('#me_fixturewhs_return_empno_1').val().toUpperCase();
        var receive_emp = sessionStorage.getItem("EMP_NO").trim();

        if (fixture_sn === '' || return_emp === '') {
            me_fixturewhs_show_message("Error", "PLEASE ENTER FULL DATA.", "#EF5350", "error");
        }
        else {
            me_fixturewhs_return_fixture(fixture_sn, return_emp, receive_emp);
        }
    });

    //#endregion ---------------- End: Return fixture ----------------


    //#region ---------------- Begin: Defect fixture ----------------

    $('#me_fixturewhs_btn_defect_fixture').click(function(){
        me_fixturewhs_init_defect_fixture();
        me_fixturewhs_get_cmb_defect_type();
    });

    $('#me_fixturewhs_duty_area').change(function(event){
        var duty_area = $('#me_fixturewhs_duty_area').val();
        $('#me_fixturewhs_duty_location option').remove();
        if (duty_area === 'line') {
            me_fixturewhs_get_duty_location();
        }
        else if (duty_area === 'toolroom'){
            $('#me_fixturewhs_duty_location').append('<option value="TOOLROOM">TOOLROOM</option>');
        }
        else if (duty_area === 'pe'){
            $('#me_fixturewhs_duty_location').append('<option value="PE">PE</option>');
        }
    });

    $('#me_fixturewhs_defect_type').change(function(event){
        var defect_type = $('#me_fixturewhs_defect_type').val();
        if (defect_type !== '') {
            me_fixturewhs_get_cmb_defect_code(defect_type);
        }
        else {
            $('#me_fixturewhs_defect_code option').remove();
        }
    });

    $('#me_fixturewhs_btnconfirm_6').click(function(){
        var fixture_sn = $('#me_fixturewhs_fixturesn_6').val().trim();
        var duty_area = $('#me_fixturewhs_duty_area').val();
        var duty_location = $('#me_fixturewhs_duty_location').val();
        var duty_emp = $('#me_fixturewhs_duty_empno').val().toUpperCase();
        var defect_code = $('#me_fixturewhs_defect_code').val()
        var emp_no = sessionStorage.getItem("EMP_NO").trim();

        if (fixture_sn === '' || duty_area === '' || duty_location === '' || duty_emp === '' || defect_code === '') {
            me_fixturewhs_show_message("Error", "PLEASE ENTER FULL DATA.", "#EF5350", "error");
        }
        else {
            me_fixturewhs_defect_fixture(fixture_sn, duty_area, duty_location, duty_emp, defect_code, emp_no);
        }
    });

    //#endregion ---------------- End: Defect fixture ----------------
});

//#region ---------------- Begin: General functions ----------------

function me_fixturewhs_show_message(title, text, color, type) {
    swal({
        title: title,
        text: text,
        confirmButtonColor: color,
        type: type
    });
}

function me_fixturewhs_reset_data_table() {
    $('#me_fixturewhs_div_data_table').html('<table id="me_fixturewhs_data_table" class="table datatable-basic datatable-button-init-basic table-bordered table-striped table-hover"></table>');
}

function me_fixturewhs_get_list_fixture() {
    data_input = {
        'IN_DB': me_fixturewhs_in_dp,
        'IN_SP': me_fixturewhs_in_sp,
        'IN_EVENT': 'GET_FIXTURE_LIST_DATA',
        'IN_DATA': '{}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    show_datagrid(dt, '#me_fixturewhs_data_table', script_input);
                }
                else {
                    me_fixturewhs_show_message("Error", "NO FIXTURE DATA", "#EF5350", "error")
                }
            } else {
                me_fixturewhs_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            me_fixturewhs_show_message("Call API Fail", error, "#EF5350", "error")
        });
}

//#endregion ---------------- End: General functions ----------------


//#region ---------------- Begin: Receive fixture ----------------

function me_fixturewhs_init_receive_fixture() {
    $('#me_fixturewhs_mfr_sn_1 option').remove();
    $('#me_fixturewhs_location_1').val('');
    $('#me_fixturewhs_fixturesn_1').val('');
    $('#me_fixturewhs_fixturesn_1').prop('readonly', true);
}

function me_fixturewhs_get_cmb_mfr() {
    data_input = {
        'IN_DB': me_fixturewhs_in_dp,
        'IN_SP': me_fixturewhs_in_sp,
        'IN_EVENT': 'GET_CMB_MFR',
        'IN_DATA': '{}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    $('#me_fixturewhs_mfr_sn_1 option').remove();
                    $('#me_fixturewhs_mfr_sn_1').append('<option value="">Choose MFR_SN</option>');
                    dt.forEach(element => {
                        $('#me_fixturewhs_mfr_sn_1').append('<option value="'+element.MFR_SN+'">'+element.MFR_SN+'</option>');
                    });
                }
                else {
                    $('#me_fixturewhs_mfr_sn_1 option').remove();
                    $('#me_fixturewhs_mfr_sn_1').append('<option value="">NO MFR_SN DATA</option>');
                }
            } else {
                me_fixturewhs_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            me_fixturewhs_show_message("Call API Fail", error, "#EF5350", "error")
        });
}

function me_fixturewhs_make_new_fixturesn(mfr_sn, location) {
    data_input = {
        'IN_DB': me_fixturewhs_in_dp,
        'IN_SP': me_fixturewhs_in_sp,
        'IN_EVENT': 'MAKE_NEW_FIXTURESN',
        'IN_DATA': '{"MFR_SN": "' + mfr_sn + '", "LOCATION": "' + location + '"}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    $('#me_fixturewhs_fixturesn_1').val(dt[0].FIXTURE_SN);
                }
            } else {
                me_fixturewhs_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            me_fixturewhs_show_message("Call API Fail", error, "#EF5350", "error")
        });
}

function me_fixturewhs_receive_fixture(mfr_sn, location, fixture_sn, emp_no) {
    data_input = {
        'IN_DB': me_fixturewhs_in_dp,
        'IN_SP': me_fixturewhs_in_sp,
        'IN_EVENT': 'RECEIVE_FIXTURE',
        'IN_DATA': '{"MFR_SN": "' + mfr_sn + '", "LOCATION": "' + location + '", "FIXTURE_SN": "' + fixture_sn + '", "EMP_NO": "' + emp_no + '"}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    me_fixturewhs_reset_data_table();
                    me_fixturewhs_get_list_fixture();
                    me_fixturewhs_init_receive_fixture();
                    me_fixturewhs_get_cmb_mfr();
                    me_fixturewhs_show_message("SUCCESS", "RECEIVE FIXTURE SUCCESSFULLY.", "green", "success");
                }
            } else {
                me_fixturewhs_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            me_fixturewhs_show_message("Call API Fail", error, "#EF5350", "error")
        });
}

//#endregion ---------------- End: Receive fixture ----------------


//#region ---------------- Begin: Distribute fixture ----------------

function me_fixturewhs_init_distribute_fixture() {
    $('#me_fixturewhs_fixturesn_2').val('');
    $('#me_fixturewhs_line_1 option').remove();
    $('#me_fixturewhs_station_1 option').remove();
    $('#me_fixturewhs_wo_1 option').remove();
    $('#me_fixturewhs_loan_empno_1').val('');
    $('#me_fixturewhs_pno_1').val('');
    $('#me_fixturewhs_pversion_1').val('');
    $('#me_fixturewhs_pdesc_1').val('');
    $('#me_fixturewhs_pno_1').prop('readonly', true);
    $('#me_fixturewhs_pversion_1').prop('readonly', true);
    $('#me_fixturewhs_pdesc_1').prop('readonly', true);
    $(".select-single-tags").select2({
        tags: true
    });
}

function me_fixturewhs_get_cmb_line() {
    data_input = {
        'IN_DB': me_fixturewhs_in_dp,
        'IN_SP': me_fixturewhs_in_sp,
        'IN_EVENT': 'GET_CMB_LINE',
        'IN_DATA': '{}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    $('#me_fixturewhs_line_1 option').remove();
                    $('#me_fixturewhs_line_1').append('<option value="">Choose LINE</option>');
                    dt.forEach(element => {
                        $('#me_fixturewhs_line_1').append('<option value="'+element.LINE_NAME+'">'+element.LINE_NAME+'</option>');
                    });
                }
                else {
                    $('#me_fixturewhs_line_1 option').remove();
                    $('#me_fixturewhs_line_1').append('<option value="">NO LINE_NAME DATA</option>');
                }
            } else {
                me_fixturewhs_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            me_fixturewhs_show_message("Call API Fail", error, "#EF5350", "error")
        });
}

function me_fixturewhs_get_cmb_wo() {
    data_input = {
        'IN_DB': me_fixturewhs_in_dp,
        'IN_SP': me_fixturewhs_in_sp,
        'IN_EVENT': 'GET_CMB_WO',
        'IN_DATA': '{}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    $('#me_fixturewhs_wo_1 option').remove();
                    let optionsHtml = '<option value="">Choose WO</option>';
                    dt.forEach(element => {
                        optionsHtml += `<option value="${element.WO}">${element.WO}</option>`;
                    });
                    $('#me_fixturewhs_wo_1').html(optionsHtml);
                }
                else {
                    $('#me_fixturewhs_wo_1 option').remove();
                    $('#me_fixturewhs_wo_1').append('<option value="">NO WO DATA</option>');
                }
            } else {
                me_fixturewhs_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            me_fixturewhs_show_message("Call API Fail", error, "#EF5350", "error")
        });
}

function me_fixturewhs_get_cmb_station(line_name) {
    data_input = {
        'IN_DB': me_fixturewhs_in_dp,
        'IN_SP': me_fixturewhs_in_sp,
        'IN_EVENT': 'GET_CMB_STATION',
        'IN_DATA': '{"LINE_NAME": "' + line_name + '"}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    $('#me_fixturewhs_station_1 option').remove();
                    $('#me_fixturewhs_station_1').append('<option value="">Choose STATION</option>');
                    dt.forEach(element => {
                        $('#me_fixturewhs_station_1').append('<option value="'+element.STATION_NAME+'">'+element.STATION_NAME+'</option>');
                    });
                }
                else {
                    $('#me_fixturewhs_station_1 option').remove();
                    $('#me_fixturewhs_station_1').append('<option value="">NO STATION DATA</option>');
                }
            } else {
                me_fixturewhs_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            me_fixturewhs_show_message("Call API Fail", error, "#EF5350", "error")
        });
}

function me_fixturewhs_get_product_data(wo) {
    data_input = {
        'IN_DB': me_fixturewhs_in_dp,
        'IN_SP': me_fixturewhs_in_sp,
        'IN_EVENT': 'GET_PRODUCT_DATA',
        'IN_DATA': '{"WO": "' + wo + '"}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    $('#me_fixturewhs_pno_1').val(dt[0].P_NO);
                    $('#me_fixturewhs_pversion_1').val(dt[0].P_VERSION);
                    $('#me_fixturewhs_pdesc_1').val(dt[0].P_DESC);
                }
            } else {
                me_fixturewhs_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            me_fixturewhs_show_message("Call API Fail", error, "#EF5350", "error")
        });
}

function me_fixturewhs_get_cmb_wo_filter(fixture_sn) {
    data_input = {
        'IN_DB': me_fixturewhs_in_dp,
        'IN_SP': me_fixturewhs_in_sp,
        'IN_EVENT': 'GET_CMB_WO_FILTER',
        'IN_DATA': '{"FIXTURE_SN": "' + fixture_sn + '"}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    $('#me_fixturewhs_wo_1 option').remove();
                    $('#me_fixturewhs_wo_1').append('<option value="">Choose WO</option>');
                    dt.forEach(element => {
                        $('#me_fixturewhs_wo_1').append('<option value="'+element.WO+'">'+element.WO+'</option>');
                    });
                }
                else {
                    $('#me_fixturewhs_wo_1 option').remove();
                    $('#me_fixturewhs_wo_1').append('<option value="">NO WO DATA</option>');
                }
            } else {
                me_fixturewhs_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            me_fixturewhs_show_message("Call API Fail", error, "#EF5350", "error")
        });
}

function me_fixturewhs_distribute_fixture(fixture_sn, line, station, wo, loan_emp, deliver_emp) {
    data_input = {
        'IN_DB': me_fixturewhs_in_dp,
        'IN_SP': me_fixturewhs_in_sp,
        'IN_EVENT': 'DISTRIBUTE_FIXTURE',
        'IN_DATA': '{"FIXTURE_SN": "' + fixture_sn + '", "LINE_NAME": "' + line + '", "STATION_NAME": "' + station + '", "WO": "' + wo + '", "LOAN_EMP": "' + loan_emp + '", "DELIVER_EMP": "' + deliver_emp + '"}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    me_fixturewhs_reset_data_table();
                    me_fixturewhs_get_list_fixture();
                    me_fixturewhs_init_distribute_fixture();
                    me_fixturewhs_get_cmb_line();
                    me_fixturewhs_show_message("SUCCESS", "DISTRIBUTE FIXTURE SUCCESSFULLY.", "green", "success");
                }
            } else {
                me_fixturewhs_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            me_fixturewhs_show_message("Call API Fail", error, "#EF5350", "error")
        });
}

//#endregion ---------------- End: Distribute fixture ----------------


//#region ---------------- Begin: Return fixture ----------------

function me_fixturewhs_init_return_fixture() {
    $('#me_fixturewhs_fixturesn_3').val('');
    $('#me_fixturewhs_return_empno_1').val('');
}

function me_fixturewhs_return_fixture(fixture_sn, return_emp, receive_emp) {
    data_input = {
        'IN_DB': me_fixturewhs_in_dp,
        'IN_SP': me_fixturewhs_in_sp,
        'IN_EVENT': 'RETURN_FIXTURE',
        'IN_DATA': '{"FIXTURE_SN": "' + fixture_sn + '", "RETURN_EMP": "' + return_emp + '", "RECEIVE_EMP": "' + receive_emp + '"}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    me_fixturewhs_reset_data_table();
                    me_fixturewhs_get_list_fixture();
                    me_fixturewhs_init_return_fixture();
                    me_fixturewhs_show_message("SUCCESS", "RETURN FIXTURE SUCCESSFULLY.", "green", "success");
                }
            } else {
                me_fixturewhs_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            me_fixturewhs_show_message("Call API Fail", error, "#EF5350", "error")
        });
}

//#endregion ---------------- End: Return fixture ----------------


//#region ---------------- Begin: Defect fixture ----------------

function me_fixturewhs_init_defect_fixture() {
    $('#me_fixturewhs_fixturesn_6').val('');
    $('#me_fixturewhs_duty_area').val('');
    $('#me_fixturewhs_duty_location option').remove();
    $('#me_fixturewhs_duty_empno').val('');
    $('#me_fixturewhs_defect_type option').remove();
    $('#me_fixturewhs_defect_code option').remove();
}

function me_fixturewhs_get_cmb_defect_type() {
    data_input = {
        'IN_DB': me_fixturewhs_in_dp,
        'IN_SP': me_fixturewhs_in_sp,
        'IN_EVENT': 'GET_CMB_DEFECT_TYPE',
        'IN_DATA': '{}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    $('#me_fixturewhs_defect_type option').remove();
                    $('#me_fixturewhs_defect_type').append('<option value="">Choose defect type</option>');
                    dt.forEach(element => {
                        $('#me_fixturewhs_defect_type').append('<option value="'+element.DEFECT_TYPE_CODE+'">' + element.DEFECT_TYPE_CODE + ' (' + element.DEFECT_TYPE_DESC + ') </option>');
                    });
                }
                else {
                    $('#me_fixturewhs_defect_type option').remove();
                    $('#me_fixturewhs_defect_type').append('<option value="">NO DEFECT_TYPE_CODE DATA</option>');
                }
            } else {
                me_fixturewhs_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            me_fixturewhs_show_message("Call API Fail", error, "#EF5350", "error")
        });
}

function me_fixturewhs_get_cmb_defect_code(defect_type) {
    data_input = {
        'IN_DB': me_fixturewhs_in_dp,
        'IN_SP': me_fixturewhs_in_sp,
        'IN_EVENT': 'GET_CMB_DEFECT_CODE',
        'IN_DATA': '{"DEFECT_TYPE_CODE": "' + defect_type + '"}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    $('#me_fixturewhs_defect_code option').remove();
                    $('#me_fixturewhs_defect_code').append('<option value="">Choose defect code</option>');
                    dt.forEach(element => {
                        $('#me_fixturewhs_defect_code').append('<option value="'+element.DEFECT_CODE+'">' + element.DEFECT_CODE + ' (' + element.DEFECT_DESC + ') </option>');
                    });
                }
                else {
                    $('#me_fixturewhs_defect_code option').remove();
                    $('#me_fixturewhs_defect_code').append('<option value="">NO DEFECT_CODE DATA</option>');
                }
            } else {
                me_fixturewhs_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            me_fixturewhs_show_message("Call API Fail", error, "#EF5350", "error")
        });
}

function me_fixturewhs_get_duty_location() {
    data_input = {
        'IN_DB': me_fixturewhs_in_dp,
        'IN_SP': me_fixturewhs_in_sp,
        'IN_EVENT': 'GET_CMB_DUTY_LOCATION',
        'IN_DATA': '{}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    $('#me_fixturewhs_duty_location option').remove();
                    $('#me_fixturewhs_duty_location').append('<option value="">Choose location</option>');
                    dt.forEach(element => {
                        $('#me_fixturewhs_duty_location').append('<option value="'+element.STATION_NAME+'">'+element.STATION_NAME+'</option>');
                    });
                }
                else {
                    $('#me_fixturewhs_duty_location option').remove();
                    $('#me_fixturewhs_duty_location').append('<option value="">NO STATION_NAME DATA</option>');
                }
            } else {
                me_fixturewhs_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            me_fixturewhs_show_message("Call API Fail", error, "#EF5350", "error")
        });
}

function me_fixturewhs_defect_fixture(fixture_sn, duty_area, duty_location, duty_emp, defect_code, emp_no) {
    data_input = {
        'IN_DB': me_fixturewhs_in_dp,
        'IN_SP': me_fixturewhs_in_sp,
        'IN_EVENT': 'DEFECT_FIXTURE',
        'IN_DATA': '{"FIXTURE_SN": "' + fixture_sn + 
        '", "DUTY_AREA": "' + duty_area + 
        '", "DUTY_LOCATION": "' + duty_location + 
        '", "DUTY_EMP": "' + duty_emp + 
        '", "DEFECT_CODE": "' + defect_code +
        '", "EMP_NO": "' + emp_no +
        '"}'
    }
    
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    me_fixturewhs_reset_data_table();
                    me_fixturewhs_get_list_fixture();
                    me_fixturewhs_init_defect_fixture();
                    me_fixturewhs_get_cmb_defect_type();
                    me_fixturewhs_show_message("SUCCESS", "DEFECT FIXTURE SUCCESSFULLY.", "green", "success");
                }
            } else {
                me_fixturewhs_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            me_fixturewhs_show_message("Call API Fail", error, "#EF5350", "error")
        });
}

//#endregion ---------------- End: Defect fixture ----------------