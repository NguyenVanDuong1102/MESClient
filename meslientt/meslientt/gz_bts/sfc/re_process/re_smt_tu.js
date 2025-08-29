in_db = sessionStorage.getItem("DB_NAME");
in_sp = 'AP.RE_SMT_TU';
//var re_smt_tu_department = '';
var re_smt_tu_skuno = '';
var re_smt_tu_batchno = '';
var script = '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
	'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
	'<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
	'<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
	'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
	'<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';
$(function () {
	$('#re_smt_tu-function-name').html(function_name);
	page_load();
	get_input_data();
	$('#re_smt_tu_input_serialno').select();
});

function page_load() {
	data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'CHECK_DEPARTMENT',
		'IN_DATA': "{'EMP_NO':'" + sessionStorage.getItem("EMP_NO") + "'}"
	}
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				var dt = RemoveNull(response.Data);
				re_smt_tu_batchno = re_smt_tu_get_batchno();
				//show_labelDepartment(dt);
				//show_input_field();
			} else {
				swal({
					title: "Message",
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
function get_input_data() {
	$("#re_smt_tu_input_serialno").keypress(function (event) {//event when type enter
		var keycode = event.keycode ? event.keycode : event.which;
		if (keycode == "13") {
			var input_serialno = document.getElementById('re_smt_tu_input_serialno').value.trim();
			txtSerialNo_Keypress(input_serialno);
			$('#re_smt_tu_input_serialno').focus();
		}
	});
	$("#re_smt_tu_input_serialno").on('input', function () {//event when text change
		var input_serialno = document.getElementById('re_smt_tu_input_serialno');
		// Replace special characters with an empty string in the input value
		input_serialno.value = input_serialno.value.replace(/[^\w\s]/gi, '');
		input_serialno.value = input_serialno.value.replace(/\s/g, '');
		re_smt_tu_show_warning('Typing.......');
	});
}
function save_log(emp_no, action_type, action_desc, message) {
	data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'SAVE_LOG',
		'IN_DATA': "{'EMP_NO':'" + emp_no + "','ACTION_TYPE':'" + action_type + "','ACTION_DESC':'" + action_desc + "','IP_CLIENT':'" + sessionStorage.getItem('IP_CLIENT') + "', 'LANGUAGE':'" + sessionStorage.getItem('LANGUAGE') + "'}"
	}
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				//re_smt_tu_show_success(message);
			} else {
				re_smt_tu_show_success(response.Message);
			}
		})
		.catch(error => {
			re_smt_tu_show_error('Error during POST request:' + error);
		});
}
function txtSerialNo_Keypress(input_sn) {
	data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'CHECK_SERIALNO',
		'IN_DATA': "{'SERIALNO':'" + input_sn + "','TYPE':'" + $('#re_smt_tu_select_station').val() + "','BATCHNO':'" + re_smt_tu_batchno + "', 'LANGUAGE':'" + sessionStorage.getItem('LANGUAGE') + "'}"
	}
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				re_smt_tu_checkin(input_sn,$('#re_smt_tu_select_station').val(),re_smt_tu_batchno);	
				re_smt_tu_show_success(response.Message);
				$('#re_smt_tu_input_serialno').select();
			} else {
				re_smt_tu_show_error(response.Message);
				$('#re_smt_tu_input_serialno').select();
			}
		})
		.catch(error => {
			re_smt_tu_show_error('Error during POST request:' + error);
			$('#re_smt_tu_input_serialno').select();
		});
}
function re_smt_tu_checkin(input_sn, station, batcho) {
	data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'SMT_TU_CHECKIN',
		'IN_DATA': "{'SERIALNO':'" + input_sn + "','TYPE':'" + station + "','BATCHNO':'" + batcho + "','EMP_NO':'"+sessionStorage.getItem("EMP_NO")+"', 'LANGUAGE':'" + sessionStorage.getItem('LANGUAGE') + "'}"
	}
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				var dt = RemoveNull(response.Data);
				//display Qty
				document.getElementById("re_smt_tu_qty").value = dt.length;
				re_smt_tu_show_success(response.Message);
				var emp_no = sessionStorage.getItem("EMP_NO");
				var action_type = 're_smt_tu_checkin ' + station;
				var action_desc = '';
				if (station == 'SMT_TU2') {
					action_desc = 'SMT_TU2(S102->F502) || SN: ' + input_sn + '; BATCHNO: ' + batcho;
				} else {
					action_desc = 'SMT_TU3(F502->S102) || SN: ' + input_sn + '; BATCHNO: ' + batcho;
				}
				re_smt_tu_remove_old_add_new_table('re_smt_tu_div_table','re_smt_tu_show_data');
				show_datagrid(dt, '#re_smt_tu_show_data', script);
				save_log(emp_no, action_type, action_desc, response.Message);
			} else {
				re_smt_tu_show_error(response.Message);
				$('#re_smt_tu_input_serialno').select();
			}
		})
		.catch(error => {
			re_smt_tu_show_error('Error during POST request:' + error);
			$('#re_smt_tu_input_serialno').select();
		});
}

function re_smt_tu_remove_old_add_new_table(divID, tableID) {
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
function re_smt_tu_show_error(message) {
	var textArea = document.getElementById('re_smt_tu_textarea_message');
	textArea.style.color = "red";
	textArea.textContent = message;
}
function re_smt_tu_show_success(message) {
	var textArea = document.getElementById('re_smt_tu_textarea_message');
	textArea.style.color = "green";
	textArea.textContent = message;
}
function re_smt_tu_show_warning(message) {
	var textArea = document.getElementById('re_smt_tu_textarea_message');
	textArea.style.color = "orange";
	textArea.textContent = message;
}
function re_smt_tu_getFormattedDateTime() {
	const now = new Date();
	const year = now.getFullYear().toString();
	const month = (now.getMonth() + 1).toString().padStart(2, '0');
	const day = now.getDate().toString().padStart(2, '0');
	const hours = now.getHours().toString().padStart(2, '0');
	const minutes = now.getMinutes().toString().padStart(2, '0');
	const seconds = now.getSeconds().toString().padStart(2, '0');

	return year + month + day + hours + minutes + seconds;
}
function re_smt_tu_get_batchno() {
	const formattedDateTime = re_smt_tu_getFormattedDateTime();
	var batchno = document.getElementById("re_smt_tu_batchno");
	batchno.value = sessionStorage.getItem("EMP_NO") + formattedDateTime;
	return batchno.value;
}
