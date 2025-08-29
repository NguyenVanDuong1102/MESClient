me_stencilwhs_in_dp = sessionStorage.getItem("DB_NAME");
me_stencilwhs_in_sp = "MES1.MES_ME_STENCILWHS";

var script_input = '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';

$(function(){
    me_stencilwhs_get_list_stencil();

    $('#me_stencilwhs_btn_refresh').click(function(){
        me_stencilwhs_reset_data_table();
        me_stencilwhs_get_list_stencil();
    });

    //#region ---------------- Begin: Receive stencil ----------------
    $('#me_stencilwhs_btn_receive_stencil').click(function(){
        me_stencilwhs_init_receive_stencil();
        me_stencilwhs_get_cmb_mfr();
    });

    $('#me_stencilwhs_mfr_sn_1').on('change keyup', function(){
        $('#me_stencilwhs_stencilsn_1').val('');
    });

    $('#me_stencilwhs_location_1').on('input', function(){
        $('#me_stencilwhs_stencilsn_1').val('');
    });

    $('#me_stencilwhs_location_1').keypress(function(event){
        if (event.which === 13){
            var mfr_sn = $('#me_stencilwhs_mfr_sn_1').val();
            var location = $('#me_stencilwhs_location_1').val();

            if (mfr_sn === '' || location === '') {
                me_stencilwhs_show_message("Error", "PLEASE ENTER FULL DATA.", "#EF5350", "error");
            }
            else {
                if (location.length < 4) {
                    me_stencilwhs_show_message("Error", "LOCATION LENGTH < 4. PLEASE CHECK.", "#EF5350", "error");
                }
                else {
                    me_stencilwhs_make_new_stencilsn(mfr_sn, location);
                }
            }
        }
    });

    $('#me_stencilwhs_btnconfirm_1').click(function(){
        var mfr_sn = $('#me_stencilwhs_mfr_sn_1').val();
        var location = $('#me_stencilwhs_location_1').val();
        var stencil_sn = $('#me_stencilwhs_stencilsn_1').val().trim();
        var emp_no = sessionStorage.getItem("EMP_NO").trim();

        if (mfr_sn === '' || location === '' || stencil_sn === '') {
            me_stencilwhs_show_message("Error", "PLEASE ENTER FULL DATA.", "#EF5350", "error");
        }
        else {
            me_stencilwhs_receive_stencil(mfr_sn, location, stencil_sn, emp_no);
        }
    });
    //#endregion ---------------- End: Receive stencil ----------------


    //#region ---------------- Begin: Distribute stencil ----------------
    $('#me_stencilwhs_btn_distribute_stencil').click(function(){
        me_stencilwhs_init_distribute_stencil();
        me_stencilwhs_get_cmb_line();
        me_stencilwhs_get_cmb_wo();
    });

    $('#me_stencilwhs_line_1').change(function(event){
        var line_name = $('#me_stencilwhs_line_1').val();
        me_stencilwhs_get_cmb_station(line_name);
    });

    $('#me_stencilwhs_wo_1').change(function(event){
        var wo = $('#me_stencilwhs_wo_1').val();
        $('#me_stencilwhs_pno_1').val('');
        $('#me_stencilwhs_pversion_1').val('');
        $('#me_stencilwhs_pdesc_1').val('');
        if (wo !== '') {
            me_stencilwhs_get_product_data(wo);
        }
    });

    $('#me_stencilwhs_stencilsn_2').keypress(function(event){
        if (event.which === 13){
            var stencil_sn = $('#me_stencilwhs_stencilsn_2').val().trim();
            $('#me_stencilwhs_pno_1').val('');
            $('#me_stencilwhs_pversion_1').val('');
            $('#me_stencilwhs_pdesc_1').val('');
            me_stencilwhs_get_cmb_wo_filter(stencil_sn);
        }
    });

    $('#me_stencilwhs_btnconfirm_2').click(function(){
        var stencil_sn = $('#me_stencilwhs_stencilsn_2').val().trim();
        var line = $('#me_stencilwhs_line_1').val();
        var station = $('#me_stencilwhs_station_1').val();
        var wo = $('#me_stencilwhs_wo_1').val();
        var loan_emp = $('#me_stencilwhs_loan_empno_1').val().toUpperCase();
        var deliver_emp = sessionStorage.getItem("EMP_NO").trim();

        if (stencil_sn === '' || line === '' || station === '' || wo === '' || loan_emp === '') {
            me_stencilwhs_show_message("Error", "PLEASE ENTER FULL DATA.", "#EF5350", "error");
        }
        else {
            me_stencilwhs_distribute_stencil(stencil_sn, line, station, wo, loan_emp, deliver_emp);
        }
    });

    //#endregion ---------------- End: Distribute stencil ----------------


    //#region ---------------- Begin: Return stencil ----------------

    $('#me_stencilwhs_btn_return_stencil').click(function(){
        me_stencilwhs_init_return_stencil();
    });

    $('#me_stencilwhs_btnconfirm_3').click(function(){
        var stencil_sn = $('#me_stencilwhs_stencilsn_3').val().trim();
        var return_emp = $('#me_stencilwhs_return_empno_1').val().toUpperCase();
        var receive_emp = sessionStorage.getItem("EMP_NO").trim();

        if (stencil_sn === '' || return_emp === '') {
            me_stencilwhs_show_message("Error", "PLEASE ENTER FULL DATA.", "#EF5350", "error");
        }
        else {
            me_stencilwhs_return_stencil(stencil_sn, return_emp, receive_emp);
        }
    });

    //#endregion ---------------- End: Return stencil ----------------


    //#region ---------------- Begin: Start wash stencil ----------------

    $('#me_stencilwhs_btn_start_wash_stencil').click(function(){
        me_stencilwhs_init_start_wash_stencil();
    });

    $('#me_stencilwhs_btnconfirm_4').click(function(){
        var stencil_sn = $('#me_stencilwhs_stencilsn_4').val().trim();
        var send_emp = $('#me_stencilwhs_send_empno_1').val().toUpperCase();
        var action = $('#me_stencilwhs_action_1').val();
        var emp_no = sessionStorage.getItem("EMP_NO").trim();

        if (stencil_sn === '' || send_emp === '' || action === '') {
            me_stencilwhs_show_message("Error", "PLEASE ENTER FULL DATA.", "#EF5350", "error");
        }
        else {
            me_stencilwhs_start_wash_stencil(stencil_sn, send_emp, action, emp_no);
        }
    });

    //#endregion ---------------- End: Start wash stencil ----------------


    //#region ---------------- Begin: End wash stencil ----------------

    $('#me_stencilwhs_btn_end_wash_stencil').click(function(){
        me_stencilwhs_init_end_wash_stencil();
    });

    $('#me_stencilwhs_btnconfirm_5').click(function(){
        var stencil_sn = $('#me_stencilwhs_stencilsn_5').val().trim();
        var tension_1 = $('#me_stencilwhs_tension_1').val();
        var tension_2 = $('#me_stencilwhs_tension_2').val();
        var tension_3 = $('#me_stencilwhs_tension_3').val();
        var tension_4 = $('#me_stencilwhs_tension_4').val();
        var tension_5 = $('#me_stencilwhs_tension_5').val();
        var tension_6 = $('#me_stencilwhs_tension_6').val();
        var tension_7 = $('#me_stencilwhs_tension_7').val();
        var tension_8 = $('#me_stencilwhs_tension_8').val();
        var send_emp = $('#me_stencilwhs_empno_1').val().toUpperCase();
        var password = $('#me_stencilwhs_password_1').val();
        var emp_no = sessionStorage.getItem("EMP_NO").trim();

        if (stencil_sn === '' || tension_1 === '' || tension_2 === '' || tension_3 === '' || tension_4 === ''
        || tension_5 === '' || tension_6 === '' || tension_7 === '' || tension_8 === '' || send_emp === '' || password === ''){
            me_stencilwhs_show_message("Error", "PLEASE ENTER FULL DATA.", "#EF5350", "error");
        }
        else {
            if ($.isNumeric(tension_1) && $.isNumeric(tension_2) && $.isNumeric(tension_3) && $.isNumeric(tension_4) && $.isNumeric(tension_5) && $.isNumeric(tension_6) && $.isNumeric(tension_7) && $.isNumeric(tension_8)) {
                me_stencilwhs_end_wash_stencil(stencil_sn, tension_1, tension_2, tension_3, tension_4, tension_5, tension_6, tension_7, tension_8, send_emp, password, emp_no);
            }
            else {
                me_stencilwhs_show_message("Error", "TENSION DATA IS NOT A NUMBER.", "#EF5350", "error");
            }
        }
    });

    //#endregion ---------------- End: End wash stencil ----------------


    //#region ---------------- Begin: Defect stencil ----------------

    $('#me_stencilwhs_btn_defect_stencil').click(function(){
        me_stencilwhs_init_defect_stencil();
        me_stencilwhs_get_cmb_defect_type();
    });

    $('#me_stencilwhs_duty_area').change(function(event){
        var duty_area = $('#me_stencilwhs_duty_area').val();
        $('#me_stencilwhs_duty_location option').remove();
        if (duty_area === 'line') {
            me_stencilwhs_get_duty_location();
        }
        else if (duty_area === 'toolroom'){
            $('#me_stencilwhs_duty_location').append('<option value="TOOLROOM">TOOLROOM</option>');
        }
        else if (duty_area === 'pe'){
            $('#me_stencilwhs_duty_location').append('<option value="PE">PE</option>');
        }
    });

    $('#me_stencilwhs_defect_type').change(function(event){
        var defect_type = $('#me_stencilwhs_defect_type').val();
        if (defect_type !== '') {
            me_stencilwhs_get_cmb_defect_code(defect_type);
        }
        else {
            $('#me_stencilwhs_defect_code option').remove();
        }
    });

    $('#me_stencilwhs_btnconfirm_6').click(function(){
        var stencil_sn = $('#me_stencilwhs_stencilsn_6').val().trim();
        var duty_area = $('#me_stencilwhs_duty_area').val();
        var duty_location = $('#me_stencilwhs_duty_location').val();
        var duty_emp = $('#me_stencilwhs_duty_empno').val().toUpperCase();;
        var defect_code = $('#me_stencilwhs_defect_code').val()
        var emp_no = sessionStorage.getItem("EMP_NO").trim();

        if (stencil_sn === '' || duty_area === '' || duty_location === '' || duty_emp === '' || defect_code === '') {
            me_stencilwhs_show_message("Error", "PLEASE ENTER FULL DATA.", "#EF5350", "error");
        }
        else {
            me_stencilwhs_defect_stencil(stencil_sn, duty_area, duty_location, duty_emp, defect_code, emp_no);
        }
    });

    //#endregion ---------------- End: Defect stencil ----------------
});

