let in_db = sessionStorage.getItem("DB_NAME");
let in_sp = "AP.STATION_BINDING";
let script =
    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';
let dataAll, rowid, type = 'insert', dataRow;
const idNotCheck = 'station_binding_input_excel'; //input excel can't check validate due to dir of file input has '\' char
const menuCode = 'station_binding'

$(function () {
    $('#station_binding_function_name').html(function_name);

    // Add oninput event for requried input tags
    var inputElements = document.getElementsByTagName('input');
    for (var i = 0; i < inputElements.length; i++) {
        if (inputElements[i].id != idNotCheck && inputElements[i].id != '' && inputElements[i].id.includes(menuCode)) {
            inputElements[i].setAttribute("oninput", "validate_input('" + menuCode + "')");
        }
        else {
            continue;
        }
    }

    search_all_binding();
    //#region Search station binding by route id
    $("#station_binding_btn_search").click(function () {
        let routeID = document.getElementById('station_binding_input_route_id').value.trim();
        if (routeID == "") {
            //show_warning("Message", "Please input Route ID");
            search_all_binding();
        }
        else {
            // Remove old table and add new table on main window
            remove_old_add_new_table('station_binding_div_table', 'station_binding_total_table');
            clear_station_binding_insert_modal();
            search_one_binding(routeID);
        }
    });

    $("#station_binding_input_route_id").keypress(function (event) {
        var keycode = event.keycode ? event.keycode : event.which;
        if (keycode == "13") {
            let routeID = document.getElementById('station_binding_input_route_id').value.trim();
            if (routeID == "") {
                //show_warning("Message", "Please input Route ID");
                search_all_binding();
            }
            else {
                // Remove old table and add new table on main window
                remove_old_add_new_table('station_binding_div_table', 'station_binding_total_table');
                clear_station_binding_insert_modal();
                search_one_binding(routeID);
            }
        }
    });
    //#endregion Search station binding by route id

    $('#station_binding_save_insert').click(function () {
        insert_station_binding();
    });

    $("#station_binding_update_modal").on('show.bs.modal', function (event) {
        type = 'update';
        rowid = $(event.relatedTarget).data('val');
        search_rowid_station_binding(rowid);
    });

    $("#station_binding_btn_save_update").click(function () {
        update_station_binding(rowid);
    });

    $("#station_binding_delete_modal").on('show.bs.modal', function (event) {
        rowid = $(event.relatedTarget).data('val');
    });

    $("#station_binding_btn_confirm_delete").click(function () {
        delete_station_binding(rowid);
    });

    var validator = $(".station_binding-form-validate-jquery").validate({
        errorClass: "validation-error-label",
        successClass: "validation-valid-label",
        highlight: function (element, errorClass) {
            $(element).removeClass(errorClass);
        },
        unhighlight: function (element, errorClass) {
            $(element).removeClass(errorClass);
        },
        validClass: "validation-valid-label",
        success: function (label) {
            label.addClass("validation-valid-label").text("Success.");
        },
        rules: {
            basic: {
                minlength: 1,
            },
            number: {
                min: 1
            }
        },
        messages: {
            custom: {
                required: "This is a custom error message",
            },
            agree: "Please accept our policy",
        },
    });

    $('[data-popup=tooltip-custom]').tooltip({
        template: '<div class="tooltip"><div class="bg-teal"><div class="tooltip-arrow"></div><div class="tooltip-inner"></div></div></div>'
    });

    $('.station_binding-file-input').fileinput({
        browseLabel: 'Choose file',
        browseIcon: '<i class="icon-file-plus"></i>',
        uploadIcon: '<i class="icon-file-upload2"></i>',
        removeIcon: '<i class="icon-cross3"></i>',
        layoutTemplates: {
            icon: '<i class="icon-file-check"></i>'
        },
        initialCaption: "No file selected",
        allowedFileExtensions: ["xlsx", "xls"]
    });

    $("#station_binding_btn_import").click(function () {
        let inputFile = document.getElementById("station_binding_input_excel");
        let file = inputFile.files[0];
        import_excel_station_binding(file);
    });

    $("#station_binding_insert_modal").on('show.bs.modal', function (event) {
        type = "insert";
        console.log('bug');
        get_rowid_station_binding();
        if (rowid != "" && rowid != undefined) {
            search_rowid_station_binding(rowid);
        }
    });
});

