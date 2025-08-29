in_db = sessionStorage.getItem("DB_NAME");
in_sp = 'AP.CHECK_LABEL';
var isChecked_radio = '1';
$(function () {
    radio_css();
    $('#check_label-function-name').html(function_name);
    get_input_data();
});
function get_input_data() {
    $("#check_label-SN").keypress(function (event) {
        var keycode = event.keycode ? event.keycode : event.which;
        if (keycode == "13") {
            var input_sn = document.getElementById("check_label-SN").value;
            if (input_sn.length > 30) {
                if (input_sn.indexOf("1P", 1) <= 0 || (input_sn.indexOf("SDH", 1) <= 0 && input_sn.indexOf("SEA", 1) <= 0)) {
                    show_error("Enter barcode error,please check your input!");
                    $('#check_label-SN').val("");
                    $('#check_label-PARTNO').val("");
                    $('#check_label-SN').focus();
                    return;
                }
                else {
                    if (input_sn.indexOf("SAY", 1) > 0) {
                        document.getElementById("check_label-SN").value = input_sn.substr(input_sn.indexOf("SAY"), 12);
                        document.getElementById("check_label-PARTNO").value = input_sn.substr(input_sn.indexOf("1P"), input_sn.indexOf("SAY", 1) - input_sn.indexOf("1P", 1));
                    }
                    else if (input_sn.includes('1P') && input_sn.includes('2P') && !input_sn.includes('1V')) {
                        const sn = input_sn.substr(input_sn.indexOf("SDH"), 12);
                        const partNO = input_sn.substr(input_sn.indexOf('2P'), 12);
                        document.getElementById("check_label-SN").value = sn;
                        document.getElementById("check_label-PARTNO").value = partNO;
                    }
                    //**! NCT-240924-Cut new label format (get Skuno after SN) */
                    else if (input_sn.includes('1P') && input_sn.match(new RegExp('1P', 'g')).length == 2 && !input_sn.includes('1V')) {
                        const sn = input_sn.substr(input_sn.indexOf("SDH"), 12);
                        const partNO = input_sn.substr(input_sn.lastIndexOf('1P'), 13);
                        document.getElementById("check_label-SN").value = sn;
                        document.getElementById("check_label-PARTNO").value = partNO;
                    }
                    //**! NCT-250321-Cut new label format (get Skuno with length = 13, like 400.40001.400) */
                    else if(input_sn.substring(input_sn.indexOf('1P') + 2, input_sn.indexOf('SDH')).length == 13){
                        const sn = input_sn.substr(input_sn.indexOf("SDH"), 12);
                        const partNO = input_sn.substring(input_sn.indexOf('1P') + 2, input_sn.indexOf('SDH'));
                        document.getElementById("check_label-SN").value = sn;
                        document.getElementById("check_label-PARTNO").value = partNO;
                    }
                    else {                        
                        document.getElementById("check_label-SN").value = input_sn.substr(input_sn.indexOf("SDH"), 12);
                        document.getElementById("check_label-PARTNO").value = input_sn.substr(input_sn.indexOf("1P"), input_sn.indexOf("SDH", 1) - input_sn.indexOf("1P", 1));
                    }
                    if ($('#check_label-PARTNO').val().substring(0, 6) == "1PU81B" || $('#check_label-PARTNO').val().substring(0, 5) == "1P95.") {
                        $('#check_label-PARTNO').val($('#check_label-PARTNO').val().substring(0, 13));
                    }
                    Partno_KeyPress();
                }
            } else if (input_sn.length > 15 && input_sn.trim().substring(0, 8) == "UNSN8011") {
                input_sn = input_sn.trim();
                document.getElementById("check_label-PARTNO").value = input_sn.substring(0, 8);
                document.getElementById("check_label-SN").value = input_sn.substr(input_sn.indexOf("UN8011") + 6, 11);
                Partno_KeyPress();
            } else {
                $('#check_label-PARTNO').focus();
            }
        }
    });
    $("#check_label-PARTNO").keypress(function (event) {
        var keycode = event.keycode ? event.keycode : event.which;
        if (keycode == "13") {
            Partno_KeyPress();
        }
    });
}
function Partno_KeyPress() {
    var input_sn = document.getElementById("check_label-SN").value;
    var input_partno = document.getElementById("check_label-PARTNO").value;
    input_sn = input_sn.trim();
    get_radiobtn();
    if (input_sn.length == "" || input_partno.length == "") {
        show_error("Empty input is not allowed,please check the input!");
        document.getElementById("check_label-SN").Focus();
        document.getElementById("check_label-SN").select();
        $('#check_label-PARTNO').val("");
        return;
    }
    if (input_sn.length < 11) {
        show_error("SN: " + input_sn + " length error", "Error Information");
        document.getElementById("check_label-SN").Focus();
        document.getElementById("check_label-SN").select();
        $('#check_label-PARTNO').val("");
        return;
    }
    const arrLength = [13, 6, 15, 11, 14, 17, 8, 12];
    if (!arrLength.includes(input_partno.length)) {
        show_error("PartNo: " + input_partno + " length error", "Error Information");
        document.getElementById("check_label-SN").Focus();
        document.getElementById("check_label-SN").select();
        $('#check_label-PARTNO').val("");
        return;
    }

    if (input_sn.substring(0, 3) == "SDH") {
        input_sn = input_sn.substring(1, 12);
    }

    if (input_sn.substring(0, 3) == "SAY") {
        input_sn = input_sn.substring(1, 12);
    }
    if (input_partno.substring(0, 2) == "1P" || input_partno.substring(0, 2) === "2P") {
        input_partno = input_partno.substring(2, input_partno.length);
    }
    check_label(input_sn, input_partno);
}
function get_radiobtn() {
    var radioInputs = document.getElementsByName('radio-styled-color');
    radioInputs.forEach(function (input) {
        if (input.checked) {
            isChecked_radio = input.getAttribute('data-val');
        }
    })
}
function radio_css() {
    // Primary
    $(".control-primary").uniform({
        radioClass: 'choice',
        wrapperClass: 'border-primary-600 text-primary-800'
    });

    // Danger
    $(".control-danger").uniform({
        radioClass: 'choice',
        wrapperClass: 'border-danger-600 text-danger-800'
    });

    // Success
    $(".control-success").uniform({
        radioClass: 'choice',
        wrapperClass: 'border-success-600 text-success-800'
    });

    // Warning
    $(".control-warning").uniform({
        radioClass: 'choice',
        wrapperClass: 'border-warning-600 text-warning-800'
    });

    // Info
    $(".control-info").uniform({
        radioClass: 'choice',
        wrapperClass: 'border-info-600 text-info-800'
    });

    // Custom color
    $(".control-custom").uniform({
        radioClass: 'choice',
        wrapperClass: 'border-indigo-600 text-indigo-800'
    });
}
function check_label(serial_number, skuno) {
    get_radiobtn();
    switch (isChecked_radio) {
        case '1':
            check_type_1(serial_number, skuno);
            break;
        case '2':
            check_type_2(serial_number, skuno);
            break;
        case '3':
            check_type_3(serial_number, skuno);
            break;
        case '4':
            check_type_4(serial_number, skuno);
            break;
        case '5':
            check_type_5(serial_number, skuno);
            break;
        default:
            show_error("Please choose type label need check!");
    }
}
function show_success(message) {
    var label_result = document.querySelector('label[for="check_label_btnSearch"]');
    label_result.style.color = "green";
    label_result.textContent = message;
}
function show_error(message) {
    var label_result = document.querySelector('label[for="check_label_btnSearch"]');
    label_result.style.color = "red";
    label_result.textContent = message;
}
function save_log(emp_no, action_type, action_desc, message) {
    data_input = {
        'IN_DB': in_db,
        'IN_SP': in_sp,
        'IN_EVENT': 'SAVE_LOG',
        'IN_DATA': "{'EMP_NO':'" + emp_no + "','ACTION_TYPE':'" + action_type + "','ACTION_DESC':'" + action_desc + "','IP_CLIENT':'" + sessionStorage.getItem('IP_CLIENT') + "'}"
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                show_success(message);
            } else {
                show_error("SAVE LOG FAIL!");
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
function check_type_1(serial_number, skuno) {
    data_input = {
        'IN_DB': in_db,
        'IN_SP': in_sp,
        'IN_EVENT': 'CHECK_TYPE_1',
        'IN_DATA': "{'SYSSERIALNO':'" + serial_number + "','SKUNO':'" + skuno + "'}"
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var sn_input = document.getElementById('check_label-SN');
                sn_input.select();
                var emp_no = sessionStorage.getItem("EMP_NO");
                var action_type = 'LABEL_CHECK_TYPE_1';
                var action_desc = serial_number + '; ' + skuno;
                save_log(emp_no, action_type, action_desc, "Check SN:  " + serial_number + "  OK!");
            } else {
                var sn_input = document.getElementById('check_label-SN');
                sn_input.value = '';
                sn_input.select();
                show_error(response.Message);
            }
        })
        .catch(error => {
            show_error(error);
            console.error('Error during POST request:', error);
        });

}
function check_type_2(serial_number, skuno) {
    data_input = {
        'IN_DB': in_db,
        'IN_SP': in_sp,
        'IN_EVENT': 'CHECK_TYPE_2',
        'IN_DATA': "{'SYSSERIALNO':'" + serial_number + "','SKUNO':'" + skuno.substring(0, 8) + "'}"
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var sn_input = document.getElementById('check_label-SN');
                sn_input.select();
                var emp_no = sessionStorage.getItem("EMP_NO");
                var action_type = 'LABEL_CHECK_TYPE_2';
                var action_desc = serial_number + '; ' + skuno;
                save_log(emp_no, action_type, action_desc, "Check SN: " + serial_number + "  OK!");
            } else {
                var sn_input = document.getElementById('check_label-SN');
                sn_input.value = '';
                sn_input.select();
                show_error(response.Message);
            }
        })
        .catch(error => {
            show_error(error);
            console.error('Error during POST request:', error);
        });
}
function check_type_3() {
    console.log('check_type_3');
}
function check_type_4() {
    console.log('check_type_4');
}
function check_type_5(serial_number, skuno) {
    data_input = {
        'IN_DB': in_db,
        'IN_SP': in_sp,
        'IN_EVENT': 'CHECK_TYPE_5',
        'IN_DATA': "{'SYSSERIALNO':'" + serial_number + "','SKUNO':'" + skuno + "'}"
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var emp_no = sessionStorage.getItem("EMP_NO");
                var action_type = 'CHECK_TYPE_5';
                var action_desc = serial_number + ';' + skuno;
                save_log(emp_no, action_type, action_desc, "Check SN:" + serial_number + " OK!");
            } else {
                var sn_input = document.getElementById('check_label-SN');
                sn_input.value = '';
                sn_input.select();
                show_error(response.Message);
            }
        })
        .catch(error => {
            show_error(error);
            console.error('Error during POST request:', error);
        });
}
