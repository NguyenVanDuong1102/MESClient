let in_db = sessionStorage.getItem("DB_NAME");
let in_sp = "AP.WHS_DN_PALLET";
let type = "insert", dataRow, rowid;
let whs_dn_pallet_statusRun = true;
let script_input = '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
	'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
	'<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
	'<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
	'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
	'<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';
$(function () {
	$('#whs_dn_pallet_function_name').html(function_name);
	console.log("abc");
	search_all_whs_dn_pallet();

	$("#whs_dn_pallet_btn_search").click( function () {
        let dn_no = document.getElementById('whs_dn_pallet_input_dn').value.trim();
        let pallet_no = document.getElementById('whs_dn_pallet_input_pallet').value.trim();
        if(dn_no != "" || pallet_no != ""){
            search_by_dn_pallet(dn_no, pallet_no);
        }else{
            search_all_whs_dn_pallet();
        }
	});

	// /*------------End Load Modal------------*/
});

function search_all_whs_dn_pallet() {
	remove_old_add_new_table('whs_dn_pallet_div_table', 'whs_dn_pallet_show_data');
	data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'SEARCH',
		'IN_DATA': '{"ACTION": "ALL"}'
	}
    whs_dn_pallet_statusRun = false;
    whs_dn_pallet_blockUI();
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				var dt = RemoveNull(response.Data);
				if (dt.length > 0) {
					show_datagrid(dt, '#whs_dn_pallet_show_data', script_input);
				}
				else {
					swal({
						title: "Message",
						text: "No data.",
						confirmButtonColor: "#EF5350",
						type: "error"
					});
				}
                whs_dn_pallet_statusRun = true;
                whs_dn_pallet_UnblockUI();
			} else {
                whs_dn_pallet_statusRun = true;
                whs_dn_pallet_UnblockUI();
				swal({
					title: "Call API Fail",
					text: response.Message,
					confirmButtonColor: "#EF5350",
					type: "error"
				});
			}
		})
		.catch(error => {
            whs_dn_pallet_statusRun = true;
            whs_dn_pallet_UnblockUI();
			swal({
				title: "Call API Fail",
				text: error,
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			console.error('Error during POST request:', error);
		});
}

const search_by_dn_pallet = (dn_no, pallet_no) => {
    remove_old_add_new_table('whs_dn_pallet_div_table', 'whs_dn_pallet_show_data');
	data_input = {
		"IN_DB": in_db,
		"IN_SP": in_sp,
		"IN_EVENT": 'SEARCH',
		"IN_DATA": "{'ACTION': 'DN_PALLET', 'DN_NO' : '"+dn_no+"', 'PALLET_NO' : '"+pallet_no+"'}"
	}
    whs_dn_pallet_statusRun = false;
    whs_dn_pallet_blockUI();
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				var dt = RemoveNull(response.Data);
				if (dt.length > 0) {
					show_datagrid(dt, '#whs_dn_pallet_show_data', script_input);
				}
				else {
					swal({
						title: "Message",
						text: "No data.",
						confirmButtonColor: "#EF5350",
						type: "error"
					});
				}
                whs_dn_pallet_statusRun = true;
                whs_dn_pallet_UnblockUI();
			} else {
                whs_dn_pallet_statusRun = true;
                whs_dn_pallet_UnblockUI();
				swal({
					title: "Call API Fail",
					text: response.Message,
					confirmButtonColor: "#EF5350",
					type: "error"
				});
			}
		})
		.catch(error => {
            whs_dn_pallet_statusRun = true;
            whs_dn_pallet_UnblockUI();
			swal({
				title: "Call API Fail",
				text: error,
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			console.error('Error during POST request:', error);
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

function whs_dn_pallet_UnblockUI() {
    var loader = document.getElementById('whs_dn_pallet_main_form');
    var interval = setInterval(function () {
        if (whs_dn_pallet_statusRun === true) {
            clearInterval(interval);
            $(loader).unblock();
        }
    }, 100);
}

function whs_dn_pallet_blockUI() {
    var loader = document.getElementById('whs_dn_pallet_main_form');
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
