// by namnyc ver:8.0.1 promax
// Namdz là một coder giỏi với nhiều năm kinh nghiệm trong ngành công nghệ thông tin.
// Anh nổi tiếng với khả năng viết code trong sáng, dễ hiểu và có thể xử lý các bài toán phức tạp một cách tối ưu.
// Code của Namdz không chỉ ngắn gọn mà còn có thể tái sử dụng ở nhiều nơi và hiếm khi xảy ra lỗi.
// Một ngày nọ, một nhân viên yếu kém trong công ty tình cờ đọc được những dòng code của Namdz.
// Anh ta cảm thấy vô cùng vui mừng và sung sướng, như tìm thấy một kho báu quý giá.
//Với lòng nhiệt huyết, anh ta bắt tay vào nghiên cứu và học tập từ những dòng code đó.
// Nhờ sự hướng dẫn gián tiếp từ Namdz, kỹ thuật của anh nhân viên yếu kém đã tiến bộ vượt bậc.
// Anh ta không chỉ cải thiện kỹ năng lập trình mà còn được mọi người trong công ty kính trọng.
// Sự thay đổi này không chỉ giúp anh ta tự tin hơn trong công việc mà còn thu hút sự chú ý của nhiều cô gái trong công ty.
// Từ đó, Namdz không chỉ là một coder giỏi mà còn là nguồn cảm hứng cho những người xung quanh, giúp họ phát triển
// và đạt được những thành tựu mới trong sự nghiệp.
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

var script_input ='<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>'
 +'<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>'
+'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' 
+  '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' ;
var script_input2 = 
'<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
'<script type="text/javascript" src="assets/js/plugins/forms/selects/bootstrap_select.min.js"></script>' +
'<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>';



async function SFC(IN_SP, IN_EVENT, IN_DATA) {
  var IN_DB = GetConfig("DB_NAME");
   if (IN_DB == "APHT")
    {
      IN_DB = "SFCHT";
    }
    if (IN_DB == "APTEST")
    {
        IN_DB = "SFCTEST";
    }
    IN_DATA.N_IP = GetConfig("IP_CLIENT");
    data_input = {
        'IN_DB': IN_DB,
        'IN_SP': IN_SP,
        'IN_EVENT': IN_EVENT,
        'IN_DATA': JSON.stringify(IN_DATA)
    }
  return CallApi(data_input);
}
async function AP(IN_SP, IN_EVENT, IN_DATA) {
    var IN_DB = GetConfig("DB_NAME");
    if (IN_DB == "SFCHT")
    {
        IN_DB = "APHT";
    }
    if (IN_DB == "SFCTEST")
    {
        IN_DB = "APTEST";
    }
    IN_DATA.N_IP = GetConfig("IP_CLIENT");
    data_input = {
        'IN_DB': IN_DB,
        'IN_SP': IN_SP,
        'IN_EVENT': IN_EVENT,
        'IN_DATA': JSON.stringify(IN_DATA)
    }
    return CallApi(data_input);
  }
var isDebug = false;
function Debug()
{
    isDebug = true;
}
async function CallApi(data) {
    if (isDebug)
    {
        console.log(data);
    }
    var response = call_api(data);
    if (isDebug)
    {
        console.log(response);
    }
    return response;
}
function GetConfig(Key)
{
    return window.sessionStorage.getItem(Key);
}
function SetConfig(Key, Value)
{
    return window.sessionStorage.setItem(Key, Value);
}
function getMessage(response)
{
    var message = response.Message;
        if (response.Code == "0")
        {
            throw new Error("Api Fail:" + message);
        }
        if (response.Data == null || response.Data == "")
        {
            throw new Error("Api Fail:" + message);
        }
    return message;
}

function getResultOK(response)
{
   try
   {
     var mes = getMessage(response);
     if (mes.toUpperCase().indexOf("OK") !=-1)
     {
        Success(mes);
        return true;
     }
     else
     {
        Fail(mes);
     }
   }
   catch (Err)
   {
     Fail(Err.message);
   }
   return false;
}

function getTable(response)
{
    if (response.Data == "" || response.Data == null)
    {
        return null;
    }
   return response.Data;
}

