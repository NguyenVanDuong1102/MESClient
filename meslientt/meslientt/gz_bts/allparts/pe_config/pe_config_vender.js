pe_config_vender_in_dp = sessionStorage.getItem("DB_NAME");
pe_config_vender_in_sp = "MES1.PE_CONFIG_VENDER";

var pe_config_vender_rowid;
var script_input = '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';

$(function(){
    //#region ---------------- Begin: GET DATA ----------------
    pe_config_vender_get_data();

    $('#pe_config_vender_btn_refresh').click(function(){
        pe_config_vender_reset_data_table();
        pe_config_vender_get_data();
    });
    //#endregion ---------------- End: GET DATA ----------------
    

    //#region ---------------- Begin: ADD NEW CONFIG ----------------
    $('#pe_config_vender_btnconfirm_add').click(function(){
        let vender_code = $('#pe_config_vender_vender_code').val().trim();
        let vender_name = $('#pe_config_vender_vender_name').val().trim();
        let vender_name_en = $('#pe_config_vender_vender_name_en').val().trim();
        let emp_no = sessionStorage.getItem("EMP_NO").trim();

        if (vender_code === '' || vender_name === '' || vender_name_en === '') {
            pe_config_vender_show_message("Error", "PLEASE ENTER FULL DATA.", "#EF5350", "error");
        }
        else {
            pe_config_vender_add_config(vender_code, vender_name, vender_name_en, emp_no);
        }
    });
    //#endregion ---------------- End: ADD NEW CONFIG ----------------


    //#region ---------------- Begin: EDIT CONFIG ----------------
    $('#pe_config_vender_data_table-update-modal').on('show.bs.modal', function (event) {
        pe_config_vender_rowid = $(event.relatedTarget).data('val');
        pe_config_vender_get_data_by_rowid(pe_config_vender_rowid);
    });

    $('#pe_config_vender_btnconfirm_update').click(function(){
        let vender_code = $('#pe_config_vender_vender_code_1').val().trim();
        let vender_name = $('#pe_config_vender_vender_name_1').val().trim();
        let vender_name_en = $('#pe_config_vender_vender_name_en_1').val().trim();
        let emp_no = sessionStorage.getItem("EMP_NO").trim();
        let ip_client = sessionStorage.getItem("IP_CLIENT").trim();

        if (vender_code === '' || vender_name === '' || vender_name_en === '') {
            pe_config_vender_show_message("Error", "PLEASE ENTER FULL DATA.", "#EF5350", "error");
        }
        else {
            pe_config_vender_edit_config(vender_code, vender_name, vender_name_en, emp_no, ip_client);
        }
    });
    //#endregion ---------------- End: EDIT CONFIG ----------------


    //#region ---------------- Begin: DELETE CONFIG ----------------
    $('#pe_config_vender_data_table-delete-modal').on('show.bs.modal', function (event) {
        pe_config_vender_rowid = $(event.relatedTarget).data('val');
    });

    $('#pe_config_vender_btnconfirm_delete').click(function(){
        let emp_no = sessionStorage.getItem("EMP_NO").trim();
        let ip_client = sessionStorage.getItem("IP_CLIENT").trim();
        pe_config_vender_delete_config(emp_no, ip_client, pe_config_vender_rowid);
    });
    //#endregion ---------------- End: DELETE CONFIG ----------------
});

//#region ---------------- Begin: GET DATA ----------------
function pe_config_vender_get_data() {
    data_input = {
        'IN_DB': pe_config_vender_in_dp,
        'IN_SP': pe_config_vender_in_sp,
        'IN_EVENT': 'GET_DATA',
        'IN_DATA': '{}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    show_datagrid(dt, '#pe_config_vender_data_table', script_input);
                }
                else {
                    pe_config_vender_show_message("Error", "NO DATA", "#EF5350", "error")
                }
            } else {
                pe_config_vender_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            pe_config_vender_show_message("Call API Fail", error, "#EF5350", "error")
        });
}
//#endregion ---------------- End: GET DATA ----------------


