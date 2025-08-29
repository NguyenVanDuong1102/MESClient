let in_db = sessionStorage.getItem("DB_NAME");
let in_sp = "AP.QA_FQA_DETAIL";
let type = "insert", dataRow, rowid;
let script_input = '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
	'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
	'<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
	'<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
	'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
	'<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';
$(function () {
	$('#fqa_detail_function_name').html(function_name);
	console.log("abc");
	$("#start_time").val(getCurrentDate());
	$("#end_time").val(getCurrentDate());
	search_all_fqa_detail();
	//#region Search accessory package by skuno
	$("#fqa_detail_btn_search").click( async function () {
		let strSn = document.getElementById('fqa_detail_input_sn').value.trim();
		if (strSn == "") {
			//show_warning("Message", "Please input Route ID");
			$("#lblWO_QTY").text("0"); 
			$("#lblQTY_NEED_CHECK").text("0");
			$("#lblQTY_CHECKED").text("0");
			$("#lblQTY_MISSING").text("0");
			$("#lblCURRENT_PROD_QTY").text("0");
			$("#lblREQUEST").text("0");
			$("#lblINTERVAL").text("0");
			console.log("abc");
			var startTime = $("#start_time").val(); // "03/18/2013 12:00 am"
			startTime = startTime.replace("T", " ")
			var endTime =$("#end_time").val()  // "03/23/2013 12:00 am"
			endTime = endTime.replace("T", " ")
			search_by_time(startTime, endTime);
		}
		else {
			// Remove old table and add new table on main window
			 remove_old_add_new_table('fqa_detail_div_table', 'fqa_detail_show_data');
			 await search_aql_fqa(strSn);
		}
	});


	// /*------------End Load Modal------------*/
});

