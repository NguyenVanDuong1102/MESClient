let in_db = sessionStorage.getItem("DB_NAME");
let in_sp = "AP.CONTROL_AFTER_REPAIR";
let type = "insert", dataRow, rowid;
let countSellect = 0;
var listSN = new Array();
let statusRun = true;

let script_input = '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';
var textAreaInsert = document.getElementById('control_after_repair_textarea_message')
$(document).ready(function () {
    $('#control_after_repair_function_name').html(function_name);
    $('#control_after_repair_table_input_excel').fileinput({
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
    search_all_control_after_repair();

    $("#control_after_repair_btn_search").click(function () {
        if ($('#control_after_repair_input_sn').val() == "") {
            remove_old_add_new_table('control_after_repair_div_table', 'control_after_repair_show_data');
            search_all_control_after_repair();
        } else {
            remove_old_add_new_table('control_after_repair_div_table', 'control_after_repair_show_data');
            search_by_sn_control_after_repair();
        }
    });

    $("#control_after_repair_btn_search_history").click(function () {
        if ($('#control_after_repair_input_sn_history').val() == "") {
            search_history_control_after_repair();
        } else {
            search_by_sn_history_control_after_repair();
        }
    });

    $('#control_after_repair_input_sn_history').keypress(function (event) {
        var keycode = event.keycode ? event.keycode : event.which;
        if (keycode == "13") {
            search_by_sn_history_control_after_repair();
        }
    });

    $('#control_after_repair_input_sn').keypress(function (event) {
        var keycode = event.keycode ? event.keycode : event.which;
        if (keycode == "13") {
            remove_old_add_new_table('control_after_repair_div_table', 'control_after_repair_show_data');
            search_by_sn_control_after_repair();
        }
    });

    $("#control_after_repair_save_unlock").click(function () {
        if ($('#control_after_repair_input_comment').val() == "") {
            show_warning("Warning", "Please input comment!");
            return false;
        }
        countSellect = 0;
        listSN = [];
        control_after_repair_unlock();
    });

    $("#control_after_repair_btn_history").click(function () {
        //remove_old_add_new_table('control_after_repair_div_table', 'control_after_repair_show_data');
        $('#control_after_repair_div_table').html('');
        //$('#control_after_repair_div_table').hide();
        $('#control_after_repair_unlock_form').hide();
        $('#control_after_repair_back').show();
        search_history_control_after_repair();
    });

    $('#control_after_repair_button_back').click(function () {
        remove_old_add_new_table('control_after_repair_div_table', 'control_after_repair_show_data');
        $('#control_after_repair_div_table').show();
        search_all_control_after_repair();
        $('#control_after_repair_back').hide();
        $('#control_after_repair_unlock_form').show();
        $('#control_after_repair_div_table_history').html("");
    });

    $('#control_after_repair_sn').keypress(function (event) {
        var keycode = event.keycode ? event.keycode : event.which;
        if (keycode == "13") {
            if ($('#control_after_repair_sn').val() == "") {
                textAreaInsert.style.color = "red";
                textAreaInsert.textContent = "SN is null, Please input SN!";
                return false;
            }

        }
    });

    $("#control_after_repair_btn_save_insert").click(function (event) {
        
        if ($('#control_after_repair_sn').val() == "") {
            textAreaInsert.style.color = "red";
            textAreaInsert.textContent = "SN is null, Please input SN!";
            $('#control_after_repair_sn').focus();
            return false;
        }
        if ($('#control_after_repair_station').val() == "") {
            textAreaInsert.style.color = "red";
            textAreaInsert.textContent = "Station is null, Please input station!";
            $('#control_after_repair_station').focus();
            return false;
        }
        if ($('#control_after_repair_reason').val() == "") {
            textAreaInsert.style.color = "red";
            textAreaInsert.textContent = "Reason is null, Please input reason!";
            $('#control_after_repair_reason').focus();
            return false;
        }
        control_after_repair_save_lock();
    });

    $("#control_after_repair_table_btn_import_excel").click(function () {
        var inputFile = document.getElementById("control_after_repair_table_input_excel");
        var file = inputFile.files[0];		
       
        control_after_repair_import_excel(file);
    });	


    $(document).on('change', '#sellect-all', function () {
        if ($(this).is(":checked")) {
            $("#control_after_repair_div_table .checkbox").prop("checked", true);
        } else {
            $("#control_after_repair_div_table .checkbox").prop("checked", false);
        }
    });
});

async function control_after_repair_unlock() {
    let checkboxes = document.getElementsByName('control_after_repair_checkbox');
    checkboxes.forEach(function (input) {
        if (input.checked) {
            countSellect++;
            strSysserialno = input.getAttribute('data-val');
            listSN.push(strSysserialno);
        }
    })

    if (countSellect === 0) {
        show_warning("Warning", "No SN selected. Please choose SN!");
        return;
    }
    else {
        remove_old_add_new_table('control_after_repair_div_table', 'control_after_repair_show_data');
        data_input = {
            'IN_DB': in_db,
            'IN_SP': in_sp,
            'IN_EVENT': 'UNLOCK',
            'IN_DATA': "{'EMP_NO' : '" + sessionStorage.getItem("EMP_NO").trim() + "', 'LIST_SN': '" + listSN.toString() + "', 'NOTE' : '" + $('#control_after_repair_input_comment').val().trim() 
            + "','IP_CLIENT':'"+sessionStorage.getItem("IP_CLIENT").trim()+"'}"
        }
        statusRun = false;
        control_after_repair_blockUI();
        await call_api(data_input)
            .then(response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                    show_success("Message", "Unlock OK! " + countSellect + " SN", false)
                    var dt = RemoveNull(response.Data);
                    if (dt.length > 0) {
                        show_datagrid_control_after_repair(dt, '#control_after_repair_show_data', script_input);
                    }
                } else {
                    show_error("Error", response.Message);
                }
                statusRun = true;
                control_after_repair_UnblockUI();
            })
            .catch(error => {
                statusRun = true;
                control_after_repair_UnblockUI();
                swal({
                    title: "Call API Fail",
                    text: error,
                    confirmButtonColor: "#EF5350",
                    type: "error"
                });
                console.error('Error during POST request:', error);
            });
    }

}