//#region ---------------- Begin: General functions ----------------

function me_stencilwhs_show_message(title, text, color, type) {
    swal({
        title: title,
        text: text,
        confirmButtonColor: color,
        type: type
    });
}

function me_stencilwhs_reset_data_table() {
    $('#me_stencilwhs_div_data_table').html('<table id="me_stencilwhs_data_table" class="table datatable-basic datatable-button-init-basic table-bordered table-striped table-hover"></table>');
}

function me_stencilwhs_get_list_stencil() {
    data_input = {
        'IN_DB': me_stencilwhs_in_dp,
        'IN_SP': me_stencilwhs_in_sp,
        'IN_EVENT': 'GET_STENCIL_LIST_DATA',
        'IN_DATA': '{}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    show_datagrid(dt, '#me_stencilwhs_data_table', script_input);
                }
                else {
                    me_stencilwhs_show_message("Error", "NO STENCIL DATA", "#EF5350", "error")
                }
            } else {
                me_stencilwhs_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            me_stencilwhs_show_message("Call API Fail", error, "#EF5350", "error")
        });
}

//#endregion ---------------- End: General functions ----------------


//#region ---------------- Begin: Receive stencil ----------------

function me_stencilwhs_init_receive_stencil() {
    $('#me_stencilwhs_mfr_sn_1 option').remove();
    $('#me_stencilwhs_location_1').val('');
    $('#me_stencilwhs_stencilsn_1').val('');
    $('#me_stencilwhs_stencilsn_1').prop('readonly', true);
}

