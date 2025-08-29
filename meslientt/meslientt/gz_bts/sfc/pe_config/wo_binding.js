wo_binding_in_db = sessionStorage.getItem("DB_NAME");
wo_binding_in_sp = 'AP.WO_BINDING';
$(function () {
    $('#wo-binding-function-name').html(function_name);
    wo_binding_search_all();

    $("#wo-binding-btn_search_binding").click(function () {
        wo_binding_search_one_binding($("#wo-binding-WORKORDERNO-s").val().trim(), $("#wo-binding-PARTNO-s").val().trim())();
    });
    $("#wo-binding-PARTNO-s").keypress(function (event) {
        var keycode = event.keycode ? event.keycode : event.which;
        if (keycode == "13") {
            wo_binding_search_one_binding($("#wo-binding-WORKORDERNO-s").val().trim(), $("#wo-binding-PARTNO-s").val().trim())();
        }
    });
    $("#wo-binding-WORKORDERNO-s").keypress(function (event) {
        var keycode = event.keycode ? event.keycode : event.which;
        if (keycode == "13") {
            if ($("#wo-binding-WORKORDERNO-s").val().trim() != '') {
                //alert($("#input_routeid").val());
                wo_binding_search_one_binding($("#wo-binding-WORKORDERNO-s").val().trim(), $("#wo-binding-PARTNO-s").val().trim())();
            } else {
                wo_binding_search_one_binding($("#wo-binding-WORKORDERNO-s").val().trim(), $("#wo-binding-PARTNO-s").val().trim())();
            }
        }
    });
    $("#wo-binding-btn_import_excel").click(function () {
        var inputFile = document.getElementById("wo-binding-input_excel");
        var file = inputFile.files[0];
        wo_binding_import_excel(file);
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
    $('#wo-binding-btnSaveInsert').click(function () {
        //alert($("#cbb-APPLYTOFUNCTION-i").find('option').filter(':selected').text().trim());
        if ($("#wo-binding-WORKORDERNO-i").val().trim() == '' ||
            $("#wo-binding-PARENTPARTNO-i").val().trim() == '' ||
            $("#wo-binding-PARTNO-i").val().trim() == '') {

            swal({
                title: "Message",
                text: "Please input WORKORDERNO,PARENTPARTNO,PARTNO!",
                confirmButtonColor: "#EF5350",
                type: "error"
            });
            $("#wo-binding-WORKORDERNO-i").focus();
            return false;
        }
        wo_binding_insert_new_model_parameter();
        $('#wo-binding-insert_modal').modal('toggle');
    });
    $('#wo-binding-insert_modal').on('show.bs.modal', function (event) {
        type = "insert";
        wo_binding_get_rowid();
        if (rowid != "") {
            wo_binding_search_rowid(rowid);
        }
    });
    $('#wo-binding-btnCancelInsert').click(function () {
        $('#wo-binding-insert_modal').modal('toggle');
    });

    $('#wo-binding-btnSaveUpdate').click(function () {
        if ($("#wo-binding-WORKORDERNO-u").val().trim() == '' ||
            $("#wo-binding-PARENTPARTNO-u").val().trim() == '' ||
            $("#wo-binding-PARTNO-u").val().trim() == '') {

            swal({
                title: "Message",
                text: "Please input WORKORDERNO,PARENTPARTNO,PARTNO!",
                confirmButtonColor: "#EF5350",
                type: "error"
            });
            $("#wo-binding-WORKORDERNO-i").focus();
            return false;
        }
        wo_binding_update_rowid(rowid);
        $('#wo-binding-update_modal').modal('toggle');
    });

    $('#wo-binding-btnCancelUpdate').click(function () {
        $('#wo-binding-update_modal').modal('toggle');
    });

    $('#wo-binding-btnConfirmDelete').click(function () {
        wo_binding_delete_rowid(rowid);
        $('#wo-binding-delete_modal').modal('toggle');
    });

    $('#wo-binding-btnCancelDelete').click(function () {
        $('#wo-binding-delete_modal').modal('toggle');
    });

    // /*--------------Load Modal-------------*/
    // $('#insert_modal').on('show.bs.modal', function (event) {
    // 	load_menu_group('#cbb-menu-group-i');
    // });
    $('#wo-binding-insert_modal').on('show.bs.modal', function (event) {
        type = "insert";
        wo_binding_get_rowid();
        console.log(rowid);
        if (rowid != "") {
            wo_binding_search_rowid(rowid);
        }
        else {
            $("#wo-binding-WORKORDERNO-i").val("");
            $("#wo-binding-PARENTPARTNO-i").val("");
            $("#wo-binding-PARTNO-i").val("");
            $("#wo-binding-SEQNO-i").val("");
            $("#wo-binding-CATEGORYNAME-i").val("");
            $("#wo-binding-PRODCATEGORYNAME-i").val("");
        }
    });

    $('#wo-binding-show-data-update-modal').on('show.bs.modal', function (event) {
        type = "update";
        rowid = $(event.relatedTarget).data('val');
        wo_binding_search_rowid(rowid);
        //alert(rowid);
    });

    $('#wo-binding-show-data-delete-modal').on('show.bs.modal', function (event) {
        rowid = $(event.relatedTarget).data('val');
        //alert(rowid);
    });
    // /*------------End Load Modal------------*/
});

async function wo_binding_import_excel(excelFile) {
    let check = false;//variable check status of file Excel
    const workbook = XLSX.read(await excelFile.arrayBuffer());
    const worksheet = workbook.Sheets["Sheet1"];
    const dt = XLSX.utils.sheet_to_json(worksheet);//get data from Excel into Json
    const col_names = Object.keys(dt[0]);//get column name from file Excel
    var count_fail = 0; var count_ok = 0;
    var dt_row_fail = "Rows fail: ";
    const request_Col = ['WORKORDERNO', 'PARENTPARTNO', 'PARTNO', 'SEQNO', 'CATEGORYNAME', 'PRODCATEGORYNAME', 'LASTEDITBY', 'LASTEDITDT', 'ACTION'];//array includes required column 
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
            if (dt[j].WORKORDERNO.length < 25 && dt[j].PARENTPARTNO.length < 30 && dt[j].PARTNO.length < 50 && dt[j].SEQNO.length <= 5 && dt[j].CATEGORYNAME.length < 30 && dt[j].PRODCATEGORYNAME.length <= 30) {
                const currentTime = new Date();
                data_input = {
                    'IN_DB': wo_binding_in_db,
                    'IN_SP': wo_binding_in_sp,
                    'IN_EVENT': 'ADD',
                    'IN_DATA': "{'WORKORDERNO':'" + dt[j].WORKORDERNO + "'  " +
                        ",'PARENTPARTNO':'" + dt[j].PARENTPARTNO + "'  " +
                        ",'PARTNO':'" + dt[j].PARTNO + "' " +
                        ",'SEQNO':'" + dt[j].SEQNO + "'   " +
                        ",'CATEGORYNAME':'" + dt[j].CATEGORYNAME + "' " +
                        ",'LASTEDITDT':'" + currentTime.toLocaleString() + "'   " +
                        ",'LASTEDITBY':'" + sessionStorage.getItem("EMP_NO") + "' " +
                        ",'IP_CLIENT':'" + sessionStorage.getItem("IP_CLIENT") + "' " +
                        ",'PRODCATEGORYNAME':'" + dt[j].PRODCATEGORYNAME + "' " +
                        ",'LANGUAGE':'" + sessionStorage.getItem("LANGUAGE") + "'}"
                }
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
                count_fail += 1;
                var row_fail = j + 1;
                dt_row_fail += row_fail + ";";
            }
        }

        if (count_ok == dt.length) {
            wo_binding_show_success("Import from Excel file Successful!", "Insert ok: " + count_ok + "/" + dt.length);
        }

        else {
            wo_binding_show_warning("Import from Excel file Finished!", "Insert ok: " + count_ok + "/" + dt.length + "\nInsert fail: " + count_fail + "/" + dt.length + "\n" + dt_row_fail);
            $('#wo-binding-form_load').wrap('<form>').closest('form').get(0).reset();
            $('#wo-binding-form_load').unwrap();
        }


    }
    else {
        wo_binding_show_error("Error", "Some values of file are incorrect or empty, please check excel file");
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
function wo_binding_search_one_binding(input_wo,input_skuno) {
    data_input = {
        'IN_DB': wo_binding_in_db,
        'IN_SP': wo_binding_in_sp,
        'IN_EVENT': 'SEARCH_BINDING',
        'IN_DATA': "{'WORKORDERNO':'" + input_wo + "'  " +
            ",'PARTNO':'" + input_skuno + "'}"
    }
    console.log(data_input);
    call_api(data_input)
        .then((response) => {
            if (response.Message.substring(0, 2).toUpperCase() == "OK" && response.Code == "1") {
                var dataBinding = RemoveNull(response.Data);
                if (dataBinding.length > 0) {
                    remove_old_add_new_table('wo-binding-div_table', 'wo-binding-show-data');
                    show_datagrid(dataBinding, "#wo-binding-show-data", script_input);


                } else {
                    wo_binding_show_error("Message", "No data");
                }
            } else {
                wo_binding_show_error("Call API Fail in SEARCH_BINDING", response.Message);
            }
        })
        .catch((error) => {
            wo_binding_show_error("Call API Fail", error);
            console.error("Error during POST request:", error);
        });
}

function wo_binding_search_all() {
    data_input = {
        'IN_DB': wo_binding_in_db,
        'IN_SP': wo_binding_in_sp,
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
                    show_datagrid(dt, '#wo-binding-show-data', script_input);//	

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
function wo_binding_show_error(titile, text) {
    swal({
        title: titile,
        text: text,
        confirmButtonColor: "#EF5350",
        type: "error",
    });
}


function wo_binding_search_rowid(rowid_input) {
    data_input = {
        'IN_DB': wo_binding_in_db,
        'IN_SP': wo_binding_in_sp,
        'IN_EVENT': 'ROWID',
        'IN_DATA': "{'ROWID':'" + rowid_input + "'}"
    }
    console.log(data_input);
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    if (type == "insert") {
                        $("#wo-binding-WORKORDERNO-i").val(dt[0].WORKORDERNO);
                        $("#wo-binding-PARENTPARTNO-i").val(dt[0].PARENTPARTNO);
                        $("#wo-binding-PARTNO-i").val(dt[0].PARTNO);
                        $("#wo-binding-SEQNO-i").val(dt[0].SEQNO);
                        $("#wo-binding-CATEGORYNAME-i").val(dt[0].CATEGORYNAME);
                        $("#wo-binding-PRODCATEGORYNAME-i").val(dt[0].PRODCATEGORYNAME);
                    }
                    else {
                        $("#wo-binding-WORKORDERNO-u").val(dt[0].WORKORDERNO);
                        $("#wo-binding-PARENTPARTNO-u").val(dt[0].PARENTPARTNO);
                        $("#wo-binding-PARTNO-u").val(dt[0].PARTNO);
                        $("#wo-binding-SEQNO-u").val(dt[0].SEQNO);
                        $("#wo-binding-CATEGORYNAME-u").val(dt[0].CATEGORYNAME);
                        $("#wo-binding-PRODCATEGORYNAME-u").val(dt[0].PRODCATEGORYNAME);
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
                console.log("loi truy van api");
                swal({
                    title: "ERROR",
                    text: response.Message,
                    confirmButtonColor: "#EF5350",
                    type: "error"
                });
            }
        })
        .catch(error => {
            console.log("loi goi api");
            swal({
                title: "Call API Fail",
                text: error,
                confirmButtonColor: "#EF5350",
                type: "error"
            });
            console.error('Error during POST request:', error);
        });
}

function wo_binding_insert_new_model_parameter() {
    const currentTime = new Date();
    data_input = {
        'IN_DB': wo_binding_in_db,
        'IN_SP': wo_binding_in_sp,
        'IN_EVENT': 'ADD',
        'IN_DATA': "{'WORKORDERNO':'" + $("#wo-binding-WORKORDERNO-i").val().trim() + "'  " +
            ",'PARENTPARTNO':'" + $("#wo-binding-PARENTPARTNO-i").val().trim() + "'  " +
            ",'PARTNO':'" + $("#wo-binding-PARTNO-i").val().trim() + "' " +
            ",'SEQNO':'" + $("#wo-binding-SEQNO-i").val().trim() + "'   " +
            ",'CATEGORYNAME':'" + $("#wo-binding-CATEGORYNAME-i").val().trim() + "' " +
            ",'LASTEDITDT':'" + currentTime.toLocaleString() + "'   " +
            ",'LASTEDITBY':'" + sessionStorage.getItem("EMP_NO") + "' " +
            ",'IP_CLIENT':'" + sessionStorage.getItem("IP_CLIENT") + "' " +
            ",'PRODCATEGORYNAME':'" + $("#wo-binding-PRODCATEGORYNAME-i").val().trim() + "'" +
            ",'LANGUAGE':'" + sessionStorage.getItem("LANGUAGE") + "'}"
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
                        remove_old_add_new_table('wo-binding-div_table', 'wo-binding-show-data');
                        wo_binding_search_all();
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

function wo_binding_update_rowid(rowid) {
    const currentTime = new Date();
    data_input = {
        'IN_DB': wo_binding_in_db,
        'IN_SP': wo_binding_in_sp,
        'IN_EVENT': 'MODIFY',
        'IN_DATA': "{'ROWID':'" + rowid + "'" +
            ",'WORKORDERNO':'" + $("#wo-binding-WORKORDERNO-u").val().trim() + "' " +
            ",'PARENTPARTNO':'" + $("#wo-binding-PARENTPARTNO-u").val().trim() + "'  " +
            ",'PARTNO':'" + $("#wo-binding-PARTNO-u").val().trim() + "' " +
            ",'SEQNO':'" + $("#wo-binding-SEQNO-u").val().trim() + "'   " +
            ",'CATEGORYNAME':'" + $("#wo-binding-CATEGORYNAME-u").val().trim() + "' " +
            ",'LASTEDIT':'" + currentTime.toLocaleString() + "'   " +
            ",'LASTEDITBY':'" + sessionStorage.getItem("EMP_NO") + "' " +
            ",'IP_CLIENT':'" + sessionStorage.getItem("IP_CLIENT") + "' " +
            ",'PRODCATEGORYNAME':'" + $("#wo-binding-PRODCATEGORYNAME-u").val().trim() + "'" +
            ",'LANGUAGE':'" + sessionStorage.getItem("LANGUAGE") + "'}"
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
                        remove_old_add_new_table('wo-binding-div_table', 'wo-binding-show-data');
                        wo_binding_search_one_binding($("#wo-binding-WORKORDERNO-u").val().trim(),'');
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

function wo_binding_delete_rowid(rowid) {
    data_input = {
        'IN_DB': wo_binding_in_db,
        'IN_SP': wo_binding_in_sp,
        'IN_EVENT': 'DELETE',
        'IN_DATA': "{'ROWID':'" + rowid + "'   " +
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
                        remove_old_add_new_table('wo-binding-div_table', 'wo-binding-show-data');
                        wo_binding_search_all();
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
function wo_binding_show_error(titile, text) {
    swal({
        title: titile,
        text: text,
        confirmButtonColor: "#EF5350",
        type: "error",
    });
}

function wo_binding_show_success(titile, text) {
    swal(
        {
            title: titile,
            text: text,
            confirmButtonColor: "#66BB6A",
            type: "success",
        },
        function (willProceed) {
            if (willProceed) {
                remove_old_add_new_table('wo-binding-div_table', 'wo-binding-show-data');
                wo_binding_search_all();
            } else {
            }
        }
    );
}

function wo_binding_show_warning(titile, text) {
    swal({
        title: titile,
        text: text,
        type: "warning",
        confirmButtonColor: "#2196F3",
    })
}



function wo_binding_get_rowid() {
    var radioInputs = document.querySelectorAll('#wo-binding-show-data input[type="radio"]');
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
