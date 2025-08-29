barcode_control_in_db = sessionStorage.getItem("DB_NAME");
barcode_control_in_sp = 'AP.BARCODE_CONTROL';
$(function () {
    $('#barcode-control-function-name').html(function_name);
    barcode_control_search_all();
    $("#barcode-control-btn_search_binding").click(function () {
        // Let's search
        barcode_control_search_one_binding($("#barcode-control-SKUNO-s").val().trim());
    });
    $("#barcode-control-SKUNO-s").keypress(function (event) {
        var keycode = event.keycode ? event.keycode : event.which;
        if (keycode == "13") {
            barcode_control_search_one_binding($("#barcode-control-SKUNO-s").val().trim());
        }
    });
    $("#barcode-control-btn_import_excel").click(function () {
        var inputFile = document.getElementById("barcode-control-input_excel");
        var file = inputFile.files[0];
        barcode_control_import_excel(file);
    });
    $('.file-input').fileinput({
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
    $('#barcode-control-btnSaveInsert').click(function (event) {
        //alert($("#cbb-APPLYTOFUNCTION-i").find('option').filter(':selected').text().trim());

        if ($("#barcode-control-SKUNO-i").val().trim() == '' ||
            $("#barcode-control-CATEGORY-i").val().trim() == '' ||
            $("#barcode-control-KPS_SKUNO-i").val().trim() == '') {
            swal({
                title: "Message",
                text: "Please input SKUNO,CATEGORY,KPS_SKUNO!",
                confirmButtonColor: "#EF5350",
                type: "error"
            });
            $("#barcode-control-SKUNO-i").focus();
            return false;
        }
        barcode_control_insert_new_model_parameter();
        $('#barcode-control-insert_modal').modal('toggle');

    });

    $('#barcode-control-btnCancelInsert').click(function () {
        $('#barcode-control-insert_modal').modal('toggle');
    });

    $('#barcode-control-btnSaveUpdate').click(function () {
        if ($("#barcode-control-SKUNO-u").val().trim() == '' ||
        $("#barcode-control-CATEGORY-u").val().trim() == '' ||
        $("#barcode-control-KPS_SKUNO-u").val().trim() == '') {
        swal({
            title: "Message",
            text: "Please input SKUNO,CATEGORY,KPS_SKUNO!",
            confirmButtonColor: "#EF5350",
            type: "error"
        });
        $("#barcode-control-SKUNO-i").focus();
        return false;
    }
        barcode_control_update_rowid(rowid);
        $('#barcode-control-update_modal').modal('toggle');
    });

    $('#barcode-control-btnCancelUpdate').click(function () {
        $('#barcode-control-update_modal').modal('toggle');
    });

    $('#barcode-control-btnConfirmDelete').click(function () {
        barcode_control_delete_rowid(rowid);
        $('#barcode-control-delete_modal').modal('toggle');
    });

    $('#barcode-control-btnCancelDelete').click(function () {
        $('#barcode-control-delete_modal').modal('toggle');
    });

    // /*--------------Load Modal-------------*/
    // $('#insert_modal').on('show.bs.modal', function (event) {
    // 	load_menu_group('#cbb-menu-group-i');
    // });
    $('#barcode-control-insert_modal').on('show.bs.modal', function (event) {
        type = "insert";
        barcode_control_get_rowid();
        if (rowid != "") {
            barcode_control_search_rowid(rowid);
        }
        else {
            $("#barcode-control-SKUNO-i").val("");
            $("#barcode-control-CATEGORY-i").val("");
            $("#barcode-control-KPS_SKUNO-i").val("");
            $("#barcode-control-ISCHECK-i").val("");
            $("#barcode-control-SNRULE-i").val("");
            $("#barcode-control-SKUVERSION-i").val("");
        }
    });
    $('#barcode-control-show-data-update-modal').on('show.bs.modal', function (event) {
        type = "update";
        rowid = $(event.relatedTarget).data('val');
        barcode_control_search_rowid(rowid);
        //alert(rowid);
    });

    $('#barcode-control-show-data-delete-modal').on('show.bs.modal', function (event) {
        rowid = $(event.relatedTarget).data('val');
        //alert(rowid);
    });
    // /*------------End Load Modal------------*/
});
async function barcode_control_import_excel(excelFile) {
    let check = false;//variable check status of file Excel
    const workbook = XLSX.read(await excelFile.arrayBuffer());
    const worksheet = workbook.Sheets["Sheet1"];
    const dt = XLSX.utils.sheet_to_json(worksheet);//get data from Excel into Json
    const col_names = Object.keys(dt[0]);//get column name from file Excel
    var count_fail = 0; var count_ok = 0;
    var dt_row_fail = "Rows fail: ";

    const request_Col = ['SKUNO', 'CATEGORY', 'KPS_SKUNO', 'LASTEDITBY', 'LASTEDITDT', 'ISCHECK', 'SNRULE', 'SKUVERSION', 'ACTION'];//array includes required column 
    if (request_Col.length > col_names.length) {//check quantity between quantity col in Excel and quantity col in array col required
        check = false;
    } else {
        for (const col of request_Col) {//compare between cols in Excel and cols in array col required
            if (col_names.includes(col)) {
                check = true;
            } else {
                check = false;
                break;
            }
        }
    }
    // If value is correct, insert each row into the database
    if (check == true) {

        for (var j = 0; j < dt.length; j++) {
            //copy function add  
            console.log(dt);
            if (dt[j].SKUNO.length <= 20 && dt[j].CATEGORY.length <= 30 && dt[j].KPS_SKUNO.length <= 20 && dt[j].ISCHECK <= 9 && dt[j].SNRULE.length <= 20 && dt[j].SKUVERSION <= 9999) {
                console.log("vao if");
                const currentTime = new Date();
                data_input = {
                    'IN_DB': barcode_control_in_db,
                    'IN_SP': barcode_control_in_sp,
                    'IN_EVENT': 'ADD',
                    'IN_DATA': "{'SKUNO':'" + dt[j].SKUNO + "'  " +
                        ",'CATEGORY':'" + dt[j].CATEGORY + "'  " +
                        ",'KPS_SKUNO':'" + dt[j].KPS_SKUNO + "' " +
                        ",'ISCHECK':'" + dt[j].ISCHECK + "'   " +
                        ",'SNRULE':'" + dt[j].SNRULE + "' " +
                        ",'LASTEDITDT':'" + currentTime.toLocaleString() + "'   " +
                        ",'LASTEDITBY':'" + sessionStorage.getItem("EMP_NO") + "' " +
                        ",'IP_CLIENT':'" + sessionStorage.getItem("IP_CLIENT") + "' " +
                        ",'SKUVERSION':'" + dt[j].SKUVERSION + "','LANGUAGE':'" + sessionStorage.getItem("LANGUAGE") + "'}"
                }
                console.log(data_input);
                await call_api(data_input)
                    .then(response => {
                        if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                            count_ok += 1;
                        } else {
                            count_fail += 1;
                            var row_fail = j + 1;
                            dt_row_fail += row_fail + ";";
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
                        i = 99999;
                        check = false;
                    });
            } else {
                console.log("k du dieu kien" + dt[j].SKUNO.length + " " + dt[j].CATEGORY.length + " " + dt[j].KPS_SKUNO.length + " " + dt[j].ISCHECK + " " + dt[j].SNRULE.length + " " + dt[j].SKUVERSION);
                count_fail += 1;
                var row_fail = j + 1;
                dt_row_fail += row_fail + ";";
            }

        }
        if (count_ok == dt.length) {
            barcode_control_show_success("Import from Excel file Successful!", "Insert ok: " + count_ok + "/" + dt.length);
            remove_old_add_new_table('barcode-control-div_table', 'barcode-control-show-data');
            barcode_control_search_all();
        } else {
            barcode_control_show_warning("Import from Excel file Finished!", "Insert ok: " + count_ok + "/" + dt.length + "\nInsert fail: " + count_fail + "/" + dt.length + "\n" + dt_row_fail);
            $('#barcode-control-form_load').wrap('<form>').closest('form').get(0).reset();
            $('#barcode-control-form_load').unwrap();
            remove_old_add_new_table('barcode-control-div_table', 'barcode-control-show-data');
            barcode_control_search_all();
        }



    }
    else {
        barcode_control_show_error("Error", "Some values of file are incorrect or empty, please check excel file");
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

function barcode_control_search_all() {
    data_input = {
        'IN_DB': barcode_control_in_db,
        'IN_SP': barcode_control_in_sp,
        'IN_EVENT': 'FIND_ALL',
        'IN_DATA': "{'ACTION':'FIND_ALL'}"
    }
    console.log(data_input);
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    console.log(dt);
                    script_input = '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
                        '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
                        '<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
                        '<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
                        '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
                        '<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';
                    show_datagrid(dt, '#barcode-control-show-data', script_input);//

                }
                else {
                    swal({
                        title: "Message",
                        text: "No data.",
                        confirmButtonColor: "#EF5350",
                        type: "error"
                    });
                }
            } else {
                swal({
                    title: "Call API Fail",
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


function barcode_control_search_rowid(rowid_input) {
    data_input = {
        'IN_DB': barcode_control_in_db,
        'IN_SP': barcode_control_in_sp,
        'IN_EVENT': 'ROWID',
        'IN_DATA': "{'ROWID':'" + rowid_input + "'}"
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {

                    if (type == "insert") {
                        $("#barcode-control-SKUNO-i").val(dt[0].SKUNO);
                        $("#barcode-control-CATEGORY-i").val(dt[0].CATEGORY);
                        $("#barcode-control-KPS_SKUNO-i").val(dt[0].KPS_SKUNO);
                        $("#barcode-control-ISCHECK-i").val(dt[0].ISCHECK);
                        $("#barcode-control-SNRULE-i").val(dt[0].SNRULE);
                        $("#barcode-control-SKUVERSION-i").val(dt[0].SKUVERSION);
                    }
                    else {
                        $("#barcode-control-SKUNO-u").val(dt[0].SKUNO);
                        $("#barcode-control-CATEGORY-u").val(dt[0].CATEGORY);
                        $("#barcode-control-KPS_SKUNO-u").val(dt[0].KPS_SKUNO);
                        $("#barcode-control-ISCHECK-u").val(dt[0].ISCHECK);
                        $("#barcode-control-SNRULE-u").val(dt[0].SNRULE);
                        $("#barcode-control-SKUVERSION-u").val(dt[0].SKUVERSION);
                    }


                }
                else {
                    swal({
                        title: "Message",
                        text: "RES_TABLE no data return.",
                        confirmButtonColor: "#EF5350",
                        type: "error"
                    });
                }
            } else {
                swal({
                    title: "ERROR",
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
function barcode_control_search_one_binding(input_skuno) {
    data_input = {
        'IN_DB': barcode_control_in_db,
        'IN_SP': barcode_control_in_sp,
        'IN_EVENT': 'SEARCH_BINDING',
        'IN_DATA': "{'SKUNO':'" + input_skuno + "'}"
    }
    console.log(data_input);
    call_api(data_input)
        .then((response) => {
            if (response.Message.substring(0, 2).toUpperCase() == "OK" && response.Code == "1") {
                var dataBinding = RemoveNull(response.Data);
                if (dataBinding.length > 0) {
                    remove_old_add_new_table('barcode-control-div_table', 'barcode-control-show-data');
                    show_datagrid(dataBinding, "#barcode-control-show-data", script_input);

                } else {
                    barcode_control_show_error("Message", "No data");
                }
            } else {
                barcode_control_show_error("Call API Fail in SEARCH_BINDING", response.Message);
            }
        })
        .catch((error) => {
            barcode_control_show_error("Call API Fail", error);
            console.error("Error during POST request:", error);
        });
}

function barcode_control_insert_new_model_parameter() {
    if ($("#barcode-control-SKUNO-i").val().trim().length <= 20 && $("#barcode-control-CATEGORY-i").val().trim().length <= 30
        && $("#barcode-control-KPS_SKUNO-i").val().trim().length <= 20 && $("#barcode-control-ISCHECK-i").val().trim().length <= 1
        && $("#barcode-control-SNRULE-i").val().trim().length <= 20 && $("#barcode-control-SKUVERSION-i").val().trim().length <= 4) {
        const currentTime = new Date();
        data_input = {
            'IN_DB': barcode_control_in_db,
            'IN_SP': barcode_control_in_sp,
            'IN_EVENT': 'ADD',
            'IN_DATA': "{'SKUNO':'" + $("#barcode-control-SKUNO-i").val().trim() + "'  " +
                ",'CATEGORY':'" + $("#barcode-control-CATEGORY-i").val().trim() + "'  " +
                ",'KPS_SKUNO':'" + $("#barcode-control-KPS_SKUNO-i").val().trim() + "' " +
                ",'ISCHECK':'" + $("#barcode-control-ISCHECK-i").val().trim() + "'   " +
                ",'SNRULE':'" + $("#barcode-control-SNRULE-i").val().trim() + "' " +
                ",'LASTEDITDT':'" + currentTime.toLocaleString() + "'   " +
                ",'LASTEDITBY':'" + sessionStorage.getItem("EMP_NO") + "' " +
                ",'IP_CLIENT':'" + sessionStorage.getItem("IP_CLIENT") + "' " +
                ",'SKUVERSION':'" + $("#barcode-control-SKUVERSION-i").val().trim() + "','LANGUAGE':'" + sessionStorage.getItem("LANGUAGE") + "'}"
        }
        console.log(data_input);
        call_api(data_input)
            .then(response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                    swal({
                        title: "Message",
                        text: "Add successful!",
                        confirmButtonColor: "#EF5350",
                        type: "success"
                    }, function (willProceed) {
                        if (willProceed) {
                            remove_old_add_new_table('barcode-control-div_table', 'barcode-control-show-data');
                            barcode_control_search_one_binding($("#barcode-control-SKUNO-i").val().trim());
                        } else {

                        }
                    });
                } else {
                    swal({
                        title: "Call API Fail",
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
    else {
        swal({
            title: "Message",
            text: "DATA ERROR FORMAT!",
            confirmButtonColor: "#EF5350",
            type: "error"
        });
    }
}

function barcode_control_update_rowid(rowid) {
    if ($("#barcode-control-SKUNO-u").val().trim().length <= 20 && $("#barcode-control-CATEGORY-u").val().trim().length <= 30
        && $("#barcode-control-KPS_SKUNO-u").val().trim().length <= 20 && $("#barcode-control-ISCHECK-u").val().trim().length <= 1
        && $("#barcode-control-SNRULE-u").val().trim().length <= 20 && $("#barcode-control-SKUVERSION-u").val().trim().length <= 4) {
        const currentTime = new Date();
        data_input = {
            'IN_DB': barcode_control_in_db,
            'IN_SP': barcode_control_in_sp,
            'IN_EVENT': 'MODIFY',
            'IN_DATA': "{'ROWID':'" + rowid + "'" +
                ",'SKUNO':'" + $("#barcode-control-SKUNO-u").val().trim() + "' " +
                ",'CATEGORY':'" + $("#barcode-control-CATEGORY-u").val().trim() + "'  " +
                ",'KPS_SKUNO':'" + $("#barcode-control-KPS_SKUNO-u").val().trim() + "' " +
                ",'ISCHECK':'" + $("#barcode-control-ISCHECK-u").val().trim() + "'   " +
                ",'SNRULE':'" + $("#barcode-control-SNRULE-u").val().trim() + "' " +
                ",'LASTEDIT':'" + currentTime.toLocaleString() + "'   " +
                ",'LASTEDITBY':'" + sessionStorage.getItem("EMP_NO") + "' " +
                ",'IP_CLIENT':'" + sessionStorage.getItem("IP_CLIENT") + "' " +
                ",'SKUVERSION':'" + $("#barcode-control-SKUVERSION-u").val().trim() + "','LANGUAGE':'" + sessionStorage.getItem("LANGUAGE") + "'}"
        }
        console.log(data_input);
        call_api(data_input)
            .then(response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                    swal({
                        title: "Message",
                        text: "Update successful!",
                        confirmButtonColor: "#EF5350",
                        type: "success"
                    }, function (willProceed) {
                        if (willProceed) {
                            remove_old_add_new_table('barcode-control-div_table', 'barcode-control-show-data');
                            barcode_control_search_one_binding($("#barcode-control-SKUNO-u").val().trim());
                        } else {

                        }
                    });
                } else {
                    swal({
                        title: "Call API Fail",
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
    else {
        swal({
            title: "Message",
            text: "DATA ERROR FORMAT!",
            confirmButtonColor: "#EF5350",
            type: "error"
        });
    }
}

function barcode_control_delete_rowid(rowid) {
    data_input = {
        'IN_DB': barcode_control_in_db,
        'IN_SP': barcode_control_in_sp,
        'IN_EVENT': 'DELETE',
        'IN_DATA': "{'ROWID':'" + rowid + "'" +
            ",'LASTEDITBY':'" + sessionStorage.getItem("EMP_NO") + "' " +
            ",'IP_CLIENT':'" + sessionStorage.getItem("IP_CLIENT") + "'}"
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                swal({
                    title: "Message",
                    text: "Delete successful!",
                    confirmButtonColor: "#EF5350",
                    type: "success"
                }, function (willProceed) {
                    if (willProceed) {
                        remove_old_add_new_table('barcode-control-div_table', 'barcode-control-show-data');
                        barcode_control_search_all();
                    } else {

                    }
                });

            } else {
                swal({
                    title: "Call API Fail",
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
function barcode_control_show_error(titile, text) {
    swal({
        title: titile,
        text: text,
        confirmButtonColor: "#EF5350",
        type: "error",
    });
}

function barcode_control_show_success(titile, text) {
    swal(
        {
            title: titile,
            text: text,
            confirmButtonColor: "#66BB6A",
            type: "success",
        },
        function (willProceed) {
            if (willProceed) {
                remove_old_add_new_table('barcode-control-div_table', 'barcode-control-show-data');
                barcode_control_search_all();
            } else {
            }
        }
    );
}

function barcode_control_show_warning(titile, text) {
    swal({
        title: titile,
        text: text,
        type: "warning",
        confirmButtonColor: "#2196F3",
    });
}

function barcode_control_get_rowid() {
    var radioInputs = document.querySelectorAll('#barcode-control-show-data input[type="radio"]');
    let dem = 0;
    radioInputs.forEach(function (input) {
        if (input.checked) {
            rowid = input.getAttribute('data-val');
            console.log(rowid);
            dem += 1;
        }
    })
    if (dem == 0) {
        rowid = "";
    }
}