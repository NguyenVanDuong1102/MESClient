let in_db = sessionStorage.getItem("DB_NAME");
let in_sp = "AP.WHSFG_REWORK_PALLET";

var input_tabel,
    input_pallet_id = '',
    input_old_station = '',
    input_new_station = '',
    input_routeid = '';



$(function () {
    $("#rework_by_palt_whs_function_name").html(function_name);
    $("#rework_by_palt_whs_input_pallet").focus();


    //event typing input data
    $("#rework_by_palt_whs_input_pallet").keypress(function (event) {
        let keycode = event.keycode ? event.keycode : event.which;
        if (keycode == "13") {   
            if($("#rework_by_palt_whs_input_pallet").val().trim() == "'" || $("#rework_by_palt_whs_input_pallet").val().trim() == '' || $("#rework_by_palt_whs_input_pallet").val().trim().substring(0, 2).toUpperCase() == 'RW'){//check input is null or not
                swal({
                    title: "Message",
                    text: "Please input Pallet_No!",
                    confirmButtonColor: "#EF5350",
                    type: "error"
                });
                $("#rework_by_palt_whs_input_pallet").focus();
                return false;
            }else{
                var pallet_id = $("#rework_by_palt_whs_input_pallet").val().trim();
                rework_by_palt_whs_check_pallet(pallet_id);
            }
        }else{
            rework_by_palt_whs_disable_input();
            rework_by_palt_whs_show_message('Typing.....','warning');
        }
    });
    $("#rework_by_palt_whs_input_pallet").on('input',function () {//event when text change
        rework_by_palt_whs_disable_input();
        rework_by_palt_whs_show_message('Typing.....','warning');
    }); 
    //event enter submit button
    $("#rework_by_palt_whs_btnConfirmRework").click(function () {
        rework_by_palt_whs(input_pallet_id,input_old_station,input_new_station,input_routeid);
    });
    $('#rework_by_palt_whs_btnCancelRework').click(function () {
        $('#rework_by_palt_whs_rework_modal').modal('toggle');
    });
    $('#rework_by_palt_whs_rework_modal').on('show.bs.modal', function (event) {
        rework_by_palt_whs_get_input();
        document.getElementById("rework_by_palt_whs_infor_rework").textContent=
        "Are you sure you want to REWORK this pallet ("+input_pallet_id+") from ("+input_old_station+") station back to ("+input_new_station+") station ??";
        
    });

});

