const in_db = sessionStorage.getItem("DB_NAME");
const in_sp = "AP.SEARCH_DATA_LINK";
let functionId;
const now = new Date();
const day = String(now.getDate()).padStart(2, '0');
const month = String(now.getMonth() + 1).padStart(2, '0');
const year = now.getFullYear();
const hour = String(now.getHours()).padStart(2, '0');
const minute = String(now.getMinutes()).padStart(2, '0');

const dateFrom = `${year}-${month}-${day} ${hour}:${minute}`;
const dateTo = `${year}-${month}-${day} ${'23'}:${'59'}`;
let script =
    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';
$(function () {
    functionId = create_uuid();
    var elements = document.getElementsByClassName('search-data-link');
    for (var i = 0; i < elements.length; i++) {
        let oldId = elements[i].getAttribute('id');
        elements[i].setAttribute('id', functionId + '-' + oldId);
    }

    // Add oninput event for requried input tags
    var inputElements = document.getElementsByTagName('input');
    for (var i = 0; i < inputElements.length; i++) {
        if (inputElements[i].id.includes(functionId)) {
            inputElements[i].setAttribute("oninput", "validate_input('" + functionId + "')");
        }
    }

    $('#' + functionId + '-function_name').html(function_name);

    $('#' + functionId + '-input_date_from').daterangepicker({
        timePicker: true,
        opens: "center",
        applyClass: 'bg-slate-600',
        cancelClass: 'btn-default',
        locale: {
            format: 'YYYY-MM-DD HH:mm'
        },
        timePicker24Hour: true,
        singleDatePicker: true,
        startDate: dateFrom
    });

    $('#' + functionId + '-input_date_to').daterangepicker({
        timePicker: true,
        opens: "center",
        applyClass: 'bg-slate-600',
        cancelClass: 'btn-default',
        locale: {
            format: 'YYYY-MM-DD HH:mm'
        },
        timePicker24Hour: true,
        singleDatePicker: true,
        startDate: dateTo
    });

    get_all_ep_search_data_link();

    $('#' + functionId + '-btn_search').click(function () {

        search_data_link();
    })
})

function create_uuid() {
    var tempUrl = URL.createObjectURL(new Blob());
    var uuid = tempUrl.toString();
    URL.revokeObjectURL(tempUrl);
    return uuid.substr(uuid.lastIndexOf("/") + 1);
}

function get_all_ep_search_data_link() {
    let data_input = {
        "IN_DB": in_db,
        "IN_SP": in_sp,
        "IN_EVENT": "SEARCH",
        "IN_DATA": "{ 'ACTION': 'ALL_EVENT_POINT'}"
    };
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                let dataEventPoint = RemoveNull(response.Data);
                if (dataEventPoint.length > 0) {
                    let slEventPoint = document.getElementById(functionId + '-sl_event_point');
                    for (let i = 0; i < dataEventPoint.length; i++) {
                        let option = document.createElement('option');
                        option.value = dataEventPoint[i].EVENTPOINT;
                        option.text = dataEventPoint[i].EVENTPOINT;
                        if (dataEventPoint[i].EVENTPOINT === 'ALL') {
                            option.setAttribute('selected', 'true');
                        }
                        slEventPoint.appendChild(option);
                    }
                }
                else {
                    show_error("Error", "Cannot get Event point");
                }
            }
            else {
                show_error("Error", response.Message);
            }
        })
        .catch(error => {
            show_error("Error", error);
            console.error(error);
        })
}

function search_data_link() {
    let data_input = {
        "IN_DB": in_db,
        "IN_SP": in_sp,
        "IN_EVENT": "SEARCH",
        "IN_DATA": "{ 'ACTION': 'DATA_LINK'" +
            ",'KEYPART_NO': '" + $('#' + functionId + '-input_keypart').val().trim() + "'" +
            ",'DATE_FROM': '" + $('#' + functionId + '-input_date_from').val().trim() + "'" +
            ",'DATE_TO': '" + $('#' + functionId + '-input_date_to').val().trim() + "'" +
            ",'EVENT_POINT': '" + $('#' + functionId + '-sl_event_point').val().trim() + "'" +
            "}"
    };
    // block div while call API done
    var divLoad = document.getElementById(functionId + '-div_load');
    $(divLoad).block({
        message: '<i class="icon-spinner2 spinner"></i>',
        overlayCSS: {
            backgroundColor: '#1B2024',
            opacity: 0.8,
            cursor: 'wait'
        },
        css: {
            border: 0,
            padding: 0,
            backgroundColor: 'none',
            color: '#fff'
        }
    });
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                let dataLink = RemoveNull(response.Data);
                if (dataLink.length > 0) {
                    remove_old_add_new_table(functionId + '-div_table', functionId + '-data_table');
                    show_datagrid(dataLink, '#' + functionId + '-data_table', script);
                    $(divLoad).unblock();
                }
                else {
                    $(divLoad).unblock();
                    show_error("Error", "No data");
                }
            }
            else {
                $(divLoad).unblock();
                show_error("Error", response.Message);
            }
        })
        .catch(error => {
            $(divLoad).unblock();
            show_error("Error", error);
            console.error(error);
        })
}

//#region Check data of input tag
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
//#endregion --Check data of input tag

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

//#region Show notification using sweet alert
function show_error(titile, text) {
    swal({
        title: titile,
        text: text,
        confirmButtonColor: "#EF5350",
        type: "error",
    })
}

function show_success(titile, text, reload = false) {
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
                    window.location.reload();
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
//#endregion
