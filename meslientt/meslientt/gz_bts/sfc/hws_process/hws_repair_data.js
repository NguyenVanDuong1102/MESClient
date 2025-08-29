let in_db = sessionStorage.getItem("DB_NAME");
let in_sp = "AP.HWS_REPAIR_DATA";
let statusRun = true;
const loaderElements = document.querySelectorAll('.hws_repair_data_loader');
const inputSN = $("#hws_repair_data_sn");
const inputCSN = $("#hws_repair_data_cserialno");
const inputKpNo = $("#hws_repair_data_kp_no");
const inputLocation = $("#hws_repair_data_location");
const inputQty = $("#hws_repair_data_qty");
const inputRemark = $("#hws_repair_data_remark");
const btnSubmit = $("#hws_repair_data_btn_submit");
const btnSave = $("#hws_repair_data_btn_save");
const btnClear = $("#hws_repair_data_btn_clear");
const tableData = $("#hws_repair_data_show_data");
const btnConfirmDel = $("#hws_repair_data_btn_confirm_delete");
let rownID;

let script_input = '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';
let script_select = '<script type="text/javascript" src="assets/js/plugins/forms/selects/bootstrap_select.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/pages/form_bootstrap_select.js"></script>';
var textAreaMessage = document.getElementById('hws_repair_data_textarea_message')
$(document).ready(function () {
    $('#hws_repair_data_function_name').html(function_name);
    inputSN.keypress(function (event) {
        var keycode = event.keycode ? event.keycode : event.which;
        if (keycode == "13") {
            let strSN = inputSN.val().trim();
            if (!strSN) {
                show_message("SN is null, Please input SN!", "red");
                return false;
            }
            let regexSN = /[^a-zA-Z0-9]/;
            if (regexSN.test(strSN)) {
                show_message("SN invalid", "red");
                inputSN.select();
                return false;
            }
            hws_repair_data_check_sn(strSN);
        }
    });

    btnSave.click(function () {
        let strSN = inputSN.val().trim();
        let strCSN = inputCSN.val().trim();
        let strKpNo = inputKpNo.val().trim();
        let strLocation = inputLocation.val().trim();
        let strQty = inputQty.val().trim();
        let strRemark = inputRemark.val().trim();
        let regex = /[^a-zA-Z0-9\s,.()\/\\_-]/;
        if (!strSN) {
            show_message("Sysserialno is null, Please input sysserialno", "red");
            inputSN.focus();
            return false;
        }
        if (!strCSN) {
            show_message("Cserialno is null, please input Cserialno", "red");
            inputCSN.focus();
            return false;
        }
        if (!strKpNo) {
            show_message("KP_NO is null, please input KP_NO", "red");
            inputKpNo.focus();
            return false;
        }
        if (!strLocation) {
            show_message("Location is null, please input Location", "red");
            inputLocation.focus();
            return false;
        }
        if (!strQty) {
            show_message("Qty is null, please input Qty", "red");
            inputQty.focus();
            return false;
        }
        if (!strRemark) {
            show_message("Remark is null, please input Remark", "red");
            inputRemark.focus();
            return false;
        }

        if(regex.test(strCSN)){
            show_message("Cserialno invalid!", "red");
            inputCSN.select();
            return false;
        }
        if(regex.test(strKpNo)){
            show_message("KP_NO invalid!", "red");
            inputKpNo.select();
            return false;
        }
        if(regex.test(strLocation)){
            show_message("Location invalid!", "red");
            inputLocation.select();
            return false;
        }
        if(regex.test(strQty)){
            show_message("Qty invalid!", "red");
            inputQty.select();
            return false;
        }
        if(regex.test(strRemark)){
            show_message("Qty invalid!", "red");
            inputRemark.select();
            return false;
        }
        hws_repair_data_save();
    });

    btnClear.click(function () {
        clearData("clear");
    });
    btnSubmit.click(function () {
        hws_repair_data_submit();
    });

    btnConfirmDel.click(function () {
		hws_repair_data_delete_row(rowID);
		$('#hws_repair_data_delete_modal').modal('toggle');
	});
    console.log("abc")
    $('#hws_repair_data_delete_modal').on('show.bs.modal', function (event) {
		rowID = $(event.relatedTarget).data('val');
	});
});

