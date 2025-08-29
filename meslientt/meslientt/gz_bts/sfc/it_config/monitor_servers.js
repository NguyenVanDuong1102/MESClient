var monitor_servers_in_db = 'APTEST';
var monitor_servers_in_sp = "MES1.IT_CONFIG_MONITOR_SP";
let monitor_servers_rowid = '';
var monitor_servers_url_api = '';
var monitor_servers_statusRun = true;
$(function() {
	$('#monitor_servers-function-name').html(function_name);
	monitor_servers_search_all();
	
	
	document.getElementById("monitor_servers-btnSaveInsert").addEventListener("click", function() {	
		//if Check
		if(this.innerText == "Check"){
			// Get all input elements with the same name attribute
			var inputs = document.querySelectorAll('input[name="monitor_servers_in4_before_check"]');
			inputs.forEach(function(input) {
				if(input.value == ''){
					monitor_servers_show_error("Please fill all fields!");
					this.innerText = "Check";
					return false;
				}
			});
			monitor_servers_url_api = document.getElementById('monitor_servers-URL_API-i').value;
			var ip_server = document.getElementById('monitor_servers-ip-sever-i').value;
			if(monitor_servers_url_api===''){
				monitor_servers_url_api = 'http://10.220.117.33:8080/MESAPI/api/MES/CallAPI';
			}else{
				monitor_servers_url_api = monitor_servers_url_api +'/api/MES/CallAPI';
			}
			monitor_servers_check_ping(monitor_servers_url_api,ip_server);
			this.innerText == "Save";
		}else{//if save
			var isCheck = monitor_servers_check_input('add');			
			if(isCheck){			
				monitor_servers_insert_server_list();
				this.innerText == "Check";
				$('#monitor_servers-insert_modal').modal('toggle');
			}else{
				monitor_servers_show_error("Fill all fields required");
			}
			
		}
	});
	

	$('#monitor_servers-ip-sever-i').on('input', function (){
		var messageLabel = document.getElementById('monitor_servers_validate-ip');
		messageLabel.setAttribute("hidden", true);
		//close more fields to continue adding server
		var divs = document.querySelectorAll('div[name="monitor_servers_in4_after_check"]');
		divs.forEach(function(div) {
			if (!div.hasAttribute("hidden")) {
				div.setAttribute("hidden", true);
			}
			var inputs = div.querySelectorAll('input');
			for (var j = 0; j < inputs.length; j++) {
				inputs[j].value = '';
			}
		});
		//chane text in button to Check
		document.getElementById("monitor_servers-btnSaveInsert").innerText = 'Check';
	});
	$('#monitor_servers-URL_API-i').on('input', function (){
		var messageLabel = document.getElementById('monitor_servers_validate-ip');
		messageLabel.setAttribute("hidden", true);
		//close more fields to continue adding server
		var divs = document.querySelectorAll('div[name="monitor_servers_in4_after_check"]');
		divs.forEach(function(div) {
			if (!div.hasAttribute("hidden")) {
				div.setAttribute("hidden", true);
			}
			var inputs = div.querySelectorAll('input');
			for (var j = 0; j < inputs.length; j++) {
				inputs[j].value = '';
			}
		});
		//chane text in button to Check
		document.getElementById("monitor_servers-btnSaveInsert").innerText = 'Check';
	});

	$('#monitor_servers-btnCancelInsert').click(function () {
		var messageLabel = document.getElementById('monitor_servers_validate-ip');
		messageLabel.setAttribute("hidden", true);
		//close more fields to continue adding server
		var divs = document.querySelectorAll('div[name="monitor_servers_in4_after_check"]');
		divs.forEach(function(div) {
			if (!div.hasAttribute("hidden")) {
				div.setAttribute("hidden", true);
			}
		});
		$('#monitor_servers-insert_modal').modal('toggle');
    });
	
	$('#monitor_servers-btnSaveUpdate').click(function () {
		if(monitor_servers_check_input('update')){
			monitor_servers_update_rowid(monitor_servers_rowid);
			$('#monitor_servers-update-modal').modal('toggle');
		}else{
			return false;
		}
		
    });
	
	$('#monitor_servers-btnCancelUpdate').click(function () {
		$('#monitor_servers-update-modal').modal('toggle');
    });
	
	$('#monitor_servers-btnConfirmDelete').click(function () {
		monitor_servers_delete_rowid(monitor_servers_rowid);
		$('#server-system-name-delete-modal').modal('toggle');
    });
	
	$('#server-system-name-btnCancelDelete').click(function () {
		$('#monitor_servers-delete-modal').modal('toggle');
    });
	
	/*--------------Load Modal-------------*/
	$('#monitor_servers-insert_modal').on('show.bs.modal', function (event) {
		var messageLabel = document.getElementById('monitor_servers_validate-ip');
		messageLabel.setAttribute("hidden", true);
		var messageLabel1 = document.getElementById('monitor_servers_validate-port_telnet');
		messageLabel1.setAttribute("hidden", true);
		//close more fields to continue adding server
		var divs = document.querySelectorAll('div[name="monitor_servers_in4_after_check"]');
		divs.forEach(function(div) {
			if (!div.hasAttribute("hidden")) {
				div.setAttribute("hidden", true);
			}
			var inputs = div.querySelectorAll('input');
			for (var j = 0; j < inputs.length; j++) {
				inputs[j].value = '';
			}
		});
		document.getElementById("monitor_servers-btnSaveInsert").innerText = "Check";
		
	});
	
	$('#monitor_servers-show-data-update-modal').on('show.bs.modal', function (event) {
		monitor_servers_rowid = $(event.relatedTarget).data('val');
		monitor_servers_search_rowid(monitor_servers_rowid);
	});
	
	$('#monitor_servers-show-data-delete-modal').on('show.bs.modal', function (event) {
		monitor_servers_rowid = $(event.relatedTarget).data('val');
		//alert(rowid);
	});
	/*------------End Load Modal------------*/

	
});

