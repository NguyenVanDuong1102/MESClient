let in_db = sessionStorage.getItem("DB_NAME");
let in_sp = "AP.REPLACE_SN";

var oldSN_data,newSN_data,
    input_old_sn = '',
    input_new_sn = '';



$(function () {
    $("#replace_sn_function_name").html(function_name);
    $("#replace_sn_input_oldSN").focus();

    //input OLD SN
    //event typing input data
    $("#replace_sn_input_oldSN").keypress(function (event) {
        let keycode = event.keycode ? event.keycode : event.which;
        if (keycode == "13") {   
            if($("#replace_sn_input_oldSN").val().trim() == "'" || $("#replace_sn_input_oldSN").val().trim() == '' ){//check input is null or not
                swal({
                    title: "Message",
                    text: "Please input OLD SN!",
                    confirmButtonColor: "#EF5350",
                    type: "error"
                });
                $("#replace_sn_input_oldSN").focus();
                return false;
            }else{
                var old_sn = $("#replace_sn_input_oldSN").val().trim();
                replace_sn_check_old_sn(old_sn);
            }
        }else{
            replace_sn_disable_newSN_btnChange();
        }
    });
    $("#replace_sn_input_oldSN").on('input',function () {//event when text change
        replace_sn_disable_newSN_btnChange();
    });
    
    //input NEW SN
    //event typing input data
    $("#replace_sn_input_newSN").keypress(function (event) {
        let keycode = event.keycode ? event.keycode : event.which;
        if (keycode == "13") {   
            if($("#replace_sn_input_newSN").val().trim() == "'" || $("#replace_sn_input_newSN").val().trim() == '' ){//check input is null or not
                swal({
                    title: "Message",
                    text: "Please input NEW SN!",
                    confirmButtonColor: "#EF5350",
                    type: "error"
                });
                $("#replace_sn_input_newSN").focus();
                return false;
            }else{
                var old_sn = $("#replace_sn_input_newSN").val().trim();
                replace_sn_check_new_sn(old_sn);
            }
        }else{
            var btn_Change = document.getElementById('replace_sn_btnChange');
                btn_Change.disabled = true;
        }
    });
    $("#replace_sn_input_newSN").on('input',function () {//event when text change
        var btn_Change = document.getElementById('replace_sn_btnChange');
        btn_Change.disabled = true;
    });

    //event enter submit button
    $("#replace_sn_btnChange").click(function () {
        replace_sn_change(input_old_sn,input_new_sn);
    });

});

function replace_sn_check_old_sn(old_sn){
    data_input = {
        'IN_DB': in_db,
        'IN_SP': in_sp,
        'IN_EVENT': 'CHECK_OLD_SN',
        'IN_DATA': "{'SERIALNO':'"+old_sn+"'}"
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                input_old_sn = old_sn;
                oldSN_data = dt;          
                //show data into table
                script_input = '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';                         
                replace_sn_remove_old_add_new_table('replace_sn_div_table','replace_sn_show_data');				
			    show_datagrid(dt, '#replace_sn_show_data', script_input);
                //show message
                replace_sn_show_message(response.Message,'success');
                //enable input new SN
                var new_sn = document.getElementById('replace_sn_input_newSN');
                new_sn.disabled = false;
            } else {
                replace_sn_show_message(response.Message,'error'); 
                replace_sn_disable_newSN_btnChange();           
            }
        })
        .catch(error => {
            replace_sn_show_message(error,'error'); 
            console.error('Error during POST request:', error);
        });
}
function replace_sn_disable_newSN_btnChange(){
    var btn_Change = document.getElementById('replace_sn_btnChange');
    var new_sn = document.getElementById('replace_sn_input_newSN');
    new_sn.value = '';
    new_sn.disabled = true;
    replace_sn_remove_old_add_new_table('replace_sn_div_table','replace_sn_show_data');
	btn_Change.disabled = true;
}
function replace_sn_check_new_sn(new_sn){
    data_input = {
        'IN_DB': in_db,
        'IN_SP': in_sp,
        'IN_EVENT': 'CHECK_NEW_SN',
        'IN_DATA': "{'SERIALNO':'"+new_sn+"','WORKORDERNO':'"+oldSN_data[0].WORKORDERNO+"'}"
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                input_new_sn = new_sn;
                newSN_data = dt;                         		
                //show message
                replace_sn_show_message(response.Message,'success');
                //enable input new SN
                var btn_Change = document.getElementById('replace_sn_btnChange');
                btn_Change.disabled = false;
            } else {
                replace_sn_show_message(response.Message,'error'); 
                var btn_Change = document.getElementById('replace_sn_btnChange');
                btn_Change.disabled = true;        
            }
        })
        .catch(error => {
            replace_sn_show_message(error,'error'); 
            console.error('Error during POST request:', error);
        });
}
function replace_sn_remove_old_add_new_table(divID, tableID) {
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
function replace_sn_show_message(message,type){
    var label_message  =  document.getElementById("replace_sn_Message");
    if(type == 'success'){
        label_message.style.color = "green";
    }else{
        label_message.style.color = "red";
    }
    label_message.textContent = message;
}
function replace_sn_change(old_sn,new_sn){
    data_input = {
        'IN_DB': in_db,
        'IN_SP': in_sp,
        'IN_EVENT': 'REPLACE_SN',
        'IN_DATA': "{'OLD_SN':'"+old_sn+"','NEW_SN':'"+new_sn+"','EMP_NO':'"+sessionStorage.getItem("EMP_NO")+"'}"
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {             
                //show SN after REWORK
                var dt = RemoveNull(response.Data);
                script_input = '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';                         
                replace_sn_remove_old_add_new_table('replace_sn_div_table','replace_sn_show_data');				
			    show_datagrid(dt, '#replace_sn_show_data', script_input);
                //show message
                replace_sn_show_message(response.Message,'success');
                //refresh input field
                var btn_Change = document.getElementById('replace_sn_btnChange');
                var new_sn = document.getElementById('replace_sn_input_newSN');
                var old_sn = document.getElementById('replace_sn_input_oldSN');
                old_sn.value = new_sn;
                new_sn.value = '';
                new_sn.disabled = true;
                btn_Change.disabled = true;
                //save_log
                replace_sn_save_log('REPLACE_SN','REPLACE DATA FROM SN ('+old_sn+') --> TO SN ('+new_sn+')');
                
            } else {
                replace_sn_show_message(response.Message,'error');            
            }
        })
        .catch(error => {
            replace_sn_show_message(error,'error'); 
            console.error('Error during POST request:', error);
        });
}
function replace_sn_save_log(action_type,action_desc){
    data_input = {
        'IN_DB': in_db,
        'IN_SP': in_sp,
        'IN_EVENT': 'SAVE_LOG',
        'IN_DATA': "{'ACTION_TYPE':'"+action_type+"','ACTION_DESC':'"+action_desc+"','EMP_NO':'"+sessionStorage.getItem("EMP_NO")+"','IP_CLIENT':'"+sessionStorage.getItem("IP_CLIENT")+"'}"
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                //noting to do
            } else {
                replace_sn_show_message(response.Message,'error');            
            }
        })
        .catch(error => {
            replace_sn_show_message(error,'error'); 
            console.error('Error during POST request:', error);
        });
}
