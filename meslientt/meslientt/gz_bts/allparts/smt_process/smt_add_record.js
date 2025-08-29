smt_add_record_in_dp = sessionStorage.getItem("DB_NAME");
smt_add_record_in_sp = "MES1.SMT_ADD_RECORD";

var script_input = '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';

$(function(){
    smt_add_record_init_ui();

    $('#smt_add_record_btn_refresh').click(function(){
        smt_add_record_init_ui();
        smt_add_record_reset_data_table();
    })

    $('#smt_add_record_trsn').keypress(function(event){
        if (event.which === 13){
            var tr_sn = $('#smt_add_record_trsn').val().trim();
            if (tr_sn === '') {
                smt_add_record_show_message("Error", "PLEASE ENTER TR_SN.", "#EF5350", "error");
            }else {
                smt_add_record_reset_data_table();
                smt_add_record_check_trsn(tr_sn);
            }
        }
    });

    $('#smt_add_record_btnconfirm').click(function(){
        var tr_sn = $('#smt_add_record_trsn').val().trim();
        var wo = $('#smt_add_record_wo').val();
        var station = $('#smt_add_record_station').val();
        var ext_qty = $('#smt_add_record_ext_qty').val().trim();

        if (tr_sn === '' || wo === '' || station === '' || ext_qty === '') {
            smt_add_record_show_message("Error", "PLEASE ENTER FULL DATA.", "#EF5350", "error");
        }
        else {
            smt_add_record_restore_trsn(tr_sn, wo, station, ext_qty);
        }
    });
});

function smt_add_record_show_message(title, text, color, type) {
    swal({
        title: title,
        text: text,
        confirmButtonColor: color,
        type: type
    });
}

function smt_add_record_reset_data_table() {
    $('#smt_add_record_div_data_table').html('<table id="smt_add_record_data_table" class="table datatable-basic datatable-button-init-basic table-bordered table-striped"></table>');
}

function smt_add_record_init_ui() {
    $('#smt_add_record_trsn').val('');
    $('#smt_add_record_wo option').remove();
    $('#smt_add_record_station option').remove();
    $('#smt_add_record_ext_qty').val('');
    $('#smt_add_record_trsn').focus();
}

function smt_add_record_check_trsn(tr_sn) {
    data_input = {
        'IN_DB': smt_add_record_in_dp,
        'IN_SP': smt_add_record_in_sp,
        'IN_EVENT': 'CHECK_TRSN',
        'IN_DATA': '{"TR_SN": "' + tr_sn + '"}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    show_datagrid(dt, '#smt_add_record_data_table', script_input);
                    smt_add_record_get_cmb_wo(tr_sn);
                    smt_add_record_get_cmb_station(tr_sn);
                }
                else {
                    smt_add_record_show_message("Error", "NO DATA", "#EF5350", "error")
                }
            } else {
                smt_add_record_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            smt_add_record_show_message("Call API Fail", error, "#EF5350", "error")
        });
}

function smt_add_record_get_cmb_wo(tr_sn) {
    data_input = {
        'IN_DB': smt_add_record_in_dp,
        'IN_SP': smt_add_record_in_sp,
        'IN_EVENT': 'GET_CMB_WO',
        'IN_DATA': '{"TR_SN": "' + tr_sn + '"}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    $('#smt_add_record_wo option').remove();
                    $('#smt_add_record_wo').append('<option value="">Choose WO</option>');
                    dt.forEach(element => {
                        $('#smt_add_record_wo').append('<option value="'+element.WO+'">'+element.WO+'</option>');
                    });
                }
                else {
                    $('#smt_add_record_wo option').remove();
                    $('#smt_add_record_wo').append('<option value="">NO WO DATA</option>');
                }
            } else {
                smt_add_record_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            smt_add_record_show_message("Call API Fail", error, "#EF5350", "error")
        });
}

function smt_add_record_get_cmb_station(tr_sn) {
    data_input = {
        'IN_DB': smt_add_record_in_dp,
        'IN_SP': smt_add_record_in_sp,
        'IN_EVENT': 'GET_CMB_STATION',
        'IN_DATA': '{"TR_SN": "' + tr_sn + '"}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    $('#smt_add_record_station option').remove();
                    $('#smt_add_record_station').append('<option value="">Choose STATION</option>');
                    dt.forEach(element => {
                        $('#smt_add_record_station').append('<option value="'+element.STATION+'">'+element.STATION+'</option>');
                    });
                }
                else {
                    $('#smt_add_record_station option').remove();
                    $('#smt_add_record_station').append('<option value="">NO STATION DATA</option>');
                }
            } else {
                smt_add_record_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            smt_add_record_show_message("Call API Fail", error, "#EF5350", "error")
        });
}

function smt_add_record_restore_trsn(tr_sn, wo, station, ext_qty) {
    data_input = {
        'IN_DB': smt_add_record_in_dp,
        'IN_SP': smt_add_record_in_sp,
        'IN_EVENT': 'RESTORE_TRSN',
        'IN_DATA': '{"TR_SN": "' + tr_sn + '", "WO": "' + wo + '", "STATION": "' + station + '", "EXT_QTY": "' + ext_qty + '"}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    smt_add_record_reset_data_table();
                    show_datagrid(dt, '#smt_add_record_data_table', script_input);
                    smt_add_record_show_message("SUCCESS", "RESTORE TR_SN SUCCESSFULLY.", "green", "success");
                }
            } else {
                smt_add_record_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            smt_add_record_show_message("Call API Fail", error, "#EF5350", "error")
        });
}