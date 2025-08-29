let mes_ams_in_db = "SFCTEST";
let mes_ams_in_sp = "AP.MES_AMS";
let urlParams = "";

let type = "";
let requestNo = "";
let script =
    '<script type="text/javascript" src="../assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
    '<script type="text/javascript" src="../assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
    '<script type="text/javascript" src="../assets/js/plugins/forms/selects/select2.min.js"></script>' +
    '<script type="text/javascript" src="../assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
    '<script type="text/javascript" src="../assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
    '<script type="text/javascript" src="../assets/js/pages/datatables_extension_buttons_init.js"></script>';
let script_select = '<script type="text/javascript" src="../assets/js/plugins/forms/selects/bootstrap_select.min.js"></script>' +
    '<script type="text/javascript" src="../assets/js/pages/form_bootstrap_select.js"></script>';
$(document).ready(function () {
    urlParams = new URLSearchParams(window.location.search);
    getInforUserAdd();
    requestNo = urlParams.get("requestNo");
    console.log("Có sign không", urlParams.has("sign"));
    console.log("Mã requestNo là:", requestNo);
    if (urlParams.has("sign")) {
        type = 'SIGN';
        const signer = document.getElementById(`mes_ams_signer`);
        signer.style.display = 'block';
        const btnadd = document.getElementById(`mes_ams_btn_add`);
        btnadd.style.display = 'none';
        const btnapprove = document.getElementById(`mes_ams_btn_approve`);
        btnapprove.style.display = 'block';
        const btnreject = document.getElementById(`mes_ams_btn_reject`);
        btnreject.style.display = 'block';
        const btnReSubmit = document.getElementById(`mes_ams_btn_resubmit`);
        btnReSubmit.style.display = 'none';
        const btnCancel = document.getElementById(`mes_ams_btn_cancel`);
        btnCancel.style.display = 'none';
        const inputNote = document.getElementById(`tr_mes_ams_note`);
        inputNote.style.display = "table-row";
        const inputSigner = document.getElementById(`tr_mes_ams_signer`);
        inputSigner.style.display = 'none';
        const inputproject = document.getElementById(`mes_ams_project_name`);
        inputproject.style.display = 'none';
        $("#mes_ams_doc_no_gcrc").show();
        getProjectDetail(requestNo, type);
    }
    else if (urlParams.has("view")) {
        type = 'VIEW';
        const signer = document.getElementById(`mes_ams_signer`);
        signer.style.display = 'block';
        const btnadd = document.getElementById(`mes_ams_btn_add`);
        btnadd.style.display = 'none';
        const btnapprove = document.getElementById(`mes_ams_btn_approve`);
        btnapprove.style.display = 'none';
        const btnreject = document.getElementById(`mes_ams_btn_reject`);
        btnreject.style.display = 'none';
        const btnReSubmit = document.getElementById(`mes_ams_btn_resubmit`);
        btnReSubmit.style.display = 'none';
        const btnCancel = document.getElementById(`mes_ams_btn_cancel`);
        btnCancel.style.display = 'none';
        const inputNote = document.getElementById(`tr_mes_ams_note`);
        inputNote.style.display = 'none';
        const inputSigner = document.getElementById(`tr_mes_ams_signer`);
        inputSigner.style.display = 'none';
        const inputproject = document.getElementById(`mes_ams_project_name`);
        inputproject.style.display = 'none';
        $("#mes_ams_doc_no_gcrc").show();
        getProjectDetail(requestNo, type);
    } 
    else if (urlParams.has("add")) {
        type = 'ADD';
        const signer = document.getElementById(`mes_ams_signer`);
        signer.style.display = 'none';
        const btnapprove = document.getElementById(`mes_ams_btn_approve`);
        btnapprove.style.display = 'none';
        const btnadd = document.getElementById(`mes_ams_btn_add`);
        btnadd.style.display = 'block';
        const btnreject = document.getElementById(`mes_ams_btn_reject`);
        btnreject.style.display = 'none';
        const btnReSubmit = document.getElementById(`mes_ams_btn_resubmit`);
        btnReSubmit.style.display = 'none';
        const btnCancel = document.getElementById(`mes_ams_btn_cancel`);
        btnCancel.style.display = 'none';
        const inputNote = document.getElementById(`tr_mes_ams_note`);
        inputNote.style.display = 'none';
        const linkDocNo = document.getElementById('mes_ams_doc_no_gcrc');
        linkDocNo.style.display = 'none';

        const cbbType = document.getElementById(`mes_ams_type`);
        cbbType.disabled = '';
        const cbbFactory = document.getElementById(`mes_ams_factory`);
        cbbFactory.disabled = '';
        const cbbSystem = document.getElementById('mes_ams_system');
        cbbSystem.disabled = '';

       
        $('table input, table textarea').removeAttr('readonly');
        $('table input, table textarea').css({
            'border': '1px solid #ccc',
            'background-color': '#fff'
        });
        if (!requestNo) {
            $("#mes_ams_emp_no").text( sessionStorage.getItem("EMP_NO"));
            $("#mes_ams_emp_name").text( sessionStorage.getItem("EMP_NAME"));
            $("#mes_ams_email").text(sessionStorage.getItem("EMAIL"));
        }
        else {
            getProjectDetail(requestNo, type);
        }
    }
    else {
        alert("Link does not exist !");
        window.location.href = "../mes_ams";
        return;
    }

    $('#mes_ams_btn_add').click(function (event) {
        if (
            $("#mes_ams_type").val().trim() == '' ||
            $("#mes_ams_factory").val().trim() == '' ||
            $("#mes_ams_system").val().trim() == '' ||
            $("#mes_ams_project_name").val().trim() == '' ||
            $("#mes_ams_url_svn").val().trim() == '' ||
            $("#mes_ams_ip").val().trim() == '' ||
            $("#mes_ams_path_server").val().trim() == '' ||
            $("#mes_ams_coder").val().trim() == '' ||
            $("#mes_ams_tester").val().trim() == '') {
            swal({
                title: "Message",
                text: "Please input !",
                confirmButtonColor: "#EF5350",
                type: "error"
            });
            return false;
        }
        if (!requestNo) {

            mes_ams_insert_new_project();

        }
        else {
            mes_ams_project_sign(requestNo, 'RESUBMIT', '');
            mes_ams_insert_new_project();
        }

    });
    $('#mes_ams_btn_approve').click(function (event) {
        if (urlParams.has("sign")) {
            mes_ams_project_sign(requestNo, 'APPROVE', $("#mes_ams_note").val().trim())
        } else {
            alert("PENDING_APPROVAL IS NOT YOU!");
            window.location.href = "../mes_ams";
            return;
        }
    });
    $('#mes_ams_btn_cancel').click(function (event) {
        if (urlParams.has("sign")) {
            mes_ams_project_sign(requestNo, 'CANCEL', '')
        } else {
            alert("PENDING_APPROVAL IS NOT YOU!");
            window.location.href = "../mes_ams";
            return;
        }
    });
    $('#mes_ams_btn_reject').click(function (event) {
        if (urlParams.has("sign")) {
            mes_ams_project_sign(requestNo, 'REJECT', $("#mes_ams_note").val().trim())
        }
        else {
            alert("PENDING_APPROVAL IS NOT YOU!");
            window.location.href = "../mes_ams";
            return;
        }
    });
    $('#mes_ams_btn_resubmit').click(function (event) {
        if (urlParams.has("sign")) {
            let currentUrl = window.location.href;
            let newUrl = currentUrl.replace('&sign', '&add');
            window.location.href = newUrl;
        }

    });


});

