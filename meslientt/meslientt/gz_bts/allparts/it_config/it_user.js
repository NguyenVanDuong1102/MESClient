const in_db = sessionStorage.getItem("DB_NAME");
const in_sp = "MES1.IT_USER";
const menu_code = 'it_user';
const menu_path = 'gz_bts/allparts/it_config/it_user.html';
let it_user_rowid;
let list_insert_permission = new Array();
let list_delete_permission = new Array();
let showDiv = -2;
let selectedUser = new Array();
const script_input = '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';

$(function () {

    //#region ---------------- Begin: Get list user ----------------

    it_user_init_ui();

    it_user_get_list_user();

    $('#it_user_btn_refresh').click(function () {
        // it_user_reset_data_table();
        // it_user_get_list_user();
        loadTabData('#it_user', 'gz_bts/allparts/it_config/it_user.html');
    })

    //#endregion ---------------- End: Get list user ----------------


    //#region ---------------- Begin: Add new user ----------------

    $('#it_user_btnconfirm_1').click(function () {
        const emp_no = $('#it_user_emp_no').val().trim().toUpperCase();
        const emp_name = $('#it_user_emp_name').val().trim();
        const dpt_name = $('#it_user_dpt_name').val().trim();
        const password = $('#it_user_password').val().trim();
        const email = $('#it_user_email').val().trim();
        const login_emp = sessionStorage.getItem("EMP_NO").trim();
        const ip_client = sessionStorage.getItem("IP_CLIENT").trim();

        if (emp_no === '' || emp_name === '' || dpt_name === '' || password === '') {
            it_user_show_message("Error", "PLEASE ENTER FULL DATA.", "#EF5350", "error");
        }
        else {
            it_user_add_new_user(emp_no, emp_name, dpt_name, password, email, login_emp, ip_client);
        }
    });

    //#endregion ---------------- End: Add new user ----------------


    //#region ---------------- Begin: Edit user ----------------

    $('#it_user_data_table-update-modal').on('show.bs.modal', function (event) {
        it_user_rowid = $(event.relatedTarget).data('val');
        it_user_get_user_by_rowid(it_user_rowid);
    });

    $('#it_user_btnconfirm_2').click(function () {
        const emp_no = $('#it_user_emp_no_1').val().trim().toUpperCase();
        const emp_name = $('#it_user_emp_name_1').val().trim();
        const dpt_name = $('#it_user_dpt_name_1').val().trim();
        const password = $('#it_user_password_1').val().trim();
        const email = $('#it_user_email_1').val().trim();
        const floor = $('#it_user_floor').val().trim();
        const login_emp = sessionStorage.getItem("EMP_NO").trim();
        const ip_client = sessionStorage.getItem("IP_CLIENT").trim();

        if (emp_no === '' || emp_name === '' || dpt_name === '' || password === '') {
            it_user_show_message("Error", "PLEASE ENTER FULL DATA.", "#EF5350", "error");
        }
        else {
            it_user_edit_user(emp_no, emp_name, dpt_name, password, email, floor, login_emp, ip_client);
        }
    });

    //#endregion ---------------- End: Edit user ----------------


    //#region ---------------- Begin: Delete user ----------------

    $('#it_user_data_table-delete-modal').on('show.bs.modal', function (event) {
        it_user_rowid = $(event.relatedTarget).data('val');
    });

    $('#it_user_btnconfirm_3').click(function () {
        const login_emp = sessionStorage.getItem("EMP_NO").trim();
        const ip_client = sessionStorage.getItem("IP_CLIENT").trim();
        it_user_delete_user(it_user_rowid, login_emp, ip_client);
    });

    //#endregion ---------------- End: Delete user ----------------


    //#region ---------------- Begin: Copy permission ----------------

    $('#it_user_btnconfirm_4').click(function () {
        const source_user = $('#it_user_source_user').val().trim().toUpperCase();
        const target_user = $('#it_user_target_user').val().trim().toUpperCase();
        let permission_table = '';
        const login_emp = sessionStorage.getItem("EMP_NO").trim();
        const ip_client = sessionStorage.getItem("IP_CLIENT").trim();

        if ($('#it_user_rd_c_mes_privilege').prop("checked")) {
            permission_table = 'MES1.C_MES_PRIVILEGE';
        } else if ($('#it_user_rd_c_ap_config').prop("checked")) {
            permission_table = 'MES1.C_AP_CONFIG';
        }

        if (source_user === '' || target_user === '' || permission_table === '') {
            it_user_show_message("Error", "PLEASE ENTER FULL DATA.", "#EF5350", "error");
        }
        else {
            it_user_copy_permission(source_user, target_user, permission_table, login_emp, ip_client);
        }
    });

    //#endregion ---------------- End: Copy permission ----------------


    //#region ---------------- Begin: Edit permission ----------------

    $('#it_user_edit_permission_modal').on('show.bs.modal', function (event) {
        it_user_rowid = $(event.relatedTarget).data('val');
        const permission_table = 'MES1.C_MES_PRIVILEGE';
        it_user_get_list_permission(it_user_rowid, permission_table);
    });

    $('#user_manage_permission_modal').on('hide.bs.modal', function (event) {
		list_insert_permission = [];
		list_delete_permission = [];
	})

    $('#it_user_btnconfirm_5').click(function () {
        const login_emp = sessionStorage.getItem("EMP_NO").trim();
        const ip_client = sessionStorage.getItem("IP_CLIENT").trim();

        if (list_insert_permission.toString() === '' && list_delete_permission.toString() === '') {
            it_user_show_message("Error", "PLEASE ADD OR REMOVE A PERMISSION.", "#EF5350", "error");
        }
        else {
            it_user_edit_permission(it_user_rowid, login_emp, ip_client);
        }
    });

    //#endregion ---------------- End: Edit permission ----------------

    //When click icon Confirm new account
    // $("#it_user_btn_confirm_account").click(function () {
    //     showDiv = ~showDiv;
    //     showDiv === 1 ? it_user_seach_new_account() : it_user_refresh_page(menu_code, menu_path);
    // });

    $("#it_user_btn_approval").click(function () {
		it_user_approval();
	});

    // Click btn Reject
	$("#it_user_btn_reject").click(function () {
		selectedUser = it_user_get_selected();
		if (selectedUser.length === 0) {
			it_user_show_message("Warning", "Please select at least one account", "#2196F3", "warning");
		}
		else {
			$("#it_user_reject_modal").modal('toggle');
		}
	});

	// Click btn Confirm Reject
	$("#it_user_btn_confirm_reject").click(function () {
		it_user_reject();
	});
});

