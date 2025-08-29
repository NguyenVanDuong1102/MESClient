smt_check_feeder_in_db = sessionStorage.getItem("DB_NAME");
smt_check_feeder_in_sp = "MES1.SMT_CHECK_FEEDER";

var script_input = '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';

$(function(){
    smt_check_feeder_data();

    $('#smt_check_feeder_btn_refresh').click(function () {
        smt_check_feeder_data();
    });
   
});

function smt_check_feeder_reset_data_table() {
    $('#smt_check_feeder_div_data_table').html('<table id="smt_check_feeder_data_table" class="table datatable-basic datatable-button-init-basic table-bordered table-striped"></table>');
}

function smt_check_feeder_data() {
    data_input = {
        'IN_DB': smt_check_feeder_in_db,
        'IN_SP': smt_check_feeder_in_sp,
        'IN_EVENT': 'SEARCH_ALL',
        'IN_DATA': '{}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    smt_check_feeder_reset_data_table();
					show_datagrid(dt, '#smt_check_feeder_data_table', script_input);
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

