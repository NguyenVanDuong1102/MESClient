let in_db = sessionStorage.getItem("DB_NAME");
let in_sp = "AP.PE_CONFIRM_MPFF";
let type = "insert", dataRow, rowid;
let countSellect = 0;
var listSN = new Array();
let script_input = '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
	'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
	'<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
	'<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
	'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
	'<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';
$(document).ready(function () {
	$('#pe_confirm_mpff_function_name').html(function_name);
	console.log("abc");
	search_all_pe_confirm_mpff();

	$("#pe_confirm_mpff_btn_confirm").click(function () {
		countSellect = 0;
		listSN = [];
		pe_confirm_mpff2();
	});

	$(document).on('change', '#sellect-all', function () {
		if ($(this).is(":checked")) {
			$("#pe_confirm_mpff_div_table .checkbox").prop("checked", true);
		} else {
			$("#pe_confirm_mpff_div_table .checkbox").prop("checked", false);
		}
	});
});

async function pe_confirm_mpff2() {
	let checkboxes = document.getElementsByName('pe_confirm_mpff_checkbox');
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
	} else {
		data_input = {
			'IN_DB': in_db,
			'IN_SP': in_sp,
			'IN_EVENT': 'CONFIRM_MPFF2',
			'IN_DATA': "{'EMP_NO' : '" + sessionStorage.getItem("EMP_NO").trim() + "', 'LIST_SN': '" + listSN.toString() + "'}"
		}
		await call_api(data_input)
			.then(response => {
				if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
					remove_old_add_new_table('pe_confirm_mpff_div_table', 'pe_confirm_mpff_show_data');
					show_success("Message", "Confirm MPFF2 OK! " + countSellect + " SN", false)
					var dt = RemoveNull(response.Data);
					if (dt.length > 0) {
						show_datagrid_pe_confirm_mpff(dt, '#pe_confirm_mpff_show_data', script_input);
					}
				} else {
					show_error("Error", response.Message);
					return;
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

}

function search_all_pe_confirm_mpff() {
	data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'SEARCH_CONFIRM_MPFF2',
		'IN_DATA': 'NO NEED'
	}
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				var dt = RemoveNull(response.Data);
				if (dt.length > 0) {
					show_datagrid_pe_confirm_mpff(dt, '#pe_confirm_mpff_show_data', script_input);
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

function show_datagrid_pe_confirm_mpff(dt, id_table, script) {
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
					'<li class="text-primary-600"><a href="#" data-val="' + val_data + '" data-toggle="modal" data-target="#pe_confirm_mpff_update_modal"><i class="icon-pencil7"></i></a></li>' +
					'<li class="text-danger-600"><a href="#" data-val="' + val_data + '" data-toggle="modal" data-target="#pe_confirm_mpff_delete_modal"><i class="icon-trash"></i></a></li>' +
					'</ul>' +
					'</td>';
			}
			else if (key == 'RADIO') {
				tbody += '<td class="text-center">' +
					'<input type="radio" data-val="' + val_data + '"   data-target="#pe_confirm_mpff_insert_modal" name="pe_confirm_mpff_action_radio" class="styled">' +
					'</td>';
			}
			else if (key.trim().toUpperCase() == 'CHECKBOX') {
				tbody += '<td class="text-center">' +
					'<input type="checkbox" class="checkbox" data-val="' + val_data + '" name="pe_confirm_mpff_checkbox">' +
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
