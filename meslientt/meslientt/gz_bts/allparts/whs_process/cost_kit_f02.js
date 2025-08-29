const _inDB = sessionStorage.getItem("DB_NAME");
const _inSP = 'MES1.COST_KITTING_F02';
const _empNo = sessionStorage.getItem("EMP_NO").trim();
const _ipClient = sessionStorage.getItem("IP_CLIENT").trim();
let listID = {};
let dataSN = [];
let checkCustPN = '';
let functionName = function_name || 'Cost Kitting F02';

/**
 * todo: create an uuid
 * @returns an uuid
 */
const create_uuid = () => {
    let tempUrl = URL.createObjectURL(new Blob());
    let uuid = tempUrl.toString();
    URL.revokeObjectURL(tempUrl);
    return uuid.substr(uuid.lastIndexOf("/") + 1);
}

/**
 * todo: Add uuid to the postfix of element id 
 * @param {string} className specific name of function (menu_code)
 * @param {string} uuid 
 * @param {string} divID contains all element of function
 * @returns Object new ID
 */
const add_new_id = (className, uuid, divID) => {
    let elements = document.getElementsByClassName(className);
    let divMother = document.getElementById(divID);
    let list = {};
    for (let i = 0; i < elements.length; i++) {
        let oldId = elements[i].getAttribute('id');
        let e = divMother.querySelectorAll('#' + oldId);
        if (e.length > 1) {
            this.show_error('Error', 'ID: "' + oldId + '" is duplicated. Please call IT to check!');
            list = {};
            break;
        }
        else {
            elements[i].setAttribute('id', uuid + '-' + oldId);
            list[oldId] = uuid + '-' + oldId;
        }
    }
    return list;
}

/**
 * show message 
 * @param {string} title default = Error
 * @param {string} text 
 * @param {string} type default = error
 */
const show_message = (title = 'Error', text, type = 'error') => {
    const messageArea = document.getElementById(listID.textarea_message);
    messageArea.value = `[${title}]\n${text}`;
    switch (type.toLowerCase()) {
        case 'success':
            messageArea.style.color = 'green';
            break;
        case 'warning':
            messageArea.style.color = 'orange';
            break;
        case 'error':
            messageArea.style.color = 'red';
            break;
        default:
            messageArea.style.color = 'black';
            break;
    }

    messageArea.scrollTop = messageArea.scrollHeight;
}

const block_page = function (id, message = 'Waiting check SN...') {
    $('#' + id).block({
        message: '<span class="text-semibold"><i class=" icon-spinner9 spinner"></i>&nbsp; ' + message + '</span>',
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

const enter_input_sn = async (sapDOC, sn,wo, reason) => {
    try {
        if (sapDOC == null || sapDOC == undefined) {
            show_message('Warning', 'SAP DOC CAN NOT BE NULL!', 'warning');
            return;
        }
        else if (sn == null || sn == undefined) {
            show_message('Warning', 'S/N CAN NOT BE NULL!', 'warning');
            return;
        }
        else {
            block_page(listID.cost_kit_f02_div_mother);
            const data_input = {
                'IN_DB': _inDB,
                'IN_SP': _inSP,
                'IN_EVENT': 'CHECK_SN',
                "IN_DATA": "{'SAP_DOC': '" + sapDOC +
                    "', 'REASON': '" + reason +
                    "', 'WO': '" + wo +
                    "', 'TR_SN': '" + sn.toUpperCase() +
                    "', 'IP': '" + sessionStorage.getItem('IP_CLIENT') +
                    "', 'EMP': '" + sessionStorage.getItem('EMP_NO') +
                    "', 'LANG': '" + sessionStorage.getItem('LANGUAGE') +
                    "'}"
            };
            let currentPN = checkCustPN;
            let inputQTY = document.getElementById(listID.input_qty);
            let currentQty = parseInt(inputQTY.value);

            const response = await call_api(data_input);
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                const dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    let newCustPN = dt[0]['CUST_PN'];
                    let newQTY = parseInt(dt[0]['QTY']);

                    dataSN.push(...dt);
                    show_datagrid(dataSN);
                    if (currentPN === newCustPN) {
                        let sumQTY = currentQty + newQTY;
                        inputQTY.value = sumQTY;
                    } else {
                        inputQTY.value = newQTY;
                    }
                    checkCustPN = newCustPN;
                    show_message("Success", "Enter input SN success", "success");
                    let inputSN = document.getElementById(listID.input_sn);
                    inputSN.value = '';
                    inputSN.focus();
                }
            }
            else {
                show_message('Error', response.Message, 'error');
            }
        }
    } catch (error) {
        show_message('Error', error, 'error')
    }
    finally {
        $(`#${listID.cost_kit_f02_div_mother}`).unblock();
    }
}

const show_datagrid = (data) => {
    const colName = ['TR_SN', 'CUST_PN', 'MFR_PN', 'MFR_CODE', 'DC', 'LC', 'QTY', 'MFR_NAME', 'SCAN_TIME'];
    let table = document.getElementById(listID.table);
    let divTable = document.getElementById(listID.div_table);
    divTable.style.display = 'block';

    // Destroy existing DataTable if it exists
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
        order: [[8, 'desc']]
    });
    // Add placeholder to the datatable filter option
    $('input[type=search]').attr('placeholder', 'Type to filter...');
    // Enable Select2 select for the length option
    $('.dataTables_length select').select2({
        minimumResultsForSearch: Infinity,
        width: 'auto'
    });
}

