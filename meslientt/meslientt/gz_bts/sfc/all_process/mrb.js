let in_db = sessionStorage.getItem("DB_NAME");
let in_sp = "AP.MRB";
let script =
    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';
let script_select = '<script type="text/javascript" src="assets/js/plugins/forms/selects/bootstrap_select.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/pages/form_bootstrap_select.js"></script>';
    var mrbTextArea = document.getElementById('mrb_textarea_message'),selectMoveTo = document.getElementById('mrb_select_move_to');
    var today=new Date();
    var curentDate= today.getFullYear()+'-'+String(today.getMonth()+1).padStart(2,'0')+'-'+String(today.getDate()).padStart(2,'0');
$(document).ready(function () {
    console.log("abc");
    $("#mrb_function_name").html(function_name);
    $("#mrb_input_sn").focus();
    get_mrb_permission();
    $('#mrb_input_sn').keypress(function(event){ 
        var keycode = event.keycode ? event.keycode : event.which;
        if(keycode == "13"){
            event.preventDefault();
            mrb_scan_sn();
        }
    });
    $("#mrb_btn_search").click(async function(event){
        event.preventDefault();
        
        if($('#mrb_input_todate').val().trim() != ""&&$('#mrb_input_fromdate').val().trim() != ""&&$('#mrb_input_fromdate').val().trim()<= $('#mrb_input_todate').val().trim()&&$('#mrb_input_fromdate').val().trim()<=curentDate ){
           mrb_search();  
        }
        else{
            show_warning("Warning", "Kiểm tra lại ngày tháng (FromDate > ToDate OR FromDate > "+curentDate+")!");
        }
    });
    // Bắt sự kiện click trên nút collapse
    $("#collapseBtn").click(function(){
        // Đảo ngược trạng thái collapse bằng cách thêm hoặc xóa lớp 'collapsed'
        $("#myPanel").toggleClass("collapsed");
        // Cập nhật biểu tượng icon
        var $icon = $(this).find('i');
        if ($("#myPanel").hasClass("collapsed")) {
            $icon.removeClass('icon-search4').addClass('icon-home2');
        } else {
             $icon.removeClass('icon-home2').addClass('icon-search4');
             remove_old_add_new_table('mrb-div_table', 'mrb-show-data');//icon-circle-down2
        }
    });
   
});

function get_mrb_permission() {
    try {
        
        data_input = {
            'IN_DB': in_db,
            'IN_SP': in_sp,
            'IN_EVENT': 'CHECK_MRB_PERMISSION',
            'IN_DATA': "{ 'LANGUAGE' : '"+sessionStorage.getItem("LANGUAGE").trim()+"', 'EMP_NO' : '"+sessionStorage.getItem("EMP_NO").trim()+"' }"  
        }
        call_api(data_input)
            .then(response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK') {
                    mrbTextArea.style.color = "green";
                    mrbTextArea.textContent = response.Message;
                    var dt = RemoveNull(response.Data);
                    if (dt.length > 0) {
                        $('#mrb_class_select').html("<select data-placeholder='Select your state' class='bootstrap-select' id='mrb_select_move_to' data-width='100%'></select>");

                        var stringHtml = '';
                        for (var i = 0; i < dt.length; i++) {
                            stringHtml +=  '<option value="' + dt[i].M_STORAGE + '">' + dt[i].M_STORAGE + '</option>'                          
                        }
                        stringHtml += script_select;
                        $('#mrb_select_move_to').html(stringHtml);                      
                    }
                } else {
                    $("#mrb_input_sn").attr("readonly", true);
                    mrbTextArea.style.color = "red";
                    mrbTextArea.textContent = response.Message;                 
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

function mrb_scan_sn() {
    try {
        mrbTextArea.textContent = "";
        if($('#mrb_input_sn').val().trim() == ""){
            mrbTextArea.style.color = "red";
            mrbTextArea.textContent = "Serial No is null, please input Serialno No!";  
            $("#mrb_input_sn").focus();
            $("#mrb_input_sn").select();
            return;
        }
        data_input = {
            'IN_DB': in_db,
            'IN_SP': in_sp,
            'IN_EVENT': 'MRB_CHECK_SN',
            'IN_DATA': "{'SYSSERIALNO' : '"+$('#mrb_input_sn').val().toUpperCase().trim()+"', 'STOCKIN' : '"+$('#mrb_select_move_to').val()+"', 'EMP_NO' : '"+sessionStorage.getItem("EMP_NO").trim()+"', 'LANGUAGE' : '"+sessionStorage.getItem("LANGUAGE").trim()+"' }"  
        }
        call_api(data_input)
            .then(response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK') {
                    mrbTextArea.style.color = "green";
                    mrbTextArea.textContent =  $('#mrb_input_sn').val().toUpperCase() + " " + response.Message;
                    $("#mrb_input_sn").focus();
                    $("#mrb_input_sn").select();
                    
                } else {
                    mrbTextArea.style.color = "red";
                    mrbTextArea.textContent = response.Message;
                    $("#mrb_input_sn").focus();
                    $("#mrb_input_sn").select();                   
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
 function mrb_search() {
    try {       
        data_input = {
            'IN_DB': in_db,
            'IN_SP': in_sp,
            'IN_EVENT': 'SEARCH',
            'IN_DATA':"{'FROMDATE' : '"+$('#mrb_input_fromdate').val().trim()+"','TODATE':'"+$('#mrb_input_todate').val().trim()+"'}"
        }
       // remove_old_add_new_table('mrb_div_table','mrb_show_data');

      console.log(data_input);
        call_api(data_input)
            .then( response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK') {
                    var dt = RemoveNull(response.Data);
                    console.log(dt);
                    if(dt.length > 0){
                        script_input = '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
                        '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
                        '<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
                        '<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
                        '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
                        '<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';
                        remove_old_add_new_table('mrb-div_table', 'mrb-show-data');
                        show_datagrid(dt, "#mrb-show-data", script_input);
                       
                   }  
                   else
                   { show_warning("Warning", "Kiểm tra lại ngày tháng (No Data)!");
                    remove_old_add_new_table('mrb-div_table', 'mrb-show-data');
                   }                
                } 
                else{
                    show_error("Error", response.Message);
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

