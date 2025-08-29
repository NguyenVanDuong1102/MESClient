iqc_oem_bts_in_db = sessionStorage.getItem("DB_NAME");
iqc_oem_bts_in_sp = "MES1.IQC_OEM_BTS";

var script_input = '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';

$(function(){
    iqc_oem_bts_init_ui();

    $('#iqc_oem_bts_btn_refresh').click(function(){
        iqc_oem_bts_init_ui();
        iqc_oem_bts_reset_data_table();
    });

    $('#iqc_oem_bts_grn').keypress(function(event){
        if (event.which === 13){
            var grn = $('#iqc_oem_bts_grn').val().trim();

            if (grn.length != 10 || grn.indexOf('50') !== 0 || grn === '') {
                $('#iqc_oem_bts_message').text('GRN DOES NOT EXIST / WRONG FORMAT.').css("color", "red");
                $("#iqc_oem_bts_grn").focus();
            }
            else {
                iqc_oem_bts_check_grn(grn);
            }
        }
    });

    $('#iqc_oem_bts_trsn').keypress(function(event){
        if (event.which === 13){
            var trsn = $('#iqc_oem_bts_trsn').val().trim();
            var grn = $('#iqc_oem_bts_grn').val().trim();

            if (trsn.length != 12 || trsn === '') {
                $('#iqc_oem_bts_message').text('TR_SN DOES NOT EXIST / WRONG FORMAT.').css("color", "red");
                $("#iqc_oem_bts_trsn").focus();
            }
            else {
                iqc_oem_bts_check_trsn(grn, trsn);
            }
        }
    });
});

function iqc_oem_bts_show_message(title, text, color, type) {
    swal({
        title: title,
        text: text,
        confirmButtonColor: color,
        type: type
    });
}

function iqc_oem_bts_reset_data_table() {
    $('#iqc_oem_bts_div_data_table').html('<table id="iqc_oem_bts_data_table" class="table datatable-basic datatable-button-init-basic table-bordered table-striped"></table>');
}

function iqc_oem_bts_init_ui() {
    $('#iqc_oem_bts_grn').prop('readonly', false);
    $('#iqc_oem_bts_trsn').prop('readonly', true);
    $('#iqc_oem_bts_grn').focus();
    $('#iqc_oem_bts_grn').val('');
    $('#iqc_oem_bts_trsn').val('');
    $('#iqc_oem_bts_message').text('PLEASE SCAN GRN.').css("color", "red");
}

function iqc_oem_bts_check_grn(grn) {
    data_input = {
        'IN_DB': iqc_oem_bts_in_db,
        'IN_SP': iqc_oem_bts_in_sp,
        'IN_EVENT': 'CHECK_GRN',
        'IN_DATA': '{"GRN": "' + grn + '"}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    show_datagrid(dt, '#iqc_oem_bts_data_table', script_input);
                    $('#iqc_oem_bts_grn').prop('readonly', true);
                    $('#iqc_oem_bts_trsn').prop('readonly', false);
                    $('#iqc_oem_bts_trsn').focus();
                    $('#iqc_oem_bts_message').text('OK GRN. PLEASE SCAN TR_SN.').css("color", "green");
                }
            } else {
                $('#iqc_oem_bts_message').text(response.Message).css("color", "red");
                $("#iqc_oem_bts_grn").focus();
            }
        })
        .catch(error => {
            iqc_oem_bts_show_message("Call API Fail", error, "#EF5350", "error")
        });
}

function iqc_oem_bts_check_trsn(grn, trsn) {
    data_input = {
        'IN_DB': iqc_oem_bts_in_db,
        'IN_SP': iqc_oem_bts_in_sp,
        'IN_EVENT': 'CHECK_TRSN',
        'IN_DATA': '{"GRN": "' + grn + '", "TRSN": "' + trsn + '"}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    iqc_oem_bts_get_grn_data(grn);
                    $("#iqc_oem_bts_trsn").focus();
                    $("#iqc_oem_bts_trsn").select();
                    $('#iqc_oem_bts_message').text('OK TR_SN: ' + trsn).css("color", "green");
                }
            } else {
                $("#iqc_oem_bts_trsn").focus();
                $("#iqc_oem_bts_trsn").select();
                $('#iqc_oem_bts_message').text(response.Message).css("color", "red");
            }
        })
        .catch(error => {
            iqc_oem_bts_show_message("Call API Fail", error, "#EF5350", "error")
        });
}

function iqc_oem_bts_get_grn_data(grn) {
    data_input = {
        'IN_DB': iqc_oem_bts_in_db,
        'IN_SP': iqc_oem_bts_in_sp,
        'IN_EVENT': 'GET_GRN_DATA',
        'IN_DATA': '{"GRN": "' + grn + '"}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    iqc_oem_bts_reset_data_table();
                    show_datagrid(dt, '#iqc_oem_bts_data_table', script_input);
                }
            } else {
                $('#iqc_oem_bts_message').text(response.Message).css("color", "red");
            }
        })
        .catch(error => {
            iqc_oem_bts_show_message("Call API Fail", error, "#EF5350", "error")
        });
}