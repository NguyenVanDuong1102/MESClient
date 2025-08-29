const in_db = sessionStorage.getItem("DB_NAME");
let schema;
in_db.toUpperCase().includes('SFC') ? schema = 'AP' : schema = 'MES1';
(schema == 'AP' && !in_db.includes('F02') && !in_db.includes('SFCHU')) ? schema = 'SFIS1' : schema = schema;
let in_sp = schema + ".CHANGE_PASSWORD";

const max_length_password = 100;
let empPass;
let isValidPass = true;

class ChangePasswordFunc {
    show_error(titile, text) {
        swal({
            title: titile,
            text: text,
            confirmButtonColor: "#EF5350",
            type: "error"
        });
    }

    show_success(titile, text, reload = false) {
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
                        window.location.reload();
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

    show_warning(titile, text) {
        swal({
            title: titile,
            text: text,
            type: "warning",
            confirmButtonColor: "#2196F3"
        });
    }

    /**
     * todo: create an uuid
     * @returns an uuid
     */
    create_uuid() {
        let tempUrl = URL.createObjectURL(new Blob());
        let uuid = tempUrl.toString();
        URL.revokeObjectURL(tempUrl);
        return uuid.substr(uuid.lastIndexOf("/") + 1);
    }

    /**
     * todo: Add uuid to the postfix of element id 
     * @param {string} className specific name of function (menu_code)
     * @param {string} uuid 
     * @param {string} divID contains all element of function
     * @returns Object new ID
     */
    add_new_id(className, uuid, divID) {
        const divMother = document.getElementById(divID);
        let elements = divMother.getElementsByClassName(className);
        let list = {};
        for (let i = 0; i < elements.length; i++) {
            let oldId = elements[i].getAttribute('id');
            let e = divMother.querySelectorAll('#' + oldId);
            if (e.length > 1) {
                this.show_error('Error', 'ID: "' + oldId + '" is duplicated. Please call IT to check!');
                return 0;
            }
            else {
                elements[i].setAttribute('id', uuid + '-' + oldId);
                list[oldId] = uuid + '-' + oldId;
            }
        }
        return list;
    }

    validate_input = (input) => {
        if (/[\\'"\t]/gi.test(input.value)) {
            input.value = input.value.replace(/[\\'"\t]/gi, '');
            this.show_warning("Warning", "Don't input special character");
        }
    }

    add_validate_input = (divID) => {
        const divMother = document.getElementById(divID);
        const inputElements = divMother.getElementsByTagName('input');
        for (let i = 0; i < inputElements.length; i++) {
            if (inputElements[i].id != '') {
                inputElements[i].addEventListener('input', () => {
                    this.validate_input(inputElements[i]);
                })
            }
            else {
                continue;
            }
        }
    }   

    async check_password(_password) {
        const data_input = {
            'IN_DB': in_db,
            'IN_SP': in_sp,
            'IN_EVENT': 'CHECK_PASSWORD',
            'IN_DATA': "{ 'EMP_NO':'" + sessionStorage.getItem("EMP_NO") +
                "', 'PWD': '" + _password +
                "'}"
        };
        try {
            const response = await call_api(data_input);
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                return true;
            } else {
                this.show_error('Error', response.Message);
                return false;
            }
        } catch (error) {
            this.show_error('Error', error);
            console.error('Error during POST request:', error);
            return false;
        }
    }

    show_password(icon, input) {
        if (input.type === 'password') {
            input.type = 'text';
            icon.classList.add('icon-eye2');
            icon.classList.remove('icon-eye-blocked2');
        }
        else {
            input.type = 'password';
            icon.classList.remove('icon-eye2');
            icon.classList.add('icon-eye-blocked2');
        }
    }

    clear() {
        const divMother = document.getElementById(listID.form);
        const inputTag = divMother.getElementsByTagName('input');
        for (let i = 0; i < inputTag.length; i++) {
            inputTag[i].value = '';
            if (inputTag[i].type !== 'password') {
                inputTag[i].type = 'password';
            }
        }
        const icons = document.getElementsByName('icon');
        for (let i = 0; i < icons.length; i++) {
            if (icons[i].classList.contains('icon-eye2')) {
                icons[i].classList.add('icon-eye-blocked2');
                icons[i].classList.remove('icon-eye2');
            }
        }
    }

    change_password() {
        const canChange = this.check_input_data();
        if (canChange) {
            let data_input = {
                'IN_DB': in_db,
                'IN_SP': in_sp,
                'IN_EVENT': 'CHANGE',
                'IN_DATA': "{ 'EMP_NO':'" + sessionStorage.getItem("EMP_NO") +
                    "', 'OLD_PASSWORD':'" + document.getElementById(listID.input_old).value.trim() +
                    "', 'NEW_PASSWORD':'" + document.getElementById(listID.input_repeat).value.trim() +
                    "', 'IP_CLIENT':'" + sessionStorage.getItem("IP_CLIENT") +
                    "'}"
            }
            call_api(data_input)
                .then(response => {
                    if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                        this.show_success('Message', 'Change password success!');
                        this.clear();
                    } else {
                        this.show_error('Error', response.Message);
                    }
                })
                .catch(error => {
                    this.show_error('Exception', error);
                    console.error('Error during POST request:', error);
                });
        }
    }

    check_input_data() {
        const divMother = document.getElementById(listID.form);
        const inputTag = divMother.getElementsByTagName('input');
        for (let i = 0; i < inputTag.length; i++) {
            try {
                let errorTag = document.getElementById(inputTag[i].id + '-error');
                if (inputTag[i].id !== listID.input_old && (errorTag === null || errorTag.textContent !== "Successfully")) {
                    return false;
                }
            } catch (error) {
                console.error(error);
                return false;
            }
        }
        return true;
    }
}
$(function () {
    const cp = new ChangePasswordFunc();
    const functionID = 'i' + cp.create_uuid();
    listID = cp.add_new_id('change-password', functionID, 'change_pass_div');
    if (listID === 0) {
        return;
    }

    cp.add_validate_input(listID.form);

    $("#" + listID.form).validate({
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
            "change_pass_input_new": {
                minlength: 0,
                maxlength: max_length_password,
                notEqualTo: true,
                validatePass: true,
            },
            "change_pass_input_repeat": {
                minlength: 0,
                maxlength: max_length_password,
                equalTo: '#' + listID.input_new,
                validatePass: true
            }
        }
    });

    $.validator.addMethod("validatePass", function (value, element) {
        return this.optional(element) || /^(?=.*[0-9])(?=.*[!@#$%^&*(),.?:{}|<>])(?=.*[a-z])(?=.*[A-Z]).{08,100}$/.test(value);
    }, "Password must contain at least one number, one spceial char and one uppercase and lowercase letter, and 08-100 characters long");

    $.validator.addMethod("notEqualTo", function (value, element) {
        return this.optional(element) || value != $("#" + listID.input_old).val().trim();
    }, "New password must be different from  password");

    let inputOld = document.getElementById(listID.input_old);
    inputOld.addEventListener('blur', async () => {
        if (inputOld.value.trim() !== '') {
            isValidPass = await cp.check_password(inputOld.value.trim());
        }
    })

    const iconOld = document.getElementById(listID.icon_old);
    iconOld.addEventListener('click', function () {
        cp.show_password(iconOld, inputOld);
    });

    const iconNew = document.getElementById(listID.icon_new);
    const inputNew = document.getElementById(listID.input_new);
    iconNew.addEventListener('click', function () {
        cp.show_password(iconNew, inputNew);
    });

    const iconRepeat = document.getElementById(listID.icon_repeat);
    const inputRepeat = document.getElementById(listID.input_repeat);
    iconRepeat.addEventListener('click', function () {
        cp.show_password(iconRepeat, inputRepeat);
    });

    const btnCancel = document.getElementById(listID.btn_cancel);
    btnCancel.addEventListener('click', () => {
        cp.clear();
    })

    const btnChange = document.getElementById(listID.btn_change);
    btnChange.addEventListener('click', () => {
        isValidPass == true ? cp.change_password() : cp.show_error('Error', 'Please enter the correct old password');        
    })
})
