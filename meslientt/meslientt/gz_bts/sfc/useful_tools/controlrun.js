var selectedQTY = 0;

$(document).ready(function() {
    $('#function-name').html(function_name);
    $('#txtUser').text(sessionStorage.getItem("EMP_NO"));
    $('#txtIP').text(sessionStorage.getItem("IP_CLIENT"));
    $('#txtAPI').text(strULR_API.substring(0,31));
    radType(); 

//      su kien click vao nut new
        $('#btnNew').click(function(){
                var inData
                if( $('#rdByWO').prop("checked") ){
                        inData = "BY_WO";
                }else{
                        inData = "BY_SSN";
                }
                data_input = {
                        'IN_DB': strDB,
                        'IN_SP': "AP.EFOXPROGRAM",
                        'IN_EVENT': 'GET_CTR_NO',
                        'IN_DATA': inData
                }
                call_api(data_input, function(response) {
                        if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                                var dt = RemoveNull(response.Data); 
                                var ctr = dt[0].CTR_NO
                                $('#txtCTRNO').val(ctr)
                                $("#txtCTRNO").prop('disabled', true);
                                $("#txtWoOrSN").focus();
                                $("#txtWoOrSN").select();
                        } else {
                                swal({
                                        title: "Call API Fail",
                                        text: response.Message,
                                        confirmButtonColor: "#EF5350",
                                        type: "error"
                                });
                        }
                });
        })

//      su kien sao wo hoac ssn        
        $("#txtWoOrSN").keyup(function(e){
                if(e.keyCode === 13){
                        scanWO();
                }
        })

        $("#rdSelectALL").click(function(){
                selectAllListSN();
        })

        $("#rdCancelSelect").click(function(){
                cancelSelectListSN();
        })

        $('#checkboxListSN').on('change', function(){
                selectedQTY = 0;
                var checkboxes = document.querySelectorAll('#checkboxListSN .checkbox input[type="checkbox"]');
                for(var i = 0; i < checkboxes.length; i++){
                        if(checkboxes[i].checked == true)
                        selectedQTY ++;
                }
                $("#txtSelectQTY").text(selectedQTY);
        })

        $('#btnSave').click(function(){
                save(); 
        })
});

function radType(){
    var rdByWO = document.getElementById("rdByWO");
    var rdBySSN = document.getElementById("rdBySSN");
    rdByWO.addEventListener("click",function(){
            document.getElementById("lblWO").innerHTML = "WO:";
    });
    rdBySSN.addEventListener("click",function(){
            document.getElementById("lblWO").innerHTML = "SSN:";
    });
}

function selectAllListSN(){
        var checkboxes = document.querySelectorAll('#checkboxListSN .checkbox input[type="checkbox"]');
        for(var i = 0; i < checkboxes.length; i++){
                checkboxes[i].checked = true;
        }
        selectedQTY = checkboxes.length;
        $("#txtSelectQTY").text(selectedQTY);
}

function cancelSelectListSN(){
        var checkboxes = document.querySelectorAll('#checkboxListSN .checkbox input[type="checkbox"]');
        for(var i = 0; i < checkboxes.length; i++){
                checkboxes[i].checked = false;
        }
        $("#txtSelectQTY").text("0");
}

function checkEventPoint(){
        var eventPoint = 0;
        var checkboxes = document.querySelectorAll('#listControlPoint .checkbox input[type="checkbox"]');
        for(var i = 0; i < checkboxes.length; i++){
                if(checkboxes[i].checked == true){
                        eventPoint++;
                }
        }
        if(eventPoint != 0){
                return true;
        }else{
                return false;
        }
}



