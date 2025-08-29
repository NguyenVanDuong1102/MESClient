let in_db = sessionStorage.getItem("DB_NAME");
let in_sp = "AP.ENCODING_RULES";
let script =
    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';
let dataAll, encodingRulesRowid,
    type = 'insert', dataRow;
const idNotCheck = 'encoding_rules_input_excel'; //input excel can't check validate due to dir of file input has '\' char
const menuCode = 'encoding_rules';

$(function () {
    $('#encoding_rules_function_name').html(function_name);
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
    search_all_rule();

    //#region Search encoding rule by route id
    $("#encoding_rules_btn_search_rule").click(function () {
        let routeID = document.getElementById('encoding_rules_input_routeid').value.trim();
        if (routeID == "") {
            //show_warning("Message", "Please input Route ID");
            search_all_rule();
        }
        //else if(routeID)
        else {
            // Remove old table and add new table on main window
            remove_old_add_new_table('div_rules_table', 'encoding_rules_total_table');
            clear_insert_modal();
            search_one_rule(routeID);
        }
    });

    $("#encoding_rules_input_routeid").keypress(function (event) {
        let keycode = event.keycode ? event.keycode : event.which;
        if (keycode == "13") {
            let routeID = document.getElementById('encoding_rules_input_routeid').value;
            if (routeID == "") {
                //show_warning("Message", "Please input Route ID");
                search_all_rule();
            }
            else {
                // Remove old table and add new table on main window
                remove_old_add_new_table('div_rules_table', 'encoding_rules_total_table');
                clear_insert_modal();
                search_one_rule(routeID);
            }
        }
    });
    //#endregion Search encoding rule by route id

    $("#encoding_rules_btn_save_insert").click(function () {
        insert_rule();
    });

    $("#encoding_rules_modal_update").on('show.bs.modal', function (event) {
        type = 'update';
        encodingRulesRowid = $(event.relatedTarget).data('val');
        encoding_rules_search_rowid(encodingRulesRowid);
    });

    $("#encoding_rules_btn_save_update").click(function () {
        update_encoding_rules(encodingRulesRowid);
    });

    $("#encoding_rules_modal_delete").on('show.bs.modal', function (event) {
        encodingRulesRowid = $(event.relatedTarget).data('val');
    });

    $("#encoding_rules_btn_confirm_delete").click(function () {
        delete_rule(encodingRulesRowid);
    })

    let validator = $(".encoding_rules-form-validate-jquery").validate({
        ignore: 'input[type=hidden], .select2-search__field',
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

    $('#encoding_rules_input_excel').fileinput({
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


    //#region Import from excel file
    $("#encoding_rules_btn_import_excel").click(function () {
        let inputFile = document.getElementById("encoding_rules_input_excel");
        let file = inputFile.files[0];
        import_rules_excel(file);
    });
    //#endregion Import from excel file

    $("#encoding_rules_insert_rules_modal").on('show.bs.modal', function (event) {
        type = "insert";
        console.log(type);
        encoding_rules_get_rowid();
        if (encodingRulesRowid != "" && encodingRulesRowid != undefined) {
            encoding_rules_search_rowid(encodingRulesRowid);
        }
    });
});

function search_all_rule() {
    remove_old_add_new_table('div_rules_table', 'encoding_rules_total_table');
    let data_input = {
        IN_DB: in_db,
        IN_SP: in_sp,
        IN_EVENT: "SEARCH_ENCODING_RULES",
        IN_DATA: "{'ACTION': 'ALL'}",
    };
    call_api(data_input)
        .then((response) => {
            if (response.Message.substring(0, 2).toUpperCase() == "OK" && response.Code == "1") {
                dataAll = RemoveNull(response.Data);
                if (dataAll.length > 0) {
                    show_datagrid_encoding_rules(dataAll, "#encoding_rules_total_table", script);
                } else {
                    show_error("Message", "No data");
                }
            } else {
                show_error("Call API Fail in SEARCH_ENCODING_RULES", response.Message);
            }
        })
        .catch((error) => {
            show_error("Call API Fail", error);
            console.error("Error during POST request:", error);
        });
}

function search_one_rule(route) {
    let data_input = {
        IN_DB: in_db,
        IN_SP: in_sp,
        IN_EVENT: "SEARCH_ENCODING_RULES",
        IN_DATA: "{'ACTION': 'SEARCH_RULE', 'ROUTE_ID': '" + route + "'}",
    };
    call_api(data_input)
        .then((response) => {
            if (
                response.Message.substring(0, 2).toUpperCase() == "OK" &&
                response.Code == "1"
            ) {
                let dataRule = RemoveNull(response.Data);
                if (dataRule.length > 0) {
                    show_datagrid_encoding_rules(dataRule, "#encoding_rules_total_table", script);
                } else {
                    show_error("Message", "No data");
                }
            } else {
                show_error("Call API Fail in SEARCH_ENCODING_RULES", response.Message);
            }
        })
        .catch((error) => {
            show_error("Call API Fail", error);
            console.error("Error during POST request:", error);
        });
}

function insert_rule() {
    let data_input = {
        IN_DB: in_db,
        IN_SP: in_sp,
        IN_EVENT: "ENCODING_RULES_INSERT",
        IN_DATA: "{'CATEGORY': '" + $("#encoding_rules_category_i").val().trim() +
            "', 'KEY_STRING': '" + $("#encoding_rules_key_string_i").val().trim() +
            "', 'LENGTH': '" + $("#encoding_rules_length_i").val().trim() +
            "', 'ROUTE_ID': '" + $("#encoding_rules_route_id_i").val().trim() +
            "', 'VENDOR_CODE': '" + $("#encoding_rules_vendor_code_i").val().trim() +
            "', 'DESCRIPTION': '" + $("#encoding_rules_description_i").val().trim() +
            "', 'EMP_NO': '" + sessionStorage.getItem("EMP_NO").trim() +
            "', 'IP_CLIENT': '" + sessionStorage.getItem("IP_CLIENT").trim() +
            "', 'FROM_EXCEL': 'NO" +
            "'}"
    };
    if ($("#encoding_rules_category_i").val() == "" || $("#encoding_rules_key_string_i").val() == "" || $("#encoding_rules_length_i").val() == "" || $("#encoding_rules_route_id_i").val() == ""
        || $("#encoding_rules_vendor_code_i").val() == "" || $("#encoding_rules_length_i").val() > 9999999999) {
        show_error("Error", "Some data is invalid or empty!");
    }
    else {
        call_api(data_input)
            .then((response) => {
                if (
                    response.Message.substring(0, 2).toUpperCase() == "OK" &&
                    response.Code == "1"
                ) {
                    show_success("Message", "Add new encoding rule success!", false);
                    remove_old_add_new_table('div_rules_table', 'encoding_rules_total_table');
                    clear_insert_modal();
                    search_all_rule();
                } else {
                    show_error("Call API Fail in INSERT_ENCODING_RULES", response.Message);
                }
            })
            .catch((error) => {
                show_error("Call API Fail", error);
                console.error("Error during POST request:", error);
            });
    }
}

function encoding_rules_search_rowid(rowid_input) {
    let data_input = {
        "IN_DB": in_db,
        "IN_SP": in_sp,
        "IN_EVENT": "SEARCH_ENCODING_RULES",
        "IN_DATA": "{'ACTION': 'ROWID', 'ROWID': '" + rowid_input + "'}"
    }
    console.log(data_input);
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                dataRow = RemoveNull(response.Data);
                if (dataRow.length > 0) {
                    if (type == 'insert') {
                        $("#encoding_rules_category_i").val(dataRow[0].CATEGORY);
                        $("#encoding_rules_key_string_i").val(dataRow[0].KEYSTRING);
                        $("#encoding_rules_route_id_i").val(dataRow[0].ROUTEID);
                        $("#encoding_rules_length_i").val(dataRow[0].LENGTH);
                        $("#encoding_rules_vendor_code_i").val(dataRow[0].VENDORCODE);
                        $("#encoding_rules_description_i").val(dataRow[0].DESCRIPTION);
                        // $("#encoding_rules_valid_i").val(dataRow[0].VALID);
                        // $("#encoding_rules_cancel_i").val(dataRow[0].CANCEL);
                    }
                    else {
                        $("#encoding_rules_category").val(dataRow[0].CATEGORY);
                        $("#encoding_rules_key_string").val(dataRow[0].KEYSTRING);
                        $("#encoding_rules_route_id").val(dataRow[0].ROUTEID);
                        $("#encoding_rules_length").val(dataRow[0].LENGTH);
                        $("#encoding_rules_vendor_code").val(dataRow[0].VENDORCODE);
                        $("#encoding_rules_description").val(dataRow[0].DESCRIPTION);
                        $("#encoding_rules_valid").val(dataRow[0].VALID);
                        $("#encoding_rules_cancel").val(dataRow[0].CANCEL);
                    }

                }
                else {
                    show_error("Message", "Can not get this Encoding Rule Infor");
                }
            } else {
                show_error("Call API Fail", response.Message);
            }
        })
        .catch(error => {
            show_error("Call API Fail", error);
            console.error('Error during POST request:', error);
        });
}

function update_encoding_rules(rowid_input) {
    if ($("#encoding_rules_category").val() == "" || $("#encoding_rules_key_string").val() == "" || $("#encoding_rules_length").val() == "" || $("#encoding_rules_route_id").val() == ""
        || $("#encoding_rules_vendor_code").val() == "" || $("#encoding_rules_valid").val() == "" || $("#encoding_rules_cancel").val() == "" || $("#encoding_rules_length").val() > 9999999999 || $("#encoding_rules_valid").val() > 99 || $("#encoding_rules_cancel").val() > 99) {

        show_error("Error", "Some data is invalid or empty!");
    }
    else if ($("#encoding_rules_category").val() != dataRow[0].CATEGORY || $("#encoding_rules_key_string").val() != dataRow[0].KEYSTRING || $("#encoding_rules_route_id").val() != dataRow[0].ROUTEID) {
        // Check dup data
        let data_input = {
            "IN_DB": in_db,
            "IN_SP": in_sp,
            "IN_EVENT": "CHECK_DUP",
            "IN_DATA": "{'CATEGORY': '" + $("#encoding_rules_category").val().trim() +
                "', 'KEY_STRING': '" + $("#encoding_rules_key_string").val().trim() +
                "', 'ROUTE_ID': '" + $("#encoding_rules_route_id").val().trim() +
                "'}"
        };
        call_api(data_input)
            .then(response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                    //update
                    call_api_update_encoding(rowid_input);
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
        call_api_update_encoding(rowid_input);
    }
}

function call_api_update_encoding(rowid_input) {
    let data_input1 = {
        "IN_DB": in_db,
        "IN_SP": in_sp,
        "IN_EVENT": "ENCODING_RULES_UPDATE",
        "IN_DATA": "{'CATEGORY': '" + $("#encoding_rules_category").val().trim() +
            "', 'KEY_STRING': '" + $("#encoding_rules_key_string").val().trim() +
            "', 'LENGTH': '" + $("#encoding_rules_length").val().trim() +
            "', 'ROUTE_ID': '" + $("#encoding_rules_route_id").val().trim() +
            "', 'VENDOR_CODE': '" + $("#encoding_rules_vendor_code").val().trim() +
            "', 'DESCRIPTION': '" + $("#encoding_rules_description").val().trim() +
            "', 'VALID': '" + $("#encoding_rules_valid").val().trim() +
            "', 'CANCEL': '" + $("#encoding_rules_cancel").val().trim() +
            "', 'ROWID': '" + rowid_input +
            "', 'EMP_NO': '" + sessionStorage.getItem("EMP_NO").trim() +
            "', 'IP_CLIENT': '" + sessionStorage.getItem("IP_CLIENT").trim() +
            "'}"
    };
    call_api(data_input1)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                show_success("Message", "Update encoding rules success", false);
                // reload data                                          
                remove_old_add_new_table('div_rules_table', 'encoding_rules_total_table');
                clear_insert_modal();
                search_one_rule($("#encoding_rules_route_id").val().trim())
            } else {
                show_error("Call API Fail in UPDATE_ENCODING_RULES", response.Message);
            }
        })
        .catch(error => {
            show_error("Call API Fail", error);
            console.error('Error during POST request:', error);
        });
}