//#region ---------------- Begin: Get list user ----------------

function it_user_get_list_user() {
    const data_input = {
        'IN_DB': in_db,
        'IN_SP': in_sp,
        'IN_EVENT': 'GET_LIST_USER',
        'IN_DATA': '{}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                let dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    it_user_show_datagrid(dt, '#it_user_data_table', script_input);
                }
                else {
                    it_user_show_message("Error", "NO USER DATA", "#EF5350", "error")
                }
            } else {
                it_user_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            it_user_show_message("Call API Fail", error, "#EF5350", "error")
        });
}

function it_user_show_datagrid(dt, id_table, script) {
    /*-----Begin Add thead-----*/
    thead = '<thead><tr class="bg-primary">';
    $.each(dt[0], function (i, dt_thead) {
        if (i.trim().toUpperCase() == 'RADIO' || i.trim().toUpperCase() == 'CHECKBOX')
            thead += '<th></th>';
        else
            thead += '<th>' + i.toUpperCase() + '</th>';
    });
    thead += '</tr></thead>';
    /*-----End Add thead------*/

    /*-----Begin Add tbody-----*/
    tbody = '<tbody>';
    $.each(dt, function (i, dt_tbody) {
        tbody += '<tr>';
        $.each(dt_tbody, function (key, val_data) {
            if (key.trim().toUpperCase() == 'ACTION') {
                tbody += '<td class="text-center">' +
                    '<ul class="icons-list">' +
                    '<li class="dropdown">' +
                    '<a href="#" class="dropdown-toggle" data-toggle="dropdown">' +
                    '<i class="icon-menu9"></i>' +
                    '</a>' +
                    '<ul class="dropdown-menu dropdown-menu-left">' +
                    '<li class="text-primary-600"><a href="#" data-val="' + val_data + '" data-toggle="modal" data-target="#it_user_data_table-update-modal"><i class="icon-pencil7 text-primary-600"></i>Edit user</a></li>' +
                    '<li class="text-danger-600"><a href="#" data-val="' + val_data + '" data-toggle="modal" data-target="#it_user_data_table-delete-modal"><i class="icon-trash text-danger-600"></i>Delete user</a></li>' +
                    '<li class="text-primary-600"><a href="#" data-val="' + val_data + '" data-toggle="modal" data-target="#it_user_edit_permission_modal"><i class="icon-stack2 text-teal-800"></i>Edit permission</a></li>' +
                    '</ul>' +
                    '</li>' +
                    '</ul>' +
                    '</td>';
            }
            else if (key.trim().toUpperCase() == 'RADIO') {
                tbody += '<td class="text-center">' +
                    '<input type="radio" data-val="' + val_data + '" name="action-radio">' +
                    '</td>';
            }
            else if (key.trim().toUpperCase() == 'CHECKBOX') {
                tbody += '<td class="text-center">' +
                    '<input type="checkbox" data-val="' + val_data + '" name="action-checkbox">' +
                    '</td>';
            }
            else {
                tbody += '<td>' + val_data + '</td>';
            }
        });
        tbody += '</tr>';
    });
    tbody += '</tbody>' + script;
    /*-----End Add tbody-----*/
    $(id_table).html(thead + tbody);
    $('.table').removeClass("datatable-button-init-basic");
}

