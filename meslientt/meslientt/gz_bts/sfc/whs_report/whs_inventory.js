let in_db = sessionStorage.getItem("DB_NAME");
let in_sp = "AP.WHS_INVENTORY";
let script =
    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';
let script_select = '<script type="text/javascript" src="assets/js/plugins/forms/selects/bootstrap_select.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/pages/form_bootstrap_select.js"></script>';

var whs_inventoryTextArea = document.getElementById('whs_inventory_textarea_message'), selectMoveTo = document.getElementById('whs_inventory_select_move_to');
var today = new Date();
var curentDatemessage = today.getFullYear() + '-' + String(today.getMonth() + 1).padStart(2, '0') + '-' + String(today.getDate()).padStart(2, '0');
var curentDate = today.getFullYear() + '/' + String(today.getMonth() + 1).padStart(2, '0') + '/' + String(today.getDate()).padStart(2, '0');
var idOld = "";

var rowidOld = "";
var cellOld = "";
var SAP_url_api = 'http://10.220.15.107:8088/MESAPI/api/SAP/SAPConnection';

var formattedDate;


$(document).ready(function () {

    $("#whs_inventory_function_name").html(function_name);
    $("#whs_inventory_input_sn").focus();
    //get_whs_inventory_permission();
    $('#whs_inventory_input_sn').keypress(function (event) {
        var keycode = event.keycode ? event.keycode : event.which;
        if (keycode == "13") {
            event.preventDefault();
            whs_inventory_scan_sn();
        }
    });


    $("#whs_inventory_btn_history").click(async function (event) {
        event.preventDefault();

        if ($('#whs_inventory_input_date').val().trim() != "" && $('#whs_inventory_input_date').val().trim() <= curentDatemessage) {
            var inputDate = document.getElementById('whs_inventory_input_date').value;
            formattedDate = inputDate.replace(/-/g, "/");
            const data = document.getElementById(`whs_inventory-div_table-data`);
            data.style.display = 'block';
            const reason = document.getElementById(`whs_inventory-div_table-reason`);
            reason.style.display = 'none';
            const finish = document.getElementById(`whs_inventory-div_table-finish`);
            finish.style.display = 'none';
            const total = document.getElementById(`whs_inventory-div_table-total`);
            total.style.display = 'none';

            const btndata = document.getElementById(`whs_inventory_btn_datatracking`);
            btndata.style.backgroundColor = 'white';
            btndata.style.color = '#2196F3';
            const btnreason = document.getElementById(`whs_inventory_btn_reason`);
            btnreason.style.backgroundColor = '#2196F3';
            btnreason.style.color = 'white';
            const btnfinish = document.getElementById(`whs_inventory_btn_finish`);
            btnfinish.style.backgroundColor = '#2196F3';
            btnfinish.style.color = 'white';

            load_data_tracking();
            load_data_reason();
            load_datatotal();

        }
        else {
            show_warning("Warning", "Kiểm tra lại ngày tháng (FromDate > ToDate OR FromDate > " + curentDatemessage + ")!");
        }
    });
    $("#whs_inventory_btn_loadsap").click(async function (event) {
        event.preventDefault();
        const data = document.getElementById(`whs_inventory-div_table-data`);
        data.style.display = 'block';
        const reason = document.getElementById(`whs_inventory-div_table-reason`);
        reason.style.display = 'none';
        const finish = document.getElementById(`whs_inventory-div_table-finish`);
        finish.style.display = 'none';
        const total = document.getElementById(`whs_inventory-div_table-total`);
        total.style.display = 'none';

        const btndata = document.getElementById(`whs_inventory_btn_datatracking`);
        btndata.style.backgroundColor = 'white';
        btndata.style.color = '#2196F3';
        const btnreason = document.getElementById(`whs_inventory_btn_reason`);
        btnreason.style.backgroundColor = '#2196F3';
        btnreason.style.color = 'white';
        const btnfinish = document.getElementById(`whs_inventory_btn_finish`);
        btnfinish.style.backgroundColor = '#2196F3';
        btnfinish.style.color = 'white';
        get_SAP_data();
        load_data_tracking();
        load_data_reason();
        load_datatotal();

    });

    $("#whs_inventory_btn_loadwhs").click(async function (event) {
        event.preventDefault();
        const data = document.getElementById(`whs_inventory-div_table-data`);
        data.style.display = 'block';
        const reason = document.getElementById(`whs_inventory-div_table-reason`);
        reason.style.display = 'none';
        const finish = document.getElementById(`whs_inventory-div_table-finish`);
        finish.style.display = 'none';
        const total = document.getElementById(`whs_inventory-div_table-total`);
        total.style.display = 'none';

        const btndata = document.getElementById(`whs_inventory_btn_datatracking`);
        btndata.style.backgroundColor = 'white';
        btndata.style.color = '#2196F3';
        const btnreason = document.getElementById(`whs_inventory_btn_reason`);
        btnreason.style.backgroundColor = '#2196F3';
        btnreason.style.color = 'white';
        const btnfinish = document.getElementById(`whs_inventory_btn_finish`);
        btnfinish.style.backgroundColor = '#2196F3';
        btnfinish.style.color = 'white';
        load_whs();
    });
    const data = document.getElementById(`whs_inventory-div_table-data`);
    data.style.display = 'block';
    const reason = document.getElementById(`whs_inventory-div_table-reason`);
    reason.style.display = 'none';
    const finish = document.getElementById(`whs_inventory-div_table-finish`);
    finish.style.display = 'none';
    const total = document.getElementById(`whs_inventory-div_table-total`);
    total.style.display = 'none';
    const btndata = document.getElementById(`whs_inventory_btn_datatracking`);
    btndata.style.backgroundColor = 'white';
    btndata.style.color = '#2196F3';
    formattedDate = curentDate;
    load_data_tracking();
    load_data_reason();
    load_datatotal();


    $("#whs_inventory_btn_datatracking").click(function (event) {
        event.preventDefault();
        const btndata = document.getElementById(`whs_inventory_btn_datatracking`);
        btndata.style.backgroundColor = 'white';
        btndata.style.color = '#2196F3';
        const btnreason = document.getElementById(`whs_inventory_btn_reason`);
        btnreason.style.backgroundColor = '#2196F3';
        btnreason.style.color = 'white';
        const btnfinish = document.getElementById(`whs_inventory_btn_finish`);
        btnfinish.style.backgroundColor = '#2196F3';
        btnfinish.style.color = 'white';
        const data = document.getElementById(`whs_inventory-div_table-data`);
        data.style.display = 'block';
        const reason = document.getElementById(`whs_inventory-div_table-reason`);
        reason.style.display = 'none';
        const finish = document.getElementById(`whs_inventory-div_table-finish`);
        finish.style.display = 'none';
        const total = document.getElementById(`whs_inventory-div_table-total`);
        total.style.display = 'none';
    });
    $("#whs_inventory_btn_reason").click(function (event) {
        event.preventDefault();
        const btndata = document.getElementById(`whs_inventory_btn_datatracking`);
        btndata.style.backgroundColor = '#2196F3';
        btndata.style.color = 'white';
        const btnreason = document.getElementById(`whs_inventory_btn_reason`);
        btnreason.style.backgroundColor = 'white';
        btnreason.style.color = '#2196F3';
        const btnfinish = document.getElementById(`whs_inventory_btn_finish`);
        btnfinish.style.backgroundColor = '#2196F3';
        btnfinish.style.color = 'white';
        const data = document.getElementById(`whs_inventory-div_table-data`);
        data.style.display = 'none';
        const reason = document.getElementById(`whs_inventory-div_table-reason`);
        reason.style.display = 'block';
        const finish = document.getElementById(`whs_inventory-div_table-finish`);
        finish.style.display = 'none';
        const total = document.getElementById(`whs_inventory-div_table-total`);
        total.style.display = 'none';
    });
    $("#whs_inventory_btn_finish").click(function (event) {
        event.preventDefault();
        const btndata = document.getElementById(`whs_inventory_btn_datatracking`);
        btndata.style.backgroundColor = '#2196F3';
        btndata.style.color = 'white';
        const btnreason = document.getElementById(`whs_inventory_btn_reason`);
        btnreason.style.backgroundColor = '#2196F3';
        btnreason.style.color = 'white';
        const btnfinish = document.getElementById(`whs_inventory_btn_finish`);
        btnfinish.style.backgroundColor = 'white';
        btnfinish.style.color = '#2196F3';
        const data = document.getElementById(`whs_inventory-div_table-data`);
        data.style.display = 'none';
        const reason = document.getElementById(`whs_inventory-div_table-reason`);
        reason.style.display = 'none';
        const finish = document.getElementById(`whs_inventory-div_table-finish`);
        finish.style.display = 'block';
        const total = document.getElementById(`whs_inventory-div_table-total`);
        total.style.display = 'block';
    });
});

