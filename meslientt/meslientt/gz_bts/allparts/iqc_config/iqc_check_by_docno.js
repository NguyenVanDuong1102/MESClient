iqc_check_by_docno_in_db = sessionStorage.getItem("DB_NAME");
iqc_check_by_docno_in_sp = "MES1.IQC_CHECK_BY_DOCNO";

var iqc_check_by_docno_remain_qty;
var iqc_check_by_docno_need_check_qty;
var iqc_check_by_docno_checked_qty;

var script_input = '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';

$(function(){
    //#region ---------------- Begin: Function check ----------------

    iqc_check_by_docno_init_ui();
    $('#iqc_check_by_docno_aql').val('2.5');

    $('#iqc_check_by_docno_trsn').keypress(function(event){
        if (event.which === 13){
            event.preventDefault();
            var tr_sn = $('#iqc_check_by_docno_trsn').val().trim();
            if (tr_sn === '') {
                iqc_check_by_docno_show_message("Error", "PLEASE ENTER TR_SN", "#EF5350", "error")
            }
            else {
                iqc_check_by_docno_get_data(tr_sn)
            }
        }
    });

    // ---------------------- Correct ----------------------
    $('#iqc_check_by_docno_correct_modal').on('shown.bs.modal', function () {
        $(document).on('keydown', function(e) {
            if (e.key === "Enter") {
                iqc_check_by_docno_confirm_correct();
            }
        });
    });

    $('#iqc_check_by_docno_correct_modal').on('hidden.bs.modal', function () {
        $(document).off('keydown');
    });

    $('#iqc_check_by_docno_btn_confirm_correct').click(function () {
        iqc_check_by_docno_confirm_correct();
    });
    // ---------------------- / Correct ----------------------

    // ---------------------- Wrong ----------------------
    $('#iqc_check_by_docno_wrong_modal').on('show.bs.modal', function (event) {
		$('#iqc_check_by_docno_trsn_2').val($('#iqc_check_by_docno_trsn').val().trim());
		$('#iqc_check_by_docno_pn_2').val($('#iqc_check_by_docno_pn').val());
		$('#iqc_check_by_docno_mpn_2').val($('#iqc_check_by_docno_mpn').val());
		$('#iqc_check_by_docno_dc_2').val($('#iqc_check_by_docno_date_code').val());
		$('#iqc_check_by_docno_lc_2').val($('#iqc_check_by_docno_lot_code').val());
		$('#iqc_check_by_docno_qty_2').val($('#iqc_check_by_docno_qty').val());
	});

    $('#iqc_check_by_docno_btnconfirm_wrong').click(function () {
        var old_cust_kp_no = $('#iqc_check_by_docno_pn').val();
        var old_mpn = $('#iqc_check_by_docno_mpn').val();
        var old_date_code = $('#iqc_check_by_docno_date_code').val();
        var old_lot_code = $('#iqc_check_by_docno_lot_code').val();
        var old_qty = $('#iqc_check_by_docno_qty').val();

        var tr_sn = $('#iqc_check_by_docno_trsn_2').val().trim();
        var doc_no = $('#iqc_check_by_docno_doc_no').val();
        var cust_kp_no = $('#iqc_check_by_docno_pn_2').val();
        var mpn = $('#iqc_check_by_docno_mpn_2').val();
        var date_code = $('#iqc_check_by_docno_dc_2').val();
        var lot_code = $('#iqc_check_by_docno_lc_2').val();
        var qty = $('#iqc_check_by_docno_qty_2').val();
        var aql = $('#iqc_check_by_docno_aql').val();
        var flag = 'Y';
        var login_emp = sessionStorage.getItem("EMP_NO").trim();
        var wrong_reason = 'OLD: ' + tr_sn + '; ' + old_cust_kp_no + '; ' + old_mpn + '; ' + old_date_code + '; ' + old_lot_code + '; ' + old_qty;

        if (tr_sn === '' || doc_no === '' || cust_kp_no === '' || mpn === '' || date_code === '' || lot_code === '' || qty === '') {
            iqc_check_by_docno_show_message("Error", "PLEASE ENTER FULL DATA", "#EF5350", "error");
        }
        else {
            if (old_cust_kp_no === cust_kp_no && old_mpn === mpn && old_date_code === date_code && old_lot_code === lot_code && old_qty === qty) {
                iqc_check_by_docno_show_message("Error", "NEW DATA IS THE SAME AS OLD DATA. PLEASE CHECK!", "#EF5350", "error");
            }
            else {
                wrong_reason += ' ==> NEW: ' + tr_sn + '; ' + cust_kp_no + '; ' + mpn + '; ' + date_code + '; ' + lot_code + '; ' + qty;
                iqc_check_by_docno_confirm_wrong(tr_sn, doc_no, cust_kp_no, aql, flag, login_emp, wrong_reason);
            }
        }
    });
    // ---------------------- / Wrong ----------------------

    //#endregion ---------------- End: Function check ----------------


    //#region ---------------- Begin: Function search ----------------
    $('#iqc_check_by_docno_doc_no_search').keypress(function(event){
        if (event.which === 13){
            event.preventDefault();
            var doc_no = $('#iqc_check_by_docno_doc_no_search').val().trim();
            if (doc_no === '') {
                iqc_check_by_docno_show_message("Error", "PLEASE ENTER DOC_NO", "#EF5350", "error")
            }
            else {
                iqc_check_by_docno_search_data(doc_no, '', '', 'SEARCH_BY_DOCNO');
            }
        }
    });

    $('#iqc_check_by_docno_start_date').on('change keyup', function(){
        $('#iqc_check_by_docno_doc_no_search').val('');
    });

    $('#iqc_check_by_docno_end_date').on('change keyup', function(){
        $('#iqc_check_by_docno_doc_no_search').val('');
    });

    $('#iqc_check_by_docno_btn_search').click(function () {
        var doc_no = $('#iqc_check_by_docno_doc_no_search').val().trim();
        var start_date = $('#iqc_check_by_docno_start_date').val();
        var end_date = $('#iqc_check_by_docno_end_date').val();

        if (doc_no !== '') {
            iqc_check_by_docno_search_data(doc_no, '', '', 'SEARCH_BY_DOCNO');
            return;
        }

        if (start_date === '' || end_date === '') {
            iqc_check_by_docno_show_message("Error", "PLEASE ENTER START DATE AND END DATE", "#EF5350", "error")
        }
        else {
            if (start_date > end_date) {
                iqc_check_by_docno_show_message("Error", "START DATE MUST BE < END DATE", "#EF5350", "error")
            }
            else {
                iqc_check_by_docno_search_data('', start_date.replace(/-/g, ''), end_date.replace(/-/g, ''), '');
            }
        }
    });

    $('#iqc_check_by_docno_btn_history_skip_station').click(function () {
        var doc_no = $('#iqc_check_by_docno_doc_no_search').val().trim();
        iqc_check_by_docno_reset_data_table_search();

        if (doc_no == ''){
            doc_no = 'NULL';
        } 
        iqc_check_by_docno_history_skip_station(doc_no);
    });

    //#endregion ---------------- End: Function search ----------------


    //#region ---------------- Begin: Function pass station ----------------
    $('#iqc_check_by_docno_tab3').hide();
    iqc_check_by_docno_check_permission(sessionStorage.getItem("EMP_NO").trim());

    $('#iqc_check_by_docno_doc_no_pass').keypress(function(event){
        if (event.which === 13){
            event.preventDefault();
            iqc_check_by_docno_pass_station();
        }
    });

    $('#iqc_check_by_docno_btn_pass').click(function () {
        iqc_check_by_docno_pass_station();
    });

    //#endregion ---------------- End: Function pass station ----------------
});

