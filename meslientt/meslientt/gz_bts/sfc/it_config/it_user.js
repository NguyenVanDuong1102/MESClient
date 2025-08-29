let in_db = sessionStorage.getItem("DB_NAME");
let in_sp = "AP.IT_USER";
let dt1, userPerID, rowid, permissionName = "";
let allUser, listInsertPer = new Array(), listDeletePer = new Array();
let permission_table = '', selectedUser = new Array();
let script_input = '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
	'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
	'<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
	'<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
	'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
	'<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';
let btnApproval = document.getElementById('user_manage_btn_approval'),
	btnReject = document.getElementById('user_manage_btn_reject'),
	showDiv = -2;
const privilegeTableHead = [
	{ data: 'ACTION' },
	{ data: 'MENU_CODE' },
	{ data: 'MENU_GROUP' },
	{ data: 'MENU_NAME' },
	{ data: 'DESCRIPTION' },
	{ data: 'MENU_LEVEL' },
	{ data: 'MENU_SORT' }
];
let dataTablePer;
$(function () {
	$('#user_manage_function_name').html(function_name);
	search_all_user();

	$('#user_manage_btn-save_insert').click(function () {
		insert_user_manage();
	});

	$('#user_manage_update_modal').on('show.bs.modal', function (event) {
		rowid = $(event.relatedTarget).data('val');
		user_manage_search_rowid(rowid);
	});

	$('#user_manage_btn_save_update').click(function () {
		update_user_manage();
	})

	$('#user_manage_delete_modal').on('show.bs.modal', function (event) {
		rowid = $(event.relatedTarget).data('val');
	});

	$('#user_manage_btn_confirm_delete').click(function () {
		delete_user_manage(rowid);
	});

	$('#user_manage_permission_modal').on('show.bs.modal', function (event) {
		userPerID = $(event.relatedTarget).data('val');
		search_all_permission(userPerID);
	});

	$('#user_manage_permission_modal').on('hide.bs.modal', function (event) {
		listInsertPer = [];
		listDeletePer = [];
	})

	$('#user_manage_btn_save_per').click(function () {
		edit_user_permission(dt1, userPerID);
	});

	//**? When click btn Save Copy in Copy Permission Modal */
	$("#user_manage_btn_save_copy").click(function () {

		if ($('#user_manage_cbb_mes_privilege').prop("checked")) {
			permission_table = 'SFIS1.C_MES_PRIVILEGE';
		} else if ($('#user_manage_cbb_allparts').prop("checked")) {
			permission_table = 'MES1.C_AP_CONFIG@BTSGZAPS';
		} else {
			permission_table = 'EPERMISSION';
		}
		copy_permission(permission_table)
	});

	//When click icon Confirm new account
	// $("#user_manage_btn_confirm_account").click(function () {
	// 	showDiv = ~showDiv;

	// 	if (showDiv === 1) {
	// 		seach_new_account_user_manage();
	// 	}
	// 	else {
	// 		let tdConfirm = document.getElementById('user_manage_div_confirm');
	// 		tdConfirm.style.display = 'none';
	// 		search_all_user();
	// 	}
	// });

	// Click btn Approval
	$("#user_manage_btn_approval").click(function () {
		approval_user_manage();
	});

	// Click btn Reject
	$("#user_manage_btn_reject").click(function () {
		selectedUser = get_selected_user_manage();
		if (selectedUser.length === 0) {
			show_warning("Warning", "Please select at least one account");
		}
		else {
			$("#user_manage_reject_modal").modal('toggle');
		}
	});

	// Click btn Confirm Reject
	$("#user_manage_btn_confirm_reject").click(function () {
		reject_user_manage();
	});


	$('#user_manage_form_insert').validate({
		errorClass: 'validation-error-label',
		successClass: 'validation-valid-label',
		highlight: function (element, errorClass) {
			$(element).removeClass(errorClass);
		},
		unhighlight: function (element, errorClass) {
			$(element).removeClass(errorClass);
		},
		validClass: "validation-valid-label",
		success: function (label) {
			label.addClass("validation-valid-label").text("Success.")
		},
		rules: {
			basic: {
				minlength: 1
			},
			password: {
				minlength: 6
			},
			email: {
				email: true,
				minlength: 1
			}
		},
		messages: {
			custom: {
				required: "This is a custom error message",
			},
			agree: "Please accept our policy"
		}
	});


})

