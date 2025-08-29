kit_stock_config_in_db = sessionStorage.getItem("DB_NAME");
kit_stock_config_in_sp = 'MES1.KIT_STOCK_CONFIG';
$(function () {
    $('#kit-stock-config-function-name').html(function_name);
    kit_stock_config_search_all();

    $("#kit-stock-config-btn_import_excel").click(function () {
        var inputFile = document.getElementById("kit-stock-config-input_excel");
        var file = inputFile.files[0];
        kit_stock_config_import_excel(file);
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
    $('#kit-stock-config-btnSaveInsert').click(function (event) {
        if ($("#kit-stock-config-CUST_KP_NO-i").val().trim() == '' || $("#kit-stock-config-PART_USE-i").val().trim() == '' ||
            $("#kit-stock-config-UNIT_PRICE-i").val().trim() == '' || $("#kit-stock-config-LOCATION-i").val().trim() == '' ||
            $("#kit-stock-config-CONTROL_TYPE-i").val().trim() == '' || $("#kit-stock-config-USER_ADMIN-i").val().trim() == '' ||
            $("#kit-stock-config-PART_TYPE-i").val().trim() == '' || $("#kit-stock-config-KEEPER_EMP-i").val().trim() == '' ||
            $("#kit-stock-config-SECOND_EMP-i").val().trim() == '') {
            swal({
                title: "Message",
                text: "Please input DATA!",
                confirmButtonColor: "#EF5350",
                type: "error"
            });
            return false;
        }
        kit_stock_config_insert_new_model_parameter();
        $('#kit-stock-config-insert_modal').modal('toggle');

    });

    $('#kit-stock-config-btnCancelInsert').click(function () {
        $('#kit-stock-config-insert_modal').modal('toggle');
    });


    $('#kit-stock-config-btnConfirmDelete').click(function () {
        kit_stock_config_delete_rowid(rowid);
        $('#kit-stock-config-delete_modal').modal('toggle');
    });

    $('#kit-stock-config-btnCancelDelete').click(function () {
        $('#kit-stock-config-delete_modal').modal('toggle');
    });

    $('#kit-stock-config-insert_modal').on('show.bs.modal', function (event) {
        type = "insert";
        kit_stock_config_get_rowid();
        if (rowid != "") {
            kit_stock_config_search_rowid(rowid);
        }
        else {
            $("#kit-stock-config-CUST_KP_NO-i").val("");
            $("#kit-stock-config-UNIT_PRICE-i").val("");
            $("#kit-stock-config-CONTROL_TYPE-i").val("");
            $("#kit-stock-config-PART_TYPE-i").val("");
            $("#kit-stock-config-SECOND_EMP-i").val("");
            $("#kit-stock-config-PART_USE-i").val("");
            $("#kit-stock-config-LOCATION-i").val("");
            $("#kit-stock-config-USER_ADMIN-i").val("");
            $("#kit-stock-config-KEEPER_EMP-i").val("");
        }
    });

    $('#kit-stock-config-show-data-delete-modal').on('show.bs.modal', function (event) {
        rowid = $(event.relatedTarget).data('val');
        //alert(rowid);
    });
    // /*------------End Load Modal------------*/
});
async function kit_stock_config_import_excel(excelFile) {
    let check = false;//variable check status of file Excel
    const workbook = XLSX.read(await excelFile.arrayBuffer());
    const worksheet = workbook.Sheets["Sheet1"];
    const dt = XLSX.utils.sheet_to_json(worksheet);//get data from Excel into Json
    const col_names = Object.keys(dt[0]);//get column name from file Excel
    var count_fail = 0; var count_ok = 0;
    var dt_row_fail = "Rows fail: ";

    const request_Col = ['NO',
        'CUST_KP_NO',
        'CONTROL_TYPE',
        'AREA',
        'LOCATION',
        'KEEPER_EMP',
        'SECOND_EMP',
        'UNIT_PRICE',
        'PART_TYPE',
        'PART_USE',
        'USER_ADMIN',
        'ACTION'];//array includes required column 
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
            const controlTypeMap = {
                'NOT CONTROLLED': 0,
                'SCAN': 1,
                'KEY-IN': 2
            };

            const partTypeMap = {
                'PRECIOUS': 0,
                'CLASS A MATERIALS': 1,
                'CLASS BC MATERIALS>20NTD': 2,
                'CLASS BC MATERIALS<20NTD': 3,
                'CLASS BC MATERIALS>100NTD': 4,
                'COPY-IC': 5,
                'PROCESSING MATERIALS': 6,
                'OTHERS': 7
            };

            var controlType = controlTypeMap[dt[j].CONTROL_TYPE.toUpperCase()] ?? 'ERROR';
            var partType = partTypeMap[dt[j].PART_TYPE.toUpperCase()] ?? 'ERROR';


            if (dt[j].CUST_KP_NO.toString().length <= 20 && dt[j].SECOND_EMP.toString().length <= 10
                && dt[j].UNIT_PRICE.toString().length <= 10 && dt[j].PART_USE.toString().length <= 10
                && controlType.toString().length <= 1 && dt[j].LOCATION.toString().length <= 20
                && partType.toString().length <= 1 && dt[j].USER_ADMIN.toString().length <= 20
                && dt[j].KEEPER_EMP.toString().length <= 10) {
                console.log("vao if");
                data_input = {
                    'IN_DB': kit_stock_config_in_db,
                    'IN_SP': kit_stock_config_in_sp,
                    'IN_EVENT': 'ADD',
                    'IN_DATA': "{'CUST_KP_NO':'" + dt[j].CUST_KP_NO + "'  " +
                        ",'UNIT_PRICE':'" + dt[j].UNIT_PRICE + "'  " +
                        ",'CONTROL_TYPE':'" + controlType.toString() + "' " +
                        ",'PART_TYPE':'" + partType.toString() + "'   " +
                        ",'KEEPER_EMP':'" + dt[j].KEEPER_EMP + "' " +
                        ",'SECOND_EMP':'" + dt[j].SECOND_EMP + "'  " +
                        ",'PART_USE':'" + dt[j].PART_USE + "' " +
                        ",'LOCATION':'" + dt[j].LOCATION + "'   " +
                        ",'USER_ADMIN':'" + dt[j].USER_ADMIN + "' " +
                        ",'LASTEDITBY':'" + sessionStorage.getItem("EMP_NO") + "' " +
                        ",'IP_CLIENT':'" + sessionStorage.getItem("IP_CLIENT") + "'}"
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
                            console.log(response.Message);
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
                console.log("k du dieu kien" + dt[j].CUST_KP_NO.toString().length + dt[j].SECOND_EMP.toString().length + dt[j].UNIT_PRICE.toString().length + dt[j].PART_USE.toString().length + dt[j].CONTROL_TYPE.toString().length + dt[j].LOCATION.toString().length + dt[j].PART_TYPE.toString().length + dt[j].USER_ADMIN.toString().length + dt[j].KEEPER_EMP.toString().length);
                count_fail += 1;
                var row_fail = j + 1;
                dt_row_fail += row_fail + ";";
            }

        }
        if (count_ok == dt.length) {
            kit_stock_config_show_success("Import from Excel file Successful!", "Insert ok: " + count_ok + "/" + dt.length);
            remove_old_add_new_table('kit-stock-config-div_table', 'kit-stock-config-show-data');
            kit_stock_config_search_all();
        } else {
            kit_stock_config_show_warning("Import from Excel file Finished!", "Insert ok: " + count_ok + "/" + dt.length + "\nInsert fail: " + count_fail + "/" + dt.length + "\n" + dt_row_fail);
            $('#kit-stock-config-form_load').wrap('<form>').closest('form').get(0).reset();
            $('#kit-stock-config-form_load').unwrap();
            remove_old_add_new_table('kit-stock-config-div_table', 'kit-stock-config-show-data');
            kit_stock_config_search_all();
        }



    }
    else {
        kit_stock_config_show_error("Error", "Some values of file are incorrect or empty, please check excel file");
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

function kit_stock_config_search_all() {
    data_input = {
        'IN_DB': kit_stock_config_in_db,
        'IN_SP': kit_stock_config_in_sp,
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
                    kit_stock_config_show_datagrid(dt, '#kit-stock-config-show-data', script_input);//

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


function kit_stock_config_search_rowid(rowid_input) {
    data_input = {
        'IN_DB': kit_stock_config_in_db,
        'IN_SP': kit_stock_config_in_sp,
        'IN_EVENT': 'ROWID',
        'IN_DATA': "{'ROWID':'" + rowid_input + "'}"
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    console.log(dt);
                    $("#kit-stock-config-CUST_KP_NO-i").val(dt[0].CUST_KP_NO);
                    $("#kit-stock-config-UNIT_PRICE-i").val(dt[0].UNIT_PRICE);
                    $("#kit-stock-config-CONTROL_TYPE-i").val(dt[0].CONTROL_TYPE);
                    $("#kit-stock-config-PART_TYPE-i").val(dt[0].PART_TYPE);
                    $("#kit-stock-config-SECOND_EMP-i").val(dt[0].SECOND_EMP);
                    $("#kit-stock-config-PART_USE-i").val(dt[0].PART_USE);
                    $("#kit-stock-config-LOCATION-i").val(dt[0].LOCATION);
                    $("#kit-stock-config-USER_ADMIN-i").val(dt[0].USER_ADMIN);
                    $("#kit-stock-config-KEEPER_EMP-i").val(dt[0].KEEPER_EMP);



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
function kit_stock_config_search_one_binding(input_skuno) {
    data_input = {
        'IN_DB': kit_stock_config_in_db,
        'IN_SP': kit_stock_config_in_sp,
        'IN_EVENT': 'SEARCH_BINDING',
        'IN_DATA': "{'SKUNO':'" + input_skuno + "'}"
    }
    console.log(data_input);
    call_api(data_input)
        .then((response) => {
            if (response.Message.substring(0, 2).toUpperCase() == "OK" && response.Code == "1") {
                var dataBinding = RemoveNull(response.Data);
                if (dataBinding.length > 0) {
                    remove_old_add_new_table('kit-stock-config-div_table', 'kit-stock-config-show-data');
                    kit_stock_config_show_datagrid(dataBinding, "#kit-stock-config-show-data", script_input);

                } else {
                    kit_stock_config_show_error("Message", "No data");
                }
            } else {
                kit_stock_config_show_error("Call API Fail in SEARCH_BINDING", response.Message);
            }
        })
        .catch((error) => {
            kit_stock_config_show_error("Call API Fail", error);
            console.error("Error during POST request:", error);
        });
}

function kit_stock_config_insert_new_model_parameter() {
    if ($("#kit-stock-config-CUST_KP_NO-i").val().trim().length <= 20 && $("#kit-stock-config-SECOND_EMP-i").val().trim().length <= 10
        && $("#kit-stock-config-UNIT_PRICE-i").val().trim().length <= 10 && $("#kit-stock-config-PART_USE-i").val().trim().length <= 10
        && $("#kit-stock-config-CONTROL_TYPE-i").val().trim().length <= 1 && $("#kit-stock-config-LOCATION-i").val().trim().length <= 20
        && $("#kit-stock-config-PART_TYPE-i").val().trim().length <= 1 && $("#kit-stock-config-USER_ADMIN-i").val().trim().length <= 20
        && $("#kit-stock-config-KEEPER_EMP-i").val().trim().length <= 10) {

        data_input = {
            'IN_DB': kit_stock_config_in_db,
            'IN_SP': kit_stock_config_in_sp,
            'IN_EVENT': 'ADD',
            'IN_DATA': "{'CUST_KP_NO':'" + $("#kit-stock-config-CUST_KP_NO-i").val().trim() + "'  " +
                ",'UNIT_PRICE':'" + $("#kit-stock-config-UNIT_PRICE-i").val().trim() + "'  " +
                ",'CONTROL_TYPE':'" + $("#kit-stock-config-CONTROL_TYPE-i").val().trim() + "' " +
                ",'PART_TYPE':'" + $("#kit-stock-config-PART_TYPE-i").val().trim() + "'   " +
                ",'KEEPER_EMP':'" + $("#kit-stock-config-KEEPER_EMP-i").val().trim() + "' " +
                ",'SECOND_EMP':'" + $("#kit-stock-config-SECOND_EMP-i").val().trim() + "'  " +
                ",'PART_USE':'" + $("#kit-stock-config-PART_USE-i").val().trim() + "' " +
                ",'LOCATION':'" + $("#kit-stock-config-LOCATION-i").val().trim() + "'   " +
                ",'USER_ADMIN':'" + $("#kit-stock-config-USER_ADMIN-i").val().trim() + "' " +
                ",'LASTEDITBY':'" + sessionStorage.getItem("EMP_NO") + "' " +
                ",'IP_CLIENT':'" + sessionStorage.getItem("IP_CLIENT") + "'}"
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
                            remove_old_add_new_table('kit-stock-config-div_table', 'kit-stock-config-show-data');
                            kit_stock_config_search_all();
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


function kit_stock_config_delete_rowid(rowid) {
    data_input = {
        'IN_DB': kit_stock_config_in_db,
        'IN_SP': kit_stock_config_in_sp,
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
                        remove_old_add_new_table('kit-stock-config-div_table', 'kit-stock-config-show-data');
                        kit_stock_config_search_all();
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
function kit_stock_config_show_datagrid(dt, id_table, script) {
    /*-----Begin Add thead-----*/
	thead = '<thead><tr class="bg-primary">';
	$.each(dt[0], function (i, dt_thead) {
		if(i.trim().toUpperCase()  == 'RADIO' || i.trim().toUpperCase()  == 'CHECKBOX')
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
			if (key.trim().toUpperCase() == 'ACTION')
			{
				tbody += '<td>' +
							'<ul class="icons-list" style="text-align: center;">' +
								'<li class="text-danger-600"><a href="#" data-val="' + val_data + '" data-toggle="modal" data-target="' + id_table + '-delete-modal"><i class="icon-trash"></i></a></li>' +
							'</ul>' +
						'</td>';
			}
			else if(key.trim().toUpperCase()  == 'RADIO'){
				tbody += '<td class="text-center">' + 
							'<input type="radio" data-val="' + val_data + '" name="action-radio">' +
						 '</td>';					
			}
			else if(key.trim().toUpperCase()  == 'CHECKBOX'){
				tbody += '<td class="text-center">' + 
							'<input type="checkbox" data-val="' + val_data + '" name="action-checkbox">' +
						 '</td>';					
			}
			else
			{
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

function kit_stock_config_show_error(titile, text) {
    swal({
        title: titile,
        text: text,
        confirmButtonColor: "#EF5350",
        type: "error",
    });
}

function kit_stock_config_show_success(titile, text) {
    swal(
        {
            title: titile,
            text: text,
            confirmButtonColor: "#66BB6A",
            type: "success",
        },
        function (willProceed) {
            if (willProceed) {
                remove_old_add_new_table('kit-stock-config-div_table', 'kit-stock-config-show-data');
                kit_stock_config_search_all();
            } else {
            }
        }
    );
}

function kit_stock_config_show_warning(titile, text) {
    swal({
        title: titile,
        text: text,
        type: "warning",
        confirmButtonColor: "#2196F3",
    });
}

function kit_stock_config_get_rowid() {
    var radioInputs = document.querySelectorAll('#kit-stock-config-show-data input[type="radio"]');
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