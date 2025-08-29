const in_db = sessionStorage.getItem("DB_NAME");
const in_sp = "AP.ENCODING_RULES";
const empNo = sessionStorage.getItem("EMP_NO").trim();
const ipClient = sessionStorage.getItem("IP_CLIENT").trim();
const script =
    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';
let dataAll, rowID, type = 'insert', dataRow;
const menuCode = 'encoding_rules';
var encodingRulesListID = {};
const functionName = function_name;
let isFirstTime = true;

class encodingRulesFunc {
    show_error(titile, text) {
        swal({
            title: titile,
            text: text,
            confirmButtonColor: "#EF5350",
            type: "error"
        });
    }

    show_success(titile, text, reload = false) {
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

    show_warning(titile, text) {
        swal({
            title: titile,
            text: text,
            type: "warning",
            confirmButtonColor: "#2196F3"
        });
    }

    /**
     * todo: create an uuid
     * @returns an uuid
     */
    create_uuid() {
        let tempUrl = URL.createObjectURL(new Blob());
        let uuid = tempUrl.toString();
        URL.revokeObjectURL(tempUrl);
        return uuid.substr(uuid.lastIndexOf("/") + 1);
    }

    /**
     * todo: Add uuid to the postfix of element id 
     * @param {string} className specific name of function (menu_code)
     * @param {string} uuid 
     * @param {string} divID contains all element of function
     * @returns Object new ID
     */
    add_new_id(className, uuid, divID) {
        let elements = document.getElementsByClassName(className);
        let divMother = document.getElementById(divID);
        let list = {};
        for (let i = 0; i < elements.length; i++) {
            let oldId = elements[i].getAttribute('id');
            let e = divMother.querySelectorAll('#' + oldId);
            if (e.length > 1) {
                this.show_error('Error', 'ID: "' + oldId + '" is duplicated. Please call IT to check!');
                list = {};
                break;
            }
            else {
                elements[i].setAttribute('id', uuid + '-' + oldId);
                list[oldId] = uuid + '-' + oldId;
            }
        }
        return list;
    }

    add_validate_input() {
        const divMother = document.getElementById('encoding_rules_div_mother');
        const inputElements = divMother.getElementsByTagName('input');
        const idNotCheck = encodingRulesListID.input_excel;
        for (let i = 0; i < inputElements.length; i++) {
            if (inputElements[i].id != idNotCheck && inputElements[i].id != '') {
                inputElements[i].setAttribute("oninput", "validate_input()");
            }
            else {
                continue;
            }
        }
    }

    remove_old_add_new_table(divID, tableID) {
        try {
            // Remove old table
            let divChild = document.getElementById(tableID + '_wrapper');
            let divTable = document.getElementById(divID);
            divTable.removeChild(divChild);

            // ADD NEW TABLE
            let newTable = document.createElement("table");
            newTable.setAttribute('id', tableID);
            newTable.classList.add("table", "datatable-basic", "datatable-button-init-basic", "table-bordered", "table-striped", "table-hover", "encoding-rules");
            divTable.appendChild(newTable);
        }
        catch (error) {
        }
    }

    show_datagrid(dt, id_table, script) {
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
                        '<li class="text-primary-600"><a href="#" data-val="' + val_data + '" data-toggle="modal" data-target="#' + encodingRulesListID.modal_update + '"><i class="icon-pencil7"></i></a></li>' +
                        '<li class="text-danger-600"><a href="#" data-val="' + val_data + '" data-toggle="modal" data-target="#' + encodingRulesListID.modal_delete + '"><i class="icon-trash"></i></a></li>' +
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

    search_all_rule() {
        this.remove_old_add_new_table(encodingRulesListID.div_table, encodingRulesListID.total_table);
        let data_input = {
            IN_DB: in_db,
            IN_SP: in_sp,
            IN_EVENT: "SEARCH_ENCODING_RULES",
            IN_DATA: "{'ACTION': 'ALL'," +
                "'LANGUAGE': '" + sessionStorage.getItem('LANGUAGE') + "'" +
                "}"
        };
        call_api(data_input)
            .then((response) => {
                if (response.Message.substring(0, 2).toUpperCase() == "OK" && response.Code == "1") {
                    dataAll = RemoveNull(response.Data);
                    if (dataAll.length > 0) {
                        this.show_datagrid(dataAll, '#' + encodingRulesListID.total_table, script);
                    } else {
                        this.show_error("Message", "No data");
                    }
                } else {
                    this.show_error("Call API Fail", response.Message);
                }
            })
            .catch((error) => {
                this.show_error("Call API Fail", error);
                console.error("Error during POST request:", error);
            });
    }

    clear_insert_modal() {
        rowID = "";
        $("#" + encodingRulesListID.category_i).val("");
        $("#" + encodingRulesListID.key_string_i).val("");
        $("#" + encodingRulesListID.route_id_i).val("");
        $("#" + encodingRulesListID.length_i).val("");
        $("#" + encodingRulesListID.vendor_code_i).val("");
        $("#" + encodingRulesListID.description_i).val("");
        $("#" + encodingRulesListID.valid_i).val("");
        $("#" + encodingRulesListID.cancel_i).val("");
    }

    search_one_rule(route) {
        let data_input = {
            IN_DB: in_db,
            IN_SP: in_sp,
            IN_EVENT: "SEARCH_ENCODING_RULES",
            IN_DATA: "{'ACTION': 'SEARCH_RULE', 'ROUTE_ID': '" + route + "'," +
                "'LANGUAGE': '" + sessionStorage.getItem('LANGUAGE') + "'" +
                "}",
        };
        call_api(data_input)
            .then((response) => {
                if (response.Message.substring(0, 2).toUpperCase() == "OK" && response.Code == "1") {
                    let dataRule = RemoveNull(response.Data);
                    if (dataRule.length > 0) {
                        this.remove_old_add_new_table(encodingRulesListID.div_table, encodingRulesListID.total_table);
                        this.show_datagrid(dataRule, "#" + encodingRulesListID.total_table, script);
                    } else {
                        this.show_error("Message", "No data");
                    }
                } else {
                    this.show_error("Call API Fail", response.Message);
                }
            })
            .catch((error) => {
                this.show_error("Call API Fail", error);
                console.error("Error during POST request:", error);
            });
    }

    check_data_input(_divID) {
        let result = 'OK';
        const divMother = document.getElementById(_divID);
        let eCheck = divMother.getElementsByTagName('input');
        for (let i = 0; i < eCheck.length; i++) {
            const element = eCheck[i];
            const elementName = element.getAttribute('data-name') || 'Requried input';
            //check empty value
            if (element.hasAttribute('required') && element.value.trim() === '') {
                result = elementName + ' must not be empty!';
                element.focus();
                return result;
            }
            //check max number for elements that have type = number    
            if (element.getAttribute('type') === 'number') {
                const maxLength = element.getAttribute('maxlength');
                const maxNumber = this.get_max_number(maxLength);
                if (element.value > maxNumber) {
                    result = elementName + ' cannot be larger than ' + maxNumber;
                    element.focus();
                    return result;
                }
            }
        }
        return result;
    }

    get_max_number(n) {
        return !isNaN(n) ? Math.pow(10, n) - 1 : 999;
    }

    insert_rule() {
        const resultCheck = this.check_data_input(encodingRulesListID.form_insert);
        if (resultCheck !== 'OK') {
            this.show_error("Error", resultCheck);
        }
        else {
            let data_input = {
                IN_DB: in_db,
                IN_SP: in_sp,
                IN_EVENT: "ENCODING_RULES_INSERT",
                IN_DATA: "{'CATEGORY': '" + $("#" + encodingRulesListID.category_i).val().trim() +
                    "', 'KEY_STRING': '" + $("#" + encodingRulesListID.key_string_i).val().trim() +
                    "', 'LENGTH': '" + $("#" + encodingRulesListID.length_i).val().trim() +
                    "', 'ROUTE_ID': '" + $("#" + encodingRulesListID.route_id_i).val().trim() +
                    "', 'VENDOR_CODE': '" + $("#" + encodingRulesListID.vendor_code_i).val().trim() +
                    "', 'DESCRIPTION': '" + $("#" + encodingRulesListID.description_i).val().trim() +
                    "', 'EMP_NO': '" + empNo +
                    "', 'IP_CLIENT': '" + ipClient +
                    "', 'FROM_EXCEL': 'NO'," +
                    "'LANGUAGE': '" + sessionStorage.getItem('LANGUAGE') +
                    "'}"
            };
            call_api(data_input)
                .then((response) => {
                    if (response.Message.substring(0, 2).toUpperCase() == "OK" && response.Code == "1") {
                        $('#' + encodingRulesListID.modal_insert).modal('hide');
                        this.show_success("Message", "Add new encoding rule success!");
                        this.clear_insert_modal();
                        this.search_all_rule();
                    } else {
                        this.show_error("Call API Fail", response.Message);
                    }
                })
                .catch((error) => {
                    this.show_error("Call API Fail", error);
                    console.error("Error during POST request:", error);
                });
        }
    }

    search_rowid(_rowID) {
        const data_input = {
            IN_DB: in_db,
            IN_SP: in_sp,
            IN_EVENT: "SEARCH_ENCODING_RULES",
            IN_DATA: "{'ACTION': 'ROWID', 'ROWID': '" + _rowID + "'," +
                "'LANGUAGE': '" + sessionStorage.getItem('LANGUAGE') + "'" +
                "}"
        }
        call_api(data_input)
            .then(response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                    dataRow = RemoveNull(response.Data);
                    if (dataRow.length > 0) {
                        if (type === 'insert') {
                            $("#" + encodingRulesListID.category_i).val(dataRow[0].CATEGORY);
                            $("#" + encodingRulesListID.key_string_i).val(dataRow[0].KEYSTRING);
                            $("#" + encodingRulesListID.route_id_i).val(dataRow[0].ROUTEID);
                            $("#" + encodingRulesListID.length_i).val(dataRow[0].LENGTH);
                            $("#" + encodingRulesListID.vendor_code_i).val(dataRow[0].VENDORCODE);
                            $("#" + encodingRulesListID.description_i).val(dataRow[0].DESCRIPTION);
                        }
                        else {
                            $("#" + encodingRulesListID.category).val(dataRow[0].CATEGORY);
                            $("#" + encodingRulesListID.key_string).val(dataRow[0].KEYSTRING);
                            $("#" + encodingRulesListID.route_id).val(dataRow[0].ROUTEID);
                            $("#" + encodingRulesListID.length).val(dataRow[0].LENGTH);
                            $("#" + encodingRulesListID.vendor_code).val(dataRow[0].VENDORCODE);
                            $("#" + encodingRulesListID.description).val(dataRow[0].DESCRIPTION);
                            $("#" + encodingRulesListID.valid).val(dataRow[0].VALID);
                            $("#" + encodingRulesListID.cancel).val(dataRow[0].CANCEL);
                        }
                    }
                    else {
                        this.show_error("Message", "Can not get this Encoding Rule Infor");
                    }
                } else {
                    this.show_error("Call API Fail", response.Message);
                }
            })
            .catch(error => {
                this.show_error("Call API Fail", error);
                console.error('Error during POST request:', error);
            });
    }