function remove_old_add_new_table(divID, tableID) {
    try {
        // Remove old table

        let divChild = document.getElementById(tableID + '_wrapper');
        let divTable = document.getElementById(divID);
        divTable.removeChild(divChild);
        divChild.disabled = false;


        // ADD NEW TABLE
        var newTable = document.createElement("table");
        newTable.setAttribute('id', tableID);
        newTable.classList.add("table", "datatable-basic", "datatable-button-init-basic", "table-bordered", "table-striped", "table-hover");
        divTable.appendChild(newTable);
    }
    catch (error) {
    }
}
function load_data_tracking() {


    data_input = {
        'IN_DB': in_db,
        'IN_SP': in_sp,
        'IN_EVENT': 'DATA_TRACKING',
        'IN_DATA': "{'DATE' : '" + formattedDate + "'}"
    }
    //remove_old_add_new_table('whs_inventory_div_table','whs_inventory_show_data');

    console.log(data_input);
    call_api(data_input)
        .then(response => {
            console.log(response.Message);
            if (response.Message.substring(0, 2).toUpperCase() == 'OK') {
                var dttracking = RemoveNull(response.Data);


                script_input = '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';


                show_datagrid_whs_inventory(dttracking, "#whs_inventory-show-data-data", script_input, "#whs_inventory-div_table-data");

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
function load_data_reason() {
    try {

        data_input = {
            'IN_DB': in_db,
            'IN_SP': in_sp,
            'IN_EVENT': 'DATA_REASON',
            'IN_DATA': "{'DATE' : '" + formattedDate + "'}"
        }
        // remove_old_add_new_table('whs_inventory_div_table','whs_inventory_show_data');


        call_api(data_input)
            .then(response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK') {
                    var dtreason = RemoveNull(response.Data);


                    script_input = '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
                        '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
                        '<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
                        '<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
                        '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
                        '<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';




                    show_datagrid_whs_inventory(dtreason, "#whs_inventory-show-data-reason", script_input, "#whs_inventory-div_table-reason");
                    show_datagrid_whs_inventory(dtreason, "#whs_inventory-show-data-finish", script_input, "#whs_inventory-div_table-finish");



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
function load_datatotal() {
    try {

        data_input = {
            'IN_DB': in_db,
            'IN_SP': in_sp,
            'IN_EVENT': 'DATA_TOTAL',
            'IN_DATA': "{'DATE' : '" + formattedDate + "'}"
        }
        // remove_old_add_new_table('whs_inventory_div_table','whs_inventory_show_data');
        call_api(data_input)
            .then(response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK') {
                    var dttotal = RemoveNull(response.Data);

                    if (dttotal.length > 0) {
                        script_input = '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
                            '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
                            '<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
                            '<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
                            '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
                            '<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';

                        remove_old_add_new_table('whs_inventory-div_table-data-total', 'whs_inventory-show-data-total');

                        show_datagrid_whs_inventory(dttotal, "#whs_inventory-show-data-total", script_input, "#whs_inventory-div_table-total");
                        $("#whs_inventory_btn_submit").click(async function (event) {
                            event.preventDefault();
                            const data = document.getElementById(`whs_inventory-div_table-data`);
                            data.style.display = 'block';
                            const reason = document.getElementById(`whs_inventory-div_table-reason`);
                            reason.style.display = 'none';
                            const finish = document.getElementById(`whs_inventory-div_table-finish`);
                            finish.style.display = 'none';
                            const total = document.getElementById(`whs_inventory-div_table-total`);
                            total.style.display = 'none';

                            const btndata = document.getElementById(`whs_inventory_btn_datatracking`);
                            btndata.style.backgroundColor = 'white';
                            btndata.style.color = '#2196F3';
                            const btnreason = document.getElementById(`whs_inventory_btn_reason`);
                            btnreason.style.backgroundColor = '#2196F3';
                            btnreason.style.color = 'white';
                            const btnfinish = document.getElementById(`whs_inventory_btn_finish`);
                            btnfinish.style.backgroundColor = '#2196F3';
                            btnfinish.style.color = 'white';
                            submit();

                        });

                    }
                    else {
                        show_warning("Warning", "Kiểm tra lại ngày tháng (No Data)!");

                    }
                }
                else {
                    show_error("Error", response.Message);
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
function get_SAP_data() {
    data_input_SAP = {
        "IN_EVENT": "WHS_INVENTORY",
        "IN_DATA": [
            {
                "PLANT": "VNEB",
                "LGORT": "BGFG"
            },
            {
                "PLANT": "VNER",
                "LGORT": "BGFG"
            }, {
                "PLANT": "VNEB",
                "LGORT": "B24F"
            }
        ]
    }
    call_api_sap(data_input_SAP).then(response => {
        if (response.Message.substring(0, 2).toUpperCase() == 'OK') {
            var dtSAP = RemoveNull(response.Data);
            console.log(dtSAP);
            var stock = '';
            var sapqty = '';
            var skuno = '';
            dtSAP.forEach(element => {
                stock += element.LGORT + ',';
                sapqty += parseInt(element.LABST) + ',';
                skuno += element.MATNR + ',';
            });
            stock = stock.slice(0, -1);
            sapqty = sapqty.slice(0, -1);
            skuno = skuno.slice(0, -1);
            data_input_insert_SAP = {
                'IN_DB': in_db,
                'IN_SP': in_sp,
                'IN_EVENT': 'INSERT_DATA_SAP',
                'IN_DATA': "{'SKUNO':'" + skuno + "'" +
                    ",'SAPQTY':'" + sapqty + "' " +
                    ",'STOCK':'" + stock + "' " +
                    ",'LASTEDITBY':'" + sessionStorage.getItem("EMP_NO") + "' " +
                    ",'IP_CLIENT':'" + sessionStorage.getItem("IP_CLIENT") + "'}"
            }
            console.log(data_input_insert_SAP);
            call_api(data_input_insert_SAP)
                .then(response => {

                    if (response.Message.substring(0, 2).toUpperCase() == 'OK') {
                        console.log(response.Message);
                    }
                    else {
                        show_error("Error", response.Message);
                    }

                }).catch(error => {
                    swal({
                        title: "Call API Fail",
                        text: error,
                        confirmButtonColor: "#EF5350",
                        type: "error"
                    });
                    console.error('Error during POST request:', error);
                });

        } else {
            show_error("Error", response.Message);
        }


    }).catch(error => {
        swal({
            title: "Call API Fail",
            text: error,
            confirmButtonColor: "#EF5350",
            type: "error"
        });
        console.error('Error during POST request:', error);
    });



}
function load_whs() {
    try {

        data_input = {
            'IN_DB': in_db,
            'IN_SP': in_sp,
            'IN_EVENT': 'LOAD_WHS',
            'IN_DATA': "{'DATE' : '" + formattedDate + "'}"
        }
        // remove_old_add_new_table('whs_inventory_div_table','whs_inventory_show_data');

        call_api(data_input)
            .then(response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK') {
                    load_data_tracking();
                    load_data_reason();
                    show_success("Success", "Load Data WHS Successful", false);
                }
                else {
                    show_error("Error", response.Message);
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
function submit() {
    try {

        data_input = {
            'IN_DB': in_db,
            'IN_SP': in_sp,
            'IN_EVENT': 'SUBMIT',
            'IN_DATA': "{'DATE' : '" + formattedDate + "'" +
                ",'LASTEDITBY':'" + sessionStorage.getItem("EMP_NO") + "'}"
        }
     
        console.log(data_input);
        call_api(data_input)
            .then(response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK') {
                    load_data_reason();
                    show_success("Success", "Submit Successful", false);
                }
                else {
                    show_error("Error", response.Message);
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
function update_reason(rowid, reason) {
    try {

        data_input = {
            'IN_DB': in_db,
            'IN_SP': in_sp,
            'IN_EVENT': 'UPDATE_REASON',
            'IN_DATA': "{'ROWID' : '" + rowid + "'" +
                ",'REASON':'" + reason + "' " +
                ",'DATE' : '" + formattedDate + "'" +
                ",'LASTEDITBY':'" + sessionStorage.getItem("EMP_NO") + "' " +
                ",'IP_CLIENT':'" + sessionStorage.getItem("IP_CLIENT") + "'}"
        }
   

console.log(data_input);
        call_api(data_input)
            .then(response => {
                console.log(response.Message);
                if (response.Message.substring(0, 2).toUpperCase() == 'OK') {
                    var dtreason = RemoveNull(response.Data);
console.log(response.Data);
                    if (dtreason.length > 0) {
                        script_input = '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
                            '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
                            '<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
                            '<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
                            '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
                            '<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';


                        remove_old_add_new_table('whs_inventory-div_table-reason', 'whs_inventory-show-data-reason');

                        show_datagrid_whs_inventory(dtreason, "#whs_inventory-show-data-reason", script_input, "#whs_inventory-div_table-reason");


                    }
                    else {
                        show_warning("Warning", "Kiểm tra lại ngày tháng (No Data)!");

                    }
                }
                else {
                    show_error("Error", response.Message);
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
async function show_datagrid_whs_inventory(dt, id_table, script, div_table) {
    /*-----Begin Add thead-----*/

    thead = ' <table id="' + id_table.substring(1) + '"    class="table datatable-basic datatable-button-init-basic table-bordered table-striped table-hover"><thead><tr class="bg-primary">';
    $.each(dt[0], function (i, dt_thead) {
        if (i.trim().toUpperCase() == 'RADIO' || i.trim().toUpperCase() == 'CHECKBOX')
            thead += '<th></th>';
        else if (id_table == '#whs_inventory-show-data-finish' && i.trim().toUpperCase() == 'QTY_UNINVENTORY') {
            thead += '<th>SAP | WHS</th>';
        }
        else if (id_table == '#whs_inventory-show-data-finish' && i.trim().toUpperCase() == 'ACTION') {
        }
        else
            thead += '<th>' + i.toUpperCase() + '</th>';
    });
    thead += '</tr></thead>';
    /*-----End Add thead------*/

    /*-----Begin Add tbody-----*/
    tbody = '<tbody>';
    $.each(dt, function (i, dt_tbody) {
        var addRedColor = false;
        var deleteReasonnull = false;
        if (dt_tbody['STATUS'] == 'NG') {
            tr = '<tr style="background-color:IndianRed";>';
        } else {
            tr = '<tr>';
        }
        $.each(dt_tbody, function (key, val_data) {
            if (key.trim().toUpperCase() == 'ACTION') {
                if (key.trim().toUpperCase() == 'ACTION' && id_table == '#whs_inventory-show-data-finish') {
                }
                else {
                    tr += '<td>' +
                        '<ul class="icons-list" style="text-align: center;">' +
                        '<li class="text-primary-600"><a href="#" class="your-trigger-class"  id="' + i + '" data-val="' + val_data + '"><i id="icon' + i + '" class="icon-pencil7 " onclick="editCell(this)"></i></a></li>' +
                        '</ul>' +
                        '</td>';
                }
            }
            else if (key.trim().toUpperCase() == 'REASON') {
                if (id_table == '#whs_inventory-show-data-finish') {
                    if (val_data == "") {
                        deleteReasonnull = true;

                    }
                    tr += '<td class="text-center">' +
                        '<textarea   cols="20" id="reason' + i + '" maxlength="300";   style="height: 100px; width: 100%;" disabled>' + val_data + '</textarea>' +
                        '</td>';
                }
                else {
                    tr += '<td class="text-center">' +
                        '<textarea   cols="20" id="reason' + i + '" maxlength="300";   style="height: 100px; width: 100%;" disabled>' + val_data + '</textarea>' +
                        '</td>';
                }

            }
            else if (key.trim().toUpperCase() == 'RADIO') {
                tr += '<td class="text-center">' +
                    '<input type="radio" data-val="' + val_data + '" name="action-radio">' +
                    '</td>';
            }
            else if (key.trim().toUpperCase() == 'CHECKBOX') {
                tr += '<td class="text-center">' +
                    '<input type="checkbox" data-val="' + val_data + '" name="action-checkbox">' +
                    '</td>';
            }
            else if (key.trim().toUpperCase() == 'PROPORTION') {
                tr += '<td>' + val_data + '%</td>';
            }
            else if (key.trim().toUpperCase() == 'BUTTON') {
                tr += '<td class="text-center">' +
                    '<button id="whs_inventory_btn_submit" class="btn btn-primary" style="background-color: #198754;">SUBMIT</button>'

                '</td>';
            }
            else {
                tr += '<td>' + val_data + '</td>';
            }
        });

        if (deleteReasonnull) {
            tr = "";
        }
        else {
            tr += '</tr>'; // Đóng hàng
        }

        tbody += tr;
    });
    if (tbody == '<tbody>') {
        tbody += '<tr><td>NO DATA</td></tr>';;
    }
    else {
        tbody += '</tbody>' + script + ' </table>';
        /*-----End Add tbody-----*/
    }
    $(div_table).html(thead + tbody);
    $('.table').removeClass("datatable-button-init-basic");
}
function editCell(icon) {

    if (idOld != "" && rowidOld != "") {
        let dataOld = document.getElementById('reason' + idOld);
        cellOld.innerHTML = '<a href="#" class="your-trigger-class"  id="' + idOld + '" data-val="' + rowidOld + '"><i id="icon' + idOld + '" class="icon-pencil7 " onclick="editCell(this)"></i>';
        dataOld.disabled = true;
    }

    var iconId = icon.parentNode.id;

    let ReasonOld = document.getElementById('reason' + iconId);
    ReasonOld.disabled = false;
    var txtReason = ReasonOld.value;
    var cell = icon.parentNode.parentNode;
    var rowid = icon.parentNode.getAttribute('data-val');

    // Tạo nút "Update"
    var updateButton = document.createElement("button");
    updateButton.textContent = "Update";
    updateButton.onclick = function () {
        // Xử lý cập nhật dữ liệu ở đây...
        let dataReasonNew = document.getElementById('reason' + iconId);
        dataReasonNew.textContent = dataReasonNew.value;

        if (dataReasonNew.textContent != txtReason) {
            update_reason(rowid, dataReasonNew.textContent);
        }
        cell.innerHTML = '<a href="#" class="your-trigger-class"  id="' + iconId + '" data-val="' + rowid + '"><i id="icon' + iconId + '" class="icon-pencil7 " onclick="editCell(this)"></i>';
        // Thêm lại biểu tượng gốc
        idOld = "";
        rowidOld = "";
        ReasonOld.disabled = true;

    };

    // Tạo nút "Cancel"
    var cancelButton = document.createElement("button");
    cancelButton.textContent = "Cancel";
    cancelButton.onclick = function () {
        // Xử lý hủy bỏ ở đây...
        cell.innerHTML = '<a href="#" class="your-trigger-class"  id="' + iconId + '" data-val="' + rowid + '"><i id="icon' + iconId + '" class="icon-pencil7 " onclick="editCell(this)"></i>';
        // Thêm lại biểu tượng gốc
        ReasonOld.disabled = true;
        idOld = "";
        rowidOld = "";

    };

    // Thay thế biểu tượng bằng các nút mới
    cell.innerHTML = ""; // Xóa nội dung hiện tại của ô
    cell.appendChild(updateButton);
    cell.appendChild(cancelButton);
    idOld = iconId;
    rowidOld = rowid;
    cellOld = cell;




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