//#region ---------------- Begin: General functions ----------------

function iqc_check_by_docno_show_message(title, text, color, type) {
    swal({
        title: title,
        text: text,
        confirmButtonColor: color,
        type: type
    });
}

function iqc_check_by_docno_reset_data_table() {
    $('#iqc_check_by_docno_div_data_table').html('<table id="iqc_check_by_docno_data_table" class="table datatable-basic datatable-button-init-basic table-bordered table-striped table-hover"></table>');
}

function iqc_check_by_docno_reset_data_table_search() {
    $('#iqc_check_by_docno_div_dt_search').html('<table id="iqc_check_by_docno_dt_search" class="table datatable-basic datatable-button-init-basic table-bordered table-striped table-hover"></table>');
}

//#endregion ---------------- End: General functions ----------------


//#region ---------------- Begin: Function check ----------------

function iqc_check_by_docno_init_ui() {
    $('#iqc_check_by_docno_doc_no').val('');
    $('#iqc_check_by_docno_date_code').val('');
    $('#iqc_check_by_docno_lot_code').val('');
    $('#iqc_check_by_docno_pn').val('');
    $('#iqc_check_by_docno_mpn').val('');
    $('#iqc_check_by_docno_qty').val('');
    $('#iqc_check_by_docno_trsn').prop('readonly', false);
    $('#iqc_check_by_docno_trsn').focus();
    $('#iqc_check_by_docno_doc_no').prop('readonly', true);
    $('#iqc_check_by_docno_date_code').prop('readonly', true);
    $('#iqc_check_by_docno_lot_code').prop('readonly', true);
    $('#iqc_check_by_docno_pn').prop('readonly', true);
    $('#iqc_check_by_docno_mpn').prop('readonly', true);
    $('#iqc_check_by_docno_qty').prop('readonly', true);
    $('#iqc_check_by_docno_trsn_2').val('');
    $('#iqc_check_by_docno_pn_2').val('');
    $('#iqc_check_by_docno_mpn_2').val('');
    $('#iqc_check_by_docno_dc_2').val('');
    $('#iqc_check_by_docno_lc_2').val('');
    $('#iqc_check_by_docno_qty_2').val('');
    iqc_check_by_docno_remain_qty = 0;
}

