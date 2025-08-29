let in_db = sessionStorage.getItem("DB_NAME");
let in_sp = 'AP.HISTORY_STATION';
var input_skuno = '';
var input_wo = '';
var input_eventpoint = '';
var date_picked = '';
var start_date = '';
var end_date = '';
var history_station_statusRun = true;
$(function () {
	history_station_init_default_input();
	$('#history_station-function-name').html(function_name);
	$('#history_station_btnSearch').click(function (event) {
		event.preventDefault();
		input_skuno = $("#history_station_cbbSKUNO").find('option').filter(':selected').val().trim();
		input_eventpoint = $("#history_station_cbbEVENTPOINT").find('option').filter(':selected').val().trim();
		input_wo = $("#history_station_txtWO").val().trim();
		start_date = history_station_formatDate('history_station_txtDateFrom');
		end_date = history_station_formatDate('history_station_txtDateTo');
		if(start_date == '' || end_date == '') {
			swal({
				title: "DateTime is Invalid",
				text: "StartDate and EndDate must not be empty!!!",
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			return;
		}
		history_station_search_data(input_wo, input_skuno, input_eventpoint, start_date, end_date);
	});

	$("#history_station_txtWO").on('input', function () {
		var wo = $("#history_station_txtWO").val().trim();
		$("#history_station_txtWO").val(wo.replace(/[^\w\s]/gi, ''));
	});

});

function history_station_blockUI() {
	var loader = document.getElementById('history_station_mainForm');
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

function history_station_UnblockUI() {
	var loader = document.getElementById('history_station_mainForm');
	var interval = setInterval(function () {
		if (history_station_statusRun === true) {
			clearInterval(interval);
			$(loader).unblock();
		}
	}, 100);
}
function history_station_init_default_input() {
	history_station_getAllEventpoint();
	history_station_getAllSkuno();
}
function history_station_getAllEventpoint() {
	data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'FIND_ALL_EVENTPOINT',
		'IN_DATA': '{"NO_NEED": "NO_NEED"}'
	}
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				var dt = RemoveNull(response.Data);
				if (dt.length > 0) {
					// Lấy đối tượng select dropdown
					const selectElement = document.getElementById('history_station_cbbEVENTPOINT');

					// Xóa tất cả các options hiện có (nếu có)
					selectElement.innerHTML = '';

					// Thêm option mặc định (nếu cần)
					const defaultOption = document.createElement('option');
					defaultOption.text = 'ALL';
					selectElement.add(defaultOption);

					// Thêm các option từ dữ liệu đã nhận được từ backend
					dt.forEach(item => {
						const option = document.createElement('option');
						option.value = item.EVENTPOINT; // Giá trị của option
						option.text = item.EVENTPOINT; // Text hiển thị của option
						selectElement.add(option);
					});
				}
				else {
					console.log("FIND_ALL_EVENTPOINT No Data");
				}
			} else {
				console.log("FIND_ALL_EVENTPOINT Error: " + response.Message);
			}
		})
		.catch(error => {
			console.error('Error during POST request:', error);
		});
}
function history_station_getAllSkuno() {
	data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'FIND_ALL_SKUNO',
		'IN_DATA': '{"NO_NEED": "NO_NEED"}'
	}
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				var dt = RemoveNull(response.Data);
				if (dt.length > 0) {
					// Lấy đối tượng select dropdown
					const selectElement = document.getElementById('history_station_cbbSKUNO');

					// Xóa tất cả các options hiện có (nếu có)
					selectElement.innerHTML = '';

					// Thêm các option từ dữ liệu đã nhận được từ backend
					dt.forEach(item => {
						const option = document.createElement('option');
						option.value = item.SKUNO; // Giá trị của option
						option.text = item.SKUNO; // Text hiển thị của option
						selectElement.add(option);
					});
				}
				else {
					console.log("FIND_ALL_SKUNO No Data");
				}
			} else {
				console.log("FIND_ALL_SKUNO Error: " + response.Message);
			}
		})
		.catch(error => {
			console.error('Error during POST request:', error);
		});
}

function history_station_search_data(input_wo, input_skuno, input_eventpoint, start_date, end_date) {
	data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'FIND_DATA',
		'IN_DATA': "{'WO':'" + input_wo + "','SKUNO':'" + input_skuno + "','EVENTPOINT':'" + input_eventpoint + "','START_DATE':'" + start_date + "','END_DATE':'" + end_date + "'}"
	}
	history_station_statusRun = false;
	history_station_blockUI();
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				var dt = RemoveNull(response.Data);
				if (dt.length <= 0) {
					dt = [{
						'MESSAGE': 'Khong tim thay du lieu!'
					}]
				}
				history_station_remove_old_add_new_table('history_station_div_table', 'history_station_show_data');
				show_datagrid(dt, '#history_station_show_data', '');
				$('#history_station_show_data').on('init.dt', function () {
					$('#history_station_div_table').unblock();
				})
					.DataTable({
						autoWidth: false,
						dom: '<"datatable-header"fBl><"datatable-scroll-wrap"t><"datatable-footer"ip>',
						language: {
							search: '<span>Filter:</span> _INPUT_',
							lengthMenu: '<span>Show:</span> _MENU_',
							paginate: { 'first': 'First', 'last': 'Last', 'next': '&rarr;', 'previous': '&larr;' }
						},
						scrollY: 800,
						scrollX: 300,
						scrollCollapse: true,
						"bDestroy": true,
						buttons: {
							dom: {
								button: {
									className: 'btn btn-default'
								}
							},
							buttons: [
								{ extend: 'copy' },
								{ extend: 'csv' },
								{ extend: 'excel' },
								{ extend: 'pdf' },
								{ extend: 'print' }
							]
						},
					});
				// Add placeholder to the datatable filter option
				$('input[type=search]').attr('placeholder', 'Type to filter...');
				// Enable Select2 select for the length option
				$('.dataTables_length select').select2({
					minimumResultsForSearch: Infinity,
					width: 'auto'
				});
				history_station_statusRun = true;
				history_station_UnblockUI();
			} else {
				swal({
					title: "SP: AP.HISTORY_STATION Response Fail",
					text: response.Message,
					confirmButtonColor: "#EF5350",
					type: "error"
				});
				history_station_statusRun = true;
				history_station_UnblockUI();
			}
		})
		.catch(error => {
			swal({
				title: "Call API Fail",
				text: error,
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			history_station_statusRun = true;
			history_station_UnblockUI();
			console.error('Error during POST request:', error);
		});
}

function history_station_remove_old_add_new_table(divID, tableID) {
	try {
		// Remove old table
		let divChild = document.getElementById(tableID + '_wrapper');//
		let divTable = document.getElementById(divID);
		divTable.removeChild(divChild);

		// ADD NEW TABLE
		var newTable = document.createElement("table");
		newTable.setAttribute('id', tableID);
		newTable.classList.add("table", "table-bordered");
		divTable.appendChild(newTable);
	}
	catch (error) {
	}
}

function history_station_formatDate(id_input_element) {
    const datetimeInput = document.getElementById(id_input_element).value;
    const date = new Date(datetimeInput);

    if (!isNaN(date.getTime())) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        const seconds = String(date.getSeconds()).padStart(2, '0');

        const formattedDate = `${year}/${month}/${day} ${hours}:${minutes}:${seconds}`;
        return formattedDate;
    } else {
        return '';
    }
}