//#endregion ---------------- End: Get list user ----------------


//#region ---------------- Begin: Add new user ----------------

function it_user_add_new_user(emp_no, emp_name, dpt_name, password, email, login_emp, ip_client) {
    const data_input = {
        'IN_DB': in_db,
        'IN_SP': in_sp,
        'IN_EVENT': 'ADD_NEW_USER',
        'IN_DATA': '{"EMP_NO": "' + emp_no +
            '", "EMP_NAME": "' + emp_name +
            '", "DPT_NAME": "' + dpt_name +
            '", "EMP_PASSWORD": "' + password +
            '", "EMAIL": "' + email +
            '", "EDIT_EMP": "' + login_emp +
            '", "IP_CLIENT": "' + ip_client +
            '"}'
    }

    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                let dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    // it_user_reset_data_table();
                    // it_user_get_list_user();       
                    $('#it_user_add_new_user_modal').modal('hide');
                    it_user_show_message("SUCCESS", "ADD NEW USER SUCCESSFULLY.", "green", "success");
                    it_user_refresh_page(menu_code, menu_path);
                }
            } else {
                it_user_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            it_user_show_message("Call API Fail", error, "#EF5350", "error")
        });
}

//#endregion ---------------- End: Add new user ----------------


//#region ---------------- Begin: Edit user ----------------

function it_user_get_user_by_rowid(it_user_rowid) {
    const data_input = {
        'IN_DB': in_db,
        'IN_SP': in_sp,
        'IN_EVENT': 'GET_USER_BY_ROWID',
        'IN_DATA': '{"ROW_ID": "' + it_user_rowid + '"}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                let dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    $('#it_user_emp_no_1').val(dt[0].EMP_NO);
                    $('#it_user_emp_name_1').val(dt[0].EMP_NAME);
                    $('#it_user_dpt_name_1').val(dt[0].DPT_NAME);
                    $('#it_user_password_1').val(dt[0].EMP_PASSWORD);
                    $('#it_user_email_1').val(dt[0].EMAIL);
                    $('#it_user_floor').val(dt[0].FLOOR);
                }
                else {
                    it_user_show_message("Error", "NO USER DATA", "#EF5350", "error")
                }
            } else {
                it_user_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            it_user_show_message("Call API Fail", error, "#EF5350", "error")
        });
}

