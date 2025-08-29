in_db = sessionStorage.getItem("DB_NAME");
let in_sp = 'AP.MODEL_PARAMETER_LIST';
var model_parameter_list_rowid = '';
$(function() {
	$('#model_parameter_list-function-name').html(function_name);
	model_parameter_list_search_all();
	
	$('#model_parameter_list_input_excel').fileinput({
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

    $("#model_parameter_list_btn_import_excel").click(function () {
        var inputFile = document.getElementById("model_parameter_list_input_excel");
        var file = inputFile.files[0];
        model_parameter_list_import_excel(file);
    });
	
	$('#model_parameter_list_btnSaveInsert').click(function () {		
		if ($("#MODEL_PARAMETER_LIST_SKUNO-i").val().trim() == "'" || $("#MODEL_PARAMETER_LIST_SKUNO-i").val().trim() == '') {
			swal({
				title: "Message",
				text: "Please choose SKUNO!",
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			$("#MODEL_PARAMETER_LIST_SKUNO-i").focus();
			return false;
		}
		if ($("#model_parameter_list_cbb-CATEGORY-i").find('option').filter(':selected').text().trim() == '---choose---') {
			swal({
				title: "Message",
				text: "Please choose CATEGORY!",
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			$("#model_parameter_list_cbb-CATEGORY-i").focus();
			return false;
		}
		
		model_parameter_list_insert_new();
		$('#model_parameter_list_insert_modal').modal('toggle');
    });
	
	$('#btnCancelInsert').click(function () {
		$('#model_parameter_list_insert_modal').modal('toggle');
    });
	
	$('#model_parameter_list_btnSaveUpdate').click(function () {
		model_parameter_list_update_rowid(model_parameter_list_rowid);	
		$('#model_parameter_list_update_modal').modal('toggle');
    });
	
	$('#model_parameter_list_btnCancelUpdate').click(function () {
		$('#model_parameter_list_update_modal').modal('toggle');
    });
	
	$('#model_parameter_list_btnConfirmDelete').click(function () {
		model_parameter_list_delete_rowid(model_parameter_list_rowid);
		$('#model_parameter_list_delete_modal').modal('toggle');
    });
	
	$('#model_parameter_list_btnCancelDelete').click(function () {
		$('#model_parameter_list_delete_modal').modal('toggle');
    });
	
	// /*--------------Load Modal-------------*/
	// $('#model_parameter_list_insert_modal').on('show.bs.modal', function (event) {
	// 	load_menu_group('#cbb-menu-group-i');
	// });
	$('#model_parameter_list_btnSearch').click(function () {
		var input_str = $("#model_parameter_list_input_skuno").val().trim();
		//alert(input_str+' - '+input_str.length);
		if(input_str!=''){
			model_parameter_list_search_data(input_str);
		}else {
			model_parameter_list_search_all();
		 }
   });
   $("#model_parameter_list_input_skuno").keypress(function (event) {
	var keycode = event.keycode ? event.keycode : event.which;
	if (keycode == "13") {
		if($("#model_parameter_list_input_skuno").val()!=''){
			//alert($("#input_skuno").val());
			model_parameter_list_search_data($("#model_parameter_list_input_skuno").val().trim());
		 }else{
			model_parameter_list_search_all();
		 }
	}
	});
	$("#model_parameter_list_input_skuno").on('input',function (){
		var skuno = $("#model_parameter_list_input_skuno").val().trim();
		//remove special characters
		//$("#model_parameter_list_input_skuno").val(skuno.replace(/[^\w\s]/gi, '').toUpperCase());
		$("#model_parameter_list_input_skuno").val(skuno.replace(/[\\'"\t]/gi, '').toUpperCase());
	});
	$('#model_parameter_list_insert_modal').on('show.bs.modal', function (event) {
		type = "insert";
		model_parameter_list_rowid='';
		model_parameter_list_get_rowid();
		if(model_parameter_list_rowid != ""){
			model_parameter_list_search_rowid(model_parameter_list_rowid);
		}
	});
	$('#model_parameter_list_update_modal').on('show.bs.modal', function (event) {
		type = 'update';
		model_parameter_list_rowid = $(event.relatedTarget).data('val');
		model_parameter_list_search_rowid(model_parameter_list_rowid);

	});
	
	$('#model_parameter_list_delete_modal').on('show.bs.modal', function (event) {
		model_parameter_list_rowid = $(event.relatedTarget).data('val');

	});
	// /*------------End Load Modal------------*/
});

function model_parameter_list_search_all() {
	data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'FIND_ALL',
		'IN_DATA': "{'ACTION':'FIND_ALL'}"
	}
	console.log(data_input);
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
				model_parameter_list_show_datagrid(dt, '#model_parameter_list_show_data', script_input);			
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

function model_parameter_list_search_data(skuno_input) {
	data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'FIND_ONE',
		'IN_DATA': "{'SKUNO':'"+skuno_input+"'}"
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
				model_parameter_list_show_datagrid(dt, '#model_parameter_list_show_data', script_input);			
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


function model_parameter_list_search_rowid(rowid_input) {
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
					$("#MODEL_PARAMETER_LIST_SKUNO-u").val(dt[0].SKUNO);								
					$("#model_parameter_list_cbb-CATEGORY-u").val(dt[0].CATEGORY);				
					$("#MODEL_PARAMETER_LIST_CATEGORYNAME-u").val(dt[0].CATEGORYNAME);
					$("#MODEL_PARAMETER_LIST_VALUE-u").val(dt[0].VALUE);
					$("#MODEL_PARAMETER_LIST_EXTEND-u").val(dt[0].EXTEND);
					$("#MODEL_PARAMETER_LIST_VERSION-u").val(dt[0].VERSION);
				}else{
					$("#MODEL_PARAMETER_LIST_SKUNO-i").val(dt[0].SKUNO);								
					$("#model_parameter_list_cbb-CATEGORY-i").val(dt[0].CATEGORY);				
					$("#MODEL_PARAMETER_LIST_CATEGORYNAME-i").val(dt[0].CATEGORYNAME);
					$("#MODEL_PARAMETER_LIST_VALUE-i").val(dt[0].VALUE);
					$("#MODEL_PARAMETER_LIST_EXTEND-i").val(dt[0].EXTEND);
					$("#MODEL_PARAMETER_LIST_VERSION-i").val(dt[0].VERSION);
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

function model_parameter_list_insert_new() {
	const currentTime = new Date();
	data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'ADD',
		'IN_DATA': "{'SKUNO':'"+$("#MODEL_PARAMETER_LIST_SKUNO-i").val().trim()+"'  "+
					",'CATEGORY':'"+$("#model_parameter_list_cbb-CATEGORY-i").find('option').filter(':selected').text().trim()+"'  "+
					",'CATEGORYNAME':'"+$("#MODEL_PARAMETER_LIST_CATEGORYNAME-i").val().trim()+"' "+		
					",'VALUE':'"+$("#MODEL_PARAMETER_LIST_VALUE-i").val().trim()+"'   "+
					",'EXTEND':'"+$("#MODEL_PARAMETER_LIST_EXTEND-i").val().trim()+"' "+
					",'IP_CLIENT': '" + sessionStorage.getItem("IP_CLIENT").trim() +"'"+
					",'LASTEDIT':'"+currentTime.toLocaleString()+"'   "+
					",'LASTEDITBY':'"+sessionStorage.getItem("EMP_NO")+"' "+
					",'VERSION':'"+$("#MODEL_PARAMETER_LIST_VERSION-i").val().trim()+"'" +
					",'LANGUAGE':'"+sessionStorage.getItem("LANGUAGE")+"'}"
	}
	console.log(data_input.IN_DATA);
	call_api(data_input)
	.then(response => {
		if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
			swal({
				title: "Message",
				text: "Add successful!",
				confirmButtonColor: "#EF5350",
				type: "success"
			},function(willProceed){
				if(willProceed){
					model_parameter_list_search_data($("#MODEL_PARAMETER_LIST_SKUNO-i").val().trim());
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

function model_parameter_list_update_rowid(rowid_input) {
	const currentTime = new Date();
	data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'MODIFY',
		'IN_DATA': "{'ROWID':'"+rowid_input+"'"+
					",'SKUNO':'"+$("#MODEL_PARAMETER_LIST_SKUNO-u").val().trim()+"' "+		
					",'CATEGORY':'"+$("#model_parameter_list_cbb-CATEGORY-u").find('option').filter(':selected').text().trim()+"'  "+
					",'CATEGORYNAME':'"+$("#MODEL_PARAMETER_LIST_CATEGORYNAME-u").val().trim()+"' "+		
					",'VALUE':'"+$("#MODEL_PARAMETER_LIST_VALUE-u").val().trim()+"'   "+
					",'EXTEND':'"+$("#MODEL_PARAMETER_LIST_EXTEND-u").val().trim()+"' "+
					",'LASTEDIT':'"+currentTime.toLocaleString()+"'   "+
					",'LASTEDITBY':'"+sessionStorage.getItem("EMP_NO")+"' "+
					",'IP_CLIENT': '" + sessionStorage.getItem("IP_CLIENT").trim() +"'"+
					",'VERSION':'"+$("#MODEL_PARAMETER_LIST_VERSION-u").val().trim()+"'}"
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
			model_parameter_list_search_data($("#MODEL_PARAMETER_LIST_SKUNO-u").val().trim());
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

function model_parameter_list_delete_rowid(rowid_input) {
	data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'DELETE',
		'IN_DATA': "{'ROWID':'"+rowid_input+"'"+
		",'LASTEDITBY':'"+sessionStorage.getItem("EMP_NO")+"'"+
		",'IP_CLIENT': '" + sessionStorage.getItem("IP_CLIENT").trim() +"'}"
	}
	call_api(data_input)
	.then(response => {
		if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {						
			swal({
				title: "Message",
				text: "Delete successful!",
				confirmButtonColor: "#EF5350",
				type: "success"
			},
			function (willProceed) {
				if (willProceed) {
					model_parameter_list_search_all();		
				} else {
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

async function model_parameter_list_import_excel(excelFile) {
    let check = false;//variable check status of file Excel
    const workbook = XLSX.read(await excelFile.arrayBuffer());
    const worksheet = workbook.Sheets["Sheet1"];
    const dt = XLSX.utils.sheet_to_json(worksheet);//get data from Excel into Json
	const col_names = Object.keys(dt[0]);//get column name from file Excel
	var count_ok = 0, count_fail = 0;
	var dt_row_fail = "Rows fail: ";
	const request_Col = ['SKUNO','CATEGORY','CATEGORYNAME','VALUE','EXTEND','VERSION'];//array includes required column 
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
				'IN_DATA': "{'SKUNO':'"+dt[j].SKUNO.trim()+"'  "+
							",'CATEGORY':'"+dt[j].CATEGORY+"'  "+
							",'CATEGORYNAME':'"+dt[j].CATEGORYNAME+"' "+		
							",'VALUE':'"+dt[j].VALUE+"'   "+
							",'EXTEND':'"+dt[j].EXTEND+"' "+
							",'LASTEDIT':'"+currentTime.toLocaleString()+"'   "+
							",'LASTEDITBY':'"+sessionStorage.getItem("EMP_NO")+"' "+
							",'IP_CLIENT': '" + sessionStorage.getItem("IP_CLIENT").trim() +"'"+
							",'VERSION':'"+dt[j].VERSION+"'}"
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

function model_parameter_list_get_rowid(){
	var radioInputs = document.querySelectorAll('input[class="model_parameter_list"]');
	radioInputs.forEach(function(input){
		if(input.checked){
			model_parameter_list_rowid = input.getAttribute('data-val');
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

function model_parameter_list_show_datagrid(dt, id_table, script) {
	remove_old_add_new_table('model_parameter_list_div_table','model_parameter_list_show_data');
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
								'<li class="text-primary-600"><a href="#" data-val="' + val_data + '" data-toggle="modal" data-target="#model_parameter_list_update_modal"><i class="icon-pencil7"></i></a></li>' +
								'<li class="text-danger-600"><a href="#" data-val="' + val_data + '" data-toggle="modal" data-target="#model_parameter_list_delete_modal"><i class="icon-trash"></i></a></li>' +
							'</ul>' +
						'</td>';
			}
			else if(key.trim().toUpperCase()  == 'RADIO'){
				tbody += '<td class="text-center">' + 
							'<input type="radio" data-val="' + val_data + '" name="action-radio" class="model_parameter_list">' +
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