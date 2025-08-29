transfer_in_db = sessionStorage.getItem("DB_NAME");
transfer_in_sp = 'AP.SI_TRANFER_SN';
$(function () {
    $('#transfer-function-name').html(function_name);

   
    $("#transfer-old-wo").keypress(function (event) {
        var keycode = event.keycode ? event.keycode : event.which;
        if (keycode == "13") {
            if ($("#transfer-old-wo").val().trim() != '') {
               
                //alert($("#input_routeid").val());
                console.log("vao if");
                transfer_old_wo();
            } else {
                $("#transfer-message").css("color","red");
                $("#transfer-message").text("MESSAGE: Please enter input to NEW WO!");
            }
        }
       
    });
   
    $("#transfer-new-wo").keypress(function (event) {
        var keycode = event.keycode ? event.keycode : event.which;
        if (keycode == "13") {
            if ($("#transfer-new-wo").val().trim() != '') {
               
                //alert($("#input_routeid").val());
                if ($("#transfer-new-wo").val().trim() != $("#transfer-old-wo").val().trim()) {
                console.log("vao if");

                transfer_new_wo();
                }
                else{
                    $("#transfer-message").css("color","red");
                    $("#transfer-message").text("MESSAGE: Please enter NEW WO diferrent OLD WO!");
                }
            } else {
                $("#transfer-message").css("color","red");
                $("#transfer-message").text("MESSAGE: Please enter input to  NEW WO!");
            }
            
        }
    })
    ;$("#transfer-old-sn").keypress(function (event) {
        var keycode = event.keycode ? event.keycode : event.which;
        if (keycode == "13") {
           
            if ($("#transfer-old-sn").val().trim() != '') {
                //alert($("#input_routeid").val());
                $("#transfer-old-sn").prop("disabled",true);
                console.log("vao if");
                transfer_old_sn();
               
            } else {
                $("#transfer-message").css("color","red");
                $("#transfer-message").text("MESSAGE: Please enter input to  OLD SN!");
                
            }
        }
      
    });
    ;$("#transfer-new-sn").keypress(function (event) {
        var keycode = event.keycode ? event.keycode : event.which;
        if (keycode == "13") {
           
            if ($("#transfer-new-sn").val().trim() != '') {
                //alert($("#input_routeid").val());
                $("#transfer-new-sn").prop("disabled",true);
                console.log("vao if");
                transfer_new_sn();
               
            } else {
                $("#transfer-message").css("color","red");
                $("#transfer-message").text("MESSAGE: Please enter input to  NEW SN!");
            }
        }
       
    });
    ;
    $("#transfer_rework_sn-i").keypress(function (event) {
        var keycode = event.keycode ? event.keycode : event.which;
        if (keycode == "13") {
            
            if ($("#transfer_rework_sn-i").val().trim() != '') {
                //alert($("#input_routeid").val());
               
                console.log("vao if");
                transfer_rework_sn();
                return false;
               
            } else {
                $("#transfer-message").css("color","red");
                $("#transfer-message").text("MESSAGE: Please enter input to   SN!");
                return false;
            }
        }
       
    });
    $("#transfer_check_sn_old").keypress(function (event) {
        var keycode = event.keycode ? event.keycode : event.which;
        if (keycode == "13") {
           
            if ($("#transfer_check_sn_old").val().trim() != '') {
                //alert($("#input_routeid").val());
               
                console.log("vao if");
                transfer_check_sn_old();
                return false;
               
            } else {
                $("#transfer-message").css("color","red");
                $("#transfer-message").text("MESSAGE: Please enter input to  OLD SN!");
                return false;
            }
        }
    });
    $("#transfer_check_sn_new").keypress(function (event) {
        var keycode = event.keycode ? event.keycode : event.which;
        if (keycode == "13") {
            
            if ($("#transfer_check_sn_new").val().trim() != '') {
                //alert($("#input_routeid").val());
               
                console.log("vao if");
                transfer_check_sn_new();
                return false;
               
            } else {
                $("#transfer-message").css("color","red");
                $("#transfer-message").text("MESSAGE: Please enter input to  NEW SN!");
                return false;
            }
        }
       
    });

    $("#transfer-old-wo").on("input" ,function () {
        $("#transfer-new-wo").val("");
        $("#transfer-new-wo").prop("disabled",true);
        $("#transfer-old-sn").val("");
        $("#transfer-old-sn").prop("disabled",true);
        $("#transfer-new-sn").val("");
        $("#transfer-new-sn").prop("disabled",true);
        $("#transfer-old-skuno").val("");
        $("#transfer-new-skuno").val("");

    });
    $("#transfer-new-wo").on("input" ,function () {
        $("#transfer-old-sn").val("");
        $("#transfer-new-sn").val("");
        $("#transfer-old-sn").prop("disabled",true);
        $("#transfer-new-sn").prop("disabled",true);
        $("#transfer-new-skuno").val("");
    });
    $("#transfer-old-sn").on("input" ,function () {
        $("#transfer-new-sn").val("");
        $("#transfer-new-sn").prop("disabled",true);
    });
    $('#transfer_rework_sn').on('show.bs.modal', function (event) {
        $("#transfer_rework_sn-i").focus();
    });
    $('#transfer_check_sn').on('show.bs.modal', function (event) {
       
    });
   
   
    
    // /*------------End Load Modal------------*/
});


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
function transfer_old_wo() {
    const currentTime = new Date();
    data_input = {
        'IN_DB': transfer_in_db,
        'IN_SP': transfer_in_sp,
        'IN_EVENT': 'CHECK_OLD_WO',
        'IN_DATA': "{'OLD_WO':'" + $("#transfer-old-wo").val().trim() + "', 'LANGUAGE':'"+sessionStorage.getItem('LANGUAGE')+"'}"
    }
    console.log(data_input);
    call_api(data_input)
        .then((response) => {
            if (response.Message.substring(0, 2).toUpperCase() == "OK" && response.Code == "1") {
                var dataBinding = RemoveNull(response.Data);
                if (dataBinding.length > 0) {
                    console.log("vao if");
                    $("#transfer-message").css("color","green");
                    $("#transfer-message").text("MESSAGE: OK CHECK OLD WORKORDER");
                    $("#transfer-new-wo").prop("disabled",false);
                    $("#transfer-old-skuno").text(dataBinding[0].SKUNO);
                    $("#transfer-new-wo").focus();
                } else {
                    $("#transfer-message").css("color","red");
                $("#transfer-message").text("MESSAGE: " +response.Message);
                }
                    
                             
            } else {
                $("#transfer-message").css("color","red");
                $("#transfer-message").text("MESSAGE: " +response.Message);
               
            }
        })
        .catch(error => {

            $("#transfer-message").css("color","red");
            $("#transfer-message").text(error);
            console.error('Error during POST request:', error);
        });
}
function transfer_new_wo() {
    const currentTime = new Date();
    data_input = {
        'IN_DB': transfer_in_db,
        'IN_SP': transfer_in_sp,
        'IN_EVENT': 'CHECK_NEW_WO',
        'IN_DATA': "{'NEW_WO':'" + $("#transfer-new-wo").val().trim() + "', 'LANGUAGE':'"+sessionStorage.getItem('LANGUAGE')+"'}"
    }
    console.log(data_input);
    call_api(data_input)
        .then((response) => {
            if (response.Message.substring(0, 2).toUpperCase() == "OK" && response.Code == "1") {
                var dataBinding = RemoveNull(response.Data);
                if (dataBinding.length > 0) {
                    console.log("vao if");
                    $("#transfer-message").css("color","green");
                    $("#transfer-message").text("MESSAGE: OK CHECK NEW WORKORDER");
                    $("#transfer-old-sn").prop("disabled",false);
                    $("#transfer-new-skuno").text(dataBinding[0].SKUNO);
                    $("#transfer-old-sn").focus();
                } else {
                    $("#transfer-message").css("color","red");
                $("#transfer-message").text("MESSAGE: " +response.Message);
                }
                    
                             
            } else {
                $("#transfer-message").css("color","red");
                $("#transfer-message").text("MESSAGE: " +response.Message);
               
            }
        })
        .catch(error => {

            $("#transfer-message").css("color","red");
            $("#transfer-message").text(error);
            console.error('Error during POST request:', error);
        });
}
function transfer_old_sn() { 
    const currentTime = new Date();
    data_input = {
        'IN_DB': transfer_in_db,
        'IN_SP': transfer_in_sp,
        'IN_EVENT': 'CHECK_OLD_SN',
        'IN_DATA': "{'OLD_SN':'" + $("#transfer-old-sn").val().trim()  + "' " +
        ",'OLD_WO':'" + $("#transfer-old-wo").val().trim() + "', 'LANGUAGE':'"+sessionStorage.getItem('LANGUAGE')+"'}"
    }
    console.log(data_input);
    call_api(data_input)
        .then((response) => {
            if (response.Message.substring(0, 2).toUpperCase() == "OK" && response.Code == "1") {
                var dataBinding = RemoveNull(response.Data);
                if (dataBinding.length > 0) {
                    console.log("vao if");
                    $("#transfer-message").css("color","green");
                    $("#transfer-message").text("MESSAGE: OK CHECK OLD SN");   
                    $("#transfer-old-sn").prop("disabled",false);
                    $("#transfer-new-sn").prop("disabled",false);
                    $("#transfer-new-sn").focus();
                    $("#transfer-new-sn").select();
                   
                } else {
                    $("#transfer-message").css("color","red");
                $("#transfer-message").text("MESSAGE: " +response.Message);
                $("#transfer-old-sn").prop("disabled",false);
                }
                    
                             
            } else {
                $("#transfer-message").css("color","red");
                $("#transfer-message").text("MESSAGE: " +response.Message);
                $("#transfer-old-sn").prop("disabled",false);
               
            }
        })
        .catch(error => {

            $("#transfer-message").css("color","red");
            $("#transfer-message").text(error);
            console.error('Error during POST request:', error);
        });
       
}

