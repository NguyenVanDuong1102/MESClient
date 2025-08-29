 //#region A DI ĐÀ PHẬT
var script_input = '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>'
    + '<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>'
    + '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>'
    + '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>';
var script_input2 =
    '<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/forms/selects/bootstrap_select.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>';


async function SFC(IN_SP, IN_EVENT, IN_DATA) {
    var IN_DB = GetConfig("DB_NAME");
    if (IN_DB == "APHT") {
        IN_DB = "SFCHT";
    }
    if (IN_DB == "APTEST") {
        IN_DB = "SFCTEST";
    }
    IN_DATA.N_IP = GetConfig("IP_CLIENT");
    if (IN_DATA.EMP_NO == undefined)
    {
        IN_DATA.EMP_NO = GetConfig("EMP_NO");
    }
    data_input = {
        'IN_DB': IN_DB,
        'IN_SP': IN_SP,
        'IN_EVENT': IN_EVENT,
        'IN_DATA': JSON.stringify(IN_DATA)
    }
    return  CallApi(data_input);
}
async function AP(IN_SP, IN_EVENT, IN_DATA) {
    var IN_DB = GetConfig("DB_NAME");
    if (IN_DB == "SFCHT") {
        IN_DB = "APHT";
    }
    if (IN_DB == "SFCTEST") {
        IN_DB = "APTEST";
    }
    IN_DATA.N_IP = GetConfig("IP_CLIENT");
    if (IN_DATA.EMP_NO == undefined)
    {
        IN_DATA.EMP_NO = GetConfig("EMP_NO");
    }
    data_input = {
        'IN_DB': IN_DB,
        'IN_SP': IN_SP,
        'IN_EVENT': IN_EVENT,
        'IN_DATA': JSON.stringify(IN_DATA)
    }
    return  CallApi(data_input);
}
async function SFC_SFTP_DOWLOAD(IN_SP, IN_EVENT, IN_DATA) {
    var IN_DB = GetConfig("DB_NAME");
    if (IN_DB == "APHT") {
        IN_DB = "SFCHT";
    }
    if (IN_DB == "APTEST") {
        IN_DB = "SFCTEST";
    }
    IN_DATA.N_IP = GetConfig("IP_CLIENT");
    data_input = {
        'IN_DB': IN_DB,
        'IN_SP': IN_SP,
        'IN_EVENT': IN_EVENT,
        'IN_DATA': JSON.stringify(IN_DATA)
    }
    const response = await fetch(apiUrl.replace('MES/CallAPI', 'SFTP/DownloadFile'), {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(data_input)
    });
    if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
    }
    const blob = await response.blob();
    const fileName = IN_DATA.FileName;
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}
async function SFC_SFTP_DELETE(IN_SP, IN_EVENT, IN_DATA) {
    var IN_DB = GetConfig("DB_NAME");
    if (IN_DB == "APHT") {
        IN_DB = "SFCHT";
    }
    if (IN_DB == "APTEST") {
        IN_DB = "SFCTEST";
    }
    IN_DATA.N_IP = GetConfig("IP_CLIENT");
    data_input = {
        'IN_DB': IN_DB,
        'IN_SP': IN_SP,
        'IN_EVENT': IN_EVENT,
        'IN_DATA': JSON.stringify(IN_DATA)
    }
    debugger
    return CallApiPath (data_input, apiUrl.replace('MES/CallAPI', 'SFTP/DeleteFile'));
}

async function CallApiPath(data_input ,API_PATH) {
    const response = await fetch(API_PATH, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(data_input)
    });
    return response.json();
}

var isDebug = false;
function Debug() {
    isDebug = true;
    devtool();
}