function search_all_fqa_detail() {
	remove_old_add_new_table('fqa_detail_div_table', 'fqa_detail_show_data');
	data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'FQA_DETAIL_SEARCH',
		'IN_DATA': '{"ACTION": "ALL"}'
	}
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				var dt = RemoveNull(response.Data);
				if (dt.length > 0) {

					show_datagrid(dt, '#fqa_detail_show_data', script_input);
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

 async function search_by_sn(sn) {
	let data_input = {
		"IN_DB": in_db,
		"IN_SP": in_sp,
		"IN_EVENT": "FQA_DETAIL_SEARCH",
		"IN_DATA": "{'ACTION': 'SEARCH_BY_SN', 'SN': '" + sn + "'}",
	};
	await call_api(data_input)
		.then((response) => {
			if (
				response.Message.substring(0, 2).toUpperCase() == "OK" &&
				response.Code == "1"
			) {
				let dataPackage = RemoveNull(response.Data);
				if (dataPackage.length > 0) {
					show_datagrid(dataPackage, "#fqa_detail_show_data", script_input);
				} else {
					show_error("Message", "No data");
				}
			} else {
				show_error("Call API Fail", response.Message);
			}
		})
		.catch((error) => {
			show_error("Call API Fail", error);
			console.error("Error during POST request:", error);
		});
}

function search_by_time(startTime, endTime) {
	let data_input = {
		"IN_DB": in_db,
		"IN_SP": in_sp,
		"IN_EVENT": "FQA_DETAIL_SEARCH",
		"IN_DATA": "{'ACTION': 'SEARCH_BY_TIME', 'START_TIME': '" + startTime + "', 'END_TIME': '" + endTime + "'}",
	};
	call_api(data_input)
		.then((response) => {
			if (
				response.Message.substring(0, 2).toUpperCase() == "OK" &&
				response.Code == "1"
			) {
				let dataPackage = RemoveNull(response.Data);
				if (dataPackage.length > 0) {
					remove_old_add_new_table('fqa_detail_div_table', 'fqa_detail_show_data');
					show_datagrid(dataPackage, "#fqa_detail_show_data", script_input);
				} else {
					show_error("Message", "No data");
				}
			} else {
				show_error("Call API Fail", response.Message);
			}
		})
		.catch((error) => {
			show_error("Call API Fail", error);
			console.error("Error during POST request:", error);
		});
}

async function search_aql_fqa(sn) {
	let data_input = {
		"IN_DB": in_db,
		"IN_SP": in_sp,
		"IN_EVENT": "FQA_DETAIL_SEARCH",
		"IN_DATA": "{'ACTION': 'SEARCH_AQL', 'SN': '" + sn + "', 'LANGUAGE': '" + sessionStorage.getItem("LANGUAGE") + "'}"
	};
	await call_api(data_input)
		.then(async (response) => {
			if (
				response.Message.substring(0, 2).toUpperCase() == "OK" &&
				response.Code == "1"
			) {
				let dataAQL = RemoveNull(response.Data);
				if (dataAQL.length > 0) {
					$("#lblWO_QTY").text(dataAQL[0].WO_QTY); 
					$("#lblQTY_NEED_CHECK").text(dataAQL[0].NEED_CHECK_QTY);
					$('#lblCURRENT_PROD_QTY').text(dataAQL[0].CURRENT_PROD_QTY);
					$("#lblQTY_CHECKED").text(dataAQL[0].PASS_FQA_QTY);
					$("#lblQTY_MISSING").text(dataAQL[0].MISSING_QTY);
					let calculatedValue = Math.floor(dataAQL[0].CURRENT_PROD_QTY / Math.floor(dataAQL[0].WO_QTY / dataAQL[0].NEED_CHECK_QTY));
					var request_qty = calculatedValue === 0 ? 1 : calculatedValue;
					$("#lblREQUEST").text(request_qty);
					$("#lblINTERVAL").text(Math.floor(dataAQL[0].WO_QTY/dataAQL[0].NEED_CHECK_QTY));
					await search_by_sn(sn);
					// var missing_qty = document.getElementById('lblQTY_MISSING');
					// var qty_checked = document.getElementById('lblQTY_CHECKED');
					// if(dataAQL[0].MISSING_QTY > 0){
					// 	qty_checked.style.color = 'black';
					// 	missing_qty.style.color = 'red';
					// }else{	
					// 	qty_checked.style.color = '#009700';
					// }
				} else {
					$("#lblWO_QTY").text("0"); 
					$("#lblQTY_NEED_CHECK").text("0");
					$("#lblQTY_CHECKED").text("0");
					$("#lblQTY_MISSING").text("0");
					$('#lblCURRENT_PROD_QTY').text("0");
					$("#lblREQUEST").text("0");
					$("#lblINTERVAL").text("0");
					show_error("Message",response.Message);
				}
			} else {
				show_error("Call API Fail", response.Message);
			}
		})
		.catch((error) => {
			show_error("Call API Fail", error);
			console.error("Error during POST request:", error);
		});
}


function show_error(titile, text) {
	swal({
		title: titile,
		text: text,
		confirmButtonColor: "#EF5350",
		type: "error",
	});
}

function show_success(titile, text, reload = true) {
	if (reload == true) {
		swal(
			{
				title: titile,
				text: text,
				confirmButtonColor: "#66BB6A",
				type: "success",
			},
			function (willProceed) {
				if (willProceed) {
					location.reload();
				} else {
				}
			}
		);
	}
	else {
		swal({
			title: titile,
			text: text,
			confirmButtonColor: "#66BB6A",
			type: "success",
		})
	}
}

function show_warning(titile, text) {
	swal({
		title: titile,
		text: text,
		type: "warning",
		confirmButtonColor: "#2196F3",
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

function convertToSQLDateTime(dateTimeString) {
	var parts = dateTimeString.split(" ");
    var dateParts = parts[0].split("/");
    var timeParts = parts[1].split(":");
    var hours = parseInt(timeParts[0]);
    var minutes = parseInt(timeParts[1]);

    // Xác định am hoặc pm từ phần tử cuối cùng của mảng
    var am_pm = parts[2];

    // Chuyển đổi giờ từ 12-giờ sang 24-giờ
    if (am_pm.toUpperCase() === 'AM' && hours == 12) {
        hours = 0;
    } else if (am_pm.toUpperCase === 'PM' && hours < 12) {
        hours += 12;
    }

    // Tạo đối tượng Date
    var year = parseInt(dateParts[2]);
    var month = parseInt(dateParts[0]) - 1;
    var day = parseInt(dateParts[1]);
    var dateObject = new Date(year, month, day, hours, minutes);

    // Format lại định dạng ngày tháng
    var formattedDate =
        dateObject.getFullYear() + '-' +
        ('0' + (dateObject.getMonth() + 1)).slice(-2) + '-' +
        ('0' + dateObject.getDate()).slice(-2) + ' ' +
        ('0' + dateObject.getHours()).slice(-2) + ':' +
        ('0' + dateObject.getMinutes()).slice(-2) + ':' +
        ('0' + dateObject.getSeconds()).slice(-2);

    return formattedDate;
}

function getCurrentDate() {
	var dateTimeInput = document.getElementById("datetime");
    
    // Lấy thời gian hiện tại
    var now = new Date();
    
    // Format thời gian hiện tại thành chuỗi cho input datetime-local
    var year = now.getFullYear();
    var month = ('0' + (now.getMonth() + 1)).slice(-2); // Tháng bắt đầu từ 0
    var day = ('0' + now.getDate()).slice(-2);
    var hours = ('0' + now.getHours()).slice(-2);
    var minutes = ('0' + now.getMinutes()).slice(-2);
    
    // Tạo chuỗi ngày giờ với định dạng YYYY-MM-DDTHH:MM
    var currentDateTimeString = year + '-' + month + '-' + day + 'T' + hours + ':' + minutes;
    
    return currentDateTimeString;
}