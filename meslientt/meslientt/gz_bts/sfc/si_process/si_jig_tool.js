jig_tool_in_db = sessionStorage.getItem("DB_NAME");
jig_tool_in_sp = 'AP.SI_JIG_TOOL';
$(function () {
    $('#jig-tool-function-name').html(function_name);
    jig_tool_search_all();
    jig_tool_get_uses();
    $("#jig-tool-btn_search_binding").click(function () {
        if ($("#jig-tool-JIGNO-s").val().trim() != '' && $("#jig-tool-USES-s").val().trim() != '') {
            jig_tool_search_one_binding($("#jig-tool-JIGNO-s").val().trim(), $("#jig-tool-USES-s").val().trim());
           
        } else {
            jig_tool_show_error("ERROR", "Please enter input to search");
            $("#jig-tool-USES-s").focus();
            return false;
        }
    });
    $("#jig-tool-USES-s").keypress(function (event) {
        var keycode = event.keycode ? event.keycode : event.which;
        if (keycode == "13") {
            event.preventDefault();
            if ($("#jig-tool-JIGNO-s").val().trim() != '' && $("#jig-tool-USES-s").val().trim() != '') {
                jig_tool_search_one_binding($("#jig-tool-JIGNO-s").val().trim(), $("#jig-tool-USES-s").val().trim());
            } else {
                jig_tool_show_error("ERROR", "Please enter input to search");
                $("#jig-tool-USES-s").focus();
                return false;
            }
        }
    });
    $("#jig-tool-JIGNO-s").keypress(function (event) {
        var keycode = event.keycode ? event.keycode : event.which;
        if (keycode == "13") {
            event.preventDefault();
            if ($("#jig-tool-JIGNO-s").val().trim() != '' && $("#jig-tool-USES-s").val().trim() != '') {
                jig_tool_search_one_binding($("#jig-tool-JIGNO-s").val().trim(), $("#jig-tool-USES-s").val().trim());
           
            } else {
                jig_tool_show_error("ERROR", "Please enter input to search");
                $("#jig-tool-JIGNO-s").focus();
                return false;
            }
        }
    });
    $("#jig-tool-JIGNO-i").keypress(function (event) {
        var keycode = event.keycode ? event.keycode : event.which;
        if (keycode == "13") {
            event.preventDefault();
            if ($("#jig-tool-JIGNO-i").val().trim() == ''
            ) {

                swal({
                    title: "Message",
                    text: "Please input JIGNO!",
                    confirmButtonColor: "#EF5350",
                    type: "error"
                });
                $("#jig-tool-JIGNO-i").focus();
                return false;
            }
            else {
                $("#jig-tool-HOUSING_NO-i").focus();
            }
        }
    });
    $("#jig-tool-HOUSING_NO-i").keypress(function (event) {
        var keycode = event.keycode ? event.keycode : event.which;
        if (keycode == "13") {
            event.preventDefault();
            if ($("#jig-tool-JIGNO-i").val().trim() == '' ||
                $("#jig-tool-HOUSING_NO-i").val().trim() == '' ||
                $("#jig-tool-USES-i").val().trim() == '') {

                swal({
                    title: "Message",
                    text: "Please input JIGNO,HOUSING_NO,USES!",
                    confirmButtonColor: "#EF5350",
                    type: "error"
                });
                $("#jig-tool-HOUSING_NO-i").focus();
                return false;
            } else
                if (isNaN($("#jig-tool-USES-i").val())) {

                    swal({
                        title: "Message",
                        text: "Please input USES is NUMBER!",
                        confirmButtonColor: "#EF5350",
                        type: "error"
                    });

                    $("#jig-tool-USES-i").focus();
                    return false;
                }
                else {
                    console.log('save')
                    jig_tool_insert_new_model_parameter();
                    jig_tool_get_uses();
                    $("#jig-tool-HOUSING_NO-i").focus();
                    $("#jig-tool-HOUSING_NO-i").select();
                }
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
function jig_tool_search_one_binding(searchJIGNO, searchUSES) {
    data_input = {
        'IN_DB': jig_tool_in_db,
        'IN_SP': jig_tool_in_sp,
        'IN_EVENT': 'SEARCH_BINDING',
        'IN_DATA': "{'JIGNO':'" + searchJIGNO + "'  " +
            ",'USES':'" + searchUSES + "'}"
    }
    console.log(data_input);
    call_api(data_input)
        .then((response) => {
            if (response.Message.substring(0, 2).toUpperCase() == "OK" && response.Code == "1") {
                var dataBinding = RemoveNull(response.Data);
                if (dataBinding.length > 0) {
                    remove_old_add_new_table('jig-tool-div_table', 'jig-tool-show-data');
                    show_datagrid(dataBinding, "#jig-tool-show-data", script_input);


                } else {
                    jig_tool_show_error("Message", "No data");
                }
            } else {
                jig_tool_show_error("Call API Fail in SEARCH_BINDING", response.Message);
            }
        })
        .catch((error) => {
            jig_tool_show_error("Call API Fail", error);
            console.error("Error during POST request:", error);
        });
}

function jig_tool_search_all() {
    data_input = {
        'IN_DB': jig_tool_in_db,
        'IN_SP': jig_tool_in_sp,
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
                    show_datagrid(dt, '#jig-tool-show-data', script_input);//	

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


function jig_tool_insert_new_model_parameter() {
    const currentTime = new Date();
    data_input = {
        'IN_DB': jig_tool_in_db,
        'IN_SP': jig_tool_in_sp,
        'IN_EVENT': 'ADD',
        'IN_DATA': "{'JIGNO':'" + $("#jig-tool-JIGNO-i").val().trim() + "'  " +
            ",'HOUSING_NO':'" + $("#jig-tool-HOUSING_NO-i").val().trim() + "' " +
            ",'LASTEDITDT':'" + currentTime.toLocaleString() + "'   " +
            ",'LASTEDITBY':'" + sessionStorage.getItem("EMP_NO") + "' " +
            ",'IP_CLIENT':'" + sessionStorage.getItem("IP_CLIENT") + "' " +
            ",'USES':'" + $("#jig-tool-USES-i").val().trim() + "'}"
    }
    console.log(data_input);
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                $("#jig-tool-massage").text('Add successful!');
                jig_tool_search_one_binding( $("#jig-tool-JIGNO-i").val().trim(), $("#jig-tool-USES-i").val().trim());
           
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

function jig_tool_get_uses() {
    data_input = {
        'IN_DB': jig_tool_in_db,
        'IN_SP': jig_tool_in_sp,
        'IN_EVENT': 'GET_USES',
        'IN_DATA': "{'ACTION':'GET_USES'}"
    }
    console.log(data_input);
    call_api(data_input)
        .then((response) => {
            if (response.Message.substring(0, 2).toUpperCase() == "OK" && response.Code == "1") {
                var dataBinding = RemoveNull(response.Data);
                if (dataBinding.length > 0) {
                    console.log(dataBinding[0].QTY_USES + ';' + dataBinding[0].USES);
                    $("#jig-tool-USES-i").val(dataBinding[0].USES);
                    $("#jig-tool-numjig").text(dataBinding[0].QTY_USES);

                } else {
                    jig_tool_show_error("Message", "No data");
                }
            } else {
                jig_tool_show_error("Call API Fail in SEARCH_BINDING", response.Message);
            }
        })
        .catch((error) => {
            jig_tool_show_error("Call API Fail", error);
            console.error("Error during POST request:", error);
        });
}

function jig_tool_show_error(titile, text) {
    swal({
        title: titile,
        text: text,
        confirmButtonColor: "#EF5350",
        type: "error",
    });
}

function jig_tool_show_success(titile, text) {
    swal(
        {
            title: titile,
            text: text,
            confirmButtonColor: "#66BB6A",
            type: "success",
        },
        function (willProceed) {
            if (willProceed) {
                remove_old_add_new_table('jig-tool-div_table', 'jig-tool-show-data');
                jig_tool_search_all();
            } else {
            }
        }
    );
}

function jig_tool_show_warning(titile, text) {
    swal({
        title: titile,
        text: text,
        type: "warning",
        confirmButtonColor: "#2196F3",
    })
}
// Bắt sự kiện click trên nút collapse
$("#collapseBtn").click(function () {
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

