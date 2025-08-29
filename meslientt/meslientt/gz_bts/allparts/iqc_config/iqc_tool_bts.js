iqc_tool_bts_in_dp = sessionStorage.getItem("DB_NAME");
iqc_tool_bts_in_sp = "MES1.MES_IQC_TOOL_BTS";

var script_input = '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';

$(function(){
    iqc_tool_bts_init_ui();

    //#region ---------------- Begin: CHECK DATA ----------------

    $('#iqc_tool_bts_cust_kp_no').keypress(function(event){
        if (event.which === 13){
            $('#iqc_tool_bts_doc_no').focus();
        }
    });

    $('#iqc_tool_bts_doc_no').keypress(function(event){
        if (event.which === 13){
            iqc_tool_bts_check_input();
        }
    });

    //#endregion ---------------- End: CHECK DATA ----------------


    //#region ---------------- Begin: FIX MFR NAME ----------------

    $('#iqc_tool_bts_btn_fix_mfr_name').click(function(){
        var cust_kp_no = $('#iqc_tool_bts_cust_kp_no').val();
        var doc_no = $('#iqc_tool_bts_doc_no').val();
    
        if (cust_kp_no === '' || doc_no === '') {
            iqc_tool_bts_show_message("Error", "PLEASE ENTER FULL DATA.", "#EF5350", "error");
        }
        else {
            iqc_tool_bts_fix_mfr_name(cust_kp_no, doc_no);
        }
    });

    //#endregion ---------------- End: FIX MFR NAME ----------------


    //#region ---------------- Begin: FIX ROHS QUALIFICATION ----------------

    $('#iqc_tool_bts_btn_fix_rosh_qualification').click(function(){
        var cust_kp_no = $('#iqc_tool_bts_cust_kp_no').val();
        var doc_no = $('#iqc_tool_bts_doc_no').val();
    
        if (cust_kp_no === '' || doc_no === '') {
            iqc_tool_bts_show_message("Error", "PLEASE ENTER FULL DATA.", "#EF5350", "error");
        }
        else {
            iqc_tool_bts_fix_rosh_qualification(cust_kp_no, doc_no);
        }
    });

    //#endregion ---------------- End: FIX ROHS QUALIFICATION ----------------


    //#region ---------------- Begin: FIX C6 ----------------

    $('#iqc_tool_bts_btn_fix_c6').click(function(){
        var cust_kp_no = $('#iqc_tool_bts_cust_kp_no').val();
        var doc_no = $('#iqc_tool_bts_doc_no').val();
        var emp_no = sessionStorage.getItem("EMP_NO").trim();
    
        if (cust_kp_no === '' || doc_no === '') {
            iqc_tool_bts_show_message("Error", "PLEASE ENTER FULL DATA.", "#EF5350", "error");
        }
        else {
            iqc_tool_bts_fix_c6(cust_kp_no, doc_no, emp_no);
        }
    });

    //#endregion ---------------- End: FIX C6 ----------------
});

function iqc_tool_bts_show_message(title, text, color, type) {
    swal({
        title: title,
        text: text,
        confirmButtonColor: color,
        type: type
    });
}

function iqc_tool_bts_reset_data_table() {
    $('#iqc_tool_bts_div_data_table').html('<table id="iqc_tool_bts_data_table" class="table datatable-basic datatable-button-init-basic table-bordered table-striped"></table>');
}

function iqc_tool_bts_init_ui() {
    $('#iqc_tool_bts_cust_kp_no').val('');
    $('#iqc_tool_bts_doc_no').val('');
}

//#region ---------------- Begin: CHECK DATA ----------------

function iqc_tool_bts_check_input() {
    var cust_kp_no = $('#iqc_tool_bts_cust_kp_no').val();
    var doc_no = $('#iqc_tool_bts_doc_no').val();

    if (cust_kp_no === '' || doc_no === '') {
        iqc_tool_bts_show_message("Error", "PLEASE ENTER FULL DATA.", "#EF5350", "error");
    }
    else {
        iqc_tool_bts_reset_data_table();
        iqc_tool_bts_check_data(cust_kp_no, doc_no);
    }
}

