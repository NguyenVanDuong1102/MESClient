let in_db = sessionStorage.getItem("DB_NAME");
let in_sp = "AP.SI_TRANSFER_WO";

var  SYSSERIALNO = '',
 FACTORYID = '',
 WORKORDERNO = '',
 ROUTEID = '',
 SKUNON = '',
 EVENTPOINT = '',
 TO_STATION = '',
 WOQTY = 0,
 WOCOUNT = 0;


let script_lib =
'<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
'<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
'<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
'<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';
 let script_select = '<script type="text/javascript" src="assets/js/plugins/forms/selects/bootstrap_select.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/pages/form_bootstrap_select.js"></script>';

$(function () {
    $("#transfer_wo_function_name").html(function_name);
    $("#transfer_wo_input_wo").focus();
    $("#transfer_wo_input_wo").keypress(function (event) {
        let keycode = event.keycode ? event.keycode : event.which;
        if (keycode == "13") {   
            if($("#transfer_wo_input_wo").val().trim() == "'" || $("#transfer_wo_input_wo").val().trim() == '' || $("#transfer_wo_input_wo").val().length != 12 || $("#transfer_wo_input_wo").val().substring(0, 2)!= '00'){//check input is null or not
                transfer_wo_show_message('WO is INVALID!','warning');
                $("#transfer_wo_input_wo").focus();
                $("#transfer_wo_input_wo").select();  
                return false;
            }else{
                var wo_input = $("#transfer_wo_input_wo").val().trim();
                transfer_wo_check_wo(wo_input);
            }
        }
    });
    $("#transfer_wo_input_wo").on('input',function () {//event when text change      
        transfer_wo_show_message('Typing.....','warning');
    }); 

    //event typing input serialno
    $("#transfer_wo_input_sn").keypress(function (event) {
        let keycode = event.keycode ? event.keycode : event.which;
        if (keycode == "13") {   
            if($("#transfer_wo_input_sn").val().trim() == "'" || $("#transfer_wo_input_sn").val().trim() == ''){//check input is null or not
                transfer_wo_show_message('Serialno is INVALID!','warning');
                $("#transfer_wo_input_sn").focus();             
                return false;
            }else if($("#transfer_wo_input_sn").val().trim().toUpperCase() == "UNDO" ){

                $('#transfer_wo_class_select').html("");
                $('#transfer_wo_class_select').html("<select data-placeholder='Select your state' class='bootstrap-select' id='transfer_wo_input_station' data-width='100%'></select>");
                var stringHtml = '<option selected></option>' ;
                stringHtml += script_select;
                $('#transfer_wo_input_station').html(stringHtml);

                var dt_SN = [{'MESSAGE':'UNDO OK!'}];
                transfer_wo_remove_old_add_new_table('transfer_wo_div_table','transfer_wo_show_data');				
                show_datagrid(dt_SN, '#transfer_wo_show_data', script_lib);

                $("#transfer_wo_input_sn").val('');
                $("#transfer_wo_input_sn").prop("disabled", true);
                $("#transfer_wo_input_wo").prop("disabled", false);
                $("#transfer_wo_input_wo").focus();
                $("#transfer_wo_input_wo").select(); 
            }
            else{
                SYSSERIALNO = $("#transfer_wo_input_sn").val().trim();
                TO_STATION = $("#transfer_wo_input_station").val().trim();
                if(TO_STATION.length <= 0){
                    transfer_wo_show_message('To_Station cannot be empty','error');
                    return false;
                }
                transfer_wo_check_data(SYSSERIALNO,WORKORDERNO,TO_STATION);
            }
        }else{
            transfer_wo_show_message('Typing.....','warning');
        }
    }); 
    $("#transfer_wo_input_sn").on('input',function () {//event when text change       
        transfer_wo_show_message('Typing.....','warning');
    });             
});

function transfer_wo_unblock_page(id) {
    $('#' + id).unblock();
}
// Function to block the page
function transfer_wo_block_page(id, message = 'Processing...') {
    $('#' + id).block({
        message: '<span class="text-semibold"><i class="icon-spinner9 spinner"></i>&nbsp; ' + message + '</span>',
        overlayCSS: {
            backgroundColor: '#1B2024',
            opacity: 0.15,
            cursor: 'wait'
        },
        css: {
            border: 0,
            padding: 0,
            backgroundColor: 'none',
            color: '#ff3200',
            'font-size': '25px'
        }
    });
}