function it_user_edit_user(emp_no, emp_name, dpt_name, password, email, floor, login_emp, ip_client) {
    const data_input = {
        'IN_DB': in_db,
        'IN_SP': in_sp,
        'IN_EVENT': 'EDIT_USER',
        'IN_DATA': '{"ROW_ID": "' + it_user_rowid +
            '", "EMP_NO": "' + emp_no +
            '", "EMP_NAME": "' + emp_name +
            '", "DPT_NAME": "' + dpt_name +
            '", "EMP_PASSWORD": "' + password +
            '", "EMAIL": "' + email +
            '", "EDIT_EMP": "' + login_emp +
            '", "FLOOR": "' + floor +
            '", "IP_CLIENT": "' + ip_client +
            '"}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                let dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    // it_user_reset_data_table();
                    // it_user_get_list_user();
                    $('#it_user_data_table-update-modal').modal('hide');
                    it_user_show_message("SUCCESS", "EDIT USER SUCCESSFULLY.", "green", "success");
                    it_user_refresh_page(menu_code, menu_path);
                }
            } else {
                it_user_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            it_user_show_message("Call API Fail", error, "#EF5350", "error")
        });
}

//#endregion ---------------- End: Edit user ----------------


//#region ---------------- Begin: Delete user ----------------

function it_user_delete_user(it_user_rowid, login_emp, ip_client) {
    data_input = {
        'IN_DB': in_db,
        'IN_SP': in_sp,
        'IN_EVENT': 'DELETE_USER',
        'IN_DATA': '{"ROW_ID": "' + it_user_rowid +
            '", "EDIT_EMP": "' + login_emp +
            '", "IP_CLIENT": "' + ip_client +
            '"}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                let dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    // it_user_reset_data_table();
                    // it_user_get_list_user();                    
                    it_user_show_message("SUCCESS", "DELETE USER SUCCESSFULLY.", "green", "success");
                    it_user_refresh_page(menu_code, menu_path);
                }
            } else {
                it_user_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            it_user_show_message("Call API Fail", error, "#EF5350", "error")
        });
}

//#endregion ---------------- End: Delete user ----------------


//#region ---------------- Begin: Copy permission ----------------

function it_user_copy_permission(source_user, target_user, permission_table, login_emp, ip_client) {
    const data_input = {
        'IN_DB': in_db,
        'IN_SP': in_sp,
        'IN_EVENT': 'COPY_PERMISSION',
        'IN_DATA': '{"SOURCE_USER": "' + source_user +
            '", "TARGET_USER": "' + target_user +
            '", "PERMISSION_TABLE": "' + permission_table +
            '", "LOGIN_EMP": "' + login_emp +
            '", "IP_CLIENT": "' + ip_client +
            '"}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                let dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    it_user_show_message("SUCCESS", "COPY PERMISSION SUCCESSFULLY.", "green", "success");
                }
            } else {
                it_user_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            it_user_show_message("Call API Fail", error, "#EF5350", "error")
        });
}

//#endregion ---------------- End: Copy permission ----------------


//#region ---------------- Begin: Edit permission ----------------

