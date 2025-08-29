in_db = sessionStorage.getItem('DB_NAME');
sessionStorage.removeItem('DB_NAME');
// if reloaded, in_db will be null so need to choose system again
if (in_db === null || in_db === undefined) {
    window.location.href = 'login.html';
}
let schema;
in_db.toUpperCase().includes('SFC') ? schema = 'AP' : schema = 'MES1';
(schema === 'AP' && !in_db.includes('F02') && !in_db.includes('SFCHU')) ? schema = 'SFIS1' : schema = schema;
in_sp = schema + ".LOGIN_REGISTRATION";

let ipClient;
const urlService = apiUrl.replace('MES/CallAPI', 'Service/CallService');
const urlHRSystem = "https://10.220.7.194/webservice/personal/ElistQuery.asmx/ByUserID";

let managerInfo = {
    EMP_NO: '',
    EMAIL: '',
}
$(function () {
    $('#select_permission').select2({
        minimumResultsForSearch: Infinity,
        dropdownCssClass: 'border-teal border-lg',
    });
    $('#select_dept').select2({
        minimumResultsForSearch: Infinity,
        dropdownCssClass: 'border-teal border-lg',
    });

    (async () => {
        try {
            block_form('form_block', 'Loading data...');
            await get_ip_client();
            await get_all_dept();
        } catch (error) {
            show_error(error);
            console.error(error)
        } finally {
            $('#form_block').unblock();
        }
    })();


    // Validate input
    $("#validate_form").validate({
        ignore: 'input[type=hidden], .select2-search__field', // ignore hidden fields
        errorClass: 'validation-error-label',
        successClass: 'validation-valid-label',
        highlight: function (element, errorClass) {
            $(element).removeClass(errorClass);
        },
        unhighlight: function (element, errorClass) {
            $(element).removeClass(errorClass);
        },

        // Different components require proper error label placement
        errorPlacement: function (error, element) {

            // Styled checkboxes, radios, bootstrap switch
            if (element.parents('div').hasClass("checker") || element.parents('div').hasClass("choice") || element.parent().hasClass('bootstrap-switch-container')) {
                if (element.parents('label').hasClass('checkbox-inline') || element.parents('label').hasClass('radio-inline')) {
                    error.appendTo(element.parent().parent().parent().parent());
                } else {
                    error.appendTo(element.parent().parent().parent().parent().parent());
                }
            }

            // Unstyled checkboxes, radios
            else if (element.parents('div').hasClass('checkbox') || element.parents('div').hasClass('radio')) {
                error.appendTo(element.parent().parent().parent());
            }

            // Input with icons and Select2
            else if (element.parents('div').hasClass('has-feedback') || element.hasClass('select2-hidden-accessible')) {
                error.appendTo(element.parent());
            }

            // Inline checkboxes, radios
            else if (element.parents('label').hasClass('checkbox-inline') || element.parents('label').hasClass('radio-inline')) {
                error.appendTo(element.parent().parent());
            }

            // Input group, styled file input
            else if (element.parent().hasClass('uploader') || element.parents().hasClass('input-group')) {
                error.appendTo(element.parent().parent());
            } else {
                error.insertAfter(element);
            }
        },
        validClass: "validation-valid-label",
        success: function (label) {
            label.addClass("validation-valid-label").text("Successfully")
        },
        rules: {
            "account": {
                minlength: 0,
                maxlength: 10,
            },
            "text": {
                maxlength: 50,
                minlength: 0
            },
            "password": {
                maxlength: 100,
                validatePass: true
            },
            "re_password": {
                maxlength: 100,
                equalTo: "#input_create_password",
                validatePass: true
            },
            "email": {
                maxlength: 500,
                validateEmail: true
            },           
        }
    });

    $.validator.addMethod("validatePass", function (value, element) {
        return this.optional(element) || /^(?=.*[0-9])(?=.*[!@#$%^&*(),.?:{}|<>])(?=.*[a-z])(?=.*[A-Z]).{8,100}$/.test(value);
    }, "Password must contain at least 8 digits and 12 digits for important equipment, have both uppercase and lowercase letters, at least one digit (for example, 0-9) and at least one special character (for example! $%^8*0_+|~)");

    $.validator.addMethod("validateEmail", function () {
        let mailAddress = document.getElementById('input_email').value;
        const postfixMail = mailAddress.substr(mailAddress.lastIndexOf("@"));
        return (postfixMail === '@foxconn.com' || postfixMail === '@fii-foxconn.com' || postfixMail === '@mail.foxconn.com') && mailAddress.length > postfixMail.length;
    }, "Your email address is not allowed");

    $('#select_dept').on('change', async function () {
        const dept = $('#select_dept').val();
        if (dept !== '' && dept !== undefined && dept !== null) {
            await load_permission(dept);
        }
    })

    $("#btn_submit").click(async function () {
        if (check_input_data()) {
            await create_account();
        }
    });

    // After user enter EMP ID
    try {
        let inputEmpID = document.getElementById('input_emp_id');
        inputEmpID.addEventListener('blur', async () => {
            if (inputEmpID.value.trim() !== '') {
                disable_input();
                clear_data_input();
                const empNo = inputEmpID.value.trim();
                await get_all_dept();

                // Check existed
                if (!await check_existed_account(empNo)) {
                    return;
                }
                block_form('form_block', 'Waiting validate Emp ID...');
                //call API to check emp id
                const reCheckHR = await check_by_hr_data(empNo);
                if (reCheckHR.STATUS === 1) {
                    const reRegis = await isRegistered(empNo);
                    if (reRegis.STATUS === 1 && reRegis.MESSAGE !== '') {
                        show_elements(reRegis.MESSAGE)
                        if (reRegis.MESSAGE === 'WAIT') {
                            delete_label_error();
                            disable_input(true);
                            await get_account_info(empNo);
                            await get_confirmation_his(empNo);
                        }
                        else  if(reRegis.MESSAGE === 'RESUBMIT'){
                            delete_label_error();
                            disable_input(false);
                            await get_account_info(empNo);
                            await get_confirmation_his(empNo);
                        }
                        // If is first time register, get data of user's manager
                        else {
                            const arrManager = reCheckHR.LIST_MANAGER.split(';');

                            // Get data of Manager, if first manager doesn't have data, get data of second
                            for (let i = 0; i < arrManager.length || i === 2; i++) {
                                managerInfo.EMP_NO = arrManager[i].trim();
                                let reGetManager = await get_data_manager(managerInfo.EMP_NO);
                                if (reGetManager.STATUS === 1 && reGetManager.MESSAGE === 'OK') {
                                    managerInfo.NAME = reGetManager.DATA.NAME;
                                    managerInfo.EMAIL = reGetManager.DATA.EMAIL;
                                    break;
                                } else if (reGetManager.STATUS === 0 && i === 1) {
                                    show_error('Error', reGetManager.MESSAGE);
                                    break;
                                }
                            }
                        }
                    } else {
                        show_elements('ERROR');
                        show_error('Error', reRegis.MESSAGE);
                    }

                } else {
                    show_error('Error', reCheckHR.MESSAGE);
                    const errorLabel = document.getElementById('input_emp_id-error');
                    if (errorLabel) {
                        errorLabel.classList.remove('validation-valid-label');
                        errorLabel.textContent = reCheckHR.MESSAGE;
                    }
                    document.getElementById('div_btn_1').style.display = 'block';
                    document.getElementById('btn_submit').disabled = true;
                    document.getElementById('div_btn_2').style.display = 'none';
                    document.getElementById('div_table_his').style.display = 'none';
                }
                $('#form_block').unblock();
            }
        })
    } catch (error) {
        $('#form_block').unblock();
        show_error('Error', error);
        console.error(error);
    }

    let btnResubmit = document.getElementById('btn_resubmit');
    btnResubmit.addEventListener('click', async function () {
        if (check_input_data(true)) {
            await resubmit();
        }
    })

    const btnCancel = document.getElementById('btn_cancel');
    btnCancel.addEventListener('click', async function () {
        if(check_input_data(true)) {
            await cancel_register();
        }
    })
});

async function load_permission(dept) {
    block_form('form_block', 'Loading data...');
    let data_input = {
        "IN_DB": in_db,
        "IN_SP": in_sp,
        "IN_EVENT": "SEARCH",
        "IN_DATA": "{'ACTION': 'SEARCH_PERMISSION'," +
            "'DEPARTMENT': '" + dept + "'" +
            "}"
    };
    try {
        const response = await call_api(data_input)
        if (response.Message.substring(0, 2).toUpperCase() === 'OK' && response.Code === '1') {
            let dataPermission = RemoveNull(response.Data);
            if (dataPermission.length > 0) {
                let slPermission = document.getElementById('select_permission');
                slPermission.options.length = 0;
                const option = document.createElement("option");
                option.textContent = 'Select Permission';
                option.value = '';
                slPermission.appendChild(option);
                dataPermission.forEach(element => {
                    let option = document.createElement("option");
                    option.textContent = element.MENU_CODE;
                    option.value = element.MENU_CODE;
                    slPermission.appendChild(option);
                })
                $('#select_permission').select2({
                    minimumResultsForSearch: Infinity,
                    dropdownCssClass: 'border-teal border-lg',
                });
            } else {
                const notification = dept + ' department does not have any permission on the system, please call IT help!';
                show_warning('Warning', notification);
            }
        } else {
            show_error('Error', response.Message);
        }
    } catch (error) {
        show_error('Exception', error);
        console.error(error);
    } finally {
        $('#form_block').unblock();
    }
}

async function create_account() {
    try {
        block_form('form_block', 'Waiting create account...');
        const data_input = {
            "IN_DB": in_db,
            "IN_SP": in_sp,
            "IN_EVENT": "CREATE_ACCOUNT",
            "IN_DATA": "{'EMP_NO': '" + $('#input_emp_id').val().trim() + "'," +
                "'PASSWORD': '" + $('#input_confirm_password').val().trim() + "'," +
                "'EMP_NAME': '" + $('#input_full_name').val().trim() + "'," +
                "'EMAIL': '" + $('#input_email').val().trim() + "'," +
                "'DEPARTMENT': '" + $('#select_dept').val() + "'," +
                "'PERMISSION': '" + $("#select_permission").val() + "'," +
                "'IP_CLIENT': '" + ipClient + "'," +
                "'ID_MANAGER': '" + managerInfo.EMP_NO + "'," +
                "'EMAIL_MANAGER': '" + managerInfo.EMAIL + "'," +
                "'NAME_MANAGER': '" + managerInfo.NAME + "'," +
                "'NOTE': '" + $('#input_note').val().trim() + "'" +
                "}"
        };
        const response = await call_api(data_input);
        if (response.Message.substring(0, 2).toUpperCase() === 'OK' && response.Code === '1') {
            const notification = "Account " + $('#input_emp_id').val().trim() + " has been registered successfully!\nWaiting your manager (" + managerInfo.EMP_NO + ") approve";
            show_success('Message', notification, true);
        } else {
            show_error("Error", response.Message);
        }
    } catch (error) {
        show_error("Exception", error);
        console.error(error);
    } finally {
        $('#form_block').unblock();
    }
}

async function get_ip_client() {
    try {
        const response = await call_api_new('', '', 'GET_IP', '');
        if (response.Code === '1') {
            ipClient = response.Message;
        } else {
            show_error("Error", response.Message);
        }
    } catch (error) {
        show_error("Exception", error);
        console.error(error);
    }
}

function show_error(title, text) {
    swal({
        title: title,
        text: text,
        confirmButtonColor: "#EF5350",
        type: "error"
    });
}

function show_success(title, text, reload = false) {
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
                    window.location.href = 'login.html';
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

function show_warning(title, text) {
    swal({
        title: title,
        text: text,
        type: "warning",
        confirmButtonColor: "#2196F3",
    });
}

function block_form(formID, message = 'Waiting load data...') {
    $('#' + formID).block({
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
            color: '#ffff92'
        }
    });
}

async function check_by_hr_data(empNo) {
    let inputFullName = document.getElementById('input_full_name');
    inputFullName.removeAttribute('disabled');
    //inputFullName.focus();
    inputFullName.value = '';
    let inputEmail = document.getElementById('input_email');
    inputEmail.removeAttribute('disabled');
    //inputEmail.focus();
    inputEmail.value = '';

    const dataInput = {
        "URL": urlHRSystem,
        "CONTENT_TYPE": "FORM_URLENCODED",
        "XML_NODE_NAME": "NewDataSet",
        "IN_DATA": "{'COMPANYNAME': 'foxconn'," +
            "'EMPLOYEEID': '" + empNo +
            "'}"
    };
    let result = {
        STATUS: 0,
        MESSAGE: `This account doesn't exist in HR system`,
        LIST_MANAGER: ''
    };
    try {
        const response = await call_web_service(dataInput, urlService);
        if (response.Message.toUpperCase().startsWith('OK') && response.Code === '1') {
            const dataEmp = RemoveNull(response.Data);
            if (dataEmp.length > 0) {
                if (!is_leave(dataEmp[0].LEAVEDAY)) {
                    result.STATUS = 1;
                    result.MESSAGE = 'OK';
                    result.LIST_MANAGER = dataEmp[0].SITE_ALL_MANAGERS
                    if (dataEmp[0].USER_NAME !== undefined && dataEmp[0].USER_NAME !== '') {
                        inputFullName.focus();
                        inputFullName.value = dataEmp[0].USER_NAME.trim();
                        inputFullName.disabled = 'true';
                    } else {
                        inputFullName.value = '';
                        let errorLabel = document.getElementById(`${inputFullName.id}-error`);
                        if (errorLabel) {
                            errorLabel.classList.remove('validation-valid-label');
                            errorLabel.textContent = `This field is required`;
                        }
                    }

                    if (dataEmp[0].EMAIL !== undefined && dataEmp[0].EMAIL !== '') {
                        inputEmail.focus();
                        inputEmail.value = dataEmp[0].EMAIL.trim();
                        inputEmail.disabled = 'true';
                    } else {
                        inputEmail.value = '';
                        let errorLabel = document.getElementById(`${inputEmail.id}-error`);
                        if (errorLabel) {
                            errorLabel.classList.remove('validation-valid-label');
                            errorLabel.textContent = `This field is required`;
                        }
                    }
                } else {
                    result.MESSAGE = `This account has been left at ${dataEmp[0].LEAVEDAY}`;
                }
            }
        } else {
            //inputEmail.blur();
            result.MESSAGE = response.Message;
            console.error(`Get HR data fail: ${response.Message}`);
        }
    } catch (error) {
        //inputEmail.blur();
        result.MESSAGE = error;
        console.error(`Get HR data fail: ${error}`);
    }
    return result;
}

async function call_web_service(inData, url) {
    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(inData)
        });
        return response.json();
    } catch (error) {
        console.error(error);
    }
}

