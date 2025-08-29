let in_db = sessionStorage.getItem("DB_NAME");
let in_sp = "AP.SI_REWORK_TO_WO";
let script =
'<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
'<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
'<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
'<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';
let script_select = '<script type="text/javascript" src="assets/js/plugins/forms/selects/bootstrap_select.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/pages/form_bootstrap_select.js"></script>';
let reworkToWOtextArea = document.getElementById('rework_to_wo_textarea_message');

$(function () {
    console.log("abc");
    $("#rework_to_wo_function_name").html(function_name);
    $("#rework_to_wo_input_wo").focus();

    // $('#rework_to_wo_icon_download').click(function(){
    //     swal("acb")
    // })
    
	$('#rework_to_wo_table_input_excel').fileinput({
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

    $("#rework_to_wo_table_btn_import_excel").click(function () {
        var inputFile = document.getElementById("rework_to_wo_table_input_excel");
        var file = inputFile.files[0];		
        rework_to_wo_import_excel(file);
    });	

    $('#rework_to_wo_input_wo').keyup(function(e){
        if(e.keyCode === 13){    
            rework_to_wo_check_wo();
        }
    });

    $('#rework_to_wo_input_sn').keyup(function(e){
        if(e.keyCode === 13){
            if( $('#rework_to_wo_input_sn').val().toUpperCase() == "UNDO"){
                $("#rework_to_wo_input_wo").attr("readonly", false);
                $("#rework_to_wo_input_wo").focus();
                $("#rework_to_wo_input_wo").select();
            }
            else{
                rework_to_wo_scan_sn();
            }           
        }
    });
});


function rework_to_wo_check_wo() {
    try {
        reworkToWOtextArea.textContent = "";
        if($('#rework_to_wo_input_wo').val().trim() == ""){
            reworkToWOtextArea.style.color = "red";
            reworkToWOtextArea.textContent = "Serial No is null, please input Serialno No!";  
            $("#rework_to_wo_input_wo").focus();
            $("#rework_to_wo_input_wo").select();
            return;
        }
        data_input = {
            'IN_DB': in_db,
            'IN_SP': in_sp,
            'IN_EVENT': 'CHECK_WO',
            'IN_DATA': "{'WORKORDERNO' : '"+$('#rework_to_wo_input_wo').val().toUpperCase().trim()+"', 'EMP_NO' : '"+sessionStorage.getItem("EMP_NO").trim()+"', 'LANGUAGE' : '"+sessionStorage.getItem("LANGUAGE") +"' }"  
        }
        call_api(data_input)
            .then(response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK') {
                    var dt = RemoveNull(response.Data);
                    if(dt.length > 0){
                        $('#rework_to_wo_class_select').html("");
                        $('#rework_to_wo_class_select').html("<select data-placeholder='Select your state' class='bootstrap-select' id='rework_to_wo_select_station' data-width='100%'></select>");
                        var stringHtml = '<option selected></option>' ;
                        for (var i = 0; i < dt.length; i++) {
                            stringHtml +=  '<option value="' + dt[i].EVENTPOINT + '">' + dt[i].EVENTPOINT + '</option>'                          
                        }
                        stringHtml += script_select;
                        $('#rework_to_wo_select_station').html(stringHtml);
                    }
                    reworkToWOtextArea.style.color = "green";
                    reworkToWOtextArea.textContent =  $('#rework_to_wo_input_wo').val().toUpperCase() + " " + response.Message;            
                    $("#rework_to_wo_input_wo").attr("readonly", true);                     
                } else {
                    reworkToWOtextArea.style.color = "red";
                    reworkToWOtextArea.textContent = response.Message;
                    $("#rework_to_wo_input_wo").focus();
                    $("#rework_to_wo_input_wo").select();                   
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

function rework_to_wo_scan_sn() {
    try {
        reworkToWOtextArea.textContent = "";
        if($('#rework_to_wo_input_wo').val().trim() == ""){
            reworkToWOtextArea.style.color = "red";
            reworkToWOtextArea.textContent = "Workorderno is null, please input workorderno!";  
            $("#rework_to_wo_input_wo").focus();
            $("#rework_to_wo_input_wo").select();
            return;
        }

        if($('#rework_to_wo_input_sn').val().trim() == ""){
            reworkToWOtextArea.style.color = "red";
            reworkToWOtextArea.textContent = "SN is null, please input SN!";  
            $("#rework_to_wo_input_sn").focus();
            $("#rework_to_wo_input_sn").select();
            return;
        }

        if($('#rework_to_wo_select_station').val().trim() == ""){
            reworkToWOtextArea.style.color = "red";
            reworkToWOtextArea.textContent = "Station is null, please choose station!";  
            return;
        }

        data_input = {
            'IN_DB': in_db,
            'IN_SP': in_sp,
            'IN_EVENT': 'REWORK_CHECK_SN',
            'IN_DATA': "{'WORKORDERNO' : '"+$('#rework_to_wo_input_wo').val().toUpperCase().trim()+"', 'SYSSERIALNO' : '"+$('#rework_to_wo_input_sn').val().toUpperCase().trim()+"', 'STATION' : '"+$('#rework_to_wo_select_station').val()+"', 'EMP_NO' : '"+sessionStorage.getItem("EMP_NO").trim()+"', 'LANGUAGE' : '"+sessionStorage.getItem("LANGUAGE") +"' }"  
        }
        call_api(data_input)
            .then(response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK') {
                    reworkToWOtextArea.style.color = "green";
                    reworkToWOtextArea.textContent =  $('#rework_to_wo_input_sn').val().toUpperCase() + " " + response.Message;
                    $("#rework_to_wo_input_sn").focus();
                    $("#rework_to_wo_input_sn").select();
                    
                } else {
                    reworkToWOtextArea.style.color = "red";
                    reworkToWOtextArea.textContent = response.Message;
                    $("#rework_to_wo_input_sn").focus();
                    $("#rework_to_wo_input_sn").select();                   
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


async function rework_to_wo_import_excel(excelFile) {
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
	}	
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
            rework_remove_old_add_new_table('rework_to_wo_div_table', 'rework_to_wo_show_data');
            data_input = {
                'IN_DB': in_db,
                'IN_SP': in_sp,
                'IN_EVENT': 'IMPORT_EXCEL',
                'IN_DATA': "{'WORKORDERNO' : '"+dt[0].WORKORDERNO.trim()+"', 'EVENTNAME' : '"+dt[0].EVENTNAME.trim()+"', 'LIST_SN' : '"+listSN.toString()+"', 'EMP_NO' : '"+sessionStorage.getItem("EMP_NO").trim()+"', 'LANGUAGE' : '"+sessionStorage.getItem("LANGUAGE") +"' }" 						
            }
            //add await when call API
            await call_api(data_input)
            .then(response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                    var dt_table = RemoveNull(response.Data);
                    if(dt_table.length > 0){
                        show_datagrid(dt_table, '#rework_to_wo_show_data', script)
                    }
                    show_success("Message", "Import from Excel file Successful!");
                    $('#rework_to_wo_form_load').wrap('<form>').closest('form').get(0).reset();
                    $('#rework_to_wo_form_load').unwrap(); 
                   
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