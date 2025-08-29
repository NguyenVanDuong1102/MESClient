var model_information_indb = sessionStorage.getItem("DB_NAME");
var model_information_insp = 'AP.MODEL_INFORMATION';
var model_information_rowid = '';
$(function () {
	$('#model_information-function-name').html(function_name);
	/*load all data when web load*/
	model_information_search_all();


	/*------------start button save Modal------------*/
	$('#model_information_btnSearch').click(function () {
		if ($("#model_information_input_skuno").val() != '') {
			model_information_search_data($("#model_information_input_skuno").val());
		} else {
			model_information_search_all();
		}
	});

	$('#model_information-btnSaveInsert').click(function () {
		if ($("#model_information-CATEGORY-i").val().trim() == "'" || $("#model_information-CATEGORY-i").val().trim() == '') {
			swal({
				title: "Message",
				text: "Please input CATEGORY!",
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			$("#model_information-CATEGORY-i").focus();
			return false;
		}
		if ($("#model_information-CODENAME-i").val().trim() == "'" || $("#model_information-CODENAME-i").val().trim() == '') {
			swal({
				title: "Message",
				text: "Please input CODENAME!",
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			$("#model_information-CODENAME-i").focus();
			return false;
		}
		if ($("#model_information-CODEVALUE-i").val().trim() == "'" || $("#model_information-CODEVALUE-i").val().trim() == '') {
			swal({
				title: "Message",
				text: "Please input CODEVALUE!",
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			$("#model_information-CODEVALUE-i").focus();
			return false;
		}
		if ($("#model_information-SKUNO-i").val().trim() == "'" || $("#model_information-SKUNO-i").val().trim() == '') {
			swal({
				title: "Message",
				text: "Please input SKUNO!",
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			$("#model_information-SKUNO-i").focus();
			return false;
		}
		if ($("#model_information-VERSION-i").val().trim() == "'" || $("#model_information-VERSION-i").val().trim() == '') {
			swal({
				title: "Message",
				text: "Please input VERSION!",
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			$("#model_information-VERSION-i").focus();
			return false;
		}
		if ($("#model_information-CUSPARTNO-i").val().trim() == "'" || $("#model_information-CUSPARTNO-i").val().trim() == '') {
			swal({
				title: "Message",
				text: "Please input CUSPARTNO!",
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			$("#model_information-CUSPARTNO-i").focus();
			return false;
		}
		if ($("#model_information-PARAM1-i").val().trim() == "'" || $("#model_information-PARAM1-i").val().trim() == '') {
			swal({
				title: "Message",
				text: "Please input PARAM1!",
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			$("#model_information-PARAM1-i").focus();
			return false;
		}
		if ($("#model_information-SFCROUTE-i").val().trim() == "'" || $("#model_information-SFCROUTE-i").val().trim() == '') {
			swal({
				title: "Message",
				text: "Please input SFCROUTE!",
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			$("#model_information-SFCROUTE-i").focus();
			return false;
		}
		if ($("#model_information-LABELVER-i").val().trim() == "'" || $("#model_information-LABELVER-i").val().trim() == '') {
			swal({
				title: "Message",
				text: "Please input LABELVER!",
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			$("#model_information-LABELVER-i").focus();
			return false;
		}
		if ($("#model_information-CARTONUOM-i").val().trim() == "'" || $("#model_information-CARTONUOM-i").val().trim() == '') {
			swal({
				title: "Message",
				text: "Please input CARTONUOM!",
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			$("#model_information-CARTONUOM-i").focus();
			return false;
		}
		if ($("#model_information-CARTONFILE-i").val().trim() == "'" || $("#model_information-CARTONFILE-i").val().trim() == '') {
			swal({
				title: "Message",
				text: "Please input CARTONFILE!",
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			$("#model_information-CARTONFILE-i").focus();
			return false;
		}
		if ($("#model_information-PALLETUOM-i").val().trim() == "'" || $("#model_information-PALLETUOM-i").val().trim() == '') {
			swal({
				title: "Message",
				text: "Please input PALLETUOM!",
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			$("#model_information-PALLETUOM-i").focus();
			return false;
		}
		if ($("#model_information-TEMPLATE-i").val().trim() == "'" || $("#model_information-TEMPLATE-i").val().trim() == '') {
			swal({
				title: "Message",
				text: "Please input TEMPLATE!",
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			$("#model_information-TEMPLATE-i").focus();
			return false;
		}
		if ($("#model_information-cbbPlant-i").val().trim() == "'" || $("#model_information-cbbPlant-i").val().trim() == '') {
			swal({
				title: "Message",
				text: "Please choose PLANT!",
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			$("#model_information-cbbPlant-i").focus();
			return false;
		}
		model_information_insert_model();
		$('#model_information_insert_modal').modal('toggle');
	});

	$('#model_information-btnSaveUpdate').click(function () {
		if ($("#model_information-CATEGORY-u").val().trim() == "'" || $("#model_information-CATEGORY-u").val().trim() == '') {
			swal({
				title: "Message",
				text: "Please input CATEGORY!",
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			$("#model_information-CATEGORY-u").focus();
			return false;
		}
		if ($("#model_information-CODENAME-u").val().trim() == "'" || $("#model_information-CODENAME-u").val().trim() == '') {
			swal({
				title: "Message",
				text: "Please input CODENAME!",
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			$("#model_information-CODENAME-u").focus();
			return false;
		}
		if ($("#model_information-CODEVALUE-u").val().trim() == "'" || $("#model_information-CODEVALUE-u").val().trim() == '') {
			swal({
				title: "Message",
				text: "Please input CODEVALUE!",
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			$("#model_information-CODEVALUE-u").focus();
			return false;
		}
		if ($("#model_information-CUSPARTNO-u").val().trim() == "'" || $("#model_information-CUSPARTNO-u").val().trim() == '') {
			swal({
				title: "Message",
				text: "Please input CUSPARTNO!",
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			$("#model_information-CUSPARTNO-u").focus();
			return false;
		}
		if ($("#model_information-PARAM1-u").val().trim() == "'" || $("#model_information-PARAM1-u").val().trim() == '') {
			swal({
				title: "Message",
				text: "Please input PARAM1!",
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			$("#model_information-PARAM1-u").focus();
			return false;
		}
		if ($("#model_information-SFCROUTE-u").val().trim() == "'" || $("#model_information-SFCROUTE-u").val().trim() == '') {
			swal({
				title: "Message",
				text: "Please input SFCROUTE!",
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			$("#model_information-SFCROUTE-u").focus();
			return false;
		}
		if ($("#model_information-LABELVER-u").val().trim() == "'" || $("#model_information-LABELVER-u").val().trim() == '') {
			swal({
				title: "Message",
				text: "Please input LABELVER!",
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			$("#model_information-LABELVER-u").focus();
			return false;
		}
		if ($("#model_information-CARTONUOM-u").val().trim() == "'" || $("#model_information-CARTONUOM-u").val().trim() == '') {
			swal({
				title: "Message",
				text: "Please input CARTONUOM!",
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			$("#model_information-CARTONUOM-u").focus();
			return false;
		}
		if ($("#model_information-CARTONFILE-u").val().trim() == "'" || $("#model_information-CARTONFILE-u").val().trim() == '') {
			swal({
				title: "Message",
				text: "Please input CARTONFILE!",
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			$("#model_information-CARTONFILE-u").focus();
			return false;
		}
		if ($("#model_information-PALLETUOM-u").val().trim() == "'" || $("#model_information-PALLETUOM-u").val().trim() == '') {
			swal({
				title: "Message",
				text: "Please input PALLETUOM!",
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			$("#model_information-PALLETUOM-u").focus();
			return false;
		}
		if ($("#model_information-TEMPLATE-u").val().trim() == "'" || $("#model_information-TEMPLATE-u").val().trim() == '') {
			swal({
				title: "Message",
				text: "Please input TEMPLATE!",
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			$("#model_information-TEMPLATE-u").focus();
			return false;
		}
		model_information_update_rowid(model_information_rowid);
		$('#model_information_show_data-update-modal').modal('toggle');
	});

	$('#model_information-btnConfirmDelete').click(function () {
		model_information_delete_rowid(model_information_rowid);
		$('#model_information_show_data-delete-modal').modal('toggle');
	});
	/*------------end button save Modal------------*/


	/*------------start button cancel Modal------------*/
	$('#model_information-btnCancelInsert').click(function () {
		$('#model_information_insert_modal').modal('toggle');
	});
	$('#model_information-btnCancelUpdate').click(function () {
		$('#model_information_show_data-update-modal').modal('toggle');
	});
	$('#model_information-btnCancelDelete').click(function () {
		$('#model_information_show_data-delete-modal').modal('toggle');
	});
	/*------------End button cancel Modal------------*/


	$('#model_information_input_skuno').keypress(function (event) {
		var keycode = event.keycode ? event.keycode : event.which;
		if (keycode == "13") {
			if ($("#model_information_input_skuno").val() != '') {
				model_information_search_data($("#model_information_input_skuno").val());
			} else {
				model_information_search_all();
			}
		}
	});

	$("#model_information_input_skuno").on('input', function () {
		var skuno = $("#model_information_input_skuno").val().trim();
		//remove special characters
		//$("#model_information_input_skuno").val(skuno.replace(/[^\w\s]/gi, '').toUpperCase());
		$("#model_information_input_skuno").val(skuno.replace(/[\\'"\t]/gi, '').toUpperCase());
	});

	$('#model_information_insert_modal').on('show.bs.modal', function (event) {
		type = "insert";
		model_information_rowid = '';
		model_information_get_rowid();
		if (model_information_rowid != "") {
			model_information_search_rowid(model_information_rowid);
		}
	});

	$('#model_information_show_data-update-modal').on('show.bs.modal', function (event) {
		type = 'update';
		model_information_rowid = $(event.relatedTarget).data('val');
		model_information_search_rowid(model_information_rowid);
		//alert(rowid);
	});

	$('#model_information_show_data-delete-modal').on('show.bs.modal', function (event) {
		model_information_rowid = $(event.relatedTarget).data('val');
	});
	// /*------------End Load Modal------------*/
});
function model_information_search_data(skuno) {
	skuno = skuno.trim();
	$("#model_information_input_skuno").val(skuno);
	data_input = {
		'IN_DB': model_information_indb,
		'IN_SP': model_information_insp,
		'IN_EVENT': 'FIND_ONE',
		'IN_DATA': "{'SKUNO':'" + skuno + "'}"
	}
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				var dt = RemoveNull(response.Data);
				if (dt.length > 0) {
					remove_old_add_new_table('model_information_div_table', 'model_information_show_data');
					show_datagrid(dt, '#model_information_show_data', script_input);
					$('#model_information_show_data')
						.on('init.dt', function () {
							$('#model_information_div_table').unblock();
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

function model_information_search_all() {
	data_input = {
		'IN_DB': model_information_indb,
		'IN_SP': model_information_insp,
		'IN_EVENT': 'FIND_ALL',
		'IN_DATA': "{'ACTION':'FIND_ALL'}"
	}
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				var dt = RemoveNull(response.Data);
				if (dt.length > 0) {
					remove_old_add_new_table('model_information_div_table', 'model_information_show_data');
					show_datagrid(dt, '#model_information_show_data', '');
					$('#model_information_show_data')
						.on('init.dt', function () {
							$('#model_information_div_table').unblock();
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

function model_information_search_rowid(rowid_input) {
	data_input = {
		'IN_DB': model_information_indb,
		'IN_SP': model_information_insp,
		'IN_EVENT': 'ROWID',
		'IN_DATA': "{'ROWID':'" + rowid_input + "'}"
	}
	rowid = "";
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				var dt = RemoveNull(response.Data);
				if (dt.length > 0) {
					if (type == 'update') {
						$("#model_information-CATEGORY-u").val(dt[0].CATEGORY);
						$("#model_information-CODENAME-u").val(dt[0].CODENAME);
						$("#model_information-CODEVALUE-u").val(dt[0].CODEVALUE);
						$("#model_information-SKUNO-u").val(dt[0].SKUNO);
						$("#model_information-cbbPlant-u").val(dt[0].PLANT);
						$("#model_information-VERSION-u").val(dt[0].VERSION);
						$("#model_information-CUSPARTNO-u").val(dt[0].CUSTPARTNO);
						$("#model_information-PARAM1-u").val(dt[0].PARAM1);
						$("#model_information-SFCROUTE-u").val(dt[0].SFCROUTE);
						$("#model_information-cbb-PRINTLABELDESC-u").val(dt[0].PRINTLABELDESC);
						$("#model_information-LABELVER-u").val(dt[0].LABELVER);
						$("#model_information-CARTONUOM-u").val(dt[0].CARTONUOM);
						$("#model_information-CARTONFILE-u").val(dt[0].CARTONFILE);
						$("#model_information-PALLETUOM-u").val(dt[0].PALLETUOM);
						$("#model_information-TEMPLATE-u").val(dt[0].BASETEMPLATE);
					} else {
						$("#model_information-CATEGORY-i").val(dt[0].CATEGORY);
						$("#model_information-CODENAME-i").val(dt[0].CODENAME);
						$("#model_information-CODEVALUE-i").val(dt[0].CODEVALUE);
						$("#model_information-SKUNO-i").val(dt[0].SKUNO);
						$("#model_information-cbbPlant-i").val(dt[0].PLANT);
						$("#model_information-VERSION-i").val(dt[0].VERSION);
						$("#model_information-CUSPARTNO-i").val(dt[0].CUSTPARTNO);
						$("#model_information-PARAM1-i").val(dt[0].PARAM1);
						$("#model_information-SFCROUTE-i").val(dt[0].SFCROUTE);
						$("#model_information-cbb-PRINTLABELDESC-i").val(dt[0].PRINTLABELDESC);
						$("#model_information-LABELVER-i").val(dt[0].LABELVER);
						$("#model_information-CARTONUOM-i").val(dt[0].CARTONUOM);
						$("#model_information-CARTONFILE-i").val(dt[0].CARTONFILE);
						$("#model_information-PALLETUOM-i").val(dt[0].PALLETUOM);
						$("#model_information-TEMPLATE-i").val(dt[0].BASETEMPLATE);
					}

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

function model_information_insert_model() {
	const currentTime = new Date();
	data_input = {
		'IN_DB': model_information_indb,
		'IN_SP': model_information_insp,
		'IN_EVENT': 'ADD',
		'IN_DATA': "{'ACTION':'ADD'" +
			",'CATEGORY':'" + $("#model_information-CATEGORY-i").val().trim() + "'  " +
			",'CODENAME':'" + $("#model_information-CODENAME-i").val().trim() + "'  " +
			",'CODEVALUE':'" + $("#model_information-CODEVALUE-i").val().trim() + "' " +
			",'SKUNO':'" + $("#model_information-SKUNO-i").val().trim() + "'     " +
			",'VERSION':'" + $("#model_information-VERSION-i").val().trim() + "'   " +
			",'PLANT':'"+$("#model_information-cbbPlant-i").find('option').filter(':selected').text().trim()+"'   "+
			",'CUSPARTNO':'" + $("#model_information-CUSPARTNO-i").val().trim() + "' " +
			",'PARAM1':'" + $("#model_information-PARAM1-i").val().trim() + "'    " +
			",'ROUTEID':'" + $("#model_information-SFCROUTE-i").val().trim() + "'   " +
			",'PRINTLABELDESC':'" + $("#model_information-cbb-PRINTLABELDESC-i").val().trim() + "'" +
			",'LABELVER':'" + $("#model_information-LABELVER-i").val().trim() + "'  " +
			",'CARTONUOM':'" + $("#model_information-CARTONUOM-i").val().trim() + "' " +
			",'CARTONFILE':'" + $("#model_information-CARTONFILE-i").val().trim() + "'" +
			",'CREATEDATE':'" + currentTime.toLocaleString() + "'" +
			",'LASTEDITBY':'" + sessionStorage.getItem("EMP_NO") + "'" +
			",'IP_CLIENT': '" + sessionStorage.getItem("IP_CLIENT").trim() + "'" +
			",'PALLETUOM':'" + $("#model_information-PALLETUOM-i").val().trim() + "' " +
			",'TEMPLATE':'" + $("#model_information-TEMPLATE-i").val().trim() + "', 'LANGUAGE':'" + sessionStorage.getItem("LANGUAGE") + "'}"
	}
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				swal({
					title: "Message",
					text: "Add successful!",
					confirmButtonColor: "#EF5350",
					type: "success"
				});
				model_information_search_data($("#model_information-SKUNO-i").val().trim());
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

function model_information_update_rowid(rowid_input) {
	const currentTime = new Date();
	data_input = {
		'IN_DB': model_information_indb,
		'IN_SP': model_information_insp,
		'IN_EVENT': 'MODIFY',
		'IN_DATA': "{'ACTION':'MODIFY'" +
			",'ROWID':'" + rowid_input + "'     " +
			",'CATEGORY':'" + $("#model_information-CATEGORY-u").val().trim() + "'  " +
			",'CODENAME':'" + $("#model_information-CODENAME-u").val().trim() + "'  " +
			",'CODEVALUE':'" + $("#model_information-CODEVALUE-u").val().trim() + "' " +
			",'SKUNO':'" + $("#model_information-SKUNO-u").val().trim() + "'     " +
			",'VERSION':'" + $("#model_information-VERSION-u").val().trim() + "'   " +
			",'CUSPARTNO':'" + $("#model_information-CUSPARTNO-u").val().trim() + "' " +
			",'PARAM1':'" + $("#model_information-PARAM1-u").val().trim() + "'    " +
			",'ROUTEID':'" + $("#model_information-SFCROUTE-u").val().trim() + "'   " +
			",'PRINTLABELDESC':'" + $("#model_information-cbb-PRINTLABELDESC-u").val().trim() + "'" +
			",'LABELVER':'" + $("#model_information-LABELVER-u").val().trim() + "'  " +
			",'CARTONUOM':'" + $("#model_information-CARTONUOM-u").val().trim() + "' " +
			",'LASTEDITDT':'" + currentTime.toLocaleString() + "' " +
			",'LASTEDITBY':'" + sessionStorage.getItem("EMP_NO") + "'" +
			",'IP_CLIENT': '" + sessionStorage.getItem("IP_CLIENT").trim() + "'" +
			",'CARTONFILE':'" + $("#model_information-CARTONFILE-u").val().trim() + "'" +
			",'PALLETUOM':'" + $("#model_information-PALLETUOM-u").val().trim() + "' " +
			",'TEMPLATE':'" + $("#model_information-TEMPLATE-u").val().trim() + "'	}"
	}
	console.log(data_input);
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				swal({
					title: "Message",
					text: "Update successful!",
					confirmButtonColor: "#EF5350",
					type: "success"
				});
				model_information_search_data($("#model_information-SKUNO-u").val().trim());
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

function model_information_delete_rowid(rowid_input) {
	data_input = {
		'IN_DB': model_information_indb,
		'IN_SP': model_information_insp,
		'IN_EVENT': 'DELETE',
		'IN_DATA': "{'ACTION':'DELETE','ROWID':'" + rowid_input + "'" +
			",'IP_CLIENT': '" + sessionStorage.getItem("IP_CLIENT").trim() + "'" +
			",'LASTEDITBY':'" + sessionStorage.getItem("EMP_NO") + "'" +
			"}"
	}
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				swal({
					title: "Message",
					text: "Delete successful!",
					confirmButtonColor: "#EF5350",
					type: "success"
				});
				model_information_search_all();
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

function model_information_get_rowid() {
	var radioInputs = document.querySelectorAll('#model_information_show_data input[type="radio"]');
	radioInputs.forEach(function (input) {
		if (input.checked) {
			model_information_rowid = input.getAttribute('data-val');
		}
	})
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