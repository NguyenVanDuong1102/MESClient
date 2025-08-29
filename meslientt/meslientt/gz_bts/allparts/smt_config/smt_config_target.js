const smt_config_target_in_db = sessionStorage.getItem("DB_NAME")
const smt_config_target_in_sp = "MES1.SMT_CONFIG_TARGET";

let smt_config_target_rowid;
const script_input = '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';


$(function () {
    $("#smt_config_target_start_time").val(SmtConfigTargetGetCurrentDate());
    $("#smt_config_target_start_time_1").val(SmtConfigTargetGetCurrentDate());
    //#region -------------------- Begin: GET DATA ------------------------------
    smt_config_target_get_data();

    const inputTargetAdd = document.getElementById('smt_config_target_target_value');
    const inputTargetEdit = document.getElementById('smt_config_target_target_value_1');
    
    const validateTargetInput = (event) => {
        const input = event.target;
        
        // Always clean the input to contain only digits
        const cleanedValue = input.value.replace(/\D/g, '');
        input.value = cleanedValue;
        
        // Giới hạn độ dài tối đa là 7 ký tự
        if (cleanedValue.length > 7) {
            input.value = cleanedValue.substring(0, 7);
        }
        
        // Kiểm tra giá trị phải lớn hơn 0
        if (cleanedValue === '0') {
            input.value = '';
            smt_config_target_show_message('Error', 'Target value must be larger than 0', '#EF5350', 'error');
        }
    };
    inputTargetAdd?.addEventListener('input', validateTargetInput);
    inputTargetEdit?.addEventListener('input', validateTargetInput);

    $('#smt_config_target_btn_refresh').click(function () {
        smt_config_target_reset_data_table();
        smt_config_target_get_data();
    });
    //#endregion ----------------- End: GET DATA --------------------------------


    //#region -------------------- Begin: ADD NEW CONFIG ------------------------
    $('#smt_config_target_add_config_modal').on('show.bs.modal', function () {
        smt_config_target_get_model_name();
        smt_config_target_get_line_name();
    })

    $('#smt_config_target_btnconfirm_add').click(function () {
        let model_name = $('#smt_config_target_model_name').val().trim();
        let line_name = $('#smt_config_target_line_name').val().trim();
        let station = $('#smt_config_target_station').val().trim();
        let target_value = $('#smt_config_target_target_value').val().trim();
        let emp_no = sessionStorage.getItem("EMP_NO").trim();
        let ip = sessionStorage.getItem("IP_CLIENT").trim();
        let start_time = $('#smt_config_target_start_time').val().replace("T", " ");

        if (model_name === '' || line_name === '' || station === '' || target_value === '') {
            smt_config_target_show_message("Error", "PLEASE ENTER FULL DATA.", "#EF5350", "error");
        }
        else {
            smt_config_target_add_config(model_name, line_name, station, target_value, emp_no, ip, start_time);
        }
    });
    //#endregion ----------------- End: ADD NEW CONFIG --------------------------


    //#region -------------------- Begin: EDIT CONFIG ---------------------------
    $('#smt_config_target_data_table-update-modal').on('show.bs.modal', function (event) {
        smt_config_target_rowid = $(event.relatedTarget).data('val');
        smt_config_target_get_data_by_rowid(smt_config_target_rowid);
    });

    $('#smt_config_target_btnconfirm_update').click(function () {
        let model_name = $('#smt_config_target_model_name_1').val().trim();
        let line_name = $('#smt_config_target_line_name_1').val().trim();
        let station = $('#smt_config_target_station_1').val().trim();
        let target_value = $('#smt_config_target_target_value_1').val();
        let ip = sessionStorage.getItem("IP_CLIENT").trim();
        let emp_no = sessionStorage.getItem("EMP_NO").trim();
        let start_time = $('#smt_config_target_start_time_1').val().replace("T", " ");
        if (target_value === '') {
            smt_config_target_show_message("Error", "PLEASE ENTER FULL DATA.", "#EF5350", "error");
        }
        else {
            smt_config_target_edit_config(target_value, ip, emp_no, model_name, line_name, station, start_time);
        }
    })
    //#endregion ----------------- End: EDIT CONFIG -----------------------------


    //#region -------------------- Begin: DELETE CONFIG -------------------------
    $('#smt_config_target_data_table-delete-modal').on('show.bs.modal', function (event) {
        smt_config_target_rowid = $(event.relatedTarget).data('val');
    });

    $('#smt_config_target_btnconfirm_delete').click(function () {
        let emp_no = sessionStorage.getItem("EMP_NO").trim();
        let ip_client = sessionStorage.getItem("IP_CLIENT").trim();
        smt_config_target_delete_config(emp_no, ip_client, smt_config_target_rowid);
    });
    //#endregion ----------------- End: DELETE CONFIG ---------------------------

});

