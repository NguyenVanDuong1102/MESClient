let in_db = sessionStorage.getItem("DB_NAME");
let in_sp = "AP.PC_VIRTUAL_WO";
let type = "insert", dataRow, rowid;
let script_input = '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
	'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
	'<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
	'<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
	'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
	'<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';
    let strWO = document.getElementById('pc_virtual_wo_input_wo').value.trim();
    var textAreaInsert = document.getElementById('pc_virtual_wo_textarea_message_i')
    var textAreaUpdate = document.getElementById('pc_virtual_wo_textarea_message')
$(function () {
	$('#pc_virtual_wo_function_name').html(function_name);
	virtualWOSearhALL();

	$("#pc_virtual_wo_btn_search").click(function () {		
		virtualWOSearchWO();
	});

	$("#pc_virtual_wo_input_wo").keyup(function (e) {
		if (e.keyCode == "13") {
			virtualWOSearchWO();
		}
	});

    $("#pc_virtual_wo_select_type_i").change(function() {
        get_virtual_wo();
    });

	$('#pc_virtual_wo_btn_save_insert').click(function () {
        if($("#pc_virtual_wo_skuno_i").val() == ""){
            textAreaInsert.style.color = "red";
            textAreaInsert.textContent = "Skuno is null, please input skuno!";
            $("#pc_virtual_wo_skuno_i").focus();
            return false;
        }
        if($("#pc_virtual_wo_version_i").val() == ""){
            textAreaInsert.style.color = "red";
            textAreaInsert.textContent = "Version is null, please input Version!";
            $("#pc_virtual_wo_version_i").focus();
            return false;
        }
        if($("#pc_virtual_wo_qty_i").val() == ""){
            textAreaInsert.style.color = "red";
            textAreaInsert.textContent = "QTY is null, please input Qty!";
            $("#pc_virtual_wo_qty_i").focus();
            return false;
        }
        if($("#pc_virtual_wo_select_type_i").val() == ""){
            textAreaInsert.style.color = "red";
            textAreaInsert.textContent = "Type is null, please select type!";
            return false;
        }
        if($("#pc_virtual_wo_select_rohs_i").val() == ""){
            textAreaInsert.style.color = "red";
            textAreaInsert.textContent = "ROHS is null, please select ROHS!";
            return false;
        }
    
        if($("#pc_virtual_wo_wo_i").val() == ""){
            textAreaInsert.style.color = "red";
            textAreaInsert.textContent = "Workorder is null, please check!";
            return false;
        }
        insert_virtual_wo();
	});

	$('#pc_virtual_wo_btn_save_update').click(function () {
        if($("#pc_virtual_wo_skuno").val() == ""){
            textAreaUpdate.style.color = "red";
            textAreaUpdate.textContent = "Skuno is null, please input skuno!";
            $("#pc_virtual_wo_skuno").focus();
            return false;
        }
        if($("#pc_virtual_wo_version").val() == ""){
            textAreaUpdate.style.color = "red";
            textAreaUpdate.textContent = "Version is null, please input Version!";
            $("#pc_virtual_wo_version").focus();
            return false;
        }
        if($("#pc_virtual_wo_qty").val() == ""){
            textAreaUpdate.style.color = "red";
            textAreaUpdate.textContent = "QTY is null, please input Qty!";
            $("#pc_virtual_wo_qty").focus();
            return false;
        }
        if($("#pc_virtual_wo_select_rohs").val() == ""){
            textAreaUpdate.style.color = "red";
            textAreaUpdate.textContent = "ROHS is null, please select ROHS!";
            return false;
        }
		update_pc_virtual_wo(rowid);
	});


	$('#pc_virtual_wo_btn_confirm_delete').click(function () {
		delete_rowid(rowid);
	});

	// $('#btnCancelDelete').click(function () {
	// 	$('#pc_virtual_wo_delete_modal').modal('toggle');
	// });

	// /*--------------Load Modal-------------*/
	// $('#pc_virtual_wo_insert_modal').on('show.bs.modal', function (event) {
	// 	type = "insert";
	// 	rowid = "";
	// 	get_rowid_pc_virtual_wo();
	// 	if (rowid != "" && rowid != undefined) {
	// 		search_rowid(rowid);
	// 	}
	// });

	$('#pc_virtual_wo_update_modal').on('show.bs.modal', function (event) {
		rowid = $(event.relatedTarget).data('val');
		search_rowid(rowid);
	});

	$('#pc_virtual_wo_delete_modal').on('show.bs.modal', function (event) {
		rowid = $(event.relatedTarget).data('val');
	});
	// /*------------End Load Modal------------*/
});


