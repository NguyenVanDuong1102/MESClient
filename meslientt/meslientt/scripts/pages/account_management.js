const inDB = sessionStorage.getItem('DB_NAME');
let schema = inDB.toUpperCase().includes('SFC') ? 'AP' : 'MES1';
(schema === 'AP' && !inDB.includes('F02') && !inDB.includes('SFCHU')) ? schema = 'SFIS1' : schema = schema;
const inSP = schema + ".ACCOUNT_MANAGEMENT";

const empNo = sessionStorage.getItem('EMP_NO');
const ipClient = sessionStorage.getItem('IP_CLIENT');
const idMapping = {};
let uuid = '';
let accountConfirm = '';
const newUrl = 'http://10.220.15.54:8088/MESAPI/api/MES/APICallAPI'

const create_uuid = () => {
    let tempUrl = URL.createObjectURL(new Blob());
    let uuid = tempUrl.toString();
    URL.revokeObjectURL(tempUrl);
    return uuid.substring(uuid.lastIndexOf("/") + 1);
}

const append_uuid = () => {
    const mother = document.getElementById('account_management')
    const elementsWithID = mother.querySelectorAll('[id]');
    elementsWithID.forEach(element => {
        if (element !== mother && element.id != null) {
            const originalID = element.id;
            uuid = create_uuid();
            const newID = `${originalID}-${uuid}`;

            idMapping[originalID] = newID;
            element.id = newID;
        }
    });
}

const show_error = (titile, text) => {
    swal({
        title: titile,
        text: text,
        confirmButtonColor: "#EF5350",
        type: "error",
    });
}