function Time() {
    const now = new Date();
    const hours = now.getHours(); // Lấy giờ (0-23)
    const minutes = now.getMinutes(); // Lấy phút (0-59)
    const seconds = now.getSeconds(); // Lấy giây (0-59)
    return hours + ":" + minutes + ":" + minutes + ":" + seconds;
}
async function CallApi(data) {
    if (isDebug) {
        console.log(Time(), data);
        console.debug(Time(), data);
    }
    var response = call_api(data);
    return response;
}
function GetConfig(Key) {
    return window.sessionStorage.getItem(Key);
}
function SetConfig(Key, Value) {
    return window.sessionStorage.setItem(Key, Value);
}
function getMessage(response) {
    var message = response.Message;
    if (response.Code == "0") {
        throw new Error("Api Fail:" + message);
    }
    // if (response.Data == null || response.Data == "")
    // {
    //      throw new Error("Không có dữ liệu");
    //   }
    return message;
}


function getResultOK(response, timer = null) {
    try {
        var mes = getMessage(response, timer);
        if (mes.toUpperCase().indexOf("OK") != -1) {
            Success(mes);
            return true;
        }
        else {
            Fail(mes);
        }
    }
    catch (Err) {
        Fail(Err.message);
    }
    return false;
}
function getResult(response, timer = null) {
    try {
        var mes = getMessage(response, timer);
        if (mes.toUpperCase().indexOf("OK") != -1) {
           // Success(mes);
            return true;
        }
        else {
            Fail(mes);
        }
    }
    catch (Err) {
        Fail(Err.message);
    }
    return false;
}


function getResultOKAndTable(response) {
    if (response.Code == "0") {
        throw new Error("Api Fail:" + response.Message);
    }

    if (response.Message.toUpperCase().indexOf("OK") == -1) {
        throw new MyError(response.Message);
    }
    if (getTable(response) == null) {
        throw new MyError('Không có dữ liệu');
    }
    Success(response.Message);
    return true;
}
function getTableOK(response) {
    if (response.Code == "0") {
        throw new Error("Api Fail:" + response.Message);
    }

    if (response.Message.toUpperCase().indexOf("OK") == -1) {
        throw new MyError(response.Message);
    }
    if (getTable(response) == null) {
        throw new MyError('Không có dữ liệu');
    }
    return true;
}
function getFirst(response) {
    if (response.Code == "0") {
        throw new Error("Api Fail:" + response.Message);
    }

    if (response.Message.toUpperCase().indexOf("OK") == -1) {
        throw new MyError(response.Message);
    }
    if (getTable(response) == null) {
        throw new MyError('Không có dữ liệu');
    }
    return response.Data[0];
}

function getTable(response) {
    if (response.Data == "" || response.Data == null || response.Data.length == 0) {
        return null;
    }
    return response.Data;
}

async function NamdzAP(App_name, event, data = {}) {
    try {
        WaitLoading();
        var response = await AP(App_name, event, data);
        EndWaitLoading();
        if (isDebug) {
            console.log({
                "Message": getMessage(response),
                "Data": getTable(response),
                "Code": response.Code
            });
        }
        return {
            "Message": getMessage(response),
            "Data": getTable(response),
            "Code": response.Code
        }
    }
    catch (Err) {
        EndWaitLoading();
        Fail('CALL IT | ' + Err.message);
        throw Err;
    }
}
async function NamdzSFC(App_name, event, data = {}) {
    try {
        WaitLoading();
        var response = await SFC(App_name, event, data);
        EndWaitLoading();
        if (isDebug) {
            console.log({
                "Message": getMessage(response),
                "Data": getTable(response),
                "Code": response.Code
            });
        }
        return {
            "Message": getMessage(response),
            "Data": getTable(response),
            "Code": response.Code
        }
    }
    catch (Err) {
        EndWaitLoading();
        Fail('CALL IT | ' + Err.message);
        throw Err;
    }
}
function Fail(Message) {
    swal({
        title: "Fail",
        text: Message,
        confirmButtonColor: "#EF5350",
        type: "error"
    });
}
function Success(Message, timer = null) {
    console.info(Time(), Message);
    var box = {
        title: "SUCCESS",
        text: Message,
        confirmButtonColor: "#4CAF50",
        type: "success",
    }
    if (box != null) {
        box.timer = timer;
    }
    swal(box);
}
function ConfirmDelete(fun) {
    swal({
        title: "Cảnh báo",
        text: "Bạn thực sự muốn xóa item này?",
        type: "warning",
        showCancelButton: true,
        confirmButtonColor: "#2196F3",
        confirmButtonText: "Yes",
        cancelButtonText: "No"
    },
        function (isConfirm) {
            if (isConfirm) {
                fun();
            }
        });
}

