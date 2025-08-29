let it_group_privilege_in_db = sessionStorage.getItem("DB_NAME");
let it_group_privilege_in_sp = "AP.IT_GROUP_PRIVILEGE";
let type = "insert", dataRow, rowid,list_rowid = [];
let listInsertPer = new Array(), listDeletePer = new Array();
let script_input = '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
'<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
'<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
'<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';
$(function () {
	$('#it_group_privilege_function_name').html(function_name);

	itGroupPrivilege_SearhALL();

	itGroupPrivilege_SearhBU();
	//init class select2
    $(".select-single-tags").select2({
		tags: true
    }).val(null).trigger('change');

	$("#it_group_privilege_btn_search").click(function () {		
		itGroupPrivilege_Search();
	});
	$("#it_group_privilege_input_role").keyup(function (e) {
		if (e.keyCode == "13") {
			itGroupPrivilege_Search();
		}
	});


	/*------------Start Handle Click button event------------*/
	$('#it_group_privilege_btn_add').click(function () {
        if($("#it_group_privilege_bu").val() == "" || $("#it_group_privilege_bu").val() == "'"){
            show_error('Fill in all required fields','IP cannot be blank!');
            $("#it_group_privilege_skuno_i").focus();
            return false;
        }
		itGroupPrivilege_AddRole();
	});
	$('#it_group_privilege_btn_confirm_delete').click(function () {
		itGroupPrivilege_DeleteRole(rowid);
	});
	$('#it_group_privilege_btn_save_pri').click(function () {
		itGroupPrivilege_EditPrivilege(rowid);
	});
	/*------------End Handle Click button event------------*/
	
	/*------------Start Load Modal------------*/
	
	$('#it_group_privilege_show_data-update-modal').on('show.bs.modal', function (event) {
		rowid = $(event.relatedTarget).data('val');
		search_owner_privilege();
	});
	$('#it_group_privilege_show_data-update-modal').on('hide.bs.modal', function (event) {
		listInsertPer = [];
		listDeletePer = [];
	});
	$('#it_group_privilege_show_data-delete-modal').on('show.bs.modal', function (event) {
		rowid = $(event.relatedTarget).data('val');
	});
	/*------------End Load Modal------------*/
});


function itGroupPrivilege_Search(){
    if ($('#it_group_privilege_input_role').val().trim() == "") {
        remove_old_add_new_table('it_group_privilege_div_table', 'it_group_privilege_show_data');
        itGroupPrivilege_SearhALL();
    }
    else {
        remove_old_add_new_table('it_group_privilege_div_table', 'it_group_privilege_show_data');
        itGroupPrivilege_SearhOne();
    }
}

