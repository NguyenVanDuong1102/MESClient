iqc_mrb_waive_in_dp = sessionStorage.getItem("DB_NAME");
iqc_mrb_waive_in_sp = "MES1.IQC_MRB_WAIVE";

var iqc_mrb_waive_plant;
var iqc_mrb_waive_mrb_flag;
var iqc_mrb_waive_mfr_code;
var script_input = '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';

$(function(){
    $("#iqc_mrb_waive_function_name").html(function_name);

    iqc_mrb_waive_init_ui();

    iqc_mrb_waive_get_cmb_cust_name();

    $('#iqc_mrb_waive_doc_no').change(function(event){
        iqc_mrb_waive_init_ui();
    });

    $('#iqc_mrb_waive_doc_no').keypress(function(event){
        if (event.which === 13){
            iqc_mrb_waive_init_ui();
            var doc_no = $('#iqc_mrb_waive_doc_no').val().trim();
            if (doc_no === '') {
                iqc_mrb_waive_show_message("Error", "PLEASE ENTER DOC_NO.", "#EF5350", "error");
                $("#iqc_mrb_waive_doc_no").focus();
            }
            else {
                iqc_mrb_waive_check_docno(doc_no);
            }
        }
    });

    $('#iqc_mrb_waive_cust_kp_no').change(function(event){
        var doc_no = $('#iqc_mrb_waive_doc_no').val().trim();
        var cust_kp_no = $('#iqc_mrb_waive_cust_kp_no').val();

        $('#iqc_mrb_waive_mfr_kp_no option').remove();
        $('#iqc_mrb_waive_move_qty').val('');
        if (cust_kp_no !== '') {
            iqc_mrb_waive_check_cust_kp_no(doc_no, cust_kp_no);
        }
    });

    $('#iqc_mrb_waive_mfr_kp_no').change(function(event){
        var doc_no = $('#iqc_mrb_waive_doc_no').val().trim();
        var cust_kp_no = $('#iqc_mrb_waive_cust_kp_no').val();
        var move_qty = $('#iqc_mrb_waive_move_qty').val();
        var parts = $('#iqc_mrb_waive_mfr_kp_no').val().split(';');
        $('#iqc_mrb_waive_mfr_name').val(parts[1]);
        iqc_mrb_waive_mfr_code = parts[2];

        if (doc_no === '' || cust_kp_no === '' || move_qty === '') {
            iqc_mrb_waive_show_message("Error", "PLEASE ENTER FULL DATA.", "#EF5350", "error");
        }else {
            iqc_mrb_waive_check_mfr_kp_no(doc_no, cust_kp_no, move_qty)
        }
    });

    $('#iqc_mrb_waive_qty').keypress(function(event){
        if (event.which === 13){
            var qty = Number($('#iqc_mrb_waive_qty').val());
            var move_qty = Number($('#iqc_mrb_waive_move_qty').val());
            if ($('#iqc_mrb_waive_qty').val() !== '') {
                if (qty > move_qty) {
                    iqc_mrb_waive_show_message("Error", "QTY > MOVE_QTY. PLEASE CHECK.", "#EF5350", "error");
                    $('#iqc_mrb_waive_qty').focus();
                    $('#iqc_mrb_waive_reason').prop('readonly', true);
                    $('#iqc_mrb_waive_reason').val('');
                }else {
                    $('#iqc_mrb_waive_reason').prop('readonly', false);
                    $('#iqc_mrb_waive_reason').focus();
                }
            } else {
                iqc_mrb_waive_show_message("Error", "PLEASE ENTER QTY.", "#EF5350", "error");
                $('#iqc_mrb_waive_reason').prop('readonly', true);
                $('#iqc_mrb_waive_reason').val('');
                $('#iqc_mrb_waive_qty').focus();
            }
        }
    });

    $('#iqc_mrb_waive_btn_save').click(function(){
        var doc_no = $('#iqc_mrb_waive_doc_no').val().trim();
        var cust_kp_no = $('#iqc_mrb_waive_cust_kp_no').val();
        try {
            var mfr_kp_no = $('#iqc_mrb_waive_mfr_kp_no').val().split(';')[0];
        } catch (error) {
            mfr_kp_no = '';
        }
        var cust_name = $('#iqc_mrb_waive_cust_name').val();
        var waive_reason = $('#iqc_mrb_waive_reason').val().trim();
        var move_qty = Number($('#iqc_mrb_waive_move_qty').val());
        var qty = $('#iqc_mrb_waive_qty').val();
        var count_qty = Number($('#iqc_mrb_waive_count').val()) + Number($('#iqc_mrb_waive_qty').val());
        var emp_no = sessionStorage.getItem("EMP_NO").trim();
        
        if (doc_no === ''  || cust_kp_no === '' || mfr_kp_no === '' || waive_reason === '' || move_qty === '' || cust_name === '' || iqc_mrb_waive_mfr_code === '' || qty === '' || iqc_mrb_waive_mrb_flag === '') {
            iqc_mrb_waive_show_message("Error", "PLEASE ENTER FULL DATA.", "#EF5350", "error");
        }
        else {
            iqc_mrb_waive_save_data(doc_no, cust_kp_no, mfr_kp_no, cust_name, waive_reason, move_qty, count_qty, iqc_mrb_waive_mfr_code, qty, iqc_mrb_waive_mrb_flag, emp_no);
        }
    });
});

