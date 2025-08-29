let in_db = sessionStorage.getItem("DB_NAME");
let in_sp = 'AP.SHIPPING_DATA_REPORT';
var shipping_data_report_rowid = '';
$(function() {
	$('#shipping_data_report-function-name').html(function_name);
	shipping_data_report_search_all();	

   
	
		// /*--------------Load Modal-------------*/
	$('#shipping_data_report_btnSearch').click(function () {
		var input_str = $("#shipping_data_report_input_dnno").val().trim();
		if(input_str!=''){
			shipping_data_report_search_data(input_str);
		}else {
			shipping_data_report_search_all();
		 }
   });
   $("#shipping_data_report_input_dnno").keypress(function (event) {
	var keycode = event.keycode ? event.keycode : event.which;
	if (keycode == "13") {
		if($("#shipping_data_report_input_dnno").val()!=''){
			shipping_data_report_search_data($("#shipping_data_report_input_dnno").val().trim());
		 }else{
			shipping_data_report_search_all();
		 }
	}
	});
	// /*------------End Load Modal------------*/
});
function shipping_data_report_search_all() {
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
				remove_old_add_new_table('shipping_data_report_div_table','shipping_data_report_show_data');				
				shipping_data_report_show_datagrid(dt, '#shipping_data_report_show_data', '');
				$('#shipping_data_report_show_data').on('init.dt', function () {
					$('#shipping_data_report_div_table').unblock();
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

function shipping_data_report_search_data(dnno_input) {
	data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'FIND_ONE',
		'IN_DATA': "{'DN_NO':'"+dnno_input+"'}"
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
				remove_old_add_new_table('shipping_data_report_div_table','shipping_data_report_show_data');	
				shipping_data_report_show_datagrid(dt, '#shipping_data_report_show_data', script_input);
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

function shipping_data_report_show_datagrid(dt, id_table, script) {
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