function itGroupPrivilege_SearhALL() {
	data_input = {
		'IN_DB': it_group_privilege_in_db,
		'IN_SP': it_group_privilege_in_sp,
		'IN_EVENT': 'SEARCH',
		'IN_DATA': '{"ACTION": "ALL"}'
	}
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				var dt = RemoveNull(response.Data);
				if (dt.length <= 0) {                    
					dt = [{
                        'MESSAGE':'No data!'
                    }]
				}
				remove_old_add_new_table('it_group_privilege_div_table','it_group_privilege_show_data');
				show_datagrid(dt, '#it_group_privilege_show_data', script_input);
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
function itGroupPrivilege_SearhBU(){
	data_input = {
		'IN_DB': it_group_privilege_in_db,
		'IN_SP': it_group_privilege_in_sp,
		'IN_EVENT': 'SEARCH',
		'IN_DATA': "{'ACTION':'BU'}"
	}
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                var stringHTML_BU ='<option value=""></option>';
				$('#it_group_privilege_bu').html("");
                    
                for(var i = 0; i < dt.length ; i++){
					stringHTML_BU += '<option value="' + dt[i].FUNCTION_NAME + '">' + dt[i].FUNCTION_NAME + '</option>';
                }
                $('#it_group_privilege_bu').html(stringHTML_BU);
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
function itGroupPrivilege_SearhOne() {
	let data_input = {
		"IN_DB": it_group_privilege_in_db,
		"IN_SP": it_group_privilege_in_sp,
		"IN_EVENT": "SEARCH",
		"IN_DATA": "{'ACTION': 'IP', 'IP': '" + $('#it_group_privilege_input_role').val().trim() + "'}",
	};
	call_api(data_input)
		.then((response) => {
			if (
				response.Message.substring(0, 2).toUpperCase() == "OK" &&
				response.Code == "1"
			) {
				let dt = RemoveNull(response.Data);
				if (dt.length <= 0) {                    
					dt = [{
                        'MESSAGE':'No data'
                    }]
				}
				remove_old_add_new_table('it_group_privilege_div_table','it_group_privilege_show_data');
				show_datagrid(dt, "#it_group_privilege_show_data", script_input);
			} else {
				show_error("Call API Fail", response.Message);
			}
		})
		.catch((error) => {
			show_error("Call API Fail", error);
			console.error("Error during POST request:", error);
		});
}
async function itGroupPrivilege_EditPrivilege(user) {
	let dataInput = {
		"IN_DB": it_group_privilege_in_db,
		"IN_SP": it_group_privilege_in_sp,
		"IN_EVENT": "MODIFY",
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
				show_success("Message", "Edit group privilege success", false);
				itGroupPrivilege_SearhALL();
				$('#it_group_privilege_show_data-update-modal').modal('hide');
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
function itGroupPrivilege_reload() {
	listInsertPer = [];
	listDeletePer = [];
	dt1 = [];
	let tdConfirm = document.getElementById('user_manage_div_confirm');
	tdConfirm.style.display = 'none';
	let textReason = document.getElementById('user_manage_text_reason');
	textReason.value = "";
	search_all_user();
}
function getAllCheckboxValues() {
	const selectedCheckboxes = document.querySelectorAll('input[name="action-checkbox"]:checked');
	const values = [];
	selectedCheckboxes.forEach(checkbox => {
		values.push(checkbox.getAttribute('data-val'));
	});
	return values;
}
function itGroupPrivilege_AddRole(){
	data_input = {
		"IN_DB": it_group_privilege_in_db,
		"IN_SP": it_group_privilege_in_sp,
		"IN_EVENT": "INSERT",
		"IN_DATA": "{'EMP_NO': '" + sessionStorage.getItem("EMP_NO").trim() +
			"', 'IP_CLIENT': '" + sessionStorage.getItem("IP_CLIENT").trim() +
			"', 'BU': '" + $("#it_group_privilege_bu").val().trim() +
			"', 'ROLE': '" + $("#it_group_privilege_cbb_role").val().trim() +
			"', 'LANGUAGE': '" + sessionStorage.getItem("LANGUAGE") + "'}"
	}
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				show_success('Execute successful',response.Message);
				remove_old_add_new_table('it_group_privilege_div_table', 'it_group_privilege_show_data');
				itGroupPrivilege_SearhALL();
			} else {
				show_error('API response FAIL',response.Message);
                return false;
			}
		})
		.catch(error => {
            show_error("Error", error);
            return false;
		});
}
function search_all_privilege() {
	listInsertPer = [];
	listDeletePer = [];
	let data_input = {
		"IN_DB": it_group_privilege_in_db,
		"IN_SP": it_group_privilege_in_sp,
		"IN_EVENT": "SEARCH",
		"IN_DATA": "{'ACTION': 'ROWID_PRIVILEGE'" +
			", 'ROWID': '" + rowid + "'}"
	}
	call_api(data_input)
		.then(async response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				dt1 = RemoveNull(response.Data);
				if (dt1.length > 0) {
					remove_old_add_new_table('it_group_privilege_div_table_per', 'it_group_privilege_show_pri_data');
					show_datagrid_it_group_privilege(dt1, '#it_group_privilege_show_pri_data');

					$('#it_group_privilege_show_pri_data')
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
function search_owner_privilege() {
	let data_input = {
		"IN_DB": it_group_privilege_in_db,
		"IN_SP": it_group_privilege_in_sp,
		"IN_EVENT": "SEARCH",
		"IN_DATA": "{'ACTION': 'ROWID_OWNER_PRIVILEGE'" +
			", 'ROWID': '" + rowid + "'}"
	}
	call_api(data_input)
		.then(async response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				dt1 = RemoveNull(response.Data);
				if(dt1.length == 0){
					dt1 = [{'Meaasge':'This Group has no privilege yet!'}];
				}
				console.log(dt1);
				if (dt1.length > 0) {
					remove_old_add_new_table('it_group_privilege_div_table_per', 'it_group_privilege_show_pri_data');
					show_datagrid_it_group_privilege(dt1, '#it_group_privilege_show_pri_data');

					$('#it_group_privilege_show_pri_data')
						.DataTable({
							autoWidth: false,
							dom: '<"datatable-header"fBl><"datatable-scroll-wrap"t><"datatable-footer"ip>',
							language: {
								search: '<span>Filter:</span> _INPUT_',
								lengthMenu: '<span>Show:</span> _MENU_',
								paginate: { 'first': 'First', 'last': 'Last', 'next': '&rarr;', 'previous': '&larr;' }
							},
							buttons: {
								dom: {
									button: {
										className: 'btn btn-default'
									}
								},
								buttons: [
									{ extend: 'copy' },
									{ extend: 'csv' },
									{ extend: 'excel' },
									{ extend: 'pdf' },
									{ extend: 'print' }
								]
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
function search_new_privilege() {
	let data_input = {
		"IN_DB": it_group_privilege_in_db,
		"IN_SP": it_group_privilege_in_sp,
		"IN_EVENT": "SEARCH",
		"IN_DATA": "{'ACTION': 'ROWID_NEW_PRIVILEGE'" +
			", 'ROWID': '" + rowid + "'}"
	}
	call_api(data_input)
		.then(async response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				dt1 = RemoveNull(response.Data);
				if (dt1.length > 0) {
					remove_old_add_new_table('it_group_privilege_div_table_per', 'it_group_privilege_show_pri_data');
					show_datagrid_it_group_privilege(dt1, '#it_group_privilege_show_pri_data');

					$('#it_group_privilege_show_pri_data')
						.DataTable({
							autoWidth: false,
							dom: '<"datatable-header"fBl><"datatable-scroll-wrap"t><"datatable-footer"ip>',
							language: {
								search: '<span>Filter:</span> _INPUT_',
								lengthMenu: '<span>Show:</span> _MENU_',
								paginate: { 'first': 'First', 'last': 'Last', 'next': '&rarr;', 'previous': '&larr;' }
							},
							buttons: {
								dom: {
									button: {
										className: 'btn btn-default'
									}
								},
								buttons: [
									{ extend: 'copy' },
									{ extend: 'csv' },
									{ extend: 'excel' },
									{ extend: 'pdf' },
									{ extend: 'print' }
								]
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
function show_error(titile, text) {
	swal({
		title: titile,
		text: text,
		confirmButtonColor: "#EF5350",
		type: "error",
	});
}
function itGroupPrivilege_click_checkbox(element) {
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
function show_success(titile, text, reload = true) {
	if (reload == true) {
		swal(
			{
				title: titile,
				text: text,
				confirmButtonColor: "#66BB6A",
				type: "success",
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
function itGroupPrivilege_DeleteRole(rowdID){
	data_input = {
		"IN_DB": it_group_privilege_in_db,
		"IN_SP": it_group_privilege_in_sp,
		"IN_EVENT": "DELETE",
		"IN_DATA": "{'EMP_NO': '" + sessionStorage.getItem("EMP_NO").trim() +
			"', 'IP_CLIENT': '" + sessionStorage.getItem("IP_CLIENT").trim() +
			"', 'ROWID': '" + rowdID +
			"', 'LANGUAGE': '" + sessionStorage.getItem("LANGUAGE") + "'}"
	}
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				show_success('Execute successful',response.Message);
				remove_old_add_new_table('it_group_privilege_div_table', 'it_group_privilege_show_data');
				itGroupPrivilege_SearhALL();
			} else {
				show_error('API response FAIL',response.Message);
                return false;
			}
		})
		.catch(error => {
            show_error("Error", error);
            return false;
		});
}
function show_warning(titile, text) {
	swal({
		title: titile,
		text: text,
		type: "warning",
		confirmButtonColor: "#2196F3",
	});
}

function show_datagrid_it_group_privilege(dt, id_table) {
	/*-----Begin Add thead-----*/
	let thead = '<thead><tr class="bg-primary">';
	$.each(dt[0], function (i, dt_thead) {
		thead += '<th>' + i.toUpperCase() + '</th>';
	});
	thead += '</tr></thead>';
	/*-----End Add thead------*/

	/*-----Begin Add tbody-----*/
	let tbody = '<tbody>';
	$.each(dt, function (i, dt_tbody) {
		tbody += '<tr>';
		$.each(dt_tbody, function (key, val_data) {
			if (key == 'ACTION') {
				let type = val_data.substring(val_data.lastIndexOf('#') + 1).trim();
				let rowID = val_data.substring(0, val_data.lastIndexOf('#')).trim();
				if (type === 'CHECKED') {
					listInsertPer.push(rowID);
					tbody += '<td class="text-center">' +
						'<input type="checkbox" class="text-primary-600" name="' + rowID + '" checked onclick="itGroupPrivilege_click_checkbox(this)">' +
						'</td>';
				} else {
					listDeletePer.push(rowID);
					tbody += '<td class="text-center">' +
						'<input type="checkbox" class="text-primary-600" name="' + rowID + '" unchecked onclick="itGroupPrivilege_click_checkbox(this)">' +
						'</td>';
				}
			} else {
				tbody += '<td>' + val_data + '</td>';
			}
		});
		tbody += '</tr>';
	});
	tbody += '</tbody>';
	/*-----End Add tbody-----*/
	$(id_table).html(thead + tbody);

	// Add filter buttons above the table if not already existing
	if (!$(id_table).prev().hasClass('filter-buttons')) {
		let filterButtons = '<div class="filter-buttons" style="margin-bottom:10px;">' +
			'<button onclick="search_owner_privilege()" class="btn btn-primary btn-sm">Owner Privilege</button> ' +
			'<button onclick="search_all_privilege()" class="btn btn-info btn-sm">Show All</button>' +
			'</div>';
		$(id_table).before(filterButtons);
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

