smt_stencil_in_dp = sessionStorage.getItem("DB_NAME");
smt_stencil_in_sp = "MES1.SMT_STENCIL";

var script_input = '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';

$(function(){
    smt_stencil_get_list_stencil();

    $('#smt_stencil_btn_list_alarm').click(function(){
        smt_stencil_reset_data_table();
        smt_stencil_get_list_alarm();
    });

    $('#smt_stencil_btn_refresh').click(function(){
        smt_stencil_reset_data_table();
        smt_stencil_get_list_stencil();
    });

    // ---------------- Begin: Online stencil ----------------
    $('#smt_stencil_btn_online_stencil').click(function(){
        smt_stencil_init_online_stencil();
    });

    $('#smt_stencil-stencilsn-1').keypress(function(event){
        if (event.which === 13){
            var stencil_sn = $('#smt_stencil-stencilsn-1').val().trim();
            smt_stencil_get_stencil_data(stencil_sn);
        }
    });

    $('#smt_stencil-btnconfirm-1').click(function(){
        var stencil_sn = $('#smt_stencil-stencilsn-1').val().trim();
        var line = $('#smt_stencil-line-1').val();
        var station = $('#smt_stencil-station-1').val();
        var wo = $('#smt_stencil-wo-1').val();
        var emp = sessionStorage.getItem("EMP_NO").trim();

        if (stencil_sn === '' || line === '' || station === '' || wo === '' || emp === '') {
            swal({
                title: "Error",
                text: 'PLEASE ENTER FULL DATA.',
                confirmButtonColor: "#EF5350",
                type: "error"
            });
        }
        else {
            smt_stencil_online_stencil(stencil_sn, line, station, wo, emp);
        }
    });
    // ---------------- End: Online stencil ----------------


    // ---------------- Begin: Offline stencil ----------------
    $('#smt_stencil_btn_offline_stencil').click(function(){
        smt_stencil_init_offline_stencil();
    });

    $('#smt_stencil-btnconfirm-2').click(function(){
        var stencil_sn = $('#smt_stencil-stencilsn-2').val().trim();
        var emp = $('#smt_stencil-emp-2').val().toUpperCase();

        if (stencil_sn === '' || emp === '') {
            swal({
                title: "Error",
                text: 'PLEASE ENTER FULL DATA.',
                confirmButtonColor: "#EF5350",
                type: "error"
            });
        }
        else {
            smt_stencil_offline_stencil(stencil_sn, emp);
        }
    });
    // ---------------- End: Offline stencil ----------------


    // ---------------- Begin: Change WO stencil ----------------
    $('#smt_stencil_btn_changewo').click(function(){
        smt_stencil_init_changewo_stencil();
    });

    $('#smt_stencil-stencilsn-3').keypress(function(event){
        if (event.which === 13){
            var stencil_sn = $('#smt_stencil-stencilsn-3').val().trim();
            smt_stencil_get_stencil_old_wo_data(stencil_sn);
        }
    });

    $('#smt_stencil-btnconfirm-3').click(function(){
        var stencil_sn = $('#smt_stencil-stencilsn-3').val().trim();
        var line = $('#smt_stencil-line-3').val();
        var station = $('#smt_stencil-station-3').val();
        var old_wo = $('#smt_stencil-oldwo-3').val();
        var new_wo = $('#smt_stencil-newwo-3').val();
        var emp = sessionStorage.getItem("EMP_NO").trim();

        if (stencil_sn === '' || line === '' || station === '' || old_wo === '' || new_wo === '' || emp === '') {
            swal({
                title: "Error",
                text: 'PLEASE ENTER FULL DATA.',
                confirmButtonColor: "#EF5350",
                type: "error"
            });
        }
        else {
            if (old_wo === new_wo) {
                swal({
                    title: "Error",
                    text: 'THE OLD WO IS EQUAL TO THE NEW WO, PLEASE CHECK.',
                    confirmButtonColor: "#EF5350",
                    type: "error"
                });
            }
            else {
                smt_stencil_change_stencil_wo(stencil_sn, line, station, old_wo, new_wo, emp);
            }
        }
    });
    // ---------------- End: Change WO stencil ----------------
});