function block_page(_id) {
    $('#' + _id).block({
        message: '<i class=" icon-spinner9 spinner"></i>',
        overlayCSS: {
            backgroundColor: '#1B2024',
            opacity: 0.15,
            cursor: 'wait'
        },
        css: {
            border: 0,
            padding: 0,
            backgroundColor: 'none',
            color: '#fff'
        }
    });
}

function iqc_mrb_waive_show_message(title, text, color, type) {
    swal({
        title: title,
        text: text,
        confirmButtonColor: color,
        type: type
    });
}

function iqc_mrb_waive_reset_data_table() {
    $('#iqc_mrb_waive_div_data_table').html('<table id="iqc_mrb_waive_data_table" class="table datatable-basic datatable-button-init-basic table-bordered table-striped"></table>');
}

function iqc_mrb_waive_init_ui() {
    $('#iqc_mrb_waive_cust_kp_no').prop('readonly', true);
    $('#iqc_mrb_waive_mfr_kp_no').prop('readonly', true);
    $('#iqc_mrb_waive_mfr_name').prop('readonly', true);
    $('#iqc_mrb_waive_move_qty').prop('readonly', true);
    $('#iqc_mrb_waive_count').prop('readonly', true);
    $('#iqc_mrb_waive_reason').prop('readonly', true);
    $('#iqc_mrb_waive_cust_kp_no option').remove();
    $('#iqc_mrb_waive_mfr_kp_no option').remove();
    $('#iqc_mrb_waive_mfr_name').val('');
    $('#iqc_mrb_waive_move_qty').val('');
    $('#iqc_mrb_waive_count').val('');
    $('#iqc_mrb_waive_qty').val('');
    $('#iqc_mrb_waive_reason').val('');
}

function iqc_mrb_waive_get_cmb_cust_name() {
    data_input = {
        'IN_DB': iqc_mrb_waive_in_dp,
        'IN_SP': iqc_mrb_waive_in_sp,
        'IN_EVENT': 'GET_CMB_CUST_NAME',
        'IN_DATA': '{}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    $('#iqc_mrb_waive_cust_name option').remove();
                    dt.forEach(element => {
                        $('#iqc_mrb_waive_cust_name').append('<option value="'+element.CUST_CODE+'">'+element.CUST_NAME+'</option>');
                    });
                    $('#iqc_mrb_waive_cust_name').val('CISCO');
                }
            } else {
                iqc_mrb_waive_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            iqc_mrb_waive_show_message("Call API Fail", error, "#EF5350", "error")
        });
}

