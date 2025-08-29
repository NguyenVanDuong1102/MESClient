let in_db = sessionStorage.getItem("DB_NAME");
let in_sp = "AP.QA_UNLOCK";
let type = "insert", dataRow, rowid;
let check = false;
let countSellect = 0;
var listUnlockSN = new Array();
let qa_unlock_statusRun = true;

let script_input = '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';
$(function () {
    $('#qa_unlock_function_name').html(function_name);
    $('#qa_unlock_table_input_excel').fileinput({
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
    console.log("abc");
    search_all_qa_unlock();
    // $("#qa_unlock_btn_confirm").click(function () {
    //     countSellect = 0;
    //     listUnlockSN = [];
    //     qa_unlock();
    // });
    $("#qa_unlock_table_btn_import_excel").click(function () {
        var inputFile = document.getElementById("qa_unlock_table_input_excel");
        var file = inputFile.files[0];		
       
        qa_unlock_import_excel(file);
    });	

    $('#qa_unlock_btn_confirm_unlock').click(function () {
        countSellect = 0;
        listUnlockSN = [];
        qa_unlock();
    })

    $("#qa_unlock_refresh").click(function(){
        remove_old_add_new_table('qa_unlock_div_table', 'qa_unlock_show_data');
        search_all_qa_unlock();
    })

    $(document).on('change', '#sellect-all', function () {
        // Xử lý sự kiện change tại đây
        if ($(this).is(":checked")) {
            $("#qa_unlock_div_table .checkbox").prop("checked", true);
        } else {
            $("#qa_unlock_div_table .checkbox").prop("checked", false);
        }
    });
});

function qa_unlock() {
    if($("#qa_unlock_ctr_no").val().trim() != ''){
        data_input = {
            'IN_DB': in_db,
            'IN_SP': in_sp,
            'IN_EVENT': 'UNLOCK_CTR',
            'IN_DATA': "{'EMP_NO' : '" + sessionStorage.getItem("EMP_NO").trim() + "', 'CTR_NO': '" +  $("#qa_unlock_ctr_no").val().trim().toUpperCase()+ "'}"
        }
        qa_unlock_blockUI();
        call_api(data_input)
            .then(response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                    remove_old_add_new_table('qa_unlock_div_table', 'qa_unlock_show_data');
                    show_success("Message", "Unlock CTR NO OK!", false)
                    var dt = RemoveNull(response.Data);
                    if (dt.length > 0) {
                        show_datagrid_qa_unlock(dt, '#qa_unlock_show_data', script_input);
                    }
                }
                else {
                    show_error("Error", response.Message);
                    return;
                }
                qa_unlock_statusRun = true;
                qa_unlock_UnblockUI();
            })
            .catch(error => {
                swal({
                    title: "Call API Fail",
                    text: error,
                    confirmButtonColor: "#EF5350",
                    type: "error"
                });
                qa_unlock_statusRun = true;
                qa_unlock_UnblockUI();
                console.error('Error during POST request:', error);
            });
    }
    else{
        let checkboxes = document.getElementsByName('qa_unlock_checkbox');
        checkboxes.forEach(function (input) {
            if (input.checked) {
                countSellect++;
                rowid = input.getAttribute('data-val');
                listUnlockSN.push(rowid)
            }
        });

        if (countSellect === 0) {
            show_warning("Warning", "No SN selected. Please choose SN!");
            return;
        }
        else {
            data_input = {
                'IN_DB': in_db,
                'IN_SP': in_sp,
                'IN_EVENT': 'UNLOCK_SN',
                'IN_DATA': "{'EMP_NO' : '" + sessionStorage.getItem("EMP_NO").trim() + "', 'LIST_SN_ROWID': '" + listUnlockSN.toString() + "'}"
            }
            qa_unlock_blockUI();
            call_api(data_input)
                .then(response => {
                    if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                        remove_old_add_new_table('qa_unlock_div_table', 'qa_unlock_show_data');
                        show_success("Message", "Unlock SN OK! " + countSellect + " SN", false)
                        var dt = RemoveNull(response.Data);
                        if (dt.length > 0) {
                            show_datagrid_qa_unlock(dt, '#qa_unlock_show_data', script_input);
                        }
                    }
                    else {
                        show_error("Error", response.Message);
                        return;
                    }
                    qa_unlock_statusRun = true;
                    qa_unlock_UnblockUI();
                })
                .catch(error => {
                    swal({
                        title: "Call API Fail",
                        text: error,
                        confirmButtonColor: "#EF5350",
                        type: "error"
                    });
                    qa_unlock_statusRun = true;
                    qa_unlock_UnblockUI();
                    console.error('Error during POST request:', error);
                });
        }
    }  
    
}

function search_all_qa_unlock() {
    data_input = {
        'IN_DB': in_db,
        'IN_SP': in_sp,
        'IN_EVENT': 'SEARCH_UNLOCK',
        'IN_DATA': 'NO NEED'
    }
    qa_unlock_statusRun = false;
    qa_unlock_blockUI();
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
            
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    show_datagrid_qa_unlock(dt, '#qa_unlock_show_data', script_input);
                }
            } else {
                show_error("Error", response.Message);
                return;
            }
            qa_unlock_statusRun = true;
            qa_unlock_UnblockUI();
        })
        .catch(error => {
            show_error("Error", error);
            console.error('Error during POST request:', error);
            qa_unlock_statusRun = true;
            qa_unlock_UnblockUI()
        });
}



