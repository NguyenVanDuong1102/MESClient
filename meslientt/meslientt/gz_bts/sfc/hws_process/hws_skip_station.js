let in_db = sessionStorage.getItem("DB_NAME");
let in_sp = "AP.HWS_SKIP_STATION";
let statusRun = true;

let script_input = '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';
let script_select = '<script type="text/javascript" src="assets/js/plugins/forms/selects/bootstrap_select.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/pages/form_bootstrap_select.js"></script>';
var textAreaMessage = document.getElementById('hws_skip_station_textarea_message')
$(document).ready(function () {
    $('#hws_skip_station_function_name').html(function_name);
    $("#hws_skip_station_btn_search_history").click(function () {
        if ($('#hws_skip_station_input_sn_history').val().trim() == "") {
            search_all_hws_skip_station();
        } else {
            search_by_sn_hws_skip_station();
        }
    });

    $('#hws_skip_station_input_sn_history').keypress(function (event) {
        var keycode = event.keycode ? event.keycode : event.which;
        if (keycode == "13") {
            search_by_sn_hws_skip_station();
        }
    });

    $("#hws_skip_station_btn_history").click(function () {
        remove_old_add_new_table('hws_skip_station_div_table', 'hws_skip_station_show_data');
        $('#hws_skip_staion_form_scan').hide();
        $('#hws_skip_station_form').hide();
        $('#hws_skip_station_back').show();
        search_all_hws_skip_station();
    });

    $('#hws_skip_station_button_back').click(function () {
        $('#hws_skip_station_back').hide();
        $('#hws_skip_staion_form_scan').show();
        $('#hws_skip_station_form').show();
        $('#hws_skip_station_div_table').html("");
    });
    $('#hws_skip_station_sn').keypress(function (event) {
        var keycode = event.keycode ? event.keycode : event.which;
        if (keycode == "13") {
            let strSN = $('#hws_skip_station_sn').val().trim();
            if (strSN === "" || strSN === null) {
                textAreaMessage.style.color = "red";
                textAreaMessage.textContent = "SN is null, Please input SN!";
                return false;
            }
            if (strSN.length >= 30) {
                textAreaMessage.style.color = "red";
                textAreaMessage.textContent = "Input length invalid";
                return false;
            }
            let regex = /[^a-zA-Z0-9\s]/;
            if (regex.test(strSN)) {
                textAreaMessage.style.color = "red";
                textAreaMessage.textContent = "SN invalid";
                return false;
            }
            hws_skip_station_check_sn(strSN);
        }
    });

    $("#hws_skip_station_btn_save_insert").click(function (event) {
        let strSN = $('#hws_skip_station_sn').val().trim();
        if (strSN === "" || strSN === null) {
            textAreaMessage.style.color = "red";
            textAreaMessage.textContent = "SN is null, Please input SN!";
            $('#hws_skip_station_sn').focus();
            return false;
        }
        if ($('#hws_skip_station_select_station').val().trim() === "" || $('#hws_skip_station_select_station').val().trim() === null) {
            textAreaMessage.style.color = "red";
            textAreaMessage.textContent = "Station is null, Please select station!";
            $('#hws_skip_station_station').focus();
            return false;
        }
        if ($('#hws_skip_station_reason').val().trim() === "" || $('#hws_skip_station_reason').val().trim() === null) {
            textAreaMessage.style.color = "red";
            textAreaMessage.textContent = "Reason is null, Please input reason!";
            $('#hws_skip_station_reason').focus();
            return false;
        }
        hws_skip_station_submit();
    });
});

