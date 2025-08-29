let in_db = sessionStorage.getItem("DB_NAME");
let in_sp = 'AP.REPAIR_REPORT';
var script_lib = '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';
let script_select = '<script type="text/javascript" src="assets/js/pages/form_select2.js"></script>';								
var wo = '',
	dateTo = '',
	dateFrom = '',
	skuno = '',
	eventpoint = '',
	repaired = '',
	dateType = '',	EVENTPOINT = '',
	sn = '';							
$(function() { 
	$('#repair_report-function-name').html(function_name);	
	
	repair_report_init_date_default();
	 repair_report_findAll_WO();
	 repair_report_findAll_SKUNO();
	 repair_report_findAll_EventPoint();

	$('#repair_report_btnSearch').click(function (event){
		event.preventDefault();
        var arrayEVENTPOINT = [];
		EVENTPOINT='';
      
        arrayEVENTPOINT = $('#repair_report_cbb-EVENTPOINT').val();
		console.log(arrayEVENTPOINT);
		if(arrayEVENTPOINT && arrayEVENTPOINT.length > 0){
            for(var d = 0; d < arrayEVENTPOINT.length; d++){
				EVENTPOINT+=  arrayEVENTPOINT[d]+",";
            }
        }
		
if (EVENTPOINT.endsWith(',')) {
    EVENTPOINT = EVENTPOINT.slice(0, -1);
}
		console.log(EVENTPOINT);
		repair_report_get_input();
		repair_report_show_data();
	});
	


   // /*------------End Load Modal------------*/
});

function repair_report_init_date_default(){
	// Get today's date in the format YYYY-MM-DD
    var today = new Date().toISOString().split('T')[0];

    // Set the value of the input field to today's date
    document.getElementById('repair_report_datefrom').value = today;
	document.getElementById('repair_report_dateto').value = today;	
}
function repair_report_get_input(){
	// Lấy giá trị ngày tháng từ trường "Date From"
	var dateFromInput = document.getElementById("repair_report_datefrom");
	dateFrom = dateFromInput.value;

	// Lấy giá trị ngày tháng từ trường "Date To"
	var dateToInput = document.getElementById("repair_report_dateto");
	dateTo = dateToInput.value;
	// Lặp qua tất cả các radio button repaired
	document.querySelectorAll('input[type="radio"][name="repaired_radio"]').forEach(function(radio) {
		// Kiểm tra xem radio button nào đang được chọn
		if (radio.checked) {
			repaired= radio.value;
		}
	});
	// Lặp qua tất cả các radio  date_type_radio
	var radioButtons = document.getElementsByName("date_type_radio");
    for (var i = 0; i < radioButtons.length; i++) {
        if (radioButtons[i].checked) {
			if(radioButtons[i].value=='BYSN'){
				var sn_input = document.getElementById("repair_report_sn_input").value;
				if(sn_input.length<= 0){
					swal({
						title: "Invalid sn input",
						text: "Input SN is not allowed NULL!",
						confirmButtonColor: "#EF5350",
						type: "error"
					});
					return;
				}else{
					dateType = radioButtons[i].value;
					// Chuyển đổi chuỗi thành mảng bằng cách sử dụng phương thức split()
					let array = sn_input.split(" ");

					// Chuyển đổi mảng thành chuỗi với các phần tử cách nhau bởi dấu phẩy và bao quanh bởi dấu nháy đơn
					let result = array.map(item => `'${item}'`).join(',');
					repaired =  result;				
				}
			}else{
				dateType = radioButtons[i].value;
			}
        }
    }

	var dropdown = document.getElementById("repair_report_cbb-WO");
	// Lấy giá trị đang được chọn từ dropdown
	wo = dropdown.value;

	var dropdown = document.getElementById("repair_report_cbb-SKUNO");
	// Lấy giá trị đang được chọn từ dropdown
	skuno = dropdown.value;

	var dropdown = document.getElementById("repair_report_cbb-EVENTPOINT");
	// Lấy giá trị đang được chọn từ dropdown
	eventpoint = dropdown.value;	
}