function is_leave(leaveDay) {
    const dateCompare = new Date(leaveDay.replace(/\//g, '-'));
    const currentDate = new Date();
    return dateCompare <= currentDate;
}

async function get_account_info(empNo) {
    if (empNo === null) {
        show_error('Cannot get information of this account');
        return;
    }
    const dataInput = {
        IN_DB: in_db,
        IN_SP: in_sp,
        IN_EVENT: 'SEARCH_ACCOUNT_INFOR',
        IN_DATA: "{'EMP_NO': '" + empNo + "'" +
            "}"
    };
    try {
        const response = await call_api(dataInput);
        if (response.Message.substring(0, 2).toUpperCase() === "OK" && response.Code === "1") {
            let dataAcc = RemoveNull(response.Data);
            if (dataAcc.length === 0)
                show_error('Error', `Cannot get information of account: ${empNo}`);
            else {
                let inputEmpID = document.getElementById('input_emp_id');
                let inputName = document.getElementById('input_full_name');
                let inputPass = document.getElementById('input_create_password');
                let inputConfirmPass = document.getElementById('input_confirm_password');
                let inputEmail = document.getElementById('input_email');
                let slDept = document.getElementById('select_dept');
                let inputNote = document.getElementById('input_note');

                inputEmpID.value = dataAcc[0].EMP_NO;
                inputName.value = dataAcc[0].EMP_NAME;
                inputEmail.value = dataAcc[0].EMAIL;
                inputNote.value = dataAcc[0].NOTE;

                inputPass.placeholder = '';
                inputPass.disabled = 'true';
                inputConfirmPass.placeholder = '';
                inputConfirmPass.disabled = 'true';

                const optionExists = Array.from(slDept.options).some(option => option.value === dataAcc[0].DPT_NAME);

                if (optionExists) {
                    // Value exists, so set it as selected
                    slDept.value = dataAcc[0].DPT_NAME;
                    const span = document.getElementById(`select2-${slDept.id}-container`);
                    if(span){
                        span.title = dataAcc[0].DPT_NAME;
                        span.textContent = dataAcc[0].DPT_NAME;
                    }
                }

                const option = document.createElement("option");
                option.value = dataAcc[0].PER_GROUP;
                option.text = dataAcc[0].PER_GROUP;
                option.selected = true;
                let slPer = document.getElementById('select_permission');
                slPer.options.length = 0;
                slPer.appendChild(option);
                $('#select_permission').select2({
                    minimumResultsForSearch: Infinity,
                    dropdownCssClass: 'border-teal border-lg',
                });
            }
        } else {
            show_error("Error", response.Message);
        }
    } catch (error) {
        console.error(error);
    }
}

function draw_table(dt) {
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
    $('#table_history').html(thead + tbody);
}

async function get_confirmation_his(empNo) {
    if (empNo === null) {
        return;
    }
    const dataInput = {
        IN_DB: in_db,
        IN_SP: in_sp,
        IN_EVENT: 'SEARCH_CONFIRMATION_HIS',
        IN_DATA: "{'EMP_NO': '" + empNo + "'" +
            "}"
    };
    try {
        const response = await call_api(dataInput);
        if (response.Message.substring(0, 2).toUpperCase() === "OK" && response.Code === "1") {
            let dataHis = RemoveNull(response.Data);
            if (dataHis.length === 0)
                show_error('Error', `Cannot get confirmation history of account: ${empNo}`);
            else {
                draw_table(dataHis);
            }
        } else {
            show_error("Error", response.Message);
        }
    } catch (error) {
        console.error(error);
    }
}

async function isRegistered(empNo) {
    const dataInput = {
        "IN_DB": in_db,
        "IN_SP": in_sp,
        "IN_EVENT": "CHECK_REGISTER",
        "IN_DATA": "{'EMP_NO': '" + empNo + "'" +
            "}"
    };
    const result = {
        STATUS: 0,
        MESSAGE: ''
    }
    try {
        const response = await call_api(dataInput);
        if (response.Message.startsWith('OK') && response.Code === '1') {
            const arrMess = response.Message.split('#');
            if (arrMess.length === 1) {
                result.MESSAGE = 'Check register error, please call IT to help';
            } else {
                result.MESSAGE = arrMess[1].toString().toUpperCase();
                result.STATUS = 1;
            }
        } else {
            result.MESSAGE = response.Message;
        }
    } catch (error) {
        console.error(`Exception: ${error}`);
        result.MESSAGE = error;
    }
    return result;
}

function show_elements(type) {
    switch (type.toUpperCase()) {
        case 'WAIT':
            document.getElementById('div_btn_1').style.display = 'none';
            document.getElementById('div_btn_2').style.display = 'block';
            document.getElementById('div_table_his').style.display = 'block';
            document.getElementById('btn_resubmit').disabled = true;
            document.getElementById('btn_cancel').disabled = true;
            break;
        case 'RESUBMIT':
            document.getElementById('div_btn_1').style.display = 'none';
            document.getElementById('div_btn_2').style.display = 'block';
            document.getElementById('div_table_his').style.display = 'block';
            document.getElementById('btn_resubmit').disabled = false;
            document.getElementById('btn_cancel').disabled = false;
            break;
        case 'REGISTER':
            document.getElementById('div_btn_1').style.display = 'block';
            document.getElementById('btn_submit').disabled = false;
            document.getElementById('div_btn_2').style.display = 'none';
            document.getElementById('div_table_his').style.display = 'none';
            break;
        default:
            document.getElementById('div_btn_1').style.display = 'block';
            document.getElementById('btn_submit').disabled = true;
            document.getElementById('div_btn_2').style.display = 'none';
            document.getElementById('div_table_his').style.display = 'none';
            break;
    }
}

async function get_data_manager(empNo) {
    const dataInput = {
        "URL": urlHRSystem,
        "CONTENT_TYPE": "FORM_URLENCODED",
        "XML_NODE_NAME": "NewDataSet",
        "IN_DATA": `{'COMPANYNAME': 'foxconn',
            'EMPLOYEEID': '${empNo}'}`
    };
    let result = {
        STATUS: 0,
        MESSAGE: 'Error',
        DATA: {NAME: '', EMAIL: ''}
    }
    try {
        const response = await call_web_service(dataInput, urlService);
        if (response.Message.toUpperCase().startsWith('OK') && response.Code === '1') {
            const dt = RemoveNull(response.Data);
            if (dt.length > 0) {
                result.STATUS = 1;
                result.MESSAGE = 'OK';
                result.DATA.NAME = dt[0].USER_NAME || 'Unknown name';
                result.DATA.EMAIL = dt[0].EMAIL || 'cpe-vnit-bts@mail.foxconn.com';
            } else {
                result.MESSAGE = `Cannot get data of your manager (${empNo}) in HRM system`;
            }
        } else {
            result.MESSAGE = response.Message;
        }
    } catch (error) {
        result.MESSAGE = error;
        console.error(`Exception: ${error}`);
    }
    return result;
}

function disable_input(isDisable = false) {
    //document.getElementById('input_emp_id').readonly = isReadonly;
    document.getElementById('input_full_name').disabled = isDisable;
    document.getElementById('input_create_password').disabled = isDisable;
    document.getElementById('input_confirm_password').disabled = isDisable;
    document.getElementById('input_email').disabled = isDisable;
    document.getElementById('select_dept').disabled = isDisable;
    document.getElementById('input_note').disabled = isDisable;
}

function clear_data_input() {
    document.getElementById('input_full_name').value = '';
    document.getElementById('input_create_password').value = '';
    document.getElementById('input_confirm_password').value = '';
    document.getElementById('input_email').value = '';
    document.getElementById('select_dept').value = '';
    document.getElementById('input_note').value = '';

    let slPer = document.getElementById('select_permission');
    slPer.options.length = 0;
    $('#select_permission').select2({
        minimumResultsForSearch: Infinity,
        dropdownCssClass: 'border-teal border-lg',
    });
}

function delete_label_error() {
    let form;
    form = document.getElementById('form_block');
    const inputTag = form.getElementsByTagName('input');
    for (let i = 0; i < inputTag.length - 1; i++) {
        if (['text', 'password', 'email'].includes(inputTag[i].type) && inputTag[i].id !== '' && inputTag[i].id !== 'input_emp_id') {
            let errorTag = document.getElementById(inputTag[i].id + '-error');
            if (errorTag) {
                errorTag.textContent = '';
            }
        }
    }
}

function check_input_data(isResubmit = false) {
    try {
        let inputEmpID = document.getElementById('input_emp_id');
        let errorTagEmpID = document.getElementById(inputEmpID.id + '-error');
        let inputName = document.getElementById('input_full_name');
        let errorTagName = document.getElementById(inputName.id + '-error');
        let inputPass = document.getElementById('input_create_password');
        let errorTagPass = document.getElementById(inputPass.id + '-error');
        let inputConfirmPass = document.getElementById('input_confirm_password');
        let errorTagConfirmPass = document.getElementById(inputConfirmPass.id + '-error');
        let inputEmail = document.getElementById('input_email');
        let errorTagEmail = document.getElementById(inputEmail.id + '-error');
        let slDept = document.getElementById('select_dept');
        let slPer = document.getElementById('select_permission');

        if (inputEmpID.value === '' || inputEmpID.value === null || inputEmpID.value.length > 10) {
            inputEmpID.focus();
            const message = 'Employee ID cannot be empty or longer than 10 characters.';
            show_error('Error', message);
            if (errorTagEmpID) {
                set_error_label(errorTagEmpID, message);
            }
            return false;

        } else if (!check_existed_account(inputEmpID.value)) {
            if (errorTagEmpID) {
                set_error_label(errorTagEmpID, 'This account has been registered. Please login to use website Cloud MES 3.0!');
            }
            return false;
        } else if (errorTagEmpID && errorTagEmpID.classList.contains('validation-error-label') && !errorTagEmpID.classList.contains('validation-valid-label') && errorTagEmpID.textContent !== '') {
            const message = errorTagEmpID.textContent;
            show_error('Error', message);
            return false;
        } else if (errorTagEmpID) {
            set_error_label(errorTagEmpID);
        }

        if (inputName.value === '' || inputName.value === null || inputName.value.length > 50) {
            inputName.focus();
            const message = 'Full name cannot be empty or longer than 50 characters.';
            show_error('Error', message);
            if (errorTagName) {
                set_error_label(errorTagName, message);
            }
            return false;
        } else if (errorTagName) {
            set_success_label(errorTagName);
        }

        if (!isResubmit) {
            if (inputPass.value === '' || inputPass.value === null) {
                inputPass.focus();
                const message = 'Password cannot be empty';
                show_error('Error', message);
                if (errorTagPass) {
                    set_error_label(errorTagPass, message);
                }
                return false;
            } else if (/^(?=.*[0-9])(?=.*[!@#$%^&*(),.?:{}|<>])(?=.*[a-z])(?=.*[A-Z]).{8,100}$/.test(inputPass.value) === false) {
                inputPass.focus();
                const message = 'Password must contain at least 8 digits and 12 digits for important equipment, have both uppercase and lowercase letters, at least one digit (for example, 0-9) and at least one special character (for example! $%^8*0_+|~)';
                show_error('Error', message);
                if (errorTagPass) {
                    set_error_label(errorTagPass, message);
                }
                return false;
            } else if (errorTagPass) {
                set_success_label(errorTagPass);
            }

            if (inputConfirmPass.value === '' || inputConfirmPass.value === null) {
                inputConfirmPass.focus();
                const message = 'Password cannot be empty.';
                show_error('Error', message);
                if (errorTagConfirmPass) {
                    set_error_label(errorTagConfirmPass, message);
                }
                return false;
            } else if (inputConfirmPass.value !== inputConfirmPass.value) {
                inputConfirmPass.focus();
                const message = 'Please enter the same value again.';
                show_error('Error', message);
                if (errorTagConfirmPass) {
                    set_error_label(errorTagConfirmPass, message);
                }
                return false;
            } else if (/^(?=.*[0-9])(?=.*[!@#$%^&*(),.?:{}|<>])(?=.*[a-z])(?=.*[A-Z]).{8,100}$/.test(inputConfirmPass.value) === false) {
                inputConfirmPass.focus();
                const message = 'Password must contain at least 8 digits and 12 digits for important equipment, have both uppercase and lowercase letters, at least one digit (for example, 0-9) and at least one special character (for example! $%^8*0_+|~)';
                show_error('Error', message);
                if (errorTagConfirmPass) {
                    set_error_label(errorTagConfirmPass, message);
                }
                return false;
            } else if (errorTagConfirmPass) {
                set_success_label(errorTagConfirmPass);
            }
        }

        const mailAddress = inputEmail.value;
        const postfixMail = mailAddress.substr(mailAddress.lastIndexOf("@"));
        if (mailAddress === '' || mailAddress === null || mailAddress.length > 50) {
            inputEmail.focus();
            const message = 'Email cannot be empty or longer than 500 characters.';
            show_error('Error', message);
            if (errorTagEmail) {
                set_error_label(errorTagEmail, message);
            }
            return false;
        } else if ((postfixMail !== '@foxconn.com' && postfixMail !== '@fii-foxconn.com' && postfixMail !== '@mail.foxconn.com') || mailAddress.length <= postfixMail.length) {
            inputEmail.focus();
            const message = 'Your email address is not allowed.';
            show_error('Error', message);
            if (errorTagEmail) {
                set_error_label(errorTagEmail, message);
            }
            return false;
        } else if (errorTagEmail) {
            set_success_label(errorTagEmail);
        }        

        if (slDept.value === null || slDept.value === '') {
            show_error('Error', 'Please select department');
            return false;
        }

        if (slPer.value === null || slPer.value === '') {
            show_error('Error', 'Please select privilege group');
            return false;
        }
        return true;
    } catch (error) {
        console.error(error);
        show_error('Error', error);
        return false;
    }
}

function set_error_label(element, message) {
    if (element !== null && element !== undefined) {
        element.className = '';
        element.textContent = message;
        element.classList.add('validation-error-label');
    }
}

function set_success_label(element) {
    if (element !== null && element !== undefined) {
        element.className = '';
        element.textContent = 'Successfully';
        element.classList.add('validation-error-label', 'validation-valid-label');
    }
}

async function check_existed_account(empNo) {
    block_form('form_block', 'Loading data...');
    const data_input = {
        "IN_DB": in_db,
        "IN_SP": in_sp,
        "IN_EVENT": "CHECK_EXISTED_ACCOUNT",
        "IN_DATA": `{'EMP_NO': '${empNo}'}`
    };
    try {
        const response = await call_api(data_input);
        if (response.Message.substring(0, 2).toUpperCase() === 'OK' && response.Code === '1') {
            return true;
        } else {
            document.getElementById('div_btn_1').style.display = 'block';
            document.getElementById('btn_submit').disabled = true;
            document.getElementById('div_btn_2').style.display = 'none';
            document.getElementById('div_table_his').style.display = 'none';
            let errorLabel = document.getElementById('input_emp_id-error');
            if (errorLabel) {
                errorLabel.classList.remove('validation-valid-label');
                errorLabel.textContent = response.Message;
            }
            show_error('Error', response.Message);
            return false;
        }
    } catch (error) {
        console.error(error);
        show_error('Exception', error);
        return false;
    } finally {
        $('#form_block').unblock();
    }
}

async function get_all_dept() {
    const dataInput = {
        IN_DB: in_db,
        IN_SP: in_sp,
        IN_EVENT: 'SEARCH_ALL_DEPT',
        IN_DATA: "{}"
    };
    try {
        const response = await call_api(dataInput);
        if (response.Message.startsWith('OK') && response.Code === "1") {
            const dataDept = RemoveNull(response.Data);
            let slDept = document.getElementById('select_dept');
            slDept.options.length = 0;
            // const option = document.createElement('option');
            // option.text = 'Select department';
            // option.value = '';
            // slDept.appendChild(option);
            dataDept.forEach(element => {
                const option = document.createElement('option');
                option.text = element.DEPT;
                option.value = element.DEPT;
                slDept.appendChild(option);
            })
        } else {
            show_error('Error', response.message);
        }
    } catch (error) {
        show_error('Error', error);
        console.error(error);
    }
}

async function resubmit() {
    try {
        let inputEmpID = document.getElementById('input_emp_id');
        let inputName = document.getElementById('input_full_name');
        let inputEmail = document.getElementById('input_email');
        let inputNote = document.getElementById('input_note');

        block_form('form_block', 'Waiting submit...');
        const dataInput = {
            "IN_DB": in_db,
            "IN_SP": in_sp,
            "IN_EVENT": "RESUBMIT",
            "IN_DATA": "{'EMP_NO': '" + inputEmpID.value.trim() + "'," +
                "'EMP_NAME': '" + inputName.value.trim() + "'," +
                "'EMAIL': '" + inputEmail.value.trim() + "'," +
                "'DEPARTMENT': '" + $("#select_dept").val() + "'," +
                "'PERMISSION': '" + $("#select_permission").val() + "'," +
                "'IP_CLIENT': '" + ipClient + "'," +
                "'NOTE': '" + inputNote.value.trim() + "'" +
                "}"
        };
        const response = await call_api(dataInput);
        if (response.Message.substring(0, 2).toUpperCase() === 'OK' && response.Code === '1') {
            const mess = `Resubmit account ${inputEmpID.value.trim()} successfully!\nWaiting approve`;
            show_success('Message', mess, true);
        } else {
            show_error("Error", response.Message);
        }
    } catch (error) {
        show_error("Exception", error);
        console.error(error);
    } finally {
        $('#form_block').unblock();
    }
}

async function cancel_register() {
    try {
        let inputEmpID = document.getElementById('input_emp_id');
        let inputNote = document.getElementById('input_note');

        block_form('form_block', 'Waiting cancel...');
        const dataInput = {
            "IN_DB": in_db,
            "IN_SP": in_sp,
            "IN_EVENT": "CANCEL_REGISTER",
            "IN_DATA": "{'EMP_NO': '" + inputEmpID.value.trim() + "'," +
                "'IP_CLIENT': '" + ipClient + "'," +
                "'NOTE': '" + inputNote.value.trim() + "'" +
                "}"
        };
        const response = await call_api(dataInput);
        if (response.Message.toUpperCase().startsWith('OK') && response.Code === '1') {
            const mess = `Cancel account ${inputEmpID.value.trim()} successfully!`;
            show_success('Message', mess, true);
        } else {
            show_error("Error", response.Message);
        }
    } catch (error) {
        show_error("Exception", error);
        console.error(error);
    } finally {
        $('#form_block').unblock();
    }
}

