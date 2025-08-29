in_db = sessionStorage.getItem('DB_NAME');
sessionStorage.removeItem('DB_NAME');
// if reload, in_db will be null so need to choose system again
if (in_db === null || in_db === undefined) {
    window.location.href = 'login.html';
}
let schema;
in_db.toUpperCase().includes('SFC') ? schema = 'AP' : schema = 'MES1';
(schema === 'AP' && !in_db.includes('F02') && !in_db.includes('SFCHU')) ? schema = 'SFIS1' : schema = schema;
in_sp = schema + ".RESET_PASSWORD";

let dataAccount, ipClient, checkStatus = true, mailId, mailStatus, newPassword;
// const apiSendMail = 'https://sfc-cloud-cns.myfiinet.com/MESAPI/api/MES/SendMail';
const apiSendMail = apiUrl.slice(0, apiUrl.lastIndexOf('/') + 1) + 'SendMail';
let dataSendMail = {
    MAIL_SUBJECT: "",
    MAIL_TO: "",
    MAIL_CC: "",
    MAIL_BCC: "",
    MAIL_CONTENT: ""
}

const startWorkerDetection_resetpassword = () => {
    devtoolsDetector.addListener(function (isOpen) {
        if (isOpen) {
            localStorage.clear();
            sessionStorage.clear();
            window.location.replace('detect_devtools.html');
        }
    });
    devtoolsDetector.launch();
}

$(function () {
    startWorkerDetection_resetpassword();
    (async function () {
        await load_all_account();
        await get_ip_client();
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

                if (element.parent().hasClass('uploader') || element.parents().hasClass('input-group')) {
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
                    validateAccount: true
                },
            }
        });

        $.validator.addMethod("validateAccount", function () {
            if (dataAccount !== null && dataAccount !== undefined) {
                for (let i = 0; i < dataAccount.length; i++) {
                    if ($('#input_account').val().trim() === dataAccount[i].EMP_NO) {
                        return true;
                    }
                }
                return false;
            } else {
                return true;
            }
        }, "Account does not exists on the system");

        const btnReset = document.getElementById("btn_reset");
        btnReset.addEventListener('click', async () => {
            checkStatus = check_input_data();
            checkStatus ? await reset_password() : show_warning('Warning', 'The EMP ID input must be displayed: Successfully');
        })

        let inputAccount = document.getElementById('input_account');
        inputAccount.addEventListener('blur', async () => {
            inputAccount.value.trim() === '' ? show_warning('Please enter Emp ID') : await get_email(inputAccount.value.trim());
        })
    }());

})

const load_all_account = async () => {
    block_page('page_load');
    let data_input = {
        "IN_DB": in_db,
        "IN_SP": in_sp,
        "IN_EVENT": "SEARCH",
        "IN_DATA": "{'ACTION': 'ALL_ACCOUNT'" +
            "}"
    };
    try {
        const response = await call_api(data_input)
        if (response.Message.substring(0, 2).toUpperCase() === 'OK' && response.Code === '1') {
            dataAccount = RemoveNull(response.Data);
            if (dataAccount.length === 0) {
                let notification = 'Load data account error, please call IT check!';
                show_error("Error", notification);
            }
        } else {
            show_error('Error', response.Message);
        }
    } catch (error) {
        console.error(error);
        show_error('error', error);
    } finally {
        $('#page_load').unblock();
    }
}

const get_ip_client = async () => {
    try {
        block_page('page_load');
        const response = await call_api_new('', '', 'GET_IP', '')
        if (response.Code === '1') {
            ipClient = response.Message;
        } else {
            show_error("Error", response.Message);
        }
    } catch (error) {
        show_error('Error', error);
        console.error(error);
    } finally {
        $('#page_load').unblock();
    }
}

const get_email = async (empNo) => {
    let btnReset = document.getElementById('btn_reset');
    let inputEmail = document.getElementById('input_email');
    try {
        block_page('page_load');
        let data_input = {
            "IN_DB": in_db,
            "IN_SP": in_sp,
            "IN_EVENT": "SEARCH",
            "IN_DATA": "{'EMP_NO': '" + empNo + "'," +
                "'ACTION': 'EMAIL'" +
                "}"
        };
        const response = await call_api(data_input)
        if (response.Message.substring(0, 2).toUpperCase() === 'OK' && response.Code === '1') {
            inputEmail.value = response.Data[0].EMAIL;
            btnReset.disabled = false;
        } else {
            btnReset.disabled = true;
            inputEmail.value = '';
            show_error("Error", response.Message);
        }
    } catch (error) {
        btnReset.disabled = true;
        inputEmail.value = '';
        show_error("Error", error);
        console.error(error);
    } finally {
        $('#page_load').unblock();
    }
}

const check_input_data = () => {
    const errorTag = document.getElementById('input_account-error');
    return !(errorTag === null || errorTag === undefined || errorTag.textContent !== "Successfully");
}