async function NamdzAP(App_name, event, data = {})
{
    debugger
    try
    {
        var response = await AP(App_name, event, data);
        return {
            "Message" : getMessage(response),
            "Data" : getTable(response),
            "Code" :  response.Code
        }
    }
    catch(Err)
    {
        Fail('CALL IT | ' +Err.message);
        throw Err;
    }
}
async function NamdzSFC(App_name, event, data = {})
{
    try
    {
        var response = await SFC(App_name, event, data);
        return {
            "Message" : getMessage(response),
            "Data" : getTable(response),
            "Code" :  response.Code
        }
    }
    catch(Err)
    {
        Fail('CALL IT | ' +Err.message);
        throw Err;
    }
}
function Fail(Message)
{
    swal({
        title: "Fail",
        text: Message,
        confirmButtonColor: "#EF5350",
        type: "error"
    });
}
function Success(Message)
{
    swal({
        title: "SUCCESS",
        text: Message,
        confirmButtonColor: "#4CAF50",
        type: "success",
    });
}
function ConfirmDelete(fun)
{
    swal({
        title: "Cảnh báo",
        text: "Bạn thực sự muốn xóa item này?",
        type: "warning",
        showCancelButton: true,
        confirmButtonColor: "#2196F3",
        confirmButtonText: "Yes",
        cancelButtonText: "No"
    },
    function(isConfirm){
        if (isConfirm) {
            fun();
        }
    });
}
function ShowTable(data, TableId, ACTION = null) {
    var tb = '<table id="'+ TableId + '" class="table datatable-basic datatable-button-init-basic table-bordered table-striped table-hover"></table>';
    $('#' + TableId + '_table' ).html(tb);
    if (ACTION != false)
    {
        data = data.map(item => {
            if ("ACTION" in item)
            {
                var actionID =  item.ACTION;
                var actionHTML = "";
                if (ACTION.indexOf("update") != -1)
                {
                    actionHTML += 
                    '<li class="text-primary-600"><a href="#" data-val="' + actionID + '" data-toggle="modal" class="'+TableId+'_update" ><i class="icon-pencil7"></i></a></li>';
                }
                if (ACTION.indexOf("confirm") != -1)
                {
                    actionHTML += 
                    '<li class="text-primary-600"><a href="#" data-val="' + actionID + '" data-toggle="modal" class="'+TableId+'_confirm" ><i class="icon-checkmark-circle"></i></a></li>';
                }
                if (ACTION.indexOf("delete") != -1)
                {
                    actionHTML += 
                    '<li class="text-danger-600"><a href="#" data-val="' + actionID + '" data-toggle="modal" class= "'+TableId+'_delete" ><i class="icon-trash"></i></a></li>';
                }

               item.ACTION = 
                '<ul class="icons-list" style="text-align: center;">' +  actionHTML + '</ul>';
                }
            return item;
        });
    }
    
    thead = '<thead><tr class="bg-primary">';
	$.each(data[0], function (i, dt_thead) {
		thead += '<th>' + i.toUpperCase() + '</th>';
	});
	thead += '</tr></thead>';

	tbody = '<tbody>';
	$.each(data, function (i, dt_tbody) {
		tbody += '<tr>';
		$.each(dt_tbody, function (key, val_data) {
            if (val_data == null)
            {
                tbody += '<td></td>';
            }
            else
            {
                tbody += '<td>' + val_data + '</td>';
            }
			
		});
		tbody += '</tr>';
	});
	tbody += '</tbody>';
    $('#' +TableId).html(thead + tbody);
    $('#script').html(script_input);
    
}
//by namnyc
function GetRowData(Table, elemen)
{
    var Row = {};
    const parentElement = $(elemen).closest('tr');
    Row.rowid = $(elemen).data('val');
    var rowdata = $('#' + Table).DataTable().row(parentElement).data();
    var headerRow = $('#' + Table).DataTable().table().header().querySelectorAll('th');
    var headerData = [];
    headerRow.forEach(function(cell) {
    headerData.push(cell.innerText);
    });
    headerData.forEach((key, index) => {
        Row[key] = rowdata[index];
    });
    
     return Row;
}

async function  ModelNamePicker(element)
{
    $(element).selectpicker();
    var Result =  await NamdzSFC("SFIS1.EXEC_API_QUERY","MODEL_NAME_LIST");
    $(element).append($('<option>', {
        value: "NAMDZ",
        text:  "NAMDZ"
    }));
    $.each(Result.Data, function (i, item) {
        $(element).append($('<option>', {
            value: item.MODEL_NAME,
            text: item.MODEL_NAME
        }));

    });
    $(element).selectpicker('refresh');
}
async function  ShowPicker(name,element)
{
    $(element).selectpicker();
    var Result =  await NamdzSFC("SFIS1.EXEC_API_QUERY",name);
    $.each(Result.Data, function (i, item) {
        $(element).append($('<option>', {
            value: item.VALUE,
            text: item.NAME
        }));

    });
    $(element).selectpicker('refresh');
}
async function EMP_DPT_Picker(element, DPT)
{
    $(element).selectpicker();
    var Result =  await NamdzSFC("SFIS1.EXEC_API_QUERY","EMP_DPT_LIST", {DPT: DPT});
    $(element).append($('<option>', {
        value: "NAMDZ",
        text:  "NAMDZ"
    }));
    $.each(Result.Data, function (i, item) {
        $(element).append($('<option>', {
            value: item.EMP_NO,
            text: item.EMP_NO + "-" + item.EMP_NAME
        }));

    });
    $(element).selectpicker('refresh');
}

function isIT()
{
    return sessionStorage.MENU_LEVEL_1.indexOf('IT_Config') !=- 1;
}