function me_stencilwhs_get_cmb_mfr() {
    data_input = {
        'IN_DB': me_stencilwhs_in_dp,
        'IN_SP': me_stencilwhs_in_sp,
        'IN_EVENT': 'GET_CMB_MFR',
        'IN_DATA': '{}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    $('#me_stencilwhs_mfr_sn_1 option').remove();
                    $('#me_stencilwhs_mfr_sn_1').append('<option value="">Choose MFR_SN</option>');
                    dt.forEach(element => {
                        $('#me_stencilwhs_mfr_sn_1').append('<option value="'+element.MFR_SN+'">'+element.MFR_SN+'</option>');
                    });
                }
                else {
                    $('#me_stencilwhs_mfr_sn_1 option').remove();
                    $('#me_stencilwhs_mfr_sn_1').append('<option value="">NO MFR_SN DATA</option>');
                }
            } else {
                me_stencilwhs_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            me_stencilwhs_show_message("Call API Fail", error, "#EF5350", "error")
        });
}

function me_stencilwhs_make_new_stencilsn(mfr_sn, location) {
    data_input = {
        'IN_DB': me_stencilwhs_in_dp,
        'IN_SP': me_stencilwhs_in_sp,
        'IN_EVENT': 'MAKE_NEW_STENCILSN',
        'IN_DATA': '{"MFR_SN": "' + mfr_sn + '", "LOCATION": "' + location + '"}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    $('#me_stencilwhs_stencilsn_1').val(dt[0].STENCIL_SN);
                }
            } else {
                me_stencilwhs_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            me_stencilwhs_show_message("Call API Fail", error, "#EF5350", "error")
        });
}