//#region -------------------- Begin: GET DATA ----------------------------------
function smt_config_target_get_data() {
    data_input = {
        'IN_DB': smt_config_target_in_db,
        'IN_SP': smt_config_target_in_sp,
        'IN_EVENT': 'GET_DATA',
        'IN_DATA': '{}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    show_datagrid(dt, '#smt_config_target_data_table', script_input);
                }
                else {
                    smt_config_target_show_message("Error", "NO DATA", "#EF5350", "error")
                }
            }
            else {
                smt_config_target_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            smt_config_target_show_message("Call API Fail", error, "#EF5350", "error")
        });
}

function smt_config_target_get_model_name() {
    data_input = {
        'IN_DB': smt_config_target_in_db,
        'IN_SP': smt_config_target_in_sp,
        'IN_EVENT': 'GET_MODEL_NAME',
        'IN_DATA': '{}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                const dt = RemoveNull(response.Data);
                let slModelName = document.getElementById('smt_config_target_model_name');
                if (dt.length > 0) {
                    for (let i = 0; i < dt.length; i++) {
                        let option = document.createElement('option');
                        const modelName = dt[i].MODEL_NAME;
                        option.value = modelName;
                        option.text = modelName;
                        slModelName.appendChild(option);
                    }
                    $('#smt_config_target_model_name').select2();
                }
                else {
                    smt_config_target_show_message("Error", "Cannot get model name from Allparts system, Please call IT check!", "#EF5350", "error")
                }
            }
            else {
                smt_config_target_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            smt_config_target_show_message("Call API Fail", error, "#EF5350", "error")
        });
}

function smt_config_target_get_line_name() {
    data_input = {
        'IN_DB': smt_config_target_in_db,
        'IN_SP': smt_config_target_in_sp,
        'IN_EVENT': 'GET_LINE_NAME',
        'IN_DATA': '{}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                const dt = RemoveNull(response.Data);
                let slLineName = document.getElementById('smt_config_target_line_name');
                if (dt.length > 0) {
                    for (let i = 0; i < dt.length; i++) {
                        let option = document.createElement('option');
                        const lineName = dt[i].LINE_NAME;
                        option.value = lineName;
                        option.text = lineName;
                        slLineName.appendChild(option);
                    }
                    $('#smt_config_target_line_name').select2({

                    });
                }
                else {
                    smt_config_target_show_message("Error", "Cannot get line name from Allparts system, Please call IT check!", "#EF5350", "error")
                }
            }
            else {
                smt_config_target_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            smt_config_target_show_message("Call API Fail", error, "#EF5350", "error")
        });
}
//#endregion ----------------- End: GET DATA ------------------------------------


//#region -------------------- Begin: ADD NEW CONFIG ----------------------------------
function smt_config_target_add_config(model_name, line_name, station, target_value, emp_no, ip, start_time) {
    data_input = {
        'IN_DB': smt_config_target_in_db,
        'IN_SP': smt_config_target_in_sp,
        'IN_EVENT': 'ADD_CONFIG',
        'IN_DATA': '{"MODEL_NAME": "' + model_name
            + '", "LINE_NAME": "' + line_name
            + '", "STATION": "' + station
            + '", "TARGET_VALUE": "' + target_value
            + '", "EMP_NO": "' + emp_no
            + '", "IP_CLIENT": "' + ip
            + '", "START_TIME": "' + start_time
            + '"}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    smt_config_target_reset_data_table();
                    smt_config_target_get_data();
                    smt_config_target_show_message("SUCCESS", "ADD CONFIG SUCCESSFULLY.", "green", "success");
                    $('#smt_config_target_add_config_modal').modal('hide');
                }
            }
            else {
                smt_config_target_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            smt_config_target_show_message("Call API Fail", error, "#EF5350", "error")
        });
}