function iqc_check_by_docno_get_data(tr_sn) {
    data_input = {
        'IN_DB': iqc_check_by_docno_in_db,
        'IN_SP': iqc_check_by_docno_in_sp,
        'IN_EVENT': 'GET_DATA',
        'IN_DATA': '{"TR_SN": "' + tr_sn + '"}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    $('#iqc_check_by_docno_doc_no').val(dt[0].DOC_NO);
                    $('#iqc_check_by_docno_pn').val(dt[0].PN);
                    $('#iqc_check_by_docno_mpn').val(dt[0].MPN);
                    $('#iqc_check_by_docno_date_code').val(dt[0].DC);
                    $('#iqc_check_by_docno_lot_code').val(dt[0].LC);
                    $('#iqc_check_by_docno_qty').val(dt[0].QTY);
                    iqc_check_by_docno_load_data_table(tr_sn, dt[0].DOC_NO, dt[0].PN, 'show_action');
                }
            } else {
                iqc_check_by_docno_init_ui();
                iqc_check_by_docno_reset_data_table();
                iqc_check_by_docno_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            iqc_check_by_docno_show_message("Call API Fail", error, "#EF5350", "error")
        });
}

function iqc_check_by_docno_load_data_table(trsn, doc_no, pn, show_flag) {
    data_input = {
        'IN_DB': iqc_check_by_docno_in_db,
        'IN_SP': iqc_check_by_docno_in_sp,
        'IN_EVENT': 'GET_QTY',
        'IN_DATA': '{"DOC_NO": "' + doc_no + '"}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {                    
                    var trsn_qty = dt[0].TR_SN_QTY;
                    var checked_qty = dt[0].CHECKED_QTY;
                    var wrong_qty = dt[0].WRONG_QTY;
                    var aql = $('#iqc_check_by_docno_aql').val();
                    var need_check_qty = needCheckPcs(trsn_qty, aql);

                    if (wrong_qty > 0) {
                        need_check_qty = trsn_qty;
                    }

                    iqc_check_by_docno_need_check_qty = need_check_qty;
                    iqc_check_by_docno_checked_qty = checked_qty;
                    iqc_check_by_docno_remain_qty = need_check_qty - checked_qty;

                    if (iqc_check_by_docno_remain_qty < 0) {
                        iqc_check_by_docno_remain_qty = 0
                    }
                    
                    var data_object = [{
                        "TR_SN": trsn,
                        "DOC_NO": doc_no,
                        "PN": pn,
                        "CHECKED": checked_qty,
                        "NEED_CHECK": need_check_qty,
                        "REMAIN": iqc_check_by_docno_remain_qty
                    }];

                    iqc_check_by_docno_reset_data_table();
                    show_datagrid(data_object, '#iqc_check_by_docno_data_table', '');

                    if (show_flag == 'show_action') {
                        $('#iqc_check_by_docno_data_table thead tr').append('<th class="text-center">ACTIONS</th>');
                        $('#iqc_check_by_docno_data_table tbody tr').append(
                            '<td>' +
                                '<ul class="icons-list" style="text-align: center;">'+
                                    '<li class="text-primary-600"><button id="iqc_check_by_docno_btn_ng" type="button" class="btn btn-danger" data-toggle="modal" data-target="#iqc_check_by_docno_wrong_modal">NG</button></li>'+
                                    '<li class="text-danger-600"><button id="iqc_check_by_docno_btn_ok" type="button" class="btn btn-success" data-toggle="modal" data-target="#iqc_check_by_docno_correct_modal" style="margin-left: 20px;">OK</button></li>'+
                                '</ul>'+
                            '</td>'
                        );
                    }
                }
            } else {
                iqc_check_by_docno_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            iqc_check_by_docno_show_message("Call API Fail", error, "#EF5350", "error")
        });
}

