checkR107 = false;
let in_db = sessionStorage.getItem("DB_NAME");
let in_sp = "AP.SYSTEM_STATUS_TRACKING";
$(function () {
	$('#function-name').html(function_name);
	
	// Hàm để lấy giá trị tham số từ URL
// Hàm để lấy giá trị tham số từ URL
function getParameterByName(name) {
    var url = window.location.href;
    name = name.replace(/[\[\]]/g, '\\$&');
    var regex = new RegExp('[?&]' + name + '(=([^&#]*)|&|#|$)');
    var results = regex.exec(url);
    if (!results) return null;
    if (!results[2]) return '';
    return decodeURIComponent(results[2].replace(/\+/g, ' '));
}

// Lấy giá trị data-val từ URL
var dataVal = getParameterByName('data-val');

// Sử dụng dataVal trong mã JavaScript
check_sn_to_wip_report(dataVal);

// Thực hiện các thao tác khác với dataVal
// Ví dụ: document.getElementById('someElement').textContent = dataVal;



});

$("#system_status_tracking_sn").keyup(async function(e){
	if(e.keyCode === 13){
		checkR107 = false;
		if($('#system_status_tracking_sn').val().trim() == ""){
			swal({
				title: "Message",
				text: "SN is null, please input SN!",
				confirmButtonColor: "#EF5350",
				type: "warning"	
			});
			return;
		}
		else{
			$('#system_status_tracking_div_by_wo').html("");
			sys_status_tracking_remove_old_add_new_table('system_status_tracking_div_search_r107', 'system_status_tracking_search_r107');
			sys_status_tracking_remove_old_add_new_table('system_status_tracking_div_search_keypart', 'system_status_tracking_search_keypart');
			sys_status_tracking_remove_old_add_new_table('system_status_tracking_div_search_r117', 'system_status_tracking_search_r117');
			sys_status_tracking_remove_old_add_new_table('system_status_tracking_div_search_repair', 'system_status_tracking_search_repair');
			await system_status_tracking_search_r107($('#system_status_tracking_sn').val().trim().toUpperCase());
		   if (checkR107 == true) {
				checkR107 = false;
			   await system_status_tracking_search_keypart($('#system_status_tracking_sn').val().trim().toUpperCase());
			   if (checkR107 == true) {				   
				   checkR107 = false;
				   await search_117($('#system_status_tracking_sn').val().trim().toUpperCase());
				   if (checkR107 == true) {
					   checkR107 = false;
					   await system_status_tracking_search_repair($('#system_status_tracking_sn').val().trim().toUpperCase());
				   }
			   }
		   }
		  
		}
	}
})


$("#system_status_tracking_wo").keyup(function(e){
	if(e.keyCode === 13){
		if($('#system_status_tracking_wo').val().trim() == ""){
			swal({
				title: "Message",
				text: "WO is null, please input WO!",
				confirmButtonColor: "#EF5350",
				type: "warning"	
			});
			return;
		}
		else{
			$('#system_status_tracking_div_by_wo').html("");
			sys_status_tracking_remove_old_add_new_table('system_status_tracking_div_search_r107', 'system_status_tracking_search_r107');
			sys_status_tracking_remove_old_add_new_table('system_status_tracking_div_search_keypart', 'system_status_tracking_search_keypart');
			sys_status_tracking_remove_old_add_new_table('system_status_tracking_div_search_r117', 'system_status_tracking_search_r117');
			sys_status_tracking_remove_old_add_new_table('system_status_tracking_div_search_repair', 'system_status_tracking_search_repair');
			system_status_tracking_search_by_wo();
		}
	}
})


$("#system_status_tracking_btn_search_sn").click(async function(){
		checkR107 = false;
		if($('#system_status_tracking_sn').val().trim() == ""){
			swal({
				title: "Message",
				text: "SN is null, please input SN!",
				confirmButtonColor: "#EF5350",
				type: "warning"	
			});
			return;
		}
		else{
			$('#system_status_tracking_div_by_wo').html("");
			sys_status_tracking_remove_old_add_new_table('system_status_tracking_div_search_r107', 'system_status_tracking_search_r107');
			sys_status_tracking_remove_old_add_new_table('system_status_tracking_div_search_keypart', 'system_status_tracking_search_keypart');
			sys_status_tracking_remove_old_add_new_table('system_status_tracking_div_search_r117', 'system_status_tracking_search_r117');
			sys_status_tracking_remove_old_add_new_table('system_status_tracking_div_search_repair', 'system_status_tracking_search_repair');
			await system_status_tracking_search_r107($('#system_status_tracking_sn').val().trim().toUpperCase());
		   if (checkR107 == true) {
				checkR107 = false;
			   await system_status_tracking_search_keypart($('#system_status_tracking_sn').val().trim().toUpperCase());
			   if (checkR107 == true) {				   
				   checkR107 = false;
				   await search_117($('#system_status_tracking_sn').val().trim().toUpperCase());
				   if (checkR107 == true) {
					   checkR107 = false;
					   await system_status_tracking_search_repair($('#system_status_tracking_sn').val().trim().toUpperCase());
				   }
			   }
		   }
		  
		}
})

$("#system_status_tracking_btn_search_wo").click( function(){
		if($('#system_status_tracking_wo').val().trim() == ""){
			swal({
				title: "Message",
				text: "WO is null, please input WO!",
				confirmButtonColor: "#EF5350",
				type: "warning"	
			});
			return;
		}
		else{
			$('#system_status_tracking_div_by_wo').html("");
			sys_status_tracking_remove_old_add_new_table('system_status_tracking_div_search_r107', 'system_status_tracking_search_r107');
			sys_status_tracking_remove_old_add_new_table('system_status_tracking_div_search_keypart', 'system_status_tracking_search_keypart');
			sys_status_tracking_remove_old_add_new_table('system_status_tracking_div_search_r117', 'system_status_tracking_search_r117');
			sys_status_tracking_remove_old_add_new_table('system_status_tracking_div_search_repair', 'system_status_tracking_search_repair');
			system_status_tracking_search_by_wo();
		}
	
})

