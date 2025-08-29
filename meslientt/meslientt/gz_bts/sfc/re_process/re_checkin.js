let in_db = sessionStorage.getItem("DB_NAME");
let in_sp = "AP.RE_CHECKIN";
let re_checkinTextArea = document.getElementById('re_checkin_textarea_message');

$(function () {
    console.log("abc");
    $("#re_checkin_function_name").html(function_name);
    $("#re_checkin_input_sn").focus();

    $('#re_checkin_input_sn').keypress(function (event) {
        var keycode = event.keycode ? event.keycode : event.which;
        if(keycode == "13"){
            event.preventDefault();
            re_checkin_scan_sn();
        }
    });
});

function re_checkin_scan_sn() {
    try {
        re_checkinTextArea.textContent = "";
        if ($('#re_checkin_input_sn').val().trim() == "") {
            re_checkinTextArea.style.color = "red";
            re_checkinTextArea.textContent = "SN is null, please input SN!";
            $("#re_checkin_input_sn").focus();
            $("#re_checkin_input_sn").select();
            return;
        }
   
        data_input = {
            'IN_DB': in_db,
            'IN_SP': in_sp,
            'IN_EVENT': 'CHECK_SN',
            'IN_DATA': "{ 'SYSSERIALNO' : '" + $('#re_checkin_input_sn').val().toUpperCase().trim() + "', 'EMP_NO' : '" + sessionStorage.getItem("EMP_NO").trim() + "',  'LANGUAGE' : '" + sessionStorage.getItem("LANGUAGE").trim() + "' }"
        }
        call_api(data_input)
            .then(response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK') {
                    re_checkinTextArea.style.color = "green";
                    re_checkinTextArea.textContent = $('#re_checkin_input_sn').val().toUpperCase() + " " + response.Message;
                    $("#re_checkin_input_sn").focus();
                    $("#re_checkin_input_sn").select();

                } else {
                    re_checkinTextArea.style.color = "red";
                    re_checkinTextArea.textContent = response.Message;
                    $("#re_checkin_input_sn").focus();
                    $("#re_checkin_input_sn").select();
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

function show_success(titile, text, reload) {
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