function rework_by_palt_whs_disable_input(){
    var btn_Rework = document.getElementById("rework_by_pallet_whs_btnRework");
	var rework_by_palt_whs_cbb_station = document.getElementById("rework_by_palt_whs_cbb_ToStation");
    var label_message = document.getElementById("rework_by_pallet_whs_Message");
    label_message.textContent = '';
    var label_routeid = document.querySelector('label[for="rework_by_pallet_whs_routeID"]');
    label_routeid.textContent = 'Route ID: ';
    var label_palletQty = document.querySelector('label[for="rework_by_pallet_whs_palletQty"]');
    label_palletQty.textContent = 'Pallet Qty: ';
    rework_by_palt_whs_remove_old_add_new_table('rework_by_palt_whs_div_table','rework_by_palt_whs_show_data');
    
	btn_Rework.disabled = true;
	rework_by_palt_whs_cbb_station.disabled = true;
    rework_by_palt_whs_cbb_station.innerHTML = '';
}
function rework_by_palt_whs_enable_input(){
    var btn_Rework = document.getElementById('rework_by_pallet_whs_btnRework');
    var rework_by_palt_whs_cbb_station = document.getElementById('rework_by_palt_whs_cbb_ToStation');
    btn_Rework.disabled = false;
    rework_by_palt_whs_cbb_station.disabled = false; 
}
function rework_by_palt_whs_check_pallet(pallet_id){
    data_input = {
        'IN_DB': in_db,
        'IN_SP': in_sp,
        'IN_EVENT': 'CHECK_PALLET',
        'IN_DATA': "{'PALLET_NO':'"+pallet_id+"', 'LANGUAGE':'"+sessionStorage.getItem('LANGUAGE')+"'}"
    }
    console.log(data_input);
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {                         
                var dt = RemoveNull(response.Data);
                //get all stations into combobox To_Station 
                rework_by_palt_whs_get_station(dt);
                //remove disable combobox To_Station and btn summit_Rework
                rework_by_palt_whs_enable_input(pallet_id);
                //show SN in pallet
                rework_by_palt_whs_get_sn(pallet_id,dt[0].ROUTEID);   
                //show message
                rework_by_palt_whs_show_message(response.Message,'success');       
                return true;
            } else {
                rework_by_palt_whs_show_message(response.Message,'error');         
                return false;
            }
        })
        .catch(error => {          
            rework_by_palt_whs_show_message(error,'error');
            console.error('Error during POST request:', error);
        });
}
function rework_by_palt_whs_get_station(route_table){
    rework_by_palt_whs_disable_input();
    var combobox_station = document.getElementById('rework_by_palt_whs_cbb_ToStation');
    for(var i = 0; i < route_table.length;i++){
        var new_option = document.createElement("option");
        new_option.text = route_table[i].EVENTPOINT;
        new_option.value = route_table[i].EVENTPOINT;
        combobox_station.appendChild(new_option);
    }
}
function rework_by_palt_whs_get_sn(pallet_id){
    data_input = {
        'IN_DB': in_db,
        'IN_SP': in_sp,
        'IN_EVENT': 'GET_SN_FROM_PALLET',
        'IN_DATA': "{'PALLET_NO':'"+pallet_id+"', 'LANGUAGE':'"+sessionStorage.getItem('LANGUAGE')+"'}"
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                input_tabel = dt;
                //display pallet_qty and routeid
                rework_by_palt_whs_show_PaltInfor(dt.length,dt[0].ROUTEID);

                //show data into table
                script_input = '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';                         
                rework_by_palt_whs_remove_old_add_new_table('rework_by_palt_whs_div_table','rework_by_palt_whs_show_data');				
			    show_datagrid(dt, '#rework_by_palt_whs_show_data', script_input);
                //show message
                rework_by_palt_whs_show_message(response.Message,'success');
            } else {
                rework_by_palt_whs_show_message(response.Message,'error');            
            }
        })
        .catch(error => {
            rework_by_palt_whs_show_message(error,'error'); 
            console.error('Error during POST request:', error);
        });
}
function rework_by_palt_whs_remove_old_add_new_table(divID, tableID) {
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
function rework_by_palt_whs_show_PaltInfor(qty,routeid){
    var label_palletQty = document.querySelector('label[for="rework_by_pallet_whs_palletQty"]');
    var label_routeid = document.querySelector('label[for="rework_by_pallet_whs_routeID"]');  
    label_palletQty.textContent = 'Pallet Qty: '+qty;
    label_routeid.textContent = 'Route ID: '+routeid;       
}
function rework_by_palt_whs_get_input(){
    input_pallet_id = document.getElementById('rework_by_palt_whs_input_pallet').value;
    input_old_station = input_tabel[0].NEXTEVENT;
    input_new_station = $("#rework_by_palt_whs_cbb_ToStation").find('option').filter(':selected').val().trim();
    input_routeid =document.querySelector('label[for="rework_by_pallet_whs_routeID"]').textContent.substring(10);       
};

function rework_by_palt_whs_show_message(message,type){
    var label_message  =  document.getElementById("rework_by_pallet_whs_Message");
    console.log(label_message);
    if(type == 'success'){
        label_message.style.color = "green";
        type = 'Success: ';
    }else if(type == 'warning'){
        label_message.style.color = "orange";
        type = 'Warning: ';
    }else{
        label_message.style.color = "red";
        type = 'Error: ';
    }
    label_message.textContent =type+ message;
}
function rework_by_palt_whs(pallet_id,old_station,new_station,routeid){
    data_input = {
        'IN_DB': in_db,
        'IN_SP': in_sp,
        'IN_EVENT': 'REWORK_BY_PALT_WHS',
        'IN_DATA': "{'PALLET_NO':'"+pallet_id+"','OLD_STATION':'"+old_station+"','NEW_STATION':'"+new_station+"','EMP_NO':'"+sessionStorage.getItem("EMP_NO")+"','ROUTEID':'"+routeid+"', 'LANGUAGE':'"+sessionStorage.getItem('LANGUAGE')+"'}"
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                //refresh input field
                rework_by_palt_whs_disable_input();
                //show SN after REWORK
                var dt = RemoveNull(response.Data);
                script_input = '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';                         
                rework_by_palt_whs_remove_old_add_new_table('rework_by_palt_whs_div_table','rework_by_palt_whs_show_data');				
			    show_datagrid(dt, '#rework_by_palt_whs_show_data', script_input);
                //show message
                rework_by_palt_whs_show_message(response.Message,'success');
                //save_log
                var list_sn = 'SN: ';
                for(var i = 0 ;i<input_tabel.length;i++){
                    list_sn+=input_tabel[i].SYSSERIALNO+', ';
                }
                rework_by_palt_whs_save_log('ReworkBYPalt','Rework pallet('+pallet_id+') '+list_sn+'||from: '+old_station+'--> to:'+new_station);
            } else {
                rework_by_palt_whs_show_message(response.Message,'error');            
            }
        })
        .catch(error => {
            rework_by_palt_whs_show_message(error,'error'); 
            console.error('Error during POST request:', error);
        });
}
function rework_by_palt_whs_save_log(action_type,action_desc){
    data_input = {
        'IN_DB': in_db,
        'IN_SP': in_sp,
        'IN_EVENT': 'SAVE_LOG',
        'IN_DATA': "{'ACTION_TYPE':'"+action_type+"','ACTION_DESC':'"+action_desc+"','EMP_NO':'"+sessionStorage.getItem("EMP_NO")+"','IP_CLIENT':'"+sessionStorage.getItem("IP_CLIENT")+"', 'LANGUAGE':'"+sessionStorage.getItem('LANGUAGE')+"'}"
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                //noting to do
            } else {
                rework_by_palt_whs_show_message(response.Message,'error');            
            }
        })
        .catch(error => {
            rework_by_palt_whs_show_message(error,'error'); 
            console.error('Error during POST request:', error);
        });
}