    update(_rowID) {
        const resultCheck = this.check_data_input(encodingRulesListID.form_update);
        if (resultCheck !== 'OK') {
            this.show_error('Error', resultCheck);
        }
        else if ($("#" + encodingRulesListID.category).val() != dataRow[0].CATEGORY || $("#" + encodingRulesListID.key_string).val() != dataRow[0].KEYSTRING || $("#" + encodingRulesListID.route_id).val() != dataRow[0].ROUTEID) {
            // Check dup data
            let data_input = {
                "IN_DB": in_db,
                "IN_SP": in_sp,
                "IN_EVENT": "CHECK_DUP",
                "IN_DATA": "{'CATEGORY': '" + $("#" + encodingRulesListID.category).val().trim() +
                    "', 'KEY_STRING': '" + $("#" + encodingRulesListID.key_string).val().trim() +
                    "', 'ROUTE_ID': '" + $("#" + encodingRulesListID.route_id).val().trim() + "'," +
                    "'LANGUAGE': '" + sessionStorage.getItem('LANGUAGE') + "'" +
                    "}"
            };
            call_api(data_input)
                .then(response => {
                    if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                        //update
                        this.call_api_update(_rowID);
                    } else {
                        this.show_error("Error", response.Message);
                    }
                })
                .catch(error => {
                    this.show_error("Call API Fail", error);
                    console.error('Error during POST request:', error);
                });
        }
        else {
            this.call_api_update(_rowID);
        }
    }

    call_api_update(_rowID) {
        const data_input = {
            "IN_DB": in_db,
            "IN_SP": in_sp,
            "IN_EVENT": "ENCODING_RULES_UPDATE",
            "IN_DATA": "{'CATEGORY': '" + $("#" + encodingRulesListID.category).val().trim() +
                "', 'KEY_STRING': '" + $("#" + encodingRulesListID.key_string).val().trim() +
                "', 'LENGTH': '" + $("#" + encodingRulesListID.length).val().trim() +
                "', 'ROUTE_ID': '" + $("#" + encodingRulesListID.route_id).val().trim() +
                "', 'VENDOR_CODE': '" + $("#" + encodingRulesListID.vendor_code).val().trim() +
                "', 'DESCRIPTION': '" + $("#" + encodingRulesListID.description).val().trim() +
                "', 'VALID': '" + $("#" + encodingRulesListID.valid).val().trim() +
                "', 'CANCEL': '" + $("#" + encodingRulesListID.cancel).val().trim() +
                "', 'ROWID': '" + _rowID +
                "', 'EMP_NO': '" + empNo +
                "', 'IP_CLIENT': '" + ipClient + "'," +
                "'LANGUAGE': '" + sessionStorage.getItem('LANGUAGE') + "'" +
                "}"
        };
        call_api(data_input)
            .then(response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                    $('#' + encodingRulesListID.modal_update).modal('hide');
                    this.show_success("Message", "Update encoding rules success");
                    // reload data                                                             
                    this.clear_insert_modal();
                    this.search_one_rule($("#" + encodingRulesListID.route_id).val().trim())
                } else {
                    this.show_error("Call API Fail", response.Message);
                }
            })
            .catch(error => {
                this.show_error("Call API Fail", error);
                console.error('Error during POST request:', error);
            });
    }

    delete(_rowID) {
        let data_input = {
            IN_DB: in_db,
            IN_SP: in_sp,
            IN_EVENT: "ENCODING_RULES_DELETE",
            IN_DATA: "{'ROWID': '" + _rowID +
                "', 'EMP_NO': '" + empNo +
                "', 'IP_CLIENT': '" + ipClient + "'," +
                "'LANGUAGE': '" + sessionStorage.getItem('LANGUAGE') + "'" +
                "}"
        }
        call_api(data_input)
            .then(response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                    $('#' + encodingRulesListID.modal_delete).modal('hide');
                    this.show_success("Message", "Delete encoding rule success");
                    this.clear_insert_modal();
                    this.search_all_rule();
                } else {
                    this.show_error("Call API Fail", response.Message);
                }
            })
            .catch(error => {
                this.show_error("Call API Fail", error);
                console.error('Error during POST request:', error);
            });
    }

    async import_excel(excelFile) {
        try {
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
            if (check === true) {
                let colCheckUndefied = ["CATEGORY", "KEYSTRING", "LENGTH", "ROUTEID", "VENDORCODE"];
                for (let i = 0; i < dt.length; i++) {
                    if (this.has_empty_field(dt[i], colCheckUndefied) || isNaN(dt[i].LENGTH)) {
                        countFail++;
                        strRowFail += (i + 1) + '(empty);';
                    }
                    else if (dt[i].CATEGORY.length > 30 || dt[i].KEYSTRING.length > 50 || dt[i].LENGTH > 9999999999 || dt[i].ROUTEID.length > 30 || dt[i].VENDORCODE.length > 10) {
                        countFail++;
                        strRowFail += (i + 1) + ';';
                    }
                    else {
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
                                "', 'EMP_NO': '" + empNo +
                                "', 'IP_CLIENT': '" + ipClient +
                                "', 'FROM_EXCEL': 'YES'," +
                                "'LANGUAGE': '" + sessionStorage.getItem('LANGUAGE') + "'" +
                                "}"
                        };
                        await call_api(data_input)
                            .then((response) => {
                                if (response.Message.substring(0, 2).toUpperCase() == "OK" && response.Code == "1") {
                                    countPass++;
                                } else {
                                    countFail++;
                                    strRowFail += (i + 1) + ';';
                                }
                            })
                            .catch((error) => {
                                this.show_error("Call API Fail", error);
                                console.error("Error during POST request:", error);
                                i = 99999;
                                check = false;
                            });
                    }
                }
                if (countPass === dt.length) {
                    this.show_success("Import from Excel file Successful!", "Insert success: " + countPass + "/" + dt.length);
                    this.clear_insert_modal();
                    this.search_all_rule();
                } else {
                    this.show_warning("Import from Excel file Finished!", "Insert success: " + countPass + "/" + dt.length + "\nInsert fail: " + countFail + "/" + dt.length + "\n" + strRowFail);
                }
                $('#' + encodingRulesListID.form_load).wrap('<form>').closest('form').get(0).reset();
                $('#' + encodingRulesListID.form_load).unwrap();
            }
            else {
                this.show_error("Error", "Some values of file are incorrect or empty, please check excel file");
            }
        } catch (error) {
            console.error('Ex while import Excel: ' + error);
        }

    }

    has_empty_field(row, columns) {
        columns.forEach(function (col) {
            if (row[col] === undefined) {//check data is null or not (true = has data null)
                return true;
            }
        });
        return false;
    }

    get_rowid() {
        const radioInputs = document.getElementsByName('encoding_rules_action_radio');
        radioInputs.forEach(function (input) {
            if (input.checked) {
                rowID = input.getAttribute('data-val');
            }
        })
    }

    // Helper function to safely access keys with fallback
    getSafeKey(obj, keyPath, fallback = 'Missing key') {
        return keyPath.reduce((o, k) => (o && k in o ? o[k] : fallback), obj);
    };
}
$(function () {
    //console.log('Start load function ' + new Date());
    const er = new encodingRulesFunc();
    const functionID = 'i' + er.create_uuid();
    encodingRulesListID = er.add_new_id('encoding-rules', functionID, 'encoding_rules_div_mother');

    $('#' + encodingRulesListID.function_name).html(functionName);
    document.getElementById(encodingRulesListID.a_add).setAttribute('data-target', '#' + encodingRulesListID.modal_insert);
    document.getElementById(encodingRulesListID.a_import_excel).setAttribute('data-target', '#' + encodingRulesListID.modal_import_excel);
    // Add oninput event for requried input tags
    er.add_validate_input();

    er.search_all_rule();

    //#region Search encoding rule by route id
    $("#" + encodingRulesListID.btn_search).click(function () {
        const routeID = document.getElementById(encodingRulesListID.input_routeid).value.trim();
        if (routeID == "") {
            er.search_all_rule();
        }
        else {
            // Remove old table and add new table on main window            
            er.clear_insert_modal();
            er.search_one_rule(routeID);
        }
    });

    $("#" + encodingRulesListID.input_routeid).keypress(function (event) {
        let keycode = event.keycode ? event.keycode : event.which;
        if (keycode == "13") {
            let routeID = document.getElementById(encodingRulesListID.input_routeid).value.trim();
            if (routeID == "") {
                //show_warning("Message", "Please input Route ID");
                er.search_all_rule();
            }
            else {
                // Remove old table and add new table on main window
                er.remove_old_add_new_table(encodingRulesListID.div_table, encodingRulesListID.total_table);
                er.clear_insert_modal();
                er.search_one_rule(routeID);
            }
        }
    });
    //#endregion Search encoding rule by route id

    $("#" + encodingRulesListID.btn_save_insert).click(function () {
        er.insert_rule();
    });

    $("#" + encodingRulesListID.modal_update).on('show.bs.modal', function (event) {
        type = 'update';
        rowID = $(event.relatedTarget).data('val');
        er.search_rowid(rowID);
    });

    $("#" + encodingRulesListID.btn_save_update).click(function () {
        er.update(rowID);
    });

    $("#" + encodingRulesListID.modal_delete).on('show.bs.modal', function (event) {
        rowID = $(event.relatedTarget).data('val');
    });

    $("#" + encodingRulesListID.btn_confirm_delete).click(function () {
        er.delete(rowID);
    })

    $('[data-popup=tooltip-custom]').tooltip({
        template: '<div class="tooltip"><div class="bg-teal"><div class="tooltip-arrow"></div><div class="tooltip-inner"></div></div></div>'
    });

    $('#' + encodingRulesListID.input_excel).fileinput({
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
    $("#" + encodingRulesListID.btn_import_excel).click(function () {
        let inputFile = document.getElementById(encodingRulesListID.input_excel);
        let file = inputFile.files[0];
        er.import_excel(file);
    });
    //#endregion Import from excel file

    $("#" + encodingRulesListID.modal_insert).on('show.bs.modal', function () {
        type = "insert";
        er.get_rowid();
        if (rowID !== "" && rowID !== undefined) {
            er.search_rowid(rowID);
        }
    });

    $("#" + encodingRulesListID.a_refresh).click(function () {
        loadTabData('#encoding_rules', 'gz_bts/sfc/pe_config/encoding_rules.html');
    });

    // refresh page feature
    // window.setTimeout(() => {
    //     //**!if page is opening modal, wait close modal before load tab data */
    //     const divMother = document.getElementById('encoding_rules_div_mother');
    //     let count = 0;
    //     let modals = divMother !== null ? divMother.querySelectorAll('div.modal') : count = 1;

    //     if (count === 0) {
    //         let timer = setInterval(() => {
    //             modals.forEach(element => {
    //                 //**! div has style.display = block is open */
    //                 if (element.style.display === 'block') {
    //                     count++;
    //                 }
    //             });
    //             if (count === 0) {
    //                 clearInterval(timer);
    //                 loadTabData('#encoding_rules', 'gz_bts/sfc/pe_config/encoding_rules.html');
    //             }
    //         }, 1000);
    //     }
    //     else {
    //         console.error('Error while refresh page!');
    //     }
    // }, 29 * 1000);

    //#region SOP feature
    let btnSOP = document.getElementById(encodingRulesListID.a_sop);
    let btnSOPInsert = document.getElementById(encodingRulesListID.modal_insert_a_sop);
    btnSOP.addEventListener('click', async () => {
        try {
            const lang = sessionStorage.getItem('LANGUAGE') || 'en';
            const response = await fetch(`gz_bts/sfc/pe_config/locales/${lang}.json`);
            if (!response.ok) {
                throw new Error(`Failed to fetch JSON ${response.status}...${response.statusText}`);
            }
            const dataJson = await response.json();
            const driver = window.driver.js.driver;
            const driverObj = driver({
                popoverClass: 'driverjs-theme',
                showProgress: true,
                steps: [
                    {
                        element: '#' + encodingRulesListID.a_add,
                        popover: {
                            title: er.getSafeKey(dataJson, ['encoding_rules', 'main', 'add', 'title'], 'Add'),
                            description: er.getSafeKey(dataJson, ['encoding_rules', 'main', 'add', 'value'], 'the Value is not available'),
                            side: 'bottom'
                        }
                    },
                    {
                        element: '#' + encodingRulesListID.a_import_excel,
                        popover: {
                            title: er.getSafeKey(dataJson, ['encoding_rules', 'main', 'import_excel', 'title'], 'Import Excel'),
                            description: er.getSafeKey(dataJson, ['encoding_rules', 'main', 'import_excel', 'value'], 'the Value is not available')
                        }
                    },
                    {
                        element: '#' + encodingRulesListID.div_search,
                        popover: {
                            title: er.getSafeKey(dataJson, ['encoding_rules', 'main', 'search', 'title'], 'Search'),
                            description: er.getSafeKey(dataJson, ['encoding_rules', 'main', 'search', 'value'], 'the Value is not available')
                        }
                    }
                ]
            });
            driverObj.drive();
        }
        catch (error) {
            console.error(`Exception: ${error}`);
        }
    });

    btnSOPInsert.addEventListener('click', async () => {
        try {
            const lang = sessionStorage.getItem('LANGUAGE') || 'en';
            const response = await fetch(`gz_bts/sfc/pe_config/locales/${lang}.json`);
            if (!response.ok) {
                throw new Error(`Failed to fetch JSON ${response.status}...${response.statusText}`);
            }
            const dataJson = await response.json();
            const driver = window.driver.js.driver;
            const driverObjInsert = driver({
                popoverClass: 'driverjs-theme',
                showProgress: true,
                steps: [
                    {
                        element: '#' + encodingRulesListID.category_i,
                        popover: {
                            title: dataJson.encoding_rules.insert.category.title,
                            description: dataJson.encoding_rules.insert.category.value,
                            side: 'left'
                        }
                    },
                    {
                        element: '#' + encodingRulesListID.key_string_i,
                        popover: {
                            title: dataJson.encoding_rules.insert.key_string.title,
                            description: dataJson.encoding_rules.insert.key_string.value,
                            side: 'left'
                        }
                    },
                    {
                        element: '#' + encodingRulesListID.length_i,
                        popover: {
                            title: dataJson.encoding_rules.insert.length.title,
                            description: dataJson.encoding_rules.insert.length.value,
                            side: 'left'
                        }
                    },
                    {
                        element: '#' + encodingRulesListID.route_id_i,
                        popover: {
                            title: dataJson.encoding_rules.insert.route_id.title,
                            description: dataJson.encoding_rules.insert.route_id.value,
                            side: 'left'
                        }
                    },
                    {
                        element: '#' + encodingRulesListID.vendor_code_i,
                        popover: {
                            title: dataJson.encoding_rules.insert.vendor_code.title,
                            description: dataJson.encoding_rules.insert.vendor_code.value,
                            side: 'left'
                        }
                    },
                    {
                        element: '#' + encodingRulesListID.description_i,
                        popover: {
                            title: dataJson.encoding_rules.insert.des.title,
                            description: dataJson.encoding_rules.insert.des.value,
                            side: 'left'
                        }
                    },
                    {
                        element: '#' + encodingRulesListID.btn_cancel_insert,
                        popover: {
                            title: dataJson.encoding_rules.insert.cancel.title,
                            description: dataJson.encoding_rules.insert.cancel.value,
                            side: 'left'
                        }
                    },
                    {
                        element: '#' + encodingRulesListID.btn_save_insert,
                        popover: {
                            title: dataJson.encoding_rules.insert.save.title,
                            description: dataJson.encoding_rules.insert.save.value,
                            side: 'left'
                        }
                    },
                ]
            })
            driverObjInsert.drive();

            $('#' + encodingRulesListID.modal_insert).on('hide.bs.modal', function () {
                driverObjInsert.destroy();
            })
        }
        catch (error) {
            console.error(`Exception: ${error}`);
        }
    });
    //#endregion SOP feature
});

function validate_input() {
    const divMother = document.getElementById('encoding_rules_div_mother');
    let input = divMother.getElementsByTagName('input');
    const er = new encodingRulesFunc();
    for (let i = 0; i < input.length; i++) {
        if (/[\\'"\t]/gi.test(input[i].value)) {
            input[i].value = input[i].value.replace(/[\\'"\t]/gi, '');
            er.show_warning("Warning", "Don't input special character");
            break;
        }
    }
}