function virtualWOSearchWO(){
    if ($('#pc_virtual_wo_input_wo').val().trim() == "") {
        remove_old_add_new_table('pc_virtual_wo_div_table', 'pc_virtual_wo_show_data');
        virtualWOSearhALL();
    }
    else {
        remove_old_add_new_table('pc_virtual_wo_div_table', 'pc_virtual_wo_show_data');
        virtualWOSearhOne();
    }
}

function virtualWOSearhALL() {
	data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'VIRTUAL_WO_SEARCH',
		'IN_DATA': '{"ACTION": "ALL"}'
	}
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				var dt = RemoveNull(response.Data);
				if (dt.length <= 0) {                    
					dt = [{
                        'MESSAGE':'No data!'
                    }]
				}
				show_datagrid_pc_virtual_wo(dt, '#pc_virtual_wo_show_data', script_input);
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

function virtualWOSearhOne() {
	let data_input = {
		"IN_DB": in_db,
		"IN_SP": in_sp,
		"IN_EVENT": "VIRTUAL_WO_SEARCH",
		"IN_DATA": "{'ACTION': 'SEARCH_ONE_WO', 'WORKORDERNO': '" + $('#pc_virtual_wo_input_wo').val().trim() + "'}",
	};
	call_api(data_input)
		.then((response) => {
			if (
				response.Message.substring(0, 2).toUpperCase() == "OK" &&
				response.Code == "1"
			) {
				let dt = RemoveNull(response.Data);
				if (dt.length <= 0) {                    
					dt = [{
                        'MESSAGE':'No data'
                    }]
				}
				show_datagrid_pc_virtual_wo(dt, "#pc_virtual_wo_show_data", script_input);
			} else {
				show_error("Call API Fail", response.Message);
			}
		})
		.catch((error) => {
			show_error("Call API Fail", error);
			console.error("Error during POST request:", error);
		});
}