//function for on_Blur in CHECK_TELNET field
function monitor_servers_check_null(type){
	if(type =="add"){
		var inputField = document.getElementById("monitor_servers-CHECK_TELNET-i");
		var inputValue = inputField.value.trim(); // Trim to remove leading/trailing whitespace

		if (inputValue !== "") {
			// If input is not empty, call function check telnet
			var ip_server = document.getElementById('monitor_servers-ip-sever-i').value;
			monitor_servers_url_api = document.getElementById('monitor_servers-URL_API-i').value;		
			if(monitor_servers_url_api===''){
				monitor_servers_url_api = 'http://10.220.117.33:8080/MESAPI/api/MES/CallAPI';
			}else{
				monitor_servers_url_api = monitor_servers_url_api +'/api/MES/CallAPI';
			}
			monitor_servers_check_telnet(monitor_servers_url_api,ip_server,inputValue,'add');
		}else{
			var messageLabel = document.getElementById('monitor_servers_validate-port_telnet');
			messageLabel.setAttribute("hidden",true);
		}
		
	}else{
		var inputField = document.getElementById("monitor_servers-CHECK_TELNET-i1");
		var inputValue = inputField.value.trim(); // Trim to remove leading/trailing whitespace
		if (inputValue !== "") {
			// If input is not empty, call function check telnet
			var ip_server = document.getElementById('monitor_servers-ip-sever-i1').value;
			monitor_servers_url_api = document.getElementById('monitor_servers-URL_API-i1').value;		
			if(monitor_servers_url_api===''){
				monitor_servers_url_api = 'http://10.220.117.33:8080/MESAPI/api/MES/CallAPI';
			}else{
				monitor_servers_url_api = monitor_servers_url_api +'/api/MES/CallAPI';
			}
			monitor_servers_check_telnet(monitor_servers_url_api,ip_server,inputValue,'update');
		}else{
			var messageLabel = document.getElementById('monitor_servers_validate-port_telnet1');
			messageLabel.setAttribute("hidden",true);
		}
		
	}
	
}