function me_stencilwhs_receive_stencil(mfr_sn, location, stencil_sn, emp_no) {
    data_input = {
        'IN_DB': me_stencilwhs_in_dp,
        'IN_SP': me_stencilwhs_in_sp,
        'IN_EVENT': 'RECEIVE_STENCIL',
        'IN_DATA': '{"MFR_SN": "' + mfr_sn + '", "LOCATION": "' + location + '", "STENCIL_SN": "' + stencil_sn + '", "EMP_NO": "' + emp_no + '"}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    me_stencilwhs_reset_data_table();
                    me_stencilwhs_get_list_stencil();
                    me_stencilwhs_init_receive_stencil();
                    me_stencilwhs_get_cmb_mfr();
                    me_stencilwhs_show_message("SUCCESS", "RECEIVE STENCIL SUCCESSFULLY.", "green", "success");
                }
            } else {
                me_stencilwhs_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            me_stencilwhs_show_message("Call API Fail", error, "#EF5350", "error")
        });
}

//#endregion ---------------- End: Receive stencil ----------------


//#region ---------------- Begin: Distribute stencil ----------------

function me_stencilwhs_init_distribute_stencil() {
    $('#me_stencilwhs_stencilsn_2').val('');
    $('#me_stencilwhs_line_1 option').remove();
    $('#me_stencilwhs_station_1 option').remove();
    $('#me_stencilwhs_wo_1 option').remove();
    $('#me_stencilwhs_loan_empno_1').val('');
    $('#me_stencilwhs_pno_1').val('');
    $('#me_stencilwhs_pversion_1').val('');
    $('#me_stencilwhs_pdesc_1').val('');
    $('#me_stencilwhs_pno_1').prop('readonly', true);
    $('#me_stencilwhs_pversion_1').prop('readonly', true);
    $('#me_stencilwhs_pdesc_1').prop('readonly', true);
    $(".select-single-tags").select2({
        tags: true
    });
}