function delay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

async function hws_repair_data_check_sn(strSN) {
    data_input = {
        'IN_DB': in_db,
        'IN_SP': in_sp,
        'IN_EVENT': 'CHECK_SN',
        'IN_DATA': "{'EMP_NO' : '" + sessionStorage.getItem("EMP_NO").trim() + 
                   "', 'SYSSERIALNO': '" + strSN + 
                   "', 'LANGUAGE' : '" + sessionStorage.getItem("LANGUAGE").trim() + "'}"
    }
    statusRun = false;
    hws_repair_data_blockUI();
    await call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                hws_repair_data_show_datagrid(dt, tableData, script_input);
                if (dt.length > 0) {
                    btnSubmit.prop("disabled", false);
                }
                inputCSN.focus();
                textAreaMessage.style.color = "green";
                textAreaMessage.textContent = response.Message;
                inputSN.prop("disabled", true);
                btnClear.prop("disabled", false);
                btnSave.prop("disabled", false);
            } else {
                textAreaMessage.style.color = "red";
                textAreaMessage.textContent = response.Message;
                inputSN.select();
            }
            statusRun = true;
            hws_repair_data_UnblockUI();
        })
        .catch(error => {
            statusRun = true;
            hws_repair_data_UnblockUI();
            swal({
                title: "Call API Fail",
                text: error,
                confirmButtonColor: "#EF5350",
                type: "error"
            });
            console.error('Error during POST request:', error);
        });
}

const clearData = function(type){
    btnSubmit.prop("disabled", true);
    inputCSN.val("");
    inputKpNo.val("");
    inputLocation.val("");
    inputQty.val("");
    inputRemark.val("");
    if(type == "save"){
        inputCSN.focus();
    }
    else{
        btnSave.prop("disabled", true);
        btnClear.prop("disabled", true);
        inputSN.prop("disabled", false);
        inputSN.val("");
        inputSN.focus();
    }
}

async function hws_repair_data_save() {
    data_input = {
        'IN_DB': in_db,
        'IN_SP': in_sp,
        'IN_EVENT': 'SAVE',
        'IN_DATA': "{'SYSSERIALNO':'" + inputSN.val().toUpperCase().trim() + 
                   "', 'CSERIALNO' : '" + inputCSN.val().trim() + 
                   "', 'KP_NO' : '" + inputKpNo.val().trim() + 
                   "', 'LOCATION':'" + inputLocation.val().trim() + 
                   "', 'QTY':'" + inputQty.val().trim() + 
                   "', 'REMARK':'" + inputRemark.val().trim() + 
                   "', 'EMP_NO': '" + sessionStorage.getItem("EMP_NO").trim() + 
                   "', 'LANGUAGE': '" + sessionStorage.getItem("LANGUAGE") + 
                   "', 'IP_CLIENT': '" + sessionStorage.getItem("IP_CLIENT") + "'}"
    }
    statusRun = false;
    hws_repair_data_blockUI();
    await call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                clearData("save");
                show_message(response.Message, "green");
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    hws_repair_data_show_datagrid(dt, tableData, script_input);
                    btnSubmit.prop("disabled", false);
                }
            } else {
                show_message(response.Message, "red");
            }
            statusRun = true;
            hws_repair_data_UnblockUI();
        })
        .catch(error => {
            statusRun = true;
            hws_repair_data_UnblockUI();
            swal({
                title: "Call API Fail",
                text: error,
                confirmButtonColor: "#EF5350",
                type: "error"
            });
            console.error('Error during POST request:', error);
        });
}

