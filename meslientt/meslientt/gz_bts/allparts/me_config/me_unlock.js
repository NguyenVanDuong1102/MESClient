me_unlock_in_db = sessionStorage.getItem("DB_NAME");
me_unlock_in_sp = 'MES1.ME_UNLOCK';
var routeId_confirm='';
$(function () {
    $('#me-unlock-function-name').html(function_name);
    me_unlock_search_all();

    $("#me-unlock-WO-i").keypress(function (event) {
        var keycode = event.keycode ? event.keycode : event.which;
        if (keycode == "13") {

            me_unlock_search_one_binding($("#me-unlock-WO-i").val().trim());
            $("#me-unlock-KP-i").val("");
            $("#me-unlock-PREVIOUS-i").val("");
            $("#me-unlock-CURRENT-i").val("");
            $("#me-unlock-NEXT-i").val("");
            $("#me-unlock-CONFIRM-i").val("");
            $("#me-unlock-textarea_message").val("");
            let btnConfirm = document.getElementById('me-unlock-btn-submit');
            btnConfirm.disabled = true;
        }
    });
    $("#me-unlock-WO-i").on("input" ,function () {
        $("#me-unlock-KP-i").val("");
        $("#me-unlock-PREVIOUS-i").val("");
        $("#me-unlock-CURRENT-i").val("");
        $("#me-unlock-NEXT-i").val("");
        $("#me-unlock-CONFIRM-i").val("");
        $("#me-unlock-textarea_message").val("");
        let btnConfirm = document.getElementById('me-unlock-btn-submit');
        btnConfirm.disabled = true;

    });
    $("#me-unlock-btn-submit").click(function (event) {
        var keycode = event.keycode ? event.keycode : event.which;
        if (keycode == "13") {

            me_unlock_search_one_binding($("#me-unlock-WO-i").val().trim());
        }
        else
        {
            me_unlock_confirm(routeId_confirm);
        }
        
    });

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

function me_unlock_search_all() {
    data_input = {
        'IN_DB': me_unlock_in_db,
        'IN_SP': me_unlock_in_sp,
        'IN_EVENT': 'FIND_ALL',
        'IN_DATA': "{'ACTION':'FIND_ALL'}"
    }
    console.log(data_input);
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    console.log(dt);
                    script_input = '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
                        '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
                        '<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
                        '<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
                        '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
                        '<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';
                    show_datagrid(dt, '#me-unlock-show-data', script_input);//
                    me_unlock_get_rowid();
                }
                else {
                    swal({
                        title: "Message",
                        text: "No data.",
                        confirmButtonColor: "#EF5350",
                        type: "error"
                    });
                }
            } else {
                swal({
                    title: "Call API Fail",
                    text: response.Message,
                    confirmButtonColor: "#EF5350",
                    type: "error"
                });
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

function me_unlock_search_rowid(rowid_input) {
    data_input = {
        'IN_DB': me_unlock_in_db,
        'IN_SP': me_unlock_in_sp,
        'IN_EVENT': 'ROWID',
        'IN_DATA': "{'ROWID':'" + rowid_input + "'}"
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {

                    console.log(dt);
                    $("#me-unlock-WO-i").val(dt[0].WO);
                    $("#me-unlock-KP-i").val(dt[0].CUST_KP_NO);
                    $("#me-unlock-PREVIOUS-i").val(dt[0].MFR_NAME_P);
                    $("#me-unlock-CURRENT-i").val(dt[0].MFR_NAME_C);
                    $("#me-unlock-NEXT-i").val(dt[0].MFR_NAME_N);
                    $("#me-unlock-CONFIRM-i").val(dt[0].CONFIRM_FLAG);
                    $("#me-unlock-PROCESS-i").val(dt[0].PROCESS);
                    $("#me-unlock-textarea_message").val(dt[0].MEMO);
                    if (dt[0].CONFIRM_FLAG == "Y") {
                        let btnConfirm = document.getElementById('me-unlock-btn-submit');
                        btnConfirm.disabled = true;
                    }
                    else {
                        let btnConfirm = document.getElementById('me-unlock-btn-submit');
                        btnConfirm.disabled = false;
                        routeId_confirm=rowid_input;
                    }
                }
                else {
                    swal({
                        title: "Message",
                        text: "RES_TABLE no data return.",
                        confirmButtonColor: "#EF5350",
                        type: "error"
                    });
                }
            } else {
                swal({
                    title: "ERROR",
                    text: response.Message,
                    confirmButtonColor: "#EF5350",
                    type: "error"
                });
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
function me_unlock_search_one_binding(input_wo) {
    data_input = {
        'IN_DB': me_unlock_in_db,
        'IN_SP': me_unlock_in_sp,
        'IN_EVENT': 'SEARCH_BINDING',
        'IN_DATA': "{'WO':'" + input_wo + "'}"
    }
    console.log(data_input);
    call_api(data_input)
        .then((response) => {
            if (response.Message.substring(0, 2).toUpperCase() == "OK" && response.Code == "1") {
                var dataBinding = RemoveNull(response.Data);
                if (dataBinding.length > 0) {
                    remove_old_add_new_table('me-unlock-div_table', 'me-unlock-show-data');
                    show_datagrid(dataBinding, "#me-unlock-show-data", script_input);
                    me_unlock_get_rowid();

                } else {
                    me_unlock_show_error("Message", "No data");
                }
            } else {
                me_unlock_show_error("Call API Fail in SEARCH_BINDING", response.Message);
            }
        })
        .catch((error) => {
            me_unlock_show_error("Call API Fail", error);
            console.error("Error during POST request:", error);
        });
}

function me_unlock_confirm(rowid) {
   
       
        data_input = {
            'IN_DB': me_unlock_in_db,
            'IN_SP': me_unlock_in_sp,
            'IN_EVENT': 'CONFIRM',
            'IN_DATA': "{'ROWID':'" + rowid + "' " +
            ",'LASTEDITBY':'" + sessionStorage.getItem("EMP_NO") + "' " +
            ",'IP_CLIENT':'" + sessionStorage.getItem("IP_CLIENT") +"'}"
        }
        console.log(data_input);
        call_api(data_input)
            .then(response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                    swal({
                        title: "Message",
                        text: "Update successful!",
                        confirmButtonColor: "#EF5350",
                        type: "success"
                    }, function (willProceed) {
                        if (willProceed) {
                            remove_old_add_new_table('me-unlock-div_table', 'me-unlock-show-data');
                            me_unlock_search_one_binding($("#me-unlock-WO-i").val().trim());
                            $("#me-unlock-KP-i").val("");
                            $("#me-unlock-PREVIOUS-i").val("");
                            $("#me-unlock-CURRENT-i").val("");
                            $("#me-unlock-NEXT-i").val("");
                            $("#me-unlock-CONFIRM-i").val("");
                            $("#me-unlock-textarea_message").val("");
                            let btnConfirm = document.getElementById('me-unlock-btn-submit');
                            btnConfirm.disabled = true;
                        } else {

                        }
                    });
                } else {
                    swal({
                        title: "Call API Fail",
                        text: response.Message,
                        confirmButtonColor: "#EF5350",
                        type: "error"
                    });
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

function me_unlock_show_error(titile, text) {
    swal({
        title: titile,
        text: text,
        confirmButtonColor: "#EF5350",
        type: "error",
    });
}

function me_unlock_show_success(titile, text) {
    swal(
        {
            title: titile,
            text: text,
            confirmButtonColor: "#66BB6A",
            type: "success",
        },
        function (willProceed) {
            if (willProceed) {
                remove_old_add_new_table('me-unlock-div_table', 'me-unlock-show-data');
                me_unlock_search_all();
            } else {
            }
        }
    );
}

function me_unlock_show_warning(titile, text) {
    swal({
        title: titile,
        text: text,
        type: "warning",
        confirmButtonColor: "#2196F3",
    });
}

function me_unlock_get_rowid() {
    var radioInputs = document.querySelectorAll('#me-unlock-show-data input[type="radio"]');
    let dem = 0;
    radioInputs.forEach(function (input) {
        input.addEventListener('change', function () {
            if (input.checked) {
                rowid = input.getAttribute('data-val');
                console.log(rowid);
                dem += 1;
                me_unlock_search_rowid(rowid);
            }
        })

    })
    if (dem == 0) {
        rowid = "";
    }
}
