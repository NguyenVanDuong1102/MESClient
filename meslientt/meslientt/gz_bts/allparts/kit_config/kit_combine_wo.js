kit_combine_wo_in_db = sessionStorage.getItem("DB_NAME");
kit_combine_wo_in_sp = 'MES1.KIT_COMBINE_WO';
var routeId_confirm = '';
$(function () {
    $('#kit-combine-wo-function-name').html(function_name);
    kit_combine_wo_search_all();


    $("#kit-combine-wo-QUERY-i").keypress(function (event) {
        var keycode = event.keycode ? event.keycode : event.which;
        if (keycode == "13") {

            kit_combine_wo_search_one_binding($("#kit-combine-wo-QUERY-i").val().trim());

        }
    });
    $("#kit-combine-wo-ADD-i").keypress(function (event) {
        var keycode = event.keycode ? event.keycode : event.which;
        if (keycode == "13") {
            if ($("#kit-combine-wo-QUERY-i").val().trim() !== '') {
                kit_combine_wo_check_wo_add($("#kit-combine-wo-QUERY-i").val().trim(), $("#kit-combine-wo-ADD-i").val().trim());
            }
            else {
                kit_combine_wo_show_error("ERROR ", "Plese input QUERY WO!");
            }



        }
    });
    $("#kit-combine-wo-QUERY-i").on("input", function () {
        document.getElementById('kit-combine-wo-btn-submit').disabled = true;
        document.getElementById('kit-combine-wo-ADD-i').disabled = true;
        document.getElementById('kit-combine-wo-ADD-i').value = ""; // nếu là input
    });

    $("#kit-combine-wo-ADD-i").on("input", function () {
        document.getElementById('kit-combine-wo-btn-submit').disabled = 'disabled';
    });

    $("#kit-combine-wo-btn-submit").click(function (event) {

        if ($("#kit-combine-wo-QUERY-i").val().trim() !== ''&&$("#kit-combine-wo-ADD-i").val().trim() !== '') {
            kit_combine_wo_confirm($("#kit-combine-wo-QUERY-i").val().trim(),$("#kit-combine-wo-ADD-i").val().trim()); 
        }
        else {
            kit_combine_wo_show_error("ERROR ", "Plese input QUERY WO!");
        }
           
    });
    $('#kit-combine-wo-btnConfirmDelete').click(function () {
        kit_combine_wo_delete_rowid(rowid);
        $('#kit-combine-wo-delete_modal').modal('toggle');
    });
    
    $('#kit-combine-wo-btnCancelDelete').click(function () {
        $('#kit-combine-wo-delete_modal').modal('toggle');
    });

    $('#kit-combine-wo-show-data-delete-modal').on('show.bs.modal', function (event) {
        rowid = $(event.relatedTarget).data('val');
    });

});