function remove_old_add_new_table(divID, tableID) {
    try {
        // Remove old table

        let divChild = document.getElementById(tableID + '_wrapper');
        let divTable = document.getElementById(divID);
        divTable.removeChild(divChild);
        divChild.disabled = false;


        // ADD NEW TABLE
        var newTable = document.createElement("table");
        newTable.setAttribute('id', tableID);
        newTable.classList.add("table", "datatable-basic", "datatable-button-init-basic", "table-bordered", "table-striped", "table-hover");
        divTable.appendChild(newTable);
    }
    catch (error) {
    }
}
async function getInforUserAdd() {
    if (sessionStorage.getItem("EMP_NO") === null) {
        sessionStorage.setItem('DIRECT', 'MES_AMS');
        window.location.href = "../login.html";
    }
    data_input = {
        'IN_DB': mes_ams_in_db,
        'IN_SP': mes_ams_in_sp,
        'IN_EVENT': 'GET_EMPLOYEE_IT',
        'IN_DATA': `${sessionStorage.getItem("EMP_NO").padEnd(50, ' ')}`
    }

    console.log(data_input);
    await call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    for (var i = 0; i < dt.length; i++) {
                    const coder = document.getElementById('mes_ams_coder');
                    const option = document.createElement('option');
                    option.value = dt[i].EMP_NO;
                    option.text = dt[i].EMP_NO;
                    coder.add(option);

                    const tester = document.getElementById('mes_ams_tester');
                    const option1 = document.createElement('option');
                    option1.value = dt[i].EMP_NO;
                    option1.text = dt[i].EMP_NO;
                    tester.add(option1);
                    }
                    console.log(dt);
                }
            }
             else {
                  mes_ams_show_warning("WARMING", response.Message);
                return;
            }
        })
        .catch(error => {
            
             mes_ams_show_warning("WARMING", error);

             return;
        });
}

