kit_woaplist_in_db = sessionStorage.getItem("DB_NAME");
kit_woaplist_in_sp = "MES1.KIT_WOAPLIST";

var kit_woaplist_script_input = '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';
var kit_woaplist_query_type = "TRACK_AREA_QUERY";

$(function(){
    kit_woaplist_init_ui();

    $('#kit_woaplist_btn_track').click(function(){
        kit_woaplist_query_type = "TRACK_AREA_QUERY";
        kit_woaplist_init_ui();
        $('#kit_woaplist_label_tr_sn').show();
        $('#kit_woaplist_input_tr_sn').show();
        $('#kit_woaplist_btn_track').addClass('btn-primary');
        $('#kit_woaplist_btn_prepare').removeClass('btn-primary');
    });

    $('#kit_woaplist_btn_prepare').click(function(){
        kit_woaplist_query_type = "BT_MATERIAL_PREPARATION";
        kit_woaplist_init_ui();
        $('#kit_woaplist_label_tr_sn').hide();
        $('#kit_woaplist_input_tr_sn').hide();
        $('#kit_woaplist_btn_prepare').addClass('btn-primary');
        $('#kit_woaplist_btn_track').removeClass('btn-primary');
    });

    $('#kit_woaplist_input_wo').keypress(function(event){
        if (event.which === 13){
            let wo = $('#kit_woaplist_input_wo').val().trim();
            if (wo === '') {
                kit_woaplist_reset_ui();
                swal({
                    title: "Error",
                    text: "PLEASE ENTER WO",
                    confirmButtonColor: "#EF5350",
                    type: "error"
                });
            }
            else {
                kit_woaplist_get_wo_data(wo);
            }
        }
    });

    $('#kit_woaplist_select_line').change(function(event){
        let p_no = $('#kit_woaplist_input_pno').val();
        let p_version = $('#kit_woaplist_input_pversion').val();
        let line = $('#kit_woaplist_select_line').val();

        if (p_no === '' || p_version === '' || line === '') {
            swal({
                title: "Error",
                text: "PLEASE ENTER FULL DATA.",
                confirmButtonColor: "#EF5350",
                type: "error"
            });
        }
        else {
            kit_woaplist_get_cmb_face(p_no, p_version, line);
        }
    });

    $('#kit_woaplist_select_face').change(function(event){
        if (kit_woaplist_query_type === "BT_MATERIAL_PREPARATION") {
            let wo = $('#kit_woaplist_input_wo').val().trim();
            let p_no = $('#kit_woaplist_input_pno').val();
            let p_version = $('#kit_woaplist_input_pversion').val();
            let line = $('#kit_woaplist_select_line').val();
            let face = $('#kit_woaplist_select_face').val();
            let trsn = "NULL";

            if (wo === '' || p_no === '' || p_version === '' || line === '' || face === '') {
                swal({
                    title: "Error",
                    text: "PLEASE ENTER FULL DATA.",
                    confirmButtonColor: "#EF5350",
                    type: "error"
                });
            }
            else {
                kit_woaplist_get_data(wo, p_no, p_version, line, face, trsn);
            }
        }
        else {
            $('#kit_woaplist_input_tr_sn').prop('readonly', false);
        }
    });

    $('#kit_woaplist_input_tr_sn').keypress(function(event){
        if (event.which === 13){
            var wo = $('#kit_woaplist_input_wo').val().trim();
            var p_no = $('#kit_woaplist_input_pno').val();
            var p_version = $('#kit_woaplist_input_pversion').val();
            var line = $('#kit_woaplist_select_line').val();
            var face = $('#kit_woaplist_select_face').val();
            var trsn = $('#kit_woaplist_input_tr_sn').val().trim();

            if (wo === '' || p_no === '' || p_version === '' || line === '' || face === '' || trsn === '') {
                swal({
                    title: "Error",
                    text: "PLEASE ENTER FULL DATA.",
                    confirmButtonColor: "#EF5350",
                    type: "error"
                });
            }
            else {
                kit_woaplist_get_data(wo, p_no, p_version, line, face, trsn);
            }
        }
    });
});

