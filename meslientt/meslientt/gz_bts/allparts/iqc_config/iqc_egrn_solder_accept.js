iqc_egrn_solder_accept_in_dp = sessionStorage.getItem("DB_NAME");
iqc_egrn_solder_accept_in_sp = "MES1.IQC_EGRN_SOLDER_ACCEPT";

let script_input = '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';

// $(function(){
//     $('#iqc_egrn_solder_accept_btn_import').click(function(){
//         let inputFile = document.getElementById("iqc_egrn_solder_accept_btn_choose_file");
//         let file = inputFile.files[0];

//         if (file != null) {
//             iqc_egrn_solder_accept_check_doc_no(file);
//         }
//         else {
//             $('#iqc_egrn_solder_accept_message').text('PLEASE CHOOSE AN EXCEL FILE').css("color", "red");
//         }
//     });
// });

$(function(){
    $('#iqc_egrn_solder_accept_btn_import').click(async function(){
        let inputFile = document.getElementById("iqc_egrn_solder_accept_btn_choose_file");
        let file = inputFile.files[0];

        if (file != null) {
            // Block the page to prevent further actions
            block_page('main-content', 'Importing data, please wait...');

            try {
                await iqc_egrn_solder_accept_check_doc_no(file);
            } catch (error) {
                $('#iqc_egrn_solder_accept_message').text('Error during import: ' + error).css("color", "red");
            } finally {
                // Unblock the page after the import process is complete
                $('main-content').unblock();
            }
        }
        else {
            $('#iqc_egrn_solder_accept_message').text('PLEASE CHOOSE AN EXCEL FILE').css("color", "red");
        }
    });
});

function unblock_page(id) {
    $('#' + id).unblock();
}
// Function to block the page
function block_page(id, message = 'Processing...') {
    $('#' + id).block({
        message: '<span class="text-semibold"><i class="icon-spinner9 spinner"></i>&nbsp; ' + message + '</span>',
        overlayCSS: {
            backgroundColor: '#1B2024',
            opacity: 0.15,
            cursor: 'wait'
        },
        css: {
            border: 0,
            padding: 0,
            backgroundColor: 'none',
            color: '#ff3200',
            'font-size': '25px'
        }
    });
}

async function iqc_egrn_solder_accept_check_doc_no(excelFile) {
    const workbook = XLSX.read(await excelFile.arrayBuffer());
    const worksheet = workbook.Sheets[workbook.SheetNames[0]];
    const dt = XLSX.utils.sheet_to_json(worksheet);
	const col_names = Object.keys(dt[0]);
	const request_Col = ['NO','PKG ID','Customer P/N','Manufacturer','ManufacturerP/N','D/C','L/C','QTY','Ship date','PO#'];
    let check = false;
	
    if (request_Col.length != col_names.length){
		check = false;
	}
    else {
		for (const col of request_Col) {
            if (col_names.includes(col)) {
                check = true;
            }
            else {
                check = false;
                break;
            }
        }
	}

    if (check == false) {
        $('#iqc_egrn_solder_accept_message').text('PLEASE CHECK EXCEL FILE COLUMNS FORMAT!').css("color", "red");
    }
    else {
        $('#iqc_egrn_solder_accept_doc_no').val(dt[0]['PO#'].toString().trim().toUpperCase());
        $('#iqc_egrn_solder_accept_cust_kp_no').val(dt[0]['Customer P/N'].toString().trim().toUpperCase());
        $('#iqc_egrn_solder_accept_mfr_name').val(dt[0]['Manufacturer'].toString().trim().toUpperCase());
        $('#iqc_egrn_solder_accept_mfr_pn').val(dt[0]['ManufacturerP/N'].toString().trim().toUpperCase());
        $('#iqc_egrn_solder_accept_date_code').val(dt[0]['D/C'].toString().trim().toUpperCase());
        $('#iqc_egrn_solder_accept_lot_code').val(dt[0]['L/C'].toString().trim().toUpperCase());
        $('#iqc_egrn_solder_accept_standard_dc').val(dt[0]['Ship date'].toString().trim().toUpperCase());

        let data_input = {
            'IN_DB': iqc_egrn_solder_accept_in_dp,
            'IN_SP': iqc_egrn_solder_accept_in_sp,
            'IN_EVENT': 'CHECK_DOC_NO',
            'IN_DATA': "{'DOC_NO':'" + dt[0]['PO#'].toString().trim().toUpperCase() + "'}"
        }
        call_api(data_input).then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                let res_data = RemoveNull(response.Data);
                if (res_data.length > 0) {
                    let accepted_qty = res_data[0].ACCEPT_QTY == 0 ? '0' : (parseFloat(res_data[0].ACCEPT_QTY) / 1000).toString();
                    iqc_egrn_solder_accept_import_data(dt, accepted_qty);
                }
            } 
            else {
                $('#iqc_egrn_solder_accept_message').text(response.Message).css("color", "red");
            }
        })
        .catch(error => {
            iqc_egrn_solder_accept_show_message("Call API Fail", error, "#EF5350", "error");
        });
    }
}