async function mes_ams_insert_new_project() {

    data_input = {
        'IN_DB': mes_ams_in_db,
        'IN_SP': mes_ams_in_sp,
        'IN_EVENT': 'ADD',
        'IN_DATA': `${$("#mes_ams_type").val().trim().padEnd(50, ' ')}${$("#mes_ams_factory").val().trim().padEnd(50, ' ')}${$("#mes_ams_system").val().trim().padEnd(50, ' ')}${$("#mes_ams_project_name").val().trim().padEnd(50, ' ')}${$("#mes_ams_url_svn").val().trim().padEnd(200, ' ')}${$("#mes_ams_ip").val().trim().padEnd(50, ' ')}${$("#mes_ams_path_server").val().trim().padEnd(200, ' ')}${$("#mes_ams_coder").val().trim().padEnd(50, ' ')}${$("#mes_ams_tester").val().trim().padEnd(50, ' ')}${sessionStorage.getItem("EMP_NO").padEnd(50, ' ')}${$("#mes_ams_description").val().trim().padEnd(50, ' ')}`
    }
    console.log(data_input);
    await call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                swal({
                    title: "Message",
                    text: "Add successful!",
                    confirmButtonColor: "#EF5350",
                    type: "success"
                }, function (willProceed) {
                    if (willProceed) {
                        window.location.href = "../mes_ams";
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
async function getProjectDetail(str_requestNo, str_type) {
    if (sessionStorage.getItem("EMP_NO") === null) {
        alert('Load login');
        sessionStorage.setItem('DIRECT', 'MES_AMS');
        window.location.href = "../login.html";
    }
    data_input = {
        'IN_DB': mes_ams_in_db,
        'IN_SP': mes_ams_in_sp,
        'IN_EVENT': 'PROJECT_DETAIL',
        'IN_DATA': `${str_requestNo.padEnd(50, ' ')}${str_type.padEnd(50, ' ')}${sessionStorage.getItem("EMP_NO").padEnd(50, ' ')}`
    }

    console.log(data_input);
    await call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    $("#mes_ams_emp_name").text(dt[0].CREATE_BY_NAME);
                    $("#mes_ams_doc_no").text(dt[0].DOC_NO);
                    $("#mes_ams_email").text(dt[0].EMAIL);
                    $("#mes_ams_emp_no").text(dt[0].CREATE_BY);
                    $("#mes_ams_type").val(dt[0].TYPE);
                    $("#mes_ams_factory").val(dt[0].FACTORY);
                    $("#mes_ams_system").val(dt[0].SYSTEM);
                    $("#mes_ams_project_name").val(dt[0].PROJECT_NAME);
                    $("#mes_ams_description").val(dt[0].DESCRIPTION);
                    $("#mes_ams_url_svn").val(dt[0].URL_SVN);
                    $("#mes_ams_path_server").val(dt[0].PATH_SERVER);
                    $("#mes_ams_ip").val(dt[0].IP_SERVER);

                    if (dt[0].FACTORY == 'F02')
                        $("#mes_ams_bu").text("BTS");
                    else
                        $("#mes_ams_bu").text("CBD");

                    for (let key in dt[0]) {
                        if (key.endsWith("STATUS")) {
                            if (dt[0][key] === "APPROVED") {
                                let role = key.replace("IT_", "").replace("_STATUS", "").toLowerCase();
                                let iconId = `mes_ams_${role}_status`;
                                let icon = document.getElementById(iconId);
                                if (icon) {
                                    icon.className = "el-icon-success icon-checkmark-circle";
                                    icon.textContent = dt[0][key];
                                }
                            }
                            else if (dt[0][key] === "WAITTING") {
                                let role = key.replace("IT_", "").replace("_STATUS", "").toLowerCase();
                                let iconId = `mes_ams_${role}_status`;
                                let icon = document.getElementById(iconId);
                                if (icon) {
                                    icon.className = "el-icon-warning  icon-spam";
                                    icon.textContent = dt[0][key];
                                }
                            }
                            else if (dt[0][key] === "REJECTED") {
                                let role = key.replace("IT_", "").replace("_STATUS", "").toLowerCase();
                                let iconId = `mes_ams_${role}_status`;
                                let icon = document.getElementById(iconId);
                                if (icon) {
                                    icon.className = "el-icon-error    icon-cancel-circle2";
                                    icon.textContent = dt[0][key];
                                }
                                if (str_type == "SIGN") {
                                    const btnapprove = document.getElementById(`mes_ams_btn_approve`);
                                    btnapprove.style.display = 'none';
                                    const btnreject = document.getElementById(`mes_ams_btn_reject`);
                                    btnreject.style.display = 'none';
                                    const inputNote = document.getElementById(`tr_mes_ams_note`);
                                    inputNote.style.display = "none";
                                    const btnReSubmit = document.getElementById(`mes_ams_btn_resubmit`);
                                    btnReSubmit.style.display = 'block';
                                    const btnCancel = document.getElementById(`mes_ams_btn_cancel`);
                                    btnCancel.style.display = 'block';
                                }
                            }
                            else {
                                let role = key.replace("IT_", "").replace("_STATUS", "").toLowerCase();
                                let iconId = `mes_ams_${role}_status`;
                                let icon = document.getElementById(iconId);
                                if (icon) {
                                    icon.className = "";
                                    icon.textContent = "";
                                }
                            }

                        }
                    }

                    $("#mes_ams_pm_name").text(dt[0].IT_PM);
                    $("#mes_ams_pm_note").text(dt[0].IT_PM_NOTE);
                    $("#mes_ams_pm_time_sign").text(dt[0].IT_PM_TIME_SIGN);

                    $("#mes_ams_coder_name").text(dt[0].IT_CODER);
                    $("#mes_ams_coder_note").text(dt[0].IT_CODER_NOTE);
                    $("#mes_ams_coder_time_sign").text(dt[0].IT_CODER_TIME_SIGN);

                    $("#mes_ams_tester_name").text(dt[0].IT_TESTER);
                    $("#mes_ams_tester_note").text(dt[0].IT_TESTER_NOTE);
                    $("#mes_ams_tester_time_sign").text(dt[0].IT_TESTER_TIME_SIGN);

                    $("#mes_ams_security_name").text(dt[0].IT_SECURITY);
                    $("#mes_ams_security_note").text(dt[0].IT_SECURITY_NOTE);
                    $("#mes_ams_security_time_sign").text(dt[0].IT_SECURITY_TIME_SIGN);

                    $("#mes_ams_manager_name").text(dt[0].IT_MANAGER);
                    $("#mes_ams_manager_note").text(dt[0].IT_MANAGER_NOTE);
                    $("#mes_ams_manager_time_sign").text(dt[0].IT_MANAGER_TIME_SIGN);

                    $("#mes_ams_monitoring_name").text(dt[0].IT_MONITORING);
                    $("#mes_ams_monitoring_note").text(dt[0].IT_MONITORING_NOTE);
                    $("#mes_ams_monitoring_time_sign").text(dt[0].IT_MONITORING_TIME_SIGN);


                    var newHref = "https://gcrc-cns.myfiinet.com/#/CMSlhDetail?requestNo=" + dt[0].PROJECT_NAME;
                    $("#mes_ams_doc_no_gcrc").text(dt[0].PROJECT_NAME);
                    $("#mes_ams_doc_no_gcrc").attr("href", newHref);


                    // $("#mes_ams_pmaccep_name").text(dt[0].PROJECT_NAME);
                    // $("#mes_ams_pmaccep_status").text(dt[0].PROJECT_NAME);
                    // $("#mes_ams_pmaccep_note").text(dt[0].PROJECT_NAME);
                    // $("#mes_ams_pmaccep_time_sign").text(dt[0].PROJECT_NAME);

                    console.log(dt);
                }
            }
            else if (response.Message.substring(0, 27).toUpperCase()  == "PENDING_APPROVAL IS NOT YOU") {
                alert(response.Message);
                let currentUrl = window.location.href;
                let newUrl = currentUrl.replace('&sign', '&view');
                window.location.href = newUrl;
                return;
            }
            else {
                alert(response.Message);
                window.location.href = "../mes_ams";
            }
        })
        .catch(error => {
            alert(error);
            window.location.href = "../mes_ams";
            return;

        });
}
function mes_ams_project_sign(str_requestNo, str_type, str_note) {
    data_input = {
        'IN_DB': mes_ams_in_db,
        'IN_SP': mes_ams_in_sp,
        'IN_EVENT': 'PROJECT_SIGN',
        'IN_DATA': `${str_requestNo.padEnd(50, ' ')}${str_type.padEnd(50, ' ')}${sessionStorage.getItem("EMP_NO").padEnd(50, ' ')}${str_note.padEnd(50, ' ')}`
    }
    console.log(data_input);
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                swal({
                    title: "Message",
                    text: "Sign successful!",
                    confirmButtonColor: "#EF5350",
                    type: "success"
                }, function (willProceed) {
                    if (willProceed) {
                        getProjectDetail(requestNo, 'SIGN');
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




async function show_datagrid_mes_ams(dt, id_table, script, div_table) {
    /*-----Begin Add thead-----*/

    thead = ' <table id="' + id_table.substring(1) + '"    class="table datatable-basic datatable-button-init-basic table-bordered table-striped table-hover"><thead><tr class="bg-primary">';
    $.each(dt[0], function (i, dt_thead) {
        if (i.trim().toUpperCase() == 'RADIO' || i.trim().toUpperCase() == 'CHECKBOX')
            thead += '<th></th>';
        else
            thead += '<th>' + i.toUpperCase() + '</th>';
    });
    if (dt.length == 0) {
        thead += '<th>MASSAGE</th>';
    }
    thead += '</tr></thead>';
    /*-----End Add thead------*/

    /*-----Begin Add tbody-----*/
    tbody = '<tbody>';
    $.each(dt, function (i, dt_tbody) {
        var addRedColor = false;
        var deleteReasonnull = false;
        if (dt_tbody['STATUS'] == 'NG') {
            tr = '<tr style="background-color:IndianRed";>';
        } else {
            tr = '<tr>';
        }
        $.each(dt_tbody, function (key, val_data) {
            if (key.trim().toUpperCase() == 'ACTION') {
                if (id_table == '#mes_ams_show_pending_matters') {
                    tr += '<td>' +
                        '<ul class="icons-list" style="text-align: center;">' +
                        '<li class="text-primary-600"><a href="#" class="your-trigger-class"  id="' + i + '" data-val="' + val_data + '" onclick="SignClick(\'' + val_data + '\')"><i id="icon' + i + '" class="icon-pencil7 " ></i> Sign</a></li>' +
                        '</ul>' +
                        '</td>';
                }
                else {
                    tr += '<td>' +
                        '<ul class="icons-list" style="text-align: center;">' +
                        '<li class="text-primary-600"><a href="#" class="your-trigger-class"  id="' + i + '" data-val="' + val_data + '" onclick="ViewClick(\'' + val_data + '\')"><i id="icon' + i + '" class=" icon-eye" > </i> View</a></li>' +
                        '</ul>' +
                        '</td>';
                }
            }
            else if (key.trim().toUpperCase() == 'CHECKBOX') {
                tr += '<td class="text-center">' +
                    '<input type="checkbox" data-val="' + val_data + '" name="action-checkbox">' +
                    '</td>';
            }
            else {
                tr += '<td>' + val_data + '</td>';
            }
        });

        if (deleteReasonnull) {
            tr = "";
        }
        else {
            tr += '</tr>'; // Đóng hàng
        }

        tbody += tr;
    });
    if (tbody == '<tbody>') {
        tbody += '<tr><td>NO DATA</td></tr>';;
    }
    else {
        tbody += '</tbody>' + script + ' </table>';
        /*-----End Add tbody-----*/
    }
    $(div_table).html(thead + tbody);
    $('.table').removeClass("datatable-button-init-basic");
}

function mes_ams_show_error(titile, text) {
    swal({
        title: titile,
        text: text,
        confirmButtonColor: "#EF5350",
        type: "error",
    });
}

function mes_ams_show_success(titile, text, reload) {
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

function mes_ams_show_warning(titile, text) {
    swal({
        title: titile,
        text: text,
        type: "warning",
        confirmButtonColor: "#2196F3",
    });
}