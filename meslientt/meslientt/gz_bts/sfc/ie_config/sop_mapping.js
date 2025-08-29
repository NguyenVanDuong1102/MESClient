let in_db = sessionStorage.getItem("DB_NAME");
let in_sp = "AP.SOP_MAPPING";
let type = "insert", dataRow, rowid;
let script_input = '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
	'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
	'<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
	'<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
	'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
	'<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';
var textAreaInsert = document.getElementById('sop_mapping_textarea_message_i')
var textAreaUpdate = document.getElementById('sop_mapping_textarea_message')
let statusRun = true;
const tableData = '#sop_mapping_show_data'; 
const btnSearch = $('#sop_mapping_btn_search');
const searchSOPCode = $('#sop_mapping_search_sop_code');
const searchSOPName = $('#sop_mapping_search_sop_name');
const searchSOPVersion = $('#sop_mapping_search_sop_version');
const searchLineName = $('#sop_mapping_search_line_name');
const searchStatus = $('#sop_mapping_search_status');
const searchStation = $('#sop_mapping_search_station');
const searchSkuno = $('#sop_mapping_search_skuno');
const searchWorkorderno = $('#sop_mapping_search_workorderno');
const searchType = $('#sop_mapping_search_type');
const searchEditTimeFrom = $('#sop_mapping_search_edit_time_from');
const searchEditTimeTo = $('#sop_mapping_search_edit_time_to');
const searchEmpNo = $('#sop_mapping_search_emp_no');
const sopCodeU = $('#sop_mapping_sop_code_u');
const sopNameU = $('#sop_mapping_sop_name_u');
const sopVersionU = $('#sop_mapping_sop_version_u');
const lineNameU = $('#sop_mapping_line_name_u');
const stationU = $('#sop_mapping_station_u');
const skunoU = $('#sop_mapping_skuno_u');
const workordernoU = $('#sop_mapping_workorderno_u');
const textAreaMessageU = document.getElementById('sop_mapping_textarea_message_u');
const textAreaMessageI =  document.getElementById('sop_mapping_textarea_message_i');
const btnSaveUpdate = $('#sop_mapping_btn_save_update');
const btnDelete = $('#sop_mapping_btn_confirm_delete');
const btnInsert = $('#sop_mapping_btn_save_insert');
const sopCodeI = $('#sop_mapping_sop_code_i');
const sopNameI = $('#sop_mapping_sop_name_i');
const sopVersionI = $('#sop_mapping_sop_version_i');
const lineNameI = $('#sop_mapping_line_name_i');
const stationI = $('#sop_mapping_station_i');
const skunoI = $('#sop_mapping_skuno_i');
const workordernoI = $('#sop_mapping_workorderno_i');
const typeI = $('#sop_mapping_type_i');
const sheetU = $('#sop_mapping_sheet_u');
const sheetI = $('#sop_mapping_sheet_i');
const iconInsert = $('#sop_mapping_icon_insert');


$(document).ready(function () {
	$('#sop_mapping_function_name').html(function_name);
	sop_mapping_get_line_name();
	search_sop_mapping();
});

$('#sop_mapping_show_data-update-modal').on('show.bs.modal', function (event) {
	rowid = $(event.relatedTarget).data('val');
	search_rowid(rowid);
	show_message_update("", "green")
});

$('#sop_mapping_show_data-delete-modal').on('show.bs.modal', function (event) {
	rowid = $(event.relatedTarget).data('val');
});

iconInsert.click(function(){
	sopCodeI.val(generateSOPCode());
});

btnSearch.click(function(){
	search_sop_mapping();
})