function search_all_binding() {
    remove_old_add_new_table('station_binding_div_table', 'station_binding_total_table');
    let data_input = {
        IN_DB: in_db,
        IN_SP: in_sp,
        IN_EVENT: "SEARCH_STATION_BINDING",
        IN_DATA: `{'ACTION': 'ALL','LANGUAGE': '${sessionStorage.getItem('LANGUAGE')}'}`
    };
    console.log(data_input);
    call_api(data_input)
        .then((response) => {
            if (
                response.Message.substring(0, 2).toUpperCase() == "OK" &&
                response.Code == "1"
            ) {
                dataAll = RemoveNull(response.Data);
                if (dataAll.length > 0) {
                    show_datagrid_station_binding(dataAll, "#station_binding_total_table", script);
                } else {
                    show_error("Message", "No data");
                }
            } else {
                show_error("Call API Fail", response.Message);
            }
        })
        .catch((error) => {
            show_error("Call API Fail", error);
            console.error("Error during POST request:", error);
        });
}

function search_one_binding(route) {
    let data_input = {
        IN_DB: in_db,
        IN_SP: in_sp,
        IN_EVENT: "SEARCH_STATION_BINDING",
        IN_DATA: "{'ACTION': 'SEARCH_BINDING'," +
            "'ROUTE_ID': '" + route + "'," +
            "'LANGUAGE': '" + sessionStorage.getItem('LANGUAGE') + "'" +
            "}",
    };
    call_api(data_input)
        .then((response) => {
            if (
                response.Message.substring(0, 2).toUpperCase() == "OK" &&
                response.Code == "1"
            ) {
                let dataBinding = RemoveNull(response.Data);
                if (dataBinding.length > 0) {
                    show_datagrid_station_binding(dataBinding, "#station_binding_total_table", script);
                } else {
                    show_error("Message", "No data");
                }
            } else {
                show_error("Call API Fail", response.Message);
            }
        })
        .catch((error) => {
            show_error("Call API Fail", error);
            console.error("Error during POST request:", error);
        });
}

function insert_station_binding() {
    let data_input = {
        IN_DB: in_db,
        IN_SP: in_sp,
        IN_EVENT: "STATION_BINDING_INSERT",
        IN_DATA: "{'ROUTE_ID': '" + $("#station_binding_route_id_i").val().trim() +
            "', 'EVENT_POINT': '" + $("#station_binding_event_point_i").val().trim() +
            "', 'EVENT_SEQNO': '" + $("#station_binding_event_seqno_i").val().trim() +
            "', 'PROD_CATEGORY': '" + $("#station_binding_prod_category_i").val().trim() +
            "', 'SEQNO': '" + $("#station_binding_seqno_i").val().trim() +
            "', 'SCAN_LENGTH': '" + $("#station_binding_scan_length_i").val().trim() +
            "', 'EMP_NO': '" + sessionStorage.getItem("EMP_NO").trim() +
            "', 'IP_CLIENT': '" + sessionStorage.getItem("IP_CLIENT").trim() +
            "', 'FROM_EXCEL': 'NO'," +
            "'LANGUAGE': '" + sessionStorage.getItem('LANGUAGE') + "'" +
            "}"
    };
    console.log('bug');
    if ($("#station_binding_route_id_i").val() == "" || $("#station_binding_event_point_i").val() == "" || $("#station_binding_event_seqno_i").val() == "" || $("#station_binding_prod_category_i").val() == ""
        || $("#station_binding_event_seqno_i").val() > 9999999999 || $("#station_binding_seqno_i").val() > 9999999999 || $("#station_binding_scan_length_i").val() > 9999999999) {

        show_error("Error", "Some data is invalid or empty!");
    }
    else {
        call_api(data_input)
            .then((response) => {
                if (
                    response.Message.substring(0, 2).toUpperCase() == "OK" &&
                    response.Code == "1"
                ) {
                    show_success("Message", "Add new station binding success!", false);
                    remove_old_add_new_table('station_binding_div_table', 'station_binding_total_table');
                    clear_station_binding_insert_modal();
                    search_all_binding();
                } else {
                    show_error("Call API Fail in STATION_BINDING_INSERT", response.Message);
                }
            })
            .catch((error) => {
                show_error("Call API Fail", error);
                console.error("Error during POST request:", error);
            });
    }
}