function Confirm_Item(fun) {
    swal({
        title: "Xác nhận",
        text: "Bạn thực sự muốn xác nhận cho mục này?",
        type: "warning",
        showCancelButton: true,
        confirmButtonColor: "#2196F3",
        confirmButtonText: "Yes",
        cancelButtonText: "No"
    },
    function (isConfirm) {
        if (isConfirm) {
            fun();
        }
    });
}

function WaitLoading() {
    try {
        if ($('#processingModal').length === 0) {
            $('body').append(`
                <div id="processingModal" class="modal fade" role="dialog" style="font-size: x-large;">
                    <div class="modal-dialog">
                        <div class="modal-content">
                            <div class="modal-header">
                                <h4 class="modal-title text-primary" id="processingModalLabel">Đang xử lý...</h4>
                            </div>
                            <div class="modal-body text-center">
                                <div class="text-center">
                                    <button id="xx" type="button" class="btn btn-primary">
                                        <span class="glyphicon glyphicon-refresh glyphicon-refresh-animate"></span> LOADING...
                                    </button>
                                    <p class="mt-3">Vui lòng chờ trong giây lát...</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            `);
        }
        $('.modal-backdrop').remove();
        $('#processingModal').modal('show');
    }
    catch (ex) {

    }
    
}
function Sleep(ms) { return new Promise(resolve => setTimeout(resolve, ms)); }

async function EndWaitLoading() {
    try {
        $('#processingModal').modal('hide');
        $('.modal-backdrop').remove();
    }
    catch (ex) {

    }
}
function Confirm(title, message, cback = null) {
    return swal({
        title: title,
        text: message,
        type: "input",
        showCancelButton: true,
        closeOnConfirm: false
    },
        function (inputValue) {
            debugger
            return cback(inputValue);
            if (inputValue != "9999") {
                swal.showInputError("Nhập 9999");
                return false;
            }
            setTimeout(function () {
                swal.close();
                cback();
            }, 100);
            return true;
        }
    );
    ;
}

function ShowTable(data, TableId, ACTION = null) {
    if (data == null)
    {
        return;
    }
    debugger
    var tb = '<table id="' + TableId + '" class="table datatable-basic datatable-button-init-basic table-bordered table-striped table-hover" ></table>';
    $('#' + TableId + '_table').html(tb);
    if (ACTION != false) {
        data = data.map(item => {
            if ("ACTION" in item) {
                var actionID = item.ACTION;
                var actionHTML = "";
                if (ACTION.indexOf("update") != -1) {
                    actionHTML +=
                        '<li class="text-primary-600"><a href="#" data-val="' + actionID + '" data-toggle="modal" class="' + TableId + '_update" ><i class="icon-pencil7"></i></a></li>';
                }
                if (ACTION.indexOf("confirm") != -1) {
                    actionHTML +=
                        '<li class="text-primary-600"><a href="#" data-val="' + actionID + '" data-toggle="modal" class="' + TableId + '_confirm" ><i class="icon-checkmark-circle"></i></a></li>';
                }
                if (ACTION.indexOf("delete") != -1) {
                    actionHTML +=
                        '<li class="text-danger-600"><a href="#" data-val="' + actionID + '" data-toggle="modal" class= "' + TableId + '_delete" ><i class="icon-trash"></i></a></li>';
                }

                item.ACTION =
                    '<ul class="icons-list" style="text-align: center;">' + actionHTML + '</ul>';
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
            if (val_data == null) {
                tbody += '<td></td>';
            }
            else {
                tbody += '<td>' + val_data + '</td>';
            }

        });
        tbody += '</tr>';
    });
    tbody += '</tbody>';

    $('#' + TableId).html(thead + tbody);
    $('#script').html(script_input);
    $('#' + TableId).removeClass("datatable-button-init-basic");
}
//by namnyc
function GetRowData(Table, elemen) {
    var Row = {};
    const parentElement = $(elemen).closest('tr');
    Row.rowid = $(elemen).data('val');
    var rowdata = $('#' + Table).DataTable().row(parentElement).data();
    var headerRow = $('#' + Table).DataTable().table().header().querySelectorAll('th');
    var headerData = [];
    headerRow.forEach(function (cell) {
        headerData.push(cell.innerText);
    });
    headerData.forEach((key, index) => {
        Row[key] = rowdata[index];
    });

    return Row;
}