function delete_rule(rowid_input) {
    let data_input = {
        "IN_DB": in_db,
        "IN_SP": in_sp,
        "IN_EVENT": "ENCODING_RULES_DELETE",
        "IN_DATA": "{'ROWID': '" + rowid_input +
            "', 'EMP_NO': '" + sessionStorage.getItem("EMP_NO") +
            "', 'IP_CLIENT': '" + sessionStorage.getItem("IP_CLIENT") +
            "'}"
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                show_success("Message", "Delete encoding rule success", false);
                remove_old_add_new_table('div_rules_table', 'encoding_rules_total_table');
                clear_insert_modal();
                search_all_rule();
            } else {
                show_error("Call API Fail in DELETE_ENCODING_RULES", response.Message);
            }
        })
        .catch(error => {
            show_error("Call API Fail", error);
            console.error('Error during POST request:', error);
        });
}

async function import_rules_excel(excelFile) {
    let check = true;
    const workbook = XLSX.read(await excelFile.arrayBuffer());
    const worksheet = workbook.Sheets["Sheet1"];
    const dt = XLSX.utils.sheet_to_json(worksheet);
    // Check value in excel file
    const colNames = Object.keys(dt[0]);//get column name from file Excel
    let countPass = 0, countFail = 0;
    let strRowFail = "Row Fail: ";
    const requestCol = ['CATEGORY', 'KEYSTRING', 'ROUTEID', 'LENGTH', 'VENDORCODE', 'DESCRIPTION'];//array includes required column 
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
        var colCheckUndefied = ["CATEGORY", "KEYSTRING", "LENGTH", "ROUTEID", "VENDORCODE"];
        for (let i = 0; i < dt.length; i++) {
            if (hasEmptyField(dt[i], colCheckUndefied) || isNaN(dt[i].LENGTH)) {
                countFail++;
                strRowFail += (i + 1) + '(empty);';
            }
            else if (dt[i].CATEGORY.length > 30 || dt[i].KEYSTRING.length > 50 || dt[i].LENGTH > 9999999999 || dt[i].ROUTEID.length > 30 || dt[i].VENDORCODE.length > 10) {
                countFail++;
                strRowFail += (i + 1) + ';';
            }
            else {
                console.log(dt[i].DESCRIPTION);
                let data_input = {
                    IN_DB: in_db,
                    IN_SP: in_sp,
                    IN_EVENT: "ENCODING_RULES_INSERT",
                    IN_DATA: "{'CATEGORY': '" + dt[i].CATEGORY +
                        "', 'KEY_STRING': '" + dt[i].KEYSTRING +
                        "', 'LENGTH': '" + dt[i].LENGTH +
                        "', 'ROUTE_ID': '" + dt[i].ROUTEID +
                        "', 'VENDOR_CODE': '" + dt[i].VENDORCODE +
                        "', 'DESCRIPTION': '" + dt[i].DESCRIPTION +
                        "', 'EMP_NO': '" + sessionStorage.getItem("EMP_NO") +
                        "', 'IP_CLIENT': '" + sessionStorage.getItem("IP_CLIENT") +
                        "', 'FROM_EXCEL': 'YES" +
                        "'}"
                };
                await call_api(data_input)
                    .then((response) => {
                        if (response.Message.substring(0, 2).toUpperCase() == "OK" && response.Code == "1") {
                            countPass++;
                        } else {
                            countFail++;
                            strRowFail += (i + 1) + ';';
                            // show_error("Call API Fail in INSERT_ENCODING_RULES", response.Message);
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
            show_success("Import from Excel file Successful!", "Insert success: " + countPass + "/" + dt.length, false);
            remove_old_add_new_table('div_rules_table', 'encoding_rules_total_table');
            clear_insert_modal();
            search_all_rule();
        } else {
            show_warning("Import from Excel file Finished!", "Insert success: " + countPass + "/" + dt.length + "\nInsert fail: " + countFail + "/" + dt.length + "\n" + strRowFail);
        }

        // $('#encoding_rules_input_routeid').val(dt[0].ROUTEID);
        // remove_old_add_new_table('div_rules_table', 'encoding_rules_total_table');
        // search_one_rule(dt[0].ROUTEID);
        $('#form_load').wrap('<form>').closest('form').get(0).reset();
        $('#form_load').unwrap();
    }
    else {
        show_error("Error", "Some values of file are incorrect or empty, please check excel file");
    }
}

function hasEmptyField(row, columns) {
    var status = false;
    columns.forEach(function (col) {
        if (row[col] == undefined) {//check data is null or not (true = has data null)
            status = true;
            return;
        }
    });
    return status;
}
function tranfer_underfied(undefinedString, maxLength) {
    if (undefinedString == undefined) {
        return "";
    }
    else if (undefinedString.length > maxLength) {
        return undefinedString.substring(0, maxLength - 1).trim();
    }
    else
        return undefinedString;
}

function encoding_rules_get_rowid() {
    //let radioInputs = document.querySelectorAll('input[type="radio"]');
    let radioInputs = document.getElementsByName('encoding_rules_action_radio');
    radioInputs.forEach(function (input) {
        if (input.checked) {
            encodingRulesRowid = input.getAttribute('data-val');
        }
    })
}

function clear_insert_modal() {
    encodingRulesRowid = "";
    $("#encoding_rules_category_i").val("");
    $("#encoding_rules_key_string_i").val("");
    $("#encoding_rules_route_id_i").val("");
    $("#encoding_rules_length_i").val("");
    $("#encoding_rules_vendor_code_i").val("");
    $("#encoding_rules_description_i").val("");
    $("#encoding_rules_valid_i").val("");
    $("#encoding_rules_cancel_i").val("");
}

//#region Extension functions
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

function show_datagrid_encoding_rules(dt, id_table, script) {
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
                    '<li class="text-primary-600"><a href="#" data-val="' + val_data + '" data-toggle="modal" data-target="#encoding_rules_modal_update"><i class="icon-pencil7"></i></a></li>' +
                    '<li class="text-danger-600"><a href="#" data-val="' + val_data + '" data-toggle="modal" data-target="#encoding_rules_modal_delete"><i class="icon-trash"></i></a></li>' +
                    '</ul>' +
                    '</td>';
            }
            else if (key.trim().toUpperCase() == 'RADIO') {
                tbody += '<td class="text-center">' +
                    '<input type="radio" data-val="' + val_data + '" name="encoding_rules_action_radio">' +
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