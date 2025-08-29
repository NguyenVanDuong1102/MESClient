

setInterval(mes_ams_checkSession, 60000);
$(function () {
    $("#mes_ams_txtHi").text("Hi "+  sessionStorage.getItem("EMP_NAME"));
    $("#mes_ams_txtEmp_no").text( sessionStorage.getItem("EMP_NO"));
    $("#mes_ams_txtEmp_name").text( sessionStorage.getItem("EMP_NAME"));
    $("#mes_ams_txtEmail").text(sessionStorage.getItem("EMAIL"));
  
    mes_ams_checkSession();
    $('#mes_ams_btnLogout').click(function () {

        swal({
            title: "Logout",
            text: "Are you sure you want to logout?",
            type: "warning",
            showCancelButton: true,
            confirmButtonColor: "#2196F3",
            confirmButtonText: "Yes",
            cancelButtonText: "No"
        },
            function (isConfirm) {
                if (isConfirm) {
                    mes_ams_logout();
                }
            });
    });
    $('div[onload]').trigger('onload');

    page_load = (window.location.search == '') ? 'mes_ams.html' : window.location.href.substr(window.location.href.indexOf('?') + 1).substr(0, window.location.href.substr(window.location.href.indexOf('?') + 1).indexOf('&')) + '.html';
    $("#main_content").load(page_load);
});
function mes_ams_checkSession() {
    var loginTime = sessionStorage.getItem('TIME_SESSION');
    if (loginTime) {
        var now = new Date().getTime();
        var timeDiff = now - loginTime;
        var minutesElapsed = Math.floor(timeDiff / 60000);
        if (minutesElapsed >= 100) {
            sessionStorage.clear();
            sessionStorage.setItem('DIRECT', 'MES_AMS');
            window.location.href = "../login.html";
            console.log('Session has expired. Logging out...');
        } else {
            console.log(minutesElapsed + ' minutes elapsed. Session still active.');
        }
    } else {
        if (sessionStorage.getItem("EMP_NO") === null) {
            sessionStorage.setItem('DIRECT', 'MES_AMS');
            window.location.href = "../login.html";
        }
        console.log('User not logged in.');
    }
}
function mes_ams_logout() {
    username = sessionStorage.getItem("EMP_NO");
    ip_client = sessionStorage.getItem("IP_CLIENT");

    call_api_new(sessionStorage.getItem("DB_NAME"), sessionStorage.getItem("SP_CORE"), 'LOGOUT', ip_client.padEnd(20, ' ') + username)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                //sessionStorage.removeItem("EMP_NO");
                sessionStorage.clear();

                sessionStorage.setItem('DIRECT', 'MES_AMS');
                window.location.href = "../login.html";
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
}