function iqc_check_by_docno_confirm_correct() {
    var tr_sn = $('#iqc_check_by_docno_trsn').val().trim();
    var doc_no = $('#iqc_check_by_docno_doc_no').val();
    var cust_kp_no = $('#iqc_check_by_docno_pn').val();
    var remain_qty = iqc_check_by_docno_remain_qty;
    var aql = $('#iqc_check_by_docno_aql').val();
    var flag = 'N';
    var wrong_reason = '';
    var login_emp = sessionStorage.getItem("EMP_NO").trim();

    if (tr_sn === '' || doc_no === '' || cust_kp_no === '' || aql === '') {
        iqc_check_by_docno_show_message("Error", "PLEASE ENTER FULL DATA", "#EF5350", "error")
    }
    else {
        data_input = {
            'IN_DB': iqc_check_by_docno_in_db,
            'IN_SP': iqc_check_by_docno_in_sp,
            'IN_EVENT': 'CONFIRM_CORRECT',
            'IN_DATA': '{"TR_SN": "' + tr_sn 
            + '", "DOC_NO": "' + doc_no 
            + '", "CUST_KP_NO": "' + cust_kp_no 
            + '", "REMAIN_QTY": "' + remain_qty 
            + '", "AQL": "' + aql 
            + '", "FLAG": "' + flag 
            + '", "WRONG_REASON": "' + wrong_reason 
            + '", "LOGIN_EMP": "' + login_emp 
            + '"}'
        }
        call_api(data_input)
            .then(response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                    var dt = RemoveNull(response.Data);
                    if (dt.length > 0) {
                        iqc_check_by_docno_init_ui();
                        iqc_check_by_docno_reset_data_table();
                        iqc_check_by_docno_load_data_table(tr_sn, doc_no, cust_kp_no, 'hide_action');
                        iqc_check_by_docno_show_message("SUCCESS", "CONFIRM SUCCESSFULLY.", "green", "success");
                    }
                } else {
                    iqc_check_by_docno_init_ui();
                    iqc_check_by_docno_reset_data_table();
                    iqc_check_by_docno_load_data_table(tr_sn, doc_no, cust_kp_no, 'hide_action');
                    iqc_check_by_docno_show_message("Error", response.Message, "#EF5350", "error")
                }
            })
            .catch(error => {
                iqc_check_by_docno_show_message("Call API Fail", error, "#EF5350", "error")
            });
    }
}

function iqc_check_by_docno_confirm_wrong(tr_sn, doc_no, cust_kp_no, aql, flag, login_emp, wrong_reason) {
    data_input = {
        'IN_DB': iqc_check_by_docno_in_db,
        'IN_SP': iqc_check_by_docno_in_sp,
        'IN_EVENT': 'CONFIRM_WRONG',
        'IN_DATA': '{"TR_SN": "' + tr_sn 
        + '", "DOC_NO": "' + doc_no 
        + '", "CUST_KP_NO": "' + cust_kp_no 
        + '", "AQL": "' + aql 
        + '", "FLAG": "' + flag 
        + '", "WRONG_REASON": "' + wrong_reason 
        + '", "LOGIN_EMP": "' + login_emp 
        + '"}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    iqc_check_by_docno_init_ui();
                    iqc_check_by_docno_reset_data_table();
                    iqc_check_by_docno_load_data_table(tr_sn, doc_no, cust_kp_no, 'hide_action');
                    iqc_check_by_docno_show_message("SUCCESS", "CONFIRM SUCCESSFULLY.", "green", "success");
                }
            } else {
                iqc_check_by_docno_init_ui();
                iqc_check_by_docno_reset_data_table();
                iqc_check_by_docno_load_data_table(tr_sn, doc_no, cust_kp_no, 'hide_action');
                iqc_check_by_docno_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            iqc_check_by_docno_show_message("Call API Fail", error, "#EF5350", "error")
        });
}

