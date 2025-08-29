let in_db = sessionStorage.getItem("DB_NAME");
let in_sp = "AP.SI_REWORK_SN";
let script =
    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';
var textArea = document.getElementById('rework_by_sn_textarea_message'),
    snInfor, notificationString,
    btnSubmit = document.getElementById('rework_by_sn_btn_submit'),
    selectStation = document.getElementById('rework_by_sn_select_station'),
    currentStation = document.getElementById('rework_by_sn_current_station'),
    inputRouteID = document.getElementById('rework_by_sn_route_id'),
    inputSN = document.getElementById('rework_by_sn_input_sn');
const menuCode = 'rework_by_sn';
$(function () {
    $("#rework_by_sn_function_name").html(function_name);
    $("#rework_by_sn_input_sn").focus();

    $("#rework_by_sn_input_sn").keypress(function (event) {
        let keycode = event.keycode ? event.keycode : event.which;
        if (keycode == "13") {
            selectStation.value = " ";
            selectStation.innerHTML = '';
            currentStation.value = "";
            inputRouteID.value = "";
            btnSubmit.disabled = true;
            check_sn_rework_by_sn(inputSN.value.toUpperCase().trim());
        }        
    });

});

btnSubmit.addEventListener("click", function () {
    rework_by_sn(inputSN.value.toUpperCase().trim(), inputRouteID.value, selectStation.value.toString());
})

selectStation.addEventListener("change", function () {
    if (selectStation.value != "") {
        btnSubmit.disabled = false;
    }
    else {
        btnSubmit.disabled = true;
    }
});

inputSN.addEventListener("input", function () {
    validate_input(menuCode);
    btnSubmit.disabled = true;
    inputRouteID.value = "";
    currentStation.value = "";
    textArea.textContent = "";
    while (selectStation.options.length > 0) {
        selectStation.remove(0);
    }
});

inputSN.addEventListener('keydown', function (event) {
    let keyCode = event.keycode || event.which;
    if(event.key === 'Tab' || keyCode === 220 || keyCode === 222){       
        event.preventDefault();
    }
})

function check_sn_rework_by_sn(serialNo) {
    let data_input = {
        "IN_DB": in_db,
        "IN_SP": in_sp,
        "IN_EVENT": "SEARCH",
        "IN_DATA": "{'ACTION': 'GET_SN_INFOR'" +
            ", 'SN': '" + serialNo +
            "', 'LANGUAGE': '" + sessionStorage.getItem('LANGUAGE') +
            "'}"
    };
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                snInfor = RemoveNull(response.Data);
                textArea.style.color = "green";
                textArea.textContent = "Get SN information success";
                $("#rework_by_sn_current_station").val(snInfor[0].NEXTEVENT);
                $("#rework_by_sn_route_id").val(snInfor[0].ROUTEID);
                get_station_rework_by_sn(snInfor[0].SYSSERIALNO);

                remove_old_add_new_table('rework_by_sn_div_table', 'rework_by_sn_table');
                let table = document.getElementById('rework_by_sn_table');
                if (!table.classList.contains('datatable-button-init-basic')) {
                    table.classList.add('datatable-button-init-basic');
                }
                show_datagrid(snInfor, '#rework_by_sn_table', script);
            } else {
                show_error("Error", response.Message.trim());
                textArea.style.color = "red";
                textArea.textContent = response.Message.trim();
            }
        })
        .catch(error => {
            show_error("Call API Fail", error);
            console.error('Error during POST request:', error);
        });
}

function get_station_rework_by_sn(serialNo) {
    let data_input = {
        "IN_DB": in_db,
        "IN_SP": in_sp,
        "IN_EVENT": "SEARCH",
        "IN_DATA": "{'ACTION': 'GET_STATION'" +
            ", 'SN': '" + serialNo +
            "', 'LANGUAGE': '" + sessionStorage.getItem('LANGUAGE') +
            "'}"
    };
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                dataStation = RemoveNull(response.Data);
                if (dataStation.length > 0) {
                    $('#rework_by_sn_select_station').html("<option selected></option>");
                    for (var i = 0; i < dataStation.length; i++) {
                        var option = document.createElement('option');
                        option.text = dataStation[i].EVENTPOINT;
                        option.value = option.text;
                        selectStation.appendChild(option);
                    }
                }
            }
            else {
                textArea.style.color = "red";
                textArea.textContent = response.Message;
            }
        })
        .catch(error => {
            show_error("Call API Fail", error);
            console.error('Error during POST request:', error);
        })
}