async function control_after_repair_save_lock() {
    data_input = {
        'IN_DB': in_db,
        'IN_SP': in_sp,
        'IN_EVENT': 'SAVE_LOCK',
        'IN_DATA': "{'SYSSERIALNO':'" + $('#control_after_repair_sn').val().toUpperCase().trim() + "', 'STATION' : '" + $('#control_after_repair_station').val().toUpperCase().trim() + "', 'NOTE':'" + $('#control_after_repair_reason').val().toUpperCase().trim() + "', 'EMP_NO': '"+sessionStorage.getItem("EMP_NO").trim()+"', 'LANGUAGE': '"+sessionStorage.getItem("LANGUAGE")
        + "','IP_CLIENT':'"+sessionStorage.getItem("IP_CLIENT").trim()+"'}"
    }
    statusRun = false;
    control_after_repair_blockUI();
    await call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    remove_old_add_new_table('control_after_repair_div_table', 'control_after_repair_show_data');
                    show_datagrid_control_after_repair(dt, '#control_after_repair_show_data', script_input);
                    //show_success("Message","Save SN Lock OK!");
                    textAreaInsert.style.color = "green";
                    textAreaInsert.textContent = response.Message;
                }
            } else {
                statusRun = true;
                control_after_repair_UnblockUI();
                textAreaInsert.style.color = "red";
                textAreaInsert.textContent = response.Message;
                return;
            }
            statusRun = true;
            control_after_repair_UnblockUI();
        })
        .catch(error => {
            statusRun = true;
            control_after_repair_UnblockUI();
            swal({
                title: "Call API Fail",
                text: error,
                confirmButtonColor: "#EF5350",
                type: "error"
            });
            console.error('Error during POST request:', error);
        });
}


