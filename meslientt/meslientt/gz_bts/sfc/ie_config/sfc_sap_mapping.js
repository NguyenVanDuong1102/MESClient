let in_db = sessionStorage.getItem("DB_NAME");
let in_sp = "AP.SFC_SAP_MAPPING";
let type = "insert", dataRow, rowid;
let script_input = '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
	'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
	'<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
	'<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
	'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
	'<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';
    var textAreaInsert = document.getElementById('sfc_sap_mapping_textarea_message_i')
    var textAreaUpdate = document.getElementById('sfc_sap_mapping_textarea_message')
$(function () {
	$('#sfc_sap_mapping_function_name').html(function_name);
	search_all_sfc_sap_mapping();

	$("#sfc_sap_mapping_btn_search").click(function () {
		let strSkuno = document.getElementById('sfc_sap_mapping_input_skuno').value.trim();
		if (strSkuno == "") {
			search_all_sfc_sap_mapping();
		}
		else {
			remove_old_add_new_table('sfc_sap_mapping_div_table', 'sfc_sap_mapping_show_data');
			sfc_sap_mapping_search_one(strSkuno);
		}
	});

	$("#sfc_sap_mapping_input_skuno").keypress(function (event) {
		var keycode = event.keycode ? event.keycode : event.which;
		if (keycode == "13") {
			let strSkuno = document.getElementById('sfc_sap_mapping_input_skuno').value.trim();
			if (strSkuno == "") {
				//show_warning("Message", "Please input Route ID");
				search_all_sfc_sap_mapping();
			}
			else {
				// Remove old table and add new table on main window
				remove_old_add_new_table('sfc_sap_mapping_div_table', 'sfc_sap_mapping_show_data');
				sfc_sap_mapping_search_one(strSkuno);
			}
		}
	});

    $('#sfc_sap_mapping_btn_save_insert').click(function () {
		if ($("#sfc_sap_mapping_skuno_i").val().trim() == "'" || $("#sfc_sap_mapping_skuno_i").val().trim() == '') {
			textAreaInsert.textContent = "Skuno is null, please input skuno!";
            textAreaInsert.style.color = "red";
            $("#sfc_sap_mapping_skuno_i").focus();
			return false;
		}
		if ($("#sfc_sap_mapping_station_i").val().trim() == "'" || $("#sfc_sap_mapping_station_i").val().trim() == '') {
			textAreaInsert.textContent = "SFC Station is null, please input station!";
            textAreaInsert.style.color = "red";
			$("#sfc_sap_mapping_station_i").focus();
			return false;
		}
		if ($("#sfc_sap_mapping_station_code_i").val().trim() == "'" || $("#sfc_sap_mapping_station_code_i").val().trim() == '') {
			textAreaInsert.textContent = "SAP Station Code is null, please input sap station code!";
            textAreaInsert.style.color = "red";
			$("#sfc_sap_mapping_station_code_i").focus();
			return false;
		}
		sap_mapping_insert();
	});


	$('#sfc_sap_mapping_btn_save_update').click(function () {
        if ($("#sfc_sap_mapping_skuno").val() == "") {
            textAreaUpdate.textContent = "Skuno is null, please input skuno!";
            textAreaUpdate.style.color = 'red';
            $("#sfc_sap_mapping_skuno_i").focus();
            return false;
        }
        if ($("#sfc_sap_mapping_station").val() == "") {
            textAreaUpdate.textContent = "SFC Station is null, please input SFC Station!";
            textAreaUpdate.style.color = 'red';
            $("#sfc_sap_mapping_station_i").focus();
            return false;
        }
    
        if ($("#sfc_sap_mapping_sation_code").val() == "") {
            textAreaUpdate.textContent = "SAP Station code is null, please input SAP Station code!";
            textAreaUpdate.style.color = 'red';
            $("#sfc_sap_mapping_sation_code").focus();
            return false;
        }
		update_sfc_sap_mapping(rowid);
	});

	$('#sfc_sap_mapping_btn_confirm_delete').click(function () {
		delete_rowid(rowid);
	});


	/*--------------Load Modal-------------*/
	$('#sfc_sap_mapping_insert_modal').on('show.bs.modal', function (event) {
		type = "insert";
		rowid = "";
		get_rowid_sfc_sap_mapping();
		if (rowid != "" && rowid != undefined) {
			search_rowid(rowid);
		}
	});

	$('#sfc_sap_mapping_update_modal').on('show.bs.modal', function (event) {
		type = "update";
		rowid = $(event.relatedTarget).data('val');
		search_rowid(rowid);
	});

	$('#sfc_sap_mapping_delete_modal').on('show.bs.modal', function (event) {
		rowid = $(event.relatedTarget).data('val');
		//alert(rowid);
	});
	// /*------------End Load Modal------------*/
});