function me_stencilwhs_get_cmb_line() {
    data_input = {
        'IN_DB': me_stencilwhs_in_dp,
        'IN_SP': me_stencilwhs_in_sp,
        'IN_EVENT': 'GET_CMB_LINE',
        'IN_DATA': '{}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    $('#me_stencilwhs_line_1 option').remove();
                    $('#me_stencilwhs_line_1').append('<option value="">Choose LINE</option>');
                    dt.forEach(element => {
                        $('#me_stencilwhs_line_1').append('<option value="'+element.LINE_NAME+'">'+element.LINE_NAME+'</option>');
                    });
                }
                else {
                    $('#me_stencilwhs_line_1 option').remove();
                    $('#me_stencilwhs_line_1').append('<option value="">NO LINE_NAME DATA</option>');
                }
            } else {
                me_stencilwhs_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            me_stencilwhs_show_message("Call API Fail", error, "#EF5350", "error")
        });
}

function me_stencilwhs_get_cmb_wo() {
    data_input = {
        'IN_DB': me_stencilwhs_in_dp,
        'IN_SP': me_stencilwhs_in_sp,
        'IN_EVENT': 'GET_CMB_WO',
        'IN_DATA': '{}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    $('#me_stencilwhs_wo_1 option').remove();
                    let optionsHtml = '<option value="">Choose WO</option>';
                    dt.forEach(element => {
                        optionsHtml += `<option value="${element.WO}">${element.WO}</option>`;
                    });
                    $('#me_stencilwhs_wo_1').html(optionsHtml);
                }
                else {
                    $('#me_stencilwhs_wo_1 option').remove();
                    $('#me_stencilwhs_wo_1').append('<option value="">NO WO DATA</option>');
                }
            } else {
                me_stencilwhs_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            me_stencilwhs_show_message("Call API Fail", error, "#EF5350", "error")
        });
}

function me_stencilwhs_get_cmb_station(line_name) {
    data_input = {
        'IN_DB': me_stencilwhs_in_dp,
        'IN_SP': me_stencilwhs_in_sp,
        'IN_EVENT': 'GET_CMB_STATION',
        'IN_DATA': '{"LINE_NAME": "' + line_name + '"}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    $('#me_stencilwhs_station_1 option').remove();
                    $('#me_stencilwhs_station_1').append('<option value="">Choose STATION</option>');
                    dt.forEach(element => {
                        $('#me_stencilwhs_station_1').append('<option value="'+element.STATION_NAME+'">'+element.STATION_NAME+'</option>');
                    });
                }
                else {
                    $('#me_stencilwhs_station_1 option').remove();
                    $('#me_stencilwhs_station_1').append('<option value="">NO STATION DATA</option>');
                }
            } else {
                me_stencilwhs_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            me_stencilwhs_show_message("Call API Fail", error, "#EF5350", "error")
        });
}

function me_stencilwhs_get_product_data(wo) {
    data_input = {
        'IN_DB': me_stencilwhs_in_dp,
        'IN_SP': me_stencilwhs_in_sp,
        'IN_EVENT': 'GET_PRODUCT_DATA',
        'IN_DATA': '{"WO": "' + wo + '"}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    $('#me_stencilwhs_pno_1').val(dt[0].P_NO);
                    $('#me_stencilwhs_pversion_1').val(dt[0].P_VERSION);
                    $('#me_stencilwhs_pdesc_1').val(dt[0].P_DESC);
                }
            } else {
                me_stencilwhs_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            me_stencilwhs_show_message("Call API Fail", error, "#EF5350", "error")
        });
}

