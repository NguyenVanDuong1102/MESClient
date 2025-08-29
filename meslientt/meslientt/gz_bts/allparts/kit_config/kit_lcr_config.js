kit_lcr_config_in_db = sessionStorage.getItem("DB_NAME")
kit_lcr_config_in_sp = "MES1.KIT_LCR_CONFIG";

var kit_lcr_config_rowid;
var script_input = '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';


$(function(){
    //#region -------------------- Begin: GET DATA ------------------------------
    kit_lcr_config_get_data();

    $('#kit_lcr_config_btn_refresh').click(function(){
        kit_lcr_config_reset_data_table();
        kit_lcr_config_get_data();
    });
    //#endregion ----------------- End: GET DATA --------------------------------


    //#region -------------------- Begin: ADD NEW CONFIG ------------------------
    $('#kit_lcr_config_btn_add_config').click(function(){
        kit_lcr_config_get_data_kp_no_unit();
        kit_lcr_config_get_data_kp_test_type();
    });

    $('#kit_lcr_config_btnconfirm_add').click(function() {
        let model_name = $('#kit_lcr_config_model_name').val();
        let cust_kp_no = $('#kit_lcr_config_cust_kp_no').val();
        let standard_value = $('#kit_lcr_config_standard_value').val();
        let max_value = $('#kit_lcr_config_max_value').val();
        let min_value = $('#kit_lcr_config_min_value').val();
        let kp_no_unit = $('#kit_lcr_config_kp_no_unit').val();
        let kp_test_type = $('#kit_lcr_config_kp_test_type').val();
        let emp_no = sessionStorage.getItem("EMP_NO").trim();
        

        if (model_name === '' || cust_kp_no === '' || standard_value === '' || max_value === '' || min_value === '' ) {
            kit_lcr_config_show_message("Error", "PLEASE ENTER FULL DATA.", "#EF5350", "error");
        }
        else {
            kit_lcr_config_add_config(model_name, cust_kp_no, standard_value, max_value, min_value, kp_no_unit, kp_test_type, emp_no);
        }
    });
    //#endregion ----------------- End: ADD NEW CONFIG --------------------------


    //#region -------------------- Begin: EDIT CONFIG ---------------------------
    $('#kit_lcr_config_data_table-update-modal').on('show.bs.modal', function (event) {
        kit_lcr_config_rowid = $(event.relatedTarget).data('val');
        kit_lcr_config_get_data_kp_no_unit();
        kit_lcr_config_get_data_kp_test_type();
        kit_lcr_config_get_data_by_rowid(kit_lcr_config_rowid);
    });

    $('#kit_lcr_config_btnconfirm_update').click(function(){
        let model_name = $('#kit_lcr_config_model_name_1').val();
        let standard_value = $('#kit_lcr_config_standard_value_1').val();
        let max_value = $('#kit_lcr_config_max_value_1').val();
        let min_value = $('#kit_lcr_config_min_value_1').val();
        let kp_no_unit = $('#kit_lcr_config_kp_no_unit_1').val();
        let kp_test_type = $('#kit_lcr_config_kp_test_type_1').val();
        let ip = sessionStorage.getItem("IP_CLIENT").trim();
        let emp_no = sessionStorage.getItem("EMP_NO").trim();

        if (model_name === '' || standard_value === '' || max_value === '' || min_value === '' ) {
            kit_lcr_config_show_message("Error", "PLEASE ENTER FULL DATA.", "#EF5350", "error");
        }
        else {
            kit_lcr_config_edit_config(model_name, standard_value, max_value, min_value, kp_no_unit, kp_test_type, ip, emp_no);
            console.log('rowid: ', kit_lcr_config_rowid);
            console.log(data_input);
        }
    })
    //#endregion ----------------- End: EDIT CONFIG -----------------------------


    //#region -------------------- Begin: DELETE CONFIG -------------------------
    $('#kit_lcr_config_data_table-delete-modal').on('show.bs.modal', function (event) {
        kit_lcr_config_rowid = $(event.relatedTarget).data('val');
    });

    $('#kit_lcr_config_btnconfirm_delete').click(function(){
        let emp_no = sessionStorage.getItem("EMP_NO").trim();
        let ip_client = sessionStorage.getItem("IP_CLIENT").trim();
        kit_lcr_config_delete_config(emp_no, ip_client, kit_lcr_config_rowid);
    });
    //#endregion ----------------- End: DELETE CONFIG ---------------------------
   
});