function search_all_sfc_sap_mapping() {
	remove_old_add_new_table('sfc_sap_mapping_div_table', 'sfc_sap_mapping_show_data');
	data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'SFC_SAP_MAPPING_SEARCH',
		'IN_DATA': '{"ACTION": "ALL"}'
	}
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				var dt = RemoveNull(response.Data);
				if (dt.length > 0) {
					show_datagrid_sfc_sap_mapping(dt, '#sfc_sap_mapping_show_data', script_input);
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

function sfc_sap_mapping_search_one(skuno) {
	let data_input = {
		"IN_DB": in_db,
		"IN_SP": in_sp,
		"IN_EVENT": "SFC_SAP_MAPPING_SEARCH",
		"IN_DATA": "{'ACTION': 'SEARCH_ONE', 'SKUNO': '" + skuno + "'}",
	};
	call_api(data_input)
		.then((response) => {
			if (
				response.Message.substring(0, 2).toUpperCase() == "OK" &&
				response.Code == "1"
			) {
				let dataPackage = RemoveNull(response.Data);
				if (dataPackage.length > 0) {
					show_datagrid_sfc_sap_mapping(dataPackage, "#sfc_sap_mapping_show_data", script_input);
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


function search_rowid(rowid_input) {
	data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'SFC_SAP_MAPPING_SEARCH',
		'IN_DATA': '{"ACTION": "ROWID", "ITEM": "' + rowid_input + '"}'
	}
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				dataRow = RemoveNull(response.Data);
				if (dataRow.length > 0) {
					if (type == "insert") {
						$('#sfc_sap_mapping_skuno_i').val(dataRow[0].SKUNO);
						$('#sfc_sap_mapping_station_i').val(dataRow[0].SFCSTATION);
						$('#sfc_sap_mapping_station_code_i').val(dataRow[0].SAPSTATIONCODE);
					} else {
						$('#sfc_sap_mapping_skuno').val(dataRow[0].SKUNO);
						$('#sfc_sap_mapping_station').val(dataRow[0].SFCSTATION);
						$('#sfc_sap_mapping_station_code').val(dataRow[0].SAPSTATIONCODE);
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

function sap_mapping_insert() {
	data_input = {
		"IN_DB": in_db,
		"IN_SP": in_sp,
		"IN_EVENT": "SFC_SAP_MAPPING_INSERT",
		"IN_DATA": "{'EMP_NO': '" + sessionStorage.getItem("EMP_NO").trim() +
			"', 'SKUNO': '" + $("#sfc_sap_mapping_skuno_i").val().trim() +
			"', 'STATION': '" + $("#sfc_sap_mapping_station_i").val().trim() +
			"', 'STATION_CODE': '" + $("#sfc_sap_mapping_station_code_i").val().trim() +
			"', 'IP_CLIENT': '" + ip_client + "', 'LANGUAGE': '" + sessionStorage.getItem("LANGUAGE").trim() + "'}"
	}
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				textAreaInsert.textContent = response.Message;
                textAreaInsert.style.color = 'green';
				remove_old_add_new_table('sfc_sap_mapping_div_table', 'sfc_sap_mapping_show_data');
				search_all_sfc_sap_mapping();
			} else {
				textAreaInsert.textContent = response.Message;
                textAreaInsert.style.color = 'red';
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


function update_sfc_sap_mapping(rowid) {
	let data_input = {
		"IN_DB": in_db,
		"IN_SP": in_sp,
		"IN_EVENT": "SFC_SAP_MAPPING_UPDATE",
		"IN_DATA": "{'ROWID': '" + rowid +
			"','EMP_NO': '" + sessionStorage.getItem("EMP_NO").trim() +
			"', 'SKUNO': '" + $("#sfc_sap_mapping_skuno").val().trim() +
			"', 'STATION': '" + $("#sfc_sap_mapping_station").val().trim() +
			"', 'STATION_CODE': '" + $("#sfc_sap_mapping_station_code").val().trim() +
			"', 'IP_CLIENT': '" + ip_client + "'}"
	}
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				textAreaUpdate.textContent = response.Message;
                textAreaUpdate.style.color = 'green';
                remove_old_add_new_table('sfc_sap_mapping_div_table', 'sfc_sap_mapping_show_data');
				sfc_sap_mapping_search_one($("#sfc_sap_mapping_skuno").val().trim());
			} else {
				textAreaUpdate.textContent = response.Message;
                textAreaUpdate.style.color = 'red';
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
		'IN_EVENT': 'SFC_SAP_MAPPING_DELETE',
		"IN_DATA": "{'ROWID': '" + rowid +
			"','EMP_NO': '" + sessionStorage.getItem("EMP_NO").trim() +
			"', 'IP_CLIENT': '" + sessionStorage.getItem("IP_CLIENT").trim() + "'}"
	}
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				show_success("Message", "Delete Successful!", false);
				remove_old_add_new_table('sfc_sap_mapping_div_table', 'sfc_sap_mapping_show_data');
				search_all_sfc_sap_mapping();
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
				"IN_EVENT": "sfc_sap_mapping_INSERT",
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
			$('#sfc_sap_mapping_form_load').wrap('<form>').closest('form').get(0).reset();
			$('#sfc_sap_mapping_form_load').unwrap();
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

function show_datagrid_sfc_sap_mapping(dt, id_table, script) {
	/*-----Begin Add thead-----*/
	thead = '<thead><tr class="bg-primary">';
	$.each(dt[0], function (i, dt_thead) {
		if(i.toUpperCase() == "RADIO"){
			thead += '<th width = "30px"></th>';
		}
		else if(i.toUpperCase() == "NO"){
			thead += '<th width = "20px">' + i.toUpperCase() + '</th>';
		}else{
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
					'<li class="text-primary-600"><a href="#" data-val="' + val_data + '" data-toggle="modal" data-target="#sfc_sap_mapping_update_modal"><i class="icon-pencil7"></i></a></li>' +
					'<li class="text-danger-600"><a href="#" data-val="' + val_data + '" data-toggle="modal" data-target="#sfc_sap_mapping_delete_modal"><i class="icon-trash"></i></a></li>' +
					'</ul>' +
					'</td>';
			}
			else if (key == 'RADIO') {
				tbody += '<td class="text-center">' +
					'<input type="radio" data-val="' + val_data + '"   data-target="#sfc_sap_mapping_insert_modal" name="sfc_sap_mapping_action_radio" class="styled">' +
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

function get_rowid_sfc_sap_mapping() {
	//let radioInputs = document.querySelectorAll('input[type="radio"]');
	let radioInputs = document.getElementsByName('sfc_sap_mapping_action_radio');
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