function search_rowid_station_binding(rowid_input) {
    let data_input = {
        IN_DB: in_db,
        IN_SP: in_sp,
        IN_EVENT: "SEARCH_STATION_BINDING",
        IN_DATA: "{'ACTION': 'ROWID'," +
            "'ROWID': '" + rowid_input + "'," +
            "'LANGUAGE': '" + sessionStorage.getItem('LANGUAGE') + "'" +
            "}"
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                dataRow = RemoveNull(response.Data);
                if (dataRow.length > 0) {
                    if (type == 'insert') {
                        $("#station_binding_route_id_i").val(dataRow[0].ROUTEID);
                        $("#station_binding_event_point_i").val(dataRow[0].EVENTPOINT);
                        $("#station_binding_event_seqno_i").val(dataRow[0].EVENTSEQNO);
                        $("#station_binding_prod_category_i").val(dataRow[0].PRODCATEGORY);
                        $("#station_binding_seqno_i").val(dataRow[0].SEQNO);
                        $("#station_binding_scan_length_i").val(dataRow[0].SCANLENGTH);
                    }
                    else {
                        $("#station_binding_route_id").val(dataRow[0].ROUTEID);
                        $("#station_binding_event_point").val(dataRow[0].EVENTPOINT);
                        $("#station_binding_event_seqno").val(dataRow[0].EVENTSEQNO);
                        $("#station_binding_prod_category").val(dataRow[0].PRODCATEGORY);
                        $("#station_binding_seqno").val(dataRow[0].SEQNO);
                        $("#station_binding_scan_length").val(dataRow[0].SCANLENGTH);
                    }
                }
                else {
                    show_error("Message", "Can not get this Station Binding Infor");
                }
            } else {
                show_error("Call API Fail in SEARCH_STATION_BINDING", response.Message);
            }
        })
        .catch(error => {
            show_error("Call API Fail", error);
            console.error('Error during POST request:', error);
        });
}

function update_station_binding(rowid_input) {
    if ($("#station_binding_route_id").val() == "" || $("#station_binding_event_point").val() == "" || $("#station_binding_event_seqno").val() == "" || $("#station_binding_prod_category").val() == ""
        || $("#station_binding_event_seqno").val() > 9999999999 || $("#station_binding_seqno").val() > 9999999999 || $("#station_binding_scan_length").val() > 9999999999) {

        show_error("Error", "Some data is invalid or empty!");
    }
    else if ($("#station_binding_route_id").val() != dataRow[0].ROUTEID || $("#station_binding_event_point").val() != dataRow[0].EVENTPOINT || $("#station_binding_prod_category").val() != dataRow[0].PRODCATEGORY) {
        // Check dup data
        let data_input = {
            "IN_DB": in_db,
            "IN_SP": in_sp,
            "IN_EVENT": "CHECK_DUP",
            "IN_DATA": "{'ROUTE_ID': '" + $("#station_binding_route_id").val().trim() +
                "', 'EVENT_POINT': '" + $("#station_binding_event_point").val().trim() +
                "', 'PROD_CATEGORY': '" + $("#station_binding_prod_category").val().trim() + "'," +
                "'LANGUAGE': '" + sessionStorage.getItem('LANGUAGE') + "'" +
                "}"
        };
        call_api(data_input)
            .then(response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                    //update
                    call_api_update_station_binding(rowid_input);
                } else {
                    show_error("Error", response.Message);
                }
            })
            .catch(error => {
                show_error("Call API Fail", error);
                console.error('Error during POST request:', error);
            });
    }
    else {
        call_api_update_station_binding(rowid_input);
    }
}

function call_api_update_station_binding(rowid_input) {

    let data_input = {
        IN_DB: in_db,
        IN_SP: in_sp,
        IN_EVENT: "STATION_BINDING_UPDATE",
        IN_DATA: "{'ROUTE_ID': '" + $("#station_binding_route_id").val().trim() +
            "', 'EVENT_POINT': '" + $("#station_binding_event_point").val().trim() +
            "', 'EVENT_SEQNO': '" + $("#station_binding_event_seqno").val().trim() +
            "', 'PROD_CATEGORY': '" + $("#station_binding_prod_category").val().trim() +
            "', 'SEQNO': '" + $("#station_binding_seqno").val().trim() +
            "', 'SCAN_LENGTH': '" + $("#station_binding_scan_length").val().trim() +
            "', 'ROWID': '" + rowid_input +
            "', 'EMP_NO': '" + sessionStorage.getItem("EMP_NO").trim() +
            "', 'IP_CLIENT': '" + sessionStorage.getItem("IP_CLIENT").trim() + "'," +
            "'LANGUAGE': '" + sessionStorage.getItem('LANGUAGE') + "'" +
            "}"
    };
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                show_success("Message", "Update stastion binding success", false);
                remove_old_add_new_table('station_binding_div_table', 'station_binding_total_table');
                clear_station_binding_insert_modal();
                search_one_binding($("#station_binding_route_id").val().trim());
            } else {
                show_error("Call API Fail in STATION_BINDING_UPDATE", response.Message);
            }
        })
        .catch(error => {
            show_error("Call API Fail", error);
            console.error('Error during POST request:', error);
        });
}