const show_success = (title, text, reload = false) => {
    if (reload === true) {
        swal(
            {
                title: title,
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
    } else {
        swal({
            title: title,
            text: text,
            confirmButtonColor: "#66BB6A",
            type: "success",
        })
    }
}

const show_warning = (titile, text) => {
    swal({
        title: titile,
        text: text,
        type: "warning",
        confirmButtonColor: "#2196F3",
    });
}

const remove_old_add_new_table = (divID, tableID) => {
    try {
        // Remove old table
        let divChild = document.getElementById(tableID + '_wrapper');
        let divTable = document.getElementById(divID);
        if (divChild && divTable) {
            divTable.removeChild(divChild);
        }

        // ADD NEW TABLE
        let newTable = document.createElement("table");
        newTable.setAttribute('id', tableID);
        newTable.classList.add("table", "table-bordered", "table-striped", "table-hover");
        divTable.appendChild(newTable);
    } catch (error) {
        console.error("Error in remove_old_add_new_table:", error);
    }
}

const reload_page = async (isReset = false) => {
    if (isReset) {
        loadTabData('#account_management', 'account_management.html');
    } else {
        // $(`#${idMapping.table_waiting}`).html = '';
        // $(`#${idMapping.table_approval_his}`).html = '';
        await search_waiting_confirm_data();
    }
}

const show_ask_before_approve = (empNo) => {
    swal({
        title: `Confirm`,
        text: `Do you want to approve account ${empNo}`,
        type: "warning",
        showCancelButton: true,
        confirmButtonColor: "#2196F3",
        cancelButtonColor: "#d33",
        confirmButtonText: "Yes",
        cancelButtonText: "No",
    }, (willProceed) => {
        if (willProceed) {
            //Call function approve
        }
    })
};

const block_ui = (id = 'account_management', message = 'Waiting get data...') => {
    const loader = document.getElementById(id);
    $(loader).block({
        message: '<span class="text-semibold"><i class=" icon-spinner9 spinner"></i>&nbsp; ' + message + '</span>',
        overlayCSS: {
            backgroundColor: '#1B2024',
            opacity: 0.15,
            cursor: 'wait'
        },
        css: {
            border: 0,
            padding: 0,
            backgroundColor: 'none',
            color: '#ff3200',
            'font-size': '25px'
        }
    });
}

const unblock_ui = (id = 'account_management') => {
    const loader = document.getElementById(id);
    $(loader).unblock();
}

const draw_table = (dt, idTable, tableTitle = 'List accounts waiting confirm') => {
    /*-----Begin Add thead-----*/
    let thead = '<thead><tr class="bg-primary">';
    $.each(dt[0], function (i, dt_thead) {
        if (i.toUpperCase() === "MESSAGE") {
            thead = '<thead><tr class="bg-warning">';
            thead += '<th>' + i.toUpperCase() + '</th>';
        } else if (i.toUpperCase() === 'SELECT') {
            thead += `<th class="text-center">
                        <label class="checkbox-inline checkbox-right">
                            <div><span class="checked"><input type="checkbox" class="styled" id="choose_all_account-${uuid}"></span></div>
                            SELECT
                        </label>
                    </th>`;
            idMapping['choose_all_account'] = `choose_all_account-${uuid}`;
        } else {
            thead += '<th>' + i.toUpperCase() + '</th>';
        }
    });
    thead += '</tr></thead>';
    /*-----End Add thead------*/

    /*-----Begin Add tbody-----*/
    let tbody = '<tbody>';
    $.each(dt, function (i, dt_tbody) {
        tbody += '<tr>';
        $.each(dt_tbody, function (key, val_data) {
            switch (key.trim().toUpperCase()) {
                case 'ACTION':
                    tbody += '<td class="text-center">' +
                        '<ul class="icons-list">' +
                        '<li class="dropdown">' +
                        '<a href="#" class="dropdown-toggle" data-toggle="dropdown">' +
                        '<i class="icon-menu9"></i>' +
                        '</a>' +
                        '<ul class="dropdown-menu dropdown-menu-right">' +
                        '<li class="text-primary-600"><a href="#" data-val="' + val_data + '" data-toggle="modal" data-target="#user_manage_update_modal"><i class="icon-pencil7 text-primary-600"></i>Edit user</a></li>' +
                        '<li class="text-danger-600"><a href="#" data-val="' + val_data + '" data-toggle="modal" data-target="#user_manage_delete_modal"><i class="icon-trash text-danger-600"></i>Delete User</a></li>' +
                        '<li class="text-primary-600"><a href="#" data-val="' + val_data + '" data-toggle="modal" data-target="#user_manage_permission_modal"><i class="icon-folder-plus text-primary-600"></i>Edit permission</a></li>' +
                        '</ul>' +
                        '</li>' +
                        '</ul>' +
                        '</td>';
                    break;
                case 'SELECT':
                    tbody += `<td class="text-center">
                        <input type="checkbox" data-val="${val_data}" name="checkbox-${uuid}">
                        </td>`;
                    break;
                case 'APPROVAL':
                    tbody += `<td><a data-val="${val_data}" data-toggle="modal" data-target="#${idMapping.modal_note}" name="approval-${uuid}"><i class="icon-pencil text-success"></i></a></td>`;
                    break;
                case 'REJECT':
                    tbody += `<td><a data-val="${val_data}" data-toggle="modal" data-target="#${idMapping.modal_reject}" name="reject-${uuid}"><i class="icon-trash text-danger"></i></a></td>`;
                    break;
                case 'EMP_NO':
                    tbody += `<td><a href="#" data-val="${val_data}" data-toggle="modal" data-target="#${idMapping.modal_registration_info}">${val_data}</a></td>`
                    break;
                default:
                    tbody += '<td>' + val_data + '</td>';
                    break;
            }
        });
        tbody += '</tr>';
    });
    /*-----End Add tbody-----*/
    $(idTable).html(thead + tbody);

}

const search_waiting_confirm_data = async () => {
    const dataInput = {
        IN_DB: inDB,
        IN_SP: inSP,
        IN_EVENT: "SEARCH_WAITING_CONFIRM_DATA",
        IN_DATA: `${empNo.toString().padEnd(20, ' ')}`
    };
    try {
        block_ui();
        remove_old_add_new_table(idMapping.div_table, idMapping.table_waiting);
        const response = await call_api(dataInput);
        if (response.Message.substring(0, 2).toUpperCase() === "OK" && response.Code === "1") {
            let dataWaiting = RemoveNull(response.Data);
            let tableWaiting = document.getElementById(idMapping.table_waiting);
            if (dataWaiting.length === 0) {
                dataWaiting = [{MESSAGE: 'No account are waiting you confirm'}];
                draw_table(dataWaiting, tableWaiting);
            } else {
                draw_table(dataWaiting, tableWaiting);
                $(tableWaiting).DataTable({
                    autoWidth: false,
                    dom: '<"datatable-header"<"d-flex justify-content-between align-items-center"<"datatable-title text-center w-100">fl>><"datatable-scroll-wrap"t><"datatable-footer"ip>',
                    language: {
                        search: '<span>Filter:</span> _INPUT_',
                        lengthMenu: '<span>Show:</span> _MENU_',
                        paginate: {'first': 'First', 'last': 'Last', 'next': '&rarr;', 'previous': '&larr;'}
                    },
                    "bDestroy": true,
                    "initComplete": function (settings, json) {
                        $('.datatable-title').html(`<h4 class="card-title text-center text-bold">List accounts waiting confirm</h4>`);
                    }
                });
                // Add placeholder to the datatable filter option
                $('input[type=search]').attr('placeholder', 'Type to filter...');
                // Enable Select2 select for the length option
                $('.dataTables_length select').select2({
                    minimumResultsForSearch: Infinity,
                    width: 'auto'
                });
            }

        } else {
            show_error("Call API Fail", response.Message);
        }
    } catch (error) {
        console.error(error);
        show_error('Error', error);
    } finally {
        unblock_ui();
    }

}

const select_all = (checkStatus) => {
    let checkboxElements = document.getElementsByName(`checkbox-${uuid}`);
    checkboxElements.forEach(checkbox => {
        checkbox.checked = checkStatus;
    });
}

const get_list_emp = () => {
    const checkboxElements = document.getElementsByName(`checkbox-${uuid}`);
    let listEmp = [];
    checkboxElements.forEach(el => {
        if (el.checked === true) {
            listEmp.push(el.getAttribute('data-val'))
        }
    });
    return listEmp.length > 0 ? listEmp.toString() : null;
}

const clear_modal_info = () => {
    document.getElementById(idMapping.input_emp_no_i).value = 'No data';
    document.getElementById(idMapping.input_emp_name_i).value = 'No data';
    document.getElementById(idMapping.input_dpt_i).value = 'No data';
    document.getElementById(idMapping.input_email_i).value = 'No data';
    document.getElementById(idMapping.input_note_i).value = 'No data';

    let slPer = document.getElementById(idMapping.sl_permission_i);
    slPer.options.length = 0;

    let table = document.getElementById(idMapping.table_history);
    $(table).html('');

    let txtNote = document.getElementById(idMapping.txt_note);
    txtNote.value = '';
}

const get_account_info = async (empNo) => {
    if (empNo === null) {
        show_error('Cannot get information of this account');
        return;
    }
    const dataInput = {
        IN_DB: inDB,
        IN_SP: inSP,
        IN_EVENT: 'SEARCH_ACCOUNT_INFOR',
        IN_DATA: `${empNo.toString().padEnd(20, ' ')}`
    };
    try {
        const response = await call_api(dataInput);
        if (response.Message.substring(0, 2).toUpperCase() === "OK" && response.Code === "1") {
            let dataAcc = RemoveNull(response.Data);
            if (dataAcc.length === 0)
                show_error('Error', `Cannot get information of account: ${empNo}`);
            else {
                accountConfirm = dataAcc[0].EMP_NO;
                document.getElementById(idMapping.input_emp_no_i).value = dataAcc[0].EMP_NO;
                document.getElementById(idMapping.input_emp_name_i).value = dataAcc[0].EMP_NAME;
                document.getElementById(idMapping.input_dpt_i).value = dataAcc[0].DPT_NAME;
                document.getElementById(idMapping.input_email_i).value = dataAcc[0].EMAIL;
                document.getElementById(idMapping.input_note_i).value = dataAcc[0].NOTE;

                let slPer = document.getElementById(idMapping.sl_permission_i);
                slPer.options.length = 0;
                dataAcc.forEach((item) => {
                    let option = document.createElement("option");
                    option.value = item.MENU_NAME;
                    option.text = item.MENU_NAME;
                    slPer.appendChild(option);
                })
            }
        } else {
            accountConfirm = '';
            show_error("Error", response.Message);
        }
    } catch (error) {
        accountConfirm = '';
        console.error(error);
        show_error('Error', error);
    }
}

const draw_table_his = (dt, table) => {
    /*-----Begin Add thead-----*/
    let thead = '<thead><tr class="bg-primary">';
    $.each(dt[0], function (i, dt_thead) {
        thead += '<th>' + i.toUpperCase() + '</th>';
    });
    thead += '</tr></thead>';
    /*-----End Add thead------*/

    /*-----Begin Add tbody-----*/
    let tbody = '<tbody>';
    $.each(dt, function (i, dt_tbody) {
        tbody += '<tr>';
        $.each(dt_tbody, function (key, val_data) {
            switch (key.trim().toUpperCase()) {
                case 'NAME / EMAIL':
                    let empName = '';
                    let email = '';
                    if (val_data.includes('**')) {
                        empName = val_data.substring(0, val_data.indexOf('**'));
                        email = val_data.substring(val_data.indexOf('**') + 2);
                    } else {
                        empName = val_data.trim();
                        email = 'Unknown';
                    }
                    tbody += `<td>${empName} <br>${email}</td>`;
                    break;
                default:
                    tbody += '<td>' + val_data + '</td>';
                    break;
            }
        });
        tbody += '</tr>';
    });
    /*-----End Add tbody-----*/
    $(table).html(thead + tbody);
}

const get_confirmation_his = async (empNo) => {
    const dataInput = {
        IN_DB: inDB,
        IN_SP: inSP,
        IN_EVENT: 'SEARCH_CONFIRMATION_HIS',
        IN_DATA: `${empNo.toString().padEnd(20, ' ')}`
    };
    try {
        const response = await call_api(dataInput);
        if (response.Message.substring(0, 2).toUpperCase() === "OK" && response.Code === "1") {
            let dataHis = RemoveNull(response.Data);
            if (dataHis.length === 0)
                show_error('Error', `Cannot get confirmation history of account: ${empNo}`);
            else {
                let table = document.getElementById(idMapping.table_history)
                draw_table_his(dataHis, table);
            }
        } else {
            show_error("Call API Fail", response.Message);
        }
    } catch (error) {
        console.error(error);
        show_error('Error', error);
    }
}

const approve_account = async (listAccount, note, itEngineer) => {
    if (listAccount === null || listAccount === undefined) {
        show_error('Error', `Cannot approve account due to account is empty`);
        return;
    }

    const inData = `${empNo.toString().padEnd(20, ' ')}${listAccount.padEnd(200, ' ')}${ipClient.padEnd(20, ' ')}${note.padEnd(300, ' ')}${itEngineer.toString().padEnd(20, ' ')}`;
    const dataInput = {
        IN_DB: inDB,
        IN_SP: inSP,
        IN_EVENT: 'APPROVE_ACCOUNT',
        IN_DATA: inData
    };
    try {
        block_ui('account_management', 'Waiting approved account...');
        const response = await call_api(dataInput);
        if (response.Message.substring(0, 2).toUpperCase() === "OK" && response.Code === "1") {
            const mess = response.Message.substring(3);
            $(`#${idMapping.modal_note}`).modal('hide');
            $(`#${idMapping.modal_registration_info}`).modal('hide');
            show_success('Success', mess);
            reload_page();
        } else {
            show_error('Error', response.Message);
        }
    } catch (error) {
        console.error(error);
        show_error('Error', error);
    } finally {
        unblock_ui('account_management');
    }

}
const reject_account = async (listAccount, note) => {
    if (listAccount === null || listAccount === undefined) {
        show_error('Error', `Cannot REJECT account due to account is empty`);
    }
    const inData = `${empNo.toString().padEnd(20, ' ')}${listAccount.padEnd(200, ' ')}${ipClient.padEnd(20, ' ')}${note.padEnd(300, ' ')}`;
    const dataInput = {
        IN_DB: inDB,
        IN_SP: inSP,
        IN_EVENT: 'REJECT_ACCOUNT',
        IN_DATA: inData
    };
    try {
        //block_ui('modal_registration_info','Waiting approved account...');
        const response = await call_api(dataInput);
        if (response.Message.substring(0, 2).toUpperCase() === "OK" && response.Code === "1") {
            const mess = response.Message.substring(3);
            $(`#${idMapping.modal_reject}`).modal('hide');
            show_success('Success', mess);
        } else {
            show_error('Error', response.Message);
        }
    } catch (error) {
        console.error(error);
        show_error('Error', error);
    } finally {
        unblock_ui('modal_registration_info');
    }

}

const draw_table_list = (dt, table) => {
    /*-----Begin Add thead-----*/
    let thead = '<thead><tr class="bg-primary">';
    $.each(dt[0], function (i, dt_thead) {
        if (i.toUpperCase() === "MESSAGE") {
            thead = '<thead><tr class="bg-warning">';
            thead += '<th>' + i.toUpperCase() + '</th>';
        } else {
            thead += '<th>' + i.toUpperCase() + '</th>';
        }
    });
    thead += '</tr></thead>';
    /*-----End Add thead------*/

    /*-----Begin Add tbody-----*/
    let tbody = '<tbody>';
    $.each(dt, function (i, dt_tbody) {
        tbody += '<tr>';
        $.each(dt_tbody, function (key, val_data) {
            switch (key.trim().toUpperCase()) {
                case 'APPROVAL':
                    if (val_data === 'TRUE') {
                        tbody += `<td><i class=" icon-checkmark4 text-primary"></i></td>`;
                    } else {
                        tbody += '<td></td>';
                    }
                    break;
                case 'REJECT':
                    if (val_data === 'TRUE') {
                        tbody += `<td><i class=" icon-checkmark4 text-primary"></i></td>`;
                    } else {
                        tbody += '<td></td>';
                    }
                    break;
                case 'MESSAGE':

                    break;
                // case 'EMP_NO':
                //     tbody += `<td><a href="#" data-val="${val_data}" data-toggle="modal" data-target="#${idMapping.modal_registration_info}">${val_data}</a></td>`
                //     break;
                default:
                    tbody += '<td>' + val_data + '</td>';
                    break;
            }
        });
        tbody += '</tr>';
    });
    /*-----End Add tbody-----*/
    $(table).html(thead + tbody);
    $(table).DataTable({
        dom: '<"datatable-header"fBl><"datatable-scroll-wrap"t><"datatable-footer"ip>',
        language: {
            search: '<span>Filter:</span> _INPUT_',
            lengthMenu: '<span>Show:</span> _MENU_',
            paginate: {'first': 'First', 'last': 'Last', 'next': '&rarr;', 'previous': '&larr;'}
        },
        scrollCollapse: true,
        "bDestroy": true,
        buttons: {
            dom: {
                button: {
                    className: 'btn btn-default'
                }
            },
            buttons: [
                {extend: 'copy'},
                {extend: 'csv'},
                {extend: 'excel'},
                {extend: 'pdf'},
                {extend: 'print'}
            ]
        },
    });
    // Add placeholder to the datatable filter option
    $('input[type=search]').attr('placeholder', 'Type to filter...');
    // Enable Select2 select for the length option
    $('.dataTables_length select').select2({
        minimumResultsForSearch: Infinity,
        width: 'auto'
    });
}

const get_list_confirmed = async () => {
    const dataInput = {
        IN_DB: inDB,
        IN_SP: inSP,
        IN_EVENT: 'SEARCH_LIST_CONFIRMED',
        IN_DATA: `${empNo.toString().padEnd(20, ' ')}`
    };
    try {
        block_ui();
        const response = await call_api(dataInput);
        if (response.Message.substring(0, 2).toUpperCase() === "OK" && response.Code === "1") {
            let dt = RemoveNull(response.Data);
            if (dt.length === 0) {
                dt = [{MESSAGE: 'No data'}]
            }
            let table = document.getElementById(idMapping.table_list)
            draw_table_list(dt, table);

        } else {
            show_error("Call API Fail", response.Message);
        }
    } catch (error) {
        console.error(error);
        show_error('Error', error);
    } finally {
        unblock_ui();
    }
}

const api_call_api = async (data) => {
    const response = await fetch(newUrl, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
    });
    return response.json();
}

const remove_role_ams = async () => {
    const dataInput = {
        IN_DB: inDB,
        IN_SP: inSP,
        IN_EVENT: 'SEARCH_ACCOUNT_REMOVE',
        IN_DATA: `NO_NEED`
    };
    try {
        block_ui();
        const response = await call_api(dataInput);
        if (response.Message.substring(0, 2).toUpperCase() === "OK" && response.Code === "1") {
            let dt = RemoveNull(response.Data);
            if (dt.length === 0) {
                show_error('Error', 'No data');
            } else {
                for (let i = 0; i < dt.length; i++) {
                    const input = {
                        "IN_URL": "https://hc-apweb.cnsbg.efoxconn.com/WebService/AMSRequest/ActivityLog.ashx",
                        "IN_JSON": `{
                                        "UserID": "${dt[i].EMP_NO}",
                                        "UserLogon": "${dt[i].EMP_NO}",
                                        "AccountType": "SFC_VNFH_BTS",
                                        "ActivityType": "Remove",
                                        "ActivityContent": "${dt[i].DPT_NAME}",
                                        "ActivityDesc": "SFC20250415150753",
                                        "RequestType": "Change",
                                        "DirResource": "10.220.117.111"
                                    } `
                    }
                    const res = await api_call_api(input);
                }
            }

        } else {
            show_error("Call API Fail", response.Message);
        }
    } catch (error) {
        console.error(error);
        show_error('Error', error);
    } finally {
        unblock_ui();
    }
}

const show_window = (window = 'normal') => {
    let divTable = document.getElementById(idMapping.div_table);
    let divTableConfirm = document.getElementById(idMapping.div_table_confirmed);
    let divTableApprovalHis = document.getElementById(idMapping.div_table_approval_his);
    let trButton = document.getElementById(idMapping.div_confirm);
    let divButtonRegis = document.getElementById(idMapping.div_btn_registration_info);
    let divNote = document.getElementById(idMapping.div_note);
    let divIT1 = document.getElementById(idMapping.div_sl_it_1);
    let divIT2 = document.getElementById(idMapping.div_sl_it_2);

    switch (window) {
        case 'confirm':
            divTable.style.display = 'none';
            divTableConfirm.style.display = 'block';
            trButton.style.display = 'none';
            divTableApprovalHis.style.display = 'none';
            divNote.style.display = 'block';
            divButtonRegis.style.display = 'block';
            break;
        case 'approval_history':
            divTable.style.display = 'none';
            divTableConfirm.style.display = 'none';
            trButton.style.display = 'none';
            divTableApprovalHis.style.display = 'block';
            divNote.style.display = 'none';
            divButtonRegis.style.display = 'none';
            divIT1.style.display = 'none';
            divIT2.style.display = 'none';
            break;
        default:
            divTable.style.display = 'block';
            divTableConfirm.style.display = 'none';
            trButton.style.display = 'block';
            divTableApprovalHis.style.display = 'none';
            divNote.style.display = 'block';
            divButtonRegis.style.display = 'block';
            break;
    }
}

const draw_table_approval_history = (dt, table) => {
    /*-----Begin Add thead-----*/
    let thead = '<thead><tr class="bg-primary">';
    $.each(dt[0], function (i, dt_thead) {
        if (i.toUpperCase() === "MESSAGE") {
            thead = '<thead><tr class="bg-warning">';
            thead += '<th>' + i.toUpperCase() + '</th>';
        } else {
            thead += '<th>' + i.toUpperCase() + '</th>';
        }
    });
    thead += '</tr></thead>';
    /*-----End Add thead------*/

    /*-----Begin Add tbody-----*/
    let tbody = '<tbody>';
    $.each(dt, function (i, dt_tbody) {
        let empNo = dt_tbody.EMP_NO;
        tbody += '<tr>';
        $.each(dt_tbody, function (key, val_data) {
            switch (key.trim().toUpperCase()) {
                case 'DOC_NO':
                    tbody += `<td><a href="#" data-val="${empNo}" data-toggle="modal" data-target="#${idMapping.modal_registration_info}">${val_data}</a></td>`
                    break;
                default:
                    tbody += '<td>' + val_data + '</td>';
                    break;
            }
        });
        tbody += '</tr>';
    });
    /*-----End Add tbody-----*/
    $(table).html(thead + tbody);
}

const get_approval_history = async () => {
    const dataInput = {
        IN_DB: inDB,
        IN_SP: inSP,
        IN_EVENT: 'SEARCH_APPROVAL_HISTORY',
        IN_DATA: `${empNo.toString().padEnd(20, ' ')}`
    }
    try {
        block_ui();
        remove_old_add_new_table(idMapping.div_table_approval_his, idMapping.table_approval_his);
        const res = await call_api(dataInput);
        if (res.Message.startsWith('OK') && res.Code === '1') {
            let dt = RemoveNull(res.Data);
            const table = document.getElementById(idMapping.table_approval_his);
            if (dt.length === 0) {
                dt = [{MESSAGE: 'No Data'}];
                draw_table_approval_history(dt, table);
            }
            else {
                draw_table_approval_history(dt, table);
                $(table).DataTable({
                    dom: '<"datatable-header"fBl><"datatable-scroll-wrap"t><"datatable-footer"ip>',
                    language: {
                        search: '<span>Filter:</span> _INPUT_',
                        lengthMenu: '<span>Show:</span> _MENU_',
                        paginate: {'first': 'First', 'last': 'Last', 'next': '&rarr;', 'previous': '&larr;'}
                    },
                    scrollCollapse: true,
                    "bDestroy": true,
                    buttons: {
                        dom: {
                            button: {
                                className: 'btn btn-default'
                            }
                        },
                        buttons: [
                            {extend: 'copy'},
                            {extend: 'csv'},
                            {extend: 'excel'},
                            {extend: 'pdf'},
                            {extend: 'print'}
                        ]
                    },
                    order: [[0, 'desc']]
                });
                // Add placeholder to the datatable filter option
                $('input[type=search]').attr('placeholder', 'Type to filter...');
                // Enable Select2 select for the length option
                $('.dataTables_length select').select2({
                    minimumResultsForSearch: Infinity,
                    width: 'auto'
                });
            }
        } else {
            show_error('Error', res.Message);
        }
    } catch (error) {
        console.error(error);
        show_error('Error', error);
    } finally {
        unblock_ui();
    }
}

const get_it_engineer = async () => {
    const dataInput = {
        IN_DB: inDB,
        IN_SP: inSP,
        IN_EVENT: 'SEARCH_IT_ENGINEER',
        IN_DATA: `${empNo.toString().padEnd(20, ' ')}`
    }
    try {
        block_ui();
        const res = await call_api(dataInput);
        if (res.Message.startsWith('OK') && res.Code === '1') {
            if (res.Message === 'OK_IS_IT_MANAGER') {
                let dt = RemoveNull(res.Data);
                if (dt.length === 0) {
                    dt = [{EMP_NO: 'V1061831', EMP_NAME: '裴春孝'}];
                }
                let divIT1 = document.getElementById(idMapping.div_sl_it_1);
                let slIT1 = document.getElementById(idMapping.sl_it_1);
                let divIT2 = document.getElementById(idMapping.div_sl_it_2);
                let slIT2 = document.getElementById(idMapping.sl_it_2);
                dt.forEach(element => {
                    const option1 = document.createElement("option");
                    option1.value = element.EMP_NO;
                    option1.text = `${element.EMP_NO} - ${element.EMP_NAME}`;
                    slIT1.appendChild(option1);

                    const option2 = document.createElement("option");
                    option2.value = element.EMP_NO;
                    option2.text = `${element.EMP_NO} - ${element.EMP_NAME}`;
                    slIT2.appendChild(option2);
                })
                $(slIT1).select2({
                    minimumResultsForSearch: Infinity
                });
                $(slIT2).select2({
                    minimumResultsForSearch: Infinity
                });
                divIT1.style.display = 'block';
                divIT2.style.display = 'block';
            }
        } else {
            show_error('Error', res.Message);
        }
    } catch (error) {
        console.error(error);
        show_error('Error', error);
    } finally {
        unblock_ui();
    }
}

$(function () {
    (async () => {
        append_uuid();
        let btnConfirmedList = document.getElementById(idMapping.btn_confirmed_list);
        let btnWaitingList = document.getElementById(idMapping.btn_waiting_list);
        let btnApprovalHis = document.getElementById(idMapping.btn_approval_history);

        // btnConfirmedList.addEventListener('click', async () => {
        //     show_window('confirm');
        //     await get_list_confirmed();
        // });

        btnWaitingList.addEventListener('click', () => {
            show_window('waiting');
        });

        btnApprovalHis.addEventListener('click', async () => {
            show_window('approval_history');
            await get_approval_history();
        })

        await get_it_engineer();
        await search_waiting_confirm_data();

        const btnRefresh = document.getElementById(idMapping.btn_refresh);
        btnRefresh.addEventListener('click', () => {
            reload_page(true);
        })
        let selectAll = document.getElementById(idMapping.choose_all_account);
        if (selectAll) {
            selectAll.addEventListener('change', () => {
                select_all(selectAll.checked)
            })
        }

        //Modal input note
        const modalNote = document.getElementById(idMapping.modal_note);
        $(modalNote).on('show.bs.modal', (event) => {
            let txtNote = document.getElementById(idMapping.txt_note);
            txtNote.value = '';
            accountConfirm = $(event.relatedTarget).data('val') || get_list_emp();
        })
        $(modalNote).on('hidden.bs.modal', (event) => {
            accountConfirm = '';
        })

        const btnConfirmApprove = document.getElementById(idMapping.btn_confirm_approve);
        btnConfirmApprove.addEventListener('click', async () => {
            const txtNote = document.getElementById(idMapping.txt_note).value || '';

            const divIT = document.getElementById(idMapping.div_sl_it_1);
            const slIT = document.getElementById(idMapping.sl_it_1);
            if (divIT.style.display === 'block' && (slIT.value === null || slIT.value === '' || slIT.value === undefined)) {
                show_warning('Warning', 'Please choose the IT engineer!');
                return;
            }
            await approve_account(accountConfirm, txtNote, slIT.value);
        })
        const btnConfirmReject = document.getElementById(idMapping.btn_confirm_reject);
        btnConfirmReject.addEventListener('click', async () => {
            const txtNote = document.getElementById(idMapping.txt_note).value || '';
            await reject_account(accountConfirm, txtNote);

        })

        // Modal input reason reject
        let modalReject = document.getElementById(idMapping.modal_reject);
        $(modalReject).on('show.bs.modal', (event) => {
            let txtReason = document.getElementById(idMapping.txt_reason);
            txtReason.value = '';
            accountConfirm = $(event.relatedTarget).data('val') || get_list_emp();
        })
        $(modalReject).on('hidden.bs.modal', (event) => {
            accountConfirm = '';
        })

        const btnApproval = document.getElementById(idMapping.btn_approval);
        btnApproval.addEventListener('click', () => {
            get_list_emp() == null ? show_warning('Warning', 'Please select at least an account') : $(modalNote).modal('show');

        })

        const btnReject = document.getElementById(idMapping.btn_reject);
        btnReject.addEventListener('click', () => {
            get_list_emp() == null ? show_warning('Warning', 'Please select at least an account') : $(modalReject).modal('show');
        });

        //Handel event in modal registration info
        const modalInfo = document.getElementById(idMapping.modal_registration_info);
        $(modalInfo).on('show.bs.modal', async (event) => {
            clear_modal_info();
        });
        $(modalInfo).on('hide.bs.modal', (event) => {
            accountConfirm = '';
        })
        $(modalInfo).on('shown.bs.modal', async (event) => {
            block_ui(idMapping.form_account_infor);
            const empNo = $(event.relatedTarget).data('val');
            await get_account_info(empNo);
            await get_confirmation_his(empNo);
            unblock_ui(idMapping.form_account_infor);
        })

        const btnRejectInfo = document.getElementById(idMapping.btn_reject_i);
        btnRejectInfo.addEventListener('click', () => {
            const txtReason = document.getElementById(idMapping.txt_note_i);
            if (txtReason.value === null || txtReason.value === '') {
                show_warning('Warning', 'Please enter the reason');
            } else {
                reject_account(accountConfirm, txtReason);
            }
        })
        const btnApproveInfo = document.getElementById(idMapping.btn_approval_i);
        btnApproveInfo.addEventListener('click', async () => {
            let note = document.getElementById(idMapping.txt_note_i).value.trim() || '';

            const divIT = document.getElementById(idMapping.div_sl_it_2);
            const slIT = document.getElementById(idMapping.sl_it_2);
            if (divIT.style.display === 'block' && (slIT.value === null || slIT.value === '' || slIT.value === undefined)) {
                show_warning('Warning', 'Please choose the IT engineer!');
                return;
            }
            await approve_account(accountConfirm, note, slIT.value);
        })


    })();
})