btnInsert.click(function () {
	let regex = /[^a-zA-Z0-9\s,.()\/\\]/;
	if (!sopCodeI.val().trim()) {
		show_message_insert("SOP Code is null, Please input SOP Code", "red");
		sopCodeI.focus();
		return false;
	}
	if (!sopNameI.val().trim()) {
		show_message_insert("SOP name is null, please input SOP name", "red");
		sopNameI.focus();
		return false;
	}
	if (!sopVersionI.val().trim()) {
		show_message_insert("SOP version is null, please input SOP version", "red");
		sopVersionI.focus();
		return false;
	}
	if (!lineNameI.val().trim()) {
		show_message_insert("Line name is null, please input line name", "red");
		lineNameI.focus();
		return false;
	}
	if (!stationI.val().trim()) {
		show_message_insert("Station is null, please input station", "red");
		stationI.focus();
		return false;
	}
	if (!skunoI.val().trim()) {
		show_message_insert("Skuno is null, please input Skuno", "red");
		skunoI.focus();
		return false;
	}
	if (!typeI.val().trim()) {
		show_message_insert("Type is null, please select Type", "red");
		typeI.focus();
		return false;
	}

	if(regex.test(sopCodeI.val().trim())){
		show_message_insert("SOP code invalid!", "red");
		sopCodeI.select();
		return false;
	}
	// if(regex.test(sopNameI.val().trim())){
	// 	show_message_insert("SOP name invalid!", "red");
	// 	sopNameI.select();
	// 	return false;
	// }
	if(regex.test(sopVersionI.val().trim())){
		show_message_insert("Version invalid!", "red");
		sopVersionI.select();
		return false;
	}

	if(regex.test(lineNameI.val().trim())){
		show_message_insert("Line name invalid!", "red");
		lineNameI.select();
		return false;
	}

	// if(regex.test(stationI.val().trim())){
	// 	show_message_insert("Station invalid!", "red");
	// 	stationI.select();
	// 	return false;
	// }

	if(regex.test(skunoI.val().trim())){
		show_message_insert("Skuno invalid!", "red");
		skunoI.select();
		return false;
	}

	if(regex.test(workordernoI.val().trim())){
		show_message_insert("Workorderno invalid!", "red");
		workordernoI.select();
		return false;
	}
	insert_sop();
});

btnSaveUpdate.click(function () {
	let regex = /[^a-zA-Z0-9\s,.()\/\\]/;
	const typeU = $('#sop_mapping_type_u');
	const statusU = $('#sop_mapping_status_u');
	if (!sopCodeU.val().trim()) {
		show_message_update("SOP Code is null, Please input SOP Code", "red");
		sopCodeU.focus();
		return false;
	}
	if (!sopNameU.val().trim()) {
		show_message_update("SOP name is null, please input SOP name", "red");
		sopNameU.focus();
		return false;
	}
	if (!sopVersionU.val().trim()) {
		show_message_update("SOP version is null, please input SOP version", "red");
		sopVersionU.focus();
		return false;
	}
	if (!lineNameU.val().trim()) {
		show_message_update("Line name is null, please input line name", "red");
		lineNameU.focus();
		return false;
	}
	if (!stationU.val().trim()) {
		show_message_update("Station is null, please input station", "red");
		stationU.focus();
		return false;
	}
	if (!skunoU.val().trim()) {
		show_message_update("Skuno is null, please input Skuno", "red");
		skunoU.focus();
		return false;
	}
	if (!typeU.val().trim()) {
		show_message_update("Type is null, please select Type", "red");
		typeU.focus();
		return false;
	}

	if (!statusU.val().trim()) {
		show_message_update("Status is null, please select Status", "red");
		statusU.focus();
		return false;
	}

	if(regex.test(sopCodeU.val().trim())){
		show_message_update("SOP code invalid!", "red");
		sopCodeU.select();
		return false;
	}
	// if(regex.test(sopNameU.val().trim())){
	// 	show_message_update("SOP name invalid!", "red");
	// 	sopNameU.select();
	// 	return false;
	// }
	if(regex.test(sopVersionU.val().trim())){
		show_message_update("Version invalid!", "red");
		sopVersionU.select();
		return false;
	}

	if(regex.test(lineNameU.val().trim())){
		show_message_update("Line name invalid!", "red");
		lineNameU.select();
		return false;
	}

	// if(regex.test(stationU.val().trim())){
	// 	show_message_update("Station invalid!", "red");
	// 	stationU.select();
	// 	return false;
	// }

	if(regex.test(skunoU.val().trim())){
		show_message_update("Skuno invalid!", "red");
		skunoU.select();
		return false;
	}

	if(regex.test(workordernoU.val().trim())){
		show_message_update("Workorderno invalid!", "red");
		workordernoU.select();
		return false;
	}
	update_sop();
});

btnDelete.click(function () {
	delete_sop(rowid);
});

