in_db = sessionStorage.getItem("DB_NAME");
in_sp = 'AP.INPLANT_CONTROL';
var inplant_control_rowid = '';
$(function() {
	$('#inplant_control-function-name').html(function_name);
	inplant_control_search_all();
	
	$('#inplant_control_input_excel').fileinput({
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

    $("#inplant_control_btn_import_excel").click(function () {
        var inputFile = document.getElementById("inplant_control_input_excel");
        var file = inputFile.files[0];		
        inplant_control_import_excel(file);		
    });	

	$('#inplant_control_btnSaveInsert').click(function () {
		if ($("#INPLANT_CONTROL_CATEGORY-i").val().trim() == "'" || $("#INPLANT_CONTROL_CATEGORY-i").val().trim() == '') {
			swal({
				title: "Message",
				text: "Please input CATEGORY!",
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			$("#INPLANT_CONTROL_CATEGORY-i").focus();
			return false;
		}
		if ($("#INPLANT_CONTROL_SKUNO-i").val().trim() == "'" || $("#INPLANT_CONTROL_SKUNO-i").val().trim() == '') {
			swal({
				title: "Message",
				text: "Please input SKUNO!",
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			$("#INPLANT_CONTROL_SKUNO-i").focus();
			return false;
		}
		if ($("#INPLANT_CONTROL_VERSION-i").val().trim() == "'" || $("#INPLANT_CONTROL_VERSION-i").val().trim() == '') {
			swal({
				title: "Message",
				text: "Please input VERSION!",
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			$("#INPLANT_CONTROL_VERSION-i").focus();
			return false;
		}
		if ($("#INPLANT_CONTROL_KPS-SKUNO-i").val().trim() == "'" || $("#INPLANT_CONTROL_KPS-SKUNO-i").val().trim() == '') {
			swal({
				title: "Message",
				text: "Please input KPS_SKUNO!",
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			$("#INPLANT_CONTROL_KPS-SKUNO-i").focus();
			return false;
		}
		if ($("#INPLANT_CONTROL_KPS-VERSION-i").val().trim() == "'" || $("#INPLANT_CONTROL_KPS-VERSION-i").val().trim() == '') {
			swal({
				title: "Message",
				text: "Please input KPS_VERSION!",
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			$("#INPLANT_CONTROL_KPS-VERSION-i").focus();
			return false;
		}		
		inplant_control_insert_new();
		$('#inplant_control_insert_modal').modal('toggle');
    });
	
	$('#inplant_control_btnCancelInsert').click(function () {
		$('#inplant_control_insert_modal').modal('toggle');
    });
	
	$('#inplant_control_btnSaveUpdate').click(function () {		
		inplant_control_update_rowid(inplant_control_rowid);	
		$('#inplant_control_show_data-update-modal').modal('toggle');
    });
	
	$('#inplant_control_btnCancelUpdate').click(function () {
		$('#inplant_control_show_data-update-modal').modal('toggle');
    });
	
	$('#inplant_control_btnConfirmDelete').click(function () {
		inplant_control_delete_rowid(inplant_control_rowid);
		$('#inplant_control_show_data-delete-modal').modal('toggle');
    });
	
	$('#btnCancelDelete').click(function () {
		$('#inplant_control_show_data-delete-modal').modal('toggle');
    });
	
	// /*--------------Load Modal-------------*/
	// $('#inplant_control_insert_modal').on('show.bs.modal', function (event) {
	// 	load_menu_group('#cbb-menu-group-i');
	// });
	$('#inplant_control_btnSearch').click(function () {
		var input_str = $("#inplant_control_input_skuno").val().trim();
		if(input_str!=''){
			inplant_control_search_data(input_str);
		}else {
			inplant_control_search_all();
		 }
   });
   $("#inplant_control_input_skuno").keypress(function (event) {
	var keycode = event.keycode ? event.keycode : event.which;
	if (keycode == "13") {
		if($("#inplant_control_input_skuno").val()!=''){
			inplant_control_search_data($("#inplant_control_input_skuno").val().trim());
		 }else{
			inplant_control_search_all();
		 }
	}
	});
	$("#inplant_control_input_skuno").on('input',function (){
		var skuno = $("#inplant_control_input_skuno").val().trim();
        //remove special characters
		//$("#inplant_control_input_skuno").val(skuno.replace(/[^\w\s]/gi, '').toUpperCase());
		$("#inplant_control_input_skuno").val(skuno.replace(/[\\'"\t]/gi, '').toUpperCase());
	});

	$('#inplant_control_insert_modal').on('show.bs.modal', function (event) {
		type='insert';
		inplant_control_rowid='';
		inplant_control_get_rowid();
		if(inplant_control_rowid != ""){
			inplant_control_search_rowid(inplant_control_rowid);
		}
	});
	$('#inplant_control_show_data-update-modal').on('show.bs.modal', function (event) {
		type='update';
		inplant_control_rowid = $(event.relatedTarget).data('val');
		inplant_control_search_rowid(inplant_control_rowid);
	});
	
	$('#inplant_control_show_data-delete-modal').on('show.bs.modal', function (event) {
		inplant_control_rowid = $(event.relatedTarget).data('val');
	});
	// /*------------End Load Modal------------*/
});
function inplant_control_search_all() {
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
				console.log(dt);
				script_input = '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';
				remove_old_add_new_table('inplant_control_div_table','inplant_control_show_data');				
				show_datagrid(dt, '#inplant_control_show_data', script_input);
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

function inplant_control_search_data(skuno_input) {
	data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'FIND_ONE',
		'IN_DATA': "{'SKUNO':'"+skuno_input+"'}"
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
				remove_old_add_new_table('inplant_control_div_table','inplant_control_show_data');	
				show_datagrid(dt, '#inplant_control_show_data', script_input);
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


function inplant_control_search_rowid(rowid_input) {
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
				if(type=='update')	
				{
					$("#INPLANT_CONTROL_CATEGORY-u").val(dt[0].CATEGORY);
					$("#INPLANT_CONTROL_VERSION-u").val(dt[0].VERSION);
					$("#INPLANT_CONTROL_KPS-SKUNO-u").val(dt[0].KPS_SKUNO);
					$("#INPLANT_CONTROL_SKUNO-u").val(dt[0].SKUNO);
					$("#INPLANT_CONTROL_KPS-VERSION-u").val(dt[0].KPS_VERSION);
					$("#INPLANT_CONTROL_cbb-ISCHECK-u").val(dt[0].ISCHECK);
					$("#INPLANT_CONTROL_SN-RULE-u").val(dt[0].SNRULE);
				}else{
					$("#INPLANT_CONTROL_CATEGORY-i").val(dt[0].CATEGORY);
					$("#INPLANT_CONTROL_VERSION-i").val(dt[0].VERSION);
					$("#INPLANT_CONTROL_KPS-SKUNO-i").val(dt[0].KPS_SKUNO);
					$("#INPLANT_CONTROL_SKUNO-i").val(dt[0].SKUNO);
					$("#INPLANT_CONTROL_KPS-VERSION-i").val(dt[0].KPS_VERSION);
					$("#INPLANT_CONTROL_cbb-ISCHECK-i").val(dt[0].ISCHECK);
					$("#INPLANT_CONTROL_SN-RULE-i").val(dt[0].SNRULE);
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

function inplant_control_insert_new() {
	const currentTime = new Date();
	data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'ADD',
		'IN_DATA': "{'ACTION':'ADD'"+
					",'CATEGORY':'"+$("#INPLANT_CONTROL_CATEGORY-i").val().trim()+"'"+
					",'SKUNO':'"+$("#INPLANT_CONTROL_SKUNO-i").val().trim()+"'"+
					",'VERSION':'"+$("#INPLANT_CONTROL_VERSION-i").val().trim()+"'"+
					",'KPS_SKUNO':'"+$("#INPLANT_CONTROL_KPS-SKUNO-i").val().trim()+"'"+
					",'KPS_VERSION':'"+$("#INPLANT_CONTROL_KPS-VERSION-i").val().trim()+"'"+
					",'LASTEDITDT':'"+currentTime.toLocaleString()+"'"+
					",'LASTEDITBY':'"+sessionStorage.getItem("EMP_NO")+"'"+
					",'IP_CLIENT': '" + sessionStorage.getItem("IP_CLIENT").trim() +"'"	+
					",'ISCHECK':'"+$("#INPLANT_CONTROL_cbb-ISCHECK-i").find('option').filter(':selected').val().trim()+"'"+
					",'SNRULE':'"+$("#INPLANT_CONTROL_SN-RULE-i").val().trim()+"'}"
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
			inplant_control_search_data($("#INPLANT_CONTROL_SKUNO-i").val().trim());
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

function inplant_control_update_rowid(rowid_input) {
	const currentTime = new Date();
	data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'MODIFY',
		'IN_DATA': "{'ACTION':'MODIFY'"+
				",'ROWID':'"+rowid_input+"'"+
				",'CATEGORY':'"+$("#INPLANT_CONTROL_CATEGORY-u").val().trim()+"'"+
					",'SKUNO':'"+$("#INPLANT_CONTROL_SKUNO-u").val().trim()+"'"+
					",'VERSION':'"+$("#INPLANT_CONTROL_VERSION-u").val().trim()+"'"+
					",'KPS_SKUNO':'"+$("#INPLANT_CONTROL_KPS-SKUNO-u").val().trim()+"'"+
					",'KPS_VERSION':'"+$("#INPLANT_CONTROL_KPS-VERSION-u").val().trim()+"'"+
					",'LASTEDITDT':'"+currentTime.toLocaleString()+"'"+
					",'LASTEDITBY':'"+sessionStorage.getItem("EMP_NO")+"'"+
					",'IP_CLIENT': '" + sessionStorage.getItem("IP_CLIENT").trim() +"'"	+
					",'ISCHECK':'"+$("#INPLANT_CONTROL_cbb-ISCHECK-u").find('option').filter(':selected').val().trim()+"'"+
					",'SNRULE':'"+$("#INPLANT_CONTROL_SN-RULE-u").val().trim()+"'}"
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
			inplant_control_search_data($("#INPLANT_CONTROL_SKUNO-u").val().trim());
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

function inplant_control_delete_rowid(rowid_input) {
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
			});
			inplant_control_search_all();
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
async function inplant_control_import_excel(excelFile) {
    let check = false;//variable check status of file Excel
    const workbook = XLSX.read(await excelFile.arrayBuffer());
    const worksheet = workbook.Sheets["Sheet1"];
    const dt = XLSX.utils.sheet_to_json(worksheet);//get data from Excel into Json
	const col_names = Object.keys(dt[0]);//get column name from file Excel
	var count_ok = 0, count_fail = 0;
	var dt_row_fail = "Rows fail: ";
	const request_Col = ['SKUNO','CATEGORY','VERSION','KPS_SKUNO','KPS_VERSION','ISCHECK','SNRULE'];//array includes required column 
	if(request_Col.length > col_names.length){//check quantity between quantity col in Excel and quantity col in array col required
		check = false;
	}else{
		for (const col of request_Col) {//compare between cols in Excel and cols in array col required
            if (col_names.includes(col)) {
                check = true;
            } else {
                check = false;
                break;
            }
        }
	}	
    // If value is correct, insert each row into the database
    if (check == true) {       	
			for(var j = 0; j < dt.length; j++){
				//copy function add 
				const currentTime = new Date();
				let data_input = {
					'IN_DB': in_db,
					'IN_SP': in_sp,
					'IN_EVENT': 'ADD',
					'IN_DATA': "{'ACTION':'ADD'"+
								",'CATEGORY':'"+dt[j].CATEGORY+"'"+
								",'SKUNO':'"+dt[j].SKUNO+"'"+
								",'VERSION':'"+dt[j].VERSION+"'"+
								",'KPS_SKUNO':'"+dt[j].KPS_SKUNO+"'"+
								",'KPS_VERSION':'"+dt[j].KPS_VERSION+"'"+
								",'LASTEDITDT':'"+currentTime.toLocaleString()+"'"+
								",'LASTEDITBY':'"+sessionStorage.getItem("EMP_NO")+"'"+	
								",'IP_CLIENT': '" + sessionStorage.getItem("IP_CLIENT").trim() +"'"	+						
								",'ISCHECK':'"+dt[j].ISCHECK+"'"+
								",'SNRULE':'"+dt[j].SNRULE+"'}"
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
			if(count_ok==dt.length){
				show_success("Import from Excel file Successful!","Insert ok: "+count_ok+"/"+dt.length);
				$('#form_load').wrap('<form>').closest('form').get(0).reset();
				$('#form_load').unwrap(); 
				model_parameter_list_search_all();
			}else{
				show_warning("Import from Excel file Finished!","Insert ok: "+count_ok+"/"+dt.length+"\nInsert fail: "+count_fail+"/"+dt.length+"\n"+dt_row_fail);
				$('#form_load').wrap('<form>').closest('form').get(0).reset();
				$('#form_load').unwrap(); 	
				model_parameter_list_search_all();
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

function inplant_control_get_rowid(){
	var radioInputs = document.querySelectorAll('#inplant_control_show_data input[type="radio"]');
	radioInputs.forEach(function(input){
		if(input.checked){
			inplant_control_rowid = input.getAttribute('data-val');			
		}
	})
}