function show_success(titile, text, reload) {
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

function show_warning(titile, text) {
    swal({
        title: titile,
        text: text,
        type: "warning",
        confirmButtonColor: "#2196F3",
    });
}

function show_datagrid_qa_unlock(dt, id_table, script) {
    /*-----Begin Add thead-----*/
    thead = '<thead><tr class="bg-primary">';
    $.each(dt[0], function (i, dt_thead) {
        if (i.toUpperCase() == "CHECKBOX") {
            thead += '<th><input type="checkbox" id = "sellect-all" name="action-checkbox"> </th>';
        } else {
            thead += '<th>' + i.toUpperCase() + '</th>';
        }
        //thead += '<th>' + i.toUpperCase() + '</th>';
    });
    thead += '</tr></thead>';
    /*-----End Add thead------*/

    /*-----Begin Add tbody-----*/
    tbody = '<tbody>';
    $.each(dt, function (i, dt_tbody) {
        tbody += '<tr>';
        $.each(dt_tbody, function (key, val_data) {
            if (key == 'ACTION') {
                tbody += '<td>' +
                    '<ul class="icons-list" style="text-align: center;">' +
                    '<li class="text-primary-600"><a href="#" data-val="' + val_data + '" data-toggle="modal" data-target="#pe_confirm_mpff_update_modal"><i class="icon-pencil7"></i></a></li>' +
                    '<li class="text-danger-600"><a href="#" data-val="' + val_data + '" data-toggle="modal" data-target="#pe_confirm_mpff_delete_modal"><i class="icon-trash"></i></a></li>' +
                    '</ul>' +
                    '</td>';
            }
            else if (key == 'RADIO') {
                tbody += '<td class="text-center">' +
                    '<input type="radio" data-val="' + val_data + '"   data-target="#pe_confirm_mpff_insert_modal" name="pe_confirm_mpff_action_radio" class="styled">' +
                    '</td>';
            }
            else if (key.trim().toUpperCase() == 'CHECKBOX') {
                tbody += '<td class="text-center">' +
                    '<input type="checkbox" class="checkbox" data-val="' + val_data + '" name="qa_unlock_checkbox">' +
                    '</td>';
            }
            else {
                tbody += '<td>' + val_data + '</td>';
            }
        });
        tbody += '</tr>';
    });
    tbody += '</tbody>' + script;
    /*-----End Add tbody-----*/
    $(id_table).html(thead + tbody);
}

function show_error(titile, text) {
	swal({
		title: titile,
		text: text,
		confirmButtonColor: "#EF5350",
		type: "error",
	});
}

function qa_unlock_blockUI(){
	var loader = document.getElementById('qa_unlock_main_form');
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

function qa_unlock_UnblockUI(){
	var loader = document.getElementById('qa_unlock_main_form');
	var interval = setInterval(function () {
        if(qa_unlock_statusRun === true){
            clearInterval(interval);
            $(loader).unblock();
        }
    }, 100);
}

async function qa_unlock_import_excel(excelFile) {
    let check = false;//variable check status of file Excel
    const workbook = XLSX.read(await excelFile.arrayBuffer());
    const worksheet = workbook.Sheets["Sheet1"];
    const dt = XLSX.utils.sheet_to_json(worksheet);//get data from Excel into Json
	const col_names = Object.keys(dt[0]);//get column name from file Excel
    const listSN = [];
	var dt_row_fail = "Rows fail: ";
	const request_Col = ['SYSSERIALNO'];//array includes required column 
    var filename = excelFile.name;
    if(filename != "qa_unlock.xls" && filename != "qa_unlock.xlsx"){
        show_error("Error", "File name must be is qa_unlock!")
        return;
    }
   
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
	}	console.log('import ex');
    // If value is correct, insert each row into the database
    if (check == true) {       	
			for(var j = 0; j < dt.length; j++){		               
				if(dt[j].SYSSERIALNO != "" && typeof dt[j].SYSSERIALNO !== "undefined"){
                    listSN.push(dt[j].SYSSERIALNO.trim().toUpperCase());
                }
			}		
            data_input = {
                'IN_DB': in_db,
                'IN_SP': in_sp,
                'IN_EVENT': 'IMPORT_EXCEL',
                'IN_DATA': "{'LIST_SN' : '"+listSN.toString()+"', 'EMP_NO' : '"+sessionStorage.getItem("EMP_NO").trim()+"' }" 						
            }
            qa_unlock_statusRun = false;
            qa_unlock_blockUI();
            //add await when call API
            await call_api(data_input)
            .then(response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                    remove_old_add_new_table('qa_unlock_div_table', 'qa_unlock_show_data');
                    var dt_table = RemoveNull(response.Data);
                    if(dt_table.length > 0){
                        show_datagrid_qa_unlock(dt_table, '#qa_unlock_show_data', script_input)
                    }
                    show_success("Message", "Import from Excel file Successful!");
                    $('#qa_unlock_form_load').wrap('<form>').closest('form').get(0).reset();
                    $('#qa_unlock_form_load').unwrap(); 
                   
                } else {
                     show_error("Error", response.Message);
                     return;
                }
                qa_unlock_statusRun = true;
                qa_unlock_UnblockUI();
            })
            .catch(error => {
                swal({
                    title: "Call API Fail",
                    text: error,
                    confirmButtonColor: "#EF5350",
                    type: "error"
                });
                i=99999;	
                check = false;	
                qa_unlock_statusRun = true;
                qa_unlock_UnblockUI();	
            });	
    }
    else {
        show_error("Error", "Some values of file are incorrect or empty, please check excel file");
        return;
    }
}