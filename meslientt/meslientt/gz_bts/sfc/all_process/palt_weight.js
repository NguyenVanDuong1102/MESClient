in_db = sessionStorage.getItem("DB_NAME");
in_sp = 'AP.PALT_WEIGHT';
var palt_weight_department = '';
var palt_weight_skuno = '';
var script =  '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
'<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
'<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
'<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';
$(function() {
	$('#palt_weight-function-name').html(function_name);
    page_load();	
	get_input_data();  
});
function show_input_field(){
	if(palt_weight_department===""){//check department is null or not
		var input_field = document.getElementById('palt_weight-input-field');
		input_field.classList.add('hidden');      
	}else{
		var input_field = document.getElementById('palt_weight-input-field');
		input_field.classList.remove('hidden'); 
		if(palt_weight_department=="QA"){
			var palt_weight_btn_MODIFY = document.getElementById('palt_weight_btnModify');
			var input_weight = document.getElementById('palt_weight-input-weight-field');
			var input_dimension = document.getElementById('palt_weight-input-dimension-field');
			input_weight.classList.add('hidden');
			input_dimension.classList.add('hidden');
			palt_weight_btn_MODIFY.classList.add('hidden');  
		} else{
			var palt_weight_btn_MODIFY = document.getElementById('palt_weight_btnModify');
			var input_weight = document.getElementById('palt_weight-input-weight-field');
			var input_dimension = document.getElementById('palt_weight-input-dimension-field');
			input_weight.classList.remove('hidden');
			input_dimension.classList.remove('hidden');
			palt_weight_btn_MODIFY.classList.remove('hidden');
		}
	}
}
function show_labelDepartment(dt){
    var label_department = document.querySelector('label[for="palt_weight-department"]');     
    if(dt.length == 1){
        label_department.textContent = 'You are using as : '+dt[0].FUNCTIONNAME;
		palt_weight_department = dt[0].FUNCTIONNAME;
    }else if(dt.length == 2){
        label_department.textContent = 'You are using as : '+dt[0].FUNCTIONNAME+', '+dt[1].FUNCTIONNAME;
		palt_weight_department = ''; 
    }else{
        label_department.textContent = 'You dont have permission for this function';
		palt_weight_department = ''; 
    }
}
function page_load(){
    data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'CHECK_DEPARTMENT',
		'IN_DATA': "{'EMP_NO':'"+sessionStorage.getItem("EMP_NO")+"'}"
	}
	call_api(data_input)
	.then(response => {
		if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
			var dt = RemoveNull(response.Data);
			show_labelDepartment(dt);
			show_input_field();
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
function palt_weight_enable_btn(){
	var input_weight = document.getElementById('palt_weight_input_weight');
	var input_dimension = document.getElementById('palt_weight_input_dimension');
	var palt_weight_btn_Confirm = document.getElementById('palt_weight_btnConfirmOK');
	var palt_weight_btn_Modify = document.getElementById('palt_weight_btnModify');
	input_weight.disabled = false;
	input_dimension.disabled = false;
	palt_weight_btn_Confirm.disabled = false;
	palt_weight_btn_Modify.disabled = false;
}
function palt_weight_disable_btn(){
	var input_weight = document.getElementById('palt_weight_input_weight');
	var input_dimension = document.getElementById('palt_weight_input_dimension');
	var palt_weight_btn_Confirm = document.getElementById('palt_weight_btnConfirmOK');
	var palt_weight_btn_Modify = document.getElementById('palt_weight_btnModify');
	input_weight.disabled = true;
	input_dimension.disabled = true;
	palt_weight_btn_Confirm.disabled = true;
	palt_weight_btn_Modify.disabled = true;
}
function get_input_data(){
    $("#palt_weight_input_palletID").keypress(function (event) {//event when type enter
        var keycode = event.keycode ? event.keycode : event.which;       
        if (keycode == "13") {    
            var input_palletID = document.getElementById('palt_weight_input_palletID').value.trim(); 
            palt_weight_enable_btn();
            palletID_keyPress(input_palletID);
            $('#palt_weight_input_weight').focus();
        }else{
            palt_weight_disable_btn();
			var input_weight = document.getElementById('palt_weight_input_weight');
            input_weight.value = '';
			var input_dimension = document.getElementById('palt_weight_input_dimension');
            input_dimension.value = '';
        }
    });
    $("#palt_weight_input_palletID").on('input',function () {//event when text change
        palt_weight_disable_btn();
		var input_weight = document.getElementById('palt_weight_input_weight');
		input_weight.value = '';
		var input_dimension = document.getElementById('palt_weight_input_dimension');
		input_dimension.value = '';
    }); 
	$('#palt_weight_btnConfirmOK').click(function () {//event when click button Confirm_OK	
		var input_palletID = document.getElementById('palt_weight_input_palletID').value.trim(); 
		var input_weight = document.getElementById('palt_weight_input_weight').value.trim(); 	
		var input_dimension = document.getElementById('palt_weight_input_dimension').value.trim();
		if(palt_weight_department=="QA"){			
			palt_weight_QA_Confirm(input_palletID);
		}else{
			if (input_weight.toString().length == 0 || input_dimension.toString().length == 0) {
				swal({
					title: "Message",
					text: "Date field cannot be Empty!",
					confirmButtonColor: "#EF5350",
					type: "warning"
				});
				$('#palt_weight_input_weight').focus();
				return false;
			}
			palt_weight_PD_Confirm_Maintain(palt_weight_skuno,input_palletID,input_weight,input_dimension);
		}
   	});
	$('#palt_weight_btnModify').click(function () {//event when click button Modify	
		var input_palletID = document.getElementById('palt_weight_input_palletID').value.trim(); 
		var input_weight = document.getElementById('palt_weight_input_weight').value.trim(); 
		var input_dimension = document.getElementById('palt_weight_input_dimension').value.trim(); 
		if (input_weight.toString().length == 0 || input_palletID.toString().length == 0
			|| input_dimension.toString().length == 0) {	
			swal({
				title: "Message",
				text: "Date field cannot be Empty!",
				confirmButtonColor: "#EF5350",
				type: "warning"
			});
			$('#palt_weight_input_weight').focus();
			return false;
		}	
		palt_weight_PD_Modify_weight(input_palletID,input_weight,input_dimension);
   	});
}
function palletID_keyPress(pallet_id){
    data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'CHECK_PALLET',
		'IN_DATA': "{'PALLETID':'"+pallet_id+"', 'LANGUAGE':'"+sessionStorage.getItem('LANGUAGE')+"'}"
	}
	call_api(data_input)
	.then(response => {
		if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
			var dt = RemoveNull(response.Data);
			palt_weight_remove_old_add_new_table('palt_weight_div_table','palt_weight_show_data');
			show_datagrid(dt, '#palt_weight_show_data', script);
			if(dt[0].PALLET_NO != undefined){
				if(palt_weight_department=='QA'){//when exist data (QA: Confirm, PD: Modify - cannot maintain)
					var palt_weight_btn_Modify = document.getElementById('palt_weight_btnModify');
					palt_weight_btn_Modify.disabled = false;
				}else{	
					//Enable Modify, disable Maintain 				
					var palt_weight_btn_Modify = document.getElementById('palt_weight_btnModify');
					palt_weight_btn_Modify.disabled = false;
					var palt_weight_btn_Confirm = document.getElementById('palt_weight_btnConfirmOK');
					palt_weight_btn_Confirm.disabled = true;
				}
			}else{			
				if(palt_weight_department=='QA'){//when not exist data (QA; cannot Confirm, PD: Maintain - cannot Modify)
					palt_weight_disable_btn();
				}else{
					//split skuno from message 'OK! READY FOR PD_MAINTAIN (' || Q_SKUNO || ')'
					var index_skuno =  response.Message.indexOf("(");
					palt_weight_skuno = response.Message.substr(index_skuno+1,response.Message.indexOf(")") - index_skuno).toUpperCase();	
					//Enable Maintain, disable Modify 					
					var palt_weight_btn_Modify = document.getElementById('palt_weight_btnModify');
					palt_weight_btn_Modify.disabled = true;
					var palt_weight_btn_Confirm = document.getElementById('palt_weight_btnConfirmOK');
					palt_weight_btn_Confirm.disabled = false;
				}
			}
		} else {
			var dt = RemoveNull(response.Data);
			swal({
				title: "Call API Fail",
				text: response.Message,
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			palt_weight_disable_btn();
			palt_weight_show_datagrid(dt, '#palt_weight_show_data', '');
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
function palt_weight_show_datagrid(dt, id_table, script) {
    /*-----Begin Add thead-----*/
	thead = '<thead><tr class="bg-primary" style="text-align: center;">';
	$.each(dt[0], function (i, dt_thead) {
		if(i.trim().toUpperCase()  == 'RADIO' || i.trim().toUpperCase()  == 'CHECKBOX')
			thead += '<th></th>';
		else
			thead += '<th style="text-align: center;">' + i.toUpperCase() + '</th>';
	});
	thead += '</tr></thead>';
	/*-----End Add thead------*/	
	/*-----Begin Add tbody-----*/
	tbody = '<tbody>';
	$.each(dt, function (i, dt_tbody) {
		tbody += '<tr>';
		$.each(dt_tbody, function (key, val_data) {
			tbody += '<td style="text-align: center;">' + val_data + '</td>';
		});
		tbody += '</tr>';
	});
	tbody += '</tbody>' + script;
	/*-----End Add tbody-----*/
    	
	$(id_table).html(thead + tbody);
    //$('.table').removeClass("datatable-button-init-basic");
}
function palt_weight_QA_Confirm(input_palletID){
	data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'QA_CONFIRM',
		'IN_DATA': "{'PALLETID':'"+input_palletID+"','EMP_NO':'"+sessionStorage.getItem("EMP_NO")+"','IP_CLIENT':'"+sessionStorage.getItem("IP_CLIENT")+"'}"
	}
	call_api(data_input)
	.then(response => {
		if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
			var dt = RemoveNull(response.Data);
			palt_weight_remove_old_add_new_table('palt_weight_div_table','palt_weight_show_data');
			show_datagrid(dt, '#palt_weight_show_data', script);
			swal({
				title: "QA Confirm OK",
				text: "Confirm odd pallet:"+input_palletID+" successful!",
				confirmButtonColor: "#EF5350",
				type: "success"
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
function palt_weight_PD_Confirm_Maintain(skuno,input_palletID,input_weight,input_dimension){
	data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'PD_CONFIRM_MAINTAIN',
		'IN_DATA': "{'PALLETID':'"+input_palletID+"','IP_CLIENT':'"+sessionStorage.getItem("IP_CLIENT")+"','EMP_NO':'"+sessionStorage.getItem("EMP_NO")+"','GROSS_WEIGHT':'"+input_weight+"','SKUNO':'"+skuno+"','DIMENSION':'"+input_dimension+"'}"
	}
	call_api(data_input)
	.then(response => {
		if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
			var dt = RemoveNull(response.Data);
			palt_weight_remove_old_add_new_table('palt_weight_div_table','palt_weight_show_data');
			show_datagrid(dt, '#palt_weight_show_data', script);
			//Enable Modify, disable Maintain 				
			var palt_weight_btn_Modify = document.getElementById('palt_weight_btnModify');
			palt_weight_btn_Modify.disabled = false;
			var palt_weight_btn_Confirm = document.getElementById('palt_weight_btnConfirmOK');
			palt_weight_btn_Confirm.disabled = true;
			swal({
				title: "SI Create OK",
				text: "Create odd pallet:"+input_palletID+" successful!",
				confirmButtonColor: "#EF5350",
				type: "success"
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
function palt_weight_PD_Modify_weight(input_palletID,input_weight,input_dimension){
	data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'PD_MODIFY_WEIGHT',
		'IN_DATA': "{'PALLETID':'"+input_palletID+"','IP_CLIENT':'"+sessionStorage.getItem("IP_CLIENT")+"','EMP_NO':'"+sessionStorage.getItem("EMP_NO")+"','GROSS_WEIGHT':'"+input_weight+"','DIMENSION':'"+input_dimension+"'}"
	}
	call_api(data_input)
	.then(response => {
		if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
			var dt = RemoveNull(response.Data);
			palt_weight_remove_old_add_new_table('palt_weight_div_table','palt_weight_show_data');
			show_datagrid(dt, '#palt_weight_show_data', script);
			swal({
				title: "SI Modify OK",
				text: "Modify pallet:"+input_palletID+" successful!",
				confirmButtonColor: "#EF5350",
				type: "success"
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

function palt_weight_remove_old_add_new_table(divID, tableID) {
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