function remove_old_add_new_table(divID, tableID) {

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

function kit_combine_wo_search_all() {
    data_input = {
        'IN_DB': kit_combine_wo_in_db,
        'IN_SP': kit_combine_wo_in_sp,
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
                    show_datagrid(dt, '#kit-combine-wo-show-data', script_input);//
                    kit_combine_wo_get_rowid();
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

function kit_combine_wo_search_rowid(rowid_input) {
    data_input = {
        'IN_DB': kit_combine_wo_in_db,
        'IN_SP': kit_combine_wo_in_sp,
        'IN_EVENT': 'ROWID',
        'IN_DATA': "{'ROWID':'" + rowid_input + "'}"
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {

                    console.log(dt);
                    $("#kit-combine-wo-QUERY-i").val(dt[0].WO);
                    $("#kit-combine-wo-ADD-i").val(dt[0].MFR_NAME_P);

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
function kit_combine_wo_search_one_binding(input_wo) {
    data_input = {
        'IN_DB': kit_combine_wo_in_db,
        'IN_SP': kit_combine_wo_in_sp,
        'IN_EVENT': 'SEARCH_BINDING',
        'IN_DATA': "{'WO':'" + input_wo + "'}"
    }
    console.log(data_input);
    call_api(data_input)
        .then((response) => {
            if (response.Message.substring(0, 2).toUpperCase() == "OK" && response.Code == "1") {
                var dataBinding = RemoveNull(response.Data);
                if (dataBinding.length > 0) {
                    remove_old_add_new_table('kit-combine-wo-div_table', 'kit-combine-wo-show-data');
                    show_datagrid(dataBinding, "#kit-combine-wo-show-data", script_input);
                    document.getElementById('kit-combine-wo-ADD-i').disabled = '';
                    $("#kit-combine-wo-ADD-i").focus();

                } else {
                    kit_combine_wo_show_error("Message", "No data");
                }
            } else {
                kit_combine_wo_show_error("Call API Fail in SEARCH_BINDING", response.Message);
            }
        })
        .catch((error) => {
            kit_combine_wo_show_error("Call API Fail", error);
            console.error("Error during POST request:", error);
        });
}
function kit_combine_wo_check_wo_add(query_wo, add_wo) {
    data_input = {
        'IN_DB': kit_combine_wo_in_db,
        'IN_SP': kit_combine_wo_in_sp,
        'IN_EVENT': 'CHECK_WO_ADD',
        'IN_DATA': "{'WO':'" + query_wo + "'" +
            ",'ADD_WO':'" + add_wo + "'}"
    }
    console.log(data_input);
    call_api(data_input)
        .then((response) => {
            if (response.Message.substring(0, 2).toUpperCase() == "OK" && response.Code == "1") {
                var dataBinding = RemoveNull(response.Data);
                if (dataBinding.length > 0) {
                    remove_old_add_new_table('kit-combine-wo-div_table', 'kit-combine-wo-show-data');
                    show_datagrid(dataBinding, "#kit-combine-wo-show-data", script_input);

                    document.getElementById('kit-combine-wo-btn-submit').disabled = '';
                } else {
                    kit_combine_wo_show_error("Message", "No data");
                }
            } else {
                kit_combine_wo_show_error("ERROR SEARCH_BINDING", response.Message);
                document.getElementById('kit-combine-wo-ADD-i').select();

            }
        })
        .catch((error) => {
            kit_combine_wo_show_error("Call API Fail", error);
            console.error("Error during POST request:", error);
        });
}


function kit_combine_wo_confirm(query_wo,add_wo) {

    data_input = {
        'IN_DB': kit_combine_wo_in_db,
        'IN_SP': kit_combine_wo_in_sp,
        'IN_EVENT': 'CONFIRM',
        'IN_DATA': "{'WO':'" + query_wo + "'" +
            ",'ADD_WO':'" + add_wo + "'" +
            ",'LASTEDITBY':'" + sessionStorage.getItem("EMP_NO") + "' " +
            ",'IP_CLIENT':'" + sessionStorage.getItem("IP_CLIENT") + "'}"
    }
    console.log(data_input);
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == "OK" && response.Code == "1") {
                var dataBinding = RemoveNull(response.Data);
                if (dataBinding.length > 0) {
                    remove_old_add_new_table('kit-combine-wo-div_table', 'kit-combine-wo-show-data');
                    show_datagrid(dataBinding, "#kit-combine-wo-show-data", script_input);
                    document.getElementById('kit-combine-wo-btn-submit').disabled = '';
                     kit_combine_wo_show_success("OK", response.Message);
                    document.getElementById('kit-combine-wo-ADD-i').select();
                } else {
                    kit_combine_wo_show_error("Message", "No data");
                }
            } else {
                kit_combine_wo_show_error("ERROR CONFIRM", response.Message);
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

function kit_combine_wo_delete_rowid(rowid) {
    data_input = {
        'IN_DB': kit_combine_wo_in_db,
        'IN_SP': kit_combine_wo_in_sp,
        'IN_EVENT': 'DELETE',
        'IN_DATA': "{'ROWID':'" + rowid + "'" +
            ",'LASTEDITBY':'" + sessionStorage.getItem("EMP_NO") + "' " +
            ",'IP_CLIENT':'" + sessionStorage.getItem("IP_CLIENT") + "'}"
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                swal({
                    title: "Message",
                    text: "Delete successful!",
                    confirmButtonColor: "#EF5350",
                    type: "success"
                }, function (willProceed) {
                    if (willProceed) {
                        remove_old_add_new_table('kit-combine-wo-div_table', 'kit-combine-wo-show-data');
                        kit_combine_wo_search_all();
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

function kit_combine_wo_show_error(titile, text) {
    swal({
        title: titile,
        text: text,
        confirmButtonColor: "#EF5350",
        type: "error",
    });
}

function kit_combine_wo_show_success(titile, text) {
    swal(
        {
            title: titile,
            text: text,
            confirmButtonColor: "#66BB6A",
            type: "success",
        }
       
    );
}

function kit_combine_wo_show_warning(titile, text) {
    swal({
        title: titile,
        text: text,
        type: "warning",
        confirmButtonColor: "#2196F3",
    });
}

function kit_combine_wo_get_rowid() {
    var radioInputs = document.querySelectorAll('#kit-combine-wo-show-data input[type="radio"]');
    let dem = 0;
    radioInputs.forEach(function (input) {
        input.addEventListener('change', function () {
            if (input.checked) {
                rowid = input.getAttribute('data-val');
                console.log(rowid);
                dem += 1;
                kit_combine_wo_search_rowid(rowid);
            }
        })

    })
    if (dem == 0) {
        rowid = "";
    }
}
