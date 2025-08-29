kit_tr_toolroom_in_dp = sessionStorage.getItem("DB_NAME");
kit_tr_toolroom_in_sp = "MES1.KIT_TR_TOOLROOM";

var script_input = '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';

$(function(){
    //#region ---------------- Begin: GET DIVISION ----------------
    kit_tr_toolroom_get_cmb_division();
    //#endregion ---------------- End: GET DIVISION ----------------

    //#region ---------------- Begin: CHECKOUT TRSN ----------------
    $('#kit_tr_toolroom_trsn').keypress(function(event){
        if (event.which === 13){
            event.preventDefault();
            $("#kit_tr_toolroom_trsn").focus();
            $("#kit_tr_toolroom_trsn").select();
            kit_tr_toolroom_reset_data_table_checkout();

            let bd_name = $("#kit_tr_toolroom_division").val();
            let tr_sn = $("#kit_tr_toolroom_trsn").val().trim();
            let emp_no = sessionStorage.getItem("EMP_NO").trim();

            if (bd_name === '' || tr_sn === '') {
                $('#kit_tr_toolroom_message').text("PLEASE ENTER FULL DATA.").css("color", "red");
            } else {
                kit_tr_toolroom_checkout_trsn(bd_name, tr_sn, emp_no);
            }
        }
    });
    //#endregion ---------------- End: CHECKOUT TRSN ----------------

    //#region ---------------- Begin: RETURN TRSN ----------------
    $('#kit_tr_toolroom_trsn_2').keypress(function(event){
        if (event.which === 13){
            event.preventDefault();
            $("#kit_tr_toolroom_trsn_2").focus();
            $("#kit_tr_toolroom_trsn_2").select();
            kit_tr_toolroom_reset_data_table_return();

            let tr_sn = $("#kit_tr_toolroom_trsn_2").val().trim();
            let emp_no = sessionStorage.getItem("EMP_NO").trim();

            if (tr_sn === '') {
                $('#kit_tr_toolroom_message_2').text("PLEASE ENTER FULL DATA.").css("color", "red");
            } else {
                kit_tr_toolroom_return_trsn(tr_sn, emp_no);
            }
        }
    });
    //#endregion ---------------- End: RETURN TRSN ----------------
});

//#region ---------------- Begin: GET DIVISION ----------------
function kit_tr_toolroom_get_cmb_division() {
    data_input = {
        'IN_DB': kit_tr_toolroom_in_dp,
        'IN_SP': kit_tr_toolroom_in_sp,
        'IN_EVENT': 'GET_CMB_DIVISION',
        'IN_DATA': '{}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    $('#kit_tr_toolroom_division option').remove();
                    $('#kit_tr_toolroom_division').append('<option value="">Choose DIVISION</option>');
                    dt.forEach(element => {
                        $('#kit_tr_toolroom_division').append('<option value="'+element.BD_NAME+'">'+element.BD_NAME+'</option>');
                    });
                }
                else {
                    $('#kit_tr_toolroom_division option').remove();
                    $('#kit_tr_toolroom_division').append('<option value="">NO DATA</option>');
                }
            } else {
                kit_tr_toolroom_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            kit_tr_toolroom_show_message("Call API Fail", error, "#EF5350", "error")
        });
}
//#endregion ---------------- End: GET DIVISION ----------------


//#region ---------------- Begin: CHECKOUT TRSN ----------------
function kit_tr_toolroom_checkout_trsn(bd_name, tr_sn, emp_no) {
    data_input = {
        'IN_DB': kit_tr_toolroom_in_dp,
        'IN_SP': kit_tr_toolroom_in_sp,
        'IN_EVENT': 'CHECKOUT_TRSN',
        'IN_DATA': '{"BD_NAME": "' + bd_name 
        + '", "TR_SN": "' + tr_sn 
        + '", "EMP_NO": "' + emp_no 
        + '"}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    $('#kit_tr_toolroom_cust_kp_no').val(dt[0].CUST_KP_NO);
                    $('#kit_tr_toolroom_mfr_no').val(dt[0].MFR_KP_NO);
                    $('#kit_tr_toolroom_date_code').val(dt[0].DATE_CODE);
                    show_datagrid(dt, '#kit_tr_toolroom_data_table_checkout', script_input);
                    $('#kit_tr_toolroom_message').text("OK CHECKOUT TR_SN.").css("color", "green");
                }
            } else {
                $('#kit_tr_toolroom_message').text(response.Message).css("color", "red");
            }
        })
        .catch(error => {
            $('#kit_tr_toolroom_message').text(error).css("color", "red");
        });
}
//#endregion ---------------- End: CHECKOUT TRSN ----------------


//#region ---------------- Begin: RETURN TRSN ----------------
function kit_tr_toolroom_return_trsn(tr_sn, emp_no) {
    data_input = {
        'IN_DB': kit_tr_toolroom_in_dp,
        'IN_SP': kit_tr_toolroom_in_sp,
        'IN_EVENT': 'RETURN_TRSN',
        'IN_DATA': '{"TR_SN": "' + tr_sn 
        + '", "EMP_NO": "' + emp_no 
        + '"}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    show_datagrid(dt, '#kit_tr_toolroom_data_table_return', script_input);
                    $('#kit_tr_toolroom_message_2').text("OK RETURN TR_SN.").css("color", "green");
                }
            } else {
                $('#kit_tr_toolroom_message_2').text(response.Message).css("color", "red");
            }
        })
        .catch(error => {
            $('#kit_tr_toolroom_message_2').text(error).css("color", "red");
        });
}
//#endregion ---------------- End: RETURN TRSN ----------------


//#region ---------------- Begin: GENERAL FUNCTIONS ----------------
function kit_tr_toolroom_show_message(title, text, color, type) {
    swal({
        title: title,
        text: text,
        confirmButtonColor: color,
        type: type
    });
}

function kit_tr_toolroom_reset_data_table_checkout() {
    $('#kit_tr_toolroom_div_data_table_checkout').html('<table id="kit_tr_toolroom_data_table_checkout" class="table datatable-basic datatable-button-init-basic table-bordered table-striped table-hover"></table>');
}

function kit_tr_toolroom_reset_data_table_return() {
    $('#kit_tr_toolroom_div_data_table_return').html('<table id="kit_tr_toolroom_data_table_return" class="table datatable-basic datatable-button-init-basic table-bordered table-striped table-hover"></table>');
}
//#endregion ---------------- End: GENERAL FUNCTIONS ----------------