function smt_stencil_init_online_stencil() {
    $('#smt_stencil-stencilsn-1').val('');
    $('#smt_stencil-line-1').val('');
    $('#smt_stencil-station-1').val('');
    $('#smt_stencil-wo-1 option').remove();
    $('#smt_stencil-emp-1').val(sessionStorage.getItem("EMP_NO").trim());

    $('#smt_stencil-line-1').prop('readonly', true);
    $('#smt_stencil-station-1').prop('readonly', true);
}

function smt_stencil_init_offline_stencil() {
    $('#smt_stencil-stencilsn-2').val('');
    $('#smt_stencil-emp-2').val(sessionStorage.getItem("EMP_NO").trim());
}

function smt_stencil_init_changewo_stencil() {
    $('#smt_stencil-stencilsn-3').val('');
    $('#smt_stencil-line-3').val('');
    $('#smt_stencil-station-3').val('');
    $('#smt_stencil-oldwo-3').val('');
    $('#smt_stencil-newwo-3 option').remove();
    $('#smt_stencil-emp-3').val(sessionStorage.getItem("EMP_NO").trim());

    $('#smt_stencil-stencilsn-3').prop('readonly', false);
    $('#smt_stencil-line-3').prop('readonly', true);
    $('#smt_stencil-station-3').prop('readonly', true);
    $('#smt_stencil-oldwo-3').prop('readonly', true);
}

function smt_stencil_reset_data_table() {
    $('#smt_stencil_div_data_table').html('<table id="smt_stencil_data_table" class="table datatable-basic datatable-button-init-basic table-bordered table-striped table-hover"></table>');
}

