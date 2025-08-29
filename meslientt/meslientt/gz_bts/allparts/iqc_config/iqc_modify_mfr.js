iqc_modify_mfr_in_dp = sessionStorage.getItem("DB_NAME");
iqc_modify_mfr_in_sp = "MES1.IQC_MODIFY_MFR";

$(function(){
    iqc_modify_mfr_init_ui();

    $('#iqc_modify_mfr_doc_no').change(function(event){
        iqc_modify_mfr_init_ui();
    });

    $('#iqc_modify_mfr_doc_no').keypress(function(event){
        if (event.which === 13){
            var doc_no = $('#iqc_modify_mfr_doc_no').val().trim();

            if (doc_no === '') {
                iqc_modify_mfr_show_message("Error", "PLEASE ENTER DOC_NO.", "#EF5350", "error");
                $("#iqc_modify_mfr_doc_no").focus();
            }
            else {
                iqc_modify_mfr_init_ui();
                iqc_modify_mfr_get_docno_data(doc_no);
            }
        }
    });

    $('#iqc_modify_mfr_mfr_kp_no').change(function(event){
        var cust_kp_no = $('#iqc_modify_mfr_cust_kp_no').val();
        var mfr_kp_no = $('#iqc_modify_mfr_mfr_kp_no').val();
        $('#iqc_modify_mfr_mfr_name').val('');

        iqc_modify_mfr_get_cmb_mfr_code(cust_kp_no, mfr_kp_no);
    });

    $('#iqc_modify_mfr_mfr_code').change(function(event){
        var mfr_code = $('#iqc_modify_mfr_mfr_code').val();

        iqc_modify_mfr_get_mfr_name(mfr_code);
    });

    $('#iqc_modify_mfr_btn_save').click(function(){
        var doc_no = $('#iqc_modify_mfr_doc_no').val().trim();
        var cust_kp_no = $('#iqc_modify_mfr_cust_kp_no').val();
        var mfr_kp_no = $('#iqc_modify_mfr_mfr_kp_no').val();
        var mfr_code = $('#iqc_modify_mfr_mfr_code').val();
        var vendor_code = $('#iqc_modify_mfr_vendor_code').val().trim();
        
        if (doc_no === ''  || cust_kp_no === '' || mfr_kp_no === '' || mfr_code === '') {
            iqc_modify_mfr_show_message("Error", "PLEASE ENTER FULL DATA.", "#EF5350", "error");
        }
        else {
            iqc_modify_mfr_modify_mfr(doc_no, cust_kp_no, mfr_kp_no, mfr_code, vendor_code);
        }
    });
});

function iqc_modify_mfr_init_ui() {
    $("#iqc_modify_mfr_function_name").html(function_name);
    $('#iqc_modify_mfr_vendor_code_div').hide();
    $('#iqc_modify_mfr_cust_kp_no').val('');
    $('#iqc_modify_mfr_old_mfr_kp_no').val('');
    $('#iqc_modify_mfr_mfr_kp_no option').remove();
    $('#iqc_modify_mfr_old_mfr_code').val('');
    $('#iqc_modify_mfr_mfr_code option').remove();
    $('#iqc_modify_mfr_old_mfr_name').val('');
    $('#iqc_modify_mfr_mfr_name').val('');
    $('#iqc_modify_mfr_vendor_code').val('');
}

function iqc_modify_mfr_show_message(title, text, color, type) {
    swal({
        title: title,
        text: text,
        confirmButtonColor: color,
        type: type
    });
}

function iqc_modify_mfr_get_docno_data(doc_no) {
    data_input = {
        'IN_DB': iqc_modify_mfr_in_dp,
        'IN_SP': iqc_modify_mfr_in_sp,
        'IN_EVENT': 'GET_DOCNO_DATA',
        'IN_DATA': '{"DOC_NO": "' + doc_no + '"}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    if (dt[0].MFR_KP_NO == 'N' && dt[0].MFR_CODE == 'N') {
                        $('#iqc_modify_mfr_vendor_code_div').show();
                        $('#iqc_modify_mfr_vendor_code').val('');
                        $('#iqc_modify_mfr_cust_kp_no').val(dt[0].CUST_KP_NO);
                        $('#iqc_modify_mfr_old_mfr_kp_no').val(dt[0].MFR_KP_NO);
                        $('#iqc_modify_mfr_old_mfr_code').val(dt[0].MFR_CODE);
                        $('#iqc_modify_mfr_old_mfr_name').val(dt[0].MFR_NAME);
                    } else {
                        $('#iqc_modify_mfr_vendor_code_div').hide();
                        $('#iqc_modify_mfr_cust_kp_no').val(dt[0].CUST_KP_NO);
                        $('#iqc_modify_mfr_old_mfr_kp_no').val(dt[0].MFR_KP_NO);
                        $('#iqc_modify_mfr_old_mfr_code').val(dt[0].MFR_CODE);
                        $('#iqc_modify_mfr_old_mfr_name').val(dt[0].MFR_NAME);
                    }
                    iqc_modify_mfr_get_cmb_mfr_kp_no(dt[0].CUST_KP_NO);
                }
            } else {
                iqc_modify_mfr_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            iqc_modify_mfr_show_message("Call API Fail", error, "#EF5350", "error")
        });
}

