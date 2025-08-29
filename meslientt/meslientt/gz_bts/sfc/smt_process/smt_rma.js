let in_db = sessionStorage.getItem("DB_NAME");
let in_sp = "AP.SMT_RMA";
let script =
'<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
'<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
'<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
'<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';
let script_select = '<script type="text/javascript" src="assets/js/plugins/forms/selects/bootstrap_select.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/pages/form_bootstrap_select.js"></script>';
let rmaTextArea = document.getElementById('rma_textarea_message');

$(function () {
    console.log("abc");
    $("#rma_function_name").html(function_name);
    $("#rma_input_wo").focus();

    // $('#rma_icon_download').click(function(){
    //     swal("acb")
    // })
    
	$('#rma_table_input_excel').fileinput({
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

    $("#rma_table_btn_import_excel").click(function () {
        var inputFile = document.getElementById("rma_table_input_excel");
        var file = inputFile.files[0];		
        rma_import_excel(file);
    });	

    $('#rma_input_wo').keyup(function(e){
        if(e.keyCode === 13){    
            rma_check_wo();
        }
    });

    $('#rma_input_sn').keyup(function(e){
        if(e.keyCode === 13){
            if( $('#rma_input_sn').val().toUpperCase() == "UNDO"){
                $("#rma_input_wo").attr("readonly", false);
                $("#rma_input_wo").focus();
                $("#rma_input_wo").select();
            }
            else{
                rma_scan_sn();
            }           
        }
    });
});


function rma_check_wo() {
    try {
        rmaTextArea.textContent = "";
        if($('#rma_input_wo').val().trim() == ""){
            rmaTextArea.style.color = "red";
            rmaTextArea.textContent = "Serial No is null, please input Serialno No!";  
            $("#rma_input_wo").focus();
            $("#rma_input_wo").select();
            return;
        }
        data_input = {
            'IN_DB': in_db,
            'IN_SP': in_sp,
            'IN_EVENT': 'CHECK_WO',
            'IN_DATA': "{'WORKORDERNO' : '"+$('#rma_input_wo').val().toUpperCase().trim()+"', 'EMP_NO' : '"+sessionStorage.getItem("EMP_NO").trim()+"', 'LANGUAGE' : '"+sessionStorage.getItem("LANGUAGE").trim()+"' }"  
        }
        call_api(data_input)
            .then(response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK') {
                    var dt = RemoveNull(response.Data);
                    if(dt.length > 0){
                        $('#rma_class_select').html("");
                        $('#rma_class_select').html("<select data-placeholder='Select your state' class='bootstrap-select' id='rma_select_station' data-width='100%'></select>");
                        var stringHtml = '<option selected></option>' ;
                        for (var i = 0; i < dt.length; i++) {
                            stringHtml +=  '<option value="' + dt[i].EVENTPOINT + '">' + dt[i].EVENTPOINT + '</option>'                          
                        }
                        stringHtml += script_select;
                        $('#rma_select_station').html(stringHtml);
                    }
                    rmaTextArea.style.color = "green";
                    rmaTextArea.textContent =  $('#rma_input_wo').val().toUpperCase() + " " + response.Message;            
                    $("#rma_input_wo").attr("readonly", true);                     
                } else {
                    rmaTextArea.style.color = "red";
                    rmaTextArea.textContent = response.Message;
                    $("#rma_input_wo").focus();
                    $("#rma_input_wo").select();                   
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
    catch (error) {
    }
}

function rma_scan_sn() {
    try {
        rmaTextArea.textContent = "";
        if($('#rma_input_wo').val().trim() == ""){
            rmaTextArea.style.color = "red";
            rmaTextArea.textContent = "Workorderno is null, please input workorderno!";  
            $("#rma_input_wo").focus();
            $("#rma_input_wo").select();
            return;
        }

        if($('#rma_input_sn').val().trim() == ""){
            rmaTextArea.style.color = "red";
            rmaTextArea.textContent = "SN is null, please input SN!";  
            $("#rma_input_sn").focus();
            $("#rma_input_sn").select();
            return;
        }
        if($('#rma_select_station').val().trim() == ""){
            rmaTextArea.style.color = "red";
            rmaTextArea.textContent = "Station is null, please choose station!";  
            return;
        }
        data_input = {
            'IN_DB': in_db,
            'IN_SP': in_sp,
            'IN_EVENT': 'CHECK_SN',
            'IN_DATA': "{'WORKORDERNO' : '"+$('#rma_input_wo').val().toUpperCase().trim()+"', 'SYSSERIALNO' : '"+$('#rma_input_sn').val().toUpperCase().trim()+"', 'STATION' : '"+$('#rma_select_station').val()+"', 'EMP_NO' : '"+sessionStorage.getItem("EMP_NO").trim()+"', 'LANGUAGE' : '"+sessionStorage.getItem("LANGUAGE").trim()+"' }"  
        }
        call_api(data_input)
            .then(response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK') {
                    rmaTextArea.style.color = "green";
                    rmaTextArea.textContent =  $('#rma_input_sn').val().toUpperCase() + " " + response.Message;
                    $("#rma_input_sn").focus();
                    $("#rma_input_sn").select();
                    
                } else {
                    rmaTextArea.style.color = "red";
                    rmaTextArea.textContent = response.Message;
                    $("#rma_input_sn").focus();
                    $("#rma_input_sn").select();                   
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
    catch (error) {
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

function show_warning(titile, text) {
    swal({
        title: titile,
        text: text,
        type: "warning",
        confirmButtonColor: "#2196F3",
    });
}


async function rma_import_excel(excelFile) {
    let check = false;//variable check status of file Excel
    const workbook = XLSX.read(await excelFile.arrayBuffer());
    const worksheet = workbook.Sheets["Sheet1"];
    const dt = XLSX.utils.sheet_to_json(worksheet);//get data from Excel into Json
	const col_names = Object.keys(dt[0]);//get column name from file Excel
    const listSN = [];
	var dt_row_fail = "Rows fail: ";
	const request_Col = ['SYSSERIALNO','WORKORDERNO','EVENTNAME'];//array includes required column 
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
	}	console.log('inport ex');
    // If value is correct, insert each row into the database
    if (check == true) {       	
			for(var j = 0; j < dt.length; j++){		
                if(dt[j].WORKORDERNO != dt[0].WORKORDERNO){
                    show_error("Error", "The workoderno cannot be greater than 1!")
                    return;
                }		
				if(dt[j].SYSSERIALNO != "" && dt[j].EVENTNAME != "" && dt[j].WORKORDERNO != "" && typeof dt[j].SYSSERIALNO !== "undefined" &&  dt[j].EVENTNAME !== "undefined" &&  dt[j].WORKORDERNO !== "undefined"){
                    listSN.push(dt[j].SYSSERIALNO.trim().toUpperCase());
                }
			}		
            rework_remove_old_add_new_table('rma_div_table', 'rma_show_data');
            data_input = {
                'IN_DB': in_db,
                'IN_SP': in_sp,
                'IN_EVENT': 'IMPORT_EXCEL',
                'IN_DATA': "{'WORKORDERNO' : '"+dt[0].WORKORDERNO.trim()+"', 'EVENTNAME' : '"+dt[0].EVENTNAME.trim()+"', 'LIST_SN' : '"+listSN.toString()+"', 'EMP_NO' : '"+sessionStorage.getItem("EMP_NO").trim()+"', 'LANGUAGE' : '"+sessionStorage.getItem("LANGUAGE").trim()+"' }" 						
            }
            //add await when call API
            await call_api(data_input)
            .then(response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                    var dt_table = RemoveNull(response.Data);
                    if(dt_table.length > 0){
                        show_datagrid(dt_table, '#rma_show_data', script)
                    }
                    show_success("Message", "Import from Excel file Successful!");
                    $('#rma_form_load').wrap('<form>').closest('form').get(0).reset();
                    $('#rma_form_load').unwrap(); 
                   
                } else {
                     show_error("Error", response.Message);
                     return;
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
    else {
        show_error("Error", "Some values of file are incorrect or empty, please check excel file");
        return;
    }
}

function rework_remove_old_add_new_table(divID, tableID) {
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