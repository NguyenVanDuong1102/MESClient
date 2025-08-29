let in_db = sessionStorage.getItem("DB_NAME");
let in_sp = "MES1.IT_SYSTEM";
let rowid, dataRowid;
let arrMenuGroup = [];

$(function () {
	search_all_it_system();

	//#region ---------------- Begin: INSERT NEW MENU ----------------

	$('#it_system_insert_modal').on('show.bs.modal', function () {
		load_menu_group_it_system('#it_system_menu_group_i');
	})

	$('#it_system_btn_save_insert').click(function () {		
		if ($("#it_system_menu_group_i").val().trim() == '') {
			$("#it_system_menu_group_i").focus();			
			show_error("Message", "Please input Menu group!")
			return false;
		}
		if ($("#it_system_menu_name_i").val().trim() == "'" || $("#it_system_menu_name_i").val().trim() == '') {
			$("#it_system_menu_name_i").focus();			
			show_error("Message", "Please input Menu name!")
			return false;
		}
		if ($("#it_system_menu_code_i").val().trim() == "'" || $("#it_system_menu_code_i").val().trim() == '') {
			$("#it_system_menu_code_i").focus();			
			show_error("Message", "Please input Menu type!")
			return false;
		}
		if ($("#it_system_menu_sort_i").val().trim() == "'" || $("#it_system_menu_sort_i").val().trim() == '') {
			$("#it_system_menu_sort_i").focus();			
			show_error("Message", "Please input Menu sort!")
			return false;
		}		
		insert_menu_it_system();
		$('#it_system_insert_modal').modal('toggle');
	});
	//#endregion ---------------- End: INSERT NEW MENU ----------------


	//#region ---------------- Begin: UPDATE MENU ----------------
	$('#it_system_update_modal').on('show.bs.modal', function (event) {
		rowid = $(event.relatedTarget).data('val');
		it_system_search_rowid(rowid);
	});


	$('#it_system_btn_save_update').click(function () {
		update_it_system(rowid);
		$('#it_system_update_modal').modal('toggle');
	});
	//#endregion ---------------- End: UPDATE MENU ----------------


	//#region ---------------- Begin: DELETE MENU ----------------
	$('#it_system_delete_modal').on('show.bs.modal', function (event) {
		rowid = $(event.relatedTarget).data('val');
	});

	$('#it_system_btn_confirm_delete').click(function () {
		delete_it_system(rowid);
		$('#it_system_delete_modal').modal('toggle');
	});
	//#endregion ---------------- End: DELETE MENU ----------------	

	$('#it_system_menu_group_i').on('change', function () {
		const value = $(this).val();
		let status;
		if (arrMenuGroup.includes(value)) {
			status = 'level2';
		}
		else {
			status = 'level1';
		}
		selected_insert_it_system(status, value);
	})

	$('#it_system_menu_group').on('change', async function () {
		const value = $(this).val();
		let menuSort = document.getElementById('it_system_menu_sort');
		let menuLevel = document.getElementById('it_system_menu_level');
		let menuType = document.getElementById('it_system_menu_type');
		if(menuLevel.value == 2){
			menuSort.value = await it_system_get_max_sort(menuLevel.value.trim(), value, menuType.value);
		}		
	})

	let menuPathI = document.getElementById('it_system_menu_path_i');
	menuPathI.addEventListener('blur', function () {
		const menuPath = $("#it_system_menu_path_i").val().trim();
		if (menuPath != '' && (!menuPath.includes('/') || !menuPath.includes('.html'))) {
			show_warning('Warning', 'Format of Menu path is incorrect!\nCorrect format: a/b/c/d.html');
			menuPathI.focus();
		}
		else {
			const menuCode = menuPath.substring(menuPath.lastIndexOf("/") + 1, menuPath.lastIndexOf("."));
			$("#it_system_menu_code_i").val(menuCode);
		}
	});

	let menuPathU = document.getElementById('it_system_menu_path');
	menuPathU.addEventListener('blur', function () {
		const menuPath = menuPathU.value.trim();
		if (dataRowid[0].MENU_LEVEL != 1) {
			if (menuPath != '' && (!menuPath.includes('/') || !menuPath.includes('.html'))) {
				show_warning('Warning', 'Format of Menu path is incorrect!\nCorrect format: a/b/c/d.html');
				menuPathU.focus();
			} else {
				const menuCode = menuPath.substring(menuPath.lastIndexOf("/") + 1, menuPath.lastIndexOf("."));
				$("#it_system_menu_code").val(menuCode);
			}
		}
	})

});

