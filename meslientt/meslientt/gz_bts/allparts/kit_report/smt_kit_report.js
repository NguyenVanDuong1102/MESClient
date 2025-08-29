let functionID = [];
var arrData = [];
var ArrWo = [];
let script_select = '<script type="text/javascript" src="assets/js/pages/form_select2.js"></script>';
class SMT_KIT_REPORT_FUNCTION {
    show_error = function (titile, text) {
        swal({
            title: titile,
            text: text,
            confirmButtonColor: "#EF5350",
            type: "error"
        });
    }
    show_success = function (titile, text, reload = false) {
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
                        window.location.reload();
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
    show_warning = function (titile, text) {
        swal({
            title: titile,
            text: text,
            type: "warning",
            confirmButtonColor: "#2196F3"
        });
    }
    create_uuid = function () {
        var tempUrl = URL.createObjectURL(new Blob());
        var uuid = tempUrl.toString();
        URL.revokeObjectURL(tempUrl);
        return uuid.slice(uuid.lastIndexOf("/") + 1);
    }
    set_uuid = function (className) {
        let elements = document.getElementsByClassName(className);
        for (let i = 0; i < elements.length; i++) {
            let oldId = elements[i].getAttribute('id');
            elements[i].setAttribute('id', functionID + '-' + oldId);
        }
        $('#' + functionID + '-function_name').html(function_name);
    }
    block_page = function (_id) {
        $('#' + _id).block({
            message: '<i class=" icon-spinner9 spinner"></i>',
            overlayCSS: {
                backgroundColor: '#1B2024',
                opacity: 0.15,
                cursor: 'wait'
            },
            css: {
                border: 0,
                padding: 0,
                backgroundColor: 'none',
                color: '#fff'
            }
        });
    }
    remove_old_add_new_table = function (divID, tableID) {
        try {
            // Remove old table
            let divChild = document.getElementById(tableID + '_wrapper');
            let divTable = document.getElementById(divID);
            divTable.removeChild(divChild);

            // ADD NEW TABLE
            var newTable = document.createElement("table");
            newTable.setAttribute('id', tableID);
            newTable.classList.add("table",  "table-bordered", "SMT-KIT-REPORT");
            divTable.appendChild(newTable);
        }
        catch (error) {
            console.log('ERROR:'+error);
        }
    }
}

class SMT_KIT_REPORT extends SMT_KIT_REPORT_FUNCTION {
    constructor() {
        super();
        this.dp = sessionStorage.getItem("DB_NAME");
        this.sp = "MES1.SMT_KIT_REPORT";
        this.url_api_sap = "";
    }
    getAll_WO = async function () {
        this.block_page(functionID + '-main-content');
        let data_input = {
            "IN_DB": this.dp,
            "IN_SP": this.sp,
            "IN_EVENT": "SEARCH",
            "IN_DATA": "WO".padEnd(20, ' '),
        };
        const response = await call_api(data_input);
        if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
            var dt = RemoveNull(response.Data);
            if (dt.length > 0) {
                $('#' + functionID + '-cbb-WO').html("");
                var stringHtml = '';
                for (var i = 0; i < dt.length; i++) {
                    stringHtml += '<option value="' + dt[i].WO + '">' + dt[i].WO + '</option>'
                }
                stringHtml += script_select;
                $('#' + functionID + '-cbb-WO').html(stringHtml);
            }

        }
        else {
            this.show_error("Call API Fail", response.Message);
        }
        $('#' + functionID + '-main-content').unblock();
    }
    getData = async function () {
        this.block_page(functionID + '-main-content');
        let list_wo = $('#' + functionID + '-cbb-WO').val();
        let data_input = {
            "IN_DB": this.dp,
            "IN_SP": this.sp,
            "IN_EVENT": "SEARCH",
            "IN_DATA": "ALL".padEnd(20, ' ') + list_wo.toString(),
        };

        const response = await call_api(data_input);
        if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
            var dt = RemoveNull(response.Data);
            if (dt.length <= 0) {
                dt = [{ 'Message': 'No Data' }];
            } else {
                arrData = [];
                const uniqueWo = new Set();
                ArrWo = [];
                for (let i = 0; i < dt.length; i++) {
                    const WO = dt[i].WO;
                    if (!uniqueWo.has(WO)) {
                        uniqueWo.add(WO);
                        ArrWo.push({ WO });
                    }
                }
                const uniqueCpns = new Set();
                for (let i = 0; i < dt.length; i++) {
                    const Cpn = dt[i].CPN;
                    const Wo = dt[i].WO;
                    if (!uniqueCpns.has(Cpn)) {
                        uniqueCpns.add(Cpn);
                        let obj = {
                            WO: dt[i].WO,
                            CPN: dt[i].CPN,
                            MATERIAL_TYPE: dt[i].MATERIAL_TYPE,
                            ALL_REQUEST: dt[i].ALL_REQUEST,
                            INKITTING: dt[i].INKITTING,
                            ALLPART_QTY: dt[i].ALLPART_QTY
                        };
                        for (let j = 0; j < ArrWo.length; j++) {
                            let columnew = ArrWo[j].WO;
                            obj[columnew] = dt[i].WO === columnew ? dt[i].REQUEST_QTY : 0; // Gán giá trị hoặc 0
                        }

                        arrData.push(obj);
                    }
                    else {
                        for (let j = 0; j < arrData.length; j++) {
                            if (Cpn == arrData[j].CPN) {
                                arrData[j][Wo] = dt[i].REQUEST_QTY;
                            }

                        }
                    }
                }
            }
            dt = arrData
            this.remove_old_add_new_table( functionID + '-div_data_table',  functionID + '-data_table');
            this.showDatatable(dt, '#' + functionID + '-data_table');
            $('#' + functionID + '-data_table')
                .DataTable({
                    autoWidth: false,
                    dom: '<"datatable-header"fBl><"datatable-scroll-wrap"t><"datatable-footer"ip>',
                    language: {
                        search: '<span>Filter:</span> _INPUT_',
                        lengthMenu: '<span>Show:</span> _MENU_',
                        paginate: { 'first': 'First', 'last': 'Last', 'next': '&rarr;', 'previous': '&larr;' }
                    },
                    scrollCollapse: true,
                    "bDestroy": true,
                    buttons: {
                        dom: {
                            button: {
                                className: 'btn btn-default'
                            }
                        },
                        buttons: [
                            { extend: 'copy' },
                            { extend: 'csv' },
                            { extend: 'excel' },
                            { extend: 'pdf' },
                            { extend: 'print' }
                        ]
                    },
                });
            // Add placeholder to the datatable filter option
            $('input[type=search]').attr('placeholder', 'Type to filter...');
            // Enable Select2 select for the length option
            $('.dataTables_length select').select2({
                minimumResultsForSearch: Infinity,
                width: 'auto'
            });
        }
        else {
            this.show_error("Call API Fail", response.Message);
        }
        $('#' + functionID + '-main-content').unblock();
    }
    showDatatable = function (dataTable, tableID) {
        /*-----Begin Add thead-----*/
        let thead = '<thead><tr class="bg-primary">';
        // Get all keys from the first row
        let dataKeys = Object.keys(dataTable[0]);
        let firstKeys = ["WO", "CPN", "MATERIAL_TYPE"];
        let lastKeys = ["ALL_REQUEST", "INKITTING", "ALLPART_QTY"];
        // Get middle keys excluding first and last keys, sort alphabetically
        let middleKeys = dataKeys.filter(k => !firstKeys.includes(k) && !lastKeys.includes(k)).sort();

        // Build the orderedKeys array: firstKeys, then middleKeys, then lastKeys
        let orderedKeys = [];
        firstKeys.forEach(k => {
            if (dataKeys.includes(k)) orderedKeys.push(k);
        });
        middleKeys.forEach(k => orderedKeys.push(k));
        lastKeys.forEach(k => {
            if (dataKeys.includes(k)) orderedKeys.push(k);
        });

        // Construct the table header
        $.each(orderedKeys, function (index, key) {
            thead += '<th>' + key.toUpperCase() + '</th>';
        });
        thead += '</tr></thead>';

        /*-----End Add thead------*/

        /*-----Begin Add tbody-----*/
        let tbody = '<tbody>';
        $.each(dataTable, function (i, rowData) {
            tbody += '<tr>';
            $.each(orderedKeys, function (index, key) {
            tbody += '<td>' + rowData[key] + '</td>';
            });
            tbody += '</tr>';
        });
        tbody += '</tbody>';
        /*-----End Add tbody-----*/
        $(tableID).html(thead + tbody);
    }
}

$(function () {
    const obj_SMT_KIT_REPORT = new SMT_KIT_REPORT();
    functionID = obj_SMT_KIT_REPORT.create_uuid();
    obj_SMT_KIT_REPORT.set_uuid('SMT-KIT-REPORT');

    (async () => {
        await obj_SMT_KIT_REPORT.getAll_WO();
    })();

    $('#' + functionID + '-btnSearch').click(function () {
        obj_SMT_KIT_REPORT.getData();
        //alert($('#'+functionID+'-cbb-WO').val());
    });

});