function it_user_get_list_permission(it_user_rowid, permission_table) {
    list_insert_permission = [];
	list_delete_permission = [];
    const data_input = {
        'IN_DB': in_db,
        'IN_SP': in_sp,
        'IN_EVENT': 'GET_LIST_PERMISSION',
        'IN_DATA': '{"ROW_ID": "' + it_user_rowid + '", "PERMISSION_TABLE": "' + permission_table + '"}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                let dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    $('#it_user_div_permission_data_table').html('<table id="it_user_permission_data_table" class="table table-bordered"></table>');
                    it_user_show_datagrid_permission(dt, '#it_user_permission_data_table');

                    $('#it_user_permission_data_table')
                        .DataTable({
                            autoWidth: false,
                            dom: '<"datatable-header"fl><"datatable-scroll-wrap"t><"datatable-footer"ip>',
                            language: {
                                search: '<span>Filter:</span> _INPUT_',
                                lengthMenu: '<span>Show:</span> _MENU_',
                                paginate: { 'first': 'First', 'last': 'Last', 'next': '&rarr;', 'previous': '&larr;' }
                            },
                            "bDestroy": true,
                        });
                    $('input[type=search]').attr('placeholder', 'Type to filter...');
                    $('.dataTables_length select').select2({
                        minimumResultsForSearch: Infinity,
                        width: 'auto'
                    });
                }
                else {
                    it_user_show_message("Error", "NO DATA", "#EF5350", "error")
                }
            } else {
                it_user_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            it_user_show_message("Call API Fail", error, "#EF5350", "error")
        });
}

function it_user_show_datagrid_permission(dt, id_table) {
    /*-----Begin Add thead-----*/
    thead = '<thead><tr class="bg-primary">';
    $.each(dt[0], function (i, dt_thead) {
        thead += '<th>' + i.toUpperCase() + '</th>';
    });
    thead += '</tr></thead>';
    /*-----End Add thead------*/

    /*-----Begin Add tbody-----*/
    tbody = '<tbody>';
    $.each(dt, function (i, dt_tbody) {
        tbody += '<tr>';
        $.each(dt_tbody, function (key, val_data) {
            if (key == 'ACTION') {
                let type = val_data.substring(val_data.lastIndexOf('#') + 1).trim();
                let rowID = val_data.substring(0, val_data.lastIndexOf('#')).trim();
                if (type === 'CHECKED') {
                    list_insert_permission.push(rowID);
                    tbody += '<td class="text-center">' +
                        '<input type="checkbox" class="text-primary-600" id="' + rowID + '" checked onclick="it_user_click_checkbox(this)">' +
                        '</td>';
                }
                else {
                    list_delete_permission.push(rowID);
                    tbody += '<td class="text-center">' +
                        '<input type="checkbox" class="text-primary-600" id="' + rowID + '" unchecked onclick="it_user_click_checkbox(this)">' +
                        '</td>'
                }

            }
            else {
                tbody += '<td>' + val_data + '</td>';
            }
        });
        tbody += '</tr>';
    });
    tbody += '</tbody>';
    /*-----End Add tbody-----*/
    $(id_table).html(thead + tbody);
    //$('.table').removeClass("datatable-button-init-basic");
}

function it_user_click_checkbox(element) {
    if (element.checked === true) {
        if (list_delete_permission.includes(element.id)) {
            list_delete_permission = list_delete_permission.filter(item => item != element.id);
        }
        if (!list_insert_permission.includes(element.id)) {
            list_insert_permission.push(element.id);
        }
    }
    else {
        if (list_insert_permission.includes(element.id)) {
            list_insert_permission = list_insert_permission.filter(item => item != element.id);
        }
        if (!list_delete_permission.includes(element.id)) {
            list_delete_permission.push(element.id);
        }
    }
}

function it_user_edit_permission(it_user_rowid, login_emp, ip_client) {
    const data_input = {
        'IN_DB': in_db,
        'IN_SP': in_sp,
        'IN_EVENT': 'EDIT_PERMISSION',
        'IN_DATA': '{"ROWID": "' + it_user_rowid +
            '", "PERMISSION_INSERT": "' + list_insert_permission.toString() +
            '", "PERMISSION_DELETE": "' + list_delete_permission.toString() +
            '", "LOGIN_EMP": "' + login_emp +
            '", "IP_CLIENT": "' + ip_client +
            '"}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                let dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    list_insert_permission = [];
                    list_delete_permission = [];
                    // it_user_reset_data_table();
                    // it_user_get_list_user();
                    $('#it_user_edit_permission_modal').modal('hide');
                    it_user_show_message("SUCCESS", "EDIT PERMISSION SUCCESSFULLY.", "green", "success");
                    it_user_refresh_page(menu_code, menu_path);
                }
            } else {
                it_user_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            it_user_show_message("Call API Fail", error, "#EF5350", "error")
        });
}