function me_stencilwhs_get_cmb_wo_filter(stencil_sn) {
    data_input = {
        'IN_DB': me_stencilwhs_in_dp,
        'IN_SP': me_stencilwhs_in_sp,
        'IN_EVENT': 'GET_CMB_WO_FILTER',
        'IN_DATA': '{"STENCIL_SN": "' + stencil_sn + '"}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    $('#me_stencilwhs_wo_1 option').remove();
                    $('#me_stencilwhs_wo_1').append('<option value="">Choose WO</option>');
                    dt.forEach(element => {
                        $('#me_stencilwhs_wo_1').append('<option value="'+element.WO+'">'+element.WO+'</option>');
                    });
                }
                else {
                    $('#me_stencilwhs_wo_1 option').remove();
                    $('#me_stencilwhs_wo_1').append('<option value="">NO WO DATA</option>');
                }
            } else {
                me_stencilwhs_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            me_stencilwhs_show_message("Call API Fail", error, "#EF5350", "error")
        });
}

function me_stencilwhs_distribute_stencil(stencil_sn, line, station, wo, loan_emp, deliver_emp) {
    data_input = {
        'IN_DB': me_stencilwhs_in_dp,
        'IN_SP': me_stencilwhs_in_sp,
        'IN_EVENT': 'DISTRIBUTE_STENCIL',
        'IN_DATA': '{"STENCIL_SN": "' + stencil_sn + '", "LINE_NAME": "' + line + '", "STATION_NAME": "' + station + '", "WO": "' + wo + '", "LOAN_EMP": "' + loan_emp + '", "DELIVER_EMP": "' + deliver_emp + '"}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    me_stencilwhs_reset_data_table();
                    me_stencilwhs_get_list_stencil();
                    me_stencilwhs_init_distribute_stencil();
                    me_stencilwhs_get_cmb_line();
                    me_stencilwhs_show_message("SUCCESS", "DISTRIBUTE STENCIL SUCCESSFULLY.", "green", "success");
                }
            } else {
                me_stencilwhs_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            me_stencilwhs_show_message("Call API Fail", error, "#EF5350", "error")
        });
}

//#endregion ---------------- End: Distribute stencil ----------------


//#region ---------------- Begin: Return stencil ----------------

function me_stencilwhs_init_return_stencil() {
    $('#me_stencilwhs_stencilsn_3').val('');
    $('#me_stencilwhs_return_empno_1').val('');
}

function me_stencilwhs_return_stencil(stencil_sn, return_emp, receive_emp) {
    data_input = {
        'IN_DB': me_stencilwhs_in_dp,
        'IN_SP': me_stencilwhs_in_sp,
        'IN_EVENT': 'RETURN_STENCIL',
        'IN_DATA': '{"STENCIL_SN": "' + stencil_sn + '", "RETURN_EMP": "' + return_emp + '", "RECEIVE_EMP": "' + receive_emp + '"}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    me_stencilwhs_reset_data_table();
                    me_stencilwhs_get_list_stencil();
                    me_stencilwhs_init_return_stencil();
                    me_stencilwhs_show_message("SUCCESS", "RETURN STENCIL SUCCESSFULLY.", "green", "success");
                }
            } else {
                me_stencilwhs_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            me_stencilwhs_show_message("Call API Fail", error, "#EF5350", "error")
        });
}

//#endregion ---------------- End: Return stencil ----------------


//#region ---------------- Begin: Start wash stencil ----------------
function me_stencilwhs_init_start_wash_stencil() {
    $('#me_stencilwhs_stencilsn_4').val('');
    $('#me_stencilwhs_send_empno_1').val('');
    $('#me_stencilwhs_action_1').val('');
}

