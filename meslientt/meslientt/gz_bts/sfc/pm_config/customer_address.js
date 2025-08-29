customer_address_in_db = sessionStorage.getItem("DB_NAME");
customer_address_in_sp = 'AP.CUSTOMER_ADDRESS';
type = "insert";
$(function () {
	$('#customer-address-function-name').html(function_name);
	customer_address_search_all();
	$("#customer-address-btn_search_binding").click(function () {
		// Let's search
		customer_address_search_one_binding();
	});
	$("#customer-address-ADDRESSID-s").keypress(function (event) {
		var keycode = event.keycode ? event.keycode : event.which;
		if (keycode == "13") {
			customer_address_search_one_binding();
		}
	});

	$("#customer-address-btn_import_excel").click(function () {
		var inputFile = document.getElementById("customer-address-input_excel");
		var file = inputFile.files[0];
		customer_address_import_excel(file);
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
	$('#customer-address-btnSaveInsert').click(function () {
		if ($("#customer-address-ADDRESSID-i").val().trim() == "'" || $("#customer-address-ADDRESSID-i").val().trim() == '') {
			swal({
				title: "Message",
				text: "Please input ADDRESSID!",
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			$("#customer-address-ADDRESSID-i").focus();
			return false;
		}
		customer_address_insert_new_customer_address();
		$('#customer-address-insert_modal').modal('toggle');
	});

	$('#customer-address-btnCancelInsert').click(function () {
		$('#customer-address-insert_modal').modal('toggle');
	});

	$('#customer-address-btnSaveUpdate').click(function () {
		customer_address_update_rowid(rowid);
		$('#customer-address-show-data-update-modal').modal('toggle');
	});

	$('#customer-address-btnCancelUpdate').click(function () {
		$('#customer-address-show-data-update-modal').modal('toggle');
	});

	$('#customer-address-btnConfirmDelete').click(function () {
		customer_address_delete_rowid(rowid);
		$('#customer-address-show-data-delete-modal').modal('toggle');
	});

	$('#customer-address-btnCancelDelete').click(function () {
		$('#customer-address-show-data-delete-modal').modal('toggle');
	});

	$('#customer-address-insert_modal').on('show.bs.modal', function (event) {
		type = "insert";
		customer_address_get_rowid();
		if (rowid != "") {
			customer_address_search_rowid(rowid);
		}
		else {
			$("#customer-address-ADDRESSID-i").val("");
			$("#customer-address-REFID-i").val("");
			$("#customer-address-ADDRESSNAME-i").val("");
			$("#customer-address-ADDRESS1-i").val("");
			$("#customer-address-ADDRESS2-i").val("");
			$("#customer-address-CITY-i").val("");
			$("#customer-address-COUNTY-i").val("");
			$("#customer-address-ADDRESSTYPE-i").val("");
			$("#customer-address-REF1-i").val("");
			$("#customer-address-REF2-i").val("");
			$("#customer-address-REF3-i").val("");
			$("#customer-address-REF4-i").val("");
			$("#customer-address-REF5-i").val("");
		}
	});

	$('#customer-address-show-data-update-modal').on('show.bs.modal', function (event) {
		type = "update";
		rowid = $(event.relatedTarget).data('val');
		customer_address_search_rowid(rowid);
		//alert(rowid);
	});

	$('#customer-address-show-data-delete-modal').on('show.bs.modal', function (event) {
		rowid = $(event.relatedTarget).data('val');
		//alert(rowid);
	});
	// /*------------End Load Modal------------*/
});

function customer_address_search_all() {
	data_input = {
		'IN_DB': customer_address_in_db,
		'IN_SP': customer_address_in_sp,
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
					show_datagrid(dt, '#customer-address-show-data', script_input);//				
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

function customer_address_search_one_binding() {
	data_input = {
		'IN_DB': customer_address_in_db,
		'IN_SP': customer_address_in_sp,
		'IN_EVENT': 'SEARCH_BINDING',
		'IN_DATA': "{'ADDRESSID':'" + $("#customer-address-ADDRESSID-s").val().trim() + "'}"
	}
	console.log(data_input);
	call_api(data_input)
		.then((response) => {
			if (response.Message.substring(0, 2).toUpperCase() == "OK" && response.Code == "1") {
				var dataBinding = RemoveNull(response.Data);
				if (dataBinding.length > 0) {
					remove_old_add_new_table('customer-address-div_table', 'customer-address-show-data');
					show_datagrid(dataBinding, "#customer-address-show-data", script_input);

				} else {
					customer_address_show_error("Message", "No data");
				}
			} else {
				customer_address_show_error("Call API Fail in SEARCH_BINDING", response.Message);
			}
		})
		.catch((error) => {
			customer_address_show_error("Call API Fail", error);
			console.error("Error during POST request:", error);
		});
}

function customer_address_search_rowid(rowid_input) {
	data_input = {
		'IN_DB': customer_address_in_db,
		'IN_SP': customer_address_in_sp,
		'IN_EVENT': 'ROWID',
		'IN_DATA': "{'ROWID':'" + rowid_input + "'}"
	}
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				var dt = RemoveNull(response.Data);
				if (dt.length > 0) {
					if (type == "insert") {
						$("#customer-address-ADDRESSID-i").val(dt[0].ADDRESSID);
						$("#customer-address-REFID-i").val(dt[0].REFID);
						$("#customer-address-ADDRESSNAME-i").val(dt[0].ADDRESSNAME);
						$("#customer-address-ADDRESS1-i").val(dt[0].ADDRESS1);
						$("#customer-address-ADDRESS2-i").val(dt[0].ADDRESS2);
						$("#customer-address-CITY-i").val(dt[0].CITY);
						$("#customer-address-COUNTY-i").val(dt[0].COUNTY);
						$("#customer-address-ADDRESSTYPE-i").val(dt[0].ADDRESSTYPE);
						$("#customer-address-REF1-i").val(dt[0].REF1);
						$("#customer-address-REF2-i").val(dt[0].REF2);
						$("#customer-address-REF3-i").val(dt[0].REF3);
						$("#customer-address-REF4-i").val(dt[0].REF4);
						$("#customer-address-REF5-i").val(dt[0].REF5);
					}
					else {
						$("#customer-address-ADDRESSID-u").val(dt[0].ADDRESSID);
						$("#customer-address-REFID-u").val(dt[0].REFID);
						$("#customer-address-ADDRESSNAME-u").val(dt[0].ADDRESSNAME);
						$("#customer-address-ADDRESS1-u").val(dt[0].ADDRESS1);
						$("#customer-address-ADDRESS2-u").val(dt[0].ADDRESS2);
						$("#customer-address-CITY-u").val(dt[0].CITY);
						$("#customer-address-COUNTY-u").val(dt[0].COUNTY);
						$("#customer-address-ADDRESSTYPE-u").val(dt[0].ADDRESSTYPE);
						$("#customer-address-REF1-u").val(dt[0].REF1);
						$("#customer-address-REF2-u").val(dt[0].REF2);
						$("#customer-address-REF3-u").val(dt[0].REF3);
						$("#customer-address-REF4-u").val(dt[0].REF4);
						$("#customer-address-REF5-u").val(dt[0].REF5);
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

function customer_address_insert_new_customer_address() {
	const currentTime = new Date();
	data_input = {
		'IN_DB': customer_address_in_db,
		'IN_SP': customer_address_in_sp,
		'IN_EVENT': 'ADD',
		'IN_DATA': "{'ACTION':'ADD'" +
			",'ADDRESSID':'" + $("#customer-address-ADDRESSID-i").val().trim() + "'" +
			",'REFID':'" + $("#customer-address-REFID-i").val().trim() + "'" +
			",'ADDRESSNAME':'" + $("#customer-address-ADDRESSNAME-i").val().trim() + "'" +
			",'ADDRESS1':'" + $("#customer-address-ADDRESS1-i").val().trim() + "'" +
			",'ADDRESS2':'" + $("#customer-address-ADDRESS2-i").val().trim() + "'" +
			",'CITY':'" + $("#customer-address-CITY-i").val().trim() + "'" +
			",'COUNTY':'" + $("#customer-address-COUNTY-i").val().trim() + "'" +
			",'ADDRESSTYPE':'" + $("#customer-address-ADDRESSTYPE-i").val().trim() + "'" +
			",'REF1':'" + $("#customer-address-REF1-i").val()+ "'" +
			",'REF2':'" + $("#customer-address-REF2-i").val()+ "'" +
			",'REF3':'" + $("#customer-address-REF3-i").val()+ "'" +
			",'REF4':'" + $("#customer-address-REF4-i").val()+ "'" +
			",'REF5':'" + $("#customer-address-REF5-i").val()+ "'" +
			",'LASTEDITDT':'" + currentTime.toLocaleString() + "' " +
			",'LASTEDITBY':'" + sessionStorage.getItem("EMP_NO") + "'" +
			",'IP_CLIENT':'" + sessionStorage.getItem("IP_CLIENT") + "'" +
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
						remove_old_add_new_table('customer-address-div_table', 'customer-address-show-data');
						customer_address_search_all();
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

function customer_address_update_rowid(rowid) {
	const currentTime = new Date();
	data_input = {
		'IN_DB': customer_address_in_db,
		'IN_SP': customer_address_in_sp,
		'IN_EVENT': 'MODIFY',
		'IN_DATA': "{'ACTION':'MODIFY'" +
			",'ROWID':'" + rowid + "'" +
			",'ADDRESSID':'" + $("#customer-address-ADDRESSID-u").val().trim() + "'" +
			",'REFID':'" + $("#customer-address-REFID-u").val().trim() + "'" +
			",'ADDRESSNAME':'" + $("#customer-address-ADDRESSNAME-u").val().trim() + "'" +
			",'ADDRESS1':'" + $("#customer-address-ADDRESS1-u").val().trim() + "'" +
			",'ADDRESS2':'" + $("#customer-address-ADDRESS2-u").val().trim() + "'" +
			",'CITY':'" + $("#customer-address-CITY-u").val().trim() + "'" +
			",'COUNTY':'" + $("#customer-address-COUNTY-u").val().trim() + "'" +
			",'ADDRESSTYPE':'" + $("#customer-address-ADDRESSTYPE-u").val()+ "'" +
			",'REF1':'" + $("#customer-address-REF1-u").val() + "'" +
			",'REF2':'" + $("#customer-address-REF2-u").val()+ "'" +
			",'REF3':'" + $("#customer-address-REF3-u").val()+ "'" +
			",'REF4':'" + $("#customer-address-REF4-u").val()+ "'" +
			",'REF5':'" + $("#customer-address-REF5-u").val()+ "'" +
			",'LASTEDITDT':'" + currentTime.toLocaleString() + "' " +
			",'LASTEDITBY':'" + sessionStorage.getItem("EMP_NO") + "'" +
			",'IP_CLIENT':'" + sessionStorage.getItem("IP_CLIENT") + "'}"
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
						remove_old_add_new_table('customer-address-div_table', 'customer-address-show-data');
						customer_address_search_all();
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

function customer_address_delete_rowid(rowid) {
	data_input = {
		'IN_DB': customer_address_in_db,
		'IN_SP': customer_address_in_sp,
		'IN_EVENT': 'DELETE',
		'IN_DATA': "{'ACTION':'DELETE','ROWID':'" + rowid + "', 'EMP_NO':'" + sessionStorage.getItem("EMP_NO") + "', 'IP_CLIENT':'" + sessionStorage.getItem("IP_CLIENT") + "'}"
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
						remove_old_add_new_table('customer-address-div_table', 'customer-address-show-data');
						customer_address_search_all();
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

async function customer_address_import_excel(excelFile) {
	let check = false;//variable check status of file Excel
	const workbook = XLSX.read(await excelFile.arrayBuffer());
	const worksheet = workbook.Sheets["Sheet1"];
	const dt = XLSX.utils.sheet_to_json(worksheet);//get data from Excel into Json
	const col_names = Object.keys(dt[0]);//get column name from file Excel
	var count_fail = 0; var count_ok = 0;
	var dt_row_fail = "Rows fail: ";
	const request_Col = ['ADDRESSID', 'REFID', 'ADDRESSNAME', 'ADDRESS1', 'ADDRESS2', 'CITY', 'COUNTY', 'ADDRESSTYPE', 'REF1', 'REF2', 'REF3', 'REF4', 'REF5'];//array includes required column
	console.log(request_Col.length)
	console.log(col_names.length)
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
			if (String(dt[j].ADDRESSID).length < 50 && String(dt[j].REFID).length < 200 && String(dt[j].ADDRESSNAME).length < 200
				&& String(dt[j].ADDRESS1).length <= 200 && String(dt[j].ADDRESS2).length < 200 && String(dt[j].CITY).length <= 200
				&& String(dt[j].COUNTY).length < 200 && String(dt[j].ADDRESSTYPE).length < 200 && String(dt[j].REF1).length < 200
				&& String(dt[j].REF2).length <= 200 && String(dt[j].REF3).length < 200 && String(dt[j].REF4).length <= 200 && String(dt[j].REF5).length <= 200) {
				console.log("vao if");
				const currentTime = new Date();
				data_input = {
					'IN_DB': customer_address_in_db,
					'IN_SP': customer_address_in_sp,
					'IN_EVENT': 'ADD',
					'IN_DATA': "{'ACTION':'ADD'" +
						",'ADDRESSID':'" + dt[j].ADDRESSID + "'" +
						",'REFID':'" + dt[j].REFID + "'" +
						",'ADDRESSNAME':'" + dt[j].ADDRESSNAME + "'" +
						",'ADDRESS1':'" + dt[j].ADDRESS1 + "'" +
						",'ADDRESS2':'" + dt[j].ADDRESS2 + "'" +
						",'CITY':'" + dt[j].CITY + "'" +
						",'COUNTY':'" + dt[j].COUNTY + "'" +
						",'ADDRESSTYPE':'" + dt[j].ADDRESSTYPE + "'" +
						",'REF1':'" + dt[j].REF1 + "'" +
						",'REF2':'" + dt[j].REF2 + "'" +
						",'REF3':'" + dt[j].REF3 + "'" +
						",'REF4':'" + dt[j].REF4 + "'" +
						",'REF5':'" + dt[j].REF5 + "'" +
						",'LASTEDITDT':'" + currentTime.toLocaleString() + "' " +
						",'LASTEDITBY':'" + sessionStorage.getItem("EMP_NO") + "'" +
						",'IP_CLIENT':'" + sessionStorage.getItem("IP_CLIENT") + "'}"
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
			else {
				count_fail += 1;
				var row_fail = j + 1;
				dt_row_fail += row_fail + ";";
			}

		}


		if (count_ok == dt.length) {
			customer_address_show_success("Import from Excel file Successful!", "Insert ok: " + count_ok + "/" + dt.length);
			remove_old_add_new_table('customer-address-div_table', 'customer-address-show-data');
			customer_address_search_all();
		} else {
			customer_address_show_warning("Import from Excel file Finished!", "Insert ok: " + count_ok + "/" + dt.length + "\nInsert fail: " + count_fail + "/" + dt.length + "\n" + dt_row_fail);
        	$('#customer-address-form_load').wrap('<form>').closest('form').get(0).reset();
			$('#customer-address-form_load').unwrap();
			remove_old_add_new_table('customer-address-div_table', 'customer-address-show-data');
			customer_address_search_all();
		}


	}

	else {
		customer_address_show_error("Error", "Some values of file are incorrect or empty, please check excel file");
	}
}
function customer_address_show_error(titile, text) {
	swal({
		title: titile,
		text: text,
		confirmButtonColor: "#EF5350",
		type: "error",
	});
}

function customer_address_show_success(titile, text) {
	swal(
		{
			title: titile,
			text: text,
			confirmButtonColor: "#66BB6A",
			type: "success",
		},
		function (willProceed) {
			if (willProceed) {
				remove_old_add_new_table('customer-address-div_table', 'customer-address-show-data');
				customer_address_search_all();
			} else {
			}
		}
	);
}

function customer_address_show_warning(titile, text) {
	swal({
		title: titile,
		text: text,
		type: "warning",
		confirmButtonColor: "#2196F3",
	});
}


function customer_address_get_rowid() {
	var radioInputs = document.querySelectorAll('#customer-address-show-data input[type="radio"]');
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
function customer_address_check_validate(id) {

	var checkvalidate = document.querySelectorAll(id + ' input[type="text"]');
	let dem = 0;
	console.log(checkvalidate);
	checkvalidate.forEach(function (input) {
		console.log(input.value);
		if (input.value === '') {
			dem += 1;

		}

	})
	if (dem > 0) {
		console.log(dem + "sai");
		return false;
	}
	else {
		console.log(dem + "dung");
		return true;
	}

}