async function hws_skip_station_check_sn(strSN) {
    data_input = {
        'IN_DB': in_db,
        'IN_SP': in_sp,
        'IN_EVENT': 'CHECK_SN',
        'IN_DATA': "{'EMP_NO' : '" + sessionStorage.getItem("EMP_NO").trim() + "', 'SYSSERIALNO': '" + strSN + "', 'LANGUAGE' : '" + sessionStorage.getItem("LANGUAGE").trim() + "'}"
    }
    await call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    $('#hws_skip_station_class_select').html("");
                    $('#hws_skip_station_class_select').html("<select data-placeholder='Select your state' class='bootstrap-select' id='hws_skip_station_select_station' data-width='100%'></select>");
                    var stringHtml = '<option selected></option>';
                    for (var i = 0; i < dt.length; i++) {
                        stringHtml += '<option value="' + dt[i].EVENTPOINT + '">' + dt[i].EVENTPOINT + '</option>'
                    }
                    stringHtml += script_select;
                    $('#hws_skip_station_current_station').val(dt[0].NEXTEVENT);
                    $('#hws_skip_station_select_station').html(stringHtml);
                    textAreaMessage.style.color = "green";
                    textAreaMessage.textContent = response.Message;
                    $("#hws_skip_station_sn").prop("disabled", true);
                    $("#hws_skip_station_btn_save_insert").prop("disabled", false);
                }
            } else {
                textAreaMessage.style.color = "red";
                textAreaMessage.textContent = response.Message;
                $("#hws_skip_station_sn").select();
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

async function hws_skip_station_submit() {
    data_input = {
        'IN_DB': in_db,
        'IN_SP': in_sp,
        'IN_EVENT': 'SKIP_STATION',
        'IN_DATA': "{'SYSSERIALNO':'" + $('#hws_skip_station_sn').val().toUpperCase().trim() + "','CURRENT_STATION' : '" + $('#hws_skip_station_current_station').val() + "', 'NEXT_STATION' : '" + $('#hws_skip_station_select_station').val() + "', 'REASON':'" + $('#hws_skip_station_reason').val() + "', 'EMP_NO': '" + sessionStorage.getItem("EMP_NO").trim() + "', 'LANGUAGE': '" + sessionStorage.getItem("LANGUAGE") + "',  'IP_CLIENT': '" + sessionStorage.getItem("IP_CLIENT") + "'}"
    }
    statusRun = false;
    hws_skip_station_blockUI();
    await call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                $("#hws_skip_station_sn").prop("disabled", false);
                $("#hws_skip_station_btn_save_insert").prop("disabled", true);
                $("#hws_skip_station_sn").focus();
                $("#hws_skip_station_sn").select();
                textAreaMessage.style.color = "green";
                textAreaMessage.textContent = response.Message;
            } else {
                statusRun = true;
                hws_skip_station_UnblockUI();
                textAreaMessage.style.color = "red";
                textAreaMessage.textContent = response.Message;
                return;
            }
            statusRun = true;
            hws_skip_station_UnblockUI();
        })
        .catch(error => {
            statusRun = true;
            hws_skip_station_UnblockUI();
            swal({
                title: "Call API Fail",
                text: error,
                confirmButtonColor: "#EF5350",
                type: "error"
            });
            console.error('Error during POST request:', error);
        });
}


function search_by_sn_hws_skip_station() {
    data_input = {
        'IN_DB': in_db,
        'IN_SP': in_sp,
        'IN_EVENT': 'SEARCH_BY_SN',
        'IN_DATA': "{'EMP_NO' : '" + sessionStorage.getItem("EMP_NO").trim() + "', 'SYSSERIALNO' : '" + $('#hws_skip_station_input_sn_history').val().toUpperCase().trim().replace(/\t/g, '') + "'}"
    }
    statusRun = false;
    hws_skip_station_blockUI();
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    $('#hws_skip_station_div_table').html("");
                    ttable = '<table  id = "hws_skip_station_show_data" class = "table datatable-basic datatable-button-init-basic table-bordered table-striped table-hover"> </table>';
                    $('#hws_skip_station_div_table').html(ttable);
                    show_datagrid_hws_skip_station(dt, '#hws_skip_station_show_data', script_input);
                }
                else {
                    show_warning("Message", "No data!");
                }
                statusRun = true;
                hws_skip_station_UnblockUI();

            } else {
                statusRun = true;
                hws_skip_station_UnblockUI();
                swal({
                    title: "Call API Fail",
                    text: response.Message,
                    confirmButtonColor: "#EF5350",
                    type: "error"
                });
            }
        })
        .catch(error => {
            statusRun = true;
            hws_skip_station_UnblockUI();
            swal({
                title: "Call API Fail",
                text: error,
                confirmButtonColor: "#EF5350",
                type: "error"
            });
            console.error('Error during POST request:', error);
        });
}


function search_all_hws_skip_station() {
    data_input = {
        'IN_DB': in_db,
        'IN_SP': in_sp,
        'IN_EVENT': 'SEARCH_ALL',
        'IN_DATA': sessionStorage.getItem("EMP_NO").trim()
    }
    statusRun = false;
    hws_skip_station_blockUI();
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    $('#hws_skip_station_div_table').html("");
                    ttable = '<table  id = "hws_skip_station_show_data" class = "table datatable-basic datatable-button-init-basic table-bordered table-striped table-hover"> </table>';
                    $('#hws_skip_station_div_table').html(ttable);
                    show_datagrid_hws_skip_station(dt, '#hws_skip_station_show_data', script_input);
                }
                else {
                    show_warning("Message", "No data!");
                }
                statusRun = true;
                hws_skip_station_UnblockUI();

            } else {
                statusRun = true;
                hws_skip_station_UnblockUI();
                swal({
                    title: "Call API Fail",
                    text: response.Message,
                    confirmButtonColor: "#EF5350",
                    type: "error"
                });
            }
        })
        .catch(error => {
            statusRun = true;
            hws_skip_station_UnblockUI();
            swal({
                title: "Call API Fail",
                text: error,
                confirmButtonColor: "#EF5350",
                type: "error"
            });
            console.error('Error during POST request:', error);
        });
}