//#endregion ----------------- End: ADD NEW CONFIG ------------------------------------


//#region -------------------- Begin: EDIT CONFIG ---------------------------------------
function smt_config_target_get_data_by_rowid(smt_config_target_rowid) {
    const data_input = {
        'IN_DB': smt_config_target_in_db,
        'IN_SP': smt_config_target_in_sp,
        'IN_EVENT': 'GET_DATA_BY_ROWID',
        'IN_DATA': '{"ROW_ID": "' + smt_config_target_rowid + '"}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                let dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    $('#smt_config_target_model_name_1').val(dt[0].MODEL_NAME);
                    $('#smt_config_target_line_name_1').val(dt[0].LINE_NAME);
                    $('#smt_config_target_station_1').val(dt[0].STATION);
                    $('#smt_config_target_target_value_1').val(dt[0].TARGET_VALUE);
                }
                else {
                    smt_config_target_show_message("Error", "NO DATA", "#EF5350", "error")
                }
            }
            else {
                smt_config_target_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            smt_config_target_show_message("Call API Fail", error, "#EF5350", "error")
        });
}

function smt_config_target_edit_config(target_value, ip, emp_no, model_name, line_name, station, start_time) {
    data_input = {
        'IN_DB': smt_config_target_in_db,
        'IN_SP': smt_config_target_in_sp,
        'IN_EVENT': 'EDIT_CONFIG',
        'IN_DATA': "{'TARGET_VALUE': '" + target_value
            + "', 'EMP_NO': '" + emp_no
            + "', 'IP_CLIENT': '" + ip
            + "', 'ROW_ID': '" + smt_config_target_rowid
            + "', 'START_TIME': '" + start_time
            + "'}"
    }

    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    smt_config_target_reset_data_table();
                    smt_config_target_get_data();
                    smt_config_target_show_message("SUCCESS", "EDIT CONFIG SUCCESSFULLY.", "green", "success");
                    $('#smt_config_target_data_table-update-modal').modal('hide');
                }
            }
            else {
                smt_config_target_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            smt_config_target_show_message("Call API Fail", error, "#EF5350", "error")
        });
}
//#endregion ----------------- End: EDIT CONFIG -----------------------------------------


//#region -------------------- Begin: DELETE CONFIG -----------------------------------
function smt_config_target_delete_config(emp_no, ip_client, smt_config_target_rowid) {
    data_input = {
        'IN_DB': smt_config_target_in_db,
        'IN_SP': smt_config_target_in_sp,
        'IN_EVENT': 'DELETE_CONFIG',
        'IN_DATA': '{"EMP_NO": "' + emp_no
            + '", "IP_CLIENT": "' + ip_client
            + '", "ROW_ID": "' + smt_config_target_rowid
            + '"}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    smt_config_target_reset_data_table();
                    smt_config_target_get_data();
                    smt_config_target_show_message("SUCCESS", "DELETE CONFIG SUCCESSFULLY.", "green", "success");
                }
            }
            else {
                smt_config_target_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            smt_config_target_show_message("Call API Fail", error, "#EF5350", "error")
        });
}
//#endregion ----------------- End: DELETE CONFIG -------------------------------------

//#region -------------------- Begin: GENERAL FUNCTIONS -------------------------
function smt_config_target_show_message(title, text, color, type) {
    swal({
        title: title,
        text: text,
        confirmButtonColor: color,
        type: type
    });
}

function smt_config_target_reset_data_table() {
    $('#smt_config_target_div_data_table').html('<table id="smt_config_target_data_table" class="table datatable-basic datatable-button-init-basic table-bordered table-striped table-bordered">');
}
//#endregion ----------------- End: GENERAL FUNCTIONS ---------------------------

function SmtConfigTargetGetCurrentDate() {
    const now = new Date();
    const year = now.getFullYear();
    const month = ('0' + (now.getMonth() + 1)).slice(-2);
    const day = ('0' + now.getDate()).slice(-2);
    const hours = ('0' + now.getHours()).slice(-2);
    const minutes = ('0' + now.getMinutes()).slice(-2);
    const currentDateTimeString = year + '-' + month + '-' + day + 'T' + hours + ':' + minutes;
    return currentDateTimeString;
}