async function iqc_mrb_waive_get_docno_sap(docno){
    var today = new Date();
    var endDate = new Date(today);
    endDate.setDate(endDate.getDate() + 1);
    var startDate = new Date(endDate);
    startDate.setMonth(startDate.getMonth() - 1);
    data_input = {
        'IN_DB': 'SAP',
        'IN_EVENT': 'DOWNLOAD',
        'IN_RFC': 'ZNM01_0004_RFC',
        'IN_TABLE': 'ZIQC',
        'IN_DATA': {
            'IN_DATE_BEGIN': iqc_mrb_waive_formatDate(startDate),
            'IN_TIME_BEGIN': '00:00:00',
            'IN_DATE_END': iqc_mrb_waive_formatDate(endDate),
            'IN_TIME_END': '00:00:00',
            'IN_MBLNR': docno,
            'IN_PLANT': 'VNEB'
        }
    }
    const response_sap = await fetch(apiUrl.replace('api/MES/CallAPI', 'api/SAP/CallAPI'), {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(data_input)
    });
    let result = await response_sap.json();
    if (result.Code == '1' && result.Message.substring(0, 2).toUpperCase() == "OK") {
        var dataTableSap = RemoveNull(result.Data);
        return dataTableSap;
    }else{
        return [];
    }

}
async function iqc_mrb_waive_insert_docno(dt){
    data_input = {
        'IN_DB': iqc_mrb_waive_in_dp,
        'IN_SP': iqc_mrb_waive_in_sp,
        'IN_EVENT': 'INSERT_DOC_NO',
        'IN_DATA': '{"DOC_NO": "' + dt[0].MBLNR + '","CUST_KP_NO":"' + dt[0].MATNR + '","BUYER_CODE":"' + dt[0].EKGRP + '",'
        +'"BUYER_NAME":"' + dt[0].EKNAM + '","MOVE_QTY":"' + dt[0].ERFMG + '","UNIT_PRICE":"' + dt[0].KBETR + '",'
        +'"UNIT":"' + dt[0].KPEIN + '","MOVE_TYPE":"' + dt[0].BWART + '","FROM_LOCATION":"' + dt[0].LGORT + '",'
        +'"TO_LOCATION":"' + dt[0].UMLGO + '","MOVE_FLAG":"' + dt[0].SHKZG + '","MOVE_TIME":"' + dt[0].CPUDT + '",'
        + '"PLANT":"' + dt[0].WERKS + '"'
        +'}'
    }
    var response = await call_api(data_input);
    return response.Message;        
}
function iqc_mrb_waive_check_docno(doc_no) {
    data_input = {
        'IN_DB': iqc_mrb_waive_in_dp,
        'IN_SP': iqc_mrb_waive_in_sp,
        'IN_EVENT': 'CHECK_DOC_NO',
        'IN_DATA': '{"DOC_NO": "' + doc_no + '"}'
    }
    block_page('main-content');
    call_api(data_input)
        .then(async response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    iqc_mrb_waive_plant = dt[0].PLANT;
                    iqc_mrb_waive_get_cmb_cust_kp_no(doc_no);
                }
            }
            else if(response.Message.toUpperCase() == 'DOC_NO IS NOT IN MRB.' && response.Code == '1' )
            {
                var dt_sap = await iqc_mrb_waive_get_docno_sap(doc_no);
                if(dt_sap.length > 0){
                    var result_insert = await iqc_mrb_waive_insert_docno(dt_sap);
                    if(result_insert.substring(0, 2).toUpperCase() == 'OK'){
                        iqc_mrb_waive_check_docno(doc_no);
                    }else{
                        iqc_mrb_waive_show_message("Error", result_insert, "#EF5350", "error")
                    }
                }
                else{
                    iqc_mrb_waive_show_message("Error", "CANNOT GET DOCNO FROM SAP!", "#EF5350", "error")
                }
            } 
            else {
                iqc_mrb_waive_show_message("Error", response.Message, "#EF5350", "error")
            }
            $('#main-content').unblock();
        })
        .catch(error => {
            iqc_mrb_waive_show_message("Call API Fail", error, "#EF5350", "error")
            $('#main-content').unblock();
        });
}
function iqc_mrb_waive_formatDate(date) {
    var month = ("0" + (date.getMonth() + 1)).slice(-2);
    var day = ("0" + date.getDate()).slice(-2);
    var year = date.getFullYear();
    return month + "/" + day + "/" + year;
}
function iqc_mrb_waive_get_cmb_cust_kp_no(doc_no) {
    data_input = {
        'IN_DB': iqc_mrb_waive_in_dp,
        'IN_SP': iqc_mrb_waive_in_sp,
        'IN_EVENT': 'GET_CMB_CUST_KP_NO',
        'IN_DATA': '{"DOC_NO": "' + doc_no + '"}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    $('#iqc_mrb_waive_cust_kp_no option').remove();
                    $('#iqc_mrb_waive_cust_kp_no').append('<option value="">Choose CUST_KP_NO</option>');
                    dt.forEach(element => {
                        $('#iqc_mrb_waive_cust_kp_no').append('<option value="'+element.CUST_KP_NO+'">' + element.CUST_KP_NO + " ---> MOVE_QTY: " + element.MOVE_QTY + '</option>');
                    });
                }
                else {
                    $('#iqc_mrb_waive_cust_kp_no option').remove();
                    $('#iqc_mrb_waive_cust_kp_no').append('<option value="">NO DATA</option>');
                }
            } else {
                iqc_mrb_waive_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            iqc_mrb_waive_show_message("Call API Fail", error, "#EF5350", "error")
        });
}

