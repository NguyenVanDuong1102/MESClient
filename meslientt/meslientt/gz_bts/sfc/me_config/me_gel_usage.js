let in_db = sessionStorage.getItem("DB_NAME");
let in_sp = "AP.ME_GEL_USAGE";
let type = "insert", dataRow, rowid;
let script_input = '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
	'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
	'<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
	'<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
	'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
	'<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';
$(function () {
	$('#me_gel_usage_function_name').html(function_name);
	search_all_me_gel_usage();
	$("#me_gel_usage_btn_search").click(function () {
		let strSkuno = document.getElementById('me_gel_usage_input_skuno').value.trim();
		if (strSkuno == "") {
			search_all_me_gel_usage();
		}
		else {
			remove_old_add_new_table('me_gel_usage_div_table', 'me_gel_usage_show_data');
			me_gel_usage_search_one(strSkuno);
		}
	});

	$("#me_gel_usage_input_skuno").keypress(function (event) {
		var keycode = event.keycode ? event.keycode : event.which;
		if (keycode == "13") {
			let strSkuno = document.getElementById('me_gel_usage_input_skuno').value.trim();
			if (strSkuno == "") {
				search_all_me_gel_usage();
			}
			else {
				remove_old_add_new_table('me_gel_usage_div_table', 'me_gel_usage_show_data');
				me_gel_usage_search_one(strSkuno);
			}
		}
	});
	

	$('#me_gel_usage_btn_save_insert').click(function () {
        if ($("#me_gel_usage_station_i").val().trim() == "'" || $("#me_gel_usage_station_i").val().trim() == '') {
			swal({
				title: "Message",
				text: "Please input station!",
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			$("#me_gel_usage_station_i").focus();
			return false;
		}

		if ($("#me_gel_usage_skuno_i").val().trim() == "'" || $("#me_gel_usage_skuno_i").val().trim() == '') {
			swal({
				title: "Message",
				text: "Please input Skuno!",
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			$("#me_gel_usage_skuno_i").focus();
			return false;
		}

        if ($("#me_gel_usage_gel_pn_i").val().trim() == "'" || $("#me_gel_usage_gel_pn_i").val().trim() == '') {
			swal({
				title: "Message",
				text: "Please input gel pn!",
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			$("#me_gel_usage_gel_pn_i").focus();
			return false;
		}
		
		if ($("#me_gel_usage_gel_usage_i").val().trim() == "'" || $("#me_gel_usage_gel_usage_i").val().trim() == '') {
			swal({
				title: "Message",
				text: "Please input gross weight!",
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			$("#me_gel_usage_gel_usage_i").focus();
			return false;
		}

        if ($("#me_gel_usage_tolerance_percentage_i").val().trim() == "'" || $("#me_gel_usage_tolerance_percentage_i").val().trim() == '') {
			swal({
				title: "Message",
				text: "Please input tolerance percentage!",
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			$("#me_gel_usage_tolerance_percentage_i").focus();
			return false;
		}
       
		me_gel_usage_insert();
		$('#me_gel_usage_insert_modal').modal('toggle');
	});

	$('#me_gel_usage_btn_cancel_insert').click(function () {
		$('#me_gel_usage_insert_modal').modal('toggle');
	});

	$('#me_gel_usage_btn_save_update').click(function () {
		update_me_gel_usage(rowid);
		$('#me_gel_usage_update_modal').modal('toggle');
	});


	$('#me_gel_usage_btn_confirm_delete').click(function () {
		me_gel_usage_delete_rowid(rowid);
		$('#me_gel_usage_delete_modal').modal('toggle');
	});

	/*--------------Load Modal-------------*/
	$('#me_gel_usage_insert_modal').on('show.bs.modal', function (event) {
		type = "insert";
		rowid = "";
		get_rowid_me_gel_usage();
		if (rowid != "" && rowid != undefined) {
			me_gel_usage_search_rowid(rowid);
		}
	});

	$('#me_gel_usage_update_modal').on('show.bs.modal', function (event) {
		type = "update";
		rowid = $(event.relatedTarget).data('val');
		me_gel_usage_search_rowid(rowid);
	});

	$('#me_gel_usage_delete_modal').on('show.bs.modal', function (event) {
		rowid = $(event.relatedTarget).data('val');
		//alert(rowid);
	});
	// /*------------End Load Modal------------*/
});

function search_all_me_gel_usage() {
	remove_old_add_new_table('me_gel_usage_div_table', 'me_gel_usage_show_data');
	data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'GEL_USAGE_SEARCH',
		'IN_DATA': '{"ACTION": "ALL"}'
	}
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				var dt = RemoveNull(response.Data);
				if (dt.length > 0) {
					show_datagrid_me_gel_usage(dt, '#me_gel_usage_show_data', script_input);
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

function me_gel_usage_search_one(skuno) {
	let data_input = {
		"IN_DB": in_db,
		"IN_SP": in_sp,
		"IN_EVENT": "GEL_USAGE_SEARCH",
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
					show_datagrid_me_gel_usage(dataPackage, "#me_gel_usage_show_data", script_input);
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


function me_gel_usage_search_rowid(rowid_input) {
	data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'GEL_USAGE_SEARCH',
		'IN_DATA': '{"ACTION": "ROWID", "ITEM": "' + rowid_input + '"}'
	}
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				dataRow = RemoveNull(response.Data);
				if (dataRow.length > 0) {
					if (type == "insert") {
						$('#me_gel_usage_skuno_i').val(dataRow[0].SKUNO);
                        $('#me_gel_usage_gel_pn_i').val(dataRow[0].GEL_PN);
						$('#me_gel_usage_gel_usage_i').val(dataRow[0].GEL_USAGE);
                        $('#me_gel_usage_tolerance_percentage_i').val(dataRow[0].TOLERANCE_PERCENTAGE);
					} else {
						$('#me_gel_usage_skuno').val(dataRow[0].SKUNO);
                        $('#me_gel_usage_gel_pn').val(dataRow[0].GEL_PN);
						$('#me_gel_usage_gel_usage').val(dataRow[0].GEL_USAGE);
                        $('#me_gel_usage_tolerance_percentage').val(dataRow[0].TOLERANCE_PERCENTAGE);
						$('#me_gel_usage_status').val(dataRow[0].STATUS);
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

function me_gel_usage_insert() {
	data_input = {
		"IN_DB": in_db,
		"IN_SP": in_sp,
		"IN_EVENT": "GEL_USAGE_INSERT",
		"IN_DATA": "{'EMP_NO': '" + sessionStorage.getItem("EMP_NO").trim() +
            "', 'STATION': '" + $("#me_gel_usage_station_i").val().trim() +
			"', 'SKUNO': '" + $("#me_gel_usage_skuno_i").val().trim() +
            "', 'GEL_PN': '" + $("#me_gel_usage_gel_pn_i").val().trim() +
			"', 'GEL_USAGE': '" + $("#me_gel_usage_gel_usage_i").val().trim() +
            "', 'TOLERANCE_PERCENTAGE': '" + $("#me_gel_usage_tolerance_percentage_i").val().trim() + 
			"', 'IP_CLIENT': '" + ip_client + 
            "', 'LANGUAGE': '" + sessionStorage.getItem("LANGUAGE").trim() + "'}"
	}
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				show_success("Message", "Add Successful!", false);
				remove_old_add_new_table('me_gel_usage_div_table', 'me_gel_usage_show_data');
				search_all_me_gel_usage();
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

function update_me_gel_usage(rowid_input) {
    if ($("#me_gel_usage_station").val() == "") {
        show_error("Error", "Please input station!");
		$("#me_gel_usage_station").focus();
		return false;
    }

    if ($("#me_gel_usage_skuno").val() == "") {
        show_error("Error", "Please input skuno!");
		$("#me_gel_usage_skuno").focus();
		return false;
    }
	if ($("#me_gel_usage_gel_pn").val() == "") {
        show_error("Error", "Please input ratio!");
		$("#me_gel_usage_gel_pn").focus();
		return false;
    }

	if ($("#me_gel_usage_status").val() == "") {
        show_error("Error", "Please input status!");
		$("#me_gel_usage_status").focus();
		return false;
    }

    if ($("#me_gel_usage_gel_usage").val() == "") {
        show_error("Error", "Please input gel usage!");
		$("#me_gel_usage_gel_usage").focus();
		return false;
    }

    if ($("#me_gel_usage_tolerance_percentage").val() == "") {
        show_error("Error", "Please input tolerance percentage!");
		$("#me_gel_usage_tolerance_percentage").focus();
		return false;
    }
	call_api_update_me_gel_usage(rowid_input);
}

function call_api_update_me_gel_usage(rowid) {
	let data_input = {
		"IN_DB": in_db,
		"IN_SP": in_sp,
		"IN_EVENT": "GEL_USAGE_UPDATE",
		"IN_DATA": "{'ROWID': '" + rowid +
			"','EMP_NO': '" + sessionStorage.getItem("EMP_NO").trim() +
            "', 'STATION': '" + $("#me_gel_usage_station").val().trim() +
			"', 'SKUNO': '" + $("#me_gel_usage_skuno").val().trim() +
            "', 'GEL_PN': '" + $("#me_gel_usage_gel_pn").val().trim() +
			"', 'GEL_USAGE': '" + $("#me_gel_usage_gel_usage").val().trim() +
            "', 'TOLERANCE_PERCENTAGE': '" + $("#me_gel_usage_tolerance_percentage").val().trim() +
			"', 'STATUS': '" + $("#me_gel_usage_status").val().trim() +
			"', 'IP_CLIENT': '" + ip_client + "'}"
	}
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				show_success("Message", "Update Successful!", false);
                remove_old_add_new_table('me_gel_usage_div_table', 'me_gel_usage_show_data');
				search_all_me_gel_usage();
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

function me_gel_usage_delete_rowid(rowid) {
	data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'GEL_USAGE_DELETE',
		"IN_DATA": "{'ROWID': '" + rowid +
			"','EMP_NO': '" + sessionStorage.getItem("EMP_NO").trim() +
			"', 'IP_CLIENT': '" + sessionStorage.getItem("IP_CLIENT").trim() + "'}"
	}
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				show_success("Message", "Delete Successful!", false);
				remove_old_add_new_table('me_gel_usage_div_table', 'me_gel_usage_show_data');
				search_all_me_gel_usage();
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

function show_datagrid_me_gel_usage(dt, id_table, script) {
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
					'<li class="text-primary-600"><a href="#" data-val="' + val_data + '" data-toggle="modal" data-target="#me_gel_usage_update_modal"><i class="icon-pencil7"></i></a></li>' +
					'<li class="text-danger-600"><a href="#" data-val="' + val_data + '" data-toggle="modal" data-target="#me_gel_usage_delete_modal"><i class="icon-trash"></i></a></li>' +
					'</ul>' +
					'</td>';
			}
			else if (key == 'RADIO') {
				tbody += '<td class="text-center">' +
					'<input type="radio" data-val="' + val_data + '"   data-target="#me_gel_usage_insert_modal" name="me_gel_usage_action_radio" class="styled">' +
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

function get_rowid_me_gel_usage() {
	//let radioInputs = document.querySelectorAll('input[type="radio"]');
	let radioInputs = document.getElementsByName('me_gel_usage_action_radio');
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