iqc_manage_in_db = sessionStorage.getItem("DB_NAME");
iqc_manage_in_sp = "MES1.MES_IQC_MANAGE";
var _ip_client =  sessionStorage.getItem("IP_CLIENT").trim();
var _emp_no = sessionStorage.getItem("EMP_NO").trim();

var iqc_manage_row_id = '';
var script_input = '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';

$(function(){
    //#region -------------- Begin: Rework DOC_NO --------------
    iqc_manage_init_ui();

    $('#iqc_manage_btn_refresh').click(function(){
        iqc_manage_init_ui();
        iqc_manage_reset_data_table();
    });

    $('#iqc_manage_doc_no').keypress(function(event){
        if (event.which === 13){
            var doc_no = $('#iqc_manage_doc_no').val().trim();
            if (doc_no === '') {
                iqc_manage_show_message("Error", "PLEASE ENTER DOC_NO.", "#EF5350", "error");
            }
            else {
                iqc_manage_get_docno_data(doc_no);
            }
        }
    });

    $('#iqc_manage_btnconfirm_rework').click(function () {
        var doc_no = $('#iqc_manage_doc_no').val().trim();
        var emp_no = sessionStorage.getItem("EMP_NO").trim();

        if (doc_no === '') {
            iqc_manage_show_message("Error", "PLEASE ENTER DOC_NO.", "#EF5350", "error");
        }
        else {
            iqc_manage_rework_docno(doc_no, emp_no);
        }
    });
    //#endregion -------------- End: Rework DOC_NO --------------


    //#region -------------- Begin: Split DOC_NO --------------
    $('#iqc_manage_btn_modify_grn').click(function () {
        $('#iqc_manage_grn').val('');
        iqc_manage_row_id = '';
        $('#iqc_manage_div_data_table_grn').html('<table id="iqc_manage_data_table_grn" class="table datatable-basic datatable-button-init-basic table-bordered table-striped"></table>');
    });

    $('#iqc_manage_grn').keypress(function(event){
        if (event.which === 13){
            event.preventDefault();
            var grn = $('#iqc_manage_grn').val().trim();
            if (grn === '') {
                iqc_manage_show_message("Error", "PLEASE ENTER GRN.", "#EF5350", "error");
                $('#iqc_manage_div_data_table_grn').html('<table id="iqc_manage_data_table_grn" class="table datatable-basic datatable-button-init-basic table-bordered table-striped"></table>');
            }
            else {
                iqc_manage_get_grn_data(grn);
            }
        }
    });

    $('#iqc_manage_btn_search').click(function () {
        var grn = $('#iqc_manage_grn').val().trim();
        if (grn === '') {
            iqc_manage_show_message("Error", "PLEASE ENTER GRN.", "#EF5350", "error");
            $('#iqc_manage_div_data_table_grn').html('<table id="iqc_manage_data_table_grn" class="table datatable-basic datatable-button-init-basic table-bordered table-striped"></table>');
        }
        else {
            iqc_manage_get_grn_data(grn);
        }
    });

    $('#iqc_manage_btnconfirm_modify').click(function () {
        var grn = $('#iqc_manage_grn').val().trim();
        var emp_no = sessionStorage.getItem("EMP_NO").trim();
        iqc_manage_get_rowid();

        if (grn === '') {
            iqc_manage_show_message("Error", "PLEASE ENTER GRN.", "#EF5350", "error");
        }
        else {
            if (iqc_manage_row_id === '') {
                iqc_manage_show_message("Error", "ROW_ID IS NULL. PLEASE CHOOSE A GRN IN LIST.", "#EF5350", "error");
            }
            else {
                iqc_manage_split_grn(grn, emp_no, iqc_manage_row_id);
            }
        }
    });
    //#endregion -------------- End: Split DOC_NO --------------
});

//#region -------------- Begin: General functions --------------
function iqc_manage_init_ui() {
    $('#iqc_manage_doc_no').prop('readonly', false);
    $('#iqc_manage_cust_kp_no').prop('readonly', true);
    $('#iqc_manage_mfr_kp_no').prop('readonly', true);
    $('#iqc_manage_mfr_code').prop('readonly', true);
    $('#iqc_manage_doc_no').val('');
    $('#iqc_manage_cust_kp_no').val('');
    $('#iqc_manage_mfr_kp_no option').remove();
    $('#iqc_manage_mfr_code option').remove();
    $('#iqc_manage_doc_no').focus();
}

