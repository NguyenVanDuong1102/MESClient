let in_db = sessionStorage.getItem("DB_NAME");
let in_sp = "AP.PE_GROSS_WEIGHT";
let type = "insert", dataRow, rowid;
let script_input = '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
	'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
	'<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
	'<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
	'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
	'<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';
$(function () {
	$('#pe_gross_weight_function_name').html(function_name);
	search_all_pe_gross_weight();

	//#region Search accessory package by skuno
	$("#pe_gross_weight_btn_search").click(function () {
		let strSkuno = document.getElementById('pe_gross_weight_input_skuno').value.trim();
		if (strSkuno == "") {
			//show_warning("Message", "Please input Route ID");
			search_all_pe_gross_weight();
		}
		else {
			// Remove old table and add new table on main window
			remove_old_add_new_table('pe_gross_weight_div_table', 'pe_gross_weight_show_data');
			pe_gross_weight_search_one(strSkuno);
		}
	});

	$("#pe_gross_weight_input_skuno").keypress(function (event) {
		var keycode = event.keycode ? event.keycode : event.which;
		if (keycode == "13") {
			let strSkuno = document.getElementById('pe_gross_weight_input_skuno').value.trim();
			if (strSkuno == "") {
				//show_warning("Message", "Please input Route ID");
				search_all_pe_gross_weight();
			}
			else {
				// Remove old table and add new table on main window
				remove_old_add_new_table('pe_gross_weight_div_table', 'pe_gross_weight_show_data');
				pe_gross_weight_search_one(strSkuno);
			}
		}
	});
	
 
    $('#gross_weight_input_excel').fileinput({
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
    $("#gross_weight_btn_import_excel").click(function () {
        var inputFile = document.getElementById("gross_weight_input_excel");
        var file = inputFile.files[0];
        gross_weight_import_excel(file);
    });

	$('#pe_gross_weight_expiry_day').on('input',function(){
		// Lấy giá trị số ngày từ input
        const daysInput = document.getElementById('pe_gross_weight_expiry_day');
		daysInput.value = daysInput.value.replace(/[^0-9]/g, ''); 
        let days = parseInt(daysInput.value) || 0; // Nếu không nhập, giá trị mặc định là 0
		
		// Giới hạn giá trị từ 0 đến 9999
        if (days > 9999) {
            days = 9999;
			$('#pe_gross_weight_expiry_day_i').val(9999);
        }

        // Tính toán ngày hết hạn
        const currentDate = new Date(); // Lấy ngày hiện tại
        currentDate.setDate(currentDate.getDate() + days); // Cộng thêm số ngày

        // Định dạng ngày hết hạn (YYYY-MM-DD HH:mm:ss)
        const expiryDate = currentDate.toISOString().slice(0, 19).replace('T', ' ');

        // Hiển thị ngày hết hạn trong input `expiry_time`
        const expiryTimeInput = document.getElementById('pe_gross_weight_expiry_time');
        expiryTimeInput.value = expiryDate;
	});
	$('#pe_gross_weight_expiry_day_i').on('input',function(){
		// Lấy giá trị số ngày từ input
        const daysInput = document.getElementById('pe_gross_weight_expiry_day_i');
		daysInput.value = daysInput.value.replace(/[^0-9]/g, ''); 
        let days = parseInt(daysInput.value) || 0; // Nếu không nhập, giá trị mặc định là 0
		
		// Giới hạn giá trị từ 0 đến 9999
        if (days > 9999) {
            days = 9999;
			$('#pe_gross_weight_expiry_day_i').val(9999);
        }
		

        // Tính toán ngày hết hạn
        const currentDate = new Date(); // Lấy ngày hiện tại
        currentDate.setDate(currentDate.getDate() + days); // Cộng thêm số ngày

        // Định dạng ngày hết hạn (YYYY-MM-DD HH:mm:ss)
        const expiryDate = currentDate.toISOString().slice(0, 19).replace('T', ' ');

        // Hiển thị ngày hết hạn trong input `expiry_time`
        const expiryTimeInput = document.getElementById('pe_gross_weight_expiry_time_i');
        expiryTimeInput.value = expiryDate;
	});

	$('#pe_gross_weight_btn_save_insert').click(function () {
		if ($("#pe_gross_weight_skuno_i").val().trim() == "'" || $("#pe_gross_weight_skuno_i").val().trim() == '') {
			swal({
				title: "Message",
				text: "Please input Skuno!",
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			$("#pe_gross_weight_skuno_i").focus();
			return false;
		}
		
		if ($("#pe_gross_weight_gross_weight_i").val().trim() == "'" || $("#pe_gross_weight_gross_weight_i").val().trim() == '') {
			swal({
				title: "Message",
				text: "Please input gross weight!",
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			$("#pe_gross_weight_gross_weight_i").focus();
			return false;
		}

        if ($("#pe_gross_weight_tolerance_percentage_i").val().trim() == "'" || $("#pe_gross_weight_tolerance_percentage_i").val().trim() == '') {
			swal({
				title: "Message",
				text: "Please input tolerance percentage!",
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			$("#pe_gross_weight_tolerance_percentage_i").focus();
			return false;
		}
        if ($("#pe_gross_weight_dimension_i").val().trim() == "'" || $("#pe_gross_weight_dimension_i").val().trim() == '') {
			swal({
				title: "Message",
				text: "Please input net weight!",
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			$("#pe_gross_weight_dimension_i").focus();
			return false;
		}
		pe_gross_weight_insert();
		$('#pe_gross_weight_insert_modal').modal('toggle');
	});

	$('#pe_gross_weight_btn_cancel_insert').click(function () {
		$('#pe_gross_weight_insert_modal').modal('toggle');
	});

	$('#pe_gross_weight_btn_save_update').click(function () {
		update_pe_gross_weight(rowid);
		$('#pe_gross_weight_update_modal').modal('toggle');
	});


	$('#pe_gross_weight_btn_confirm_delete').click(function () {
		pe_gross_weight_delete_rowid(rowid);
		$('#pe_gross_weight_delete_modal').modal('toggle');
	});

	/*--------------Load Modal-------------*/
	$('#pe_gross_weight_insert_modal').on('show.bs.modal', function (event) {
		type = "insert";
		rowid = "";
		get_rowid_pe_gross_weight();
		if (rowid != "" && rowid != undefined) {
			pe_gross_weight_search_rowid(rowid);
		}
	});

	$('#pe_gross_weight_update_modal').on('show.bs.modal', function (event) {
		type = "update";
		rowid = $(event.relatedTarget).data('val');
		pe_gross_weight_search_rowid(rowid);
	});

	$('#pe_gross_weight_delete_modal').on('show.bs.modal', function (event) {
		rowid = $(event.relatedTarget).data('val');
		//alert(rowid);
	});
	// /*------------End Load Modal------------*/
});

function search_all_pe_gross_weight() {
	remove_old_add_new_table('pe_gross_weight_div_table', 'pe_gross_weight_show_data');
	data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'GROSS_WEIGHT_SEARCH',
		'IN_DATA': '{"ACTION": "ALL"}'
	}
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				var dt = RemoveNull(response.Data);
				if (dt.length > 0) {

					show_datagrid_pe_gross_weight(dt, '#pe_gross_weight_show_data', script_input);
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

function pe_gross_weight_search_one(skuno) {
	let data_input = {
		"IN_DB": in_db,
		"IN_SP": in_sp,
		"IN_EVENT": "GROSS_WEIGHT_SEARCH",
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
					show_datagrid_pe_gross_weight(dataPackage, "#pe_gross_weight_show_data", script_input);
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


function pe_gross_weight_search_rowid(rowid_input) {
	data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'GROSS_WEIGHT_SEARCH',
		'IN_DATA': '{"ACTION": "ROWID", "ITEM": "' + rowid_input + '"}'
	}
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				dataRow = RemoveNull(response.Data);
				if (dataRow.length > 0) {
					if (type == "insert") {
						$('#pe_gross_weight_skuno_i').val(dataRow[0].SKUNO);
						$('#pe_gross_weight_gross_weight_i').val(dataRow[0].GROSS_WEIGHT);
                        $('#pe_gross_weight_tolerance_percentage_i').val(dataRow[0].TOLERANCE_PERCENTAGE);
                        $('#pe_gross_weight_dimension_i').val(dataRow[0].DIMENSION);
						$('#pe_gross_weight_expiry_day_i').val(dataRow[0].EXPIRED_DAY);
						$('#pe_gross_weight_expiry_time_i').val(dataRow[0].EXPIRED_TIME);
					} else {
						$('#pe_gross_weight_skuno').val(dataRow[0].SKUNO);
						$('#pe_gross_weight_gross_weight').val(dataRow[0].GROSS_WEIGHT);
                        $('#pe_gross_weight_tolerance_percentage').val(dataRow[0].TOLERANCE_PERCENTAGE);
                        $('#pe_gross_weight_dimension').val(dataRow[0].DIMENSION);
						$('#pe_gross_weight_expiry_day').val(dataRow[0].EXPIRED_DAY);
						$('#pe_gross_weight_expiry_time').val(dataRow[0].EXPIRED_TIME);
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

function pe_gross_weight_insert() {
	data_input = {
		"IN_DB": in_db,
		"IN_SP": in_sp,
		"IN_EVENT": "GROSS_WEIGHT_INSERT",
		"IN_DATA": "{'EMP_NO': '" + sessionStorage.getItem("EMP_NO").trim() +
			"', 'SKUNO': '" + $("#pe_gross_weight_skuno_i").val().trim() +
			"', 'GROSS_WEIGHT': '" + $("#pe_gross_weight_gross_weight_i").val().trim() +
            "', 'TOLERANCE_PERCENTAGE': '" + $("#pe_gross_weight_tolerance_percentage_i").val().trim() + 
            "', 'DIMENSION': '" + $("#pe_gross_weight_dimension_i").val().trim() +
			"','EXPIRED_DAY':'" + $("#pe_gross_weight_expiry_day_i").val().trim() +
			"', 'IP_CLIENT': '" + ip_client + "', 'LANGUAGE': '" + sessionStorage.getItem("LANGUAGE").trim() + "'}"
	}
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				show_success("Message", "Add Successful!", false);
				remove_old_add_new_table('pe_gross_weight_div_table', 'pe_gross_weight_show_data');
				search_all_pe_gross_weight();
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

function update_pe_gross_weight(rowid_input) {
    if ($("#pe_gross_weight_skuno").val() == "") {
        show_error("Error", "Please input skuno!");
		$("#pe_gross_weight_skuno_i").focus();
		return false;
    }
	
	call_api_update_pe_gross_weight(rowid_input);
}

function call_api_update_pe_gross_weight(rowid) {
	let data_input = {
		"IN_DB": in_db,
		"IN_SP": in_sp,
		"IN_EVENT": "GROSS_WEIGHT_UPDATE",
		"IN_DATA": "{'ROWID': '" + rowid +
			"','EMP_NO': '" + sessionStorage.getItem("EMP_NO").trim() +
			"', 'SKUNO': '" + $("#pe_gross_weight_skuno").val().trim() +
			"', 'GROSS_WEIGHT': '" + $("#pe_gross_weight_gross_weight").val().trim() +
            "', 'TOLERANCE_PERCENTAGE': '" + $("#pe_gross_weight_tolerance_percentage").val().trim() +
            "', 'DIMENSION': '" + $("#pe_gross_weight_dimension").val().trim() +
			"','EXPIRED_DAY':'" + $("#pe_gross_weight_expiry_day").val().trim() +
			"', 'IP_CLIENT': '" + ip_client + "'}"
	}
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				show_success("Message", "Update Successful!", false);
                remove_old_add_new_table('pe_gross_weight_div_table', 'pe_gross_weight_show_data');
				search_all_pe_gross_weight();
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

function pe_gross_weight_delete_rowid(rowid) {
	data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'GROSS_WEIGHT_DELETE',
		"IN_DATA": "{'ROWID': '" + rowid +
			"','EMP_NO': '" + sessionStorage.getItem("EMP_NO").trim() +
			"', 'IP_CLIENT': '" + sessionStorage.getItem("IP_CLIENT").trim() + "'}"
	}
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				show_success("Message", "Delete Successful!", false);
				remove_old_add_new_table('pe_gross_weight_div_table', 'pe_gross_weight_show_data');
				search_all_pe_gross_weight();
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

function show_datagrid_pe_gross_weight(dt, id_table, script) {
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
					'<li class="text-primary-600"><a href="#" data-val="' + val_data + '" data-toggle="modal" data-target="#pe_gross_weight_update_modal"><i class="icon-pencil7"></i></a></li>' +
					'<li class="text-danger-600"><a href="#" data-val="' + val_data + '" data-toggle="modal" data-target="#pe_gross_weight_delete_modal"><i class="icon-trash"></i></a></li>' +
					'</ul>' +
					'</td>';
			}
			else if (key == 'RADIO') {
				tbody += '<td class="text-center">' +
					'<input type="radio" data-val="' + val_data + '"   data-target="#pe_gross_weight_insert_modal" name="pe_gross_weight_action_radio" class="styled">' +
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

function get_rowid_pe_gross_weight() {
	//let radioInputs = document.querySelectorAll('input[type="radio"]');
	let radioInputs = document.getElementsByName('pe_gross_weight_action_radio');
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

async function gross_weight_import_excel(excelFile) {
    let check = false;//variable check status of file Excel
    const workbook = XLSX.read(await excelFile.arrayBuffer());
    const worksheet = workbook.Sheets["Sheet1"];
    const dt = XLSX.utils.sheet_to_json(worksheet);//get data from Excel into Json
    const col_names = Object.keys(dt[0]);//get column name from file Excel
    var count_fail = 0; var count_ok = 0;
    var dt_row_fail = "Rows fail: ";

    const request_Col = ['SKUNO', 'GROSS_WEIGHT', 'TOLERANCE_PERCENTAGE', 'DIMENSION','EXPIRED_DAY'];//array includes required column 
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
            if (dt[j].SKUNO.length <= 20 && dt[j].TOLERANCE_PERCENTAGE.length <= 3 && dt[j].DIMENSION.length <= 20 ) {
                data_input = {
                    'IN_DB': in_db,
                    'IN_SP': in_sp,
                    'IN_EVENT': 'GROSS_WEIGHT_INSERT',
                    'IN_DATA': "{'SKUNO':'" + dt[j].SKUNO + "'  " +
                        ",'GROSS_WEIGHT':'" + dt[j].GROSS_WEIGHT + "'  " +
                        ",'TOLERANCE_PERCENTAGE':'" + dt[j].TOLERANCE_PERCENTAGE.replace('%','') + "' " +
                        ",'DIMENSION':'" + dt[j].DIMENSION + "'   " +
						",'EXPIRED_DAY':'" + dt[j].EXPIRED_DAY + "'   " +
                        ",'EMP_NO':'" + sessionStorage.getItem("EMP_NO") + "' " +
                        ",'IP_CLIENT':'" + sessionStorage.getItem("IP_CLIENT") + "' " +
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
            show_success("Import from Excel file Successful!", "Insert ok: " + count_ok + "/" + dt.length);
            remove_old_add_new_table('barcode-control-div_table', 'barcode-control-show-data');
            search_all_pe_gross_weight();
        } else {
            show_warning("Import from Excel file Finished!", "Insert ok: " + count_ok + "/" + dt.length + "\nInsert fail: " + count_fail + "/" + dt.length + "\n" + dt_row_fail);
            $('#gross_weight_form_load').wrap('<form>').closest('form').get(0).reset();
            $('#gross_weight_form_load').unwrap();
            remove_old_add_new_table('barcode-control-div_table', 'barcode-control-show-data');
            search_all_pe_gross_weight();
        }
    }
    else {
        show_error("Error", "Some values of file are incorrect or empty, please check excel file");
    }
}