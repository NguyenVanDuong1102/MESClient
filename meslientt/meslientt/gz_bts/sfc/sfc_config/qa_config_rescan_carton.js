let in_db = sessionStorage.getItem("DB_NAME");
let in_sp = "AP.QA_CONFIG_RESCAN_CARTON";
let type = "insert", dataRow, rowid;
let script_input = '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
	'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
	'<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
	'<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
	'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
	'<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';
$(function () {
	$('#qa_config_rescan_carton_function_name').html(function_name);
	search_all_qa_config_rescan_carton();

	/*$('button').click(function () {
		//$("#delete_modal").closest(".modal").modal('hide');
		$('.modal').modal('hide');
	});*/

	//#region Search accessory package by skuno
	$("#qa_config_rescan_carton_btn_search").click(function () {
		let strSkuno = document.getElementById('qa_config_rescan_carton_input_skuno').value.trim();
		if (strSkuno == "") {
			//show_warning("Message", "Please input Route ID");
			search_all_qa_config_rescan_carton();
		}
		else {
			// Remove old table and add new table on main window
			remove_old_add_new_table('qa_config_rescan_carton_div_table', 'qa_config_rescan_carton_show_data');
			search_one_package(strSkuno);
		}
	});

	$("#qa_config_rescan_carton_input_skuno").keypress(function (event) {
		var keycode = event.keycode ? event.keycode : event.which;
		if (keycode == "13") {
			let strSkuno = document.getElementById('qa_config_rescan_carton_input_skuno').value.trim();
			if (strSkuno == "") {
				//show_warning("Message", "Please input Route ID");
				search_all_qa_config_rescan_carton();
			}
			else {
				// Remove old table and add new table on main window
				remove_old_add_new_table('qa_config_rescan_carton_div_table', 'qa_config_rescan_carton_show_data');
				search_one_package(strSkuno);
			}
		}
	});
	//#endregion Search accessory package by skuno

	$('#qa_config_rescan_carton_btn_save_insert').click(function () {
		if ($("#qa_config_rescan_carton_skuno_i").val().trim() == "'" || $("#qa_config_rescan_carton_skuno_i").val().trim() == '') {
			swal({
				title: "Message",
				text: "Please input Skuno!",
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			$("#qa_config_rescan_carton_skuno_i").focus();
			return false;
		}
	
		if ($("#qa_config_rescan_carton_qty_per_case_i").val().trim() == "'" || $("#qa_config_rescan_carton_qty_per_case_i").val().trim() == '') {
			swal({
				title: "Message",
				text: "Please input qty per case!",
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			$("#qa_config_rescan_carton_over_time_i").focus();
			return false;
		}
		insert_package();
		$('#qa_config_rescan_carton_insert_modal').modal('toggle');
	});

	$('#qa_config_rescan_carton_btn_cancel_insert').click(function () {
		$('#qa_config_rescan_carton_insert_modal').modal('toggle');
	});

	$('#qa_config_rescan_carton_btn_save_update').click(function () {
		update_qa_config_rescan_carton(rowid);
		$('#qa_config_rescan_carton_update_modal').modal('toggle');
	});

	// $('#btnCancelUpdate').click(function () {
	// 	$('#qa_config_rescan_carton_update_modal').modal('toggle');
	// });

	$('#qa_config_rescan_carton_btn_confirm_delete').click(function () {
		delete_rowid(rowid);
		$('#qa_config_rescan_carton_delete_modal').modal('toggle');
	});

	// $('#btnCancelDelete').click(function () {
	// 	$('#qa_config_rescan_carton_delete_modal').modal('toggle');
	// });

	/*--------------Load Modal-------------*/
	$('#qa_config_rescan_carton_insert_modal').on('show.bs.modal', function (event) {
		type = "insert";
		rowid = "";
		get_rowid_qa_config_rescan_carton();
		if (rowid != "" && rowid != undefined) {
			search_rowid(rowid);
		}
	});

	$('#qa_config_rescan_carton_update_modal').on('show.bs.modal', function (event) {
		type = "update";
		rowid = $(event.relatedTarget).data('val');
		search_rowid(rowid);
	});

	$('#qa_config_rescan_carton_delete_modal').on('show.bs.modal', function (event) {
		rowid = $(event.relatedTarget).data('val');
		//alert(rowid);
	});
	// /*------------End Load Modal------------*/
});

function search_all_qa_config_rescan_carton() {
	remove_old_add_new_table('qa_config_rescan_carton_div_table', 'qa_config_rescan_carton_show_data');
	data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'RESCAN_CARTON_SEARCH',
		'IN_DATA': '{"ACTION": "ALL"}'
	}
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				var dt = RemoveNull(response.Data);
				if (dt.length > 0) {

					show_datagrid_qa_config_rescan_carton(dt, '#qa_config_rescan_carton_show_data', script_input);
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

function search_one_package(skuno) {
	let data_input = {
		"IN_DB": in_db,
		"IN_SP": in_sp,
		"IN_EVENT": "RESCAN_CARTON_SEARCH",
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
					show_datagrid_qa_config_rescan_carton(dataPackage, "#qa_config_rescan_carton_show_data", script_input);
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
		'IN_EVENT': 'RESCAN_CARTON_SEARCH',
		'IN_DATA': '{"ACTION": "ROWID", "ITEM": "' + rowid_input + '"}'
	}
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				dataRow = RemoveNull(response.Data);
				if (dataRow.length > 0) {
					if (type == "insert") {
						$('#qa_config_rescan_carton_skuno_i').val(dataRow[0].SKUNO);
						$('#qa_config_rescan_carton_qty_per_case_i').val(dataRow[0].QTY_PER_CASE);
					} else {
						$('#qa_config_rescan_carton_skuno').val(dataRow[0].SKUNO);
						$('#qa_config_rescan_carton_qty_per_case').val(dataRow[0].QTY_PER_CASE);
						$('#qa_config_rescan_carton_status').val(dataRow[0].STATUS);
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

function insert_package() {
	data_input = {
		"IN_DB": in_db,
		"IN_SP": in_sp,
		"IN_EVENT": "RESCAN_CARTON_INSERT",
		"IN_DATA": "{'EMP_NO': '" + sessionStorage.getItem("EMP_NO").trim() +
			"', 'SKUNO': '" + $("#qa_config_rescan_carton_skuno_i").val().trim() +
			"', 'QTY_PER_CASE': '" + $("#qa_config_rescan_carton_qty_per_case_i").val().trim() +
			"', 'IP_CLIENT': '" + ip_client + "'}"
	}
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				show_success("Message", "Add Successful!", false);
				remove_old_add_new_table('qa_config_rescan_carton_div_table', 'qa_config_rescan_carton_show_data');
				search_all_qa_config_rescan_carton();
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

function update_qa_config_rescan_carton(rowid_input) {
    if ($("#qa_config_rescan_carton_skuno").val() == "") {

        show_error("Error", "Please input skuno!");
		$("#qa_config_rescan_carton_skuno_i").focus();
		return false;
    }
	if ($("#qa_config_rescan_carton_station").val() == "") {

        show_error("Error", "Please input station!");
		$("#qa_config_rescan_carton_station_i").focus();
		return false;
    }

	if ($("#qa_config_rescan_carton_over_time").val() == "") {

        show_error("Error", "Please input over time!");
		$("#qa_config_rescan_carton_over_time_i").focus();
		return false;
    }

	if ($("#qa_config_rescan_carton_status").val() == "") {

        show_error("Error", "Please input status!");
		$("#qa_config_rescan_carton_status_i").focus();
		return false;
    }
	call_api_update_qa_config_rescan_carton(rowid_input);
}

function call_api_update_qa_config_rescan_carton(rowid) {
	let data_input = {
		"IN_DB": in_db,
		"IN_SP": in_sp,
		"IN_EVENT": "RESCAN_CARTON_UPDATE",
		"IN_DATA": "{'ROWID': '" + rowid +
			"','EMP_NO': '" + sessionStorage.getItem("EMP_NO").trim() +
			"', 'SKUNO': '" + $("#qa_config_rescan_carton_skuno").val().trim() +
			"', 'QTY_PER_CASE': '" + $("#qa_config_rescan_carton_qty_per_case").val().trim() +
			"', 'STATUS': '" + $("#qa_config_rescan_carton_status").val().trim() +
			"', 'IP_CLIENT': '" + ip_client + "'}"
	}
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				show_success("Message", "Update Successful!", false);
				remove_old_add_new_table('qa_config_rescan_carton_div_table', 'qa_config_rescan_carton_show_data');
				search_all_qa_config_rescan_carton();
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

function delete_rowid(rowid) {
	data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'RESCAN_CARTON_DELETE',
		"IN_DATA": "{'ROWID': '" + rowid +
			"','EMP_NO': '" + sessionStorage.getItem("EMP_NO").trim() +
			"', 'IP_CLIENT': '" + sessionStorage.getItem("IP_CLIENT").trim() + "'}"
	}
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				show_success("Message", "Delete Successful!", false);
				remove_old_add_new_table('qa_config_rescan_carton_div_table', 'qa_config_rescan_carton_show_data');
				search_all_qa_config_rescan_carton();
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

function show_datagrid_qa_config_rescan_carton(dt, id_table, script) {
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
	console.log("abc");
	tbody = '<tbody>';
	$.each(dt, function (i, dt_tbody) {
		tbody += '<tr>';
		$.each(dt_tbody, function (key, val_data) {
			if (key == 'ACTION') {
				tbody += '<td>' +
					'<ul class="icons-list" style="text-align: center;">' +
					'<li class="text-primary-600"><a href="#" data-val="' + val_data + '" data-toggle="modal" data-target="#qa_config_rescan_carton_update_modal"><i class="icon-pencil7"></i></a></li>' +
					'<li class="text-danger-600"><a href="#" data-val="' + val_data + '" data-toggle="modal" data-target="#qa_config_rescan_carton_delete_modal"><i class="icon-trash"></i></a></li>' +
					'</ul>' +
					'</td>';
			}
			else if (key == 'RADIO') {
				tbody += '<td class="text-center">' +
					'<input type="radio" data-val="' + val_data + '"   data-target="#qa_config_rescan_carton_insert_modal" name="qa_config_rescan_carton_action_radio" class="styled">' +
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

function get_rowid_qa_config_rescan_carton() {
	//let radioInputs = document.querySelectorAll('input[type="radio"]');
	let radioInputs = document.getElementsByName('qa_config_rescan_carton_action_radio');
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