var monitor_app_web_in_db = 'APTEST';
var monitor_app_web_in_sp = "MES1.IT_CONFIG_MONITOR_SP";
let monitor_app_web_rowid = '';
$(function() {
	$('#monitor_app_web-function-name').html(function_name);
	monitor_app_web_search_all();
		
	$('#monitor_app_web-btnSaveInsert').click(function () {
		if(monitor_app_web_check_input('insert')){
			monitor_app_web_insert_system_name();
			$('#monitor_app_web-insert_modal').modal('toggle');
		}else{
			return false;
		}
		
    });
	
	$('#monitor_app_web-btnCancelInsert').click(function () {
		$('#monitor_app_web-insert_modal').modal('toggle');
    });
	
	$('#monitor_app_web-btnSaveUpdate').click(function () {
		if(monitor_app_web_check_input('update')){
			monitor_app_web_update_rowid(monitor_app_web_rowid);
			$('#monitor_app_web-update-modal').modal('toggle');
		}else{
			return false;
		}
    });
	
	$('#monitor_app_web-btnCancelUpdate').click(function () {
		$('#monitor_app_web-update-modal').modal('toggle');
    });
	
	$('#monitor_app_web-btnConfirmDelete').click(function () {
		monitor_app_web_delete_rowid(monitor_app_web_rowid);
		$('#monitor_app_web-show-data-delete-modal').modal('toggle');
    });
	
	$('#monitor_app_web-btnCancelDelete').click(function () {
		$('#monitor_app_web-show-data-delete-modal').modal('toggle');
    });
	
	/*--------------Load Modal-------------*/
	
	$('#monitor_app_web-show-data-update-modal').on('show.bs.modal', function (event) {
		monitor_app_web_rowid = $(event.relatedTarget).data('val');
		monitor_app_web_search_rowid(monitor_app_web_rowid);
	});
	$('#monitor_app_web-search_modal').on('show.bs.modal', function (event) {
		monitor_app_web_rowid = $(event.relatedTarget).data('val');
		monitor_app_web_search_rowid(monitor_app_web_rowid);
		//search_system(rowid);
		//search_system();
	});
	
	$('#monitor_app_web-show-data-delete-modal').on('show.bs.modal', function (event) {
		monitor_app_web_rowid = $(event.relatedTarget).data('val');
		console.log(monitor_app_web_rowid);
	});
	/*------------End Load Modal------------*/

});

function monitor_app_web_check_input(model_type){
	return true;// remove check input
}