function transfer_new_sn() {
    const currentTime = new Date();
    data_input = {
        'IN_DB': transfer_in_db,
        'IN_SP': transfer_in_sp,
        'IN_EVENT': 'CHECK_NEW_SN',
        'IN_DATA': "{'OLD_SN':'" + $("#transfer-old-sn").val().trim()  + "' " +
        ",'OLD_WO':'" + $("#transfer-old-wo").val().trim() + "' " +
        ",'NEW_SN':'" + $("#transfer-new-sn").val().trim() + "' " +
        ",'NEW_WO':'" + $("#transfer-new-wo").val().trim() + "' " +
        ",'IP_CLIENT':'" + sessionStorage.getItem("IP_CLIENT") + "' " +
        ",'LASTEDITBY':'" + sessionStorage.getItem("EMP_NO") + "', 'LANGUAGE':'"+sessionStorage.getItem('LANGUAGE')+"'}"
    }
    console.log(data_input);
    call_api(data_input)
        .then((response) => {
            if (response.Message.substring(0, 2).toUpperCase() == "OK" && response.Code == "1") {
                var dataBinding = RemoveNull(response.Data);
                if (dataBinding.length > 0) {
                    console.log("vao if");
                    $("#transfer-message").css("color","green");
                    $("#transfer-message").text("MESSAGE: OK CHECK NEW SN");   
                    $("#transfer-new-sn").prop("disabled",false);
                    $("#transfer-old-sn").focus();
                    $("#transfer-old-sn").select();
                    
                } else {
                    $("#transfer-message").css("color","red");
                $("#transfer-message").text("MESSAGE: " +response.Message);
                $("#transfer-new-sn").prop("disabled",false);
                }
                    
                             
            } else {
                $("#transfer-message").css("color","red");
                $("#transfer-message").text("MESSAGE: " +response.Message);
                $("#transfer-new-sn").prop("disabled",false);
               
            }
        })
        .catch(error => {

            $("#transfer-message").css("color","red");
            $("#transfer-message").text(error);
            console.error('Error during POST request:', error);
        });
}
function transfer_rework_sn() {
    const currentTime = new Date();
    data_input = {
        'IN_DB': transfer_in_db,
        'IN_SP': transfer_in_sp,
        'IN_EVENT': 'REWORK_SN',
        'IN_DATA': "{'SN':'" + $("#transfer_rework_sn-i").val().trim()  + "' " +
        ",'IP_CLIENT':'" + sessionStorage.getItem("IP_CLIENT") + "' " +
        ",'LASTEDITBY':'" + sessionStorage.getItem("EMP_NO") + "', 'LANGUAGE':'"+sessionStorage.getItem('LANGUAGE')+"'}"
    }
    console.log(data_input);
    call_api(data_input)
        .then((response) => {
            if (response.Message.substring(0, 2).toUpperCase() == "OK" && response.Code == "1") {
                var dataBinding = RemoveNull(response.Data);
                if (dataBinding.length > 0) {
                    console.log("vao if");
                    $("#transfer-message").css("color","green");
                    $("#transfer-message").text("MESSAGE: OK CHECK NEW SN");   
                    $("#transfer_rework_sn-i").select();
                    return false;
                    
                } else {
                    $("#transfer-message").css("color","red");
                $("#transfer-message").text("MESSAGE: " +response.Message);
                $("#transfer_rework_sn-i").select();
                return false;
                }
                    
                             
            } else {
                $("#transfer-message").css("color","red");
                $("#transfer-message").text("MESSAGE: " +response.Message);
                $("#transfer_rework_sn-i").select();
                return false;
               
            }
        })
        .catch(error => {

            $("#transfer-message").css("color","red");
            $("#transfer-message").text(error);
            console.error('Error during POST request:', error);
            $("#transfer_rework_sn-i").select();
            return false;
        });
}
function transfer_check_sn_old() {
    const currentTime = new Date();
    data_input = {
        'IN_DB': transfer_in_db,
        'IN_SP': transfer_in_sp,
        'IN_EVENT': 'CHECK_SN_SCAN_OLD_SN',
        'IN_DATA': "{'OLD_SN':'" + $("#transfer_check_sn_old").val().trim()  + "' " +
        ",'IP_CLIENT':'" + sessionStorage.getItem("IP_CLIENT") + "' " +
        ",'LASTEDITBY':'" + sessionStorage.getItem("EMP_NO") + "', 'LANGUAGE':'"+sessionStorage.getItem('LANGUAGE')+"'}"
    }
    console.log(data_input);
    call_api(data_input)
        .then((response) => {
            if (response.Message.substring(0, 2).toUpperCase() == "OK" && response.Code == "1") {
                var dataBinding = RemoveNull(response.Data);
                if (dataBinding.length > 0) {
                    console.log("vao if");
                    $("#transfer-message").css("color","green");
                    $("#transfer-message").text("MESSAGE: OK CHECK OLD SN"); 
                    $("#transfer_check_sn_new").val(dataBinding[0].SYSSERIALNO);
                    $("#transfer_check_sn_old").select();
                    $("#transfer_check_sn_old").prop("disabled",false);
               
                    return false;
                    
                } else {
                    $("#transfer-message").css("color","red");
                $("#transfer-message").text("MESSAGE: " +response.Message);
                $("#transfer_check_sn_old").select();
                $("#transfer_check_sn_old").prop("disabled",false);
           
                return false;
                }
                    
                             
            } else {
                $("#transfer-message").css("color","red");
                $("#transfer-message").text("MESSAGE: " +response.Message);
                $("#transfer_check_sn_old").select();
                $("#transfer_check_sn_old").prop("disabled",false);
                return false;
               
            }
        })
        .catch(error => {

            $("#transfer-message").css("color","red");
            $("#transfer-message").text(error);
            console.error('Error during POST request:', error);
            $("#transfer_check_sn_old").select();
            return false;
        });
}
function transfer_check_sn_new() {
    const currentTime = new Date();
    data_input = {
        'IN_DB': transfer_in_db,
        'IN_SP': transfer_in_sp,
        'IN_EVENT': 'CHECK_SN_SCAN_NEW_SN',
        'IN_DATA': "{'NEW_SN':'" + $("#transfer_check_sn_new").val().trim()  + "' " +
        ",'IP_CLIENT':'" + sessionStorage.getItem("IP_CLIENT") + "' " +
        ",'LASTEDITBY':'" + sessionStorage.getItem("EMP_NO") + "', 'LANGUAGE':'"+sessionStorage.getItem('LANGUAGE')+"'}"
    }
    console.log(data_input);
    call_api(data_input)
        .then((response) => {
            if (response.Message.substring(0, 2).toUpperCase() == "OK" && response.Code == "1") {
                var dataBinding = RemoveNull(response.Data);
                if (dataBinding.length > 0) {
                    console.log("vao if");
                    $("#transfer-message").css("color","green");
                    $("#transfer-message").text("MESSAGE: OK CHECK NEW SN"); 
                    $("#transfer_check_sn_old").val(dataBinding[0].ORIGINALCSN);
                    $("#transfer_check_sn_new").select();
                    return false;
                    
                } else {
                    $("#transfer-message").css("color","red");
                $("#transfer-message").text("MESSAGE: " +response.Message);
                $("#transfer_check_sn_new").select();
                return false;
                }
                    
                             
            } else {
                $("#transfer-message").css("color","red");
                $("#transfer-message").text("MESSAGE: " +response.Message);
                $("#transfer_check_sn_new").select();
                return false;
               
            }
        })
        .catch(error => {

            $("#transfer-message").css("color","red");
            $("#transfer-message").text(error);
            console.error('Error during POST request:', error);
            $("#transfer_check_sn_new").select();
            return false;
        });
}