async function iqc_egrn_solder_accept_import_data(dt, accepted_qty) {
    let count_ok = 0;
    let count_fail = 0;
    let row_fail;
	let dt_row_fail = '';
    let error_detail = '';
    let accept_qty;

    for (let i = 0; i < dt.length; i++){

        accept_qty = (parseFloat(dt[i]['QTY']) / 1000);

        if (i != 0) {
            accepted_qty = (parseFloat(accepted_qty) + accept_qty).toString();
        }

        let data_input = {
            'IN_DB': iqc_egrn_solder_accept_in_dp,
            'IN_SP': iqc_egrn_solder_accept_in_sp,
            'IN_EVENT': 'IMPORT_DATA',
            'IN_DATA': "{'DOC_NO':'" + dt[i]['PO#'].toString().trim().toUpperCase() + "'"+
            ",'CUST_KP_NO':'" + dt[i]['Customer P/N'].toString().trim().toUpperCase() + "'"+
            ",'DATE_CODE':'" + dt[i]['D/C'].toString().trim().toUpperCase() + "'"+		
            ",'LOT_CODE':'" + dt[i]['L/C'].toString().trim().toUpperCase() + "'"+		
            ",'PKG_ID':'" + dt[i]['PKG ID'].toString().trim().toUpperCase() + "'"+		
            ",'ACCEPT_QTY':'" + accept_qty + "'"+		
            ",'ACCEPTED_QTY':'" + accepted_qty + "'"+		
            ",'STANDARD_DC':'" + dt[i]['Ship date'].toString().trim().toUpperCase() + "'"+		
            ",'ACTUAL_MFR_NO':'" + dt[i]['ManufacturerP/N'].toString().trim().toUpperCase() + "'"+		
            ",'EMP_NO':'" + sessionStorage.getItem("EMP_NO").trim() + "'"+		
            ",'IP_CLIENT':'" + sessionStorage.getItem("IP_CLIENT").trim() + "'}"
        }
        await call_api(data_input).then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                count_ok += 1;
                $('#iqc_egrn_solder_accept_message').text('IMPORTED: ' + count_ok + '/' + dt.length).css("color", "green");
            }
            else {
                count_fail += 1;
                row_fail = i + 1;
                dt_row_fail += row_fail + "; ";
                error_detail += row_fail + ': [' +response.Message + ']\n';
            }
        })
        .catch(error => {
            iqc_egrn_solder_accept_show_message("Call API Fail", error, "#EF5350", "error");
        });
    }

    if(count_ok == dt.length){
        $('#iqc_egrn_solder_accept_message').text('IMPORT EXCEL FILE SUCCESSFUL [' + count_ok + '/' + dt.length + ']').css("color", "green");
        unblock_page('main-content');
    }
    else{
        let error_text = 'IMPORT EXCEL FILE FINISHED \nOK [' + count_ok + '/' + dt.length + ']. FAIL: [' + count_fail + '/' + dt.length + '] \nROW FAIL: ' + dt_row_fail + '\n' + error_detail;
        $('#iqc_egrn_solder_accept_message').text(error_text).css("color", "red");
        unblock_page('main-content');
    }
}

function iqc_egrn_solder_accept_get_trsn(doc_no) {
    let data_input = {
        'IN_DB': iqc_egrn_solder_accept_in_dp,
        'IN_SP': iqc_egrn_solder_accept_in_sp,
        'IN_EVENT': 'GET_TR_SN',
        'IN_DATA': "{'DOC_NO':'" + doc_no + "'}"
    }
    call_api(data_input).then(response => {
        if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
            let res_data = RemoveNull(response.Data);
            if (res_data.length > 0) {
                iqc_egrn_solder_accept_reset_data_table();
                show_datagrid(res_data, '#iqc_egrn_solder_accept_data_table', script_input);
            }
        } else {
            $('#iqc_egrn_solder_accept_message').text(response.Message).css("color", "red");
        }
    })
    .catch(error => {
        iqc_egrn_solder_accept_show_message("Call API Fail", error, "#EF5350", "error");
    });
}

function iqc_egrn_solder_accept_show_message(title, text, color, type) {
    swal({
        title: title,
        text: text,
        confirmButtonColor: color,
        type: type
    });
}

function iqc_egrn_solder_accept_reset_data_table() {
    $('#iqc_egrn_solder_accept_div_data_table').html('<table id="iqc_egrn_solder_accept_data_table" class="table datatable-basic datatable-button-init-basic table-bordered table-striped table-hover"></table>');
}