async function hws_repair_data_submit() {
    data_input = {
        'IN_DB': in_db,
        'IN_SP': in_sp,
        'IN_EVENT': 'SUBMIT',
        'IN_DATA': "{'SYSSERIALNO':'" + inputSN.val().toUpperCase().trim() + 
                   "', 'EMP_NO': '" + sessionStorage.getItem("EMP_NO").trim() + 
                   "', 'LANGUAGE': '" + sessionStorage.getItem("LANGUAGE") + 
                   "', 'IP_CLIENT': '" + sessionStorage.getItem("IP_CLIENT") + "'}"
    }
    statusRun = false;
    hws_repair_data_blockUI();
    await call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                clearData("submit");
                hws_repair_data_show_datagrid("", tableData, script_input);
                show_message(response.Message, "green");
            } else {
                show_message(response.Message, "red");
            }
            statusRun = true;
            hws_repair_data_UnblockUI();
        })
        .catch(error => {
            statusRun = true;
            hws_repair_data_UnblockUI();
            swal({
                title: "Call API Fail",
                text: error,
                confirmButtonColor: "#EF5350",
                type: "error"
            });
            console.error('Error during POST request:', error);
        });
}


async function hws_repair_data_delete_row(rowID) {
    data_input = {
        'IN_DB': in_db,
        'IN_SP': in_sp,
        'IN_EVENT': 'DELETE_REPAIR_DATA',
        'IN_DATA': "{'ROWID':'" + rowID + 
                   "', 'SYSSERIALNO': '" + inputSN.val().toUpperCase().trim() +
                   "', 'EMP_NO': '" + sessionStorage.getItem("EMP_NO").trim() + 
                   "', 'LANGUAGE': '" + sessionStorage.getItem("LANGUAGE") + 
                   "', 'IP_CLIENT': '" + sessionStorage.getItem("IP_CLIENT") + "'}"
    }
    statusRun = false;
    hws_repair_data_blockUI();
    await call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                hws_repair_data_show_datagrid(dt, tableData, script_input);
                show_message(response.Message, "green");
            } else {
                show_message(response.Message, "red");
            }
            statusRun = true;
            hws_repair_data_UnblockUI();
        })
        .catch(error => {
            statusRun = true;
            hws_repair_data_UnblockUI();
            swal({
                title: "Call API Fail",
                text: error,
                confirmButtonColor: "#EF5350",
                type: "error"
            });
            console.error('Error during POST request:', error);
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

const show_message = function (message, color) {
    textAreaMessage.style.color = color;
    textAreaMessage.textContent = message;
};


// Hàm Block UI
function hws_repair_data_blockUI() {
    $(loaderElements).block({
        message: '<i class="icon-spinner6 spinner" style="font-size: 40px"></i>',
        overlayCSS: {
            backgroundColor: '#1B2024',
            opacity: 0.15,
            cursor: 'wait'
        },
        css: {
            border: 0,
            padding: 0,
            backgroundColor: 'none',
            color: '#fff',
        }
    });
}

// Hàm Unblock UI
function hws_repair_data_UnblockUI() {
    return new Promise((resolve) => {
        const interval = setInterval(() => {
            if (statusRun === true) {
                clearInterval(interval);
                $(loaderElements).unblock();
                resolve(); 
            }
        }, 100);
    });
}

const hws_repair_data_show_datagrid = function(dt, id_table, script) {
    /*-----Begin Add thead-----*/
	thead = '<thead><tr class="bg-primary">';
	$.each(dt[0], function (i, dt_thead) {
		if(i.trim().toUpperCase()  == 'RADIO' || i.trim().toUpperCase()  == 'CHECKBOX')
			thead += '<th></th>';
		else
			thead += '<th>' + i.toUpperCase() + '</th>';
	});
	thead += '</tr></thead>';
	/*-----End Add thead------*/
	
	/*-----Begin Add tbody-----*/
	tbody = '<tbody>';
	$.each(dt, function (i, dt_tbody) {
		tbody += '<tr>';
		$.each(dt_tbody, function (key, val_data) {
			if (key.trim().toUpperCase() == 'ACTION')
			{
				tbody += '<td>' +
							'<ul class="icons-list" style="text-align: center;">' +
								'<li class="text-danger-600"><a href="#" data-val="' + val_data + '" data-toggle="modal" data-target="#hws_repair_data_delete_modal"><i class="icon-trash"></i></a></li>' +
							'</ul>' +
						'</td>';
			}
			else
			{
				tbody += '<td>' + val_data + '</td>';
			}
		});
		tbody += '</tr>';
	});
	tbody += '</tbody>' + script;
	/*-----End Add tbody-----*/
	$(id_table).html(thead + tbody);
	$('.table').removeClass("datatable-button-init-basic");
}