function rework_by_sn(serialNo, routeId, station) {
    if (serialNo == "" || station == "" || routeId == "") {
        show_error("Error", "Serial No and To Station are not be empty");
        textArea.style.color = "red";
        textArea.textContent = "Serial No and To Station are not be empty";
    }
    else {
        let data_input = {
            "IN_DB": in_db,
            "IN_SP": in_sp,
            "IN_EVENT": "SEARCH",
            "IN_DATA": "{'ACTION': 'GET_SN_INFOR'" +
                ", 'SN': '" + serialNo +
                "', 'LANGUAGE': '" + sessionStorage.getItem('LANGUAGE') +
                "'}"
        };
        call_api(data_input)
            .then(response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                    modify_data_rework_by_sn(serialNo, routeId, station);
                } else {
                    show_error("Error", response.Message);
                    textArea.style.color = "red";
                    textArea.textContent = response.Message;
                }
            })
            .catch(error => {
                show_error("Call API Fail", error);
                console.error('Error during POST request:', error);
            });
    }
}

function modify_data_rework_by_sn(serialNo, routeId, station) {
    let data_input = {
        "IN_DB": in_db,
        "IN_SP": in_sp,
        "IN_EVENT": "REWORK",
        "IN_DATA": "{'ROUTE_ID': '" + routeId + "'" +
            ", 'STATION': '" + station + "'" +
            ", 'SN': '" + serialNo + "'" +
            ", 'EMP_NO': '" + sessionStorage.getItem('EMP_NO') +
            "', 'IP_CLIENT': '" + sessionStorage.getItem('IP_CLIENT') +
            "', 'LANGUAGE': '" + sessionStorage.getItem('LANGUAGE') +
            "'}"
    };
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                show_success("Message", "Rework SN success", false);
                // textArea.style.color = "green";
                // textArea.textContent = 'Rework SN success';

                reload_rework_by_sn();
            } else {
                show_error("Call API Fail", response.Message);
                textArea.style.color = "red";
                textArea.textContent = response.Message;
            }
        })
        .catch(error => {
            show_error("Call API Fail", error);
            console.error('Error during POST request:', error);
        });
}

function reload_rework_by_sn() {
    btnSubmit.disabled = true;
    check_sn_rework_by_sn($("#rework_by_sn_input_sn").val());
}

function validate_input(menuCode) {
    let input = document.getElementsByTagName('input');
    for (var i = 0; i < input.length; i++) {
        if (input[i].id.includes(menuCode)) {
            if (/[\\'"\t]/gi.test(input[i].value)) {
                input[i].value = input[i].value.replace(/[\\'"\t]/gi, '');
                show_warning("Warning", "Don't input special character");
                break;
            }
        }
    }
}

function remove_old_add_new_table(divID, tableID) {
    try {
        // Remove old table
        let divChild = document.getElementById(tableID + '_wrapper');
        let divTable = document.getElementById(divID);
        divTable.removeChild(divChild);

        // ADD NEW TABLE
        let newTable = document.createElement("table");
        newTable.setAttribute('id', tableID);
        newTable.classList.add("table", "datatable-basic", "datatable-button-init-basic", "table-bordered", "table-striped", "table-hover");
        divTable.appendChild(newTable);
    }
    catch (error) {
    }
}

function show_error(titile, text) {
    swal({
        title: titile,
        text: text,
        confirmButtonColor: "#EF5350",
        type: "error",
    });
}

function show_success(titile, text, reload = true) {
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

function show_warning(titile, text) {
    swal({
        title: titile,
        text: text,
        type: "warning",
        confirmButtonColor: "#2196F3",
    });
}

