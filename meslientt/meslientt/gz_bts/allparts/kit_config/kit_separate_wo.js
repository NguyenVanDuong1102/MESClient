kit_separate_wo_in_dp = sessionStorage.getItem("DB_NAME");
kit_separate_wo_in_sp = "MES1.KIT_SEPARATE_WO";

let script_input = '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';

$(function(){
    //#region ---------------- Begin: SEPARATE WO ----------------
    $("#kit_separate_wo_tr_sn").focus();

    $('#kit_separate_wo_tr_sn').keypress(function(event){
        if (event.which === 13){
            event.preventDefault();
            $("#kit_separate_wo_work_order").focus();
            $("#kit_separate_wo_work_order").select();
        }
    });

    $('#kit_separate_wo_work_order').keypress(function(event){
        if (event.which === 13){
            event.preventDefault();
            kit_separate_wo_separate_wo();
        }
    });

    $('#kit_separate_wo_btn_confirm').click(function(){
        kit_separate_wo_separate_wo();
    });
    //#endregion ---------------- End: SEPARATE WO ----------------
});

//#region ---------------- Begin: GENERAL FUNCTIONS ----------------
function kit_separate_wo_show_message(title, text, color, type) {
    swal({
        title: title,
        text: text,
        confirmButtonColor: color,
        type: type
    });
}

function kit_separate_wo_reset_data_table() {
    $('#kit_separate_wo_div_data_table').html('<table id="kit_separate_wo_data_table" class="table datatable-basic datatable-button-init-basic table-bordered table-striped"></table>');
}
//#endregion ---------------- End: GENERAL FUNCTIONS ----------------


//#region ---------------- Begin: SEPARATE WO ----------------
function kit_separate_wo_separate_wo() {
    let tr_sn = $('#kit_separate_wo_tr_sn').val().trim().toUpperCase();
    let wo = $('#kit_separate_wo_work_order').val().trim().toUpperCase();
    let emp_no = sessionStorage.getItem("EMP_NO").trim();
    let ip_client = sessionStorage.getItem("IP_CLIENT").trim();
    kit_separate_wo_reset_data_table();
    
    if (tr_sn == ''  || wo == '') {
        kit_separate_wo_show_message("Error", "PLEASE ENTER FULL DATA.", "#EF5350", "error");
    }
    else {
        data_input = {
            'IN_DB': kit_separate_wo_in_dp,
            'IN_SP': kit_separate_wo_in_sp,
            'IN_EVENT': 'SEPARATE_WO',
            'IN_DATA': '{"TR_SN": "' + tr_sn 
            + '", "WO": "' + wo 
            + '", "EMP_NO": "' + emp_no 
            + '", "IP_CLIENT": "' + ip_client
            + '"}'
        }
        call_api(data_input).then(response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                    var dt = RemoveNull(response.Data);
                    if (dt.length > 0) {
                        kit_separate_wo_show_message("SUCCESS", "SEPARATE WO SUCCESSFULLY.", "green", "success");
                        show_datagrid(dt, '#kit_separate_wo_data_table', script_input);
                    }
                } else {
                    kit_separate_wo_show_message("Error", response.Message, "#EF5350", "error")
                }
            })
            .catch(error => {
                kit_separate_wo_show_message("Call API Fail", error, "#EF5350", "error")
            });
    }
}
//#endregion ---------------- End: SEPARATE WO ----------------