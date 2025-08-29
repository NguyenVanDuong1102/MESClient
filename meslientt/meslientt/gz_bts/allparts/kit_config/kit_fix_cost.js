kit_fix_cost_in_db = sessionStorage.getItem("DB_NAME");
kit_fix_cost_in_sp = "MES1.KIT_FIX_COST";

$(function(){
    $('#kit_fix_cost_tr_sn').keypress(function(event){
        if (event.which === 13){
            event.preventDefault();
            kit_fix_cost_submit();
        }
    });

    $('#kit_fix_cost_btn_submit').click(function(){
        kit_fix_cost_submit();
    });
});

function kit_fix_cost_submit() {
    var tr_sn = $('#kit_fix_cost_tr_sn').val().trim();
    var login_emp = sessionStorage.getItem("EMP_NO").trim();
    var ip_client = sessionStorage.getItem("IP_CLIENT").trim();

    if (tr_sn === '') {
        $('#kit_fix_cost_message').text('PLEASE ENTER TR_SN!').css("color", "red");
    }
    else {
        data_input = {
            'IN_DB': kit_fix_cost_in_db,
            'IN_SP': kit_fix_cost_in_sp,
            'IN_EVENT': 'SUBMIT',
            'IN_DATA': '{"TR_SN": "' + tr_sn + '", "LOGIN_EMP": "' + login_emp + '", "IP_CLIENT": "' + ip_client + '"}'
        }
        call_api(data_input)
            .then(response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                    var dt = RemoveNull(response.Data);
                    if (dt.length > 0) {
                        $('#kit_fix_cost_tr_sn').focus();
                        $('#kit_fix_cost_tr_sn').select();
                        $('#kit_fix_cost_message').text('OK TR_SN CAN BE USED.').css("color", "green");
                    }
                } else {
                    $('#kit_fix_cost_message').text(response.Message).css("color", "red");
                    $("#kit_fix_cost_tr_sn").focus();
                    $('#kit_fix_cost_tr_sn').select();
                }
            })
            .catch(error => {
                $('#kit_fix_cost_message').text('Call API Fail.').css("color", "red");
            });
    }
}