//#endregion ---------------- End: Function check ----------------


//#region ---------------- Begin: Function search ----------------

function iqc_check_by_docno_search_data(doc_no, start_date, end_date, search_flag) {
    data_input = {
        'IN_DB': iqc_check_by_docno_in_db,
        'IN_SP': iqc_check_by_docno_in_sp,
        'IN_EVENT': 'SEARCH_DATA',
        'IN_DATA': '{"DOC_NO": "' + doc_no + '", "START_DATE": "' + start_date + '", "END_DATE": "' + end_date + '", "SEARCH_FLAG": "' + search_flag + '"}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    iqc_check_by_docno_reset_data_table_search();
                    show_datagrid(dt, '#iqc_check_by_docno_dt_search', script_input);
                }
            } else {
                iqc_check_by_docno_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            iqc_check_by_docno_show_message("Call API Fail", error, "#EF5350", "error")
        });
}

function iqc_check_by_docno_history_skip_station(doc_no) {
    data_input = {
        'IN_DB': iqc_check_by_docno_in_db,
        'IN_SP': iqc_check_by_docno_in_sp,
        'IN_EVENT': 'HISTORY_SKIP_STATION',
        'IN_DATA': '{"DOC_NO": "' + doc_no + '"}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    show_datagrid(dt, '#iqc_check_by_docno_dt_search', script_input);
                }
                else {
                    iqc_check_by_docno_show_message("Error", "NO DATA.", "#EF5350", "error")
                }
            } else {
                iqc_check_by_docno_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            iqc_check_by_docno_show_message("Call API Fail", error, "#EF5350", "error")
        });
}
//#endregion ---------------- End: Function search ----------------


//#region ---------------- Begin: Function pass station ----------------
function iqc_check_by_docno_check_permission(emp_no) {
    data_input = {
        'IN_DB': iqc_check_by_docno_in_db,
        'IN_SP': iqc_check_by_docno_in_sp,
        'IN_EVENT': 'CHECK_PERMISSION',
        'IN_DATA': '{"EMP_NO": "' + emp_no + '"}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    $('#iqc_check_by_docno_tab3').show();
                }
            } else {
                $('#iqc_check_by_docno_tab3').hide();
            }
        })
        .catch(error => {
            iqc_check_by_docno_show_message("Call API Fail", error, "#EF5350", "error")
        });
}

function iqc_check_by_docno_pass_station() {
    var doc_no = $('#iqc_check_by_docno_doc_no_pass').val().trim();
    var login_emp = sessionStorage.getItem("EMP_NO").trim();
    var ip_client = sessionStorage.getItem("IP_CLIENT").trim();

    if (doc_no === '') {
        $('#iqc_check_by_docno_message').text('PLEASE ENTER DOC_NO.').css("color", "red");
        $("#iqc_check_by_docno_doc_no_pass").focus();
    }
    else {
        data_input = {
            'IN_DB': iqc_check_by_docno_in_db,
            'IN_SP': iqc_check_by_docno_in_sp,
            'IN_EVENT': 'PASS_STATION',
            'IN_DATA': '{"DOC_NO": "' + doc_no + '", "EMP_NO": "' + login_emp + '", "IP_CLIENT": "' + ip_client + '"}'
        }
        call_api(data_input)
            .then(response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                    var dt = RemoveNull(response.Data);
                    if (dt.length > 0) {
                        $("#iqc_check_by_docno_doc_no_pass").select();
                        $('#iqc_check_by_docno_message').text('PASS STATION OK.').css("color", "green");
                    }
                } else {
                    $('#iqc_check_by_docno_message').text(response.Message).css("color", "red");
                }
            })
            .catch(error => {
                iqc_check_by_docno_show_message("Call API Fail", error, "#EF5350", "error")
            });
    }
}

//#endregion ---------------- End: Function pass station ----------------


//#region --------------- Begin: Check AQL ---------------

