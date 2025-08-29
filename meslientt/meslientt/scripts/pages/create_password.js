const listSystem = ['SFCTEST', 'APTEST', 'SFCF02', 'APF02', 'SFCHT', 'APHT', 'SFCP03', 'SFCP06', 'APP06', 'SFCP05', 'SFCP05J', 'APP05', 'SFCHU', 'APHU'];
in_db = getUrlParameter('system');
if (in_db === null || in_db === undefined || !listSystem.includes(in_db)) {
    alert('System is incorrect!');
    window.location.href = 'login.html';
}
let schema;
in_db.toUpperCase().includes('SFC') ? schema = 'AP' : schema = 'MES1';
(schema == 'AP' && !in_db.includes('F02') && !in_db.includes('SFCHU')) ? schema = 'SFIS1' : schema = schema;
in_sp = schema + ".CREATE_PASSWORD";

const empNO = getUrlParameter('emp');
const code = getUrlParameter('code');
let ipClient = '';

$(function () {
    is_correct_request(empNO, code)
        .then((result) => {
            if (result.MESSAGE.substring(0, 2).toUpperCase() !== 'OK') {
                show_error('Error', result.MESSAGE, true);
            }
        })

    get_ip_client();
    $('#btn_cancel').click(function () {
        window.location.href = 'login.html';
    })

    $("#form").validate({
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
                }
                else {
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
            }

            else {
                error.insertAfter(element);
            }
        },
        validClass: "validation-valid-label",
        success: function (label) {
            label.addClass("validation-valid-label").text("Successfully")
        },
        rules: {
            "new_pass": {
                required: true,
                minlength: 12,
                maxlength: 100,
                validatePass: true
            },
            "confirm_pass": {
                required: true,
                minlength: 12,
                maxlength: 100,
                equalTo: '#input_new_pass',
                validatePass: true
            },
        }
    });
    $.validator.addMethod("validatePass", function (value, element) {
        return this.optional(element) || /^(?=.*[0-9])(?=.*[!@#$%^&*(),.?:{}|<>])(?=.*[a-z])(?=.*[A-Z]).{12,100}$/.test(value);
    }, "Password must contain at least one number, one spceial char and one uppercase and lowercase letter, and 12-100 characters long");

    let inputNew = document.getElementById('input_new_pass');
    let inputConfirm = document.getElementById('input_confirm_pass');
    let iconNew = document.getElementById('icon_new_pass');
    iconNew.addEventListener('click', () => {
        show_pass(iconNew, inputNew);
    })
    let iconConfirm = document.getElementById('icon_confirm_pass');
    iconConfirm.addEventListener('click', () => {
        show_pass(iconConfirm, inputConfirm);
    })

    let btnSave = document.getElementById('btn_save');
    btnSave.addEventListener('click', () => {
        check_input_data() ? save_new_pass() : show_warning('Warning', 'The inputs you enter must be displayed: Successfully');
    })
})

const show_pass = (_icon, _input) => {
    if (_input.type === 'password') {
        _input.type = 'text';
        _icon.classList.add('icon-eye2');
        _icon.classList.remove('icon-eye-blocked2');
    }
    else {
        _input.type = 'password';
        _icon.classList.remove('icon-eye2');
        _icon.classList.add('icon-eye-blocked2');
    }
}

const check_input_data = () => {
    const form = document.getElementById('form');
    const inputTags = form.getElementsByTagName('input');
    for (let i = 0; i < inputTags.length; i++) {
        try {
            let errorTag = document.getElementById(inputTags[i].id + '-error');
            if (errorTag === null || errorTag.textContent !== "Successfully") {
                return false;
            }
        } catch (error) {
            console.error(error);
            return false;
        }
    }
    return true;
}

const save_new_pass = async () => {
    block_page('page_load', 'Watting save password...');
    const resultCheck = await is_correct_request(empNO, code);
    if (resultCheck.MESSAGE.substring(0, 2).toUpperCase() !== 'OK') {
        show_error('Error', resultCheck.MESSAGE);
    }
    else {
        const newPass = document.getElementById('input_confirm_pass').value.trim();
        const data_input = {
            IN_DB: in_db,
            IN_SP: in_sp,
            IN_EVENT: "SAVE_NEW_PASS",
            IN_DATA: "{'EMP_NO': '" + empNO + "'," +
                "'NEW_PASS': '" + newPass + "'," +
                "'CODE': '" + code + "'," +
                "'IP_CLIENT': '" + ipClient + "'" +
                "}"
        };
        try {
            const response = await call_api(data_input);
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == 1) {
                show_success('Success', 'Save new password success', true);
            }
            else {
                show_error('Error', response.Message);
            }
        } catch (error) {
            console.error(error);
            show_error('Exception', error);
        }
    }
    $('#page_load').unblock();
}

const is_correct_request = async (empNO, code) => {
    const data_input = {
        IN_DB: in_db,
        IN_SP: in_sp,
        IN_EVENT: "IS_CORRECT_REQUEST",
        IN_DATA: "{'EMP_NO': '" + empNO + "'," +
            "'CODE': '" + code + "'" +
            "}"
    };
    try {
        const response = await call_api(data_input);
        return {
            STATUS: response.Code,
            MESSAGE: response.Message
        }
    } catch (error) {
        console.error(error);
        return {
            STATUS: 0,
            MESSAGE: error
        }
    }
}

function get_ip_client() {
    block_page('page_load');
    call_api_new('', '', 'GET_IP', '')
        .then(response => {
            if (response.Code == 1) {
                ipClient = response.Message;
            }
            else {
                show_error("Error", response.Message, true);
            }
        })
        .catch(error => {
            show_error("Error", error, true);
            console.error(error);
        })
        .finally(() => {
            $('#page_load').unblock();
        })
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

function show_error(titile, text, reload = false) {
    if (reload === true) {
        swal({
            title: titile,
            text: text,
            confirmButtonColor: "#EF5350",
            type: "error",
        },
            function (willProceed) {
                if (willProceed)
                    window.location.href = 'login.html';
            })
    }
    else {
        swal({
            title: titile,
            text: text,
            confirmButtonColor: "#EF5350",
            type: "error",
        })
    }
}

function show_success(titile, text, reload = false) {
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
                    window.location.href = 'login.html';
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

function show_warning(titile, text) {
    swal({
        title: titile,
        text: text,
        type: "warning",
        confirmButtonColor: "#2196F3",
    });
}