function monitor_servers_check_ping(api,ip){
	monitor_servers_blockUI('monitor_servers-insert_modal');
	data_input = {
		'IN_EVENT': 'CHECK_PING',
		'IN_DATA': ip
	}
	call_api_check_ping(data_input,api)
	.then(response => {	
		if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
			//PING OK
			//show message OK
			var messageLabel = document.getElementById('monitor_servers_validate-ip');
			messageLabel.removeAttribute("hidden");
			messageLabel.style.color = "green";
			messageLabel.textContent  = 'Check Ping OK!'
			//show more fields to continue adding server
			var divs = document.querySelectorAll('div[name="monitor_servers_in4_after_check"]');
			divs.forEach(function(div) {
					div.removeAttribute("hidden");
			});
			//chane text in button to Save
			document.getElementById("monitor_servers-btnSaveInsert").innerText = 'Save';
		} else {
			//PING NG
			var messageLabel = document.getElementById('monitor_servers_validate-ip');
			messageLabel.removeAttribute("hidden");
			messageLabel.style.color = "red";
			messageLabel.textContent  = 'Cannot Ping from API: '+api+' to '+ip+' !';
			//close more fields to continue adding server
			var divs = document.querySelectorAll('div[name="monitor_servers_in4_after_check"]');
			divs.forEach(function(div) {
				if (!div.hasAttribute("hidden")) {
					div.setAttribute("hidden", true);
				}
			});
			//chane text in button to Check
			document.getElementById("monitor_servers-btnSaveInsert").innerText = 'Check';
		}
		
		monitor_servers_UnblockUI('monitor_servers-insert_modal');
	})
	.catch(error => {
		swal({
			title: "Call API Fail",
			text: error,
			confirmButtonColor: "#EF5350",
			type: "error"
		});
		console.error('Error during POST request:', error);
		monitor_servers_UnblockUI('monitor_servers-insert_modal');
	});
}
function monitor_servers_check_telnet(api,ip,port,type){
	data_input = {
		'IN_EVENT': 'CHECK_TELNET',
		'IN_DATA': ip+','+port
	}
	//show message OK
	if(type == 'add'){
		type = '';
	}else{
		type = '1';
	}
	var messageLabel = document.getElementById('monitor_servers_validate-port_telnet'+type);
	messageLabel.removeAttribute("hidden");
	messageLabel.style.color = "orange";
	messageLabel.textContent  = 'Checking Telnet ....';
	call_api_check_ping(data_input,api)
	.then(response => {	
		if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
			//TELNET OK
			messageLabel.style.color = "green";
			messageLabel.textContent  = 'Check Telnet OK!'
		} else {
			//TELNET NG
			messageLabel.style.color = "red";
			messageLabel.textContent  = 'Check Telnet fail!'		
		}
	})
	.catch(error => {
		swal({
			title: "Call API for Check TELNET Fail",
			text: error,
			confirmButtonColor: "#EF5350",
			type: "error"
		});
		console.error('Error during POST request:', error);
	});
}

function monitor_servers_check_input(type_check){
	if(type_check=='add'){
		var input_bu = $('#monitor_servers-BU-i').val(),
			input_physical_ip = $('#monitor_servers-physical-server-i').val(),
			input_serverName = $('#monitor_servers-server-name-i').val(),
			input_ip_server = $('#monitor_servers-ip-sever-i').val(),
			input_os = $('#monitor_servers-os-i').val(),
			input_cpu= $('#monitor_servers-cpu-i').val(),
			input_ram= $('#monitor_servers-ram-i').val(),
			input_owner= $('#monitor_servers-owner-i').val(),
			input_mailTo= $('#monitor_servers-mailto-i').val();

		if(input_bu.length <= 0 || input_physical_ip.length <= 0 || input_serverName.length <= 0 || input_ip_server.length <= 0 
			 || input_os.length <= 0 || input_cpu.length <= 0 || input_ram.length <= 0 || input_owner.length <= 0 || input_mailTo.length <= 0){
			return false;	
		}else{
			return true;
		}
	}else{//type = update
		var input_bu = $('#monitor_servers-BU-i1').val(),
			input_physical_ip = $('#monitor_servers-physical-server-i1').val(),
			input_serverName = $('#monitor_servers-server-name-i1').val(),
			input_ip_server = $('#monitor_servers-ip-sever-i1').val(),
			input_os = $('#monitor_servers-os-i1').val(),
			input_cpu= $('#monitor_servers-cpu-i1').val(),
			input_ram= $('#monitor_servers-ram-i1').val(),
			input_owner= $('#monitor_servers-owner-i1').val(),
			input_mailTo= $('#monitor_servers-mailto-i1').val();
		if(input_bu.length <= 0 || input_physical_ip.length <= 0 || input_serverName.length <= 0 || input_ip_server.length <= 0 
			 || input_os.length <= 0 || input_cpu.length <= 0 || input_ram.length <= 0 || input_owner.length <= 0 || input_mailTo.length <= 0){
			return false;	
		}else{
			return true;
		}
	}
}