function iqc_modify_mfr_get_cmb_mfr_kp_no(cust_kp_no) {
    data_input = {
        'IN_DB': iqc_modify_mfr_in_dp,
        'IN_SP': iqc_modify_mfr_in_sp,
        'IN_EVENT': 'GET_CMB_MFR_KP_NO',
        'IN_DATA': '{"CUST_KP_NO": "' + cust_kp_no + '"}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    $('#iqc_modify_mfr_mfr_kp_no option').remove();
                    $('#iqc_modify_mfr_mfr_kp_no').append('<option value="">Choose MFR_KP_NO</option>');
                    dt.forEach(element => {
                        $('#iqc_modify_mfr_mfr_kp_no').append('<option value="'+element.MFR_KP_NO+'">'+element.MFR_KP_NO+'</option>');
                    });
                }
                else {
                    $('#iqc_modify_mfr_mfr_kp_no option').remove();
                    $('#iqc_modify_mfr_mfr_kp_no').append('<option value="">NO MFR_KP_NO DATA</option>');
                }
            } else {
                iqc_modify_mfr_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            iqc_modify_mfr_show_message("Call API Fail", error, "#EF5350", "error")
        });
}

function iqc_modify_mfr_get_cmb_mfr_code(cust_kp_no, mfr_kp_no) {
    data_input = {
        'IN_DB': iqc_modify_mfr_in_dp,
        'IN_SP': iqc_modify_mfr_in_sp,
        'IN_EVENT': 'GET_CMB_MFR_CODE',
        'IN_DATA': '{"CUST_KP_NO": "' + cust_kp_no + '", "MFR_KP_NO": "' + mfr_kp_no + '"}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    $('#iqc_modify_mfr_mfr_code option').remove();
                    $('#iqc_modify_mfr_mfr_code').append('<option value="">Choose MFR_CODE</option>');
                    dt.forEach(element => {
                        $('#iqc_modify_mfr_mfr_code').append('<option value="'+element.MFR_CODE+'">'+element.MFR_CODE+'</option>');
                    });
                }
                else {
                    $('#iqc_modify_mfr_mfr_code option').remove();
                    $('#iqc_modify_mfr_mfr_code').append('<option value="">NO MFR_CODE DATA</option>');
                }
            } else {
                iqc_modify_mfr_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            iqc_modify_mfr_show_message("Call API Fail", error, "#EF5350", "error")
        });
}

function iqc_modify_mfr_get_mfr_name(mfr_code) {
    data_input = {
        'IN_DB': iqc_modify_mfr_in_dp,
        'IN_SP': iqc_modify_mfr_in_sp,
        'IN_EVENT': 'GET_MFR_NAME',
        'IN_DATA': '{"MFR_CODE": "' + mfr_code + '"}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    $('#iqc_modify_mfr_mfr_name').val(dt[0].MFR_NAME);
                }
                else {
                    $('#iqc_modify_mfr_mfr_name').val('');
                }
            } else {
                iqc_modify_mfr_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            iqc_modify_mfr_show_message("Call API Fail", error, "#EF5350", "error")
        });
}

function iqc_modify_mfr_modify_mfr(doc_no, cust_kp_no, mfr_kp_no, mfr_code, vendor_code) {
    data_input = {
        'IN_DB': iqc_modify_mfr_in_dp,
        'IN_SP': iqc_modify_mfr_in_sp,
        'IN_EVENT': 'MODIFY_MFR',
        'IN_DATA': '{"DOC_NO": "' + doc_no + '", "CUST_KP_NO": "' + cust_kp_no + '", "MFR_KP_NO": "' + mfr_kp_no + '", "MFR_CODE": "' + mfr_code + '", "VENDOR_CODE": "' + vendor_code + '"}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    iqc_modify_mfr_init_ui();
                    iqc_modify_mfr_show_message("SUCCESS", "MODIFY MFR SUCCESSFULLY.", "green", "success");
                }
            } else {
                iqc_modify_mfr_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            iqc_modify_mfr_show_message("Call API Fail", error, "#EF5350", "error")
        });
}