let in_db = sessionStorage.getItem("DB_NAME");
let arrayStation = [];
var arraySSN;
var TYPE_CONTROL;
let in_sp = "AP.QA_HOLD";
let script_input = '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
	'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
	'<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
	'<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
	'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
	'<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';
let script1 = '<script type="text/javascript" src="assets/js/plugins/forms/selects/bootstrap_multiselect.js"></script>' +
    '<script type="text/javascript" src="assets/js/pages/form_multiselect.js"></script>';

var snInfor, notificationString, textArea = document.getElementById('qa_hold_textarea_message'),
    selectStation = document.getElementById('rework_by_sn_select_station'),
    inputWO = document.getElementById('qa_hold_input_wo_or_sn');
lblCtrNo = document.getElementById('qa_hold_lblCtrNo');
var rdByWO = document.getElementById("qa_hold_rdByWO");
var rdBySSN = document.getElementById("qa_hold_rdBySSN");
$(document).ready(function () {
    $('.select-border-color').select2({
        dropdownCssClass: 'border-teal border-lg',
        containerCssClass: '',
        tags: true,
        tokenSeparators: [",", " "]
    });

    $("#qa_hold_function_name").html(function_name);
    $("#qa_hold_input_wo_or_sn").focus();
    console.log("123");
    radType();

    //su kien click vao nut new
    $('#qa_hold_btn_new').click(function () {
        lblCtrNo.innerText = "";
        var inData;
        if ($('#qa_hold_rdByWO').prop("checked")) {
            inData = "BY_WO";
        } else {
            inData = "BY_SSN";
        }
        data_input = {
            'IN_DB': in_db,
            'IN_SP': in_sp,
            'IN_EVENT': 'GET_CTR_NO',
            'IN_DATA': inData
        }
        call_api(data_input)
            .then(response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                    var dt = RemoveNull(response.Data);
                    var ctr = dt[0].CTR_NO
                    if (dt.length > 0) {
                        lblCtrNo.innerText = ctr;
                        $("#qa_hold_input_wo_or_sn").attr("readonly", false);
                        inputWO.focus();
                        inputWO.select();
                        textArea.style.color = "green";
                        textArea.textContent = response.Message;
                    }
                    else {
                        swal({
                            title: "Message",
                            text: "No data.",
                            confirmButtonColor: "#EF5350",
                            type: "error"
                        });
                    }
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
    })

    //      su kien sao wo hoac ssn        
    $("#qa_hold_input_wo_or_sn").keyup(function (e) {
        if (e.keyCode === 13) {
            scanWO();
        }
    })

    //      su kien save
    $("#qa_hold_btn_submit").click(function (e) {
        remove_old_add_new_table('qa_hold_div_table', 'qa_hold_table');
        qa_hold_save();
    })

});


function radType() {
    rdByWO.addEventListener("click", function () {
        document.getElementById("qa_hold_lblWOorSSN").innerText = "WO:";
        TYPE_CONTROL = "BY_WO";
    });
    rdBySSN.addEventListener("click", function () {
        document.getElementById("qa_hold_lblWOorSSN").innerText = "SSN:";
        TYPE_CONTROL = "BY_SSN";
    });
}

async function scanWO() {
    if (lblCtrNo.innerText == "") {
        textArea.style.color = "red";
        textArea.textContent = "CRT_NO is null, please click button New!";
        $("#qa_hold_input_wo_or_sn").focus();
        $("#qa_hold_input_wo_or_sn").select();
        return;
    }

    if ($("#qa_hold_input_wo_or_sn").val().trim() == "") {
        textArea.style.color = "red";
        textArea.textContent = "WO or SSN is null, please input!";
        $("#qa_hold_input_wo_or_sn").focus();
        $("#qa_hold_input_wo_or_sn").select();
        return;
    }
    textArea.textContent = "";
    
    if ($('#qa_hold_rdByWO').prop("checked")) {
        data_input = {
            'IN_DB': in_db,
            'IN_SP': in_sp,
            'IN_EVENT': 'CHECK_WO',
            'IN_DATA':  "{'WORKORDERNO': '" + $("#qa_hold_input_wo_or_sn").val() + "', 'LANGUAGE': '" + sessionStorage.getItem("LANGUAGE") + "'}"
        }
        await call_api(data_input)
            .then(response => {
                if (response.Message.substring(0, 2).toUpperCase() != 'OK') {
                    textArea.style.color = "red";
                    textArea.textContent = response.Message;
                    $("#qa_hold_input_wo_or_sn").focus();
                    $("#qa_hold_input_wo_or_sn").select();
                } else {
                    textArea.style.color = "green";
                    textArea.textContent = response.Message;
                    var dt = RemoveNull(response.Data);
                    var stringHtml = '';
                    stringHtml += '<optgroup label="' + 'Station' + '">';
                    for (var i = 0; i < dt.length; i++) {
                        stringHtml = stringHtml + '<option value="' + dt[i].EVENTPOINT + '">' + dt[i].EVENTPOINT + '</option>'
                    }
                    // stringHtml += '<optgroup label="Other"><option value="other">Other permissions</option>'
                    $('#qa_hold_select_station').html(stringHtml);
                    $('#qa_hold_btn_submit').prop('disabled', false);
                    // data_input = {
                    //     'IN_DB': in_db,
                    //     'IN_SP': in_sp,
                    //     'IN_EVENT': 'GET_EVENTPOINT',
                    //     'IN_DATA': "{'TYPE_CONTROL': 'BY_WO', 'INPUT': '" + $("#qa_hold_input_wo_or_sn").val() + "'}"
                    // }
                    // call_api(data_input)
                    //     .then(response => {
                    //         if (response.Message.substring(0, 2).toUpperCase() != 'OK') {
                    //             textArea.style.color = "red";
                    //             textArea.textContent = response.Message;
                    //         } else {
                    //             textArea.style.color = "green";
                    //             textArea.textContent = response.Message;
                    //             var dt = RemoveNull(response.Data);
                    //             var stringHtml = '';
                    //             stringHtml += '<optgroup label="' + 'Station' + '">';
                    //             for (var i = 0; i < dt.length; i++) {
                    //                 stringHtml = stringHtml + '<option value="' + dt[i].EVENTPOINT + '">' + dt[i].EVENTPOINT + '</option>'
                    //             }
                    //             // stringHtml += '<optgroup label="Other"><option value="other">Other permissions</option>'
                    //             $('#qa_hold_select_station').html(stringHtml);
                    //             $('#qa_hold_btn_submit').prop('disabled', false);
                    //         }
                    //     })
                    //     .catch(error => {
                    //         swal({
                    //             title: "Call API Fail",
                    //             text: error,
                    //             confirmButtonColor: "#EF5350",
                    //             type: "error"
                    //         });
                    //         console.error('Error during POST request:', error);
                    //     });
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

    }else{
        arraySSN = $("#qa_hold_input_wo_or_sn").val().replace(/\s+/g, ",");
        if(arraySSN.indexOf(",") > 0){
            SN = arraySSN.substring(0, arraySSN.indexOf(","));
        }
        else{
            SN = arraySSN;
        }

        data_input = {
            'IN_DB': in_db,
            'IN_SP': in_sp,
            'IN_EVENT': 'CHECK_SSN',
            'IN_DATA':  "{'SYSSERIALNO': '" + SN + "', 'LANGUAGE': '" + sessionStorage.getItem("LANGUAGE") + "'}"
        }
        await call_api(data_input)
            .then(response => {
                if (response.Message.substring(0, 2).toUpperCase() != 'OK') {
                    textArea.style.color = "red";
                    textArea.textContent = response.Message;
                    $("#qa_hold_input_wo_or_sn").focus();
                    $("#qa_hold_input_wo_or_sn").select();
                } else {
                    textArea.style.color = "green";
                    textArea.textContent = response.Message;
                    var dt = RemoveNull(response.Data);
                    var stringHtml = '';
                    stringHtml += '<optgroup label="' + 'Station' + '">';
                    for (var i = 0; i < dt.length; i++) {
                        stringHtml = stringHtml + '<option value="' + dt[i].EVENTPOINT + '">' + dt[i].EVENTPOINT + '</option>'
                    }
                    $('#qa_hold_select_station').html(stringHtml);
                    $('#qa_hold_btn_submit').prop('disabled', false); 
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
}

async function qa_hold_save() {
    if (lblCtrNo.innerText == "") {
        textArea.style.color = "red";
        textArea.textContent = "CRT_NO is null, please click button New!";
        $("#qa_hold_input_wo_or_sn").focus();
        $("#qa_hold_input_wo_or_sn").select();
        return;
    }

    if ($("#qa_hold_input_wo_or_sn").val().trim() == "") {
        textArea.style.color = "red";
        textArea.textContent = "WO or SSN is null, please input!";
        $("#qa_hold_input_wo_or_sn").focus();
        $("#qa_hold_input_wo_or_sn").select();
        return;
    }
    if ($("#qa_hold_textarea_reason").val().trim() == "") {
        textArea.style.color = "red";
        textArea.textContent = "Reason is null, please input!";
        $("#qa_hold_textarea_reason").focus();
        $("#qa_hold_textarea_reason").select();
        return;
    }   

    if ($('#qa_hold_rdRightPoint').prop("checked")) {
        TYPE_STATION = "RIGHTPOINT";       
        arrayStation = $("#qa_hold_select_station").val();
        if (arrayStation == "" || arrayStation == null) {
            textArea.style.color = "red";
            textArea.textContent = "Station is null, please choose station!";
            return;
        }
    } else {
        arrayStation = "NO NEED";
        TYPE_STATION = "HOLDWIP";
    }

    if ($('#qa_hold_rdByWO').prop("checked")) {
        WO = $("#qa_hold_input_wo_or_sn").val().trim();
        TYPE_CONTROL = "BY_WO"
    }else{
        WO = "NO NEED";
        TYPE_CONTROL = "BY_SSN"
    }

    data_input = {
        'IN_DB': in_db,
        'IN_SP': in_sp,
        'IN_EVENT': 'CTR_SAVE_DATA',
        'IN_DATA': "{'TYPE_CONTROL': '"+TYPE_CONTROL+
                   "', 'WORKORDERNO': '" + WO  + 
                   "', 'CTR_NO': '" + $('#qa_hold_lblCtrNo').text() + 
                   "', 'EMP_NO' : '" + sessionStorage.getItem("EMP_NO").trim() + 
                   "', 'TYPE_STATION' : '" + TYPE_STATION + 
                   "', 'LIST_STATION': '" + arrayStation.toString() + 
                   "', 'REASON' : '" + $('#qa_hold_textarea_reason').val().trim().replace(/['\t]/g, '') + 
                   "', 'LIST_SSN': '" + arraySSN + "'}"
    }
    
    await call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() != 'OK') {
                textArea.style.color = "red";
                textArea.textContent = response.Message;
            } else {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {                   
                    show_datagrid(dt, '#qa_hold_table', script_input);
                }
                textArea.style.color = "green";
                textArea.textContent = response.Message;
                $('#qa_hold_lblCtrNo').text('');
                $("#qa_hold_input_wo_or_sn").attr("readonly", true);
                $('#qa_hold_btn_submit').prop('disabled', true);   
                $('#qa_hold_select_station').html("");
                $('#qa_hold_textarea_reason').val('');
                $('#qa_hold_input_wo_or_sn').val('');     
                $('#qa_hold_group_station .select2-selection__choice').html("");            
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

function remove_old_add_new_table(divID, tableID) {
    try {
        // Remove old table
        let divChild = document.getElementById(tableID + '_wrapper');
        let divTable = document.getElementById(divID);
        divTable.removeChild(divChild);

        // ADD NEW TABLE
        let newTable = document.createElement("table");
        newTable.setAttribute('id', tableID);
        newTable.classList.add("table", "datatable-basic", "datatable-button-init-basic", "table-bordered", "table-striped", "table-hover");
        divTable.appendChild(newTable);
    }
    catch (error) {
    }
}

function show_error(titile, text) {
    swal({
        title: titile,
        text: text,
        confirmButtonColor: "#EF5350",
        type: "error",
    });
}

function show_success(titile, text, reload = true) {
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

function show_warning(titile, text) {
    swal({
        title: titile,
        text: text,
        type: "warning",
        confirmButtonColor: "#2196F3",
    });
}