function search_by_sn_history_control_after_repair() {
    data_input = {
        'IN_DB': in_db,
        'IN_SP': in_sp,
        'IN_EVENT': 'SEARCH_BY_SN_HISTORY',
        'IN_DATA': $('#control_after_repair_input_sn_history').val().toUpperCase().trim()
    }
    statusRun = false;
    control_after_repair_blockUI();
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    $('#control_after_repair_div_table_history').html("");
                    ttable = '<table  id = "control_after_repair_show_data_history" class = "table datatable-basic datatable-button-init-basic table-bordered table-striped table-hover"> </table>';
                    $('#control_after_repair_div_table_history').html(ttable);
                    show_datagrid_control_after_repair(dt, '#control_after_repair_show_data_history', script_input);
                }
                else {
                    show_warning("Message", "No data!");
                }
                statusRun = true;
                control_after_repair_UnblockUI();
            } else {
                statusRun = true;
                control_after_repair_UnblockUI();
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
            control_after_repair_UnblockUI();
            swal({
                title: "Call API Fail",
                text: error,
                confirmButtonColor: "#EF5350",
                type: "error"
            });
            console.error('Error during POST request:', error);
        });
}

function search_history_control_after_repair() {
    data_input = {
        'IN_DB': in_db,
        'IN_SP': in_sp,
        'IN_EVENT': 'SEARCH_HISTORY',
        'IN_DATA': 'NO NEED'
    }
    statusRun = false;
    control_after_repair_blockUI();
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    $('#control_after_repair_div_table_history').html("");
                    ttable = '<table  id = "control_after_repair_show_data_history" class = "table datatable-basic datatable-button-init-basic table-bordered table-striped table-hover"> </table>';
                    $('#control_after_repair_div_table_history').html(ttable);
                    show_datagrid_control_after_repair(dt, '#control_after_repair_show_data_history', script_input);
                }
                else {
                    show_warning("Message", "No data!");
                }
                statusRun = true;
                control_after_repair_UnblockUI();
            } else {
                statusRun = true;
                control_after_repair_UnblockUI();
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
            control_after_repair_UnblockUI();
            swal({
                title: "Call API Fail",
                text: error,
                confirmButtonColor: "#EF5350",
                type: "error"
            });
            console.error('Error during POST request:', error);
        });
}

function search_by_sn_control_after_repair() {
    data_input = {
        'IN_DB': in_db,
        'IN_SP': in_sp,
        'IN_EVENT': 'SEARCH_BY_SN',
        'IN_DATA':  "{'EMP_NO' : '" + sessionStorage.getItem("EMP_NO").trim() + "', 'SYSSERIALNO' : '"+$('#control_after_repair_input_sn').val().toUpperCase().trim()+"'}"
    }
    statusRun = false;
    control_after_repair_blockUI();
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    show_datagrid_control_after_repair(dt, '#control_after_repair_show_data', script_input);
                }
                else {
                    show_warning("Message", "No data!");
                }
                statusRun = true;
                control_after_repair_UnblockUI();

            } else {
                statusRun = true;
                control_after_repair_UnblockUI();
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
            control_after_repair_UnblockUI();
            swal({
                title: "Call API Fail",
                text: error,
                confirmButtonColor: "#EF5350",
                type: "error"
            });
            console.error('Error during POST request:', error);
        });
}