async function search_all_user() {
	let data_input = {
		"IN_DB": in_db,
		"IN_SP": in_sp,
		"IN_EVENT": "USER_MANAGE_SEARCH",
		"IN_DATA": "{'ACTION': 'ALL'}"
	}
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				allUser = RemoveNull(response.Data);
				if (allUser.length > 0) {
					/*'<script type="text/javascript" src="assets/js/core/app.js"></script>' +*/
					remove_old_add_new_table('user_manage_div_table', 'user_manage_show_data');
					show_datagrid_user(allUser, '#user_manage_show_data', script_input);
				}
				else {
					show_error("Message", "No data.");
				}
			} else {
				show_error("Call API Fail", response.Message);
			}
		})
		.catch(error => {
			show_error("Call API Fail", error);
			console.error('Error during POST request:', error);
		});
}

function user_manage_search_rowid(rowid_input) {
	let data_input = {
		"IN_DB": in_db,
		"IN_SP": in_sp,
		"IN_EVENT": "USER_MANAGE_SEARCH",
		"IN_DATA": "{'ACTION': 'ROWID', 'ITEM': '" + rowid_input + "'}"
	}
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				let dt = RemoveNull(response.Data);
				if (dt.length > 0) {
					$('#user_manage_logon_name').val(dt[0].EMP_NO);
					$('#user_manage_user_name').val(dt[0].EMP_NAME);
					$('#user_manage_disabled').val(dt[0].LOCK_STATUS);
					$('#user_manage_email').val(dt[0].EMAIL);
					$('#user_manage_department').val(dt[0].DPT_NAME);
				}
				else {
					show_error("Message", "RES_TABLE no data return.");
				}
			} else {
				show_error("Call API Fail", response.Message);
			}
		})
		.catch(error => {
			show_error("Call API Fail", error);
			console.error('Error during POST request:', error);
		});
}

function insert_user_manage() {
	const resultCHeck = check_data_input('user_manage_form_insert');
	if (resultCHeck.STATUS === 0) {
		show_error('Error', resultCHeck.MESSAGE);
	}
	else {
		let data_input = {
			"IN_DB": in_db,
			"IN_SP": in_sp,
			"IN_EVENT": "USER_MANAGE_INSERT",
			"IN_DATA": "{'EMP_NO': '" + sessionStorage.getItem("EMP_NO").trim() +
				"', 'IP_CLIENT': '" + sessionStorage.getItem("IP_CLIENT").trim() +
				"', 'LOGON_NAME': '" + $("#user_manage_logon_name_i").val().trim() +
				"', 'PASSWORD': '" + $("#user_manage_password_i").val().trim() +
				"', 'USER_NAME': '" + $("#user_manage_user_name_i").val().trim() +
				"', 'EMAIL': '" + $("#user_manage_email_i").val().trim() +
				"', 'DEPARTMENT': '" + $("#user_manage_department_i").val().trim() +
				"'}"
		};
		call_api(data_input)
			.then(response => {
				if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
					show_success("Message!", "Add new user success!", false);
					$('#user_manage_insert_modal').modal('toggle');
					reload_user_manage();
				} else {
					show_error("Call API Fail", response.Message);
				}
			})
			.catch(error => {
				show_error("Call API Fail", error);
				console.error('Error during POST request:', error);
			});
	}

}