function monitor_app_web_search_all() {
	data_input = {
		'IN_DB': monitor_app_web_in_db,
		'IN_SP': monitor_app_web_in_sp,
		'IN_EVENT': 'MONITOR_APP_WEB_SEARCH',
		'IN_DATA': '{"ACTION":"ALL"}'
	}
	call_api(data_input)
	.then(response => {
		if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
			var dt = RemoveNull(response.Data);
			if (dt.length > 0) {
				script_input = '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';
				monitor_app_web_remove_old_add_new_table('monitor_app_web-div_table','monitor_app_web-show-data');
				show_datagrid(dt, '#monitor_app_web-show-data', script_input);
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


function monitor_app_web_insert_system_name() {
	var path_program = $("#monitor_app_web-APP_PATH-i").val().trim().replaceAll('\\','%');
	data_input = {
		'IN_DB': monitor_app_web_in_db,
		'IN_SP': monitor_app_web_in_sp,
		'IN_EVENT': 'MONITOR_APP_WEB_INSERT',
		'IN_DATA':  "{'EDIT_EMP': '" + sessionStorage.getItem("EMP_NO").trim() +
		"', 'SERVER_IP': '" + $("#monitor_app_web-SERVER_IP-i").val().trim() +
		"', 'APP_NAME': '" + $("#monitor_app_web-APP_NAME-i").val().trim() +
		"', 'FACTORY': '" + $("#monitor_app_web-factory-i").find('option').filter(':selected').val().trim()+
		"', 'APP_PATH': '" + path_program +
		"', 'APP_TYPE': '" + $("#monitor_app_web-APP_TYPE-i").find('option').filter(':selected').text().trim() +
		"', 'EMP_NO': '" + sessionStorage.getItem("EMP_NO") +
		"', 'IP_CLIENT': '" + sessionStorage.getItem("IP_CLIENT") +
		"', 'OWNER': '" + $("#monitor_app_web-OWNER-i").val().trim() +
		"', 'FLAG': '" + $("#monitor_app_web-FLAG-i").find('option').filter(':selected').text().trim() +
		"', 'MAIL_TO': '" + $("#monitor_app_web-mailto-i").val().trim() +
		"', 'MAIL_CC': '" + $("#monitor_app_web-mailcc-i").val().trim() +
		"', 'MAIL_BCC': '" + $("#monitor_app_web-mailbcc-i").val().trim() +
		"'}"
	}
	call_api(data_input)
	.then(response => {
		if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
			swal({
				title: "Message!",
				text: "Add new system_name success!",
				confirmButtonColor: "#66BB6A",
				type: "success"
			});
			monitor_app_web_search_all();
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


function monitor_app_web_search_rowid(rowid_input) {
	data_input = {
		'IN_DB': monitor_app_web_in_db,
		'IN_SP': monitor_app_web_in_sp,
		'IN_EVENT': 'MONITOR_APP_WEB_SEARCH',
		'IN_DATA': '{"ACTION": "ROWID", "ITEM": "' + rowid_input + '"}'
	}
	call_api(data_input)
	.then(response => {
		if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
			var dt = RemoveNull(response.Data);
			if (dt.length > 0) {
				$('#monitor_app_web-SERVER_IP-i1').val(dt[0].SERVER_IP);
				$('#monitor_app_web-APP_NAME-i1').val(dt[0].APP_NAME);
				$('#monitor_app_web-APP_PATH-i1').val(dt[0].APP_PATH);
				$('#monitor_app_web-APP_TYPE-i1').val(dt[0].APP_TYPE);
				$("#monitor_app_web-factory-i1").val(dt[0].FACTORY);
				$('#monitor_app_web-OWNER-i1').val(dt[0].OWNER) ;
				$('#monitor_app_web-FLAG-i1').val(dt[0].FLAG);
				$('#monitor_app_web-mailto-i1').val(dt[0].MAIL_TO);
				$('#monitor_app_web-mailcc-i1').val(dt[0].MAIL_CC);
				$('#monitor_app_web-mailbcc-i1').val(dt[0].MAIL_BCC);
				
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

function monitor_app_web_update_rowid(rowid_input) {
	var path_program = $("#monitor_app_web-APP_PATH-i1").val().trim().replaceAll('\\','%');
	data_input = {
		'IN_DB': monitor_app_web_in_db,
		'IN_SP': monitor_app_web_in_sp,
		'IN_EVENT': 'MONITOR_APP_WEB_UPDATE',
		'IN_DATA': "{'ROWID': '" + rowid_input +
		"', 'SERVER_IP': '" + $("#monitor_app_web-SERVER_IP-i1").val().trim() +
		"', 'APP_NAME': '" + $("#monitor_app_web-APP_NAME-i1").val().trim() +
		"', 'APP_PATH': '" + path_program +
		"', 'FACTORY': '" + $("#monitor_app_web-factory-i1").find('option').filter(':selected').text().trim()+
		"', 'APP_TYPE': '" + $("#monitor_app_web-APP_TYPE-i1").find('option').filter(':selected').text().trim() +
		"', 'OWNER': '" + $("#monitor_app_web-OWNER-i1").val().trim() +
		"', 'EMP_NO': '" + sessionStorage.getItem("EMP_NO") +
		"', 'IP_CLIENT': '" + sessionStorage.getItem("IP_CLIENT") +
		"', 'FLAG': '" + $("#monitor_app_web-FLAG-i1").find('option').filter(':selected').text().trim() +
		"', 'MAIL_TO': '" + $("#monitor_app_web-mailto-i1").val().trim() +
		"', 'MAIL_CC': '" + $("#monitor_app_web-mailcc-i1").val().trim() +
		"', 'MAIL_BCC': '" + $("#monitor_app_web-mailbcc-i1").val().trim() +
		"'}"
	}
	console.log(data_input);
	call_api(data_input)
	.then(response => {
		if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
			swal({
				title: "Message!",
				text: "Update monitor_app_web success!",
				confirmButtonColor: "#66BB6A",
				type: "success"
			});
			monitor_app_web_search_all();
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

function monitor_app_web_delete_rowid(rowid_input) {
	data_input = {
		'IN_DB': monitor_app_web_in_db,
		'IN_SP': monitor_app_web_in_sp,
		'IN_EVENT': 'MONITOR_APP_WEB_DELETE',
		'IN_DATA': '{"ROWID": "' + rowid_input + '","EMP_NO": "' + sessionStorage.getItem("EMP_NO").trim()+ '","IP_CLIENT": "' + sessionStorage.getItem("IP_CLIENT").trim()+'"}'
	}
	console.log(data_input);
	call_api(data_input)
	.then(response => {
		if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
			swal({
				title: "Message!",
				text: "Delete monitor_app_web success!",
				confirmButtonColor: "#66BB6A",
				type: "success"
			});
			monitor_app_web_search_all();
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

function monitor_app_web_remove_old_add_new_table(divID, tableID) {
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


