const _inDB = sessionStorage.getItem("DB_NAME");
const _inSP = 'MES1.IQC_CONFIRM_MSL';
const _empNo = sessionStorage.getItem("EMP_NO").trim();
const _ipClient = sessionStorage.getItem("IP_CLIENT").trim();
const _language = sessionStorage.getItem('LANGUAGE');
let listID = {};
let dataSN = [];


/**
 * 
 * @param {string} title 
 * @param {string} text 
 * @param {string} type
 */
function show_message(title, text, type) {
    let color = '';
    switch (type.toLowerCase()) {
        case 'success':
            color = 'green';
            break;
        case 'warning':
            color = 'orange';
            break;
        case 'error':
            color = 'red';
            break;
        default:
            color = 'black';
            break;
    }
    swal({
        title: title,
        text: text,
        confirmButtonColor: color,
        type: type
    });
}

/**
 * 
 * @param {string} id 
 * @param {string} message
 */
const block_page = (id, message = 'Waiting Load Data...') => {
    $('#' + id).block({
        message: '<span class="text-semibold"><i class="icon-spinner9 spinner"></i> ' + message + '</span>',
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
};

const Load_data = async () => {
    try {
        block_page('main-content');
        const data_input = {
            'IN_DB': _inDB,
            'IN_SP': _inSP,
            'IN_EVENT': 'LOAD_DATA',
            "IN_DATA": "load_data"
        };
        const response = await call_api(data_input);
        if (response.Message && response.Message.startsWith('OK') && response.Code == '1') {
            const dt = response.Data || [];
            if (dt.length > 0) {
                dataSN = dt;
                show_datagrid(dataSN);
            } else {
                show_message('ERROR', 'NO DATA FOUND', 'error');
            }
        } else {
            show_message('ERROR', response.Message || 'error unknown FROM API', 'error');
        }
    } catch (error) {
        show_message('ERROR', error.message || 'error when call API', 'error');
    } finally {
        $('#main-content').unblock();
    }
};

const Confirm_ext_date = async() =>
{
    try{
        let txt_TRSN = $('#whs_confirm_trsn').val().trim();
        if (txt_TRSN === '') {
            $("#whs_confirm_trsn").focus();
            show_message('Warning', 'PLEASE ENTER SN!', 'warning');
        } 
        else {
            block_page('main-content', 'Waiting for Update...');
            data_input = {
                'IN_DB': _inDB,
                'IN_SP': _inSP,
                'IN_EVENT': 'CONFIRM_EXT_DATE',
                'IN_DATA':  "{'TR_SN': '" + txt_TRSN +
                "', 'EMP_NO': '" + _empNo + 
                "', 'IP': '" + _ipClient + 
                "', 'LANGUAGE': '" + _language + 
                "'}"
            }
            const response = await call_api(data_input);
            if (response.Message && response.Message.startsWith('OK') && response.Code == '1') {
                Load_data();
                $("#whs_confirm_trsn").focus();
                $("#whs_confirm_trsn").val("");
                show_message("SUCCESS", "CONFIRM SUCCESSFULLY.", "success");
            } 
            else 
            {
                show_message('ERROR', response.Message || 'error unknown FROM API', 'error');
            }
        }
    }
    catch(error){
        show_message("Call API Fail", error, "error");
    }
    finally{
        $('#main-content').unblock();
    }
}

/**
 * @param {Array} data 
 */
const show_datagrid = (data) => {
    const colName = ['TR_SN', 'DOC_NO', 'CUST_PN', 'MFR_PN', 'MFR_CODE', 'DC', 'LC', 
                     'QTY', 'EXT_QTY', 'WORK_FLAG', 'START_TIME', 'END_TIME', 'EMP_NO', 'EXT_DATE', 'CONFIRM',
                     'KP_TYPE', 'KITTING_WO', 'OVER_TIME'];

    let table = document.getElementById('whs_confirm_data_table');
    let divTable = document.getElementById('whs_confirm_div_data_table');
    divTable.style.display = 'block';

    if ($.fn.DataTable.isDataTable(table)) {
        $(table).DataTable().destroy();
    }

    $(table).DataTable({
        autoWidth: false,
        dom: '<"datatable-header"fBl><"datatable-scroll-wrap"t><"datatable-footer"ip>',
        language: {
            search: '<span>Filter:</span> _INPUT_',
            lengthMenu: '<span>Show:</span> _MENU_',
            paginate: { 'first': 'First', 'last': 'Last', 'next': '&rarr;', 'previous': '&larr;' }
        },
        scrollCollapse: true,
        data: data,
        columns: colName.map(col => ({ data: col })), // Specify the data property for each column
        destroy: true, // Allow table to be reinitialized        
        order: [[11, 'desc']]
    });
    // Add placeholder to the datatable filter option
    $('input[type=search]').attr('placeholder', 'Type to filter...');
    // Enable Select2 select for the length option
    $('.dataTables_length select').select2({
        minimumResultsForSearch: Infinity,
        width: 'auto'
    });
};



$(function () {
    Load_data();

    $('#whs_confirm_btn_refresh').click(function(){
        Load_data();
    });

    $('#whs_confirm_btn_confirm').click(function(){
        Confirm_ext_date();
    });

    $("#whs_confirm_trsn").keydown(function (e) {
        if (e.keyCode === 13) {
            Confirm_ext_date();
        }
    });
});