function show_success(titile, text, reload) {
    if (reload == true) {
        swal(
            {
                title: titile,
                text: text,
                confirmButtonColor: "#66BB6A",
                type: "success",
            },
            function (willProceed) {
                if (willProceed) {
                    location.reload();
                } else {
                }
            }
        );
    }
    else {
        swal({
            title: titile,
            text: text,
            confirmButtonColor: "#66BB6A",
            type: "success",
        })
    }
}

function remove_old_add_new_table(divID, tableID) {
    try {
        // Remove old table
        let divChild = document.getElementById(tableID + '_wrapper');
        let divTable = document.getElementById(divID);
        divTable.removeChild(divChild);

        // ADD NEW TABLE
        var newTable = document.createElement("table");
        newTable.setAttribute('id', tableID);
        newTable.classList.add("table", "datatable-basic", "datatable-button-init-basic", "table-bordered", "table-striped", "table-hover");
        divTable.appendChild(newTable);
    }
    catch (error) {
    }
}

function show_warning(titile, text) {
    swal({
        title: titile,
        text: text,
        type: "warning",
        confirmButtonColor: "#2196F3",
    });
}

function hws_skip_station_blockUI() {
    var loader = document.querySelectorAll('.hws_skip_staion_loader');
    $(loader).block({
        message: '<i class=" icon-spinner9 spinner"></i>',
        overlayCSS: {
            backgroundColor: '#1B2024',
            opacity: 0.15,
            cursor: 'wait'
        },
        css: {
            border: 0,
            padding: 0,
            backgroundColor: 'none',
            color: '#fff'
        }
    });
}

function hws_skip_station_UnblockUI() {
    var loader = document.querySelectorAll('.hws_skip_staion_loader');
    var interval = setInterval(function () {
        if (statusRun === true) {
            clearInterval(interval);
            $(loader).unblock();
        }
    }, 100);
}

function show_datagrid_hws_skip_station(dt, id_table, script) {
    /*-----Begin Add thead-----*/
    thead = '<thead><tr class="bg-primary">';
    $.each(dt[0], function (i, dt_thead) {
        if (i.toUpperCase() == "CHECKBOX") {
            thead += '<th><input type="checkbox" id = "sellect-all" name="action-checkbox"> </th>';
        } else {
            thead += '<th>' + i.toUpperCase() + '</th>';
        }
        //thead += '<th>' + i.toUpperCase() + '</th>';
    });
    thead += '</tr></thead>';
    /*-----End Add thead------*/

    /*-----Begin Add tbody-----*/
    tbody = '<tbody>';
    $.each(dt, function (i, dt_tbody) {
        tbody += '<tr>';
        $.each(dt_tbody, function (key, val_data) {
            if (key == 'ACTION') {
                tbody += '<td>' +
                    '<ul class="icons-list" style="text-align: center;">' +
                    '<li class="text-primary-600"><a href="#" data-val="' + val_data + '" data-toggle="modal" data-target="#hws_skip_station_update_modal"><i class="icon-pencil7"></i></a></li>' +
                    '<li class="text-danger-600"><a href="#" data-val="' + val_data + '" data-toggle="modal" data-target="#hws_skip_station_delete_modal"><i class="icon-trash"></i></a></li>' +
                    '</ul>' +
                    '</td>';
            }
            else if (key == 'RADIO') {
                tbody += '<td class="text-center">' +
                    '<input type="radio" data-val="' + val_data + '"   data-target="#hws_skip_station_insert_modal" name="hws_skip_station_action_radio" class="styled">' +
                    '</td>';
            }
            else if (key.trim().toUpperCase() == 'CHECKBOX') {
                tbody += '<td class="text-center">' +
                    '<input type="checkbox" class="checkbox" data-val="' + val_data + '" name="hws_skip_station_checkbox">' +
                    '</td>';
            }
            else {
                tbody += '<td>' + val_data + '</td>';
            }
        });
        tbody += '</tr>';
    });
    tbody += '</tbody>' + script;
    /*-----End Add tbody-----*/
    $(id_table).html(thead + tbody);
}