function delete_station_binding(rowid_input) {
    let data_input = {
        "IN_DB": in_db,
        "IN_SP": in_sp,
        "IN_EVENT": "STATION_BINDING_DELETE",
        "IN_DATA": "{'ROWID': '" + rowid_input +
            "', 'EMP_NO': '" + sessionStorage.getItem("EMP_NO") +
            "', 'IP_CLIENT': '" + sessionStorage.getItem("IP_CLIENT") + "'," +
            "'LANGUAGE': '" + sessionStorage.getItem('LANGUAGE') + "'" +
            "}"
    };
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                show_success("Message", "Delete station binding success", false);
                remove_old_add_new_table('station_binding_div_table', 'station_binding_total_table');
                clear_station_binding_insert_modal();
                search_all_binding();
            } else {
                show_error("Call API Fail in STATION_BINDING_DELETE", response.Message);
            }
        })
        .catch(error => {
            show_error("Call API Fail", error);
            console.error('Error during POST request:', error);
        });
}

async function import_excel_station_binding(excelFile) {
    let check = true;
    const workbook = XLSX.read(await excelFile.arrayBuffer());
    const worksheet = workbook.Sheets["Sheet1"];
    const dt = XLSX.utils.sheet_to_json(worksheet);

    // Check value in excel file
    const colNames = Object.keys(dt[0]);//get column name from file Excel
    let countPass = 0, countFail = 0;
    let strRowFail = "Row Fail: ";
    const requestCol = ['ROUTEID', 'EVENTPOINT', 'EVENTSEQNO', 'PRODCATEGORY', 'SEQNO', 'SCANLENGTH'];//array includes required column 
    if (requestCol.length > colNames.length) {//check quantity between quantity col in Excel and quantity col in array col required
        check = false;
    } else {
        for (const col of requestCol) {//compare between cols in Excel and cols in array col required
            if (colNames.includes(col)) {
                check = true;
            } else {
                check = false;
                break;
            }
        }
    }

    // If value is correct, insert each row into the database and show in html table
    if (check == true) {
        var colCheckUndefied = ["ROUTEID", "EVENTPOINT", "EVENTSEQNO", "PRODCATEGORY", "SEQNO", "SCANLENGTH"];
        for (var i = 0; i < dt.length; i++) {
            if (hasEmptyField(dt[i], colCheckUndefied) || isNaN(dt[i].EVENTSEQNO) || isNaN(dt[i].SEQNO) || isNaN(dt[i].SCANLENGTH)) {
                countFail++;
                strRowFail += (i + 1) + '(empty);';
            }
            else if (dt[i].ROUTEID.length > 30 || dt[i].EVENTPOINT.length > 30 || dt[i].EVENTSEQNO > 9999999999 || dt[i].PRODCATEGORY.length > 30 || dt[i].SEQNO > 9999999999 || dt[i].SCANLENGTH > 9999999999) {
                countFail++;
                strRowFail += (i + 1) + ';';
            }
            else {
                let data_input = {
                    "IN_DB": in_db,
                    "IN_SP": in_sp,
                    "IN_EVENT": "STATION_BINDING_INSERT",
                    "IN_DATA": "{'ROUTE_ID': '" + dt[i].ROUTEID +
                        "', 'EVENT_POINT': '" + dt[i].EVENTPOINT +
                        "', 'EVENT_SEQNO': '" + dt[i].EVENTSEQNO +
                        "', 'PROD_CATEGORY': '" + dt[i].PRODCATEGORY +
                        "', 'SEQNO': '" + dt[i].SEQNO +
                        "', 'SCAN_LENGTH': '" + dt[i].SCANLENGTH +
                        "', 'EMP_NO': '" + sessionStorage.getItem("EMP_NO") +
                        "', 'IP_CLIENT': '" + sessionStorage.getItem("IP_CLIENT") +
                        "', 'FROM_EXCEL': 'YES'," +
                        "'LANGUAGE': '" + sessionStorage.getItem('LANGUAGE') + "'" +
                        "}"
                };
                await call_api(data_input)
                    .then((response) => {
                        if (
                            response.Message.substring(0, 2).toUpperCase() == "OK" &&
                            response.Code == "1"
                        ) {
                            countPass++;
                        } else {
                            countFail++;
                            strRowFail += (i + 1) + ';';
                        }
                    })
                    .catch((error) => {
                        show_error("Call API Fail", error);
                        console.error("Error during POST request:", error);
                        i = 99999;
                        check = false;
                    });
            }
        }
        if (countPass == dt.length) {
            swal(
                {
                    title: "Import from Excel file Successful!",
                    text: "Insert success: " + countPass + "/" + dt.length,
                    confirmButtonColor: "#66BB6A",
                    type: "success",
                }
            );
        } else {
            show_warning("Import from Excel file Finished!", "Insert success: " + countPass + "/" + dt.length + "\nInsert fail: " + countFail + "/" + dt.length + "\n" + strRowFail);
        }

        remove_old_add_new_table('station_binding_div_table', 'station_binding_total_table');
        clear_station_binding_insert_modal();
        search_all_binding();
        $('#station_binding_form_load').wrap('<form>').closest('form').get(0).reset();
        $('#station_binding_form_load').unwrap();
    }
    else {
        show_error("Error", "Some values of file are incorrect or empty, please check excel file");
        // show_datagrid(dt, "#total_rules_table", script);
    }
}

