let in_db = sessionStorage.getItem("DB_NAME");
let in_sp = 'AP.PM_DELETE_PKL';
let pm_delete_pkl_rowid = '';
let pm_delete_pkl_statusRun = true;
$(function() {
	$('#pm_delete_pkl-function-name').html(function_name);
	pm_delete_pkl_search_all();	

   
	
		// /*--------------Load Modal-------------*/
	$('#pm_delete_pkl_btnSearch').click(function () {
		var input_str = $("#pm_delete_pkl_input_dnno").val().trim();
		if(input_str!=''){
			pm_delete_pkl_search_data(input_str);
		}else {
			pm_delete_pkl_search_all();
		 }
   });
   $("#pm_delete_pkl_delete_palletID_modal").on('show.bs.modal', function (event) {
		pm_delete_pkl_rowid = $(event.relatedTarget).data('val');	
	});

	// Lắng nghe sự kiện input
	$("#pm_delete_pkl_text_dnno").on('input', function(event){
		// Lấy thẻ input DN No
		var dnNoInput = document.getElementById("pm_delete_pkl_text_dnno");
		// Nếu độ dài của chuỗi nhập vào vượt quá 30 ký tự
		if (dnNoInput.value.length > 30) {
			// Cắt chuỗi lại để chỉ giữ lại 30 ký tự đầu tiên
			dnNoInput.value = dnNoInput.value.slice(0, 30);
		}
		
	})

	$("#pm_delete_pkl_btn_delete_pallet").click(function () {
		// Lấy nội dung của textarea
		var reason = $("#pm_delete_pkl_text_reason_delete_palletID").val();
	
		// Kiểm tra xem textarea có rỗng hay không
		if (reason.trim() === "") {
			// Nếu rỗng, hiển thị thông báo và ngăn chặn đóng modal
			alert("Please provide a reason for deleting this pallet.");
			return false; // Ngăn chặn modal đóng khi trường rỗng
		}

		// Nếu textarea không rỗng, đóng modal và tiếp tục xử lý
		pm_delete_pkl_delete_PALLETID(pm_delete_pkl_rowid,reason);
	});
	$("#pm_delete_pkl_text_reason_delete_palletID").on("input", function() {
        // Lấy độ dài của nội dung trong textarea
        var length = $(this).val().length;

        // Hiển thị số ký tự đã nhập
        $("#pm_delete_pkl_charCount").text(length + "/300");

        // Kiểm tra xem có vượt quá giới hạn 300 ký tự không
        if (length > 300) {
            // Nếu vượt quá, cắt ngắn nội dung và cập nhật lại textarea
            var trimmedText = $(this).val().substring(0, 300);
            $(this).val(trimmedText);
            // Hiển thị số ký tự đã nhập sau khi cắt ngắn
            $("#pm_delete_pkl_charCount").text("300/300");
        }
    });
	$('#pm_delete_pkl_input_HIS').keypress(function (event) {
		var keycode = event.keycode ? event.keycode : event.which;
		if (keycode == "13") {
			event.preventDefault();
			var input_dnno = $("#pm_delete_pkl_input_HIS").val().trim();
			if(input_dnno!=''){
				pm_delete_pkl_show_history(input_dnno);
			}
		}
	});
	$("#pm_delete_pkl_text_reason_delete_DN").on("input", function() {
        // Lấy độ dài của nội dung trong textarea
        var length = $(this).val().length;

        // Hiển thị số ký tự đã nhập
        $("#pm_delete_pkl_charCount1").text(length + "/300");

        // Kiểm tra xem có vượt quá giới hạn 300 ký tự không
        if (length > 300) {
            // Nếu vượt quá, cắt ngắn nội dung và cập nhật lại textarea
            var trimmedText = $(this).val().substring(0, 300);
            $(this).val(trimmedText);
            // Hiển thị số ký tự đã nhập sau khi cắt ngắn
            $("#pm_delete_pkl_charCount1").text("300/300");
        }
    });
   $("#pm_delete_pkl_input_dnno").keypress(function (event) {
	var keycode = event.keycode ? event.keycode : event.which;
	if (keycode == "13") {
		if($("#pm_delete_pkl_input_dnno").val()!=''){
			pm_delete_pkl_search_data($("#pm_delete_pkl_input_dnno").val().trim());
		 }else{
			pm_delete_pkl_search_all();
		 }
	}
	});

	$('#pm_delete_pkl_btn_deleteDN').click(function (){
		var input_dnno = $("#pm_delete_pkl_text_dnno").val().trim();
		var input_reason = $("#pm_delete_pkl_text_reason_delete_DN").val().trim();
		if(input_dnno!='' && input_reason!= ''){
			pm_delete_pkl_delete_DN(input_dnno,input_reason);
			$("#pm_delete_pkl_text_dnno").val('');
			$("#pm_delete_pkl_text_reason_delete_DN").val('');
		}else{
			swal({
				title: "Message",
				text: "Please input both DN_NO and Reason!",
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			$("#pm_delete_pkl_text_dnno").focus();
			return false;
		}
	});
	pm_delete_pkl_UnblockUI();
	$('#pm_delete_pkl_btn_search_HIS').click(function (){
		var input_dnno = $("#pm_delete_pkl_input_HIS").val().trim();
		if(input_dnno!=''){
			pm_delete_pkl_show_history(input_dnno);
		}
	});
	// /*------------End Load Modal------------*/
});

function pm_delete_pkl_blockUI(){
	var loader = document.getElementById('pm_delete_pkl_main_form');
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

function pm_delete_pkl_UnblockUI(){
	var loader = document.getElementById('pm_delete_pkl_main_form');
	var interval = setInterval(function () {
        if(pm_delete_pkl_statusRun === true){
            clearInterval(interval);
            $(loader).unblock();
        }
    }, 100);
}

function pm_delete_pkl_search_all() {
	data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'FIND_ALL',
		'IN_DATA': "{'ACTION':'FIND_ALL', 'LANGUAGE':'"+sessionStorage.getItem("LANGUAGE")+"'}"
	}
	pm_delete_pkl_statusRun = false;
	pm_delete_pkl_blockUI();
	call_api(data_input)
	.then(response => {
		pm_delete_pkl_statusRun = true;
		if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
			var dt = RemoveNull(response.Data);
			if(dt.length<=0){
				dt = [{
					'MESSAGE':'No data!'
				}]
			} 
			script_input = '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';
			pm_delete_pkl_remove_old_add_new_table('pm_delete_pkl_div_table','pm_delete_pkl_show_data');				
			pm_delete_pkl_show_datagrid(dt, '#pm_delete_pkl_show_data', script_input);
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
		pm_delete_pkl_statusRun = true;
	});
}

function pm_delete_pkl_search_data(dnno_input) {
	data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'FIND_ONE',
		'IN_DATA': "{'DN_NO':'"+dnno_input+"', 'LANGUAGE':'"+sessionStorage.getItem("LANGUAGE")+"'}"
	}
	pm_delete_pkl_statusRun = false;
	pm_delete_pkl_blockUI();
	call_api(data_input)
	.then(response => {
		pm_delete_pkl_statusRun = true;
		pm_delete_pkl_UnblockUI();
		if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
			var dt = RemoveNull(response.Data);
			if (dt.length > 0) {
				script_input = '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';
				pm_delete_pkl_remove_old_add_new_table('pm_delete_pkl_div_table','pm_delete_pkl_show_data');	
				pm_delete_pkl_show_datagrid(dt, '#pm_delete_pkl_show_data', script_input);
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
		pm_delete_pkl_statusRun = true;
		pm_delete_pkl_UnblockUI();
	});
}

function pm_delete_pkl_delete_DN(input_dn,reason){
	data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'DELETE_DNNO',
		'IN_DATA': "{'DN_NO':'"+input_dn+"','EMP_NO':'"+sessionStorage.getItem("EMP_NO")+"','REASON':'"+reason+"','IP_CLIENT':'"+sessionStorage.getItem("IP_CLIENT")+"', 'LANGUAGE':'"+sessionStorage.getItem("LANGUAGE")+"'}"
	}
	call_api(data_input)
	.then(response => {
		if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
			swal({
				title: "Message",
				text: "Delete DN successful!",
				confirmButtonColor: "#EF5350",
				type: "success"						
			});
			pm_delete_pkl_search_all();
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
		pm_delete_pkl_statusRun = true;
		pm_delete_pkl_UnblockUI();
	});
}

function pm_delete_pkl_delete_PALLETID(rowid_pallet,reason){
	data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'DELETE_PALLETID',
		'IN_DATA': "{'ROWID':'"+rowid_pallet+"','EMP_NO':'"+sessionStorage.getItem("EMP_NO")+"','REASON':'"+reason+"','IP_CLIENT':'"+sessionStorage.getItem("IP_CLIENT")+"', 'LANGUAGE':'"+sessionStorage.getItem("LANGUAGE")+"'}"
	}
	pm_delete_pkl_statusRun = false;
	pm_delete_pkl_blockUI()
	call_api(data_input)
	.then(response => {
		if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
			swal({
				title: "Message",
				text: "Delete PalletID successful!",
				confirmButtonColor: "#EF5350",
				type: "success"						
			});
			var dt = RemoveNull(response.Data);
			if (dt.length > 0) {
				script_input = '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';
				pm_delete_pkl_remove_old_add_new_table('pm_delete_pkl_div_table','pm_delete_pkl_show_data');	
				pm_delete_pkl_show_datagrid(dt, '#pm_delete_pkl_show_data', script_input);
			}
			else {
				pm_delete_pkl_search_all();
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
		pm_delete_pkl_statusRun = true;
		pm_delete_pkl_UnblockUI();
	});
}

function pm_delete_pkl_show_history(dnno_input){
	data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'FIND_HISTORY',
		'IN_DATA': "{'DN_NO':'"+dnno_input+"'}"
	}
	pm_delete_pkl_statusRun = false;
	pm_delete_pkl_blockUI()
	call_api(data_input)
	.then(response => {
		pm_delete_pkl_statusRun = true;
		pm_delete_pkl_UnblockUI();
		console.log(response.Message);
		if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
			var dt = RemoveNull(response.Data);
			if (dt.length > 0) {	
				pm_delete_pkl_show_datagrid(dt, '#pm_delete_pkl_show_data_his','');
			}
			else {
				swal({
					title: "Message",
					text: "No data.",
					confirmButtonColor: "#EF5350",
					type: "error"
				});
				$('#pm_delete_pkl_show_data_his').html('');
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
		pm_delete_pkl_statusRun = true;
		pm_delete_pkl_UnblockUI();
	});
}

function pm_delete_pkl_remove_old_add_new_table(divID, tableID) {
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

function pm_delete_pkl_show_datagrid(dt, id_table, script) {
    /*-----Begin Add thead-----*/
	thead = '<thead><tr class="bg-info">';
	$.each(dt[0], function (i, dt_thead) {
		if(i.trim().toUpperCase()  == 'MESSAGE' || i.trim().toUpperCase()  == 'CHECKBOX')
			thead += '<th class="text-center bg-warning">'+ i.toUpperCase() +'</th>';
		else
			thead += '<th class="text-center">' + i.toUpperCase() + '</th>';
	});
	thead += '</tr></thead>';
	/*-----End Add thead------*/
	
	/*-----Begin Add tbody-----*/
	tbody = '<tbody>';
	$.each(dt, function (i, dt_tbody) {
		tbody += '<tr>';
		$.each(dt_tbody, function (key, val_data) {
			if(key.trim().toUpperCase()  == 'PALLET_NO'){
				tbody += '<td class="text-center" style="width: 100px;">' 
						+  val_data  +
						'</td>';					
			}else if(key.trim().toUpperCase()  == 'ACTION'){
				tbody += '<td class="text-center">' +
							'<ul class="icons-list" style="text-align: center;">' +							
								'<li class="text-danger-600"><a href="#" data-val="' + val_data + '" data-toggle="modal" data-target="#pm_delete_pkl_delete_palletID_modal"><i class="icon-trash"></i></a></li>' +
							'</ul>' +
						'</td>';					
			}			
			else
			{
				tbody += '<td class="text-center">' + val_data + '</td>';
			}
		});
		tbody += '</tr>';
	});
	tbody += '</tbody>' + script;
	/*-----End Add tbody-----*/
	$(id_table).html(thead + tbody);
	$('.table').removeClass("datatable-button-init-basic");
	pm_delete_pkl_statusRun = true;
	pm_delete_pkl_UnblockUI();
}