const reset_password = async (empNO = null) => {
    let sendFlag = 1;
    if (!empNO) {
        empNO = $('#input_account').val().trim();
    } else {
        sendFlag = 0;
    }

    const data_input = {
        "IN_DB": in_db,
        "IN_SP": in_sp,
        "IN_EVENT": "SEARCH",
        "IN_DATA": "{'EMP_NO': '" + empNO + "'," +
            "'ACTION': 'GET_OLD_PASSWORD'" +
            "}"
    };
    const btnReset = document.getElementById('btn_reset');
    try {
        const response = await call_api(data_input);
        if (response.Message.substring(0, 2).toUpperCase() === 'OK' && response.Code === '1') {
            const dt = RemoveNull(response.Data);
            const uuid = create_uuid();
            if (await save_log_to_verify(empNO, dt[0].EMP_PASSWORD + uuid, ipClient)) {
                dataSendMail.MAIL_SUBJECT = "[RESET PASSWORD] Instructions for creating a new password";
                dataSendMail.MAIL_TO = dt[0].EMAIL;
                const root = create_new_link(window.location.href);
                const link = root + `?emp=${empNO}&code=${dt[0].EMP_PASSWORD}${uuid}&system=${in_db}`;
                if (sendFlag === 1) {
                    btnReset.disabled = true;
                    block_page('page_load', 'Waiting send mail...');
                    dataSendMail.MAIL_CONTENT = `<html>     
                <b>Dear ${dt[0].EMP_NAME} (${empNO}),</b><br>
                <b>You have just submitted a password reset request in Cloud MES 3.0 web.</b><br> 
                <b>Your request is valid for <u>5</u> minutes. If you didn't request this, please notify the IT department to check.</b><br>
                <b>Please access the link below to create new password.</b><br>    
                <a href="microsoft-edge:${link}">${link}</a><br>
                
                <br><br>
                <b>Dear ${dt[0].EMP_NAME} (${empNO}),</b><br>
                <b>Bạn vừa yêu cầu khôi phục mật khẩu trên web Cloud MES 3.0</b><br> 
                <b>Yêu cầu của bạn chỉ có hiệu lực trong <u>5</u> phút. Nếu bạn không đưa ra yêu cầu này, hãy báo cho bộ phận IT để kiểm tra.</b><br>
                <b>Truy cập đường dẫn dưới đây để tạo mật khẩu mới.</b><br>    
                <a href="microsoft-edge:${link}">${link}</a><br>
                </html>`;
                    if (await send_mail(dataSendMail)) {
                        show_success('Success', 'Please read instructions in your email to create new password');
                    }
                } else {
                    window.location.href = link;
                }
            }
        } else {
            show_error("Error", response.Message);
        }
    } catch (error) {
        show_error("Error", error);
        console.error(error);
    } finally {
        btnReset.disabled = false;
        $('#page_load').unblock();
    }
}

const send_mail = async (dataSendMail) => {
    try {
        const response = await call_api_send_mail(dataSendMail);
        if (response.Message.substring(0, 2).toUpperCase() === 'OK' && response.Code === '1') {
            return true;
        } else {
            show_error('Error', response.Message);
        }
    } catch (error) {
        show_error('Exception', error);
        console.error(error);
    }
    return false;
}

const save_log_to_verify = async (empNO, code, ip) => {
    const data_input = {
        "IN_DB": in_db,
        "IN_SP": in_sp,
        "IN_EVENT": "SAVE_LOG_TO_VERIFY",
        "IN_DATA": "{'EMP_NO': '" + empNO + "'," +
            "'CODE': '" + code + "'," +
            "'IP_CLIENT': '" + ip + "'" +
            "}"
    };
    try {
        const response = await call_api(data_input);
        if (response.Message.substring(0, 2).toUpperCase() === 'OK' && response.Code === '1') {
            return true;
        } else {
            show_error('Error', response.Message);
        }
    } catch (error) {
        console.error(error);
        show_error('Exception', error);
    }
    return false;
}

const call_api_send_mail = async (data) => {
    const response = await fetch(apiSendMail, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
    });
    return response.json();
}

const create_uuid = () => {
    let tempUrl = URL.createObjectURL(new Blob());
    let uuid = tempUrl.toString();
    URL.revokeObjectURL(tempUrl);
    return uuid.substr(uuid.lastIndexOf("/") + 1);
}

const create_new_link = (url) => {
    const urlObj = new URL(url);
    return `${urlObj.href.slice(0, urlObj.href.lastIndexOf('/'))}/create_password.html`;
}

function block_page(id, message = 'Loading data...') {
    $('#' + id).block({
        message: '<span class="text-semibold"><i class="icon-spinner4 spinner position-left"></i>&nbsp; ' + message + '</span>',
        overlayCSS: {
            backgroundColor: '#FFFFCC',
            opacity: 0.4,
            cursor: 'wait'
        },
        css: {
            border: 0,
            padding: 0,
            backgroundColor: 'none',
            color: '#FF0000'
        }
    });
}

function show_error(title, text) {
    swal({
        title: title,
        text: text,
        confirmButtonColor: "#EF5350",
        type: "error",
    })
}

function show_success(title, text, reload = true) {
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
                    window.location.reload();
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
