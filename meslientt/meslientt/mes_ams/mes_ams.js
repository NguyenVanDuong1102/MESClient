let mes_ams_in_db = "SFCTEST";
let mes_ams_in_sp = "AP.MES_AMS";
let script =
    '<script type="text/javascript" src="../assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
    '<script type="text/javascript" src="../assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
    '<script type="text/javascript" src="../assets/js/plugins/forms/selects/select2.min.js"></script>' +
    '<script type="text/javascript" src="../assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
    '<script type="text/javascript" src="../assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
    '<script type="text/javascript" src="../assets/js/pages/datatables_extension_buttons_init.js"></script>';
let script_select = '<script type="text/javascript" src="../assets/js/plugins/forms/selects/bootstrap_select.min.js"></script>' +
    '<script type="text/javascript" src="../assets/js/pages/form_bootstrap_select.js"></script>';


$(document).ready( function () {
   getInforUser();
   mes_ams_search_all_project();
   
    $(document).on("mousemove", function (event) {
        var now = new Date().getTime();
        sessionStorage.setItem('TIME_SESSION', now);
    });


    const btndata = document.getElementById(`mes_ams_btn_all_project`);
    btndata.style.backgroundColor = 'white';
    btndata.style.color = '#2196F3';
    const data = document.getElementById(`mes_ams_div_table_all_project`);
    data.style.display = 'block';
    const reason = document.getElementById(`mes_ams_div_table_my_project`);
    reason.style.display = 'none';
    const finish = document.getElementById(`mes_ams_div_table_signed_project`);
    finish.style.display = 'none';
    const total = document.getElementById(`mes_ams_div_table_pending_matters`);
    total.style.display = 'none';
    const total1 = document.getElementById(`mes_ams_div_table_project_completed`);
    total1.style.display = 'none';

    $("#mes_ams_btn_all_project").click(function (event) {
        event.preventDefault();
        const btndata = document.getElementById(`mes_ams_btn_all_project`);
        btndata.style.backgroundColor = 'white';
        btndata.style.color = '#2196F3';
        const btnreason = document.getElementById(`mes_ams_btn_my_project`);
        btnreason.style.backgroundColor = '#2196F3';
        btnreason.style.color = 'white';
        const btnfinish = document.getElementById(`mes_ams_btn_signed_project`);
        btnfinish.style.backgroundColor = '#2196F3';
        btnfinish.style.color = 'white';
        const data = document.getElementById(`mes_ams_div_table_all_project`);
        data.style.display = 'block';
        const reason = document.getElementById(`mes_ams_div_table_my_project`);
        reason.style.display = 'none';
        const finish = document.getElementById(`mes_ams_div_table_signed_project`);
        finish.style.display = 'none';
        const total = document.getElementById(`mes_ams_div_table_pending_matters`);
        total.style.display = 'none';
        const total1 = document.getElementById(`mes_ams_div_table_project_completed`);
        total1.style.display = 'none';
        mes_ams_search_all_project();
    });
    $("#mes_ams_btn_my_project").click(function (event) {
        event.preventDefault();
        const btndata = document.getElementById(`mes_ams_btn_all_project`);
        btndata.style.backgroundColor = '#2196F3';
        btndata.style.color = 'white';
        const btnreason = document.getElementById(`mes_ams_btn_my_project`);
        btnreason.style.backgroundColor = 'white';
        btnreason.style.color = '#2196F3';
        const btnfinish = document.getElementById(`mes_ams_btn_signed_project`);
        btnfinish.style.backgroundColor = '#2196F3';
        btnfinish.style.color = 'white';
        const data = document.getElementById(`mes_ams_div_table_all_project`);
        data.style.display = 'none';
        const reason = document.getElementById(`mes_ams_div_table_my_project`);
        reason.style.display = 'block';
        const finish = document.getElementById(`mes_ams_div_table_signed_project`);
        finish.style.display = 'none';
        const total = document.getElementById(`mes_ams_div_table_pending_matters`);
        total.style.display = 'none';
        const total1 = document.getElementById(`mes_ams_div_table_project_completed`);
        total1.style.display = 'none';
        mes_ams_search_my_project();
    });
    $("#mes_ams_btn_signed_project").click(function (event) {
        event.preventDefault();
        const btndata = document.getElementById(`mes_ams_btn_all_project`);
        btndata.style.backgroundColor = '#2196F3';
        btndata.style.color = 'white';
        const btnreason = document.getElementById(`mes_ams_btn_my_project`);
        btnreason.style.backgroundColor = '#2196F3';
        btnreason.style.color = 'white';
        const btnfinish = document.getElementById(`mes_ams_btn_signed_project`);
        btnfinish.style.backgroundColor = 'white';
        btnfinish.style.color = '#2196F3';
        const data = document.getElementById(`mes_ams_div_table_all_project`);
        data.style.display = 'none';
        const reason = document.getElementById(`mes_ams_div_table_my_project`);
        reason.style.display = 'none';
        const finish = document.getElementById(`mes_ams_div_table_signed_project`);
        finish.style.display = 'block';
        const total = document.getElementById(`mes_ams_div_table_pending_matters`);
        total.style.display = 'none';
        const total1 = document.getElementById(`mes_ams_div_table_project_completed`);
        total.style.display = 'none';
        
        mes_ams_search_signed_project();
    });
    $("#mes_ams_btn_pending_matters").click(function (event) {
        event.preventDefault();
        const btndata = document.getElementById(`mes_ams_btn_all_project`);
        btndata.style.backgroundColor = '#2196F3';
        btndata.style.color = 'white';
        const btnreason = document.getElementById(`mes_ams_btn_my_project`);
        btnreason.style.backgroundColor = '#2196F3';
        btnreason.style.color = 'white';
        const btnfinish = document.getElementById(`mes_ams_btn_signed_project`);
        btnfinish.style.backgroundColor = '#2196F3';
        btnfinish.style.color = 'white';
        const data = document.getElementById(`mes_ams_div_table_all_project`);
        data.style.display = 'none';
        const reason = document.getElementById(`mes_ams_div_table_my_project`);
        reason.style.display = 'none';
        const finish = document.getElementById(`mes_ams_div_table_signed_project`);
        finish.style.display = 'none';
        const total = document.getElementById(`mes_ams_div_table_pending_matters`);
        total.style.display = 'block';
        const total1 = document.getElementById(`mes_ams_div_table_project_completed`);
        total1.style.display = 'none';
        
        mes_ams_search_pending_matters();
    });
    $("#mes_ams_btn_project_completed").click(function (event) {
        event.preventDefault();
        const btndata = document.getElementById(`mes_ams_btn_all_project`);
        btndata.style.backgroundColor = '#2196F3';
        btndata.style.color = 'white';
        const btnreason = document.getElementById(`mes_ams_btn_my_project`);
        btnreason.style.backgroundColor = '#2196F3';
        btnreason.style.color = 'white';
        const btnfinish = document.getElementById(`mes_ams_btn_signed_project`);
        btnfinish.style.backgroundColor = '#2196F3';
        btnfinish.style.color = 'white';
        const data = document.getElementById(`mes_ams_div_table_all_project`);
        data.style.display = 'none';
        const reason = document.getElementById(`mes_ams_div_table_my_project`);
        reason.style.display = 'none';
        const finish = document.getElementById(`mes_ams_div_table_signed_project`);
        finish.style.display = 'none';
        const total = document.getElementById(`mes_ams_div_table_pending_matters`);
        total.style.display = 'none';
        const total1 = document.getElementById(`mes_ams_div_table_project_completed`);
        total1.style.display = 'block';
        
        mes_ams_search_project_completed();
    });

     $('#mes_ams_btn_add_project').click(function (event)
      {
         window.location.search = "?mes_ams_detail&add"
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

async function getInforUser() {
    if (sessionStorage.getItem("EMP_NO") === null) {
        sessionStorage.setItem('DIRECT', 'MES_AMS');
        window.location.href = "../login.html";
    }
    data_input = {
        'IN_DB': mes_ams_in_db,
        'IN_SP': mes_ams_in_sp,
        'IN_EVENT': 'GET_INFOR_USER',
        'IN_DATA': `${sessionStorage.getItem("EMP_NO").padEnd(50, ' ')}`
    }

    console.log(data_input);
    await call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                  
                    $("#mes_ams_emp_name").text(dt[0].EMP_NAME);
                    $("#mes_ams_last_login").text(dt[0].TIME);
                    $("#mes_ams_last_login_ip").text(dt[0].IP_CLIENT);
                    $("#mes_ams_emp_no").text(dt[0].EMP_NO);
                    $("#mes_ams_emp_roles").text(dt[0].EMP_ROLES);
                    $("#mes_ams_dpt_name").text(dt[0].DPT_NAME);
                    $("#mes_ams_floor").text(dt[0].FLOOR);
                    $("#mes_ams_email").text(dt[0].EMAIL);
                     const btnAdd = document.getElementById(`mes_ams_btn_add_project`);
                    if(dt[0].ADD_PRIVILEGE==0)
                    {
                       
                        btnAdd.style.pointerEvents = "none";  
                        btnAdd.style.opacity = "0.5";        
                        btnAdd.setAttribute("title", "Not allowed in this mode");
                    }
                    else
                    {
                        btnAdd.style.pointerEvents = "auto";
                        btnAdd.style.opacity = "1";
                        btnAdd.removeAttribute("title");

                    }

                    console.log(dt);
                }
            } else {
                alert(response.Message);
                 window.location.href = "/";
                return;
            }
        })
        .catch(error => {
            alert(response.Message);
                 window.location.href = "/";
                return;
        });
}

