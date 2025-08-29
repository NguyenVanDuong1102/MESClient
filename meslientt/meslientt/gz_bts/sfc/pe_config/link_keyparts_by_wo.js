in_db = sessionStorage.getItem("DB_NAME");
let in_sp = 'AP.LINK_KEYPARTS_BY_WO';
var link_keyparts_by_wo_rowid = '';
type = "insert";
$(function() {
	$('#link_keyparts_by_wo-function-name').html(function_name);
	link_keyparts_by_wo_search_all();
	$('#link_keyparts_by_wo_input_excel').fileinput({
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

    $("#link_keyparts_by_wo_btn_import_excel").click(function () {
        var inputFile = document.getElementById("link_keyparts_by_wo_input_excel");
        var file = inputFile.files[0];		
        link_keyparts_by_wo_import_excel(file);
    });	
	$('#link_keyparts_by_wo_btnSaveInsert').click(function () {
		if ($("#LINK_KEYPARTS_BY_WO_SKUNO-UNIT-i").val().trim() == "'" || $("#LINK_KEYPARTS_BY_WO_SKUNO-UNIT-i").val().trim() == '') {
			swal({
				title: "Message",
				text: "Please input SKUNO!",
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			$("#LINK_KEYPARTS_BY_WO_SKUNO-UNIT-i").focus();
			return false;
		}
		if ($("#LINK_KEYPARTS_BY_WO_WO-UNIT-i").val().trim() == "'" || $("#LINK_KEYPARTS_BY_WO_WO-UNIT-i").val().trim() == '') {
			swal({
				title: "Message",
				text: "Please input VERSION!",
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			$("#LINK_KEYPARTS_BY_WO_WO-UNIT-i").focus();
			return false;
		}
		if ($("#LINK_KEYPARTS_BY_WO_SKUNO-KEYPART-i").val().trim() == "'" || $("#LINK_KEYPARTS_BY_WO_SKUNO-KEYPART-i").val().trim() == '') {
			swal({
				title: "Message",
				text: "Please input KPS_SKUNO!",
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			$("#LINK_KEYPARTS_BY_WO_SKUNO-KEYPART-i").focus();
			return false;
		}
		if ($("#LINK_KEYPARTS_BY_WO_WO-KEYPART-i").val().trim() == "'" || $("#LINK_KEYPARTS_BY_WO_WO-KEYPART-i").val().trim() == '') {
			swal({
				title: "Message",
				text: "Please input KPS_VERSION!",
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			$("#LINK_KEYPARTS_BY_WO_WO-KEYPART-i").focus();
			return false;
		}		
		link_keyparts_by_wo_insert_new();
		$('#insert_modal').modal('toggle');
    });
	
	$('#link_keyparts_by_wo_btnCancelInsert').click(function () {
		$('#link_keyparts_by_wo_insert_modal').modal('toggle');
    });
	
	$('#link_keyparts_by_wo_btnSaveUpdate').click(function () {
		if ($("#LINK_KEYPARTS_BY_WO_SKUNO-UNIT-u").val().trim() == "'" || $("#LINK_KEYPARTS_BY_WO_SKUNO-UNIT-u").val().trim() == '') {
			swal({
				title: "Message",
				text: "Please input SKUNO!",
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			$("#LINK_KEYPARTS_BY_WO_SKUNO-UNIT-u").focus();
			return false;
		}
		if ($("#LINK_KEYPARTS_BY_WO_WO-UNIT-u").val().trim() == "'" || $("#LINK_KEYPARTS_BY_WO_WO-UNIT-u").val().trim() == '') {
			swal({
				title: "Message",
				text: "Please input VERSION!",
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			$("#LINK_KEYPARTS_BY_WO_WO-UNIT-u").focus();
			return false;
		}
		if ($("#LINK_KEYPARTS_BY_WO_SKUNO-KEYPART-u").val().trim() == "'" || $("#LINK_KEYPARTS_BY_WO_SKUNO-KEYPART-u").val().trim() == '') {
			swal({
				title: "Message",
				text: "Please input KPS_SKUNO!",
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			$("#LINK_KEYPARTS_BY_WO_SKUNO-KEYPART-u").focus();
			return false;
		}
		if ($("#LINK_KEYPARTS_BY_WO_WO-KEYPART-u").val().trim() == "'" || $("#LINK_KEYPARTS_BY_WO_WO-KEYPART-u").val().trim() == '') {
			swal({
				title: "Message",
				text: "Please input KPS_VERSION!",
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			$("#LINK_KEYPARTS_BY_WO_WO-KEYPART-u").focus();
			return false;
		}
		link_keyparts_by_wo_update_rowid(link_keyparts_by_wo_rowid);	
		$('#link_keyparts_by_wo_update_modal').modal('toggle');
    });
	
	$('#link_keyparts_by_wo_btnCancelUpdate').click(function () {
		$('#link_keyparts_by_wo_update_modal').modal('toggle');
    });
	
	$('#link_keyparts_by_wo_btnConfirmDelete').click(function () {
		link_keyparts_by_wo_delete_rowid(link_keyparts_by_wo_rowid);
		$('#link_keyparts_by_wo_delete_modal').modal('toggle');
    });
	
	$('#link_keyparts_by_wo_btnCancelDelete').click(function () {
		$('#link_keyparts_by_wo_delete_modal').modal('toggle');
    });
	$('#link_keyparts_by_wo_btnSearch').click(function () {
		var input_str = $("#link_keyparts_by_wo_input_skuno").val().trim();
		if(input_str!=''){
			link_keyparts_by_wo_search_data(input_str);
		}else {
			link_keyparts_by_wo_search_all();
		 }
   });
   $("#link_keyparts_by_wo_input_skuno").keypress(function (event) {
	var keycode = event.keycode ? event.keycode : event.which;
	if (keycode == "13") {
		if($("#link_keyparts_by_wo_input_skuno").val()!=''){
			link_keyparts_by_wo_search_data($("#link_keyparts_by_wo_input_skuno").val().trim());
		 }else{
			link_keyparts_by_wo_search_all();
		 }
	}
	});
	$("#link_keyparts_by_wo_input_skuno").on('input',function (){
		var skuno = $("#link_keyparts_by_wo_input_skuno").val().trim();
        //remove special characters
		//$("#link_keyparts_by_wo_input_skuno").val(skuno.replace(/[^\w\s]/gi, '').toUpperCase());
		$("#link_keyparts_by_wo_input_skuno").val(skuno.replace(/[\\'"\t]/gi, '').toUpperCase());
	});
	/*--------------Load Modal-------------*/

	$('#link_keyparts_by_wo_insert_modal').on('show.bs.modal', function (event) {
		type = "insert";
		link_keyparts_by_wo_rowid='';
		link_keyparts_by_wo_get_rowid();
		if(link_keyparts_by_wo_rowid != ""){
			link_keyparts_by_wo_search_rowid(link_keyparts_by_wo_rowid);
		}
	});
	
	$('#link_keyparts_by_wo_update_modal').on('show.bs.modal', function (event) {
		type = "update";
		link_keyparts_by_wo_rowid = $(event.relatedTarget).data('val');
		link_keyparts_by_wo_search_rowid(link_keyparts_by_wo_rowid);

	});
	
	$('#link_keyparts_by_wo_delete_modal').on('show.bs.modal', function (event) {
		link_keyparts_by_wo_rowid = $(event.relatedTarget).data('val');

	});
	// /*------------End Load Modal------------*/
});

function link_keyparts_by_wo_search_all() {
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
				link_keyparts_by_wo_show_datagrid(dt, '#link_keyparts_by_wo_show_data', script_input);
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

function link_keyparts_by_wo_search_data(wo_unit) {
	data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'FIND_ONE',
		'IN_DATA': "{'WO_UNIT':'"+wo_unit+"'}"
	}
	console.log(data_input.IN_DATA);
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
				link_keyparts_by_wo_show_datagrid(dt, '#link_keyparts_by_wo_show_data', script_input);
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


function link_keyparts_by_wo_search_rowid(rowid_input) {
	data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'ROWID',
		'IN_DATA': "{'ACTION':'ROWID','ROWID':'"+rowid_input+"'}"
	}
	call_api(data_input)
	.then(response => {
		if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
			var dt = RemoveNull(response.Data);
			if (dt.length > 0) {	
				if(type == "update"){
					$("#LINK_KEYPARTS_BY_WO_SKUNO-UNIT-u").val(dt[0].PRG_NAME);
					$("#LINK_KEYPARTS_BY_WO_WO-UNIT-u").val(dt[0].VR_CLASS);
					$("#LINK_KEYPARTS_BY_WO_SKUNO-KEYPART-u").val(dt[0].VR_ITEM);
					$("#LINK_KEYPARTS_BY_WO_WO-KEYPART-u").val(dt[0].VR_NAME);
				}else{
					$("#LINK_KEYPARTS_BY_WO_SKUNO-UNIT-i").val(dt[0].PRG_NAME);
					$("#LINK_KEYPARTS_BY_WO_WO-UNIT-i").val(dt[0].VR_CLASS);
					$("#LINK_KEYPARTS_BY_WO_SKUNO-KEYPART-i").val(dt[0].VR_ITEM);
					$("#LINK_KEYPARTS_BY_WO_WO-KEYPART-i").val(dt[0].VR_NAME);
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

function link_keyparts_by_wo_insert_new() {
	data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'ADD',
		'IN_DATA': "{'ACTION':'ADD'"+
					",'SKUNO_UNIT':'"+$("#LINK_KEYPARTS_BY_WO_SKUNO-UNIT-i").val().trim()+"'"+
					",'WO_UNIT':'"+$("#LINK_KEYPARTS_BY_WO_WO-UNIT-i").val().trim()+"'"+
					",'SKUNO_KEYPART':'"+$("#LINK_KEYPARTS_BY_WO_SKUNO-KEYPART-i").val().trim()+"'"+
					",'WO_KEYPART':'"+$("#LINK_KEYPARTS_BY_WO_WO-KEYPART-i").val().trim()+"'"+
					",'EMP_NO':'"+sessionStorage.getItem("EMP_NO")+"'"+
					",'IP_CLIENT': '" + sessionStorage.getItem("IP_CLIENT").trim() +"'" +
					",'LANGUAGE': '" + sessionStorage.getItem("LANGUAGE").trim() +"'}"
	}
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
					location.reload();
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

function link_keyparts_by_wo_update_rowid(rowid_input) {
	data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'MODIFY',
		'IN_DATA': "{'ACTION':'MODIFY'"+
				",'ROWID':'"+rowid_input+"'"+
				",'SKUNO_UNIT':'"+$("#LINK_KEYPARTS_BY_WO_SKUNO-UNIT-u").val().trim()+"'"+
					",'WO_UNIT':'"+$("#LINK_KEYPARTS_BY_WO_WO-UNIT-u").val().trim()+"'"+
					",'SKUNO_KEYPART':'"+$("#LINK_KEYPARTS_BY_WO_SKUNO-KEYPART-u").val().trim()+"'"+
					",'WO_KEYPART':'"+$("#LINK_KEYPARTS_BY_WO_WO-KEYPART-u").val().trim()+"'"+
					",'EMP_NO':'"+sessionStorage.getItem("EMP_NO")+"'"+
					",'IP_CLIENT': '" + sessionStorage.getItem("IP_CLIENT").trim() +"'}"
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
			link_keyparts_by_wo_search_data($("#LINK_KEYPARTS_BY_WO_WO-UNIT-u").val().trim());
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

function link_keyparts_by_wo_delete_rowid(rowid_input) {
	data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'DELETE',
		'IN_DATA': "{'ACTION':'DELETE','ROWID':'"+rowid_input+"'"+
		",'EMP_NO':'"+sessionStorage.getItem("EMP_NO")+"'"+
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
			});
			link_keyparts_by_wo_search_all();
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

async function link_keyparts_by_wo_import_excel(excelFile) {
    let check = false;//variable check status of file Excel
    const workbook = XLSX.read(await excelFile.arrayBuffer());
    const worksheet = workbook.Sheets["Sheet1"];
    const dt = XLSX.utils.sheet_to_json(worksheet);//get data from Excel into Json
	const col_names = Object.keys(dt[0]);//get column name from file Excel
	var count_ok = 0, count_fail = 0;
	var dt_row_fail = "Rows fail: ";
	const request_Col = ['SKUNO_UNIT','WO_UNIT','SKUNO_KEYPART','WO_KEYPART'];//array includes required column 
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
			data_input = {
				'IN_DB': in_db,
				'IN_SP': in_sp,
				'IN_EVENT': 'ADD',
				'IN_DATA': "{'ACTION':'ADD'"+
				",'SKUNO_UNIT':'"+dt[j].SKUNO_UNIT+"'"+
				",'WO_UNIT':'"+dt[j].WO_UNIT+"'"+
				",'SKUNO_KEYPART':'"+dt[j].SKUNO_KEYPART+"'"+
				",'WO_KEYPART':'"+dt[j].WO_KEYPART+"'"+
				",'EMP_NO':'"+sessionStorage.getItem("EMP_NO")+"'"+
				",'IP_CLIENT': '" + sessionStorage.getItem("IP_CLIENT").trim() +"'}"
			}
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
			link_keyparts_by_wo_search_all();
		}else{
			show_warning("Import from Excel file Finished!","Insert ok: "+count_ok+"/"+dt.length+"\nInsert fail: "+count_fail+"/"+dt.length+"\n"+dt_row_fail);
			$('#form_load').wrap('<form>').closest('form').get(0).reset();
			$('#form_load').unwrap(); 	
			link_keyparts_by_wo_search_all();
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

function link_keyparts_by_wo_show_datagrid(dt, id_table, script) {
    remove_old_add_new_table('link_keyparts_by_wo_div_table','link_keyparts_by_wo_show_data');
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
								'<li class="text-primary-600"><a href="#" data-val="' + val_data + '" data-toggle="modal" data-target="#link_keyparts_by_wo_update_modal"><i class="icon-pencil7"></i></a></li>' +
								'<li class="text-danger-600"><a href="#" data-val="' + val_data + '" data-toggle="modal" data-target="#link_keyparts_by_wo_delete_modal"><i class="icon-trash"></i></a></li>' +
							'</ul>' +
						'</td>';
			}
			else if(key.trim().toUpperCase()  == 'RADIO'){
				tbody += '<td class="text-center">' + 
							'<input type="radio" data-val="' + val_data + '" name="action-radio" class="link_keyparts_by_wo">' +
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

function link_keyparts_by_wo_get_rowid(){
	var radioInputs = document.querySelectorAll('input[class="link_keyparts_by_wo"]');
	radioInputs.forEach(function(input){
		if(input.checked){
			link_keyparts_by_wo_rowid = input.getAttribute('data-val');			
		}
	})
}