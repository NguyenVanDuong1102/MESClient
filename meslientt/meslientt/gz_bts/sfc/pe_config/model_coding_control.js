in_db = sessionStorage.getItem("DB_NAME");
let in_sp = 'AP.MODEL_CODING_CONTROL';
var model_coding_control_rowid = '';
$(function () {
	$('#model_coding_control-function-name').html(function_name);
	model_coding_control_search_all();

	$('#model_coding_control_btnSaveInsert').click(function () {
		if ($("#MODEL_CODING_CONTROL_SKUNO-i").val().trim() == "'" || $("#MODEL_CODING_CONTROL_SKUNO-i").val().trim() == '') {
			swal({
				title: "Message",
				text: "Please input SKUNO!",
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			$("#MODEL_CODING_CONTROL_SKUNO-i").focus();
			return false;
		}
		if ($("#MODEL_CODING_CONTROL_cbb-SKUCODETYPE-i").find('option').filter(':selected').text().trim() == '---choose---') {
			swal({
				title: "Message",
				text: "Please choose SKUCODETYPE!",
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			$("#MODEL_CODING_CONTROL_cbb-SKUCODETYPE-i").focus();
			return false;
		}
		if ($("#MODEL_CODING_CONTROL_cbb-SKUMARKCODE-i").find('option').filter(':selected').text().trim() == '---choose---') {
			swal({
				title: "Message",
				text: "Please choose SKUMARKCODE!",
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			$("#MODEL_CODING_CONTROL_cbb-SKUMARKCODE-i").focus();
			return false;
		}
		if ($("#MODEL_CODING_CONTROL_cbb-SNRULE-i").find('option').filter(':selected').text().trim() == '---choose---') {
			swal({
				title: "Message",
				text: "Please choose SNRULE!",
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			$("#MODEL_CODING_CONTROL_cbb-SNRULE-i").focus();
			return false;
		}
		model_coding_control_insert_new();
		$('#model_coding_control_insert_modal').modal('toggle');
	});

	$('#model_coding_control_btnCancelInsert').click(function () {
		$('#model_coding_control_insert_modal').modal('toggle');
	});

	$('#model_coding_control_btnSaveUpdate').click(function () {
		model_coding_control_update_rowid(model_coding_control_rowid);
		$('#model_coding_control_show_data-update-modal').modal('toggle');
	});

	$('#model_coding_control_btnCancelUpdate').click(function () {
		$('#model_coding_control_show_data-update-modal').modal('toggle');
	});

	$('#model_coding_control_btnConfirmDelete').click(function () {
		model_coding_control_delete_rowid(model_coding_control_rowid);
		$('#model_coding_control_show_data-delete-modal').modal('toggle');
	});

	$('#model_coding_control_btnCancelDelete').click(function () {
		$('#model_coding_control_show_data-delete-modal').modal('toggle');
	});

	// /*--------------Load Modal-------------*/
	// $('#model_coding_control_insert_modal').on('show.bs.modal', function (event) {
	// 	load_menu_group('#cbb-menu-group-i');
	// });
	$('#model_coding_control_btnCancelDelete').click(function () {
		$('#model_coding_control-delete-modal').modal('toggle');
	});
	$('#model_coding_control_btnSearch').click(function () {
		var input_str = $("#model_coding_control_input_skuno").val().trim();
		if (input_str != '') {
			model_coding_control_search_data(input_str);
		} else {
			model_coding_control_search_all();
		}
	});

	$('#MODEL_CODING_CONTROL_cbb-SKUMARKCODE-i').on('change',function (){
		model_coding_control_getSuggestion('insert');
	});
	$('#MODEL_CODING_CONTROL_cbb-SKUMARKCODE-u').on('change',function (){
		model_coding_control_getSuggestion('update');
	});

	$("#model_coding_control_input_skuno").on('input', function () {
		var skuno = $("#model_coding_control_input_skuno").val().trim();
		//remove special characters
		//$("#model_coding_control_input_skuno").val(skuno.replace(/[^\w\s]/gi, '').toUpperCase());
		$("#model_coding_control_input_skuno").val(skuno.replace(/[\\'"\t]/gi, '').toUpperCase());
	});
	$('#model_coding_control_insert_modal').on('show.bs.modal', function (event) {
		type = "insert";
		model_coding_control_rowid = '';
		model_coding_control_get_rowid();
		if (model_coding_control_rowid != "") {
			model_coding_control_search_rowid(model_coding_control_rowid);
		}
	});

	$('#model_coding_control_show_data-update-modal').on('show.bs.modal', function (event) {
		type = "update";
		model_coding_control_rowid = $(event.relatedTarget).data('val');
		model_coding_control_search_rowid(model_coding_control_rowid);

	});

	$('#model_coding_control_show_data-delete-modal').on('show.bs.modal', function (event) {
		model_coding_control_rowid = $(event.relatedTarget).data('val');

	});
	// /*------------End Load Modal------------*/
});

function model_coding_control_search_all() {
	data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'FIND_ALL',
		'IN_DATA': "{'ACTION':'FIND_ALL'}"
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
					remove_old_add_new_table('model_coding_control_div_table', 'model_coding_control_show_data');
					show_datagrid(dt, '#model_coding_control_show_data', script_input);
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

function model_coding_control_search_data(skuno_input) {
	data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'FIND_ONE',
		'IN_DATA': "{'SKUNO':'" + skuno_input + "'}"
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
					remove_old_add_new_table('model_coding_control_div_table', 'model_coding_control_show_data');
					show_datagrid(dt, '#model_coding_control_show_data', script_input);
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

function model_coding_control_search_rowid(rowid_input) {
	data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'ROWID',
		'IN_DATA': "{'ROWID':'" + rowid_input + "'}"
	}
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				var dt = RemoveNull(response.Data);
				if (dt.length > 0) {
					if (type == 'update') {
						$("#MODEL_CODING_CONTROL_SKUNO-u").val(dt[0].SKUNO);
						$("#MODEL_CODING_CONTROL_cbb-SKUCODETYPE-u").val(dt[0].SKUCODETYPE);
						$("#MODEL_CODING_CONTROL_cbb-SKUMARKCODE-u").val(dt[0].SKUMARKCODE);
						$("#MODEL_CODING_CONTROL_cbb-SNRULE-u").val(dt[0].SNRULE);
					} else {
						$("#MODEL_CODING_CONTROL_SKUNO-i").val(dt[0].SKUNO);
						$("#MODEL_CODING_CONTROL_cbb-SKUCODETYPE-i").val(dt[0].SKUCODETYPE);
						$("#MODEL_CODING_CONTROL_cbb-SKUMARKCODE-i").val(dt[0].SKUMARKCODE);
						$("#MODEL_CODING_CONTROL_cbb-SNRULE-i").val(dt[0].SNRULE);
					}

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

function model_coding_control_insert_new() {
	const currentTime = new Date();
	data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'ADD',
		'IN_DATA': "{'ACTION':'ADD'" +
			",'SKUNO':'" + $("#MODEL_CODING_CONTROL_SKUNO-i").val().trim() + "'" +
			",'SKUCODETYPE':'" + $("#MODEL_CODING_CONTROL_cbb-SKUCODETYPE-i").val().trim() + "'  " +
			",'SKUMARKCODE':'" + $("#MODEL_CODING_CONTROL_cbb-SKUMARKCODE-i").find('option').filter(':selected').text().trim() + "'  " +
			",'LASTEDITDT':'" + currentTime.toLocaleString() + "' " +
			",'LASTEDITBY':'" + sessionStorage.getItem("EMP_NO") + "'" +
			",'ISCHECK':'" + $("#MODEL_CODING_CONTROL_ISCHECK-i").val().trim() + "'  " +
			",'SNRULE':'" + $("#MODEL_CODING_CONTROL_cbb-SNRULE-i").val().trim() + "'  " +
			",'IP_CLIENT':'" + sessionStorage.getItem("IP_CLIENT") + "'" +
			",'LANGUAGE':'" + sessionStorage.getItem("LANGUAGE") + "'}"
	}
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				swal({
					title: "Message",
					text: "Add successful!",
					confirmButtonColor: "#EF5350",
					type: "success"
				});
				model_coding_control_search_data($("#MODEL_CODING_CONTROL_SKUNO-i").val().trim());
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

function model_coding_control_update_rowid(rowid_input) {
	const currentTime = new Date();
	data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'MODIFY',
		'IN_DATA': "{'ACTION':'MODIFY'" +
			",'ROWID':'" + rowid_input + "'" +
			",'SKUNO':'" + $("#MODEL_CODING_CONTROL_SKUNO-u").val().trim() + "'" +
			",'SKUCODETYPE':'" + $("#MODEL_CODING_CONTROL_cbb-SKUCODETYPE-u").val().trim() + "'  " +
			",'SKUMARKCODE':'" + $("#MODEL_CODING_CONTROL_cbb-SKUMARKCODE-u").find('option').filter(':selected').text().trim() + "'  " +
			",'LASTEDITDT':'" + currentTime.toLocaleString() + "' " +
			",'LASTEDITBY':'" + sessionStorage.getItem("EMP_NO") + "'" +
			",'ISCHECK':'" + $("#MODEL_CODING_CONTROL_ISCHECK-u").val().trim() + "'  " +
			",'SNRULE':'" + $("#MODEL_CODING_CONTROL_cbb-SNRULE-u").val().trim() + "' " +
			",'IP_CLIENT':'" + sessionStorage.getItem("IP_CLIENT") + "'}"
	}
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				swal({
					title: "Message",
					text: "Update successful!",
					confirmButtonColor: "#EF5350",
					type: "success"
				});
				model_coding_control_search_data($("#MODEL_CODING_CONTROL_SKUNO-u").val().trim());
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

function model_coding_control_delete_rowid(rowid_input) {
	data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'DELETE',
		'IN_DATA': "{'ACTION':'DELETE','ROWID':'" + rowid_input + "', 'EMP_NO':'" + sessionStorage.getItem("EMP_NO") + "', 'IP_CLIENT':'" + sessionStorage.getItem("IP_CLIENT") + "'}"
	}
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				swal({
					title: "Message",
					text: "Delete successful!",
					confirmButtonColor: "#EF5350",
					type: "success"
				});
				model_coding_control_search_all();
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

function model_coding_control_get_rowid() {
	var radioInputs = document.querySelectorAll('#model_coding_control_show_data input[type="radio"]');
	radioInputs.forEach(function (input) {
		if (input.checked) {
			model_coding_control_rowid = input.getAttribute('data-val');
		}
	})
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

function model_coding_control_getSuggestion(type){
	let id_SKUCODETYPE='',id_SNRULE ='',id_SKUMARKCODE='';
	if(type == "insert"){
		id_SKUMARKCODE = 'MODEL_CODING_CONTROL_cbb-SKUMARKCODE-i';
		id_SNRULE ='MODEL_CODING_CONTROL_cbb-SNRULE-i';
		id_SKUCODETYPE='MODEL_CODING_CONTROL_cbb-SKUCODETYPE-i';
	}else{
		id_SKUMARKCODE = 'MODEL_CODING_CONTROL_cbb-SKUMARKCODE-u';
		id_SNRULE ='MODEL_CODING_CONTROL_cbb-SNRULE-u';
		id_SKUCODETYPE='MODEL_CODING_CONTROL_cbb-SKUCODETYPE-u';
	}

	let format_sn = document.getElementById(id_SKUMARKCODE).value;
	switch(format_sn)
	{
		case 'DH.F':
			$('#'+id_SKUCODETYPE).val('CANES1');		
			$('#'+id_SNRULE).val('DH####F####');
    		break;
		case 'DH.0~DH.9':
			$('#'+id_SKUCODETYPE).val('EASUBRANGE');		
			$('#'+id_SNRULE).val('DH#########');
			break;	
		case 'DH.A':
			$('#'+id_SKUCODETYPE).val('CANES');		
			$('#'+id_SNRULE).val('DH####A####');
			break;
		case 'DH.Z':
			$('#'+id_SKUCODETYPE).val('HALOSITEBAG');		
			$('#'+id_SNRULE).val('DH####Z####');
			break;	
		default:
			$('#'+id_SKUCODETYPE).val('');		
			$('#'+id_SNRULE).val('');
	}


}