function delete_user_manage(rowid) {
	let data_input = {
		"IN_DB": in_db,
		"IN_SP": in_sp,
		"IN_EVENT": "USER_MANAGE_DELETE",
		"IN_DATA": "{'ROWID': '" + rowid +
			"', 'EMP_NO': '" + sessionStorage.getItem("EMP_NO").trim() +
			"', 'IP_CLIENT': '" + sessionStorage.getItem("IP_CLIENT").trim() + "'}"
	}
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				show_success("Message", "Delete user success", false);
				reload_user_manage();
			} else {
				show_error("Call API Fail", response.Message);
			}
		})
		.catch(error => {
			show_error("Call API Fail", error);
			console.error('Error during POST request:', error);
		});
}

function update_user_manage() {
	const resultCHeck = check_data_input('user_manage_form_update');
	if (resultCHeck.STATUS === 0) {
		show_error('Error', resultCHeck.MESSAGE);
	}
	else {
		let data_input = {
			"IN_DB": in_db,
			"IN_SP": in_sp,
			"IN_EVENT": "USER_MANAGE_UPDATE",
			"IN_DATA": "{'ROWID': '" + rowid +
				"', 'EMP_NO': '" + sessionStorage.getItem("EMP_NO").trim() +
				"', 'IP_CLIENT': '" + sessionStorage.getItem("IP_CLIENT").trim() +
				"', 'LOGON_NAME': '" + $("#user_manage_logon_name").val().trim() +
				"', 'USER_NAME': '" + $("#user_manage_user_name").val().trim() +
				"', 'DISABLED': '" + $('#user_manage_disabled').val().trim() +
				"', 'EMAIL': '" + $("#user_manage_email").val().trim() +
				"', 'DEPARTMENT': '" + $("#user_manage_department").val().trim() +
				"'}"
		};
		call_api(data_input)
			.then(response => {
				if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
					show_success("Message", "Update user success", false);
					$('#user_manage_update_modal').modal('toggle');
					reload_user_manage();
				} else {
					show_error("Call API Fail", response.Message);
				}
			})
			.catch(error => {
				show_error("Call API Fail", error);
				console.error('Error during POST request:', error);
			});
	}
}

