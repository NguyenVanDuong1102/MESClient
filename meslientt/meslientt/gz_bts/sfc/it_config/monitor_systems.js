var monitor_systems_in_db = 'APTEST';
var monitor_systems_in_sp = "MES1.IT_CONFIG_MONITOR_SP";
let monitor_systems_rowid = '';
$(function() {
	$('#monitor_systems-function-name').html(function_name);
	monitor_systems_search_all();
		
	$('#monitor_systems-btnSaveInsert').click(function () {
		if(monitor_systems_check_input('insert')){
			monitor_systems_insert_system_name();
			$('#monitor_systems-insert_modal').modal('toggle');
		}else{
			return false;
		}
		
    });
	
	$('#monitor_systems-btnCancelInsert').click(function () {
		$('#monitor_systems-insert_modal').modal('toggle');
    });
	
	$('#monitor_systems-btnSaveUpdate').click(function () {
		if(monitor_systems_check_input('update')){
			monitor_systems_update_rowid(monitor_systems_rowid);
			$('#monitor_systems-update-modal').modal('toggle');
		}else{
			return false;
		}
    });
	
	$('#monitor_systems-btnCancelUpdate').click(function () {
		$('#monitor_systems-update-modal').modal('toggle');
    });
	
	$('#monitor_systems-btnConfirmDelete').click(function () {
		monitor_systems_delete_rowid(monitor_systems_rowid);
		$('#monitor_systems-show-data-delete-modal').modal('toggle');
    });
	
	$('#monitor_systems-btnCancelDelete').click(function () {
		$('#monitor_systems-show-data-delete-modal').modal('toggle');
    });
	
	/*--------------Load Modal-------------*/
	
	$('#monitor_systems-show-data-update-modal').on('show.bs.modal', function (event) {
		monitor_systems_rowid = $(event.relatedTarget).data('val');
		monitor_systems_search_rowid(monitor_systems_rowid);
	});
	$('#monitor_systems-search_modal').on('show.bs.modal', function (event) {
		monitor_systems_rowid = $(event.relatedTarget).data('val');
		monitor_systems_search_rowid(monitor_systems_rowid);
		//search_system(rowid);
		//search_system();
	});
	
	$('#monitor_systems-show-data-delete-modal').on('show.bs.modal', function (event) {
		monitor_systems_rowid = $(event.relatedTarget).data('val');
		console.log(monitor_systems_rowid);
	});
	/*------------End Load Modal------------*/

});

function monitor_systems_check_input(model_type){
	return true;// remove check input
}