function me_stencilwhs_start_wash_stencil(stencil_sn, send_emp, action, emp_no) {
    data_input = {
        'IN_DB': me_stencilwhs_in_dp,
        'IN_SP': me_stencilwhs_in_sp,
        'IN_EVENT': 'START_WASH_STENCIL',
        'IN_DATA': '{"STENCIL_SN": "' + stencil_sn + '", "SEND_EMP": "' + send_emp + '", "ACTION": "' + action + '", "EMP_NO": "' + emp_no + '"}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    me_stencilwhs_reset_data_table();
                    me_stencilwhs_get_list_stencil();
                    me_stencilwhs_init_start_wash_stencil();
                    me_stencilwhs_show_message("SUCCESS", "START WASH STENCIL SUCCESSFULLY.", "green", "success");
                }
            } else {
                me_stencilwhs_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            me_stencilwhs_show_message("Call API Fail", error, "#EF5350", "error")
        });
}
//#endregion ---------------- End: Start wash stencil ----------------


//#region ---------------- Begin: End wash stencil ----------------
function me_stencilwhs_init_end_wash_stencil() {
    $('#me_stencilwhs_stencilsn_5').val('');
    $("#me_stencilwhs_stencilsn_5").focus();
    $('#me_stencilwhs_tension_1').val('');
    $('#me_stencilwhs_tension_2').val('');
    $('#me_stencilwhs_tension_3').val('');
    $('#me_stencilwhs_tension_4').val('');
    $('#me_stencilwhs_tension_5').val('');
    $('#me_stencilwhs_tension_6').val('');
    $('#me_stencilwhs_tension_7').val('');
    $('#me_stencilwhs_tension_8').val('');
    $('#me_stencilwhs_empno_1').val('');
    $('#me_stencilwhs_password_1').val('');
}

function me_stencilwhs_end_wash_stencil(stencil_sn, tension_1, tension_2, tension_3, tension_4, tension_5, tension_6, tension_7, tension_8, send_emp, password, emp_no) {
    data_input = {
        'IN_DB': me_stencilwhs_in_dp,
        'IN_SP': me_stencilwhs_in_sp,
        'IN_EVENT': 'END_WASH_STENCIL',
        'IN_DATA': '{"STENCIL_SN": "' + stencil_sn + 
        '", "TENSION1": "' + tension_1 + 
        '", "TENSION2": "' + tension_2 + 
        '", "TENSION3": "' + tension_3 + 
        '", "TENSION4": "' + tension_4 +
        '", "TENSION5": "' + tension_5 +
        '", "TENSION6": "' + tension_6 +
        '", "TENSION7": "' + tension_7 +
        '", "TENSION8": "' + tension_8 +
        '", "SEND_EMP": "' + send_emp +
        '", "PASSWORD": "' + password +
        '", "EMP_NO": "' + emp_no +
        '"}'
    }

    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    me_stencilwhs_reset_data_table();
                    me_stencilwhs_get_list_stencil();
                    me_stencilwhs_init_end_wash_stencil();
                    me_stencilwhs_show_message("SUCCESS", "END WASH STENCIL SUCCESSFULLY.", "green", "success");
                }
            } else {
                me_stencilwhs_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            me_stencilwhs_show_message("Call API Fail", error, "#EF5350", "error")
        });
}

//#endregion ---------------- End: End wash stencil ----------------


//#region ---------------- Begin: Defect stencil ----------------

function me_stencilwhs_init_defect_stencil() {
    $('#me_stencilwhs_stencilsn_6').val('');
    $('#me_stencilwhs_duty_area').val('');
    $('#me_stencilwhs_duty_location option').remove();
    $('#me_stencilwhs_duty_empno').val('');
    $('#me_stencilwhs_defect_type option').remove();
    $('#me_stencilwhs_defect_code option').remove();
}

