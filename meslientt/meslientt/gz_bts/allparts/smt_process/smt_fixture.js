smt_fixture_in_db = sessionStorage.getItem("DB_NAME");
smt_fixture_in_sp = "MES1.SMT_FIXTURE";

var script_input = '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';

$(function(){
    smt_fixture_get_list_fixture();

    $('#smt_fixture_btn_list_alarm').click(function(){
        smt_fixture_reset_data_table();
        smt_fixture_get_list_alarm();
    });

    $('#smt_fixture_btn_refresh').click(function(){
        smt_fixture_reset_data_table();
        smt_fixture_get_list_fixture();
    });

    // ---------------- Begin: Online fixture ----------------
    $('#smt_fixture_btn_online_fixture').click(function(){
        smt_fixture_init_online_fixture();
    });

    $('#smt_fixture-fixturesn-1').keypress(function(event){
        if (event.which === 13){
            var fixture_sn = $('#smt_fixture-fixturesn-1').val().trim();
            smt_fixture_get_fixture_data(fixture_sn);
        }
    });

    $('#smt_fixture-btnconfirm-1').click(function(){
        var fixture_sn = $('#smt_fixture-fixturesn-1').val().trim();
        var line = $('#smt_fixture-line-1').val();
        var station = $('#smt_fixture-station-1').val();
        var wo = $('#smt_fixture-wo-1').val();
        var emp = $('#smt_fixture-emp-1').val().toUpperCase();

        if (fixture_sn === '' || line === '' || station === '' || wo === '' || emp === '') {
            swal({
                title: "Error",
                text: 'PLEASE ENTER FULL DATA.',
                confirmButtonColor: "#EF5350",
                type: "error"
            });
        }
        else {
            smt_fixture_online_fixture(fixture_sn, line, station, wo, emp);
        }
    });
    // ---------------- End: Online fixture ----------------


    // ---------------- Begin: Offline fixture ----------------
    $('#smt_fixture_btn_offline_fixture').click(function(){
        smt_fixture_init_offline_fixture();
    });

    $('#smt_fixture-btnconfirm-2').click(function(){
        var fixture_sn = $('#smt_fixture-fixturesn-2').val().trim();
        var emp = $('#smt_fixture-emp-2').val().toUpperCase();
        var password = $('#smt_fixture-password-2').val();

        if (fixture_sn === '' || emp === '' || password === '') {
            swal({
                title: "Error",
                text: 'PLEASE ENTER FULL DATA.',
                confirmButtonColor: "#EF5350",
                type: "error"
            });
        }
        else {
            smt_fixture_offline_fixture(fixture_sn, emp, password);
        }
    });
    // ---------------- End: Offline fixture ----------------


    // ---------------- Begin: Change WO fixture ----------------
    $('#smt_fixture_btn_changewo').click(function(){
        smt_fixture_init_changewo_fixture();
    });

    $('#smt_fixture-fixturesn-3').keypress(function(event){
        if (event.which === 13){
            var fixture_sn = $('#smt_fixture-fixturesn-3').val().trim();
            smt_fixture_get_fixture_old_wo_data(fixture_sn);
        }
    });

    $('#smt_fixture-btnconfirm-3').click(function(){
        var fixture_sn = $('#smt_fixture-fixturesn-3').val().trim();
        var line = $('#smt_fixture-line-3').val();
        var station = $('#smt_fixture-station-3').val();
        var old_wo = $('#smt_fixture-oldwo-3').val();
        var new_wo = $('#smt_fixture-newwo-3').val();
        var emp = $('#smt_fixture-emp-3').val().toUpperCase();
        var password = $('#smt_fixture-password-3').val();

        if (fixture_sn === '' || line === '' || station === '' || old_wo === '' || new_wo === '' || emp === '' || password === '') {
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
                smt_fixture_change_fixture_wo(fixture_sn, line, station, old_wo, new_wo, emp, password);
            }
        }
    });
    // ---------------- End: Change WO fixture ----------------
});

function smt_fixture_init_online_fixture() {
    $('#smt_fixture-fixturesn-1').val('');
    $('#smt_fixture-line-1').val('');
    $('#smt_fixture-station-1').val('');
    $('#smt_fixture-wo-1 option').remove();
    $('#smt_fixture-emp-1').val('');

    $('#smt_fixture-line-1').prop('readonly', true);
    $('#smt_fixture-station-1').prop('readonly', true);
}

function smt_fixture_init_offline_fixture() {
    $('#smt_fixture-fixturesn-2').val('');
    $('#smt_fixture-emp-2').val('');
    $('#smt_fixture-password-2').val('');
}

function smt_fixture_init_changewo_fixture() {
    $('#smt_fixture-fixturesn-3').val('');
    $('#smt_fixture-line-3').val('');
    $('#smt_fixture-station-3').val('');
    $('#smt_fixture-oldwo-3').val('');
    $('#smt_fixture-newwo-3 option').remove();
    $('#smt_fixture-emp-3').val('');
    $('#smt_fixture-password-3').val('');

    $('#smt_fixture-fixturesn-3').prop('readonly', false);
    $('#smt_fixture-line-3').prop('readonly', true);
    $('#smt_fixture-station-3').prop('readonly', true);
    $('#smt_fixture-oldwo-3').prop('readonly', true);
}

function smt_fixture_reset_data_table() {
    $('#smt_fixture_div_data_table').html('<table id="smt_fixture_data_table" class="table datatable-basic datatable-button-init-basic table-bordered table-striped table-hover"></table>');
}