async function mes_ams_search_all_project() {
    data_input = {
        'IN_DB': mes_ams_in_db,
        'IN_SP': mes_ams_in_sp,
        'IN_EVENT': 'ALL_PROJECT',
        'IN_DATA': `ALL_PROJECT`
    }
    console.log(data_input);
   await call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                console.log(dt);
                show_datagrid_mes_ams(dt, '#mes_ams_show_all_project', script, '#mes_ams_div_table_all_project');
            } else {
                mes_ams_show_warning("Message", response.Message);
            }
        })
        .catch(error => {
            mes_ams_show_error("Call API Fail", error);
            console.error('Error during POST request:', error);
        });
}
async function mes_ams_search_my_project() {
    data_input = {
        'IN_DB': mes_ams_in_db,
        'IN_SP': mes_ams_in_sp,
        'IN_EVENT': 'MY_PROJECT',
        'IN_DATA': `${sessionStorage.getItem("EMP_NO").padEnd(50, ' ')}`
    }
    console.log(data_input);
   await call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                console.log(dt);
                show_datagrid_mes_ams(dt, '#mes_ams_show_my_project', script, '#mes_ams_div_table_my_project');
            } else {
                mes_ams_show_warning("Message", response.Message);
            }
        })
        .catch(error => {
            mes_ams_show_error("Call API Fail", error);
            console.error('Error during POST request:', error);
        });
}
async function mes_ams_search_signed_project() {
    data_input = {
        'IN_DB': mes_ams_in_db,
        'IN_SP': mes_ams_in_sp,
        'IN_EVENT': 'SIGNED_PROJECT',
        'IN_DATA': `${sessionStorage.getItem("EMP_NO").padEnd(50, ' ')}`
    }
    console.log(data_input);
   await call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                console.log(dt);
                show_datagrid_mes_ams(dt, '#mes_ams_show_signed_project', script, '#mes_ams_div_table_signed_project');
            } else {
                mes_ams_show_warning("Message", response.Message);
            }
        })
        .catch(error => {
            mes_ams_show_error("Call API Fail", error);
            console.error('Error during POST request:', error);
        });
}
async function mes_ams_search_pending_matters() {
    data_input = {
        'IN_DB': mes_ams_in_db,
        'IN_SP': mes_ams_in_sp,
        'IN_EVENT': 'PENDING_MATTERS',
        'IN_DATA': `${sessionStorage.getItem("EMP_NO").padEnd(50, ' ')}`
    }
    console.log(data_input);
   await call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                console.log(dt);
                show_datagrid_mes_ams(dt, '#mes_ams_show_pending_matters', script, '#mes_ams_div_table_pending_matters');
            } else {
                mes_ams_show_warning("Message", response.Message);
            }
        })
        .catch(error => {
            mes_ams_show_error("Call API Fail", error);
            console.error('Error during POST request:', error);
        });
}
async function mes_ams_search_project_completed() {
    data_input = {
        'IN_DB': mes_ams_in_db,
        'IN_SP': mes_ams_in_sp,
        'IN_EVENT': 'PROJECT_COMPLETED',
        'IN_DATA': `PROJECT_COMPLETED`
    }
    console.log(data_input);
  await  call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                console.log(dt);
                show_datagrid_mes_ams(dt, '#mes_ams_show_project_completed', script, '#mes_ams_div_table_project_completed');
            } else {
                mes_ams_show_warning("Message", response.Message);
            }
        })
        .catch(error => {
            mes_ams_show_error("Call API Fail", error);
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
function ViewClick(ID) {
    console.log(ID);
    window.location.search = "?mes_ams_detail&view&requestNo=" + ID;
}

function SignClick(ID) {
    console.log(ID);
    window.location.search = "?mes_ams_detail&sign&requestNo=" + ID;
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