function search_all_it_system() {
	let data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'IT_SYSTEM_SEARCH',
		'IN_DATA': '{"ACTION": "ALL"}'
	}
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				var dt = RemoveNull(response.Data);
				if (dt.length > 0) {
					let script_input = '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
						'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
						'<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
						'<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
						'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
						'<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';
					show_datagrid(dt, '#it_system_data_table', script_input);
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

async function it_system_get_max_sort(_menuLevel, _menuGroup,  _menuType) {
	const data_input = {
		IN_DB: in_db,
		IN_SP: in_sp,
		IN_EVENT: "IT_SYSTEM_SEARCH",
		IN_DATA: "{'ACTION': 'MAX_MENU_SORT' " +
			", 'MENU_LEVEL': '" + _menuLevel +
			"', 'MENU_GROUP': '" + _menuGroup +
			"', 'MENU_TYPE': '" + _menuType +
			"'}"
	}
	try {
		const response = await call_api(data_input);
		if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
			const max = response.Data[0].MAX;
			return max;
		} else {
			show_error("Call API fail", response.Message);
			return 1;
		}
	} catch (error) {
		show_error("Call API fail", error);
		return 1;
	}	
}

function it_system_search_rowid(rowid_input) {
	let data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'IT_SYSTEM_SEARCH',
		'IN_DATA': '{"ACTION": "ROWID", "ITEM": "' + rowid_input + '"}'
	}
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				dataRowid = RemoveNull(response.Data);
				if (dataRowid.length > 0) {
					$('#it_system_menu_type').val(dataRowid[0].MENU_TYPE);
					$('#it_system_menu_name').val(dataRowid[0].MENU_NAME);
					load_menu_group_it_system('#it_system_menu_group', dataRowid[0].MENU_GROUP);
					$('#it_system_menu_path').val(dataRowid[0].MENU_PATH);
					$('#it_system_menu_code').val(dataRowid[0].MENU_CODE);
					$('#it_system_menu_description').val(dataRowid[0].DESCRIPTION);
					$('#it_system_menu_level').val(dataRowid[0].MENU_LEVEL);
					$('#it_system_menu_sort').val(dataRowid[0].MENU_SORT);
					$('#it_system_flag').val(dataRowid[0].FLAG);
					$('#it_system_menu_icon').val(dataRowid[0].ICON);
					$('#it_system_menu_background').val(dataRowid[0].BACKGROUND_COLOR);
					$('#it_system_department').val(dataRowid[0].DEPT);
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

function insert_menu_it_system() {
	let data_input = {
		"IN_DB": in_db,
		"IN_SP": in_sp,
		"IN_EVENT": "IT_SYSTEM_INSERT",
		"IN_DATA": "{'EMP_NO': '" + sessionStorage.getItem("EMP_NO").trim() +
			"', 'MENU_TYPE': '" + $("#it_system_menu_type_i").val().trim() +
			"', 'MENU_CODE': '" + $("#it_system_menu_code_i").val().trim() +
			"', 'MENU_GROUP': '" + $("#it_system_menu_group_i").val().trim() +
			"', 'MENU_NAME': '" + $("#it_system_menu_name_i").val().trim() +
			"', 'MENU_PATH': '" + $("#it_system_menu_path_i").val().trim() +
			"', 'DESCRIPTION': '" + $("#it_system_menu_description_i").val().trim() +
			"', 'MENU_LEVEL': '" + $("#it_system_menu_level_i").val().trim() +
			"', 'MENU_SORT': '" + $("#it_system_menu_sort_i").val().trim() +
			"', 'ICON': '" + $("#it_system_menu_icon_i").val().trim() +
			"', 'BACKGROUND_COLOR': '" + $("#it_system_menu_background_i").val().trim() +
			"', 'DEPARTMENT': '" + $("#it_system_department_i").val().trim() +
			"', 'IP_CLIENT': '" + sessionStorage.getItem("IP_CLIENT").trim() +
			"'}"
	};
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				show_success("Message!", "Add new menu success!", false);
				remove_old_add_new_table('it_system_div_table', 'it_system_data_table');
				search_all_it_system();
			} else {
				show_error("Call API Fail", response.Message);
			}
		})
		.catch(error => {
			show_error("Call API Fail", error);
			console.error('Error during POST request:', error);
		});
}