function smt_fixture_get_list_fixture() {
    data_input = {
        'IN_DB': smt_fixture_in_db,
        'IN_SP': smt_fixture_in_sp,
        'IN_EVENT': 'GET_FIXTURE_LIST_DATA',
        'IN_DATA': '{}'
    }

    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    show_datagrid(dt, '#smt_fixture_data_table', script_input);
                }
                else {
                    swal({
                        title: "NO DATA",
                        text: "NO FIXTURE DATA",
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

function smt_fixture_get_list_alarm() {
    data_input = {
        'IN_DB': smt_fixture_in_db,
        'IN_SP': smt_fixture_in_sp,
        'IN_EVENT': 'GET_FIXTURE_ALARM_LIST',
        'IN_DATA': '{}'
    }

    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    show_datagrid(dt, '#smt_fixture_data_table', script_input);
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

function smt_fixture_get_fixture_data(fixture_sn) {
    data_input = {
        'IN_DB': smt_fixture_in_db,
        'IN_SP': smt_fixture_in_sp,
        'IN_EVENT': 'GET_FIXTURE_DATA',
        'IN_DATA': '{"FIXTURE_SN": "' + fixture_sn + '"}'
    }

    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    $('#smt_fixture-line-1').val(dt[0].LINE_NAME);
                    $('#smt_fixture-station-1').val(dt[0].STATION_NAME);
                    smt_fixture_get_cmb_wo(dt[0].WO, dt[0].STATION_NAME);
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

function smt_fixture_get_cmb_wo(wo, station) {
    data_input = {
        'IN_DB': smt_fixture_in_db,
        'IN_SP': smt_fixture_in_sp,
        'IN_EVENT': 'GET_FIXTURE_CMB_WO',
        'IN_DATA': '{"STATION_NAME": "' + station + '"}'
    }

    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    $('#smt_fixture-wo-1 option').remove();
                    $('#smt_fixture-wo-1').append('<option value="'+wo+'">'+wo+'</option>');
                    dt.forEach(element => {
                        $('#smt_fixture-wo-1').append('<option value="'+element.WO+'">'+element.WO+'</option>');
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

function smt_fixture_online_fixture(fixture_sn, line, station, wo, emp) {
    data_input = {
        'IN_DB': smt_fixture_in_db,
        'IN_SP': smt_fixture_in_sp,
        'IN_EVENT': 'ONLINE_FIXTURE',
        'IN_DATA': '{"FIXTURE_SN": "' + fixture_sn + '", "LINE_NAME": "' + line + '", "STATION_NAME": "' + station + '", "WO": "' + wo + '", "EMP_NO": "' + emp + '"}'
    }

    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    smt_fixture_reset_data_table();
                    smt_fixture_get_list_fixture();
                    smt_fixture_init_online_fixture();

                    swal({
                        title: "SUCCESS",
                        text: 'ONLINE FIXTURE SUCCESSFULLY.',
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

function smt_fixture_offline_fixture(fixture_sn, emp, password) {
    data_input = {
        'IN_DB': smt_fixture_in_db,
        'IN_SP': smt_fixture_in_sp,
        'IN_EVENT': 'OFFLINE_FIXTURE',
        'IN_DATA': '{"FIXTURE_SN": "' + fixture_sn + '", "EMP_NO": "' + emp + '", "PASSWORD": "' + password + '"}'
    }

    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    smt_fixture_reset_data_table();
                    smt_fixture_get_list_fixture();
                    smt_fixture_init_offline_fixture();

                    swal({
                        title: "SUCCESS",
                        text: 'OFFLINE FIXTURE SUCCESSFULLY.',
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

function smt_fixture_get_fixture_old_wo_data(fixture_sn) {
    data_input = {
        'IN_DB': smt_fixture_in_db,
        'IN_SP': smt_fixture_in_sp,
        'IN_EVENT': 'GET_FIXTURE_OLDWO_DATA',
        'IN_DATA': '{"FIXTURE_SN": "' + fixture_sn + '"}'
    }

    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    var start_time = dt[0].START_TIME;
                    $('#smt_fixture-line-3').val(dt[0].LINE_NAME);
                    $('#smt_fixture-station-3').val(dt[0].STATION_NAME);
                    $('#smt_fixture-oldwo-3').val(dt[0].WO);
                    smt_fixture_get_cmb_new_wo(dt[0].WO, dt[0].STATION_NAME);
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

function smt_fixture_get_cmb_new_wo(wo, station) {
    data_input = {
        'IN_DB': smt_fixture_in_db,
        'IN_SP': smt_fixture_in_sp,
        'IN_EVENT': 'GET_FIXTURE_CMB_NEW_WO',
        'IN_DATA': '{"STATION_NAME": "' + station + '", "OLD_WO": "' + wo + '"}'
    }

    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    $('#smt_fixture-newwo-3 option').remove();
                    dt.forEach(element => {
                        $('#smt_fixture-newwo-3').append('<option value="'+element.WO+'">'+element.WO+'</option>');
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

function smt_fixture_change_fixture_wo(fixture_sn, line, station, old_wo, new_wo, emp, password) {
    data_input = {
        'IN_DB': smt_fixture_in_db,
        'IN_SP': smt_fixture_in_sp,
        'IN_EVENT': 'CHANGE_FIXTURE_WO',
        'IN_DATA': '{"FIXTURE_SN": "' + fixture_sn + '", "LINE_NAME": "' + line + '", "STATION_NAME": "' + station + '", "OLD_WO": "' + old_wo + '", "NEW_WO": "' + new_wo + '", "EMP_NO": "' + emp + '", "PASSWORD": "' + password + '"}'
    }

    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    smt_fixture_reset_data_table();
                    smt_fixture_get_list_fixture();
                    smt_fixture_init_changewo_fixture();

                    swal({
                        title: "SUCCESS",
                        text: 'CHANGE FIXTURE WO SUCCESSFULLY.',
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