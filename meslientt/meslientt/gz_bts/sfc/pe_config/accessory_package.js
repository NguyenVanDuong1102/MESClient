let in_db = sessionStorage.getItem("DB_NAME");
let in_sp = "AP.ACCESSORY_PACKAGE";
let type = "insert", dataRow, rowid;
let script_input = '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
	'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
	'<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
	'<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
	'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
	'<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';
$(function () {
	$('#accessory_package_function_name').html(function_name);
	search_all_accessory_package();

	/*$('button').click(function () {
		//$("#delete_modal").closest(".modal").modal('hide');
		$('.modal').modal('hide');
	});*/

	//#region Search accessory package by skuno
	$("#accessory_package_btn_search").click(function () {
		let strSkuno = document.getElementById('accessory_package_input_skuno').value.trim();
		if (strSkuno == "") {
			//show_warning("Message", "Please input Route ID");
			search_all_accessory_package();
		}
		else {
			// Remove old table and add new table on main window
			remove_old_add_new_table('accessory_package_div_table', 'accessory_package_show_data');
			search_one_package(strSkuno);
		}
	});

	$("#accessory_package_input_skuno").keypress(function (event) {
		var keycode = event.keycode ? event.keycode : event.which;
		if (keycode == "13") {
			let strSkuno = document.getElementById('accessory_package_input_skuno').value.trim();
			if (strSkuno == "") {
				//show_warning("Message", "Please input Route ID");
				search_all_accessory_package();
			}
			else {
				// Remove old table and add new table on main window
				remove_old_add_new_table('accessory_package_div_table', 'accessory_package_show_data');
				search_one_package(strSkuno);
			}
		}
	});
	//#endregion Search accessory package by skuno

	$('.accessory-package-file-input').fileinput({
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

	$("#accessory_package_btn_import_excel").click(function () {
		var inputFile = document.getElementById("accessory_package_input_excel");
		var file = inputFile.files[0];
		import_excel(file);
	});

	$('#accessory_package_btn_save_insert').click(function () {
		if ($("#accessroy_package_category_i").val().trim() == "'" || $("#accessroy_package_category_i").val().trim() == '') {
			swal({
				title: "Message",
				text: "Please input Category!",
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			$("#accessroy_package_category_i").focus();
			return false;
		}
		if ($("#accessory_package_skuno_i").val().trim() == "'" || $("#accessory_package_skuno_i").val().trim() == '') {
			swal({
				title: "Message",
				text: "Please input Skuno!",
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			$("#accessory_package_skuno_i").focus();
			return false;
		}
		if ($("#accessory_package_version_i").val().trim() == "'" || $("#accessory_package_version_i").val().trim() == '') {
			swal({
				title: "Message",
				text: "Please input Version!",
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			$("#accessory_package_version_i").focus();
			return false;
		}
		if ($("#accessory_package_kps_skuno_i").val().trim() == "'" || $("#accessory_package_kps_skuno_i").val().trim() == '') {
			swal({
				title: "Message",
				text: "Please input Kps_skuno!",
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			$("#accessory_package_kps_skuno_i").focus();
			return false;
		}
		if ($("#accessory_package_kps_version_i").val().trim() == "'" || $("#accessory_package_kps_version_i").val().trim() == '') {
			swal({
				title: "Message",
				text: "Please input Kps_version!",
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			$("#accessory_package_kps_version_i").focus();
			return false;
		}
		insert_package();
		$('#accessory_package_insert_modal').modal('toggle');
	});

	$('#accessory_package_btn_cancel_insert').click(function () {
		$('#accessory_package_insert_modal').modal('toggle');
	});

	$('#accessory_package_btn_save_update').click(function () {
		update_accessory_package(rowid);
		$('#accessory_package_update_modal').modal('toggle');
	});

	// $('#btnCancelUpdate').click(function () {
	// 	$('#accessory_package_update_modal').modal('toggle');
	// });

	$('#accessory_package_btn_confirm_delete').click(function () {
		delete_rowid(rowid);
		$('#accessory_package_delete_modal').modal('toggle');
	});

	// $('#btnCancelDelete').click(function () {
	// 	$('#accessory_package_delete_modal').modal('toggle');
	// });

	/*--------------Load Modal-------------*/
	$('#accessory_package_insert_modal').on('show.bs.modal', function (event) {
		type = "insert";
		rowid = "";
		get_rowid_accessory_package();
		if (rowid != "" && rowid != undefined) {
			search_rowid(rowid);
		}
	});

	$('#accessory_package_update_modal').on('show.bs.modal', function (event) {
		type = "update";
		rowid = $(event.relatedTarget).data('val');
		search_rowid(rowid);
	});

	$('#accessory_package_delete_modal').on('show.bs.modal', function (event) {
		rowid = $(event.relatedTarget).data('val');
		//alert(rowid);
	});
	// /*------------End Load Modal------------*/
});

function search_all_accessory_package() {
	remove_old_add_new_table('accessory_package_div_table', 'accessory_package_show_data');
	data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'ACCESSORY_PACKAGE_SEARCH',
		'IN_DATA': '{"ACTION": "ALL"}'
	}
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				var dt = RemoveNull(response.Data);
				if (dt.length > 0) {

					show_datagrid_accessory_package(dt, '#accessory_package_show_data', script_input);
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
		"IN_EVENT": "ACCESSORY_PACKAGE_SEARCH",
		"IN_DATA": "{'ACTION': 'SEARCH_ONE_PACKAGE', 'SKUNO': '" + skuno + "'}",
	};
	call_api(data_input)
		.then((response) => {
			if (
				response.Message.substring(0, 2).toUpperCase() == "OK" &&
				response.Code == "1"
			) {
				let dataPackage = RemoveNull(response.Data);
				if (dataPackage.length > 0) {
					show_datagrid_accessory_package(dataPackage, "#accessory_package_show_data", script_input);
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
		'IN_EVENT': 'ACCESSORY_PACKAGE_SEARCH',
		'IN_DATA': '{"ACTION": "ROWID", "ITEM": "' + rowid_input + '"}'
	}
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				dataRow = RemoveNull(response.Data);
				if (dataRow.length > 0) {
					if (type == "insert") {
						$('#accessroy_package_category_i').val(dataRow[0].CATEGORY);
						$('#accessory_package_skuno_i').val(dataRow[0].SKUNO);
						$('#accessory_package_version_i').val(dataRow[0].VERSION);
						$('#accessory_package_kps_skuno_i').val(dataRow[0].KPS_SKUNO);
						$('#accessory_package_kps_version_i').val(dataRow[0].KPS_VERSION);
						$('#accessory_package_param1_i').val(dataRow[0].PARAM1);
					} else {
						$('#accessroy_package_category').val(dataRow[0].CATEGORY);
						$('#accessory_package_skuno').val(dataRow[0].SKUNO);
						$('#accessory_package_version').val(dataRow[0].VERSION);
						$('#accessory_package_kps_skuno').val(dataRow[0].KPS_SKUNO);
						$('#accessory_package_kps_version').val(dataRow[0].KPS_VERSION);
						$('#accessory_package_param1').val(dataRow[0].PARAM1);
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
		"IN_EVENT": "ACCESSORY_PACKAGE_INSERT",
		"IN_DATA": "{'EMP_NO': '" + sessionStorage.getItem("EMP_NO").trim() +
			"', 'CATEGORY': '" + $("#accessroy_package_category_i").val().trim() +
			"', 'SKUNO': '" + $("#accessory_package_skuno_i").val().trim() +
			"', 'VERSION': '" + $("#accessory_package_version_i").val().trim() +
			"', 'KPS_SKUNO': '" + $("#accessory_package_kps_skuno_i").val().trim() +
			"', 'KPS_VERSION': '" + $("#accessory_package_kps_version_i").val().trim() +
			"', 'PARAM1': '" + $("#accessory_package_param1_i").val().trim() +
			"', 'IP_CLIENT': '" + ip_client + "','LANGUAGE': '"+sessionStorage.getItem("LANGUAGE")+"'}"
	}
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				show_success("Message", "Add Successful!", false);
				remove_old_add_new_table('accessory_package_div_table', 'accessory_package_show_data');
				search_all_accessory_package();
			} else {
				swal({
					title: "Message",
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

function update_accessory_package(rowid_input) {
    if ($("#accessroy_package_category").val() == "" || $("#accessory_package_skuno").val() == "" || $("#accessory_package_kps_skuno").val() == "" 
    ) {

        show_error("Error", "Some data is invalid or empty!");
    }
    else if ($("#accessroy_package_category").val() != dataRow[0].CATEGORY || $("#accessory_package_skuno").val() != dataRow[0].SKUNO || $("#accessory_package_kps_skuno").val() != dataRow[0].KPS_SKUNO) {
        // Check dup data
        let data_input = {
            "IN_DB": in_db,
            "IN_SP": in_sp,
            "IN_EVENT": "CHECK_DUP",
            "IN_DATA": "{'CATEGORY': '" + $("#accessroy_package_category").val().trim() +
                "', 'SKUNO': '" + $("#accessory_package_skuno").val().trim() +
                "', 'KPS_SKUNO': '" + $("#accessory_package_kps_skuno").val().trim() +
                "', 'LANGUAGE': '"+sessionStorage.getItem("LANGUAGE")+"'}"
        };
        call_api(data_input)
            .then(response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                    //update
                    call_api_update_accessory_package(rowid_input);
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
        call_api_update_accessory_package(rowid_input);
    }
}

function call_api_update_accessory_package(rowid) {
	let data_input = {
		"IN_DB": in_db,
		"IN_SP": in_sp,
		"IN_EVENT": "ACCESSORY_PACKAGE_UPDATE",
		"IN_DATA": "{'ROWID': '" + rowid +
			"','EMP_NO': '" + sessionStorage.getItem("EMP_NO").trim() +
			"', 'CATEGORY': '" + $("#accessroy_package_category").val().trim() +
			"', 'SKUNO': '" + $("#accessory_package_skuno").val().trim() +
			"', 'VERSION': '" + $("#accessory_package_version").val().trim() +
			"', 'KPS_SKUNO': '" + $("#accessory_package_kps_skuno").val().trim() +
			"', 'KPS_VERSION': '" + $("#accessory_package_kps_version").val().trim() +
			"', 'PARAM1': '" + $("#accessory_package_param1").val().trim() +
			"', 'IP_CLIENT': '" + ip_client + "'}"
	}
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				show_success("Message", "Update Successful!", false);
				remove_old_add_new_table('accessory_package_div_table', 'accessory_package_show_data');
				search_one_package($("#accessory_package_skuno").val().trim());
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
		'IN_EVENT': 'ACCESSORY_PACKAGE_DELETE',
		"IN_DATA": "{'ROWID': '" + rowid +
			"','EMP_NO': '" + sessionStorage.getItem("EMP_NO").trim() +
			"', 'IP_CLIENT': '" + sessionStorage.getItem("IP_CLIENT").trim() + "'}"
	}
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				show_success("Message", "Delete Successful!", false);
				remove_old_add_new_table('accessory_package_div_table', 'accessory_package_show_data');
				search_all_accessory_package();
			} else {
				swal({
					title: "Message",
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
				"IN_EVENT": "ACCESSORY_PACKAGE_INSERT",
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
			$('#accessory_package_form_load').wrap('<form>').closest('form').get(0).reset();
			$('#accessory_package_form_load').unwrap();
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

function show_datagrid_accessory_package(dt, id_table, script) {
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
					'<li class="text-primary-600"><a href="#" data-val="' + val_data + '" data-toggle="modal" data-target="#accessory_package_update_modal"><i class="icon-pencil7"></i></a></li>' +
					'<li class="text-danger-600"><a href="#" data-val="' + val_data + '" data-toggle="modal" data-target="#accessory_package_delete_modal"><i class="icon-trash"></i></a></li>' +
					'</ul>' +
					'</td>';
			}
			else if (key == 'RADIO') {
				tbody += '<td class="text-center">' +
					'<input type="radio" data-val="' + val_data + '"   data-target="#accessory_package_insert_modal" name="accessory_package_action_radio" class="styled">' +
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

function get_rowid_accessory_package() {
	let radioInputs = document.getElementsByName('accessory_package_action_radio');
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