//#region -------------------- Begin: GET DATA ----------------------------------
function kit_lcr_config_get_data(){
    data_input = {
        'IN_DB': kit_lcr_config_in_db,
        'IN_SP': kit_lcr_config_in_sp,
        'IN_EVENT': 'GET_DATA',
        'IN_DATA': '{}'
    }
    call_api(data_input)
        .then(response =>  {
            if (response.Message.substring(0,2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    show_datagrid(dt, '#kit_lcr_config_data_table', script_input);
                }
                else {
                    kit_lcr_config_show_message("Error", "NO DATA", "#EF5350", "error")
                }
            }
            else {
                kit_lcr_config_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            kit_lcr_config_show_message("Call API Fail", error, "#EF5350", "error")
        });
}
//#endregion ----------------- End: GET DATA ------------------------------------


//#region -------------------- Begin: ADD NEW CONFIG ----------------------------------
function kit_lcr_config_add_config(model_name, cust_kp_no, standard_value, max_value, min_value, kp_no_unit, kp_test_type, emp_no){
    data_input = {
        'IN_DB': kit_lcr_config_in_db,
        'IN_SP': kit_lcr_config_in_sp,
        'IN_EVENT': 'ADD_CONFIG',
        'IN_DATA': '{"MODEL_NAME": "' + model_name
        + '", "CUST_KP_NO": "' + cust_kp_no
        + '", "STANDARD_VALUE": "' + standard_value
        + '", "MAX_VALUE": "' + max_value
        + '", "MIN_VALUE": "' + min_value
        + '", "KP_NO_UNIT": "' + kp_no_unit
        + '", "KP_TEST_TYPE": "' + kp_test_type
        + '", "EMP_NO": "' + emp_no
        + '"}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0,2).toUpperCase() == 'OK' && response.Code == '1'){
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    kit_lcr_config_reset_data_table();
                    kit_lcr_config_get_data();
                    kit_lcr_config_show_message("SUCCESS", "ADD CONFIG SUCCESSFULLY.", "green", "success");
                }
            }
            else {
                kit_lcr_config_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            kit_lcr_config_show_message("Call API Fail", error, "#EF5350", "error")
        });
}

function kit_lcr_config_get_data_kp_no_unit(){
    data_input = {
        'IN_DB': kit_lcr_config_in_db,
        'IN_SP': kit_lcr_config_in_sp,
        'IN_EVENT': 'GET_KP_NO_UNIT_DATA',
        'IN_DATA': '{}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0,2).toUpperCase() == 'OK' && response.Code == '1'){
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    $('#kit_lcr_config_kp_no_unit option').remove();
                    $('#kit_lcr_config_kp_no_unit_1 option').remove();
                    dt.forEach(element => {
                        $('#kit_lcr_config_kp_no_unit').append('<option value="'+element.KP_NO_UNIT+'">'+element.KP_NO_UNIT+'</option>')
                        $('#kit_lcr_config_kp_no_unit_1').append('<option value="'+element.KP_NO_UNIT+'">'+element.KP_NO_UNIT+'</option>')
                    });
                }
            } else {
                kit_lcr_config_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            kit_lcr_config_show_message("Call API Fail", error, "#EF5350", "error")
        })
}

function kit_lcr_config_get_data_kp_test_type(){
    data_input = {
        'IN_DB': kit_lcr_config_in_db,
        'IN_SP': kit_lcr_config_in_sp,
        'IN_EVENT': 'GET_KP_TEST_TYPE_DATA',
        'IN_DATA': '{}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0,2).toUpperCase() == 'OK' && response.Code == '1'){
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    $('#kit_lcr_config_kp_test_type option').remove();
                    $('#kit_lcr_config_kp_test_type_1 option').remove();                   
                    dt.forEach(element => {
                        $('#kit_lcr_config_kp_test_type').append('<option value="'+element.DATA2+'">'+element.DATA2+'</option>')
                        $('#kit_lcr_config_kp_test_type_1').append('<option value="'+element.DATA2+'">'+element.DATA2+'</option>')
                    });
                }
            } else {
                kit_lcr_config_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            kit_lcr_config_show_message("Call API Fail", error, "#EF5350", "error")
        })
}

//#endregion ----------------- End: ADD NEW CONFIG ------------------------------------