//#region ---------------- Begin: ADD NEW CONFIG ----------------
function pe_config_vender_add_config(vender_code, vender_name, vender_name_en, emp_no) {
    data_input = {
        'IN_DB': pe_config_vender_in_dp,
        'IN_SP': pe_config_vender_in_sp,
        'IN_EVENT': 'ADD_CONFIG',
        'IN_DATA': '{"VENDER_CODE": "' + vender_code 
        + '", "VENDER_NAME": "' + vender_name 
        + '", "VENDER_NAME_EN": "' + vender_name_en 
        + '", "EMP_NO": "' + emp_no 
        + '"}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    pe_config_vender_reset_data_table();
                    pe_config_vender_get_data();
                    pe_config_vender_show_message("SUCCESS", "ADD CONFIG SUCCESSFULLY.", "green", "success");
                }
            } else {
                pe_config_vender_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            pe_config_vender_show_message("Call API Fail", error, "#EF5350", "error")
        });
}
//#endregion ---------------- End: ADD NEW CONFIG ----------------


//#region ---------------- Begin: EDIT CONFIG ----------------
function pe_config_vender_get_data_by_rowid(pe_config_vender_rowid) {
    const data_input = {
        'IN_DB': pe_config_vender_in_dp,
        'IN_SP': pe_config_vender_in_sp,
        'IN_EVENT': 'GET_DATA_BY_ROWID',
        'IN_DATA': '{"ROW_ID": "' + pe_config_vender_rowid + '"}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                let dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    $('#pe_config_vender_vender_code_1').val(dt[0].VENDER_CODE);
                    $('#pe_config_vender_vender_name_1').val(dt[0].VENDER_NAME);
                    $('#pe_config_vender_vender_name_en_1').val(dt[0].VENDER_NAME_EN);
                }
                else {
                    pe_config_vender_show_message("Error", "NO DATA", "#EF5350", "error")
                }
            } else {
                pe_config_vender_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            pe_config_vender_show_message("Call API Fail", error, "#EF5350", "error")
        });
}

function pe_config_vender_edit_config(vender_code, vender_name, vender_name_en, emp_no, ip_client) {
    data_input = {
        'IN_DB': pe_config_vender_in_dp,
        'IN_SP': pe_config_vender_in_sp,
        'IN_EVENT': 'EDIT_CONFIG',
        'IN_DATA': '{"VENDER_CODE": "' + vender_code 
        + '", "VENDER_NAME": "' + vender_name 
        + '", "VENDER_NAME_EN": "' + vender_name_en 
        + '", "EMP_NO": "' + emp_no 
        + '", "IP_CLIENT": "' + ip_client 
        + '", "ROW_ID": "' + pe_config_vender_rowid 
        + '"}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    pe_config_vender_reset_data_table();
                    pe_config_vender_get_data();
                    pe_config_vender_show_message("SUCCESS", "EDIT CONFIG SUCCESSFULLY.", "green", "success");
                }
            } else {
                pe_config_vender_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            pe_config_vender_show_message("Call API Fail", error, "#EF5350", "error")
        });
}
//#endregion ---------------- End: EDIT CONFIG ----------------


//#region ---------------- Begin: DELETE CONFIG ----------------
function pe_config_vender_delete_config(emp_no, ip_client, pe_config_vender_rowid) {
    data_input = {
        'IN_DB': pe_config_vender_in_dp,
        'IN_SP': pe_config_vender_in_sp,
        'IN_EVENT': 'DELETE_CONFIG',
        'IN_DATA': '{"EMP_NO": "' + emp_no 
        + '", "IP_CLIENT": "' + ip_client 
        + '", "ROW_ID": "' + pe_config_vender_rowid 
        + '"}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    pe_config_vender_reset_data_table();
                    pe_config_vender_get_data();
                    pe_config_vender_show_message("SUCCESS", "DELETE CONFIG SUCCESSFULLY.", "green", "success");
                }
            } else {
                pe_config_vender_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            pe_config_vender_show_message("Call API Fail", error, "#EF5350", "error")
        });
}
//#endregion ---------------- End: DELETE CONFIG ----------------


//#region ---------------- Begin: GENERAL FUNCTIONS ----------------

function pe_config_vender_show_message(title, text, color, type) {
    swal({
        title: title,
        text: text,
        confirmButtonColor: color,
        type: type
    });
}

function pe_config_vender_reset_data_table() {
    $('#pe_config_vender_div_data_table').html('<table id="pe_config_vender_data_table" class="table datatable-basic datatable-button-init-basic table-bordered table-striped table-hover"></table>');
}

//#endregion ---------------- End: GENERAL FUNCTIONS ----------------