async function system_status_tracking_search_r107(sysserialno) {
	data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'SEARCH_R107',
		'IN_DATA': '{"SYSSERIALNO": "'+sysserialno+'"}'
	}
	console.log(checkR107);
	await call_api(data_input)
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
						show_datagrid(dt, '#system_status_tracking_search_r107', script_input);										
				}
				else {
					swal({
						title: "Message",
						text: "No data.",
						confirmButtonColor: "#EF5350",
						type: "error"	
					});
				}
				checkR107 = true;
				console.log(checkR107);
			} else {
				swal({
					title: "Call API Fail",
					text: response.Message,
					confirmButtonColor: "#EF5350",
					type: "error"
				});
				checkR107 = false;
				console.log(checkR107);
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

async function system_status_tracking_search_keypart(sysserialno) {
	data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'SEARCH_KEYPART',
		'IN_DATA': '{"SYSSERIALNO": "'+sysserialno+'"}'
	}
	console.log(checkR107);
	await call_api(data_input)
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
					show_datagrid(dt, '#system_status_tracking_search_keypart', script_input);
				}
				else{
					$('#system_status_tracking_search_keypart').html("");
				}
				checkR107 = true;
			} else {
				checkR107 = false;
				swal({	
					title: "Call API Fail",
					text: response.Message,
					confirmButtonColor: "#EF5350",
					type: "error"
				});
			}
		})
		.catch(error => {
			checkR107 = false;
			swal({
				title: "Call API Fail",
				text: error,
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			console.error('Error during POST request:', error);
		});
}

async function search_117(sysserialno) {
	data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'SEARCH_R117',
		'IN_DATA': '{"SYSSERIALNO": "'+sysserialno+'"}'
	}
	await call_api(data_input)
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

					show_datagrid(dt, '#system_status_tracking_search_r117', script_input);
				}else{
					$('#system_status_tracking_search_r117').html("");
				}
				checkR107 = true;
			} else {
				checkR107 = false;
				swal({
					title: "Call API Fail",
					text: response.Message,
					confirmButtonColor: "#EF5350",
					type: "error"
				});
			}
		})
		.catch(error => {
			checkR107 = false;
			swal({
				title: "Call API Fail",
				text: error,
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			console.error('Error during POST request:', error);
		});
}

async function system_status_tracking_search_repair(sysserialno) {
	data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'SEARCH_REPAIR',
		'IN_DATA': '{"SYSSERIALNO": "'+sysserialno+'"}'
	}
	await call_api(data_input)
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

					show_datagrid(dt, '#system_status_tracking_search_repair', script_input);
				}else{
					$('#system_status_tracking_search_repair').html("");
				}
				checkR107 = true;
			} else {
				checkR107 = false;
				swal({
					title: "Call API Fail",
					text: response.Message,
					confirmButtonColor: "#EF5350",
					type: "error"
				});
			}
		})
		.catch(error => {
			checkR107 = false;
			swal({
				title: "Call API Fail",
				text: error,
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			console.error('Error during POST request:', error);
		});
}

async function system_status_tracking_search_by_wo() {
	data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'SEARCH_BY_WO',
		'IN_DATA': '{"WO": "'+$('#system_status_tracking_wo').val().trim()+'"}'
	}
	await call_api(data_input)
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
						$('#system_status_tracking_div_by_wo').html("");			
						ttable = '<table  id = "system_status_tracking_search_by_wo" class = "table datatable-basic datatable-button-init-basic table-bordered table-striped table-hover"> </table>';
						$('#system_status_tracking_div_by_wo').html(ttable);	
					  show_datagrid(dt, '#system_status_tracking_search_by_wo', script_input);
					
				}else{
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

function sys_status_tracking_remove_old_add_new_table(divID, tableID) {
    try {
        // Remove old table
		let divChild = document.getElementById(tableID);      
        let divTable = document.getElementById(divID);
        divTable.removeChild(divChild);

        // ADD NEW TABLE
        var newTable = document.createElement("table");
        newTable.setAttribute('id', tableID);
		newTable.classList.add("table", "datatable-basic", "table-framed", "table-bordered", "table-striped", "table-hover");  
        divTable.appendChild(newTable);
    }
    catch (error) {
    }
}
async function check_sn_to_wip_report(sn)
{
	checkR107 = false;
		if(sn == ""||sn == null){
			
			return;
		}
		else{
			$('#system_status_tracking_div_by_wo').html("");
			sys_status_tracking_remove_old_add_new_table('system_status_tracking_div_search_r107', 'system_status_tracking_search_r107');
			sys_status_tracking_remove_old_add_new_table('system_status_tracking_div_search_keypart', 'system_status_tracking_search_keypart');
			sys_status_tracking_remove_old_add_new_table('system_status_tracking_div_search_r117', 'system_status_tracking_search_r117');
			sys_status_tracking_remove_old_add_new_table('system_status_tracking_div_search_repair', 'system_status_tracking_search_repair');
			await system_status_tracking_search_r107(sn);
		   if (checkR107 == true) {
				checkR107 = false;
			   await system_status_tracking_search_keypart(sn);
			   if (checkR107 == true) {				   
				   checkR107 = false;
				   await search_117(sn);
				   if (checkR107 == true) {
					   checkR107 = false;
					   await system_status_tracking_search_repair(sn);
				   }
			   }
		   }
		  
		}
}