function iqc_tool_bts_check_data(cust_kp_no, doc_no) {
    data_input = {
        'IN_DB': iqc_tool_bts_in_dp,
        'IN_SP': iqc_tool_bts_in_sp,
        'IN_EVENT': 'CHECK_DATA',
        'IN_DATA': '{"CUST_KP_NO": "' + cust_kp_no + '", "DOC_NO": "' + doc_no + '"}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    show_datagrid(dt, '#iqc_tool_bts_data_table', script_input);
                }
            } else {
                iqc_tool_bts_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            iqc_tool_bts_show_message("Call API Fail", error, "#EF5350", "error")
        });
}

//#endregion ---------------- End: CHECK DATA ----------------


//#region ---------------- Begin: FIX MFR NAME ----------------

function iqc_tool_bts_fix_mfr_name(cust_kp_no, doc_no) {
    data_input = {
        'IN_DB': iqc_tool_bts_in_dp,
        'IN_SP': iqc_tool_bts_in_sp,
        'IN_EVENT': 'FIX_MFR_NAME',
        'IN_DATA': '{"CUST_KP_NO": "' + cust_kp_no + '", "DOC_NO": "' + doc_no + '"}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    iqc_tool_bts_reset_data_table();
                    iqc_tool_bts_check_data(cust_kp_no, doc_no);
                    iqc_tool_bts_show_message("SUCCESS", "FIX MFR NAME SUCCESSFULLY.", "green", "success");
                }
            } else {
                iqc_tool_bts_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            iqc_tool_bts_show_message("Call API Fail", error, "#EF5350", "error")
        });
}

//#endregion ---------------- End: FIX MFR NAME ----------------


//#region ---------------- Begin: FIX ROHS QUALIFICATION ----------------

function iqc_tool_bts_fix_rosh_qualification(cust_kp_no, doc_no) {
    data_input = {
        'IN_DB': iqc_tool_bts_in_dp,
        'IN_SP': iqc_tool_bts_in_sp,
        'IN_EVENT': 'FIX_ROHS_QUALIFICATION',
        'IN_DATA': '{"CUST_KP_NO": "' + cust_kp_no + '", "DOC_NO": "' + doc_no + '"}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    iqc_tool_bts_reset_data_table();
                    iqc_tool_bts_check_data(cust_kp_no, doc_no);
                    iqc_tool_bts_show_message("SUCCESS", "FIX ROHS QUALIFICATION SUCCESSFULLY.", "green", "success");
                }
            } else {
                iqc_tool_bts_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            iqc_tool_bts_show_message("Call API Fail", error, "#EF5350", "error")
        });
}

//#endregion ---------------- End: FIX ROHS QUALIFICATION ----------------


//#region ---------------- Begin: FIX C6 ----------------

function iqc_tool_bts_fix_c6(cust_kp_no, doc_no, emp_no) {
    data_input = {
        'IN_DB': iqc_tool_bts_in_dp,
        'IN_SP': iqc_tool_bts_in_sp,
        'IN_EVENT': 'FIX_C6',
        'IN_DATA': '{"CUST_KP_NO": "' + cust_kp_no + '", "DOC_NO": "' + doc_no + '", "EMP_NO": "' + emp_no + '"}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    iqc_tool_bts_reset_data_table();
                    show_datagrid(dt, '#iqc_tool_bts_data_table', script_input);
                    iqc_tool_bts_show_message("SUCCESS", "FIX C6 SUCCESSFULLY.", "green", "success");
                }
            } else {
                iqc_tool_bts_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            iqc_tool_bts_show_message("Call API Fail", error, "#EF5350", "error")
        });
}

//#endregion ---------------- End: FIX C6 ----------------