function needCheckPcs(total, standard) {
    var needCheck;

    if(standard <= 0.01)
    {
        needCheck = FQACheckPcs001(total);
    }
    else if(standard > 0.01 && standard <= 0.015)
    {
        needCheck = FQACheckPcs0015(total);
    }
    else if (standard > 0.01 && standard <= 0.015)
    {
        needCheck = FQACheckPcs0015(total);
    }
    else if (standard > 0.015 && standard <= 0.025)
    {
        needCheck = FQACheckPcs0025(total);
    }
    else if (standard > 0.025 && standard <= 0.04)
    {
        needCheck = FQACheckPcs004(total);
    }
    else if (standard > 0.04 && standard <= 0.065)
    {
        needCheck = FQACheckPcs0065(total);
    }
    else if (standard > 0.065 && standard <= 0.1)
    {
        needCheck = FQACheckPcs01(total);
    }
    else if (standard > 0.1 && standard <= 0.15)
    {
        needCheck = FQACheckPcs015(total);
    }
    else if (standard > 0.15 && standard <= 0.25)
    {
        needCheck = FQACheckPcs025(total);
    }
    else if (standard > 0.25 && standard <= 0.4)
    {
        needCheck = FQACheckPcs04(total);
    }
    else if (standard > 0.4 && standard <= 0.65)
    {
        needCheck = FQACheckPcs065(total);
    }
    else if (standard > 0.65 && standard <= 1)
    {
        needCheck = FQACheckPcs1(total);
    }
    else if (standard > 1 && standard <= 1.5)
    {
        needCheck = FQACheckPcs15(total);
    }
    else if (standard > 1.5 && standard <= 2.5)
    {
        needCheck = FQACheckPcs25(total);
    }
    else if (standard > 2.5 && standard <= 4)
    {
        needCheck = FQACheckPcs4(total);
    }
    else if (standard > 4 && standard <= 6.5)
    {
        needCheck = FQACheckPcs65(total);
    }
    else 
    {
        needCheck = FQACheckPcs10(total);
    }

    return needCheck;
}

function FQACheckPcs001(pcs)
{
    var flag = true;
    var result;
    if(pcs>0 && pcs <= 1250 && flag)
    {
        result = pcs;
    }
    else
    {
        result = 1250;
    }
    return result;
}

function FQACheckPcs0015(pcs)
{
    var flag = true;
    var result;
    if (pcs > 0 && pcs <= 500 && flag)
    {
        result = pcs;
    }
    else 
    {
        result = 800;
    }

    return result;
}

function FQACheckPcs0025(pcs)
{
    var flag = true;
    var result;
    if (pcs > 0 && pcs <= 500 && flag)
    {
        result = pcs;
    }
    else if (pcs > 500 && pcs <= 150000 && flag)
    {
        result = 500;
    }
    else if(pcs > 150000 && pcs <= 500000 )
    {
        result = 750;
    }
    else
    {
        result = 1112;
    }
    return result;
}

function FQACheckPcs004(pcs)
{
    var result;
    if (pcs > 0 && pcs <= 314)
    {
        result = pcs;
    }
    else if (pcs > 314 && pcs <= 35000)
    {
        result = 315;
    }
    else if (pcs > 35000 && pcs <= 150000)
    {
        result = 490;
    }
    else
    {
        result = 715;
    }

    return result;
}

function FQACheckPcs0065(pcs)
{
    var result;
    if (pcs > 0 && pcs <= 200)
    {
        result = pcs;
    }
    else if (pcs > 200 && pcs <= 10000)
    {
        result = 200;
    }
    else if (pcs > 10000 && pcs <= 35000)
    {
        result = 300;
    }
    else if (pcs > 35000 && pcs <= 500000)
    {
        result = 476;
    }
    else
    {
        result = 556;
    }

    return result;
}

function FQACheckPcs01(pcs)
{
    var result;
    if (pcs > 0 && pcs <= 125)
    {
        result = pcs;
    }
    else if (pcs > 125 && pcs <= 3200)
    {
        result = 125;
    }
    else if (pcs > 3200 && pcs <= 10000)
    {
        result = 192;
    }
    else if (pcs > 10000 && pcs <= 150000)
    {
        result = 294;
    }
    else if (pcs > 150000 && pcs <= 500000)
    {
        result = 345;
    }
    else
    {
        result = 435;
    }

    return result;
}

