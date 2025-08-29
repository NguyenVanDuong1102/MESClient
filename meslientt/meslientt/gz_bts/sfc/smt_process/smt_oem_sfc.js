const in_db = sessionStorage.getItem("DB_NAME");
const in_sp = "AP.SMT_OEM_SFC";
let TYPE = "HWS";
const script =
'<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
'<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
'<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
'<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';
let script_select = '<script type="text/javascript" src="assets/js/plugins/forms/selects/bootstrap_select.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/pages/form_bootstrap_select.js"></script>';
let oemSFCTextArea = document.getElementById('oem_sfc_textarea_message');

$(function () {
    console.log("abc");
    $("#oem_sfc_function_name").html(function_name);
    $("#oem_sfc_input_wo").focus();
	$('#oem_sfc_table_input_excel').fileinput({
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

    $("#oem_sfc_table_btn_import_excel").click(function () {
        var inputFile = document.getElementById("oem_sfc_table_input_excel");
        var file = inputFile.files[0];		
        oem_sfc_import_excel(file);
    });	

    $('#oem_sfc_input_wo').keyup(function(e){
        if(e.keyCode === 13){    
            oem_sfc_check_wo();
        }
    });

    $('#oem_sfc_input_sn').keyup(function(e){
        if(e.keyCode === 13){
            if( $('#oem_sfc_input_sn').val().toUpperCase() == "UNDO"){
                $("#oem_sfc_input_wo").attr("readonly", false);
                $("#oem_sfc_input_wo").focus();
                $("#oem_sfc_input_wo").select();
            }
            else{
                oem_sfc_scan_sn();
            }           
        }
    });

    if ($('#oem_sfc_radio_hws').prop("checked")) {
        TYPE = "HWS";
    }else{
        TYPE = "WAIBAO";
    }
});


function oem_sfc_check_wo() {
    try {
        oemSFCTextArea.textContent = "";
        if($('#oem_sfc_input_wo').val().trim() == ""){
            oemSFCTextArea.style.color = "red";
            oemSFCTextArea.textContent = "Serial No is null, please input Serialno No!";  
            $("#oem_sfc_input_wo").focus();
            $("#oem_sfc_input_wo").select();
            return;
        }
        data_input = {
            'IN_DB': in_db,
            'IN_SP': in_sp,
            'IN_EVENT': 'CHECK_WO',
            'IN_DATA': "{'WORKORDERNO' : '"+$('#oem_sfc_input_wo').val().toUpperCase().trim()+"', 'EMP_NO' : '"+sessionStorage.getItem("EMP_NO").trim()+"', 'LANGUAGE':'"+sessionStorage.getItem('LANGUAGE')+"' }"  
        }
        call_api(data_input)
            .then(response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK') {
                    var dt = RemoveNull(response.Data);
                    if(dt.length > 0){
                        $('#oem_sfc_class_select').html("");
                        $('#oem_sfc_class_select').html("<select data-placeholder='Select your state' class='bootstrap-select' id='oem_sfc_select_station' data-width='100%'></select>");
                        var stringHtml = '<option selected></option>' ;
                        for (var i = 0; i < dt.length; i++) {
                            stringHtml +=  '<option value="' + dt[i].EVENTPOINT + '">' + dt[i].EVENTPOINT + '</option>'                          
                        }
                        stringHtml += script_select;
                        $('#oem_sfc_select_station').html(stringHtml);
                    }
                    oemSFCTextArea.style.color = "green";
                    oemSFCTextArea.textContent =  $('#oem_sfc_input_wo').val().toUpperCase() + " " + response.Message;            
                    $("#oem_sfc_input_wo").attr("readonly", true);                     
                } else {
                    oemSFCTextArea.style.color = "red";
                    oemSFCTextArea.textContent = response.Message;
                    $("#oem_sfc_input_wo").focus();
                    $("#oem_sfc_input_wo").select();                   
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

function oem_sfc_scan_sn() {
    try {
        oemSFCTextArea.textContent = "";
        if($('#oem_sfc_input_wo').val().trim() == ""){
            oemSFCTextArea.style.color = "red";
            oemSFCTextArea.textContent = "Workorderno is null, please input workorderno!";  
            $("#oem_sfc_input_wo").focus();
            $("#oem_sfc_input_wo").select();
            return;
        }

        if($('#oem_sfc_input_sn').val().trim() == ""){
            oemSFCTextArea.style.color = "red";
            oemSFCTextArea.textContent = "SN is null, please input SN!";  
            $("#oem_sfc_input_sn").focus();
            $("#oem_sfc_input_sn").select();
            return;
        }

        if($('#oem_sfc_select_station').val().trim() == ""){
            oemSFCTextArea.style.color = "red";
            oemSFCTextArea.textContent = "Station is null, please choose station!";  
            return;
        }
        data_input = {
            'IN_DB': in_db,
            'IN_SP': in_sp,
            'IN_EVENT': 'CHECK_SN',
            'IN_DATA': "{'TYPE' : '"+TYPE+"', 'WORKORDERNO' : '"+$('#oem_sfc_input_wo').val().toUpperCase().trim()+"', 'SYSSERIALNO' : '"+$('#oem_sfc_input_sn').val().toUpperCase().trim()+"', 'STATION' : '"+$('#oem_sfc_select_station').val()+"', 'EMP_NO' : '"+sessionStorage.getItem("EMP_NO").trim()+"', 'LANGUAGE':'"+sessionStorage.getItem('LANGUAGE')+"' }"  
        }
        call_api(data_input)
            .then(response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK') {
                    oemSFCTextArea.style.color = "green";
                    oemSFCTextArea.textContent =  $('#oem_sfc_input_sn').val().toUpperCase() + " " + response.Message;
                    $("#oem_sfc_input_sn").focus();
                    $("#oem_sfc_input_sn").select();
                    
                } else {
                    oemSFCTextArea.style.color = "red";
                    oemSFCTextArea.textContent = response.Message;
                    $("#oem_sfc_input_sn").focus();
                    $("#oem_sfc_input_sn").select();                   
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


async function oem_sfc_import_excel(excelFile) {
    let check = false;
    var dtResult = [];
    const workbook = XLSX.read(await excelFile.arrayBuffer());
    const worksheet = workbook.Sheets["Sheet1"];
    const dt = XLSX.utils.sheet_to_json(worksheet);
	const col_names = Object.keys(dt[0]);
	const request_Col = ['SYSSERIALNO','WORKORDERNO','EVENTNAME'];
	if(request_Col.length > col_names.length){
		check = false;
	}else{
		for(const col_name of request_Col){
			if(col_names.includes(col_name)){
				check = true;
			}else{
				check = false;
				break;
			}
		}
	}	
    if (check == true) {              
        this.oem_sfc_blockUI('div_oem_sfc');
        for(var j = 0; j < dt.length; j++){		
            data_input = {
                'IN_DB': in_db,
                'IN_SP': in_sp,
                'IN_EVENT': 'CHECK_SN',
                'IN_DATA': "{'TYPE' : '"+TYPE+"', 'WORKORDERNO' : '"+dt[j].WORKORDERNO.trim()+"',"
                         + "'STATION' : '"+dt[j].EVENTNAME.trim()+"',"
                         + "'SYSSERIALNO' : '"+dt[j].SYSSERIALNO.trim()+"',"
                         + "'EMP_NO' : '"+sessionStorage.getItem("EMP_NO").trim()+"', "
                         + "'LANGUAGE':'"+sessionStorage.getItem('LANGUAGE')+"' }" 						
            }
            await call_api(data_input)
            .then(response => {
                dtResult.push({
                    'NO': j + 1,
                    'WORKORDERNO': dt[j].WORKORDERNO.trim(),
                    'STATION': dt[j].EVENTNAME.trim(),
                    'SYSSERIALNO': dt[j].SYSSERIALNO.trim(),
                    'MESSAGE': response.Message
                });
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
        show_success("Message", "Import from Excel file Successful!");
        $('#oem_sfc_form_load').wrap('<form>').closest('form').get(0).reset();
        $('#oem_sfc_form_load').unwrap(); 
        create_total_table_head();
        $('#oem_sfc_show_data')
            .on('init.dt', function () {
                $('#div_oem_sfc').unblock();
            })
            .DataTable({
                autoWidth: false,
                dom: '<"datatable-header"fBl><"datatable-scroll-wrap"t><"datatable-footer"ip>',
                language: {
                    search: '<span>Filter:</span> _INPUT_',
                    lengthMenu: '<span>Show:</span> _MENU_',
                    paginate: { 'first': 'First', 'last': 'Last', 'next': '&rarr;', 'previous': '&larr;' }
                },
                scrollY: 600,
                scrollX: 500,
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
                data: dtResult,
                columns: [
                    { data: 'NO' },
                    { data: 'WORKORDERNO' },
                    { data: 'STATION' },
                    { data: 'SYSSERIALNO' },
                    { data: 'MESSAGE' }],
                columnDefs: [
                    {
                        targets: 4,
                        render: function (data, type, row, meta) {
                            if (data === undefined || data === null || data === '') {
                                return '<td></td>';
                            }
                            else {
                                if (data.substring(0,2) === 'OK') {
                                    return '<b class="text-success">' + data + '</b>';
                                }
                                else {
                                    return '<b class="text-danger">' + data + '</b>';
                                }
                            }
                        }
                    }
                ],
                order: {
                    data: 'NO',
                    dir: 'asc'
                }
            });
        $('input[type=search]').attr('placeholder', 'Type to filter...');
        $('.dataTables_length select').select2({
            minimumResultsForSearch: Infinity,
            width: 'auto'
        });
    }
    else {
        show_error("Error", "Some values of file are incorrect or empty, please check excel file");
        return;
    }
}

const create_total_table_head = function () {
    this.rework_remove_old_add_new_table('oem_sfc_div_table', 'oem_sfc_show_data');
    let table = document.getElementById('oem_sfc_show_data');
    let thead = document.createElement('thead');
    let tr = document.createElement('tr');
    tr.classList.add('bg-primary');
    let th1 = document.createElement('th');
    th1.textContent = 'NO';
    tr.appendChild(th1);
    let th2 = document.createElement('th');
    th2.textContent = 'WORKORDERNO';
    tr.appendChild(th2);
    let th3 = document.createElement('th');
    th3.textContent = 'STATION';
    tr.appendChild(th3);
    let th4 = document.createElement('th');
    th4.textContent = 'SYSSERIALNO';
    tr.appendChild(th4);
    let th5 = document.createElement('th');
    th5.textContent = 'MESSAGE';
    tr.appendChild(th5);
    thead.appendChild(tr);
    table.appendChild(thead);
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
        newTable.classList.add("table", "table-bordered");
        divTable.appendChild(newTable);
    }
    catch (error) {
    }
}


// Hàm Block UI
function oem_sfc_blockUI(id) {
    $('#' + id).block({
        message: '<i class="icon-spinner6 spinner" style="font-size: 40px"></i>',
        overlayCSS: {
            backgroundColor: '#1B2024',
            opacity: 0.15,
            cursor: 'wait'
        },
        css: {
            border: 0,
            padding: 0,
            backgroundColor: 'none',
            color: '#fff',
        }
    });
}

// Hàm Unblock UI
function oem_sfc_UnblockUI() {
    return new Promise((resolve) => {
        const interval = setInterval(() => {
            if (statusRun === true) {
                clearInterval(interval);
                $(loaderElements).unblock();
                resolve(); 
            }
        }, 100);
    });
}