function scanWO(){
        if($("#txtCTRNO").val().trim() == ""){
                swal({
                        title: "Scan Fail",
                        text: "CRT_NO is null, please click button New!#vui lòng click vào nút NEW trước!",
                        confirmButtonColor: "#EF5350",
                        type: "error"
                });
                $("#txtWoOrSN").focus();
                $("#txtWoOrSN").select();
                return ;
        }

        if($("#txtWoOrSN").val().trim() == ""){
                swal({
                        title: "Scan Fail",
                        text: "WO is null, please input WO!#Vui lòng nhập công lệnh!",
                        confirmButtonColor: "#EF5350",
                        type: "error"
                });
                $("#txtWoOrSN").attr("readonly", false);        
                $("#txtWoOrSN").focus();
                $("#txtWoOrSN").select(); 
                return ;
        }

        data_input = {
                'IN_DB': strDB,
                'IN_SP': "AP.EFOXPROGRAM",
                'IN_EVENT': 'CTR_CHECK_WO',
                'IN_DATA': $("#txtWoOrSN").val()
        }
        $("#checkboxListSN").html("");
        if( $('#rdByWO').prop("checked")){
                call_api(data_input, function(response) {
                        if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                                var dt = RemoveNull(response.Data);  
                                $("#txtQTY").text(dt.length);                                             
                                $.each(dt,function(index, item){
                                        var checkbox = $("<input>").attr({
                                                type: "checkbox",
                                                id: "checkbox" + index,
                                                class: "checkboxSN"
                                        });
                                        var label = $("<label>").attr("for", "checkbox" + item.SYSSERIALNO).text(item.SYSSERIALNO)
                                        
                                        //var listItem = $("<li>").append(checkbox, label);
                                        var listItems = $('<div class = "checkbox">').append(checkbox, label);
                                        $("#checkboxListSN").append(listItems);
                                })
                                $("#rdCancelSelect").prop("checked", true);

                                var data_input1 = {
                                        'IN_DB': strDB,
                                        'IN_SP': "AP.EFOXPROGRAM",
                                        'IN_EVENT': 'CTR_GET_EVENTPOINT',
                                        'IN_DATA': "BY_WO".padEnd(30, ' ') + $("#txtWoOrSN").val().padEnd(30, ' ')
                                }
                                
                                $("#listControlPoint").html("");
                                call_api(data_input1, function(response) {
                                        if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                                                var dt1 = RemoveNull(response.Data);                                                                
                                                $.each(dt1,function(index, item){
                                                        var checkbox = $("<input>").attr({
                                                                type: "checkbox",
                                                                id: "checkbox" + index,
                                                        });
                                                        var label = $("<label>").attr("for", "checkbox" + item.EVENTPOINT).text(item.EVENTPOINT)                                                                                                                                              
                                                        var listItems = $('<div class = "checkbox">').append(checkbox, label);
                                                        $("#listControlPoint").append(listItems);
                                })
                                        }else{
                                                swal({
                                                        title: "Call API Fail",
                                                        text: response.Message,
                                                        confirmButtonColor: "#EF5350",
                                                        type: "error"
                                                }); 
                                                $("#txtWoOrSN").focus();
                                                $("#txtWoOrSN").select();
                                                return ;
                                        }
                                });
                        } else {
                                swal({
                                        title: "Call API Fail",
                                        text: response.Message,
                                        confirmButtonColor: "#EF5350",
                                        type: "error"
                                });
                                $("#txtWoOrSN").focus();
                                $("#txtWoOrSN").select();
                                return ;
                        }
                });
        }    
}

function save(){   
        if($("#txtCTRNO").val().trim() == ""){
                swal({
                        title: "Scan Fail",
                        text: "CRT_NO is null, please click button New!#Vui lòng click nút New trước!",
                        confirmButtonColor: "#EF5350",
                        type: "error"
                });
                return ;
        }

        if($("#txtWoOrSN").val().trim() == ""){
                if( $('#rdByWO').prop("checked")){
                        var message = "WO is null, please input WO!#Vui lòng nhập công lệnh!";
                }
                else{
                        var message = "SSN is null, please input SSN!#Vui lòng nhập SN!";
                }
                swal({
                        title: "Scan Fail",
                        text: message,
                        confirmButtonColor: "#EF5350",
                        type: "error"
                });
                $("#txtWoOrSN").focus();
                $("#txtWoOrSN").select();
                return ;
        }

        if($("#txtSelectQTY").text() == "0"){
                swal({
                        title: "Scan Fail",
                        text: "Plese chose SN!#Chưa có SN nào được chọn, vui lòng chọn SN!",
                        confirmButtonColor: "#EF5350",
                        type: "error"
                });
                return;
        }

        if(!checkEventPoint()){
                swal({
                        title: "Scan Fail",
                        text: "Plese chose Control Point!#Chưa có trạm nào được chọn, vui lòng chọn trạm!",
                        confirmButtonColor: "#EF5350",
                        type: "error"
                });
                return;
        }

}