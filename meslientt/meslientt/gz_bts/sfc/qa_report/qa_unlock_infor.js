let in_db = sessionStorage.getItem("DB_NAME");
let in_sp = "AP.QA_UNLOCK_INFOR";
let type = "insert", dataRow, rowid;
let script_input = '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
	'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
	'<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
	'<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
	'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
	'<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';
$(function () {
	$('#qa_unlock_infor_function_name').html(function_name);
	console.log("abc");
	search_all_qa_unlock_infor();

	/*$('button').click(function () {
		//$("#delete_modal").closest(".modal").modal('hide');
		$('.modal').modal('hide');
	});*/

	//#region Search accessory package by skuno
	$("#qa_unlock_infor_btn_search").click( function () {
		let strSn = document.getElementById('qa_unlock_infor_input_sn').value.trim();
        let strCtrNo = document.getElementById('qa_unlock_infor_input_ctrno').value.trim();
        let strSkuno = document.getElementById('qa_unlock_infor_input_skuno').value.trim();
		if (strSn != "") {
			remove_old_add_new_table('qa_unlock_infor_div_table', 'qa_unlock_infor_show_data');
			search_by_sn(strSn);
		}
		else if (strCtrNo != "") {
            remove_old_add_new_table('qa_unlock_infor_div_table', 'qa_unlock_infor_show_data');
			search_by_ctrno(strCtrNo);
		}
        else if (strSkuno != "") {
            remove_old_add_new_table('qa_unlock_infor_div_table', 'qa_unlock_infor_show_data');
			search_by_skuno(strSkuno);
        }
        else{
            remove_old_add_new_table('qa_unlock_infor_div_table', 'qa_unlock_infor_show_data');
			search_all_qa_unlock_infor();
        }
	});


	// /*------------End Load Modal------------*/
});

function search_all_qa_unlock_infor() {
	remove_old_add_new_table('qa_unlock_infor_div_table', 'qa_unlock_infor_show_data');
	data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'UNLOCK_INFOR_SEARCH',
		'IN_DATA': '{"ACTION": "ALL"}'
	}
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				var dt = RemoveNull(response.Data);
				if (dt.length > 0) {

					show_datagrid(dt, '#qa_unlock_infor_show_data', script_input);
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

 function search_by_sn(sn) {
	let data_input = {
		"IN_DB": in_db,
		"IN_SP": in_sp,
		"IN_EVENT": "UNLOCK_INFOR_SEARCH",
		"IN_DATA": "{'ACTION': 'SEARCH_BY_SN', 'SN': '" + sn + "'}",
	};
	 call_api(data_input)
		.then((response) => {
			if (
				response.Message.substring(0, 2).toUpperCase() == "OK" &&
				response.Code == "1"
			) {
				let dataPackage = RemoveNull(response.Data);
				if (dataPackage.length > 0) {
					show_datagrid(dataPackage, "#qa_unlock_infor_show_data", script_input);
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

function search_by_ctrno(CTRNO) {
	let data_input = {
		"IN_DB": in_db,
		"IN_SP": in_sp,
		"IN_EVENT": "UNLOCK_INFOR_SEARCH",
		"IN_DATA": "{'ACTION': 'SEARCH_BY_CTRNO', 'CTRNO': '" + CTRNO + "'}",
	};
	 call_api(data_input)
		.then((response) => {
			if (
				response.Message.substring(0, 2).toUpperCase() == "OK" &&
				response.Code == "1"
			) {
				let dataPackage = RemoveNull(response.Data);
				if (dataPackage.length > 0) {
					show_datagrid(dataPackage, "#qa_unlock_infor_show_data", script_input);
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

function search_by_skuno(skuno) {
	let data_input = {
		"IN_DB": in_db,
		"IN_SP": in_sp,
		"IN_EVENT": "UNLOCK_INFOR_SEARCH",
		"IN_DATA": "{'ACTION': 'SEARCH_BY_SKUNO', 'SKUNO': '" + skuno + "'}",
	};
	 call_api(data_input)
		.then((response) => {
			if (
				response.Message.substring(0, 2).toUpperCase() == "OK" &&
				response.Code == "1"
			) {
				let dataPackage = RemoveNull(response.Data);
				if (dataPackage.length > 0) {
					show_datagrid(dataPackage, "#qa_unlock_infor_show_data", script_input);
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

