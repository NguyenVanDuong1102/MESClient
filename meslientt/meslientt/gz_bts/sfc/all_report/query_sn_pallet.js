let in_db = sessionStorage.getItem("DB_NAME");
let in_sp = 'AP.QUERY_SN_PALT';
var palt_weight_department = '';
var palt_weight_skuno = '';
$(function () {
	$('#query_sn_pallet-function-name').html(function_name);
	$('#query_sn_pallet_btnSearch').click(function () {
		if ($("#query_sn_pallet_input_data").val().trim() == "'" || $("#query_sn_pallet_input_data").val().trim() == '') {
			swal({
				title: "Message",
				text: "Please fill INPUT_DATA!",
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			$("#query_sn_pallet_input_data").focus();
			return false;
		} else {
			var type_input = query_sn_palt_get_type_input();
			query_sn_palt_search_data(type_input, $("#query_sn_pallet_input_data").val().trim());
		}

	});
});
function query_sn_palt_get_type_input() {
	var input_type = $("#query_sn_pallet_cbb-i").find('option').filter(':selected').text().trim();
	return input_type;
}
function query_sn_palt_search_data(type_input, input_data) {
	data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': type_input,
		'IN_DATA': "{'INPUT_DATA':'" + input_data + "'}"
	}
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				var dt = RemoveNull(response.Data);
				query_sn_palt_remove_old_add_new_table('query_sn_pallet_div_table', 'query_sn_pallet_show_data');
				show_datagrid(dt, '#query_sn_pallet_show_data', '');
				$('#query_sn_pallet_show_data').on('init.dt', function () {
					$('#query_sn_pallet_div_table').unblock();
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
function query_sn_palt_remove_old_add_new_table(divID, tableID) {
	try {
		// Remove old table
		let divChild = document.getElementById(tableID + '_wrapper');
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