function me_stencilwhs_get_cmb_defect_type() {
    data_input = {
        'IN_DB': me_stencilwhs_in_dp,
        'IN_SP': me_stencilwhs_in_sp,
        'IN_EVENT': 'GET_CMB_DEFECT_TYPE',
        'IN_DATA': '{}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    $('#me_stencilwhs_defect_type option').remove();
                    $('#me_stencilwhs_defect_type').append('<option value="">Choose defect type</option>');
                    dt.forEach(element => {
                        $('#me_stencilwhs_defect_type').append('<option value="'+element.DEFECT_TYPE_CODE+'">' + element.DEFECT_TYPE_CODE + ' (' + element.DEFECT_TYPE_DESC + ') </option>');
                    });
                }
                else {
                    $('#me_stencilwhs_defect_type option').remove();
                    $('#me_stencilwhs_defect_type').append('<option value="">NO DEFECT_TYPE_CODE DATA</option>');
                }
            } else {
                me_stencilwhs_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            me_stencilwhs_show_message("Call API Fail", error, "#EF5350", "error")
        });
}

function me_stencilwhs_get_cmb_defect_code(defect_type) {
    data_input = {
        'IN_DB': me_stencilwhs_in_dp,
        'IN_SP': me_stencilwhs_in_sp,
        'IN_EVENT': 'GET_CMB_DEFECT_CODE',
        'IN_DATA': '{"DEFECT_TYPE_CODE": "' + defect_type + '"}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    $('#me_stencilwhs_defect_code option').remove();
                    $('#me_stencilwhs_defect_code').append('<option value="">Choose defect code</option>');
                    dt.forEach(element => {
                        $('#me_stencilwhs_defect_code').append('<option value="'+element.DEFECT_CODE+'">' + element.DEFECT_CODE + ' (' + element.DEFECT_DESC + ') </option>');
                    });
                }
                else {
                    $('#me_stencilwhs_defect_code option').remove();
                    $('#me_stencilwhs_defect_code').append('<option value="">NO DEFECT_CODE DATA</option>');
                }
            } else {
                me_stencilwhs_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            me_stencilwhs_show_message("Call API Fail", error, "#EF5350", "error")
        });
}

function me_stencilwhs_get_duty_location() {
    data_input = {
        'IN_DB': me_stencilwhs_in_dp,
        'IN_SP': me_stencilwhs_in_sp,
        'IN_EVENT': 'GET_CMB_DUTY_LOCATION',
        'IN_DATA': '{}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    $('#me_stencilwhs_duty_location option').remove();
                    $('#me_stencilwhs_duty_location').append('<option value="">Choose location</option>');
                    dt.forEach(element => {
                        $('#me_stencilwhs_duty_location').append('<option value="'+element.STATION_NAME+'">'+element.STATION_NAME+'</option>');
                    });
                }
                else {
                    $('#me_stencilwhs_duty_location option').remove();
                    $('#me_stencilwhs_duty_location').append('<option value="">NO STATION_NAME DATA</option>');
                }
            } else {
                me_stencilwhs_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            me_stencilwhs_show_message("Call API Fail", error, "#EF5350", "error")
        });
}

function me_stencilwhs_defect_stencil(stencil_sn, duty_area, duty_location, duty_emp, defect_code, emp_no) {
    data_input = {
        'IN_DB': me_stencilwhs_in_dp,
        'IN_SP': me_stencilwhs_in_sp,
        'IN_EVENT': 'DEFECT_STENCIL',
        'IN_DATA': '{"STENCIL_SN": "' + stencil_sn + 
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
                    me_stencilwhs_reset_data_table();
                    me_stencilwhs_get_list_stencil();
                    me_stencilwhs_init_defect_stencil();
                    me_stencilwhs_get_cmb_defect_type();
                    me_stencilwhs_show_message("SUCCESS", "DEFECT STENCIL SUCCESSFULLY.", "green", "success");
                }
            } else {
                me_stencilwhs_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            me_stencilwhs_show_message("Call API Fail", error, "#EF5350", "error")
        });
}

//#endregion ---------------- End: Defect stencil ----------------