function FQACheckPcs015(pcs)
{
    var result;
    if (pcs > 0 && pcs <= 80)
    {
        result = pcs;
    }
    else if (pcs > 80 && pcs <= 1200)
    {
        result = 80;
    }
    else if (pcs > 1200 && pcs <= 3200)
    {
        result = 120;
    }
    else if (pcs > 3200 && pcs <= 35000)
    {
        result = 189;
    }
    else if (pcs > 35000 && pcs <= 150000)
    {
        result = 218;
    }
    else if (pcs > 150000 && pcs <= 500000)
    {
        result = 270;
    }
    else
    {
        result = 303;
    }

    return result;
}

function FQACheckPcs025(pcs)
{
    var result;
    if (pcs > 0 && pcs <= 50)
    {
        result = pcs;
    }
    else if (pcs > 50 && pcs <= 500)
    {
        result = 50;
    }
    else if (pcs > 500 && pcs <= 1200)
    {
        result = 75;
    }
    else if (pcs > 1200 && pcs <= 10000)
    {
        result = 116;
    }
    else if (pcs > 10000 && pcs <= 35000)
    {
        result = 135;
    }
    else if (pcs > 35000 && pcs <= 150000)
    {
        result = 170;
    }
    else if (pcs > 150000 && pcs <= 500000)
    {
        result = 200;
    }
    else
    {
        result = 244;
    }

    return result;
}

function FQACheckPcs04(pcs)
{
    var result;
    if (pcs > 0 && pcs <= 32)
    {
        result = pcs;
    }
    else if (pcs > 32 && pcs <= 280)
    {
        result = 32;
    }
    else if (pcs > 280 && pcs <= 500)
    {
        result = 48;
    }
    else if (pcs > 500 && pcs <= 3200)
    {
        result = 73;
    }
    else if (pcs > 3200 && pcs <= 10000)
    {
        result = 108;
    }
    else if (pcs > 10000 && pcs <= 35000)
    {
        result = 108;
    }
    else if (pcs > 35000 && pcs <= 150000)
    {
        result = 123;
    }
    else if (pcs > 150000 && pcs <= 500000)
    {
        result = 156;
    }
    else
    {
        result = 189;
    }

    return result;
}

function FQACheckPcs065(pcs)
{
    var result;
    if (pcs > 0 && pcs <= 20)
    {
        result = pcs;
    }
    else if (pcs > 20 && pcs <= 280)
    {
        result = 20;
    }
    else if (pcs > 280 && pcs <= 1200)
    {
        result = 47;
    }
    else if (pcs > 1200 && pcs <= 3200)
    {
        result = 53;
    }
    else if (pcs > 3200 && pcs <= 10000)
    {
        result = 68;
    }
    else if (pcs > 10000 && pcs <= 35000)
    {
        result = 77;
    }
    else if (pcs > 35000 && pcs <= 150000)
    {
        result = 96;
    }
    else if (pcs > 150000 && pcs <= 500000)
    {
        result = 119;
    }
    else
    {
        result = 143;
    }

    return result;
}

function FQACheckPcs1(pcs)
{
    var result;
    if (pcs > 0 && pcs <= 13)
    {
        result = pcs;
    }
    else if (pcs > 13 && pcs <= 150)
    {
        result = 13;
    }
    else if (pcs > 150 && pcs <= 280)
    {
        result = 20;
    }
    else if (pcs > 280 && pcs <= 500)
    {
        result = 29;
    }
    else if (pcs > 500 && pcs <= 1200)
    {
        result = 34;
    }
    else if (pcs > 1200 && pcs <= 3200)
    {
        result = 42;
    }
    else if (pcs > 3200 && pcs <= 10000)
    {
        result = 50;
    }
    else if (pcs > 10000 && pcs <= 35000)
    {
        result = 60;
    }
    else if (pcs > 35000 && pcs <= 150000)
    {
        result = 74;
    }
    else if (pcs > 150000 && pcs <= 500000)
    {
        result = 90;
    }
    else
    {
        result = 102;
    }

    return result;
}

