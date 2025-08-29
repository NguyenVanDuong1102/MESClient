congfig_shipment_in_db = sessionStorage.getItem("DB_NAME");
congfig_shipment_in_sp = "AP.CONFIG_SHIPMENT";
$(function () {
	$('#config-shipment-function-name').html(function_name);
	congfig_shipment_search_all();

	/*$('button').click(function () {
		//$("#config-shipment-delete_modal").closest(".modal").modal('hide');
		$('.modal').modal('hide');
	});*/


	$('#config-shipment-btnCancelInsert').click(function () {
		$('#config-shipment-insert_modal').modal('toggle');
	});

	$('#config-shipment-btnSaveUpdate').click(function () {
		congfig_shipment_update_rowid(rowid);
		$('#config-shipment-show-data-update-modal').modal('toggle');
	});

	$('#config-shipment-btnCancelUpdate').click(function () {
		$('#config-shipment-show-data-update-modal').modal('toggle');
	});

	$('#config-shipment-btnConfirmDelete').click(function () {
		delete_rowid(rowid);
		$('#config-shipment-show-data-delete_modal').modal('toggle');
	});

	$('#config-shipment-btnCancelDelete').click(function () {
		$('#config-shipment-show-data-delete_modal').modal('toggle');
	});

	/*--------------Load Modal-------------*/
	// $('#config-shipment-insert_modal').on('show.bs.modal', function (event) {
	// 	load_menu_group('#config-shipment-cbb-menu-group-i');
	// });

	$('#config-shipment-show-data-update-modal').on('show.bs.modal', function (event) {
		rowid = $(event.relatedTarget).data('val');
		congfig_shipment_search_rowid(rowid);
	});

	$('#config-shipment-show-data-delete-modal').on('show.bs.modal', function (event) {
		rowid = $(event.relatedTarget).data('val');
		//alert(rowid);
	});
	// /*------------End Load Modal------------*/
});

function congfig_shipment_search_all() {
	data_input = {
		'IN_DB': congfig_shipment_in_db,
		'IN_SP': congfig_shipment_in_sp,
		'IN_EVENT': 'CONFIG_SHIPMENT_SEARCH',
		'IN_DATA': '{"ACTION": "ALL"}'
		// 'ALL'.padEnd(20, ' ')
	}
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				var dt = RemoveNull(response.Data);
				console.log(dt);
				if (dt.length > 0) {
					script_input = '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
						'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
						'<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
						'<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
						'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
						'<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';
					/*'<script type="text/javascript" src="assets/js/core/app.js"></script>' +*/
					config_shipment_show_datagrid(dt,'#config-shipment-show-data', script_input);
					
					console.log("da show");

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

// function load_menu_group(cbb_menu_group) {
// 	data_input = {
// 		'IN_DB': congfig_shipment_in_db,
// 		'IN_SP': congfig_shipment_in_sp,
// 		'IN_EVENT': 'FUNCTION_MANAGE_SEARCH',
// 		'IN_DATA': '{"ACTION": "MENU_GROUP"}'
// 		//'MENU_GROUP'.padEnd(20, ' ') + 'MENU_GROUP'.padEnd(20, ' ')
// 	}
// 	call_api(data_input)
// 		.then(response => {
// 			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
// 				var dt = RemoveNull(response.Data);
// 				if (dt.length > 0) {
// 					html = '<option value="">---Choose---</option>';
// 					$.each(dt, function (i, menu_group) {
// 						html += '<option value="' + menu_group.MENU_GROUP + '">' + menu_group.MENU_GROUP + '</option>';
// 					});
// 					$(cbb_menu_group).html(html);
// 				}
// 			} else {
// 				swal({
// 					title: "Call API Fail",
// 					text: response.Message,
// 					confirmButtonColor: "#EF5350",
// 					type: "error"
// 				});
// 			}
// 		})
// 		.catch(error => {
// 			swal({
// 				title: "Call API Fail",
// 				text: error,
// 				confirmButtonColor: "#EF5350",
// 				type: "error"
// 			});
// 			console.error('Error during POST request:', error);
// 		});
// }

function congfig_shipment_search_rowid(rowid_input) {
	data_input = {
		'IN_DB': congfig_shipment_in_db,
		'IN_SP': congfig_shipment_in_sp,
		'IN_EVENT': 'CONFIG_SHIPMENT_SEARCH',
		'IN_DATA': '{"ACTION": "ROWID", "ITEM": "' + rowid_input + '"}'
	}
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				var dt = RemoveNull(response.Data);
				if (dt.length > 0) {
					$('#config-shipment-WORKORDERNO').val(dt[0].WORKORDERNO);
					$('#config-shipment-FACTORYID').val(dt[0].FACTORYID);
					$('#config-shipment-WORKORDERDATE').val(dt[0].WORKORDERDATE);
					$('#config-shipment-WORKORDERTYPE').val(dt[0].WORKORDERTYPE);
					$('#config-shipment-SKUNO').val(dt[0].SKUNO);
					$('#config-shipment-JOBNOTE1').val(dt[0].JOBNOTE1);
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


function congfig_shipment_update_rowid(rowid) {
	data_input = {
		"IN_DB": congfig_shipment_in_db,
		"IN_SP": congfig_shipment_in_sp,
		"IN_EVENT": "CONFIG_SHIPMENT_UPDATE",
		"IN_DATA": "{'ROWID': '" + rowid +
            "','EMP_NO': '" + sessionStorage.getItem("EMP_NO").trim() +
			"', 'WORKORDERNO': '" + $("#config-shipment-WORKORDERNO").val().trim() +
			"', 'JOBNOTE1': '" + $("#config-shipment-JOBNOTE1").val().trim() + 
			"','IP_CLIENT': '" + sessionStorage.getItem("IP_CLIENT").trim() +"'}"
	}
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				congfig_shipment_show_success("Message", "Update Successful!")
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


function congfig_shipment_show_error(titile, text) {
    swal({
        title: titile,
        text: text,
        confirmButtonColor: "#EF5350",
        type: "error",
    });
}

function congfig_shipment_show_success(titile, text) {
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

function congfig_shipment_show_warning(titile, text) {
    swal({
        title: titile,
        text: text,
        type: "warning",
        confirmButtonColor: "#2196F3",
    });
}


function config_shipment_show_datagrid(dt, id_table, script) {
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
			else if(key.trim().toUpperCase()  == 'RADIO'){
				tbody += '<td class="text-center">' + 
							'<input type="radio" data-val="' + val_data + '" name="action-radio">' +
						 '</td>';					
			}
			else if(key.trim().toUpperCase()  == 'CHECKBOX'){
				tbody += '<td class="text-center">' + 
							'<input type="checkbox" data-val="' + val_data + '" name="action-checkbox">' +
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