//#endregion ---------------- End: Edit permission ----------------

function it_user_seach_new_account() {
    const data_input = {
        "IN_DB": in_db,
        "IN_SP": in_sp,
        "IN_EVENT": "GET_USER_CONFIRM",
        "IN_DATA": "{}"
    };
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                let dataNewAccount = RemoveNull(response.Data);
                if (dataNewAccount.length > 0) {
                    let tdConfirm = document.getElementById('it_user_td_confirm');
                    tdConfirm.style.display = 'block';
                    remove_old_add_new_table('it_user_div_data_table', 'it_user_data_table');
                    it_user_show_datagrid_new_account(dataNewAccount, '#it_user_data_table', script_input);
                }
                else {
                    it_user_show_message("Warning", "You don't have any account that needs to be confirmed!", "#2196F3", "warning");
                }
            }
            else {
                it_user_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            it_user_show_message("Call API fail", error, "#EF5350", "error")
            console.error(error);
        })
}

function it_user_show_datagrid_new_account(dt, id_table, script) {
    /*-----Begin Add thead-----*/
    thead = '<thead><tr class="bg-primary">';
    $.each(dt[0], function (i, dt_thead) {
        thead += '<th>' + i.toUpperCase() + '</th>';
    });
    thead += '</tr></thead>';
    /*-----End Add thead------*/

    /*-----Begin Add tbody-----*/
    tbody = '<tbody>';
    $.each(dt, function (i, dt_tbody) {
        tbody += '<tr>';
        $.each(dt_tbody, function (key, val_data) {
            if (key.trim().toUpperCase() == 'ACTION') {
                tbody += '<td class="text-center">' +
                    '<ul class="icons-list">' +
                    '<li class="dropdown">' +
                    '<a href="#" class="dropdown-toggle" data-toggle="dropdown">' +
                    '<i class="icon-menu9"></i>' +
                    '</a>' +
                    '<ul class="dropdown-menu dropdown-menu-left">' +
                    '<li class="text-primary-600"><a href="#" data-val="' + val_data + '" data-toggle="modal" data-target="#it_user_data_table-update-modal"><i class="icon-pencil7 text-primary-600"></i>Edit user</a></li>' +
                    '<li class="text-danger-600"><a href="#" data-val="' + val_data + '" data-toggle="modal" data-target="#it_user_data_table-delete-modal"><i class="icon-trash text-danger-600"></i>Delete user</a></li>' +
                    '<li class="text-primary-600"><a href="#" data-val="' + val_data + '" data-toggle="modal" data-target="#it_user_edit_permission_modal"><i class="icon-stack2 text-teal-800"></i>Edit permission</a></li>' +
                    '</ul>' +
                    '</li>' +
                    '</ul>' +
                    '</td>';
            }
            else if (key.trim().toUpperCase() == 'SELECT') {
                tbody += '<td class="text-center">' +
                    '<input type="checkbox" data-val="' + val_data + '" name="it_user_action_checkbox">' +
                    '</td>';
            }
            else {
                tbody += '<td>' + val_data + '</td>';
            }
        });
        tbody += '</tr>';
    });
    tbody += '</tbody>' + script;
    /*-----End Add tbody-----*/
    $(id_table).html(thead + tbody);
}

function it_user_get_selected() {
	let checkBox = document.getElementsByName('it_user_action_checkbox');
	let arrSelectedUser = new Array();
	checkBox.forEach(function (input) {
		if (input.checked) {
			arrSelectedUser.push(input.getAttribute('data-val'));
		}
	});
	return arrSelectedUser;
}