function show_datagrid_user(dt, id_table, script) {
	$(id_table).addClass("datatable-button-init-basic");
	/*-----Begin Add thead-----*/
	thead = '<thead><tr class="bg-primary">';
	$.each(dt[0], function (i, dt_thead) {
		thead += '<th>' + i.toUpperCase() + '</th>';
	});
	thead += '</tr></thead>';
	/*-----End Add thead------*/

	/*-----Begin Add tbody-----*/
	tbody = '<tbody>';
	$.each(dt, function (i, dt_tbody) {
		tbody += '<tr>';
		$.each(dt_tbody, function (key, val_data) {
			if (key == 'ACTION') {
				tbody += '<td class="text-center">' +
					'<ul class="icons-list">' +
					'<li class="dropdown">' +
					'<a href="#" class="dropdown-toggle" data-toggle="dropdown">' +
					'<i class="icon-menu9"></i>' +
					'</a>' +
					'<ul class="dropdown-menu dropdown-menu-down">' +
					'<li class="text-primary-600"><a href="#" data-val="' + val_data + '" data-toggle="modal" data-target="#user_manage_update_modal"><i class="icon-pencil7 text-primary-600"></i>Edit user</a></li>' +
					'<li class="text-danger-600"><a href="#" data-val="' + val_data + '" data-toggle="modal" data-target="#user_manage_delete_modal"><i class="icon-trash text-danger-600"></i>Delete User</a></li>' +
					'<li class="text-primary-600"><a href="#" data-val="' + val_data + '" data-toggle="modal" data-target="#user_manage_permission_modal"><i class="icon-folder-plus text-primary-600"></i>Edit permission</a></li>' +
					'</ul>' +
					'</li>' +
					'</ul>' +
					'</td>'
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
	$('.table').removeClass("datatable-button-init-basic");
}

function search_all_permission(rowid) {
	listInsertPer = [];
	listDeletePer = [];
	let data_input = {
		"IN_DB": in_db,
		"IN_SP": in_sp,
		"IN_EVENT": "USER_MANAGE_SEARCH",
		"IN_DATA": "{'ACTION': 'ALL_PERMISSION'" +
			", 'ROWID': '" + rowid + "'}"
	}
	call_api(data_input)
		.then(async response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				dt1 = RemoveNull(response.Data);
				if (dt1.length > 0) {
					remove_old_add_new_table('div_table_per', 'user_manage_show_per_data');
					show_datagrid_permission(dt1, '#user_manage_show_per_data');

					$('#user_manage_show_per_data')
						.DataTable({
							autoWidth: false,
							dom: '<"datatable-header"fl><"datatable-scroll-wrap"t><"datatable-footer"ip>',
							language: {
								search: '<span>Filter:</span> _INPUT_',
								lengthMenu: '<span>Show:</span> _MENU_',
								paginate: { 'first': 'First', 'last': 'Last', 'next': '&rarr;', 'previous': '&larr;' }
							},
							"bDestroy": true,
						});
					// Add placeholder to the datatable filter option
					$('input[type=search]').attr('placeholder', 'Type to filter...');
					// Enable Select2 select for the length option
					$('.dataTables_length select').select2({
						minimumResultsForSearch: Infinity,
						width: 'auto'
					});

				}
				else {
					show_error("Message", "No data.");
				}
			} else {
				show_error("Call API Fail", response.Message);
			}
		})
		.catch(error => {
			show_error("Call API Fail", error);
			console.error('Error during POST request:', error);
		});
}

function show_datagrid_permission(dt, id_table) {
	/*-----Begin Add thead-----*/
	thead = '<thead><tr class="bg-primary">';
	$.each(dt[0], function (i, dt_thead) {
		thead += '<th>' + i.toUpperCase() + '</th>';
	});
	thead += '</tr></thead>';
	/*-----End Add thead------*/

	/*-----Begin Add tbody-----*/
	tbody = '<tbody>';
	$.each(dt, function (i, dt_tbody) {
		tbody += '<tr>';
		$.each(dt_tbody, function (key, val_data) {
			if (key == 'ACTION') {
				let type = val_data.substring(val_data.lastIndexOf('#') + 1).trim();
				let rowID = val_data.substring(0, val_data.lastIndexOf('#')).trim();
				if (type === 'CHECKED') {
					listInsertPer.push(rowID);
					tbody += '<td class="text-center">' +
						'<input type="checkbox" class="text-primary-600" name="' + rowID + '" checked onclick="click_checkbox(this)">' +
						'</td>';
				}
				else {
					listDeletePer.push(rowID);
					tbody += '<td class="text-center">' +
						'<input type="checkbox" class="text-primary-600" name="' + rowID + '" unchecked onclick="click_checkbox(this)">' +
						'</td>'
				}

			}
			else {
				tbody += '<td>' + val_data + '</td>';
			}
		});
		tbody += '</tr>';
	});
	tbody += '</tbody>';
	/*-----End Add tbody-----*/
	$(id_table).html(thead + tbody);
	//$('.table').removeClass("datatable-button-init-basic");
}

function click_checkbox(element) {
	if (element.checked === true) {
		if (listDeletePer.includes(element.name)) {
			listDeletePer = listDeletePer.filter(item => item != element.name);
		}
		if (!listInsertPer.includes(element.name)) {
			listInsertPer.push(element.name);
		}
	}
	else {
		if (listInsertPer.includes(element.name)) {
			listInsertPer = listInsertPer.filter(item => item != element.name);
		}
		if (!listDeletePer.includes(element.name)) {
			listDeletePer.push(element.name);
		}
	}

}

async function edit_user_permission(dataTable, user) {
	let dataInput = {
		"IN_DB": in_db,
		"IN_SP": in_sp,
		"IN_EVENT": "USER_MANAGE_EDIT_PERMISSION",
		"IN_DATA": "{'PERMISSION_INSERT': '" + listInsertPer.toString() +
			"', 'PERMISSION_DELETE': '" + listDeletePer.toString() +
			"', 'ROWID': '" + user +
			"', 'EMP_NO': '" + sessionStorage.getItem("EMP_NO") +
			"', 'IP_CLIENT': '" + sessionStorage.getItem("IP_CLIENT") +
			"'}"
	};
	await call_api(dataInput)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				show_success("Message", "Edit user permission success", false);
				reload_user_manage();
				$('#user_manage_permission_modal').modal('hide');
			}
			else {
				show_error("Error", response.Message);
			}
		})
		.catch(error => {
			show_error("Call API Fail", error);
			console.error('Error during POST request:', error);
		});
}