async function search_sop_mapping() {
	const loaderElements = $('#sop_mapping_form');
	data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'SEARCH',
		'IN_DATA': '{ "SOP_CODE": "' + searchSOPCode.val() + '"' +
                   ', "SOP_NAME": "' + searchSOPName.val() + '"' +
				   ', "SOP_VERSION": "' + searchSOPVersion.val() + '"' +
				   ', "LINE_NAME": "' + searchLineName.val() + '"' +
				   ', "STATUS": "' + searchStatus.val() + '"' +
				   ', "STATION": "' + searchStation.val() + '"' +
				   ', "SKUNO": "' + searchSkuno.val() + '"' +
				   ', "WORKORDERNO": "' + searchWorkorderno.val() + '"' +
				   ', "TYPE": "' + searchType.val() + '"' +
				   ', "EMP_NO": "' + searchEmpNo.val() + '"' +
				   ', "EDIT_TIME_FROM": "' + sop_mapping_format_date('sop_mapping_search_edit_time_from') + '"' +
				   ', "EDIT_TIME_TO": "' + sop_mapping_format_date('sop_mapping_search_edit_time_to') + '"}'
	}
    statusRun = false;
    sop_mapping_blockUI(loaderElements);
	await call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				var dt = RemoveNull(response.Data);
                if (dt.length <= 0) {
                    dt = [{ 'MESSAGE': 'No data' }];
                }
                remove_old_add_new_table('sop_mapping_div_table','sop_mapping_show_data');
                show_datagrid(dt, tableData, script_input);	
                $(tableData)
                        .DataTable({
                            autoWidth: false,
                            dom: '<"datatable-header"fBl><"datatable-scroll-wrap"t><"datatable-footer"ip>',
                            language: {
                                search: '<span>Filter:</span> _INPUT_',
                                lengthMenu: '<span>Show:</span> _MENU_',
                                paginate: { 'first': 'First', 'last': 'Last', 'next': '&rarr;', 'previous': '&larr;' }
                            },
                            scrollY: 800,
                            scrollX: 300,
                            scrollCollapse: true,
                            destroy: true,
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
                        });
                    $('input[type=search]').attr('placeholder', 'Type to filter...');
                    $('.dataTables_length select').select2({
                        minimumResultsForSearch: Infinity,
                        width: 'auto'
                    });
                statusRun = true;
                sop_mapping_UnblockUI(loaderElements);
			} else {
				statusRun = true;
                sop_mapping_UnblockUI(loaderElements);
				swal({
					title: "Call API Fail",
					text: response.Message,
					confirmButtonColor: "#EF5350",
					type: "error"
				});
			}
		})
		.catch(error => {
			statusRun = true;
            sop_mapping_UnblockUI(loaderElements);
			swal({
				title: "Call API Fail",
				text: error,
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			console.error('Error during POST request:', error);
		});
}

const insert_sop = function (){
	const loaderElements = $('#sop_mapping_insert_modal');
	let data_input = {
		"IN_DB": in_db,
		"IN_SP": in_sp,
		"IN_EVENT": "INSERT_SOP",
		"IN_DATA": "{'SOP_CODE': '" + sopCodeI.val() +
			"', 'SOP_NAME': '" + sopNameI.val() +
			"', 'SOP_VERSION': '" + sopVersionI.val() +
			"', 'LINE_NAME': '" + lineNameI.val() +
			"', 'STATION': '" + stationI.val() +
			"', 'SKUNO': '" + skunoI.val() +
			"', 'TYPE': '" + typeI.val() +
			"', 'SHEET': '" + sheetI.val() +
			"', 'EMP_NO': '" + sessionStorage.getItem("EMP_NO").trim() +
			"', 'LANGUAGE': '" + sessionStorage.getItem("LANGUAGE").trim() +
			"', 'WORKORDERNO': '" + workordernoI.val() + "'}"
	}
	statusRun = false;
    sop_mapping_blockUI(loaderElements);
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				var dt = RemoveNull(response.Data);
                if (dt.length <= 0) {
                    dt = [{ 'MESSAGE': 'No data' }];
                }
                remove_old_add_new_table('sop_mapping_div_table','sop_mapping_show_data');
                show_datagrid(dt, tableData, script_input);	
                $(tableData)
                        .DataTable({
                            autoWidth: false,
                            dom: '<"datatable-header"fBl><"datatable-scroll-wrap"t><"datatable-footer"ip>',
                            language: {
                                search: '<span>Filter:</span> _INPUT_',
                                lengthMenu: '<span>Show:</span> _MENU_',
                                paginate: { 'first': 'First', 'last': 'Last', 'next': '&rarr;', 'previous': '&larr;' }
                            },
                            scrollY: 800,
                            scrollX: 300,
                            scrollCollapse: true,
                            destroy: true,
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
                        });
                    $('input[type=search]').attr('placeholder', 'Type to filter...');
                    $('.dataTables_length select').select2({
                        minimumResultsForSearch: Infinity,
                        width: 'auto'
                    });
                statusRun = true;
                sop_mapping_UnblockUI(loaderElements);
				show_message_insert(response.Message, "green");
			} else {
				statusRun = true;
                sop_mapping_UnblockUI(loaderElements);
				show_message_insert(response.Message, "red")
			}
		})
		.catch(error => {
			statusRun = true;
            sop_mapping_UnblockUI(loaderElements);
			swal({
				title: "Call API Fail",
				text: error,
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			console.error('Error during POST request:', error);
		});
}

const update_sop = function (){
	const loaderElements = $('#sop_mapping_show_data-update-modal');
	const typeU = $('#sop_mapping_type_u');
	const statusU = $('#sop_mapping_status_u');
	let data_input = {
		"IN_DB": in_db,
		"IN_SP": in_sp,
		"IN_EVENT": "UPDATE_SOP",
		"IN_DATA": "{'SOP_CODE': '" + sopCodeU.val() +
			"', 'SOP_NAME': '" + sopNameU.val() +
			"', 'SOP_VERSION': '" + sopVersionU.val() +
			"', 'LINE_NAME': '" + lineNameU.val() +
			"', 'STATUS': '" + statusU.val() +
			"', 'STATION': '" + stationU.val() +
			"', 'SKUNO': '" + skunoU.val() +
			"', 'TYPE': '" + typeU.val() +
			"', 'SHEET': '" + sheetU.val() +
			"', 'EMP_NO': '" + sessionStorage.getItem("EMP_NO").trim() +
			"', 'LANGUAGE': '" + sessionStorage.getItem("LANGUAGE").trim() +
			"', 'WORKORDERNO': '" + workordernoU.val() + "'}"
	}
	statusRun = false;
    sop_mapping_blockUI(loaderElements);
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				var dt = RemoveNull(response.Data);
                if (dt.length <= 0) {
                    dt = [{ 'MESSAGE': 'No data' }];
                }
                remove_old_add_new_table('sop_mapping_div_table','sop_mapping_show_data');
                show_datagrid(dt, tableData, script_input);	
                $(tableData)
                        .DataTable({
                            autoWidth: false,
                            dom: '<"datatable-header"fBl><"datatable-scroll-wrap"t><"datatable-footer"ip>',
                            language: {
                                search: '<span>Filter:</span> _INPUT_',
                                lengthMenu: '<span>Show:</span> _MENU_',
                                paginate: { 'first': 'First', 'last': 'Last', 'next': '&rarr;', 'previous': '&larr;' }
                            },
                            scrollY: 800,
                            scrollX: 300,
                            scrollCollapse: true,
                            destroy: true,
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
                        });
                    $('input[type=search]').attr('placeholder', 'Type to filter...');
                    $('.dataTables_length select').select2({
                        minimumResultsForSearch: Infinity,
                        width: 'auto'
                    });
                statusRun = true;
                sop_mapping_UnblockUI(loaderElements);
				show_message_update(response.Message, "green");
			} else {
				statusRun = true;
                sop_mapping_UnblockUI(loaderElements);
				show_message_insert(response.Message, "red");
			}
		})
		.catch(error => {
			statusRun = true;
            sop_mapping_UnblockUI(loaderElements);
			swal({
				title: "Call API Fail",
				text: error,
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			console.error('Error during POST request:', error);
		});
}

const show_message_update = function (message, color) {
    textAreaMessageU.style.color = color;
    textAreaMessageU.textContent = message;
}

const show_message_insert = function (message, color) {
    textAreaMessageI.style.color = color;
    textAreaMessageI.textContent = message;
}

const search_rowid = function(rowid_input) {
	data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'SEARCH_ROWID',
		'IN_DATA': rowid_input
	}
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				dataRow = RemoveNull(response.Data);
				if (dataRow.length > 0) {
					$('#sop_mapping_sop_code_u').val(dataRow[0].SOP_CODE);
					$('#sop_mapping_sop_name_u').val(dataRow[0].SOP_NAME);
					$('#sop_mapping_sop_version_u').val(dataRow[0].SOP_VERSION);
					$('#sop_mapping_line_name_u').val(dataRow[0].LINE_NAME);
					$('#sop_mapping_station_u').val(dataRow[0].STATION);
					$('#sop_mapping_skuno_u').val(dataRow[0].SKUNO);
					$('#sop_mapping_workorderno_u').val(dataRow[0].WORKORDERNO);
					$('#sop_mapping_sheet_u').val(dataRow[0].SHEET);
					$('#sop_mapping_div_type_u').html("");
					let selectType = $('<select>', {
						id: 'sop_mapping_type_u',
						class: 'bootstrap-select',
						'data-width': '100%',
					}).append(
						$('<option>', { value: '', text: '', selected: dataRow[0].TYPE === '' }),
						$('<option>', { value: 'temp', text: 'temp', selected: dataRow[0].TYPE === 'temp' }),
						$('<option>', { value: 'official', text: 'official', selected: dataRow[0].TYPE === 'official' })
					);
					$('#sop_mapping_div_type_u').append(selectType);
					selectType.selectpicker();
					
					$('#sop_mapping_div_status_u').html("");
					let selectStatus = $('<select>', {
						id: 'sop_mapping_status_u',
						class: 'bootstrap-select',
						'data-width': '100%',
					}).append(
						$('<option>', { value: '', text: '', selected: dataRow[0].STATUS === '' }),
						$('<option>', { value: 'active', text: 'active', selected: dataRow[0].STATUS === 'active' }),
						$('<option>', { value: 'expired', text: 'expired', selected: dataRow[0].STATUS === 'expired' }),
						$('<option>', { value: 'locked', text: 'locked', selected: dataRow[0].STATUS === 'locked' }),
					);
					$('#sop_mapping_div_status_u').append(selectStatus);
					selectStatus.selectpicker();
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

const delete_sop = function(rowid) {
	data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'DELETE_SOP',
		"IN_DATA": "{'ROWID': '" + rowid +
			"','EMP_NO': '" + sessionStorage.getItem("EMP_NO").trim() +
			"', 'IP_CLIENT': '" + sessionStorage.getItem("IP_CLIENT").trim() + "'}"
	}
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				show_success("Message", "Delete Successful!", false);
				var dt = RemoveNull(response.Data);
                if (dt.length <= 0) {
                    dt = [{ 'MESSAGE': 'No data' }];
                }
                remove_old_add_new_table('sop_mapping_div_table','sop_mapping_show_data');
                show_datagrid(dt, tableData, script_input);	
                $(tableData)
                        .DataTable({
                            autoWidth: false,
                            dom: '<"datatable-header"fBl><"datatable-scroll-wrap"t><"datatable-footer"ip>',
                            language: {
                                search: '<span>Filter:</span> _INPUT_',
                                lengthMenu: '<span>Show:</span> _MENU_',
                                paginate: { 'first': 'First', 'last': 'Last', 'next': '&rarr;', 'previous': '&larr;' }
                            },
                            scrollY: 800,
                            scrollX: 300,
                            scrollCollapse: true,
                            destroy: true,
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
                        });
                    $('input[type=search]').attr('placeholder', 'Type to filter...');
                    $('.dataTables_length select').select2({
                        minimumResultsForSearch: Infinity,
                        width: 'auto'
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

async function sop_mapping_get_line_name() {
	data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'GET_LINE_NAME',
		'IN_DATA': 'NO_NEED'
	}
	await call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				var dt = RemoveNull(response.Data);
				if (dt.length > 0) {
					const selectElement = document.getElementById('sop_mapping_search_line_name');
					selectElement.innerHTML = '';
					const defaultOption = document.createElement('option');
					defaultOption.text = 'ALL';
					selectElement.add(defaultOption);
					dt.forEach(item => {
						const option = document.createElement('option');
						option.value = item.LINE_NAME; 
						option.text = item.LINE_NAME; 
						selectElement.add(option);
					});
				}
			}
		})
		.catch(error => {
			console.error('Error during POST request:', error);
		});
}