function it_user_approval() {
	selectedUser = it_user_get_selected();
	if (selectedUser.length === 0) {
        it_user_show_message("Warning", "Please select at least one account", "#2196F3", "warning");
	}
	else {
		const data_input = {
			"IN_DB": in_db,
			"IN_SP": in_sp,
			"IN_EVENT": "APPROVAL_ACCOUNT",
			"IN_DATA": "{'ACCOUNT': '" + selectedUser.toString() + "'," +
				"'EMP_NO': '" + sessionStorage.getItem('EMP_NO') + "'," +
				"'IP_CLIENT': '" + sessionStorage.getItem('IP_CLIENT') + "'" +
				"}"
		};
		call_api(data_input)
			.then(response => {
				if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                    it_user_show_message("Message", "Approval " + selectedUser.length + " account(s) success!", "green", "success");
					it_user_refresh_page(menu_code, menu_path);
				}
				else {
                    it_user_show_message("Warning", response.Message, "#2196F3", "warning");
					it_user_seach_new_account();
				}
			})
			.catch(error => {
				console.error(error);
				it_user_show_message("Error", error, "#EF5350", "error");
			})
	}
}

function it_user_reject() {
	let textReason = document.getElementById('it_user_text_reason');
    if(textReason.value === '' || textReason === undefined){
        it_user_show_message("Warning", "Please input reason before reject accounts", "#2196F3", "warning");
    }
    else{
        const data_input = {
            "IN_DB": in_db,
            "IN_SP": in_sp,
            "IN_EVENT": "REJECT_ACCOUNT",
            "IN_DATA": "{'ACCOUNT': '" + selectedUser.toString() + "'," +
                "'REASON': '" + textReason.value + "'," +
                "'EMP_NO': '" + sessionStorage.getItem('EMP_NO') + "'," +
                "'IP_CLIENT': '" + sessionStorage.getItem('IP_CLIENT') + "'" +
                "}"
        };
        call_api(data_input)
            .then(response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                    it_user_show_message("Message", "Reject " + selectedUser.length + " account(s) success!", "green", "success");
                    it_user_refresh_page(menu_code, menu_path);
                }
                else {
                    it_user_show_message("Warning", response.Message, "#2196F3", "warning");
                    it_user_seach_new_account();
                }
            })
            .catch(error => {
                console.error(error);
                it_user_show_message("Error", error, "#EF5350", "error");
            })
    }	
}

//#region ---------------- Begin: General functions ----------------

function it_user_show_message(title, text, color, type) {
    swal({
        title: title,
        text: text,
        confirmButtonColor: color,
        type: type
    });
}

function it_user_reset_data_table() {
    $('#it_user_div_data_table').html('<table id="it_user_data_table" class="table datatable-basic datatable-button-init-basic table-bordered table-striped table-hover"></table>');
}

function it_user_init_ui() {
    $('[data-popup=tooltip-custom]').tooltip({
        template: '<div class="tooltip"><div class="bg-teal"><div class="tooltip-arrow"></div><div class="tooltip-inner"></div></div></div>'
    });
}

function it_user_refresh_page(_menuCode, _menuPath) {
    //**!if page is opening modal, wait close modal before load tab data */
    const divMother = document.getElementById(_menuCode);
    let count = 0;
    let modals = divMother !== null ? divMother.querySelectorAll('div.modal') : count = 1;

    if (count === 0) {
        let timer = setInterval(() => {
            modals.forEach(element => {
                //**! modal has style.display = block is open */
                if (element.style.display === 'block') {
                    count++;
                }
            });
            if (count === 0) {
                clearInterval(timer);
                loadTabData('#' + _menuCode, _menuPath);
            }
        }, 500);
    }
    else {
        console.error('Cannot get elements from menu code!');
    }
}

function remove_old_add_new_table(divID, tableID) {
    try {
        // Remove old table
        let divChild = document.getElementById(tableID + '_wrapper');
        let divTable = document.getElementById(divID);
        divTable.removeChild(divChild);

        // ADD NEW TABLE
        let newTable = document.createElement("table");
        newTable.setAttribute('id', tableID);
        newTable.classList.add("table", "datatable-basic", "table-bordered", "table-striped", "table-hover", "datatable-button-init-basic");
        divTable.appendChild(newTable);
    }
    catch (error) {
    }
}

//#endregion ---------------- End: General functions ----------------