function repair_report_findAll_WO(){
	data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'FIND_ALL',
		'IN_DATA': '{"ACTION": "FILL_ALL_WO"}'
	}
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				var dt = RemoveNull(response.Data);
				if (dt.length > 0) {
					$('#repair_report_class_select_wo').html("");
					$('#repair_report_class_select_wo').html("<select class='select-search' id='repair_report_cbb-WO' data-width='100%'></select>");
					var stringHtml = '<option value='+"ALL" + ' selected>ALL</option>' ;
					for (var i = 0; i < dt.length; i++) {
						stringHtml +=  '<option value="' + dt[i].WORKORDERNO + '">' + dt[i].WORKORDERNO + '</option>'                          
					}
					stringHtml += script_select;
					$('#repair_report_cbb-WO').html(stringHtml);

					// // Lấy đối tượng select dropdown
					// const selectElement = document.getElementById('repair_report_cbb-WO');

					// // Xóa tất cả các options hiện có (nếu có)
					// selectElement.innerHTML = '';
		
					// // Thêm option mặc định (nếu cần)
					// const defaultOption = document.createElement('option');
					// defaultOption.text = 'ALL';
					// selectElement.add(defaultOption);
		
					// // Thêm các option từ dữ liệu đã nhận được từ backend
					// dt.forEach(item => {
					// 	const option = document.createElement('option');
					// 	option.value = item.WORKORDERNO; // Giá trị của option
					// 	option.text = item.WORKORDERNO; // Text hiển thị của option
					// 	selectElement.add(option);
					// });
				}
				else {
					console.log("FILL_ALL_WO No Data");
				}
			} else {
				console.log("FILL_ALL_WO Error: "+response.Message);
			}
		})
		.catch(error => {
			console.error('Error during POST request:', error);
		});
}
function repair_report_findAll_SKUNO(){
	data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'FIND_ALL',
		'IN_DATA': '{"ACTION": "FILL_ALL_SKUNO"}'
	}
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				var dt = RemoveNull(response.Data);
				if (dt.length > 0) {
					$('#repair_report_class_select_skuno').html("");
					$('#repair_report_class_select_skuno').html("<select class='select-search' id='repair_report_cbb-SKUNO' data-width='100%'></select>");
					var stringHtml = '<option value='+"ALL" + ' selected>ALL</option>' ;
					for (var i = 0; i < dt.length; i++) {
						stringHtml +=  '<option value="' + dt[i].SKUNO + '">' + dt[i].SKUNO + '</option>'                          
					}
					stringHtml += script_select;
					$('#repair_report_cbb-SKUNO').html(stringHtml);
				
				}
				else {
					console.log("FILL_ALL_WO No Data");
				}
			} else {
				console.log("FILL_ALL_WO Error: "+response.Message);
			}
		})
		.catch(error => {
			console.error('Error during POST request:', error);
		});
}
function repair_report_findAll_EventPoint(){
	data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'FIND_ALL',
		'IN_DATA': '{"ACTION": "FILL_ALL_EVENTPOINT"}'
	}
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				var dt = RemoveNull(response.Data);
				if (dt.length > 0) {
					$('#repair_report_class_select_event').html("");
					$('#repair_report_class_select_event').html("<select class='select-search' id='repair_report_cbb-EVENTPOINT' data-width='100%'></select>");
					var stringHtml = '<option value='+"ALL" + ' selected>ALL</option>' ;
					for (var i = 0; i < dt.length; i++) {
						stringHtml +=  '<option value="' + dt[i].EVENTPOINT + '">' + dt[i].EVENTPOINT + '</option>'                          
					}
					stringHtml += script_select;
					$('#repair_report_cbb-EVENTPOINT').html(stringHtml);
					// Lấy đối tượng select dropdown
					// const selectElement = document.getElementById('repair_report_cbb-EVENTPOINT');

					// // Xóa tất cả các options hiện có (nếu có)
					// selectElement.innerHTML = '';
		
					// // Thêm option mặc định (nếu cần)
					// const defaultOption = document.createElement('option');
					// defaultOption.text = 'ALL';
					// selectElement.add(defaultOption);
		
					// // Thêm các option từ dữ liệu đã nhận được từ backend
					// dt.forEach(item => {
					// 	const option = document.createElement('option');
					// 	option.value = item.EVENTPOINT; // Giá trị của option
					// 	option.text = item.EVENTPOINT; // Text hiển thị của option
					// 	selectElement.add(option);
					// });
				}
				else {
					console.log("FILL_ALL_WO No Data");
				}
			} else {
				console.log("FILL_ALL_WO Error: "+response.Message);
			}
		})
		.catch(error => {
			console.error('Error during POST request:', error);
		});
}

function getFormattedDate() {
	var today = new Date();
	var year = today.getFullYear();
	var month = ("0" + (today.getMonth() + 1)).slice(-2);
	var day = ("0" + today.getDate()).slice(-2);
	return year + month + day;
}

function repair_report_show_data(){
	repaired=repaired.trim().replaceAll("'","$$");   
	data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'SEARCH_DATA',
		'IN_DATA': "{'TRANTYPE':'TC0020','EVENTPOINT':'"+EVENTPOINT+"','SKUNO':'"+skuno+"','DATEFROM':'"+dateFrom+"','DATETO':'"+dateTo+"','WORKORDERNO':'"+wo+"',"+
		"'ERRORCODE':'ALL','REPAIRED':'"+repaired+"','DUTY':'"+dateType+"','REWORK':'','PDLINE':'ALL','PLOCATION':'ALL','PSTATION':'ALL','SYMPTOMCODE':'ALL','EMPNO':'"+ sessionStorage.getItem("EMP_NO") +"'"+
		"}"
	}


	console.log(data_input);
	call_api(data_input)
		.then(response => {
			console.log(response.Message);
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				var dt = RemoveNull(response.Data);
				if (dt.length > 0) {
					var checkbox_toExcel = document.getElementById('repair_report_ToExcel');
					// Kiểm tra trạng thái của checkbox
					if (checkbox_toExcel.checked) {
						//export to excel
						var date = getFormattedDate();
						var filename = 'repair_report_' + date + '.xlsx';
						
						// Convert JSON array to worksheet
						var ws = XLSX.utils.json_to_sheet(dt);
						
						// Create a new workbook and append the worksheet
						var wb = XLSX.utils.book_new();
						XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
						
						// Write the workbook to a file
						XLSX.writeFile(wb, filename);
					} else {
						repair_report_remove_old_add_new_table('repair_report_div_table', 'repair_report_show_data');
						show_datagrid(dt, '#repair_report_show_data', script_lib);
					}
					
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

function repair_report_remove_old_add_new_table(divID, tableID) {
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