function check_data_input(_idForm) {
	const divMother = document.getElementById(_idForm);
	let elements = divMother.getElementsByTagName('input');
	let rs = {
		STATUS: 1,
		MESSAGE: 'OK'
	}
	for (let i = 0; i < elements.length; i++) {
		const element = elements[i];
		if (element.required && element.value.trim() === '') {
			let labelElement = element.parentElement.previousElementSibling;
			if (labelElement) {
				rs.STATUS = 0;
				rs.MESSAGE = labelElement.textContent.trim().replace('*', '') + ' must not be empty';
				return rs;
			}
			else {
				console.error('Cannot get label of ' + element.id);
			}
		}
	}
	return rs;
}

// Copy permission from 1 user 
function copy_permission(permission_table) {
	if ($("#user_manage_user_source").val() == "" || $("#user_manage_users_target").val() == "") {
		show_error("Message", "User source and User target must not be empty");
	}
	else {
		let data_input = {
			"IN_DB": in_db,
			"IN_SP": in_sp,
			"IN_EVENT": "COPY_PERMISSION",
			"IN_DATA": "{'USER_SOURCE': '" + $("#user_manage_user_source").val().trim() +
				"', 'USER_TARGET': '" + $("#user_manage_users_target").val().trim() +
				"', 'EMP_NO': '" + sessionStorage.getItem("EMP_NO").trim() +
				"', 'PERMISSION_TABLE': '" + permission_table +
				"', 'IP_CLIENT': '" + sessionStorage.getItem("IP_CLIENT").trim() +
				"'}"
		};
		call_api(data_input)
			.then(response => {
				if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
					let mess = response.Message.substring(2, response.Message.length).trim();
					show_success("Message", mess, false);
				} else {
					show_error("Call API Fail in COPY_PERMISSION", response.Message);
				}
			})
			.catch(error => {
				show_error("Call API Fail", error);
				console.error('Error during POST request:', error);
			});
	}
}

function seach_new_account_user_manage() {
	let data_input = {
		"IN_DB": in_db,
		"IN_SP": in_sp,
		"IN_EVENT": "USER_MANAGE_SEARCH",
		"IN_DATA": "{'ACTION': 'SEACH_NEW_ACCOUNT'" +
			"}"
	};
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				var dataNewAccount = RemoveNull(response.Data);
				if (dataNewAccount.length > 0) {
					let tdConfirm = document.getElementById('user_manage_div_confirm');
					tdConfirm.style.display = 'block';
					remove_old_add_new_table('user_manage_div_table', 'user_manage_show_data');
					show_datagrid_new_account(dataNewAccount, '#user_manage_show_data', script_input);
				}
				else {
					show_warning("Warning", "You don't have any account that needs to be confirmed!")
				}
			}
			else {
				show_error("Error", response.Message);
			}
		})
		.catch(error => {
			show_error("Call API fail", error);
			console.error(error);
		})
}