function FQACheckPcs10(pcs)
{
    var result;
    if (pcs > 0 && pcs <= 2)
    {
        result = pcs;
    }
    else if (pcs > 2 && pcs <= 25)
    {
        result = 2;
    }
    else if (pcs > 25 && pcs <= 50)
    {
        result = 3;
    }
    else if (pcs > 50 && pcs <= 90)
    {
        result = 4;
    }
    else if (pcs > 90 && pcs <= 150)
    {
        result = 5;
    }
    else if (pcs > 150 && pcs <= 280)
    {
        result = 6;
    }
    else if (pcs > 280 && pcs <= 500)
    {
        result = 7;
    }
    else if (pcs > 500 && pcs <= 1200)
    {
        result = 8;
    }
    else
    {
        result = 9;
    }

    return result;
}

function FQACheckPcs15(pcs)
{
    var result;
    if (pcs > 0 && pcs <= 8)
    {
        result = pcs;
    }
    else if (pcs > 8 && pcs <= 90)
    {
        result = 8;
    }
    else if (pcs > 90 && pcs <= 150)
    {
        result = 12;
    }
    else if (pcs > 150 && pcs <= 280)
    {
        result = 19;
    }
    else if (pcs > 280 && pcs <= 500)
    {
        result = 21;
    }
    else if (pcs > 500 && pcs <= 1200)
    {
        result = 27;
    }
    else if (pcs > 1200 && pcs <= 3200)
    {
        result = 35;
    }
    else if (pcs > 3200 && pcs <= 10000)
    {
        result = 38;
    }
    else if (pcs > 10000 && pcs <= 35000)
    {
        result = 46;
    }
    else if (pcs > 35000 && pcs <= 150000)
    {
        result = 56;
    }
    else
    {
        result = 64;
    }

    return result;
}

function FQACheckPcs25(pcs)
{
    var result;
    if (pcs > 0 && pcs <= 5)
    {
        result = pcs;
    }
    else if (pcs > 5 && pcs <= 50)
    {
        result = 5;
    }
    else if (pcs > 50 && pcs <= 90)
    {
        result = 7;
    }
    else if (pcs > 90 && pcs <= 150)
    {
        result = 11;
    }
    else if (pcs > 150 && pcs <= 280)
    {
        result = 13;
    }
    else if (pcs > 280 && pcs <= 500)
    {
        result = 16;
    }
    else if (pcs > 500 && pcs <= 1200)
    {
        result = 19;
    }
    else if (pcs > 1200 && pcs <= 3200)
    {
        result = 23;
    }
    else if (pcs > 3200 && pcs <= 10000)
    {
        result = 29;
    }
    else if (pcs > 10000 && pcs <= 35000)
    {
        result = 35;
    }
    else
    {
        result = 40;
    }

    return result;
}

function FQACheckPcs4(pcs)
{
    var result;
    if (pcs > 0 && pcs <= 3)
    {
        result = pcs;
    }
    else if (pcs > 3 && pcs <= 25)
    {
        result = 3;
    }
    else if (pcs > 25 && pcs <= 50)
    {
        result = 5;
    }
    else if (pcs > 50 && pcs <= 90)
    {
        result = 6;
    }
    else if (pcs > 90 && pcs <= 150)
    {
        result = 7;
    }
    else if (pcs > 150 && pcs <= 280)
    {
        result = 10;
    }
    else if (pcs > 280 && pcs <= 500)
    {
        result = 11;
    }
    else if (pcs > 500 && pcs <= 1200)
    {
        result = 15;
    }
    else if (pcs > 1200 && pcs <= 3200)
    {
        result = 18;
    }
    else if (pcs > 3200 && pcs <= 10000)
    {
        result = 22;
    }
    else
    {
        result = 29;
    }

    return result;
}

function FQACheckPcs65(pcs)
{
    var result;
    if (pcs > 0 && pcs <= 2)
    {
        result = pcs;
    }
    else if (pcs > 2 && pcs <= 25)
    {
        result = 3;
    }
    else if (pcs > 25 && pcs <= 90)
    {
        result = 5;
    }
    else if (pcs > 90 && pcs <= 150)
    {
        result = 6;
    }
    else if (pcs > 150 && pcs <= 280)
    {
        result = 7;
    }
    else if (pcs > 280 && pcs <= 500)
    {
        result = 9;
    }
    else if (pcs > 500 && pcs <= 1200)
    {
        result = 11;
    }
    else if (pcs > 1200 && pcs <= 3200)
    {
        result = 13;
    }
    else
    {
        result = 15;
    }

    return result;
}

//#endregion ---------------- End: Check AQL ----------------