function get_rowid_station_binding() {
    //let radioInputs = document.querySelectorAll('input[type="radio"]');
    let radioInputs = document.getElementsByName('station_binding_action_radio');
    radioInputs.forEach(function (input) {
        if (input.checked) {
            rowid = input.getAttribute('data-val');
        }
    })
}

function clear_station_binding_insert_modal() {
    rowid = "";
    $("#station_binding_route_id_i").val("")
    $("#station_binding_event_point_i").val("")
    $("#station_binding_event_seqno_i").val("")
    $("#station_binding_prod_category_i").val("")
    $("#station_binding_seqno_i").val("")
    $("#station_binding_scan_length_i").val("")
}

//#region Extension functions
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

function show_datagrid_station_binding(dt, id_table, script) {
    /*-----Begin Add thead-----*/
    thead = '<thead><tr class="bg-primary">';
    $.each(dt[0], function (i, dt_thead) {
        if (i.trim().toUpperCase() == 'RADIO' || i.trim().toUpperCase() == 'CHECKBOX')
            thead += '<th></th>';
        else
            thead += '<th>' + i.toUpperCase() + '</th>';
    });
    thead += '</tr></thead>';
    /*-----End Add thead------*/

    /*-----Begin Add tbody-----*/
    tbody = '<tbody>';
    $.each(dt, function (i, dt_tbody) {
        tbody += '<tr>';
        $.each(dt_tbody, function (key, val_data) {
            if (key.trim().toUpperCase() == 'ACTION') {
                tbody += '<td>' +
                    '<ul class="icons-list" style="text-align: center;">' +
                    '<li class="text-primary-600"><a href="#" data-val="' + val_data + '" data-toggle="modal" data-target="#station_binding_update_modal"><i class="icon-pencil7"></i></a></li>' +
                    '<li class="text-danger-600"><a href="#" data-val="' + val_data + '" data-toggle="modal" data-target="#station_binding_delete_modal"><i class="icon-trash"></i></a></li>' +
                    '</ul>' +
                    '</td>';
            }
            else if (key.trim().toUpperCase() == 'RADIO') {
                tbody += '<td class="text-center">' +
                    '<input type="radio" data-val="' + val_data + '" name="station_binding_action_radio">' +
                    '</td>';
            }
            else if (key.trim().toUpperCase() == 'CHECKBOX') {
                tbody += '<td class="text-center">' +
                    '<input type="checkbox" data-val="' + val_data + '" name="action-checkbox">' +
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
    $('.table').removeClass("datatable-button-init-basic");
}
//#endregion Extension functions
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

function hasEmptyField(row, columns) {
    columns.forEach(function (col) {
        if (row[col] === undefined) {//check data is null or not (true = has data null)
            return true;
        }
    });
    return false;
}