function show_datagrid_new_account(dt, id_table, script) {
	/*-----Begin Add thead-----*/
	thead = '<thead><tr class="bg-primary">';
	$.each(dt[0], function (i, dt_thead) {
		thead += '<th>' + i.toUpperCase() + '</th>';
	});
	thead += '</tr></thead>';
	/*-----End Add thead------*/

	/*-----Begin Add tbody-----*/
	tbody = '<tbody>';
	$.each(dt, function (i, dt_tbody) {
		tbody += '<tr>';
		$.each(dt_tbody, function (key, val_data) {
			if (key.trim().toUpperCase() == 'ACTION') {
				tbody += '<td class="text-center">' +
					'<ul class="icons-list">' +
					'<li class="dropdown">' +
					'<a href="#" class="dropdown-toggle" data-toggle="dropdown">' +
					'<i class="icon-menu9"></i>' +
					'</a>' +
					'<ul class="dropdown-menu dropdown-menu-right">' +
					'<li class="text-primary-600"><a href="#" data-val="' + val_data + '" data-toggle="modal" data-target="#user_manage_update_modal"><i class="icon-pencil7 text-primary-600"></i>Edit user</a></li>' +
					'<li class="text-danger-600"><a href="#" data-val="' + val_data + '" data-toggle="modal" data-target="#user_manage_delete_modal"><i class="icon-trash text-danger-600"></i>Delete User</a></li>' +
					'<li class="text-primary-600"><a href="#" data-val="' + val_data + '" data-toggle="modal" data-target="#user_manage_permission_modal"><i class="icon-folder-plus text-primary-600"></i>Edit permission</a></li>' +
					'</ul>' +
					'</li>' +
					'</ul>' +
					'</td>';
			}
			else if (key.trim().toUpperCase() == 'SELECT') {
				tbody += '<td class="text-center">' +
					'<input type="checkbox" data-val="' + val_data + '" name="user_manage_action_checkbox">' +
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

function get_selected_user_manage() {
	var checkBox = document.getElementsByName('user_manage_action_checkbox');
	var arrSelectedUser = new Array();
	checkBox.forEach(function (input) {
		if (input.checked) {
			arrSelectedUser.push(input.getAttribute('data-val'));
		}
	});
	return arrSelectedUser;
}

function approval_user_manage() {
	selectedUser = get_selected_user_manage();
	if (selectedUser.length === 0) {
		show_warning("Warning", "Please select at least one account");
	}
	else {
		let data_input = {
			"IN_DB": in_db,
			"IN_SP": in_sp,
			"IN_EVENT": "APPROVAL_ACCOUNT",
			"IN_DATA": "{'ACCOUNT': '" + selectedUser.toString() + "'," +
				"'EMP_NO': '" + sessionStorage.getItem('EMP_NO') + "'," +
				"'IP_CLIENT': '" + sessionStorage.getItem('IP_CLIENT') + "'" +
				"}"
		};
		call_api(data_input)
			.then(response => {
				if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
					show_success("Message", "Approval " + selectedUser.length + " account(s) success!", false);
					reload_user_manage();
				}
				else {
					show_warning("Warning", response.Message);
					seach_new_account_user_manage();
				}
			})
			.catch(error => {
				console.error(error);
				show_error("Error", error);
			})
	}
}

function reject_user_manage() {
	let textReason = document.getElementById('user_manage_text_reason');
	let data_input = {
		"IN_DB": in_db,
		"IN_SP": in_sp,
		"IN_EVENT": "REJECT_ACCOUNT",
		"IN_DATA": "{'ACCOUNT': '" + selectedUser.toString() + "'," +
			"'REASON': '" + textReason.value + "'," +
			"'EMP_NO': '" + sessionStorage.getItem('EMP_NO') + "'," +
			"'IP_CLIENT': '" + sessionStorage.getItem('IP_CLIENT') + "'" +
			"}"
	};
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				show_success("Message", "Reject " + selectedUser.length + " account(s) success!", false);
				reload_user_manage();
			}
			else {
				show_error("Error", response.Message);
			}
		})
		.catch(error => {
			console.error(error);
			show_error("Error", error);
		})
}

function reload_user_manage() {
	listInsertPer = [];
	listDeletePer = [];
	dt1 = [];
	let tdConfirm = document.getElementById('user_manage_div_confirm');
	tdConfirm.style.display = 'none';
	let textReason = document.getElementById('user_manage_text_reason');
	textReason.value = "";
	search_all_user();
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
		newTable.classList.add("table", "datatable-basic", "table-bordered", "table-striped", "table-hover");
		divTable.appendChild(newTable);
	}
	catch (error) {
	}
}