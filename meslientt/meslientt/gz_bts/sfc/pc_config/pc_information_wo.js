let in_db = sessionStorage.getItem("DB_NAME");
let in_sp = 'AP.PC_INFORMATION_WO';
var pc_information_wo_rowid = '';
$(function() {
	$('#pc_information_wo-function-name').html(function_name);
	pc_information_wo_search_all();	

   $('#pc_information_wo_reload').click(function (){
		pc_information_wo_reload();
   });
	

	$('#pc_information_wo_btnSaveUpdate').click(function () {
		//check dataInput
		var input_skuversion = document.getElementById('pc_information_wo_SKUVERSION-u').value.trim();
		var input_routeid = document.getElementById('pc_information_wo_ROUTEID-u').value.trim();
		var input_workorderqty = document.getElementById('pc_information_wo_WORKORDERQTY-u').value.trim();
		if (input_skuversion.length == 0 && input_skuversion.length == 0) {
			swal({
				title: "Message",
				text: "Input cannot be Empty!",
				confirmButtonColor: "#EF5350",
				type: "warning"
			});
			return false;
		}
		if (input_routeid.length == 0 && input_routeid.length == 0) {
			swal({
				title: "Message",
				text: "Input cannot be Empty!",
				confirmButtonColor: "#EF5350",
				type: "warning"
			});
			return false;
		}
		if (input_workorderqty.length == 0 && input_workorderqty.length == 0) {
			swal({
				title: "Message",
				text: "Input cannot be Empty!",
				confirmButtonColor: "#EF5350",
				type: "warning"
			});			
			return false;
		}
		//call API to update data
		pc_information_wo_update_rowid(pc_information_wo_rowid);	
		$('#pc_information_wo_show_data-update-modal').modal('toggle');
			
		
    });
	
	$('#pc_information_wo_btnCancelUpdate').click(function () {
		$('#pc_information_wo_show_data-update-modal').modal('toggle');
    });

	// /*--------------Load Modal-------------*/
	//call API search data by WO when press search button
	$('#pc_information_wo_btnSearch').click(function () {
		var input_str = $("#pc_information_wo_input_skuno").val().trim();
		if(input_str!=''){
			pc_information_wo_search_data(input_str);
		}else {
			pc_information_wo_search_all();
		 }
   });
   //call API search data by WO when press enter 
   $("#pc_information_wo_input_skuno").keypress(function (event) {
	var keycode = event.keycode ? event.keycode : event.which;
	if (keycode == "13") {
		if($("#pc_information_wo_input_skuno").val()!=''){
			pc_information_wo_search_data($("#pc_information_wo_input_skuno").val().trim());
		 }else{
			pc_information_wo_search_all();
		 }
	}
	});
	//auto replace all non-numeric characters with an empty string
	document.getElementById('pc_information_wo_WORKORDERQTY-u').addEventListener('input', function(event) {
		// Get the current value of the input field
		let value = event.target.value;
	
		// Replace all non-numeric characters with an empty string
		value = value.replace(/\D/g, '');
	
		// Update the value of the input field
		event.target.value = value;
	});
	//call api search ROWID when load modal UPDATE
	$('#pc_information_wo_show_data-update-modal').on('show.bs.modal', function (event) {
		type='update';
		pc_information_wo_rowid = $(event.relatedTarget).data('val');
		pc_information_wo_search_rowid(pc_information_wo_rowid);
	});
	// /*------------End Load Modal------------*/
});
function pc_information_wo_search_all() {
	data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'FIND_ALL',
		'IN_DATA': "{'EMP_NO':'"+sessionStorage.getItem("EMP_NO")+"'}"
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
				pc_information_wo_remove_old_add_new_table('pc_information_wo_div_table','pc_information_wo_show_data');				
				pc_information_wo_show_datagrid(dt, '#pc_information_wo_show_data', script_input);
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
function pc_information_wo_search_data(wo_input) {
	data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'FIND_ONE',
		'IN_DATA': "{'WO':'"+wo_input+"','EMP_NO':'"+sessionStorage.getItem("EMP_NO")+"'}"
	}
	console.log(data_input);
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
				pc_information_wo_remove_old_add_new_table('pc_information_wo_div_table','pc_information_wo_show_data');	
				pc_information_wo_show_datagrid(dt, '#pc_information_wo_show_data', script_input);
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
function pc_information_wo_search_rowid(rowid_input) {
	data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'ROWID',
		'IN_DATA': "{'ROWID':'"+rowid_input+"'}"
	}
	call_api(data_input)
	.then(response => {
		if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
			var dt = RemoveNull(response.Data);
			if (dt.length > 0) {
                $("#pc_information_wo_WORKORDERNO-u").val(dt[0].WORKORDERNO);
				$("#pc_information_wo_WORKORDERTYPE-u").val(dt[0].WORKORDERTYPE);
                $("#pc_information_wo_SKUNO-u").val(dt[0].SKUNO);
				$("#pc_information_wo_SKUVERSION-u").val(dt[0].SKUVERSION);
				$("#pc_information_wo_ROUTEID-u").val(dt[0].ROUTEID);
                $("#pc_information_wo_WORKORDERQTY-u").val(dt[0].WORKORDERQTY);
                $("#pc_information_wo_FINISHEDQTY-u").val(dt[0].FINISHEDQTY);
                $("#pc_information_wo_CLOSED-u").val(dt[0].CLOSED);								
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
function pc_information_wo_update_rowid(rowid_input) {
	data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'MODIFY',
		'IN_DATA': "{'ACTION':'MODIFY'"+
				",'ROWID':'"+rowid_input+"'"+
				",'WORKORDERNO':'"+$("#pc_information_wo_WORKORDERNO-u").val().trim()+"'"+
				",'WORKORDERTYPE':'"+$("#pc_information_wo_WORKORDERTYPE-u").find('option').filter(':selected').val().trim()+"'"+
					",'SKUNO':'"+$("#pc_information_wo_SKUNO-u").val().trim()+"'"+
					",'SKUVERSION':'"+$("#pc_information_wo_SKUVERSION-u").val().trim()+"'"+
					",'ROUTEID':'"+$("#pc_information_wo_ROUTEID-u").val().trim()+"'"+
					",'WORKORDERQTY':'"+$("#pc_information_wo_WORKORDERQTY-u").val().trim()+"'"+
					",'FINISHEDQTY':'"+$("#pc_information_wo_FINISHEDQTY-u").val().trim()+"'"+
					",'CLOSED':'"+$("#pc_information_wo_CLOSED-u").find('option').filter(':selected').val().trim()+"'"+					
					",'EMP_NO':'"+sessionStorage.getItem("EMP_NO")+"'"+
					",'IP_CLIENT': '" + sessionStorage.getItem("IP_CLIENT").trim() +"'"	+
					"}"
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
			pc_information_wo_search_data($("#pc_information_wo_WORKORDERNO-u").val().trim());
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
function pc_information_wo_remove_old_add_new_table(divID, tableID) {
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
function pc_information_wo_toggleRow(ID_rowActive,ID_rowHidden){
	var rowActive = document.getElementById(ID_rowActive);
	var rowHidden = document.getElementById(ID_rowHidden);
	rowActive.style.removeProperty("display")
	rowHidden.style.display = "none";
}
function pc_information_wo_reload(){
	pc_information_wo_toggleRow('pc_information_wo_AreaTypeInput','pc_information_wo_AreaShowDetail');
	pc_information_wo_search_all();	
}
function pc_information_wo_setDynamicID () {
	var spans = document.querySelectorAll('td[name="pc_information_wo_data"]');
	spans.forEach(function(span, index) {
		// Tạo một ID mới dựa trên chỉ số của span trong danh sách
		var newId = "pc_information_wo_data_" + (index + 1);
		// Gán ID mới cho span
		span.setAttribute("id", newId);
	});
}

function pc_information_wo_show_wo_detail_SN(array_sn){
	script_input = '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';
	pc_information_wo_remove_old_add_new_table('pc_information_wo_div_table','pc_information_wo_show_data');	
	if(array_sn.length > 0)	{
		pc_information_wo_show_datagrid(array_sn, '#pc_information_wo_show_data', script_input);
	}		
}

function pc_information_wo_show_wo_detail_WO(array_wo){
	var wo = document.getElementById('pc_information_wo_data_1');
	var skuno = document.getElementById('pc_information_wo_data_5');
	var skuversion = document.getElementById('pc_information_wo_data_9');
	var factoryID = document.getElementById('pc_information_wo_data_2');
	var wo_qty = document.getElementById('pc_information_wo_data_6');
	var finished_qty = document.getElementById('pc_information_wo_data_10');
	var closed = document.getElementById('pc_information_wo_data_3');
	var closed_date = document.getElementById('pc_information_wo_data_7');
	var production_line = document.getElementById('pc_information_wo_data_11');
	var shift = document.getElementById('pc_information_wo_data_4');
	var assign_date = document.getElementById('pc_information_wo_data_8');
	//xu ly format thoi gian
	var closeDate = new Date(array_wo[0].CLOSEDATE); 
	closeDate = closeDate.toLocaleString('vi-VN', { timeZone: 'UTC' });
	var assignDate = new Date(array_wo[0].ASSIGNDATE); 
	assignDate = assignDate.toLocaleString('vi-VN', { timeZone: 'UTC' });
	//
	console.log(array_wo[0]);
	wo.textContent = array_wo[0].WORKORDERNO;
	skuno.textContent = array_wo[0].SKUNO;
	skuversion.textContent = array_wo[0].SKUVERSION;
	factoryID.textContent = array_wo[0].FACTORYID;
	wo_qty.textContent = array_wo[0].WORKORDERQTY;
	finished_qty.textContent = array_wo[0].FINISHEDQTY;
	closed.textContent = array_wo[0].CLOSED;
	closed_date.textContent = closeDate;
	production_line.textContent = array_wo[0].PRODUCTIONLINE;
	shift.textContent = array_wo[0].SHIFT;
	assign_date.textContent = assignDate;
}

function pc_information_wo_show_wo_detail(inpu_wo){
	data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'FIND_WO_DETAIL',
		'IN_DATA': "{'WO':'"+inpu_wo+"'}"
	}
	call_api(data_input)
	.then(response => {
		if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
			var dt = RemoveNull(response.Data);
			if (dt.length > 0) {
				pc_information_wo_toggleRow('pc_information_wo_AreaShowDetail','pc_information_wo_AreaTypeInput');
				pc_information_wo_setDynamicID();
				// Mảng chứa các key từ key đầu tiên đến key thứ 11 và value tương ứng -- dung cho cac thong tin WO
				let array1 = [];
				// Mảng chứa các key từ key thứ 12 đến key thứ 16 và value tương ứng -- dung cho cac thong tin SN 
				let array2 = [];

				// Duyệt qua mỗi đối tượng trong mảng
				dt.forEach(object => {
					let tempArray1 = {}; // Đối tượng tạm thời cho mảng array1
					let tempArray2 = {}; // Đối tượng tạm thời cho mảng array2

					// Lặp qua các key trong đối tượng
					Object.keys(object).forEach((key, index) => {
						if (index < 11) {
							tempArray1[key] = object[key]; // Lưu key và value vào đối tượng tạm cho mảng array1
						} else {
							tempArray2[key] = object[key]; // Lưu key và value vào đối tượng tạm cho mảng array2
						}
					});

					// Thêm đối tượng tạm vào mảng tương ứng
					array1.push(tempArray1);
					array2.push(tempArray2);
				});
				// Loại bỏ dòng đầu tiên từ array2
				array2.shift();
				//console.log("Array 1:", array1);
				//console.log("Array 2:", array2);
				pc_information_wo_show_wo_detail_WO(array1);
				pc_information_wo_show_wo_detail_SN(array2);	
				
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

function pc_information_wo_show_datagrid(dt, id_table, script) {
    /*-----Begin Add thead-----*/
	thead = '<thead><tr class="bg-primary">';
	$.each(dt[0], function (i, dt_thead) {
		if(i.trim().toUpperCase()  == 'RADIO' || i.trim().toUpperCase()  == 'CHECKBOX')
			thead += '<th></th>';
		else
			thead += '<th>' + i.toUpperCase() + '</th>';
	});
	thead += '</tr></thead>';
	/*-----End Add thead------*/
	
	/*-----Begin Add tbody-----*/
	tbody = '<tbody>';
	$.each(dt, function (i, dt_tbody) {
		tbody += '<tr>';
		$.each(dt_tbody, function (key, val_data) {
			if (key.trim().toUpperCase() == 'ACTION')
			{
				tbody += '<td>' +
							'<ul class="icons-list" style="text-align: center;">' +
								'<li class="text-primary-600"><a href="#" data-val="' + val_data + '" data-toggle="modal" data-target="' + id_table + '-update-modal"><i class="icon-pencil7"></i></a></li>' +								
							'</ul>' +
						'</td>';
			}
			else if (key.trim().toUpperCase() == 'WORKORDERNO' || key.trim().toUpperCase() == 'PACKNO')
			{
				tbody +=
                    '<td style="text-align: center;">' +
                    '<a href="javascript:void(0)" onclick="pc_information_wo_show_wo_detail(\'' + val_data + '\')" data-val="' + val_data + '" id="wo_' + val_data + '"><u>'+val_data+'</u></a>'+
                '</td>';
			}			
			else
			{
				tbody += '<td>' + val_data + '</td>';
			}
		});
		tbody += '</tr>';
	});
	tbody += '</tbody>' + script;
	/*-----End Add tbody-----*/
	$(id_table).html(thead + tbody);
	$('.table').removeClass("datatable-button-init-basic");
}