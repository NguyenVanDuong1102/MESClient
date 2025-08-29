in_db = sessionStorage.getItem("DB_NAME");
let in_sp = 'AP.ROUTE_INFORMATION_TABLE';
var route_information_table_rowid = '';
$(function() {
	$('#route_information_table-function-name').html(function_name);
	route_information_table_search_all();
	
	$('#route_information_table_input_excel').fileinput({
        browseLabel: 'Choose file',
        browseIcon: '<i class="icon-file-plus"></i>',
        uploadIcon: '<i class="icon-file-upload2"></i>',
        removeIcon: '<i class="icon-cross3"></i>',
        layoutTemplates: {
            icon: '<i class="icon-file-check"></i>'
        },
        initialCaption: "No file selected",
        allowedFileExtensions: ["xlsx", "xls"]
    });

    $("#route_information_table_btn_import_excel").click(function () {
        var inputFile = document.getElementById("route_information_table_input_excel");
        var file = inputFile.files[0];		
        route_information_table_import_excel(file);
    });	

	$('#route_information_table_btnSaveInsert').click(function () {
		if ($("#route_information_table_ROUTEID-i").val().trim() == "'" || $("#route_information_table_ROUTEID-i").val().trim() == '') {
			swal({
				title: "Message",
				text: "Please input ROUTEID!",
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			$("#route_information_table_ROUTEID-i").focus();
			return false;
		}
        if ($("#route_information_table_EVENTPOINT-i").val().trim() == "'" || $("#route_information_table_EVENTPOINT-i").val().trim() == '') {
			swal({
				title: "Message",
				text: "Please input EVENTPOINT!",
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			$("#route_information_table_EVENTPOINT-i").focus();
			return false;
		}	
        if ($("#route_information_table_EVENTSEQNO-i").val().trim() == "'" || $("#route_information_table_EVENTSEQNO-i").val().trim() == '') {
			swal({
				title: "Message",
				text: "Please input EVENTSEQNO!",
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			$("#route_information_table_EVENTSEQNO-i").focus();
			return false;
		}	
		if ($("#route_information_table_NEXTEVENTPOINT-i").val().trim() == "'" || $("#route_information_table_NEXTEVENTPOINT-i").val().trim() == '') {
			swal({
				title: "Message",
				text: "Please input NEXTEVENTPOINT!",
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			$("#route_information_table_NEXTEVENTPOINT-i").focus();
			return false;
		}		
  
		route_information_table_insert_new();
		$('#route_information_table_insert_modal').modal('toggle');
    });
	
	$('#route_information_table_btnCancelInsert').click(function () {
		$('#route_information_table_insert_modal').modal('toggle');
    });
	
	$('#route_information_table_btnSaveUpdate').click(function () {
		if ($("#route_information_table_EVENTSEQNO-u").val().trim() == "'" || $("#route_information_table_EVENTSEQNO-u").val().trim() == '') {
			swal({
				title: "Message",
				text: "Please input EVENTSEQNO!",
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			$("#route_information_table_EVENTSEQNO-u").focus();
			return false;
		}	
		if ($("#route_information_table_NEXTEVENTPOINT-u").val().trim() == "'" || $("#route_information_table_NEXTEVENTPOINT-u").val().trim() == '') {
			swal({
				title: "Message",
				text: "Please input NEXTEVENTPOINT!",
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			$("#route_information_table_NEXTEVENTPOINT-u").focus();
			return false;
		}
		route_information_table_update_rowid(route_information_table_rowid);	
		$('#route_information_table_update_modal').modal('toggle');
    });
	
	$('#route_information_table_btnCancelUpdate').click(function () {
		$('#route_information_table_update_modal').modal('toggle');
    });
	
	$('#route_information_table_btnConfirmDelete').click(function () {
		route_information_table_delete_rowid(route_information_table_rowid);
		$('#route_information_table_delete_modal').modal('toggle');
    });
	
	$('#route_information_table_btnCancelDelete').click(function () {
		$('#route_information_table_delete_modal').modal('toggle');
    });
	
	// /*--------------Load Modal-------------*/
	// $('#route_information_table_insert_modal').on('show.bs.modal', function (event) {
	// 	load_menu_group('#cbb-menu-group-i');
	// });
	$('#route_information_table_btnSearch').click(function () {
		var input_str = $("#route_information_table_input_routeid").val().trim();
		if(input_str!=''){
		   route_information_table_search_data(input_str);
		}else{
			route_information_table_search_all();
		 }
   });
   $("#route_information_table_input_routeid").keypress(function (event) {
	var keycode = event.keycode ? event.keycode : event.which;
	if (keycode == "13") {
		if($("#input_routeid").val()!=''){
			route_information_table_search_data($("#route_information_table_input_routeid").val().trim());
		 }else{
			route_information_table_search_all();
		 }
	}
	});
	$("#route_information_table_input_routeid").on('input',function (){
		var routeid = $("#route_information_table_input_routeid").val().trim();
		//remove special characters
		//$("#route_information_table_input_routeid").val(routeid.replace(/[^\w\s]/gi, '').toUpperCase());
		$("#route_information_table_input_routeid").val(routeid.replace(/[\\'"\t]/gi, '').toUpperCase());
	});
	$('#route_information_table_insert_modal').on('show.bs.modal', function (event) {
		type = "insert";
		route_information_table_rowid = '';
		route_information_table_get_rowid();
		if(route_information_table_rowid != ""){
			route_information_table_search_rowid(route_information_table_rowid);
		}
	});
	$('#route_information_table_update_modal').on('show.bs.modal', function (event) {
		type='update';
	
		route_information_table_rowid = $(event.relatedTarget).data('val');
		route_information_table_search_rowid(route_information_table_rowid);
	});
	
	$('#route_information_table_delete_modal').on('show.bs.modal', function (event) {
		route_information_table_rowid = $(event.relatedTarget).data('val');
	});
	// /*------------End Load Modal------------*/
});
function route_information_table_search_all() {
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
				script_input = '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';
				route_information_table_show_datagrid(dt, '#route_information_table_show_data', script_input);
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

function route_information_table_search_rowid(rowid_input) {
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
				if(type=='update'){
					$("#route_information_table_ROUTEID-u").val(dt[0].ROUTEID);
					$("#route_information_table_EVENTPOINT-u").val(dt[0].EVENTPOINT);
					$("#route_information_table_EVENTSEQNO-u").val(dt[0].EVENTSEQNO);
					$("#route_information_table_EVENTFEATURE-u").val(dt[0].EVENTFEATURE);
					$("#route_information_table_EVENTDESC-u").val(dt[0].EVENTDESC);
					$("#route_information_table_NEXTEVENTPOINT-u").val(dt[0].NEXTEVENTPOINT);
					$("#route_information_table_cbb-NOTCHECKFINISH-u").val(dt[0].NOTCHECKFINISH);
					$("#route_information_table_cbb-VIRTUALSTATION-u").val(dt[0].VIRTUALSTATION);
					$("#route_information_table_cbb-BYPASSROUTE-u").val(dt[0].BYPASSROUTE);
				}else{
					$("#route_information_table_ROUTEID-i").val(dt[0].ROUTEID);
					$("#route_information_table_EVENTPOINT-i").val(dt[0].EVENTPOINT);
					$("#route_information_table_EVENTSEQNO-i").val(dt[0].EVENTSEQNO);
					$("#route_information_table_EVENTFEATURE-i").val(dt[0].EVENTFEATURE);
					$("#route_information_table_EVENTDESC-i").val(dt[0].EVENTDESC);
					$("#route_information_table_NEXTEVENTPOINT-i").val(dt[0].NEXTEVENTPOINT);
					$("#route_information_table_cbb-NOTCHECKFINISH-i").val(dt[0].NOTCHECKFINISH);
					$("#route_information_table_cbb-VIRTUALSTATION-i").val(dt[0].VIRTUALSTATION);
					$("#route_information_table_cbb-BYPASSROUTE-i").val(dt[0].BYPASSROUTE);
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

function route_information_table_insert_new() {
	const currentTime = new Date();
	data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'ADD',
		'IN_DATA': "{"+
					"'ROUTEID':'"+$("#route_information_table_ROUTEID-i").val().trim()+"'"+
					",'EVENTPOINT':'"+$("#route_information_table_EVENTPOINT-i").val().trim()+"'"+
					",'EVENTSEQNO':'"+$("#route_information_table_EVENTSEQNO-i").val().trim()+"'"+
					",'EVENTFEATURE':'"+$("#route_information_table_EVENTFEATURE-i").val().trim()+"'"+
					",'EVENTDESC':'"+$("#route_information_table_EVENTDESC-i").val().trim()+"'"+
					",'LASTEDITDT':'"+currentTime.toLocaleString()+"'"+
					",'LASTEDITBY':'"+sessionStorage.getItem("EMP_NO")+"'"+
					",'IP_CLIENT': '" + sessionStorage.getItem("IP_CLIENT").trim() +"'"	+
					",'NOTCHECKFINISH':'"+$("#route_information_table_cbb-NOTCHECKFINISH-i").find('option').filter(':selected').val().trim()+"'"+
                    ",'VIRTUALSTATION':'"+$("#route_information_table_cbb-VIRTUALSTATION-i").find('option').filter(':selected').val().trim()+"'"+
                    ",'BYPASSROUTE':'"+$("#route_information_table_cbb-BYPASSROUTE-i").find('option').filter(':selected').val().trim()+"'"+
					",'NEXTEVENTPOINT':'"+$("#route_information_table_NEXTEVENTPOINT-i").val().trim()+"'}"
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
			route_information_table_search_data($("#route_information_table_ROUTEID-i").val().trim());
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

function route_information_table_update_rowid(rowid_input) {
	const currentTime = new Date();
	data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'MODIFY',
		'IN_DATA': "{"+
                    "'ROWID':'"+rowid_input+"'"+
					",'ROUTEID':'"+$("#route_information_table_ROUTEID-u").val().trim()+"'"+
					",'EVENTPOINT':'"+$("#route_information_table_EVENTPOINT-u").val().trim()+"'"+
					",'EVENTSEQNO':'"+$("#route_information_table_EVENTSEQNO-u").val().trim()+"'"+
					",'EVENTFEATURE':'"+$("#route_information_table_EVENTFEATURE-u").val().trim()+"'"+
					",'EVENTDESC':'"+$("#route_information_table_EVENTDESC-u").val().trim()+"'"+
					",'LASTEDITDT':'"+currentTime.toLocaleString()+"'"+
					",'LASTEDITBY':'"+sessionStorage.getItem("EMP_NO")+"'"+
					",'IP_CLIENT': '" + sessionStorage.getItem("IP_CLIENT").trim() +"'"	+
					",'NOTCHECKFINISH':'"+$("#route_information_table_cbb-NOTCHECKFINISH-u").find('option').filter(':selected').val().trim()+"'"+
                    ",'VIRTUALSTATION':'"+$("#route_information_table_cbb-VIRTUALSTATION-u").find('option').filter(':selected').val().trim()+"'"+
                    ",'BYPASSROUTE':'"+$("#route_information_table_cbb-BYPASSROUTE-u").find('option').filter(':selected').val().trim()+"'"+
					",'NEXTEVENTPOINT':'"+$("#route_information_table_NEXTEVENTPOINT-u").val().trim()+"'}"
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
			route_information_table_search_data($("#route_information_table_ROUTEID-u").val().trim());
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

function route_information_table_delete_rowid(rowid_input) {
	data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'DELETE',
		'IN_DATA': "{'ACTION':'DELETE','ROWID':'"+rowid_input+"'"+
							",'LASTEDITBY':'"+sessionStorage.getItem("EMP_NO")+"'"+	
							",'IP_CLIENT': '" + sessionStorage.getItem("IP_CLIENT").trim() +"'"	+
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
			},function(willProceed){
				if(willProceed){
					route_information_table_search_all();
				}else{

				}				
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

async function route_information_table_import_excel(excelFile) {
    let check = false;//variable check status of file Excel
    const workbook = XLSX.read(await excelFile.arrayBuffer());
    const worksheet = workbook.Sheets["Sheet1"];
    const dt = XLSX.utils.sheet_to_json(worksheet);//get data from Excel into Json
	const col_names = Object.keys(dt[0]);//get column name from file Excel
	var count_ok = 0, count_fail = 0;
	var dt_row_fail = "Rows fail: ";
	const request_Col = ['______ROUTEID_OF_SKUNO_______','EVENTPOINT','EVENTSEQNO','EVENTFEATURE','EVENTDESC','NEXTEVENTPOINT','VIRTUALSTATION','BYPASSROUTE'];//array includes required column 
	if(request_Col.length > col_names.length){//check quantity between quantity col in Excel and quantity col in array col required
		check = false;
	}else{
		for(const col_name of request_Col){//compare between cols in Excel and cols in array col required
			if(col_names.includes(col_name)){
				check = true;
			}else{
				check = false;
				break;
			}
		}
	}	
    // If value is correct, insert each row into the database
    if (check == true) {       	
			for(var j = 0; j < dt.length; j++){			
				var column_needcheck = ["______ROUTEID_OF_SKUNO_______","EVENTSEQNO","EVENTPOINT","BYPASSROUTE","NOTCHECKFINISH"];	
				if(hasNonNumbericField(dt[j],"EVENTSEQNO") || hasEmptyField(dt[j],column_needcheck) || 
				dt[j].NOTCHECKFINISH.length > 1 ||dt[j].BYPASSROUTE.length > 1 || dt[j].VIRTUALSTATION.length>1||
				dt[j].______ROUTEID_OF_SKUNO_______.length>30||dt[j].EVENTPOINT.length>30){
					count_fail +=1;	
					var row_fail = j+1;	
					dt_row_fail+=row_fail+";";
				}else{
					//import into excel
					const currentTime = new Date();
					data_input = {
						'IN_DB': in_db,
						'IN_SP': in_sp,
						'IN_EVENT': 'ADD',
						'IN_DATA': "{"+
									"'ROUTEID':'"+dt[j].______ROUTEID_OF_SKUNO_______+"'"+
									",'EVENTPOINT':'"+dt[j].EVENTPOINT+"'"+
									",'EVENTSEQNO':'"+dt[j].EVENTSEQNO+"'"+
									",'EVENTFEATURE':'"+dt[j].EVENTFEATURE+"'"+
									",'EVENTDESC':'"+dt[j].EVENTDESC+"'"+
									",'LASTEDITDT':'"+currentTime.toLocaleString()+"'"+
									",'LASTEDITBY':'"+sessionStorage.getItem("EMP_NO")+"'"+
									",'IP_CLIENT': '" + sessionStorage.getItem("IP_CLIENT").trim() +"'"	+
									",'NOTCHECKFINISH':'"+dt[j].NOTCHECKFINISH+"'"+
									",'VIRTUALSTATION':'"+dt[j].VIRTUALSTATION+"'"+
									",'BYPASSROUTE':'"+dt[j].BYPASSROUTE+"'"+
									",'NEXTEVENTPOINT':'"+dt[j].NEXTEVENTPOINT+"'}"
					}
					//add await when call API
					await call_api(data_input)
					.then(response => {
						if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
							count_ok+=1;
						} else {
							count_fail +=1;	
							var row_fail = j+1;	
							dt_row_fail+=row_fail+";";		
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
						i=99999;	
						check = false;		
					});
				}
				
			}
			if(count_ok==dt.length){
				show_success("Import from Excel file Successful!","Insert ok: "+count_ok+"/"+dt.length);
				$('#form_load').wrap('<form>').closest('form').get(0).reset();
				$('#form_load').unwrap(); 
				route_information_table_search_all();
			}else{
				show_warning("Import from Excel file Finished!","Insert ok: "+count_ok+"/"+dt.length+"\nInsert fail: "+count_fail+"/"+dt.length+"\n"+dt_row_fail);
				$('#form_load').wrap('<form>').closest('form').get(0).reset();
				$('#form_load').unwrap(); 	
				route_information_table_search_all();
			}
    }
    else {
        show_error("Error", "Some values of file are incorrect or empty, please check excel file");
    }
}

function show_error(titile, text) {
    swal({
        title: titile,
        text: text,
        confirmButtonColor: "#EF5350",
        type: "error",
    });
}

function show_success(titile, text) {
    swal(
        {
            title: titile,
            text: text,
            confirmButtonColor: "#66BB6A",
            type: "success",
        }
    );
}

function show_warning(titile, text) {
    swal({
        title: titile,
        text: text,
        type: "warning",
        confirmButtonColor: "#2196F3",
    });
}

function route_information_table_search_data(routeid){
	data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'FIND_ONE',
		'IN_DATA': "{'ROUTEID':'"+routeid+"'}"
	}
	console.log(data_input.IN_DATA);
	call_api(data_input)
	.then(response => {
		if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
			var dt = RemoveNull(response.Data);
			if (dt.length > 0) {			
				remove_old_add_new_table('div_table', 'route_information_table_show_data');
				script_input = '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';
				route_information_table_show_datagrid(dt, '#route_information_table_show_data', script_input);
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

function route_information_table_get_rowid(){
	var radioInputs = document.querySelectorAll('input[class="route_information_table"]');
	radioInputs.forEach(function(input){
		if(input.checked){
			route_information_table_rowid = input.getAttribute('data-val');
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

function route_information_table_show_datagrid(dt, id_table, script) {
	remove_old_add_new_table('route_information_table_div_table','route_information_table_show_data');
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
								'<li class="text-primary-600"><a href="#" data-val="' + val_data + '" data-toggle="modal" data-target="#route_information_table_update_modal"><i class="icon-pencil7"></i></a></li>' +
								'<li class="text-danger-600"><a href="#" data-val="' + val_data + '" data-toggle="modal" data-target="#route_information_table_delete_modal"><i class="icon-trash"></i></a></li>' +
							'</ul>' +
						'</td>';
			}
			else if(key.trim().toUpperCase()  == 'RADIO'){
				tbody += '<td class="text-center">' + 
							'<input type="radio" data-val="' + val_data + '" name="action-radio" class="route_information_table">' +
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

function hasEmptyField(row,columns){
	var status = false;
	columns.forEach(function(col){
		console.log(row[col]);
		if(row[col]==undefined){//check data is null or not (true = has data null)
			status = true;
			return;		
		}
	});
	return status;
}
function hasNonNumbericField(row,columns){
	return isNaN(row[columns]);//check data is non numberic or not (true = has data non numberic)
}