function iqc_manage_show_message(title, text, color, type) {
    swal({
        title: title,
        text: text,
        confirmButtonColor: color,
        type: type
    });
}

function iqc_manage_reset_data_table() {
    $('#iqc_manage_div_data_table').html('<table id="iqc_manage_data_table" class="table datatable-basic datatable-button-init-basic table-bordered table-striped"></table>');
}
//#endregion -------------- End: General functions --------------


//#region -------------- Begin: Rework DOC_NO --------------
function iqc_manage_get_docno_data(doc_no) {
    data_input = {
        'IN_DB': iqc_manage_in_db,
        'IN_SP': iqc_manage_in_sp,
        'IN_EVENT': 'GET_DOCNO_DATA',
        'IN_DATA': '{"DOC_NO": "' + doc_no + '"}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    $('#iqc_manage_doc_no').prop('readonly', true);
                    $('#iqc_manage_cust_kp_no').val(dt[0].CUST_KP_NO);
					$('#iqc_manage_mfr_kp_no').html('<option value="">'+ (dt[0].MFR_KP_NO === undefined ? '' : dt[0].MFR_KP_NO) +'</option>');
                    $('#iqc_manage_mfr_code').html('<option value="">'+ (dt[0].MFR_CODE === undefined ? '' : dt[0].MFR_CODE) +'</option>');
                    iqc_manage_reset_data_table();
					show_datagrid(dt, '#iqc_manage_data_table', script_input);
                }
            } else {
                $("#iqc_manage_doc_no").focus();
                iqc_manage_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            iqc_manage_show_message("Call API Fail", error, "#EF5350", "error")
        });
}

function iqc_manage_rework_docno(doc_no, emp_no) {
    data_input = {
        'IN_DB': iqc_manage_in_db,
        'IN_SP': iqc_manage_in_sp,
        'IN_EVENT': 'REWORK_DOC_NO',
        'IN_DATA': '{"DOC_NO": "' + doc_no + '", "EMP_NO": "' + emp_no + '", "IP": "'+_ip_client+'"}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                iqc_manage_init_ui();
                iqc_manage_reset_data_table();
                iqc_manage_show_message("SUCCESS", "REWORK DOC_NO SUCCESSFULLY.", "green", "success");
            } else {
                iqc_manage_show_message("Error", response.Message, "#EF5350", "error");
            }
        })
        .catch(error => {
            iqc_manage_show_message("Call API Fail", error, "#EF5350", "error")
        });
}
//#endregion -------------- End: Rework DOC_NO --------------


//#region -------------- Begin: Split DOC_NO --------------
function iqc_manage_get_grn_data(grn) {
    data_input = {
        'IN_DB': iqc_manage_in_db,
        'IN_SP': iqc_manage_in_sp,
        'IN_EVENT': 'GET_GRN_DATA',
        'IN_DATA': '{"GRN": "' + grn + '"}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    $('#iqc_manage_div_data_table_grn').html('<table id="iqc_manage_data_table_grn" class="table datatable-basic datatable-button-init-basic table-bordered table-striped"></table>');
					show_datagrid(dt, '#iqc_manage_data_table_grn', '');
                }
            } else {
                iqc_manage_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            iqc_manage_show_message("Call API Fail", error, "#EF5350", "error")
        });
}

function iqc_manage_get_rowid(){
	var radioInputs = document.querySelectorAll('#iqc_manage_data_table_grn input[type="radio"]');
	radioInputs.forEach(function(input){
		if (input.checked){
            iqc_manage_row_id = input.getAttribute('data-val');
            return;
		}
	});
}

function iqc_manage_split_grn(grn, emp_no, row_id) {
    data_input = {
        'IN_DB': iqc_manage_in_db,
        'IN_SP': iqc_manage_in_sp,
        'IN_EVENT': 'SPLIT_GRN',
        'IN_DATA': '{"GRN": "' + grn + '", "EMP_NO": "' + emp_no + '", "ROW_ID": "' + row_id + '", "IP": "'+_ip_client+'"}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                iqc_manage_get_grn_data(grn);
                iqc_manage_row_id = '';
                iqc_manage_show_message("SUCCESS", "SPLIT GRN SUCCESSFULLY.", "green", "success");
            } else {
                iqc_manage_show_message("Error", response.Message, "#EF5350", "error");
            }
        })
        .catch(error => {
            iqc_manage_show_message("Call API Fail", error, "#EF5350", "error")
        });
}
//#endregion -------------- End: Split DOC_NO --------------