function search_all_control_after_repair() {
    data_input = {
        'IN_DB': in_db,
        'IN_SP': in_sp,
        'IN_EVENT': 'SEARCH',
        'IN_DATA': sessionStorage.getItem("EMP_NO").trim()
    }
    statusRun = false;
    control_after_repair_blockUI();
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    $('#control_after_repair_div_table').html("");
                    ttable = '<table  id = "control_after_repair_show_data" class = "table datatable-basic datatable-button-init-basic table-bordered table-striped table-hover"> </table>';
                    $('#control_after_repair_div_table').html(ttable);
                    show_datagrid_control_after_repair(dt, '#control_after_repair_show_data', script_input);
                }
                else {
                    show_warning("Message", "No data!");
                }
                statusRun = true;
                control_after_repair_UnblockUI();

            } else {
                statusRun = true;
                control_after_repair_UnblockUI();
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
            control_after_repair_UnblockUI();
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

function show_error(titile, text) {
	swal({
		title: titile,
		text: text,
		confirmButtonColor: "#EF5350",
		type: "error",
	});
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

async function control_after_repair_import_excel(excelFile) {
    let check = false;//variable check status of file Excel
    const workbook = XLSX.read(await excelFile.arrayBuffer());
    const worksheet = workbook.Sheets["Sheet1"];
    const dt = XLSX.utils.sheet_to_json(worksheet);//get data from Excel into Json
	const col_names = Object.keys(dt[0]);//get column name from file Excel
    const listSN = [];
	var dt_row_fail = "Rows fail: ";
	const request_Col = ['SYSSERIALNO', 'NOTE'];//array includes required column 
    var filename = excelFile.name;
    if(filename != "control_after_repair.xls" && filename != "control_after_repair.xlsx"){
        show_error("Error", "File name must be is control_after_repair!")
        return;
    }
   
	if(request_Col.length > col_names.length){//check quantity between quantity col in Excel and quantity col in array col required
		check = false;
	}else{
		for(const col_name of request_Col){//compare between cols in Excel and cols in array col required
			if(col_names.includes(col_name)){
				check = true;
			}else{
				check = false;
				break;
			}
		}
	};
    // If value is correct, insert each row into the database
    if (check == true) {       	
			for(var j = 0; j < dt.length; j++){		               
				if(dt[j].SYSSERIALNO != "" && typeof dt[j].SYSSERIALNO !== "undefined"){
                    listSN.push(dt[j].SYSSERIALNO.trim().toUpperCase());
                }
			}		
            data_input = {
                'IN_DB': in_db,
                'IN_SP': in_sp,
                'IN_EVENT': 'IMPORT_EXCEL',
                'IN_DATA': "{'LIST_SN' : '"+listSN.toString()+"', 'NOTE': '"+dt[0].NOTE+"', 'EMP_NO' : '"+sessionStorage.getItem("EMP_NO").trim()
                + "','IP_CLIENT':'"+sessionStorage.getItem("IP_CLIENT").trim()+"'}"					
            }
            statusRun = false;
            control_after_repair_blockUI();
            await call_api(data_input)
            .then(response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                    remove_old_add_new_table('control_after_repair_div_table', 'control_after_repair_show_data');
                    var dt_table = RemoveNull(response.Data);
                    if(dt_table.length > 0){
                        show_datagrid_control_after_repair(dt_table, '#control_after_repair_show_data', script_input)
                    }
                    show_success("Message", response.Message);
                    $('#control_after_repair_form_load').wrap('<form>').closest('form').get(0).reset();
                    $('#control_after_repair_form_load').unwrap(); 
                   
                } else {
                     show_error("Error", response.Message);
                     return;
                }
                statusRun = true;
                control_after_repair_UnblockUI();
            })
            .catch(error => {
                swal({
                    title: "Call API Fail",
                    text: error,
                    confirmButtonColor: "#EF5350",
                    type: "error"
                });
                i=99999;	
                check = false;	
                statusRun = true;
                control_after_repair_UnblockUI();	
            });	
    }
    else {
        show_error("Error", "Some values of file are incorrect or empty, please check excel file");
        return;
    }
}

function control_after_repair_blockUI(){
	var loader = document.getElementById('control_after_repair_main_form');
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

function control_after_repair_UnblockUI(){
	var loader = document.getElementById('control_after_repair_main_form');
	var interval = setInterval(function () {
        if(statusRun === true){
            clearInterval(interval);
            $(loader).unblock();
        }
    }, 100);
}

function show_datagrid_control_after_repair(dt, id_table, script) {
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
                    '<li class="text-primary-600"><a href="#" data-val="' + val_data + '" data-toggle="modal" data-target="#control_after_repair_update_modal"><i class="icon-pencil7"></i></a></li>' +
                    '<li class="text-danger-600"><a href="#" data-val="' + val_data + '" data-toggle="modal" data-target="#control_after_repair_delete_modal"><i class="icon-trash"></i></a></li>' +
                    '</ul>' +
                    '</td>';
            }
            else if (key == 'RADIO') {
                tbody += '<td class="text-center">' +
                    '<input type="radio" data-val="' + val_data + '"   data-target="#control_after_repair_insert_modal" name="control_after_repair_action_radio" class="styled">' +
                    '</td>';
            }
            else if (key.trim().toUpperCase() == 'CHECKBOX') {
                tbody += '<td class="text-center">' +
                    '<input type="checkbox" class="checkbox" data-val="' + val_data + '" name="control_after_repair_checkbox">' +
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