function smt_stencil_get_list_stencil() {
    data_input = {
        'IN_DB': smt_stencil_in_dp,
        'IN_SP': smt_stencil_in_sp,
        'IN_EVENT': 'GET_STENCIL_LIST_DATA',
        'IN_DATA': '{}'
    }

    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    show_datagrid(dt, '#smt_stencil_data_table', script_input);
                }
                else {
                    swal({
                        title: "NO DATA",
                        text: "NO STENCIL DATA",
                        confirmButtonColor: "#EF5350",
                        type: "error"
                    });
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

function smt_stencil_get_list_alarm() {
    data_input = {
        'IN_DB': smt_stencil_in_dp,
        'IN_SP': smt_stencil_in_sp,
        'IN_EVENT': 'GET_ALARM_LIST_DATA',
        'IN_DATA': '{}'
    }

    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    show_datagrid(dt, '#smt_stencil_data_table', script_input);
                }
                else {
                    swal({
                        title: "NO DATA",
                        text: "NO ALARM DATA",
                        confirmButtonColor: "#EF5350",
                        type: "error"
                    });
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

function smt_stencil_get_stencil_data(stencil_sn) {
    data_input = {
        'IN_DB': smt_stencil_in_dp,
        'IN_SP': smt_stencil_in_sp,
        'IN_EVENT': 'GET_STENCIL_DATA',
        'IN_DATA': '{"STENCIL_SN": "' + stencil_sn + '"}'
    }

    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    $('#smt_stencil-line-1').val(dt[0].LINE_NAME);
                    $('#smt_stencil-station-1').val(dt[0].STATION_NAME);
                    smt_stencil_get_cmb_wo(dt[0].WO, dt[0].STATION_NAME);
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

function smt_stencil_get_cmb_wo(wo, station) {
    data_input = {
        'IN_DB': smt_stencil_in_dp,
        'IN_SP': smt_stencil_in_sp,
        'IN_EVENT': 'GET_CMB_WO',
        'IN_DATA': '{"STATION_NAME": "' + station + '"}'
    }

    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    $('#smt_stencil-wo-1 option').remove();
                    $('#smt_stencil-wo-1').append('<option value="'+wo+'">'+wo+'</option>');
                    dt.forEach(element => {
                        $('#smt_stencil-wo-1').append('<option value="'+element.WO+'">'+element.WO+'</option>');
                    });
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

function smt_stencil_online_stencil(stencil_sn, line, station, wo, emp) {
    data_input = {
        'IN_DB': smt_stencil_in_dp,
        'IN_SP': smt_stencil_in_sp,
        'IN_EVENT': 'ONLINE_STENCIL',
        'IN_DATA': '{"STENCIL_SN": "' + stencil_sn + '", "LINE_NAME": "' + line + '", "STATION_NAME": "' + station + '", "WO": "' + wo + '", "EMP_NO": "' + emp + '"}'
    }

    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    smt_stencil_reset_data_table();
                    smt_stencil_get_list_stencil();
                    smt_stencil_init_online_stencil();

                    swal({
                        title: "SUCCESS",
                        text: 'ONLINE STENCIL SUCCESSFULLY.',
                        confirmButtonColor: "green",
                        type: "success"
                    });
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

function smt_stencil_offline_stencil(stencil_sn, emp) {
    data_input = {
        'IN_DB': smt_stencil_in_dp,
        'IN_SP': smt_stencil_in_sp,
        'IN_EVENT': 'OFFLINE_STENCIL',
        'IN_DATA': '{"STENCIL_SN": "' + stencil_sn + '", "EMP_NO": "' + emp + '"}'
    }

    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    smt_stencil_reset_data_table();
                    smt_stencil_get_list_stencil();
                    smt_stencil_init_offline_stencil();

                    swal({
                        title: "SUCCESS",
                        text: 'OFFLINE STENCIL SUCCESSFULLY.',
                        confirmButtonColor: "green",
                        type: "success"
                    });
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

function smt_stencil_get_stencil_old_wo_data(stencil_sn) {
    data_input = {
        'IN_DB': smt_stencil_in_dp,
        'IN_SP': smt_stencil_in_sp,
        'IN_EVENT': 'GET_STENCIL_OLDWO_DATA',
        'IN_DATA': '{"STENCIL_SN": "' + stencil_sn + '"}'
    }

    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    var use_time = dt[0].USE_TIMES;
                    var start_time = dt[0].START_TIME;
                    $('#smt_stencil-line-3').val(dt[0].LINE_NAME);
                    $('#smt_stencil-station-3').val(dt[0].STATION_NAME);
                    $('#smt_stencil-oldwo-3').val(dt[0].WO);
                    smt_stencil_get_cmb_new_wo(dt[0].WO, dt[0].STATION_NAME);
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

function smt_stencil_get_cmb_new_wo(wo, station) {
    data_input = {
        'IN_DB': smt_stencil_in_dp,
        'IN_SP': smt_stencil_in_sp,
        'IN_EVENT': 'GET_CMB_NEW_WO',
        'IN_DATA': '{"STATION_NAME": "' + station + '", "OLD_WO": "' + wo + '"}'
    }

    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    $('#smt_stencil-newwo-3 option').remove();
                    dt.forEach(element => {
                        $('#smt_stencil-newwo-3').append('<option value="'+element.WO+'">'+element.WO+'</option>');
                    });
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

function smt_stencil_change_stencil_wo(stencil_sn, line, station, old_wo, new_wo, emp) {
    data_input = {
        'IN_DB': smt_stencil_in_dp,
        'IN_SP': smt_stencil_in_sp,
        'IN_EVENT': 'CHANGE_STENCIL_WO',
        'IN_DATA': '{"STENCIL_SN": "' + stencil_sn + '", "LINE_NAME": "' + line + '", "STATION_NAME": "' + station + '", "OLD_WO": "' + old_wo + '", "NEW_WO": "' + new_wo + '", "EMP_NO": "' + emp + '"}'
    }

    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    smt_stencil_reset_data_table();
                    smt_stencil_get_list_stencil();
                    smt_stencil_init_changewo_stencil();

                    swal({
                        title: "SUCCESS",
                        text: 'CHANGE STENCIL WO SUCCESSFULLY.',
                        confirmButtonColor: "green",
                        type: "success"
                    });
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