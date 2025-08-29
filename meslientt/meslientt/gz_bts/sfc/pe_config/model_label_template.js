in_db = sessionStorage.getItem("DB_NAME");
let in_sp = 'AP.MODEL_LABEL_TEMPLATE';
var model_label_template_rowid = '';
$(function() {
	$('#model_label_template-function-name').html(function_name);
	model_label_template_get_data_combobox();
	model_label_template_search_all();
	
	$('#btnSaveInsertModelLabel').click(function () {
		if ($("#model_label_template_cbb-APPLYTOFUNCTION-i").find('option').filter(':selected').text().trim() == '---choose---') {
			swal({
				title: "Message",
				text: "Please choose APPLYTOFUNCTION!",
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			$("#model_label_template_cbb-APPLYTOFUNCTION-i").focus();
			return false;
		}
		if ($("#model_label_template_cbb-ACTIONDESC-i").find('option').filter(':selected').text().trim() == '---choose---') {
			swal({
				title: "Message",
				text: "Please choose ACTIONDESC!",
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			$("#model_label_template_cbb-ACTIONDESC-i").focus();
			return false;
		}
		if ($("#model_label_template_cbb-ACTIONNAME-i").find('option').filter(':selected').text().trim() == '---choose---') {
			swal({
				title: "Message",
				text: "Please choose ACTIONNAME!",
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			$("#model_label_template_cbb-ACTIONNAME-i").focus();
			return false;
		}
		if ($("#MODEL_LABEL_TEMPLATE_SKUNO-i").val().trim() == "'" || $("#MODEL_LABEL_TEMPLATE_SKUNO-i").val().trim() == '') {
			swal({
				title: "Message",
				text: "Please input SKUNO!",
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			$("#MODEL_LABEL_TEMPLATE_SKUNO-i").focus();
			return false;
		}		
		if ($("#MODEL_LABEL_TEMPLATE_ACTIONCATEGORY-i").val().trim() == "'" || $("#MODEL_LABEL_TEMPLATE_ACTIONCATEGORY-i").val().trim() == '') {
			swal({
				title: "Message",
				text: "Please input ACTIONCATEGORY!",
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			$("#MODEL_LABEL_TEMPLATE_ACTIONCATEGORY-i").focus();
			return false;
		}	
		if ($("#MODEL_LABEL_TEMPLATE_SKUMODEL-i").val().trim() == "'" || $("#MODEL_LABEL_TEMPLATE_SKUMODEL-i").val().trim() == '') {
			swal({
				title: "Message",
				text: "Please input SKUMODEL!",
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			$("#MODEL_LABEL_TEMPLATE_SKUMODEL-i").focus();
			return false;
		}	
		if ($("#MODEL_LABEL_TEMPLATE_TEMPLATEFILE-i").val().trim() == "'" || $("#MODEL_LABEL_TEMPLATE_TEMPLATEFILE-i").val().trim() == '') {
			swal({
				title: "Message",
				text: "Please input TEMPLATEFILE!",
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			$("#MODEL_LABEL_TEMPLATE_TEMPLATEFILE-i").focus();
			return false;
		}	
		model_label_template_insert_new();
		$('#model_label_template_insert_modal').modal('toggle');
    });
	
	$('#btnCancelInsertModelLabel').click(function () {
		$('#model_label_template_insert_modal').modal('toggle');
    });
	
	$('#model_label_template_btnSaveUpdate').click(function () {
		if ($("#model_label_template_cbb-APPLYTOFUNCTION-u").find('option').filter(':selected').text().trim() == '---choose---') {
			swal({
				title: "Message",
				text: "Please choose APPLYTOFUNCTION!",
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			$("#model_label_template_cbb-APPLYTOFUNCTION-u").focus();
			return false;
		}
		if ($("#model_label_template_cbb-ACTIONDESC-u").find('option').filter(':selected').text().trim() == '---choose---') {
			swal({
				title: "Message",
				text: "Please choose ACTIONDESC!",
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			$("#model_label_template_cbb-ACTIONDESC-u").focus();
			return false;
		}
		if ($("#model_label_template_cbb-ACTIONNAME-u").find('option').filter(':selected').text().trim() == '---choose---') {
			swal({
				title: "Message",
				text: "Please choose ACTIONNAME!",
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			$("#model_label_template_cbb-ACTIONNAME-u").focus();
			return false;
		}
		if ($("#MODEL_LABEL_TEMPLATE_SKUNO-u").val().trim() == "'" || $("#MODEL_LABEL_TEMPLATE_SKUNO-u").val().trim() == '') {
			swal({
				title: "Message",
				text: "Please input SKUNO!",
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			$("#MODEL_LABEL_TEMPLATE_SKUNO-u").focus();
			return false;
		}		
		if ($("#MODEL_LABEL_TEMPLATE_ACTIONCATEGORY-u").val().trim() == "'" || $("#MODEL_LABEL_TEMPLATE_ACTIONCATEGORY-u").val().trim() == '') {
			swal({
				title: "Message",
				text: "Please input ACTIONCATEGORY!",
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			$("#MODEL_LABEL_TEMPLATE_ACTIONCATEGORY-u").focus();
			return false;
		}	
		if ($("#MODEL_LABEL_TEMPLATE_SKUMODEL-u").val().trim() == "'" || $("#MODEL_LABEL_TEMPLATE_SKUMODEL-u").val().trim() == '') {
			swal({
				title: "Message",
				text: "Please input SKUMODEL!",
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			$("#MODEL_LABEL_TEMPLATE_SKUMODEL-u").focus();
			return false;
		}	
		if ($("#MODEL_LABEL_TEMPLATE_TEMPLATEFILE-u").val().trim() == "'" || $("#MODEL_LABEL_TEMPLATE_TEMPLATEFILE-u").val().trim() == '') {
			swal({
				title: "Message",
				text: "Please input TEMPLATEFILE!",
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			$("#MODEL_LABEL_TEMPLATE_TEMPLATEFILE-u").focus();
			return false;
		}
		type = 'update';	
		model_label_template_update_rowid(model_label_template_rowid);	
		$('#model_label_template_show_data-update-modal').modal('toggle');
    });
	
	$('#model_label_template_btnCancelUpdate').click(function () {
		$('#model_label_template_show_data-update-modal').modal('toggle');

    });
	
	$('#model_label_template_btnConfirmDelete').click(function () {
		model_label_template_delete_rowid(model_label_template_rowid);
		$('#model_label_template_show_data-delete-modal').modal('toggle');
    });
	
	$('#model_label_template_btnCancelDelete').click(function () {
		$('#model_label_template_show_data-delete-modal').modal('toggle');
    });
	
	// /*--------------Load Modal-------------*/

	$('#model_label_template_btnSearch').click(function () {
		if($("#model_label_template_input_skuno").val()!=''){
		   model_label_template_search_data($("#model_label_template_input_skuno").val().trim());
		}else{
			model_label_template_search_all();
		 }
   });
   $("#model_label_template_input_skuno").keypress(function (event) {
	var keycode = event.keycode ? event.keycode : event.which;
	if (keycode == "13") {
		if($("#model_label_template_input_skuno").val()!=''){
			//alert($("#input_skuno").val());
			model_label_template_search_data($("#model_label_template_input_skuno").val().trim());
		 }else{
			model_label_template_search_all();
		 }
	}
	});
	$("#model_label_template_input_skuno").on('input',function (){
		var skuno = $("#model_label_template_input_skuno").val().trim();
		//remove special characters
		//$("#model_label_template_input_skuno").val(skuno.replace(/[^\w\s]/gi, '').toUpperCase());
		$("#model_label_template_input_skuno").val(skuno.replace(/[\\'"\t]/gi, '').toUpperCase());
	});
	$('#model_label_template_insert_modal').on('show.bs.modal', function (event) {
		type = "insert";
		model_label_template_rowid='';
		model_label_template_get_rowid();
		if(model_label_template_rowid != ""){
			model_label_template_search_rowid(model_label_template_rowid);
		}
	});
	$('#model_label_template_show_data-update-modal').on('show.bs.modal', function (event) {
		type = 'update';
		model_label_template_rowid = $(event.relatedTarget).data('val');
		model_label_template_search_rowid(model_label_template_rowid);		
	});
	
	$('#model_label_template_show_data-delete-modal').on('show.bs.modal', function (event) {
		model_label_template_rowid = $(event.relatedTarget).data('val');
	});
	// /*------------End Load Modal------------*/
});

function model_label_template_search_all() {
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
				remove_old_add_new_table('model_label_template_div_table', 'model_label_template_show_data');
				show_datagrid(dt, '#model_label_template_show_data', script_input);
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

function model_label_template_search_data(skuno){
	data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'FIND_ONE',
		'IN_DATA': "{'SKUNO':'"+skuno+"'}"
	}
	call_api(data_input)
	.then(response => {
		if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
			var dt = RemoveNull(response.Data);
			if (dt.length > 0) {
				//remove_old_add_new_table('model_label_template_div_table','model_label_template_show_data');							
				script_input = '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';
				remove_old_add_new_table('model_label_template_div_table', 'model_label_template_show_data');
				show_datagrid(dt, '#model_label_template_show_data', script_input);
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

function model_label_template_search_rowid(rowid_input) {
	data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'ROWID',
		'IN_DATA': "{'ACTION':'ROWID','ROWID':'"+rowid_input+"'}"
	}
	call_api(data_input)
	.then(response => {
		if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
			var dt = RemoveNull(response.Data);
			if (dt.length > 0) {
				if(type =='update'){
					$("#model_label_template_cbb-APPLYTOFUNCTION-u").val(dt[0].APPLYTOFUNCTION);
					$("#MODEL_LABEL_TEMPLATE_SKUNO-u").val(dt[0].SKUNO);
					$("#model_label_template_cbb-ACTIONNAME-u").val(dt[0].ACTIONNAME);
					$("#MODEL_LABEL_TEMPLATE_ACTIONCATEGORY-u").val(dt[0].ACTIONCATEGORY);
					$("#MODEL_LABEL_TEMPLATE_SKUMODEL-u").val(dt[0].SKUMODEL);
					$("#model_label_template_cbb-ACTIONDESC-u").val(dt[0].ACTIONDESC);
					$("#MODEL_LABEL_TEMPLATE_TEMPLATEFILE-u").val(dt[0].TEMPLATEFILE);
					$("#MODEL_LABEL_TEMPLATE_FUNCTION_CODE-u").val(dt[0].FUNCTION_CODE);
				}else{
					$("#model_label_template_cbb-APPLYTOFUNCTION-i").val(dt[0].APPLYTOFUNCTION);
					$("#MODEL_LABEL_TEMPLATE_SKUNO-i").val(dt[0].SKUNO);
					$("#model_label_template_cbb-ACTIONNAME-i").val(dt[0].ACTIONNAME);
					$("#MODEL_LABEL_TEMPLATE_ACTIONCATEGORY-i").val(dt[0].ACTIONCATEGORY);
					$("#MODEL_LABEL_TEMPLATE_SKUMODEL-i").val(dt[0].SKUMODEL);
					$("#model_label_template_cbb-ACTIONDESC-i").val(dt[0].ACTIONDESC);
					$("#MODEL_LABEL_TEMPLATE_TEMPLATEFILE-i").val(dt[0].TEMPLATEFILE);
					$("#MODEL_LABEL_TEMPLATE_FUNCTION_CODE-i").val(dt[0].FUNCTION_CODE);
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

function model_label_template_insert_new() {
	const currentTime = new Date();
	var template_link = $("#MODEL_LABEL_TEMPLATE_TEMPLATEFILE-i").val().trim().replaceAll('\\','%');
	data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'ADD',
		'IN_DATA': "{'ACTION':'ADD'"+
					",'APPLYTOSECTION':'"+$("#MODEL_LABEL_TEMPLATE_APPLYTOSECTION-i").val().trim()+"'  "+
					",'APPLYTOFUNCTION':'"+$("#model_label_template_cbb-APPLYTOFUNCTION-i").find('option').filter(':selected').text().trim()+"'  "+
					",'SKUNO':'"+$("#MODEL_LABEL_TEMPLATE_SKUNO-i").val().trim()+"' "+
					",'ACTIONNAME':'"+$("#model_label_template_cbb-ACTIONNAME-i").find('option').filter(':selected').text().trim()+"'     "+
					",'APPLYTOCATEGORY':'"+$("#MODEL_LABEL_TEMPLATE_APPLYTOCATEGORY-i").val().trim()+"'   "+
					",'ACTIONCATEGORY':'"+$("#MODEL_LABEL_TEMPLATE_ACTIONCATEGORY-i").val().trim()+"' "+
					",'SKUMODEL':'"+$("#MODEL_LABEL_TEMPLATE_SKUMODEL-i").val().trim()+"'    "+
					",'ACTIONDESC':'"+$("#model_label_template_cbb-ACTIONDESC-i").find('option').filter(':selected').text().trim()+"'   "+
					",'TEMPLATEFILE':'"+template_link+"'  "+
					",'LASTEDITDT':'"+currentTime.toLocaleString()+"'   "+
					",'LASTEDITBY':'"+sessionStorage.getItem("EMP_NO")+"' "+
					",'IP_CLIENT': '" + sessionStorage.getItem("IP_CLIENT").trim() +"'"	+
					",'FUNCTION_CODE':'"+$("#MODEL_LABEL_TEMPLATE_FUNCTION_CODE-i").val().trim()+"'" +
					",'LANGUAGE': '" + sessionStorage.getItem("LANGUAGE").trim() +"'}"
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
			model_label_template_search_all();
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

function model_label_template_update_rowid(rowid_input) {
	const currentTime = new Date();
	var template_link = $("#MODEL_LABEL_TEMPLATE_TEMPLATEFILE-u").val().trim().replaceAll('\\', '%');
	data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'MODIFY',
		'IN_DATA': "{'ACTION':'MODIFY'"+
				",'ROWID':'"+rowid_input+"'     "+
				",'APPLYTOSECTION':'"+$("#MODEL_LABEL_TEMPLATE_APPLYTOSECTION-u").val().trim()+"'  "+
				",'APPLYTOFUNCTION':'"+$("#model_label_template_cbb-APPLYTOFUNCTION-u").find('option').filter(':selected').text().trim()+"'  "+
				",'SKUNO':'"+$("#MODEL_LABEL_TEMPLATE_SKUNO-u").val().trim()+"' "+
				",'ACTIONNAME':'"+$("#model_label_template_cbb-ACTIONNAME-u").find('option').filter(':selected').text().trim()+"'     "+
				",'APPLYTOCATEGORY':'"+$("#MODEL_LABEL_TEMPLATE_APPLYTOCATEGORY-u").val().trim()+"'   "+
				",'ACTIONCATEGORY':'"+$("#MODEL_LABEL_TEMPLATE_ACTIONCATEGORY-u").val().trim()+"' "+
				",'SKUMODEL':'"+$("#MODEL_LABEL_TEMPLATE_SKUMODEL-u").val().trim()+"'    "+
				",'ACTIONDESC':'"+$("#model_label_template_cbb-ACTIONDESC-u").find('option').filter(':selected').text().trim()+"' "+
				",'TEMPLATEFILE':'"+template_link+"'"+
				",'LASTEDITDT':'"+currentTime.toLocaleString()+"'   "+
				",'LASTEDITBY':'"+sessionStorage.getItem("EMP_NO")+"' "+
				",'IP_CLIENT': '" + sessionStorage.getItem("IP_CLIENT").trim() +"'"	+
				",'FUNCTION_CODE':'"+$("#MODEL_LABEL_TEMPLATE_FUNCTION_CODE-u").val().trim()+"'}"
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
			model_label_template_search_data($("#MODEL_LABEL_TEMPLATE_SKUNO-u").val().trim());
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

function model_label_template_delete_rowid(rowid_input) {
	data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'DELETE',
		'IN_DATA': "{'ACTION':'DELETE','ROWID':'"+rowid_input+"'"+
		",'LASTEDITBY':'"+sessionStorage.getItem("EMP_NO")+"' "+		
		",'IP_CLIENT': '" + sessionStorage.getItem("IP_CLIENT").trim() +"'}"	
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
			var dt = RemoveNull(response.Data);	
			script_input = '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';
				remove_old_add_new_table('model_label_template_div_table', 'model_label_template_show_data');
				show_datagrid(dt, '#model_label_template_show_data', script_input);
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



function model_label_template_get_rowid(){
	var radioInputs = document.querySelectorAll('#model_label_template_show_data input[type="radio"]');
	radioInputs.forEach(function(input){
		if(input.checked){
			model_label_template_rowid = input.getAttribute('data-val');
		}
	})
}

function model_label_template_get_data_combobox(){
	data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'SEARCH_COMBO_BOX',
		'IN_DATA': "{'INPUT':'NO_NEED'}"	
	}
	call_api(data_input)
	.then(response => {
		if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
			var dt = RemoveNull(response.Data);
			if(dt.length > 0){
				var stringHTML_APPLYTOFUNCTION = '<option value="null" selected>---choose---</option>',
				stringHTML_ACTIONNAME = '<option value="null" selected>---choose---</option>',
				stringHTML_ACTIONDESC = '<option value="null" selected>---choose---</option>';
				for(var i = 0 ; i < dt.length ; i++){
					if(dt[i].APPLYTOFUNCTION != ''){
						stringHTML_APPLYTOFUNCTION += '<option value="'+dt[i].APPLYTOFUNCTION +'">'+dt[i].APPLYTOFUNCTION+'</option>';
					}else if(dt[i].ACTIONNAME != ''){
						stringHTML_ACTIONNAME += '<option value="'+dt[i].ACTIONNAME +'">'+dt[i].ACTIONNAME+'</option>';
					}else if(dt[i].ACTIONDESC != ''){
						stringHTML_ACTIONDESC += '<option value="'+dt[i].ACTIONDESC +'">'+dt[i].ACTIONDESC+'</option>';
					}
				}
				$('#model_label_template_cbb-ACTIONDESC-i').html(stringHTML_ACTIONDESC);
				$('#model_label_template_cbb-ACTIONDESC-u').html(stringHTML_ACTIONDESC);
				$('#model_label_template_cbb-ACTIONNAME-i').html(stringHTML_ACTIONNAME);
				$('#model_label_template_cbb-ACTIONNAME-u').html(stringHTML_ACTIONNAME);
				$('#model_label_template_cbb-APPLYTOFUNCTION-i').html(stringHTML_APPLYTOFUNCTION);
				$('#model_label_template_cbb-APPLYTOFUNCTION-u').html(stringHTML_APPLYTOFUNCTION);
			}	
		} else {
			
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