function monitor_systems_search_all() {
	data_input = {
		'IN_DB': monitor_systems_in_db,
		'IN_SP': monitor_systems_in_sp,
		'IN_EVENT': 'MONITOR_SYSTEMS_SEARCH',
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
				monitor_systems_remove_old_add_new_table('monitor_systems-div_table','monitor_systems-show-data');
				show_datagrid(dt, '#monitor_systems-show-data', script_input);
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


function monitor_systems_insert_system_name() {	
	data_input = {
		'IN_DB': monitor_systems_in_db,
		'IN_SP': monitor_systems_in_sp,
		'IN_EVENT': 'MONITOR_SYSTEMS_INSERT',
		'IN_DATA':  "{'EDIT_EMP': '" + sessionStorage.getItem("EMP_NO").trim() +
		"', 'SERVER_IP': '" + $("#monitor_systems-SERVER_IP-i").val().trim() +
		"', 'APP_NAME': '" + $("#monitor_systems-APP_NAME-i").val().trim() +
		"', 'FACTORY': '" + $("#monitor_systems-factory-i").find('option').filter(':selected').val().trim()+
		"', 'APP_TYPE': '" + $("#monitor_systems-APP_TYPE-i").val().trim() +
		"', 'EMP_NO': '" + sessionStorage.getItem("EMP_NO") +
		"', 'IP_CLIENT': '" + sessionStorage.getItem("IP_CLIENT") +
		"', 'OWNER': '" + $("#monitor_systems-OWNER-i").val().trim() +
		"', 'FLAG': '" + $("#monitor_systems-FLAG-i").find('option').filter(':selected').text().trim() +
		"', 'MAIL_TO': '" + $("#monitor_systems-mailto-i").val().trim() +
		"', 'MAIL_CC': '" + $("#monitor_systems-mailcc-i").val().trim() +
		"', 'MAIL_BCC': '" + $("#monitor_systems-mailbcc-i").val().trim() +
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
			monitor_systems_search_all();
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


function monitor_systems_search_rowid(rowid_input) {
	data_input = {
		'IN_DB': monitor_systems_in_db,
		'IN_SP': monitor_systems_in_sp,
		'IN_EVENT': 'MONITOR_SYSTEMS_SEARCH',
		'IN_DATA': '{"ACTION": "ROWID", "ITEM": "' + rowid_input + '"}'
	}
	call_api(data_input)
	.then(response => {
		if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
			var dt = RemoveNull(response.Data);
			if (dt.length > 0) {
				$('#monitor_systems-SERVER_IP-i1').val(dt[0].SERVER_IP);
				$('#monitor_systems-APP_NAME-i1').val(dt[0].APP_NAME);
				$('#monitor_systems-APP_TYPE-i1').val(dt[0].APP_TYPE);
				$('#monitor_systems-OWNER-i1').val(dt[0].OWNER) ;
				$('#monitor_systems-FLAG-i1').val(dt[0].FLAG);
				$("#monitor_systems-factory-i1").val(dt[0].FACTORY);
				$('#monitor_systems-mailto-i1').val(dt[0].MAIL_TO);
				$('#monitor_systems-mailcc-i1').val(dt[0].MAIL_CC);
				$('#monitor_systems-mailbcc-i1').val(dt[0].MAIL_BCC);
				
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

function monitor_systems_update_rowid(rowid_input) {
	data_input = {
		'IN_DB': monitor_systems_in_db,
		'IN_SP': monitor_systems_in_sp,
		'IN_EVENT': 'MONITOR_SYSTEMS_UPDATE',
		'IN_DATA': "{'ROWID': '" + rowid_input +
		"', 'SERVER_IP': '" + $("#monitor_systems-SERVER_IP-i1").val().trim() +
		"', 'APP_NAME': '" + $("#monitor_systems-APP_NAME-i1").val().trim() +
		"', 'APP_TYPE': '" + $("#monitor_systems-APP_TYPE-i1").val().trim() +
		"', 'OWNER': '" + $("#monitor_systems-OWNER-i1").val().trim() +
		"', 'FACTORY': '" + $("#monitor_systems-factory-i1").find('option').filter(':selected').val().trim()+
		"', 'EMP_NO': '" + sessionStorage.getItem("EMP_NO") +
		"', 'IP_CLIENT': '" + sessionStorage.getItem("IP_CLIENT") +
		"', 'FLAG': '" + $("#monitor_systems-FLAG-i1").find('option').filter(':selected').text().trim() +
		"', 'MAIL_TO': '" + $("#monitor_systems-mailto-i1").val().trim() +
		"', 'MAIL_CC': '" + $("#monitor_systems-mailcc-i1").val().trim() +
		"', 'MAIL_BCC': '" + $("#monitor_systems-mailbcc-i1").val().trim() +
		"'}"
	}
	call_api(data_input)
	.then(response => {
		if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
			swal({
				title: "Message!",
				text: "Update monitor_systems success!",
				confirmButtonColor: "#66BB6A",
				type: "success"
			});
			monitor_systems_search_all();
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

function monitor_systems_delete_rowid(rowid_input) {
	data_input = {
		'IN_DB': monitor_systems_in_db,
		'IN_SP': monitor_systems_in_sp,
		'IN_EVENT': 'MONITOR_SYSTEMS_DELETE',
		'IN_DATA': '{"ROWID": "' + rowid_input + '","EMP_NO": "' + sessionStorage.getItem("EMP_NO").trim()+ '","IP_CLIENT": "' + sessionStorage.getItem("IP_CLIENT").trim()+'"}'
	}
	console.log(data_input);
	call_api(data_input)
	.then(response => {
		if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
			swal({
				title: "Message!",
				text: "Delete monitor_systems success!",
				confirmButtonColor: "#66BB6A",
				type: "success"
			});
			monitor_systems_search_all();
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

function monitor_systems_remove_old_add_new_table(divID, tableID) {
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