function sop_mapping_format_date(input_date) {
    const datetimeInput = document.getElementById(input_date).value;
    const date = new Date(datetimeInput);

    if (!isNaN(date.getTime())) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        const seconds = String(date.getSeconds()).padStart(2, '0');

        const formattedDate = `${year}/${month}/${day} ${hours}:${minutes}:${seconds}`;
        return formattedDate;
    } else {
        return '';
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

function generateSOPCode() {
    const now = new Date();
    const year = now.getFullYear().toString().slice(-2);
    const month = (now.getMonth() + 1).toString().padStart(2, '0');
    const day = now.getDate().toString().padStart(2, '0');
    const hour = now.getHours().toString().padStart(2, '0');
    const minute = now.getMinutes().toString().padStart(2, '0');
    const second = now.getSeconds().toString().padStart(2, '0');
    return `SOP${year}${month}${day}${hour}${minute}${second}`;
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

function sop_mapping_blockUI(loaderElements) {
    $(loaderElements).block({
        message: '<i class="icon-spinner6 spinner" style="font-size: 40px"></i>',
        overlayCSS: {
            backgroundColor: '#1B2024',
            opacity: 0.15,
            cursor: 'wait'
        },
        css: {
            border: 0,
            padding: 0,
            backgroundColor: 'none',
            color: '#374a58',
        }
    });
}

function sop_mapping_UnblockUI(loaderElements) {
    return new Promise((resolve) => {
        const interval = setInterval(() => {
            if (statusRun === true) {
                clearInterval(interval);
                $(loaderElements).unblock();
                resolve(); 
            }
        }, 100);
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