function update_it_system(rowid) {	
	let data_input = {
		"IN_DB": in_db,
		"IN_SP": in_sp,
		"IN_EVENT": "IT_SYSTEM_UPDATE",
		"IN_DATA": "{'ROWID': '" + rowid +
			"', 'MENU_TYPE': '" + $("#it_system_menu_type").val().trim() +
			"', 'MENU_GROUP': '" + $("#it_system_menu_group").val().trim() +
			"', 'MENU_CODE': '" + $("#it_system_menu_code").val().trim() +
			"', 'MENU_NAME': '" + $("#it_system_menu_name").val().trim() +
			"', 'MENU_PATH': '" + $("#it_system_menu_path").val().trim() +
			"', 'DESCRIPTION': '" + $("#it_system_menu_description").val().trim() +
			"', 'MENU_LEVEL': '" + $("#it_system_menu_level").val().trim() +
			"', 'MENU_SORT': '" + $("#it_system_menu_sort").val().trim() +
			"', 'FLAG': '" + $("#it_system_flag").val().trim() +
			"', 'ICON': '" + $("#it_system_menu_icon").val().trim() +
			"', 'BACKGROUND_COLOR': '" + $("#it_system_menu_background").val().trim() +
			"', 'DEPARTMENT': '" + $("#it_system_department").val().trim() +
			"', 'IP_CLIENT': '" + sessionStorage.getItem("IP_CLIENT").trim() +
			"', 'EMP_NO': '" + sessionStorage.getItem("EMP_NO").trim() +
			"'}"
	}
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				show_success("Message", "Update menu success", false);
				remove_old_add_new_table('it_system_div_table', 'it_system_data_table');
				search_all_it_system();
			} else {
				show_error("Call API Fail", response.Message);
			}
		})
		.catch(error => {
			show_error("Call API Fail", error);
			console.error('Error during POST request:', error);
		});
}

function delete_it_system(rowid) {
	let data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'IT_SYSTEM_DELETE',
		'IN_DATA': "{'ROWID': '" + rowid +
			"', 'IP_CLIENT': '" + sessionStorage.getItem("IP_CLIENT").trim() +
			"', 'EMP_NO': '" + sessionStorage.getItem("EMP_NO").trim() +
			"'}"
	}
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				show_success("Message", "Delete menu success", false);
				remove_old_add_new_table('it_system_div_table', 'it_system_data_table');
				search_all_it_system();
			} else {
				show_error("Call API Fail", response.Message);
			}
		})
		.catch(error => {
			show_error("Call API Fail", error);
			console.error('Error during POST request:', error);
		});
}

function load_menu_group_it_system(cbb_menu_group, menuValue = "") {
	let data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'IT_SYSTEM_SEARCH',
		'IN_DATA': '{"ACTION": "MENU_GROUP"}'
	}
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				let dt = RemoveNull(response.Data);
				if (dt.length > 0) {
					arrMenuGroup = dt.flatMap((menu) => menu.MENU_GROUP);
					let html = '<option value="">---Choose---</option>';
					$.each(dt, function (i, menu_group) {
						if(menu_group.MENU_GROUP === menuValue){
							html += '<option value="' + menu_group.MENU_GROUP + '" selected>' + menu_group.MENU_GROUP + '</option>';
						}
						else{
							html += '<option value="' + menu_group.MENU_GROUP + '">' + menu_group.MENU_GROUP + '</option>';
						}						
					});
					$(cbb_menu_group).html(html);
					$(cbb_menu_group).select2({
						dropdownCssClass: '',
						containerCssClass: '',
						tags: true
					});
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

async function selected_insert_it_system(status, menuGroupVal) {
	let menuPath = document.getElementById('it_system_menu_path_i');
	let menuCode = document.getElementById('it_system_menu_code_i');
	let menuLevel = document.getElementById('it_system_menu_level_i');
	let menuSort = document.getElementById('it_system_menu_sort_i');
	let menuType = document.getElementById('it_system_menu_type_i');
	switch (status) {
		case 'level2':
			menuPath.removeAttribute('readonly');
			menuCode.setAttribute('placeholder', 'Get Menu code from Menu path');
			menuLevel.value = '2';
			break;
		case 'level1':
			menuPath.setAttribute('readonly', 'readonly');
			menuCode.removeAttribute('readonly');
			menuCode.setAttribute('placeholder', '');
			menuLevel.value = '1';
			break;
		default:
			break;
	}
	menuSort.removeAttribute('readonly');
	menuSort.value = await it_system_get_max_sort(menuLevel.value.trim(), menuGroupVal, menuType.value);	
}

//#region Extension Functions
function show_datagrid(dt, id_table, script) {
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
				tbody += '<td>' +
					'<ul class="icons-list" style="text-align: center;">' +
					'<li class="text-primary-600"><a href="#" data-val="' + val_data + '" data-toggle="modal" data-target="#it_system_update_modal"><i class="icon-pencil7"></i></a></li>' +
					'<li class="text-danger-600"><a href="#" data-val="' + val_data + '" data-toggle="modal" data-target="#it_system_delete_modal"><i class="icon-trash"></i></a></li>' +
					'</ul>' +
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

function show_error(titile, text) {
	swal({
		title: titile,
		text: text,
		confirmButtonColor: "#EF5350",
		type: "error",
	});
}

function show_success(titile, text, reload = false) {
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
		let newTable = document.createElement("table");
		newTable.setAttribute('id', tableID);
		newTable.classList.add("table", "datatable-basic", "datatable-button-init-basic", "table-bordered", "table-striped", "table-hover");
		divTable.appendChild(newTable);
	}
	catch (error) {
	}
}
//#endregion Extension Functions