whs_return_in_dp = sessionStorage.getItem("DB_NAME");
whs_return_in_sp = "MES1.WHS_OTHER";

var dataSN = [];
let Check_Cust_PN = '';

const whs_return_label_TableHead = [
    { data: 'TR_SN' },
    { data: 'CUST_PN' },
    { data: 'MFR_PN' },
    { data: 'DC' },
    { data: 'LC' },
    { data: 'QTY' },
    { data: 'MFR_NAME' }
];

script_input = '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';

$(function () {
    $('#whs_return_label_function-name').html(function_name);
});

$('#whs_other_sap_doc').keydown(function (event) {
    var sap_doc = $('#whs_other_sap_doc').val().trim();
    if (event.keyCode === 13) {
        if (sap_doc === '') {
            whs_other_show_message("Warning", "SAP DOC can not be null!", "#EF5350", "warning");
            $("#whs_return_sap_doc").focus();
        } else {
            console.log(`check sap ${sap_doc}` + check_format('number', sap_doc));
            if(!check_format('number', sap_doc)){
                whs_other_show_message("Warning", "Please enter only number for SAPDOC!", "#EF5350", "warning");
                $("#whs_return_sap_doc").focus();
            }
            else{
                $('#whs_other_tr_sn').removeAttr('readonly').focus();
                $('#whs_other_tr_sn').focus();
            }
        }
    }
});

$("#whs_other_reason").keydown(function (e) {
    if (e.keyCode === 13) {
        $('#whs_other_sap_doc').removeAttr('readonly').focus();
        $('#whs_other_sap_doc').focus();
    }
});

$('#cbbTO').change(function () {
    if ($(this).val() !== "") {
        $('#whs_other_reason').removeAttr('readonly').focus();
        $('#whs_other_qty').val(0);
    } else {
        $('#whs_other_reason').attr('readonly', 'readonly');
    }
});

$("#whs_other_tr_sn").keydown(function (e) {
    if (e.keyCode === 13) {
        let tr_sn = $('#whs_other_tr_sn').val().trim();
        let rs = checkFormatSN(tr_sn);
        if (rs.slice(0, 2) !== 'OK') {
            whs_other_show_message("Warning", `${rs}`, "#EF5350", "warning");
            $('#whs_other_tr_sn').focus();
            return;
        }
        else {
            let cbbTO = $('#cbbTO').val().trim();
            let TxtSapDoc = $('#whs_other_sap_doc').val().trim();
            let TxtReason = $('#whs_other_reason').val().trim();
            let TxtTRSN = $('#whs_other_tr_sn').val().trim().toUpperCase();
            let mac = '';
            let ip = sessionStorage.getItem("IP_CLIENT").trim();;
            let emp = sessionStorage.getItem('EMP_NO');
            let currentQty = parseInt($('#whs_other_qty').val());
            let current_PN = Check_Cust_PN;

            data_input = {
                'IN_DB': whs_return_in_dp,
                'IN_SP': whs_return_in_sp,
                'IN_EVENT': 'CHECK_SN',
                "IN_DATA": "{'TO': '" + cbbTO +
                    "', 'SAP_DOC': '" + TxtSapDoc +
                    "', 'REASON': '" + TxtReason +
                    "', 'TR_SN': '" + TxtTRSN +
                    "', 'MAC': '" + mac +
                    "', 'IP': '" + ip +
                    "', 'EMP': '" + emp +
                    "'}"
            }
            call_api(data_input)
                .then(response => {
                    if (response.Message.substring(0, 2).toUpperCase() === 'OK' && response.Code === '1') {
                        var dt = RemoveNull(response.Data);
                        if (dt.length > 0) {
                            dataTemp = RemoveNull(response.Data);
                            let new_Cust_PN = dataTemp[0]['CUST_PN'];
                            let new_QTY = parseInt(dataTemp[0]['QTY']);
                            
                            // dataTemp.forEach(table => {
                            //     dataSN.push(table);
                            // });

                            dataSN.unshift(...dataTemp);
                            show_datagrid(dataSN, '#whs_other_data_table', script_input);
                            if (current_PN === new_Cust_PN) {
                                let SumQTY = currentQty + new_QTY;
                                $('#whs_other_qty').val(SumQTY.toString());
                            } else {
                                $('#whs_other_qty').val(new_QTY);
                            }
                            Check_Cust_PN = new_Cust_PN;
                            whs_other_show_message("Success", `To ${cbbTO} success.`, "green", "success");
                            $('#whs_other_tr_sn').val('');
                            $('#whs_other_tr_sn').focus();
                        }
                    } else {
                        whs_other_show_message("Error", response.Message, "#EF5350", "error");
                        clearData();
                        whs_other_reset_data_table();
                    }
                })
                .catch(error => {
                    whs_other_show_message("Call API Fail", error, "#EF5350", "error")
                    clearData();
                    whs_other_reset_data_table();
                });
        }
    }
});

// -------------------------- Function --------------------------
function checkFormatSN(tr_sn) {
    if (tr_sn === '') {
        return "FAIL S/N CAN NOT BE NULL, PLEASE INPUT S/N!";
    }

    const pattern = /^[A-Za-z][0-9]+$/;
    if (!pattern.test(tr_sn)) {
        return "FAIL FORMAT S/N WRONG, PLS CHECK AGAIN!";
    }

    if (tr_sn.length !== 12) {
        return `FAIL Invalid SN length [${tr_sn.length}/12] , PLS CHECK AGAIN!`;
    }
    return "OK Pass check";
}

function clearData() {
    $('#cbbTO').val('');
    $('#whs_other_sap_doc').prop('readonly', true);
    $('#whs_other_reason').prop('readonly', true);
    $('#whs_other_tr_sn').prop('readonly', true);
    $('#whs_other_sap_doc').val('');
    $('#whs_other_reason').val('');
    $('#whs_other_tr_sn').val('');
    $('#whs_other_qty').val('');
}

function whs_other_show_message(title, text, color, type) {
    const messageArea = document.getElementById('whs_other_message');
    messageArea.value = `[${title}]\n${text}`;
    if (type === 'success') {
        messageArea.style.color = 'green';
    } 
    else if (type === 'warning'){
        messageArea.style.color = 'coral';
    }
    else if (type === 'error') {
        messageArea.style.color = 'red';
    }

    messageArea.scrollTop = messageArea.scrollHeight;
}

function whs_other_reset_data_table() {
    $('#whs_other_div_data_table').html('<table id="whs_other_data_table" class="table datatable-basic datatable-button-init-basic table-bordered table-striped table-hover"></table>');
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
        newTable.classList.add("table", "datatable-basic", "datatable-button-init-basic", "table-bordered", "table-striped", "table-hover", "encoding-rules");
        divTable.appendChild(newTable);
    }
    catch (error) {
    }
}


function check_format(type, data){
    if (type === 'number') {
        const strData = String(data);
        return /^\d+$/.test(strData);
    }
}
// -------------------------- end Function --------------------------

