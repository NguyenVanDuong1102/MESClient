rework_rap_in_db = sessionStorage.getItem("DB_NAME");
rework_rap_in_sp = 'AP.SI_REWORK_RAP';
$(function () {
    $('#rework-rap-function-name').html(function_name);
    rework_rap_search_all();

    $("#rework-rap-btn_rework").click(function () {
        if ($("#rework-rap-SN").val().trim() != '') {
            console.log("vao if");
            rework_rap_submit();
        }else {
          
            $("#rework-rap-message").css("color","red");
            $("#rework-rap-message").text("MESSAGE: Please enter input to search!");
          
        }
    });
    $("#rework-rap-SN").keypress(function (event) {
        var keycode = event.keycode ? event.keycode : event.which;
        if (keycode == "13") {
            if ($("#rework-rap-SN").val().trim() != '') {
                //alert($("#input_routeid").val());
                console.log("vao if");
                rework_rap_submit();
            } else {
                $("#rework-rap-message").css("color","red");
                $("#rework-rap-message").text("MESSAGE: Please enter input to search!");
            }
        }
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
function rework_rap_submit() {
    const currentTime = new Date();
    data_input = {
        'IN_DB': rework_rap_in_db,
        'IN_SP': rework_rap_in_sp,
        'IN_EVENT': 'REWORK',
        'IN_DATA': "{'SN':'" + $("#rework-rap-SN").val().trim() +"'" +
            ",'LASTEDITDT':'" + currentTime.toLocaleString() + "'" +
            ",'LASTEDITBY':'" + sessionStorage.getItem("EMP_NO") + "'" +
            ",'IP_CLIENT':'" + sessionStorage.getItem("IP_CLIENT") + "'}"
    }
    console.log(data_input);
    call_api(data_input)
        .then((response) => {
            if (response.Message.substring(0, 2).toUpperCase() == "OK" && response.Code == "1") {
                
                console.log("vao if");
                    remove_old_add_new_table('rework-rap-div_table', 'rework-rap-show-data');
                    $("#rework-rap-message").css("color","green");
                    $("#rework-rap-message").text("MESSAGE: REWORK RAP OK");
                    rework_rap_search_all();               
            } else {
                $("#rework-rap-message").css("color","red");
                $("#rework-rap-message").text("MESSAGE: " +response.Message);
               
            }
        })
        .catch(error => {

            $("#rework-rap-message").css("color","red");
            $("#rework-rap-message").text(error);
            console.error('Error during POST request:', error);
        });
}

function rework_rap_search_all() {
    data_input = {
        'IN_DB': rework_rap_in_db,
        'IN_SP': rework_rap_in_sp,
        'IN_EVENT': 'FIND_ALL',
        'IN_DATA': "{'ACTION':'FIND_ALL'}"
    }
    console.log(data_input);
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
               
                    console.log(dt);
                    script_input = '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
                        '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
                        '<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
                        '<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
                        '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
                        '<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';
                    show_datagrid(dt, '#rework-rap-show-data', script_input);//	

                
            } else {
                $("#rework-rap-message").css("color","red")
                $("#rework-rap-message").text("MESSAGE: Call API Fail! " +response.Message);
               
            }
        })
        .catch(error => {

            $("#rework-rap-message").css("color","red")
            $("#rework-rap-message").text("MESSAGE: Call API Fail! " +error);
            console.error('Error during POST request:', error);
        });
}




function rework_rap_show_error(titile, text) {
    swal({
        title: titile,
        text: text,
        confirmButtonColor: "#EF5350",
        type: "error",
    });
}

function rework_rap_show_success(titile, text) {
    swal(
        {
            title: titile,
            text: text,
            confirmButtonColor: "#66BB6A",
            type: "success",
        },
        function (willProceed) {
            if (willProceed) {
                remove_old_add_new_table('rework-rap-div_table', 'rework-rap-show-data');
                rework_rap_search_all();
            } else {
            }
        }
    );
}

function rework_rap_show_warning(titile, text) {
    swal({
        title: titile,
        text: text,
        type: "warning",
        confirmButtonColor: "#2196F3",
    })
}

