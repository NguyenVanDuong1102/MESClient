smt_managebt_in_db = sessionStorage.getItem("DB_NAME");
smt_managebt_in_sp = "MES1.SMT_MANAGEBT";

var script_input = '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';

$(function(){
    smt_managebt_get_kp_error_data();

    $('#smt_managebt_btn_refresh').click(function () {
        smt_managebt_get_kp_error_data();
    });

    $('#smt_managebt_btnconfirm_search').click(function () {
        var psn = $('#smt_managebt_input_psn').val().trim();
        var face = $('#smt_managebt_input_processflag').val();
        if (psn === '' || face === '') {
            var text = (psn === ''?"P_SN":"PROCESS_FLAG");
            swal({
                title: "Error",
                text: "PLEASE ENTER " + text,
                confirmButtonColor: "#EF5350",
                type: "error"
            });
        }
        else {
            smt_managebt_get_autoscan_data(psn, face);
        }
    });
});

function smt_managebt_reset_data_table() {
    $('#smt_managebt_div_data_table').html('<table id="smt_managebt_data_table" class="table datatable-basic datatable-button-init-basic table-bordered table-striped"></table>');
}

function smt_managebt_get_kp_error_data() {
    data_input = {
        'IN_DB': smt_managebt_in_db,
        'IN_SP': smt_managebt_in_sp,
        'IN_EVENT': 'GET_KPNO_ERROR',
        'IN_DATA': '{}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    smt_managebt_reset_data_table();
					show_datagrid(dt, '#smt_managebt_data_table', script_input);
                }
            } else {
                swal({
                    title: "Error",
                    text: response.Message,
                    confirmButtonColor: "#EF5350",
                    type: "error"
                });
            }
        })
        .catch(error => {
            swal({
                title: "Call API Fail",
                text: error,
                confirmButtonColor: "#EF5350",
                type: "error"
            });
            console.error('Error during POST request:', error);
        });
}

function smt_managebt_get_autoscan_data(psn, face) {
    data_input = {
        'IN_DB': smt_managebt_in_db,
        'IN_SP': smt_managebt_in_sp,
        'IN_EVENT': 'GET_AUTOSCAN_DATA',
        'IN_DATA': '{"P_SN": "' + psn + '", "PROCESS_FLAG": "' + face + '"}'
    }

    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    smt_managebt_reset_data_table();
					show_datagrid(dt, '#smt_managebt_data_table', script_input);
                }
            } else {
                swal({
                    title: "Error",
                    text: response.Message,
                    confirmButtonColor: "#EF5350",
                    type: "error"
                });
                $("#smt_managebt_input_psn").focus();
            }
        })
        .catch(error => {
            swal({
                title: "Call API Fail",
                text: error,
                confirmButtonColor: "#EF5350",
                type: "error"
            });
            console.error('Error during POST request:', error);
        });
}