function kit_woaplist_get_wo_data(wo) {
    data_input = {
        'IN_DB': kit_woaplist_in_db,
        'IN_SP': kit_woaplist_in_sp,
        'IN_EVENT': 'GET_WO_DATA',
        'IN_DATA': '{"WO": "' + wo + '"}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    let p_no = dt[0].P_NO;
                    let p_version = dt[0].P_VERSION;
                    $('#kit_woaplist_input_pno').val(p_no);
                    $('#kit_woaplist_input_pversion').val(p_version);
                    $('#kit_woaplist_select_line').prop('readonly', false);
                    $('#kit_woaplist_select_face option').not(':first').remove();
                    $('#kit_woaplist_div_data_table').html('<table id="kit_woaplist_data_table" class="table datatable-basic datatable-button-init-basic table-bordered table-striped table-hover"></table>');
                    kit_woaplist_get_cmb_line(p_no, p_version);
                }
            } else {
                kit_woaplist_reset_ui();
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

function kit_woaplist_get_cmb_line(p_no, p_version) {
    data_input = {
        'IN_DB': kit_woaplist_in_db,
        'IN_SP': kit_woaplist_in_sp,
        'IN_EVENT': 'GET_CMB_LINE',
        'IN_DATA': '{"P_NO": "' + p_no + '", "P_VERSION": "' + p_version + '"}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    $('#kit_woaplist_select_line option').not(':first').remove();
                    dt.forEach(element => {
                        $('#kit_woaplist_select_line').append('<option value="'+element.LINE+'">'+element.LINE+'</option>');
                    });
                }
            } else {
                swal({
                    title: "Error",
                    text: response.Message,
                    confirmButtonColor: "#EF5350",
                    type: "error"
                });
                $('#kit_woaplist_select_line').prop('readonly', true);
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

function kit_woaplist_get_cmb_face(p_no, p_version, line) {
    data_input = {
        'IN_DB': kit_woaplist_in_db,
        'IN_SP': kit_woaplist_in_sp,
        'IN_EVENT': 'GET_CMB_FACE',
        'IN_DATA': '{"P_NO": "' + p_no + '", "P_VERSION": "' + p_version + '", "LINE": "' + line + '"}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    $('#kit_woaplist_select_face option').not(':first').remove();
                    dt.forEach(element => {
                        $('#kit_woaplist_select_face').append('<option value="'+element.PROCESS_FLAG+'">'+element.PROCESS_FLAG+'</option>');
                    });
                    $('#kit_woaplist_select_face').prop('readonly', false);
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

function kit_woaplist_get_data(wo, p_no, p_version, line, face, trsn) {
    data_input = {
        'IN_DB': kit_woaplist_in_db,
        'IN_SP': kit_woaplist_in_sp,
        'IN_EVENT': 'GET_DATA',
        'IN_DATA': '{"WO": "' + wo + '", "P_NO": "' + p_no + '", "P_VERSION": "' + p_version + '", "LINE": "' + line + '", "FACE": "' + face + '", "TR_SN": "' + trsn + '", "QUERY_TYPE": "' + kit_woaplist_query_type + '"}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    $('#kit_woaplist_div_data_table').html('<table id="kit_woaplist_data_table" class="table datatable-basic datatable-button-init-basic table-bordered table-striped table-hover"></table>');
                    show_datagrid(dt, '#kit_woaplist_data_table', kit_woaplist_script_input);
                }
            } else {
                kit_woaplist_reset_ui();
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

function kit_woaplist_init_ui() {
    $('#kit_woaplist_input_pno').prop('readonly', true);
    $('#kit_woaplist_input_pversion').prop('readonly', true);
    
    $('#kit_woaplist_select_line').prop('readonly', true);
    $('#kit_woaplist_select_face').prop('readonly', true);
    $('#kit_woaplist_input_wo').val('');
    $('#kit_woaplist_input_pno').val('');
    $('#kit_woaplist_input_pversion').val('');
    
    $('#kit_woaplist_select_line option').not(':first').remove();
    $('#kit_woaplist_select_face option').not(':first').remove();
    $("#kit_woaplist_input_wo").focus();
    $('#kit_woaplist_div_data_table').html('<table id="kit_woaplist_data_table" class="table datatable-basic datatable-button-init-basic table-bordered table-striped table-hover"></table>');
    
    if(kit_woaplist_query_type == "BT_MATERIAL_PREPARATION"){
        $('#kit_woaplist_input_tr_sn').prop('readonly', true);
        $('#kit_woaplist_input_tr_sn').val('');
        $('#kit_woaplist_input_tr_sn').hide();
        $('#kit_woaplist_label_tr_sn').hide();
    }else{
        $('#kit_woaplist_input_tr_sn').prop('readonly', false);
        $('#kit_woaplist_input_tr_sn').val('');
        $('#kit_woaplist_input_tr_sn').show();
        $('#kit_woaplist_label_tr_sn').show();
    }
    
}

function kit_woaplist_reset_ui() {
    $('#kit_woaplist_input_pno').val('');
    $('#kit_woaplist_input_pversion').val('');
    $('#kit_woaplist_select_line option').not(':first').remove();
    $('#kit_woaplist_select_face option').not(':first').remove();
    $('#kit_woaplist_div_data_table').html('<table id="kit_woaplist_data_table" class="table datatable-basic datatable-button-init-basic table-bordered table-striped table-hover"></table>');
}