async function ModelNamePicker(element) {
    $(element).selectpicker();
    var Result = await NamdzSFC("SFIS1.EXEC_API_QUERY", "MODEL_NAME_LIST");
    $(element).append($('<option>', {
        value: "NAMDZ",
        text: "NAMDZ"
    }));
    $.each(Result.Data, function (i, item) {
        $(element).append($('<option>', {
            value: item.MODEL_NAME,
            text: item.MODEL_NAME
        }));

    });
    $(element).selectpicker('refresh');
}
async function ShowPicker(name, element) {
    $(element).selectpicker();
    var Result = await NamdzSFC("SFIS1.EXEC_API_QUERY", name);
    $.each(Result.Data, function (i, item) {
        $(element).append($('<option>', {
            value: item.VALUE,
            text: item.NAME
        }));

    });
    $(element).selectpicker('refresh');
}
async function EMP_DPT_Picker(element, DPT) {
    $(element).selectpicker();
    var Result = await NamdzSFC("SFIS1.EXEC_API_QUERY", "EMP_DPT_LIST", { DPT: DPT });
    $(element).append($('<option>', {
        value: "NAMDZ",
        text: "NAMDZ"
    }));
    $.each(Result.Data, function (i, item) {
        $(element).append($('<option>', {
            value: item.EMP_NO,
            text: item.EMP_NO + "-" + item.EMP_NAME
        }));

    });
    $(element).selectpicker('refresh');
}

function isIT() {
    return sessionStorage.MENU_LEVEL_1.indexOf('IT_Config') != - 1;
}

function Input(text) {
    if (text == undefined) {
        throw new MyError('undefined');
    }
    if (text.trim() == '') {
        throw new MyError('Dữ liệu nhập vào đang bị để trống');
    }
    if (text.indexOf("'") > -1) {
        throw new MyError("Ký tự ' là không được phép");
    }
    return text;
}
function InputVal(Element) {
    try {
        return Input($(Element).val());
    }
    catch (error) {
        if (error.message == "undefined") {
            throw new MyError("IT Kiểm tra trường dữ liệu lấy ra là:" + Element + ". Sai quy tắc, thêm # hoặc . hoặc không tồn tại");
        }

        throw new MyError(Element + ":" + error.message);
    }
}
$(function () {
    if (GetConfig("EMP_NO") == 'V1017526') {
        devtool();
    }
});

async function Venn(NamdzExec, exErr = (err) => {
    if (err instanceof MyError) {
        Fail(err.message);
    }
    else if (err instanceof Error) {
        Fail(err.message);
    }
    else {
        Fail(err.message);
    };
    console.error(err);
}) {
    try {
        debugger
        await NamdzExec();
    }
    catch (error) {
        debugger;
        exErr(error);
    }
}
function devtool() {
    try {
        isDebug = true;
        startWorkerDetection = () => { };
        devtoolsDetector.stop();
    }
    catch (error) {

    }
}

class MyError extends Error {
    constructor(message) {
        super(message);
        this.name = this.constructor.name;
        Error.captureStackTrace(this, this.constructor);
    }
}