$(function () {
    const _uuid = 'i' + create_uuid();
    listID = add_new_id('cost-kit-f02', _uuid, 'cost_kit_f02_div_mother')

    let inputSAPDOC = document.getElementById(listID.input_sap_doc);
    let inputSN = document.getElementById(listID.input_sn);
    let inputWO = document.getElementById(listID.input_wo);
    let inputQty = document.getElementById(listID.input_qty);
    let inputReason = document.getElementById(listID.input_reason);
    let areaMess = document.getElementById(listID.textarea_message);

    document.getElementById(listID.function_name).textContent = functionName;
    inputSAPDOC.focus();
    
    inputReason.addEventListener('keypress', (event) => {
        let key = event.key ? event.key : event.which;
        if (key == 'Enter') {
            if (inputReason.value === '' || inputReason.value === undefined) {
                show_message("Warning", "REASON can not be NULL!", "warning");
                inputReason.focus();
            } else {
                inputWO.disabled = false;
                inputWO.focus();
            }
        }
    })
    inputWO.addEventListener('keypress', (event) => {
        let key = event.key ? event.key : event.which;
        if (key == 'Enter') {
            if(!check_format('number', inputWO.value)){
                console.log('input WO: ' + inputWO.value)
                show_message("Warning", "Please enter only number for WO!", "warning");
                inputWO.focus();
            }
            else{
                inputSAPDOC.disabled = false;
                inputSAPDOC.focus();
            }
        }
    })
    inputSAPDOC.addEventListener('keypress', async (event) => {
        let key = event.key ? event.key : event.which;
        if (key == 'Enter') {
            if (inputSAPDOC.value === '' || inputSAPDOC.value === undefined) {
                show_message("Warning", "SAP DOC can not be NULL!", "warning");
                inputSAPDOC.focus();
            } else {
                // console.log('Value SAPDOC: ' + inputSAPDOC.value);
                // if(!check_format('number', inputSAPDOC.value)){
                //     show_message("Warning", "Please enter only number for SAPDOC!", "warning");
                //     inputSAPDOC.focus();
                // }
                // else{
                    inputSN.disabled = false;
                    inputSN.focus();
                // }
            }
        }
    })
    inputSN.addEventListener('keypress',async (event) => {
        let key = event.key ? event.key : event.which;
        if (key == 'Enter') {
            if (inputSN.value === '' || inputSN.value === undefined) {
                show_message("Warning", "SN can not be NULL!", "warning");
                inputSN.focus();
            } 
            else {
                // if(!check_format('sn', inputSN.value)){
                //     show_message("Warning", "SN wrong format, please check again!", "warning");
                //     inputSN.focus();
                // }
                // else{
                    await enter_input_sn(inputSAPDOC.value, inputSN.value, inputWO.value, inputReason.value);
                // }
            }
        }
    })
})

function check_format(type, data){
    if (type === 'number') {
        const strData = String(data).trim();
        return /^\d+$/.test(strData);
    }
    else if (type === 'sn') {
        const strData = String(data).trim();
        return /^[a-zA-Z][0-9]*$/.test(strData);
    }
}