function search_rowid(rowid_input) {
	data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'VIRTUAL_WO_SEARCH',
		'IN_DATA': '{"ACTION": "ROWID", "ITEM": "' + rowid_input + '"}'
	}
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				dataRow = RemoveNull(response.Data);
				if (dataRow.length > 0) {
                    $('#pc_virtual_wo_skuno').val(dataRow[0].SKUNO);
                    $('#pc_virtual_wo_version').val(dataRow[0].VERSION);
                    $('#pc_virtual_wo_qty').val(dataRow[0].QTY);
                    $('#pc_virtual_wo_wo').val(dataRow[0].WORKORDERNO);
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

function get_virtual_wo(){
    let data_input = {
		"IN_DB": in_db,
		"IN_SP": in_sp,
		"IN_EVENT": "GET_VIRTUAL_WO",
		"IN_DATA": "{'TYPE': '"+$('#pc_virtual_wo_select_type_i').val()+"'}"
	};
	call_api(data_input)
		.then((response) => {
			if (
				response.Message.substring(0, 2).toUpperCase() == "OK" &&
				response.Code == "1"
			) {
				let dt = RemoveNull(response.Data);
				if (dt.length > 0) {
					$('#pc_virtual_wo_wo_i').val(dt[0].VIRTUAL_WO);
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

function reset_insert_modal(){
    $("#pc_virtual_wo_skuno_i").val("");
    $("#pc_virtual_wo_version_i").val("");
    $("#pc_virtual_wo_qty_i").val("");
    $("#pc_virtual_wo_select_type_i").val("");
    $("#pc_virtual_wo_select_rohs_i").val("");
    $("#pc_virtual_wo_wo_i").val("");
}

function insert_virtual_wo() {
	data_input = {
		"IN_DB": in_db,
		"IN_SP": in_sp,
		"IN_EVENT": "VIRTUAL_WO_INSERT",
		"IN_DATA": "{'EMP_NO': '" + sessionStorage.getItem("EMP_NO").trim() +
			"', 'SKUNO': '" + $("#pc_virtual_wo_skuno_i").val().trim() +
			"', 'VERSION': '" + $("#pc_virtual_wo_version_i").val().trim() +
			"', 'QTY': '" + $("#pc_virtual_wo_qty_i").val().trim() +
			"', 'TYPE': '" + $("#pc_virtual_wo_select_type_i").val().trim() +
			"', 'ROHS': '" + $("#pc_virtual_wo_select_rohs_i").val().trim() +
			"','WORKORDERNO': '" + $("#pc_virtual_wo_wo_i").val().trim() +
			"','PLANT': '" + $("#pc_virtual_wo_select_plant_i").val().trim() +
			"', 'LANGUAGE': '" + sessionStorage.getItem("LANGUAGE") +"'}"
	}
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                reset_insert_modal();
				textAreaInsert.style.color = "green";
                textAreaInsert.textContent = response.Message;
				remove_old_add_new_table('pc_virtual_wo_div_table', 'pc_virtual_wo_show_data');
				virtualWOSearhALL();
			} else {
				textAreaInsert.style.color = "red";
                textAreaInsert.textContent = response.Message;
                return false;
			}
		})
		.catch(error => {
			textAreaInsert.style.color = "red";
            textAreaInsert.textContent = error;
            show_error("Error", response.Message);
            return false;
		});
}

function update_pc_virtual_wo(rowid_input) { 
    let data_input = {
		"IN_DB": in_db,
		"IN_SP": in_sp,
		"IN_EVENT": "VIRTUAL_WO_UPDATE",
		"IN_DATA": "{'EMP_NO': '" + sessionStorage.getItem("EMP_NO").trim() +
            "', 'SKUNO': '" + $("#pc_virtual_wo_skuno").val().trim() +
            "', 'VERSION': '" + $("#pc_virtual_wo_version").val().trim() +
            "', 'QTY': '" + $("#pc_virtual_wo_qty").val().trim() +
            "', 'TYPE': '" + $("#pc_virtual_wo_select_type").val() +
            "', 'ROHS': '" + $("#pc_virtual_wo_select_rohs").val() +
			"', 'PLANT': '" + $("#pc_virtual_wo_select_plant").val() +
            "','WORKORDERNO': '" + $("#pc_virtual_wo_wo").val().trim()+
            "', 'ROWID': '" + rowid_input + "'}"
	}
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				textAreaUpdate.style.color = "green";
                textAreaUpdate.textContent = response.Message;
				remove_old_add_new_table('pc_virtual_wo_div_table', 'pc_virtual_wo_show_data');
				virtualWOSearhALL();              
			} else {
				textAreaUpdate.style.color = "red";
                textAreaUpdate.textContent = response.Message;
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

function delete_rowid(rowid) {
	data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'VIRTUAL_WO_DELETE',
		"IN_DATA": "{'ROWID': '" + rowid +
			"','EMP_NO': '" + sessionStorage.getItem("EMP_NO").trim() +
			"'}"
	}
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				show_success("Message", "Delete Successful!", false);
				remove_old_add_new_table('pc_virtual_wo_div_table', 'pc_virtual_wo_show_data');
				virtualWOSearhALL();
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

async function import_excel(excelFile) {
	let check = false;//variable check status of file Excel
	const workbook = XLSX.read(await excelFile.arrayBuffer());
	const worksheet = workbook.Sheets["Sheet1"];
	const dt = XLSX.utils.sheet_to_json(worksheet);//get data from Excel into Json
	const col_names = Object.keys(dt[0]);//get column name from file Excel
	var count_ok = 0, count_fail = 0;
	var dt_row_fail = "Rows fail: ";
	const request_Col = ['CATEGORY', 'SKUNO', 'VERSION', 'KPS_SKUNO', 'KPS_VERSION', 'LASTEDITBY', 'LASTEDITDT', 'PARAM1'];//array includes required column 
	if (request_Col.length > col_names.length) {//check quantity between quantity col in Excel and quantity col in array col required
		check = false;
	} else {
		for (const col_request of request_Col) {//compare between cols in Excel and cols in array col required
			if (col_names.includes(col_request)) {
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
			data_input = {
				"IN_DB": in_db,
				"IN_SP": in_sp,
				"IN_EVENT": "pc_virtual_wo_INSERT",
				"IN_DATA": "{'EMP_NO': '" + sessionStorage.getItem("EMP_NO").trim() +
					"', 'CATEGORY': '" + dt[j].CATEGORY +
					"', 'SKUNO': '" + dt[j].SKUNO +
					"', 'VERSION': '" + dt[j].VERSION +
					"', 'KPS_SKUNO': '" + dt[j].KPS_SKUNO +
					"', 'KPS_VERSION': '" + dt[j].KPS_VERSION +
					"', 'PARAM1': '" + dt[j].PARAM1 +
					"', 'IP_CLIENT': '" + sessionStorage.getItem("IP_CLIENT").trim() + "'}"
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
		}
		if (count_ok == dt.length) {
			show_success("Import from Excel file Successful!", "Insert ok: " + count_ok + "/" + dt.length,false);
		} else {
			show_warning("Import from Excel file Finished!", "Insert ok: " + count_ok + "/" + dt.length + "\nInsert fail: " + count_fail + "/" + dt.length + "\n" + dt_row_fail);
			$('#pc_virtual_wo_form_load').wrap('<form>').closest('form').get(0).reset();
			$('#pc_virtual_wo_form_load').unwrap();
		}

	}
	else {
		show_error("Error", "Some values of file are incorrect or empty, please check excel file");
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

function show_datagrid_pc_virtual_wo(dt, id_table, script) {
	/*-----Begin Add thead-----*/
	thead = '<thead><tr class="bg-primary">';
	$.each(dt[0], function (i, dt_thead) {
		// if(i.toUpperCase() == "LASTEDITDT"){
		// 	thead += '<th width = "200px">' + i.toUpperCase() + '</th>';
		// }else{
		// 	thead += '<th>' + i.toUpperCase() + '</th>';
		// }
		thead += '<th>' + i.toUpperCase() + '</th>';
	});
	thead += '</tr></thead>';
	/*-----End Add thead------*/

	/*-----Begin Add tbody-----*/
	console.log("abc");
	tbody = '<tbody>';
	$.each(dt, function (i, dt_tbody) {
		tbody += '<tr>';
		$.each(dt_tbody, function (key, val_data) {
			if (key == 'ACTION') {
				tbody += '<td>' +
					'<ul class="icons-list" style="text-align: center;">' +
					'<li class="text-primary-600"><a href="#" data-val="' + val_data + '" data-toggle="modal" data-target="#pc_virtual_wo_update_modal"><i class="icon-pencil7"></i></a></li>' +
					'<li class="text-danger-600"><a href="#" data-val="' + val_data + '" data-toggle="modal" data-target="#pc_virtual_wo_delete_modal"><i class="icon-trash"></i></a></li>' +
					'</ul>' +
					'</td>';
			}
			else if (key == 'RADIO') {
				tbody += '<td class="text-center">' +
					'<input type="radio" data-val="' + val_data + '"   data-target="#pc_virtual_wo_insert_modal" name="pc_virtual_wo_action_radio" class="styled">' +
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
}

function get_rowid_pc_virtual_wo() {
	let radioInputs = document.getElementsByName('pc_virtual_wo_action_radio');
	radioInputs.forEach(function (input) {
		if (input.checked) {
			rowid = input.getAttribute('data-val');
		}
	})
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