function iqc_mrb_waive_check_cust_kp_no(doc_no, cust_kp_no) {
    data_input = {
        'IN_DB': iqc_mrb_waive_in_dp,
        'IN_SP': iqc_mrb_waive_in_sp,
        'IN_EVENT': 'CHECK_CUST_KP_NO',
        'IN_DATA': '{"DOC_NO": "' + doc_no + '", "CUST_KP_NO": "' + cust_kp_no + '"}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    $('#iqc_mrb_waive_move_qty').val(dt[0].MOVE_QTY);
                    iqc_mrb_waive_mrb_flag = dt[0].MRB_FLAG;
                    iqc_mrb_waive_get_cmb_mfr_kp_no(doc_no, cust_kp_no)
                }
            } else {
                iqc_mrb_waive_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            iqc_mrb_waive_show_message("Call API Fail", error, "#EF5350", "error")
        });
}

function iqc_mrb_waive_get_cmb_mfr_kp_no(doc_no, cust_kp_no) {
    data_input = {
        'IN_DB': iqc_mrb_waive_in_dp,
        'IN_SP': iqc_mrb_waive_in_sp,
        'IN_EVENT': 'GET_CMB_MFR_KP_NO',
        'IN_DATA': '{"DOC_NO": "' + doc_no + '", "CUST_KP_NO": "' + cust_kp_no + '"}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    $('#iqc_mrb_waive_mfr_kp_no option').remove();
                    $('#iqc_mrb_waive_mfr_kp_no').append('<option value="">Choose MFR_KP_NO</option>');
                    dt.forEach(element => {
                        $('#iqc_mrb_waive_mfr_kp_no').append('<option value="'+element.MFR_KP_NO+";"+element.MFR_NAME+";"+element.MFR_CODE+'">'+"MFR_KP_NO: " + element.MFR_KP_NO + " ---> MFR_NAME: " + element.MFR_NAME + " ---> MFR_CODE: " + element.MFR_CODE +'</option>');
                    });
                }
                else {
                    $('#iqc_mrb_waive_mfr_kp_no option').remove();
                    $('#iqc_mrb_waive_mfr_kp_no').append('<option value="">NO DATA</option>');
                }
            } else {
                iqc_mrb_waive_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            iqc_mrb_waive_show_message("Call API Fail", error, "#EF5350", "error")
        });
}

function iqc_mrb_waive_check_mfr_kp_no(doc_no, cust_kp_no, move_qty) {
    data_input = {
        'IN_DB': iqc_mrb_waive_in_dp,
        'IN_SP': iqc_mrb_waive_in_sp,
        'IN_EVENT': 'CHECK_MFR_KP_NO',
        'IN_DATA': '{"DOC_NO": "' + doc_no + '", "CUST_KP_NO": "' + cust_kp_no + '", "MOVE_QTY": "' + move_qty + '"}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    $('#iqc_mrb_waive_count').val((dt[0].REJECT_QTY == '') ? '0' : dt[0].REJECT_QTY);
                    $('#iqc_mrb_waive_qty').val('');
                    $('#iqc_mrb_waive_qty').focus();
                }
            } else {
                iqc_mrb_waive_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            iqc_mrb_waive_show_message("Call API Fail", error, "#EF5350", "error")
        });
}

function iqc_mrb_waive_save_data(doc_no, cust_kp_no, mfr_kp_no, cust_name, waive_reason, move_qty, count_qty, iqc_mrb_waive_mfr_code, qty, iqc_mrb_waive_mrb_flag, emp_no) {
    data_input = {
        'IN_DB': iqc_mrb_waive_in_dp,
        'IN_SP': iqc_mrb_waive_in_sp,
        'IN_EVENT': 'SAVE_DATA',
        'IN_DATA': '{"DOC_NO": "' + doc_no 
        + '", "CUST_KP_NO": "' + cust_kp_no 
        + '", "MFR_KP_NO": "' + mfr_kp_no 
        + '", "CUST_NAME": "' + cust_name 
        + '", "WAIVE_REASON": "' + waive_reason 
        + '", "COUNT_QTY": "' + count_qty 
        + '", "MFR_CODE": "' + iqc_mrb_waive_mfr_code 
        + '", "MRB_FLAG": "' + iqc_mrb_waive_mrb_flag 
        + '", "PLANT": "' + iqc_mrb_waive_plant 
        + '", "QTY": "' + qty 
        + '", "EMP_NO": "' + emp_no 
        + '", "MOVE_QTY": "' + move_qty + '"}'
    }
    console.log(data_input)
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    iqc_mrb_waive_init_ui();
                    iqc_mrb_waive_show_message("SUCCESS", "SAVE DATA SUCCESSFULLY.", "green", "success");
                }
            } else {
                iqc_mrb_waive_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            iqc_mrb_waive_show_message("Call API Fail", error, "#EF5350", "error")
        });
}