function monitor_servers_show_error(message){
	swal({
		title: "Message!",
		text: message,
		confirmButtonColor: "#EF5350",
		type: "error"
	});
}
async function call_api_check_ping(data,api) {
  	const response = await fetch(api, {
    	method: 'POST',
    	headers: {
      		'Content-Type': 'application/json'
    	},
    	body: JSON.stringify(data)
  });
  return response.json();
}


function monitor_servers_search_all() {
	data_input = {
		'IN_DB': monitor_servers_in_db,
		'IN_SP': monitor_servers_in_sp,
		'IN_EVENT': 'MONITOR_SERVERS_SEARCH',
		'IN_DATA': '{"ACTION":"ALL","EMP_NO":"'+sessionStorage.getItem("EMP_NO")+'"}'
	}
	call_api(data_input)
	.then(response => {
		if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
			var dt = RemoveNull(response.Data);
			if(dt.length<=0){
				dt = [{
					'MESSAGE':'Khong tim thay du lieu!'
				}]
			}
				script_input = '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';							
								monitor_servers_remove_old_add_new_table('monitor_servers-div_table','monitor_servers-show-data');				
								show_datagrid(dt, '#monitor_servers-show-data', script_input);
			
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


function monitor_servers_insert_server_list() {
	var encode_pass = $("#monitor_servers-pwd-i").val().trim().replaceAll('\\','%');
	var encode_api = $("#monitor_servers-URL_API-i").val().trim().replaceAll('/','%');
	data_input = {
		'IN_DB': monitor_servers_in_db,
		'IN_SP': monitor_servers_in_sp,
		'IN_EVENT': 'MONITOR_SERVERS_INSERT',
		'IN_DATA':  "{'EDIT_EMP': '" + sessionStorage.getItem("EMP_NO").trim() +
		"', 'FACTORY': '" + $("#monitor_servers-factory-i").find('option').filter(':selected').val().trim() +
		"', 'BU': '" + $("#monitor_servers-BU-i").val().trim() +
		"', 'SYSTEM_TYPE': '" + $("#monitor_servers-SYSTEM_TYPE-i").val().trim() +
		"', 'SERVER_NAME': '" + $("#monitor_servers-server-name-i").val().trim() +
		"', 'FLAG': '" + $("#monitor_servers-FLAG-i").find('option').filter(':selected').val().trim() +
		"', 'PHYSICAL_IP': '" + $("#monitor_servers-physical-server-i").val().trim() +
		"', 'SERVER_IP': '" + $("#monitor_servers-ip-sever-i").val().trim() +
		"', 'URL_API': '" + encode_api +
		"', 'PORT_RDP': '" + $("#monitor_servers-PORT_RDP-i").val().trim() +
		"', 'CHECK_PING': '" + $("#monitor_servers-CHECK_PING-i").find('option').filter(':selected').val().trim() +
		"', 'CHECK_TELNET': '" + $("#monitor_servers-CHECK_TELNET-i").val().trim() +
		"', 'USERNAME': '" + $("#monitor_servers-username-i").val().trim() +
		"', 'PASSWORD': '" + encode_pass +
		"', 'EMP_NO': '" + sessionStorage.getItem("EMP_NO") +
		"', 'IP_CLIENT': '" + sessionStorage.getItem("IP_CLIENT") +
		"', 'OS': '" + $("#monitor_servers-os-i").val().trim() +
		"', 'CPU': '" + $("#monitor_servers-cpu-i").val().trim() +
		"', 'RAM': '" + $("#monitor_servers-ram-i").val().trim() +
		"', 'OWNER': '" + $("#monitor_servers-owner-i").val().trim() +
		"', 'MAIL_TO': '" + $("#monitor_servers-mailto-i").val().trim() +
		"', 'MAIL_CC': '" + $("#monitor_servers-mailcc-i").val().trim() +
		"', 'MAIL_BCC': '" + $("#monitor_servers-mailbcc-i").val().trim() + "'}"
	}
	call_api(data_input)
	.then(response => {
		if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
			swal({
				title: "Message!",
				text: "Add new ip_server success!",
				confirmButtonColor: "#66BB6A",
				type: "success"
			});
			monitor_servers_search_all();
			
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


function monitor_servers_search_rowid(rowid_input) {
	data_input = {
		'IN_DB': monitor_servers_in_db,
		'IN_SP': monitor_servers_in_sp,
		'IN_EVENT': 'MONITOR_SERVERS_SEARCH',
		'IN_DATA': '{"ACTION": "ROWID", "ITEM": "' + rowid_input + '"}'
	}
	call_api(data_input)
	.then(response => {
		if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
			var dt = RemoveNull(response.Data);
			if (dt.length > 0) {			
				$('#monitor_servers-BU-i1').val(dt[0].BU);
				$('#monitor_servers-factory-i1').val(dt[0].FACTORY);
				$('#monitor_servers-SYSTEM_TYPE-i1').val(dt[0].SYSTEM_TYPE);
				$('#monitor_servers-physical-server-i1').val(dt[0].PHYSICAL_IP);
				$('#monitor_servers-ip-sever-i1').val(dt[0].SERVER_IP) ;
				$('#monitor_servers-URL_API-i1').val(dt[0].URL_API) ;
				$('#monitor_servers-server-name-i1').val(dt[0].SERVER_NAME);
				$('#monitor_servers-FLAG-i1').val(dt[0].FLAG);
				$('#monitor_servers-PORT_RDP-i1').val(dt[0].PORT_RDP);
				$('#monitor_servers-CHECK_PING-i1').val(dt[0].CHECK_PING);
				$('#monitor_servers-CHECK_TELNET-i1').val(dt[0].CHECK_TELNET);
				$('#monitor_servers-username-i1').val(dt[0].USERNAME);
				$('#monitor_servers-pwd-i1').val(dt[0].PASSWORD);
				$('#monitor_servers-os-i1').val(dt[0].OS);
				$('#monitor_servers-cpu-i1').val(dt[0].CPU);
				$('#monitor_servers-ram-i1').val(dt[0].RAM);
				$('#monitor_servers-owner-i1').val(dt[0].OWNER);
				$('#monitor_servers-mailto-i1').val(dt[0].MAIL_TO);
				$('#monitor_servers-mailcc-i1').val(dt[0].MAIL_CC);
				$('#monitor_servers-mailbcc-i1').val(dt[0].MAIL_BCC);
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

function monitor_servers_update_rowid(rowid_input) {
	var encode_pass = $("#monitor_servers-pwd-i1").val().trim().replaceAll('\\','%');
	var encode_api = $("#monitor_servers-URL_API-i1").val().trim().replaceAll('/','%');
	data_input = {
		'IN_DB': monitor_servers_in_db,
		'IN_SP': monitor_servers_in_sp,
		'IN_EVENT': 'MONITOR_SERVERS_UPDATE',
		'IN_DATA': "{'ROWID': '" + rowid_input +
		"', 'EDIT_EMP': '" + sessionStorage.getItem("EMP_NO").trim() +
		"', 'FACTORY': '" + $("#monitor_servers-factory-i1").find('option').filter(':selected').val().trim() +
		"', 'BU': '" + $("#monitor_servers-BU-i1").val().trim() +
		"', 'SYSTEM_TYPE': '" + $("#monitor_servers-SYSTEM_TYPE-i1").find('option').filter(':selected').val().trim() +
		"', 'SERVER_NAME': '" + $("#monitor_servers-server-name-i1").val().trim() +
		"', 'FLAG': '" + $('#monitor_servers-FLAG-i1').val().trim() +
		"', 'PHYSICAL_IP': '" + $("#monitor_servers-physical-server-i1").val().trim() +
		"', 'SERVER_IP': '" + $("#monitor_servers-ip-sever-i1").val().trim() +
		"', 'URL_API': '" + encode_api +
		"', 'PORT_RDP': '" + $("#monitor_servers-PORT_RDP-i1").val().trim() +
		"', 'CHECK_PING': '" + $("#monitor_servers-CHECK_PING-i1").find('option').filter(':selected').val().trim() +
		"', 'CHECK_TELNET': '" + $("#monitor_servers-CHECK_TELNET-i1").val().trim() +
		"', 'USERNAME': '" + $("#monitor_servers-username-i1").val().trim() +
		"', 'PASSWORD': '" + encode_pass +
		"', 'EMP_NO': '" + sessionStorage.getItem("EMP_NO") +
		"', 'IP_CLIENT': '" + sessionStorage.getItem("IP_CLIENT") +
		"', 'OS': '" + $("#monitor_servers-os-i1").val().trim() +
		"', 'CPU': '" + $("#monitor_servers-cpu-i1").val().trim() +
		"', 'RAM': '" + $("#monitor_servers-ram-i1").val().trim() +
		"', 'OWNER': '" + $("#monitor_servers-owner-i1").val().trim() +
		"', 'MAIL_TO': '" + $("#monitor_servers-mailto-i1").val().trim() +
		"', 'MAIL_CC': '" + $("#monitor_servers-mailcc-i1").val().trim() +
		"', 'MAIL_BCC': '" + $("#monitor_servers-mailbcc-i1").val().trim() + "'}"
	}
	call_api(data_input)
	.then(response => {
		if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
			swal({
				title: "Message!",
				text: "Update new ip_server success!",
				confirmButtonColor: "#66BB6A",
				type: "success"
			});
			monitor_servers_search_all();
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

function monitor_servers_delete_rowid(rowid_input) {
	data_input = {
		'IN_DB': monitor_servers_in_db,
		'IN_SP': monitor_servers_in_sp,
		'IN_EVENT': 'MONITOR_SERVERS_DELETE',
		'IN_DATA': '{"ROWID": "' + rowid_input + '","EMP_NO": "' + sessionStorage.getItem("EMP_NO").trim()+'","IP_CLIENT": "'+ sessionStorage.getItem("IP_CLIENT") +'"}'
	}
	call_api(data_input)
	.then(response => {
		if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
			swal({
				title: "Message!",
				text: "Delete ip_server success!",
				confirmButtonColor: "#66BB6A",
				type: "success"
			});
			monitor_servers_search_all();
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
function monitor_servers_remove_old_add_new_table(divID, tableID) {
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

function monitor_servers_blockUI(id_needBlock){
	monitor_servers_statusRun = false;
	var loader = document.getElementById(id_needBlock);
	$(loader).block({
		message: '<i class=" icon-spinner9 spinner"></i>',
		overlayCSS: {
			backgroundColor: '#1B2024',
			opacity: 0.15,
			cursor: 'wait'
		},
		css: {
			border: 0,
			padding: 0,
			backgroundColor: 'none',
			color: '#fff'
		}
	});
}

function monitor_servers_UnblockUI(id_needUnBlock){
	monitor_servers_statusRun = true;
	var loader = document.getElementById(id_needUnBlock);
	var interval = setInterval(function () {
        if(monitor_servers_statusRun === true){
            clearInterval(interval);
            $(loader).unblock();
        }
    }, 100);
}