//#region -------------------- Begin: EDIT CONFIG ---------------------------------------
function kit_lcr_config_get_data_by_rowid(kit_lcr_config_rowid){
    const data_input = {
        'IN_DB': kit_lcr_config_in_db,
        'IN_SP': kit_lcr_config_in_sp,
        'IN_EVENT': 'GET_DATA_BY_ROWID',
        'IN_DATA': '{"ROW_ID": "' + kit_lcr_config_rowid + '"}'    
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0,2).toUpperCase() == 'OK' && response.Code == '1') {
                let dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    $('#kit_lcr_config_model_name_1').val(dt[0].MODEL_NAME);
                    $('#kit_lcr_config_cust_kp_no_1').val(dt[0].CUST_KP_NO);
                    $('#kit_lcr_config_standard_value_1').val(dt[0].STANDARD_VALUE);
                    $('#kit_lcr_config_max_value_1').val(dt[0].MAX_VALUE);
                    $('#kit_lcr_config_min_value_1').val(dt[0].MIN_VALUE);
                    $('#kit_lcr_config_kp_no_unit_1').val(dt[0].KP_NO_UNIT);
                    $('#kit_lcr_config_kp_test_type_1').val(dt[0].KP_TEST_TYPE);

                }
                else {
                    kit_lcr_config_show_message("Error", "NO DATA", "#EF5350", "error")
                }
            }
            else {
                kit_lcr_config_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            kit_lcr_config_show_message("Call API Fail", error, "#EF5350", "error")
        });
}

function kit_lcr_config_edit_config(model_name, standard_value, max_value, min_value, kp_no_unit, kp_test_type, ip, emp_no){
    data_input = {
        'IN_DB': kit_lcr_config_in_db,
        'IN_SP': kit_lcr_config_in_sp,
        'IN_EVENT': 'EDIT_CONFIG',
        'IN_DATA': '{"MODEL_NAME": "' + model_name
        + '", "STANDARD_VALUE": "' + standard_value
        + '", "MAX_VALUE": "' + max_value
        + '", "MIN_VALUE": "' + min_value
        + '", "KP_NO_UNIT": "' + kp_no_unit
        + '", "KP_TEST_TYPE": "' + kp_test_type
        + '", "IP_CLIENT": "' + ip
        + '", "EMP_NO": "' + emp_no
        + '"}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0,2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    kit_lcr_config_reset_data_table();
                    kit_lcr_config_get_data();
                    kit_lcr_config_show_message("SUCCESS", "EDIT CONFIG SUCCESSFULLY.", "green", "success");
                    
                }
            }
            else {
                kit_lcr_config_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            kit_lcr_config_show_message("Call API Fail", error, "#EF5350", "error")
        });
}
//#endregion ----------------- End: EDIT CONFIG -----------------------------------------


//#region -------------------- Begin: DELETE CONFIG -----------------------------------
function kit_lcr_config_delete_config(emp_no, ip_client, kit_lcr_config_rowid) {
    data_input = {
        'IN_DB': kit_lcr_config_in_db, 
        'IN_SP': kit_lcr_config_in_sp,
        'IN_EVENT': 'DELETE_CONFIG',
        'IN_DATA': '{"EMP_NO": "' + emp_no 
        + '", "IP_CLIENT": "' + ip_client 
        + '", "ROW_ID": "' + kit_lcr_config_rowid 
        + '"}' 
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0,2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    kit_lcr_config_reset_data_table();
                    kit_lcr_config_get_data();
                    kit_lcr_config_show_message("SUCCESS", "DELETE CONFIG SUCCESSFULLY.", "green", "success");
                }
            }
            else {
                kit_lcr_config_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            kit_lcr_config_show_message("Call API Fail", error, "#EF5350", "error")
        });
}
//#endregion ----------------- End: DELETE CONFIG -------------------------------------

//#region -------------------- Begin: GENERAL FUNCTIONS -------------------------
function kit_lcr_config_show_message(title, text, color, type){
    swal({
        title: title,
        text: text, 
        confirmButtonColor: color,
        type: type
    });
}

function kit_lcr_config_reset_data_table() {
    $('#kit_lcr_config_div_data_table').html('<table id="kit_lcr_config_data_table" class="table datatable-basic datatable-button-init-basic table-bordered table-striped table-bordered">');
}
//#endregion ----------------- End: GENERAL FUNCTIONS ---------------------------