async function transfer_wo_check_wo(wo_input){
    data_input = {
        'IN_DB': in_db,
        'IN_SP': in_sp,
        'IN_EVENT': 'CHECK_WO',
        'IN_DATA': "{'WO':'"+wo_input+"','EMP_NO':'"+sessionStorage.getItem("EMP_NO")+"', 'LANGUAGE':'"+sessionStorage.getItem('LANGUAGE')+"'}"
    }
    transfer_wo_block_page('si_transfer_wo_main_content');
    await call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {                         
                var dt = RemoveNull(response.Data);           
                WORKORDERNO = wo_input;
                $('#transfer_wo_class_select').html("");
                $('#transfer_wo_class_select').html("<select data-placeholder='Select your state' class='bootstrap-select' id='transfer_wo_input_station' data-width='100%'></select>");
                var stringHtml = '<option selected></option>' ;
                var dt_SN = [];
                for (var i = 0; i < dt.length; i++) {
                    if(dt[i].SYSSERIALNO == ''){
                        stringHtml +=  '<option value="' + dt[i].EVENTPOINT + '">' + dt[i].EVENTPOINT + '</option>';                                             
                    }else{
                        dt_SN[i] = dt[i];
                    }
                }
                stringHtml += script_select;
                $('#transfer_wo_input_station').html(stringHtml);
                transfer_wo_show_message(response.Message,'success');   
                $("#transfer_wo_input_sn").prop("disabled", false);   
                $("#transfer_wo_input_sn").focus();
                $("#transfer_wo_input_sn").select();
                $("#transfer_wo_input_wo").prop("disabled", true); 
                transfer_wo_remove_old_add_new_table('transfer_wo_div_table','transfer_wo_show_data');				
                show_datagrid(dt_SN, '#transfer_wo_show_data', script_lib);
                return true;      
            } else {
                transfer_wo_show_message(response.Message,'error');   
                $("#transfer_wo_input_wo").focus();      
                $("#transfer_wo_input_wo").select();  
                return false;
            }
        })
        .catch(error => {          
            transfer_wo_show_message(error,'error');
            console.error('Error during POST request:', error);
        })
        .finally(() => {
            transfer_wo_unblock_page('si_transfer_wo_main_content');
        });
       
}

function transfer_wo_remove_old_add_new_table(divID, tableID) {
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

async function transfer_wo_check_data(SYSSERIALNO_in,WORKORDERNO_in, STATION_in = 'FI'){
    data_input = {
        'IN_DB': in_db,
        'IN_SP': in_sp,
        'IN_EVENT': 'CHECK_DATA',
        'IN_DATA': "{'SYSSERIALNO':'"+SYSSERIALNO_in+"','WORKORDERNO':'"+WORKORDERNO_in+"','TO_STATION':'"+STATION_in+"','EMP_NO':'"+sessionStorage.getItem("EMP_NO")+"', 'LANGUAGE':'"+sessionStorage.getItem('LANGUAGE')+"',  'IP_CLIENT':'"+sessionStorage.getItem('IP_CLIENT')+"'}"
    }
    transfer_wo_block_page('si_transfer_wo_main_content');
    await call_api(data_input)
        .then(response => {         
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                transfer_wo_remove_old_add_new_table('transfer_wo_div_table','transfer_wo_show_data');				
                show_datagrid(dt, '#transfer_wo_show_data', script_input);  
                transfer_wo_show_message(response.Message,'success');
                return true;
            } else {
                transfer_wo_show_message(response.Message,'error');
                return false;           
            }
        })
        .catch(error => {
            console.error('Error during POST request:', error);
            return false;     
        })
        .finally(() => {
            transfer_wo_unblock_page('si_transfer_wo_main_content');
            $('#transfer_wo_input_sn').focus(); 
            $('#transfer_wo_input_sn').select();  
        });;
}

function transfer_wo_show_message(message,type){
    var label_message  =  document.getElementById("transfer_wo_Message");
    if(type == 'success'){
        label_message.style.color = "green";
        type = 'Sussess';
    }else if(type == 'warning'){
        label_message.style.color = "orange";
        type = 'Warning';
    }else{
        label_message.style.color = "red";
        type = 'Error';
    }
    label_message.textContent =type+': '+ message;
}

