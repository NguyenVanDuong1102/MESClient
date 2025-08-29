/**
 * ? Created by NCT - 07/05/2024
 * todo: for WHS depart lock backflush
 */
const in_db = sessionStorage.getItem('DB_NAME');
const in_sp = "AP.WHS_LOCK_BACKFLUSH";
const ipClient = sessionStorage.getItem('IP_CLIENT');
const empNo = sessionStorage.getItem('EMP_NO');
let functionId;

class whsLockBackflushFunction {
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

    create_uuid() {
        var tempUrl = URL.createObjectURL(new Blob());
        var uuid = tempUrl.toString();
        URL.revokeObjectURL(tempUrl);
        return uuid.substr(uuid.lastIndexOf("/") + 1);
    }
}

class whsLockBackflush extends whsLockBackflushFunction {
    load_page = function () {
        let data_input = {
            "IN_DB": in_db,
            "IN_SP": in_sp,
            "IN_EVENT": "SEARCH",
            "IN_DATA": "{}"
        };
        $('#' + functionId + '-page').block({
            message: '<i class=" icon-spinner9 spinner"></i>',
            overlayCSS: {
                backgroundColor: '#1B2024',
                opacity: 0.15,
                cursor: 'wait'
            },
            css: {
                border: 0,
                padding: 0,
                backgroundColor: 'none',
                color: '#fff'
            }
        });
        call_api(data_input)
            .then(response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                    let dataOutput = RemoveNull(response.Data);
                    if (dataOutput.length > 0) {
                        let labelValue = document.getElementById(functionId + '-lbl_value');
                        labelValue.textContent = 'Last lock time: ' + dataOutput[0].CONTROLVALUE;
                    }
                    const countValue = response.Message.substring(response.Message.indexOf('#') + 1);
                    let labelNoti = document.getElementById(functionId + '-text_area');
                    if (countValue === '1') {
                        labelNoti.textContent = 'During the inventory time,all backflush programs have been stopped!!!';
                    }
                    else {
                        labelNoti.textContent = "Please input inventory time!"
                    }
                    $('#' + functionId + '-page').unblock();
                }
                else {
                    $('#' + functionId + '-page').unblock();
                    this.show_error("Call API Fail", response.Message);
                }
            })
            .catch(error => {
                $('#' + functionId + '-page').unblock();
                this.show_error("Call API Fail", error);
                console.error('Error during POST request:', error);
            });
    }

    check_date = function (dateFrom, dateTo) {
        const df = new Date(dateFrom);
        const dt = new Date(dateTo);
        if (df >= dt) {
            return false;
        } else {
            return true;
        }
    }

    save = function (_dateFrom, _dateTo) {
        let data_input = {
            "IN_DB": in_db,
            "IN_SP": in_sp,
            "IN_EVENT": "SAVE",
            "IN_DATA": "{'DATE_FROM': '" + _dateFrom + "'," +
                "'DATE_TO': '" + _dateTo + "'," +
                "'EMP_NO': '" + empNo + "'," +
                "'IP_CLIENT': '" + ipClient + "'" +
                "}"
        };
        $('#' + functionId + '-page').block({
            message: '<i class=" icon-spinner9 spinner"></i>',
            overlayCSS: {
                backgroundColor: '#1B2024',
                opacity: 0.15,
                cursor: 'wait'
            },
            css: {
                border: 0,
                padding: 0,
                backgroundColor: 'none',
                color: '#fff'
            }
        });
        call_api(data_input)
            .then(response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                    let labelValue = document.getElementById(functionId + '-lbl_value');
                    labelValue.textContent = 'The inventory time: ' + _dateFrom + '~' + _dateTo;
                    let labelNoti = document.getElementById(functionId + '-text_area');
                    labelNoti.textContent = 'During the inventory time,all backflush programs have been stopped!!!';
                    
                    $('#' + functionId + '-page').unblock();
                    this.show_success('Message', 'Save success!');
                }
                else {
                    $('#' + functionId + '-page').unblock();
                    this.show_error("Call API Fail", response.Message);
                }
            })
            .catch(error => {
                $('#' + functionId + '-page').unblock();
                this.show_error("Call API Fail", error);
                console.error('Error during POST request:', error);
            });
    }
}

$(function () {
    //#region Setup page
    const wlb = new whsLockBackflush();
    functionId = wlb.create_uuid();

    //**!add uuid in prefix of id */
    let elements = document.getElementsByClassName('whs-lock-backflush');
    for (let i = 0; i < elements.length; i++) {
        let oldId = elements[i].getAttribute('id');
        elements[i].setAttribute('id', functionId + '-' + oldId);
    }

    $('#' + functionId + '-function_name').html(function_name);
    wlb.load_page();

    //**! Add validate_input function for input elements */
    var inputElements = document.getElementsByTagName('input');
    for (let i = 0; i < inputElements.length; i++) {
        if (inputElements[i].id.includes(functionId)) {
            inputElements[i].setAttribute("oninput", "validate_input('" + functionId + "')");
        }
    }

    $('#' + functionId + '-input_date_from').daterangepicker({
        timePicker: true,
        timePicker24Hour: true,
        opens: "center",
        locale: {
            format: 'YYYY-MM-DD HH:mm:ss'
        },
        singleDatePicker: true,
    });

    $('#' + functionId + '-input_date_to').daterangepicker({
        timePicker: true,
        timePicker24Hour: true,
        opens: "center",
        locale: {
            format: 'YYYY-MM-DD HH:mm:ss'
        },
        singleDatePicker: true,
    });
    //#endregion --Setup page
});

const wlb = new whsLockBackflush();
let btnSave = document.getElementById(functionId + '-btn_save');
btnSave.addEventListener('click', function () {
    const dateFrom = $('#' + functionId + '-input_date_from').val().trim();
    const dateTo = $('#' + functionId + '-input_date_to').val().trim();
    const result = wlb.check_date(dateFrom, dateTo);
    if (result) {
        wlb.save(dateFrom, dateTo);
    } else {
        wlb.show_warning('Warning', 'The Date from cannot be greater than the Date to');
    }
})

function validate_input(menuCode) {
    const wlb = new whsLockBackflush();
    let input = document.getElementsByTagName('input');
    for (var i = 0; i < input.length; i++) {
        if (input[i].id.includes(menuCode)) {
            if (/[\\'"\t]/gi.test(input[i].value)) {
                input[i].value = input[i].value.replace(/[\\'"\t]/gi, '');
                wlb.show_warning("Warning", "Don't input special character");
                break;
            }
        }
    }
}