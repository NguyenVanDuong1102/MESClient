const in_db = sessionStorage.getItem("DB_NAME");
const in_sp = "AP.WHS_ORDER_MAPPING";
const ipClient = sessionStorage.getItem('IP_CLIENT');
const empNo = sessionStorage.getItem('EMP_NO');
let dataAll, rowIdOrder, functionId;
const totalTableHead = [
    { data: 'ORDERNO' },
    { data: 'DETAIL' },
    { data: 'ORDER_TIME' },
    { data: 'CONTAINER_NO' },
    { data: 'TOTAL_PALLET' },
    { data: 'LOGISTIC_NO' },
    { data: 'CONTAINER_NUMBER' },
    { data: 'DRIVER_NAME' },
    { data: 'DRIVER_CONTACT' },
    { data: 'CREATE_TIME' },
    { data: 'FINISH_TIME' },
    { data: 'ORDER_PENDING_TIME' },
    { data: 'UPLOADTIME' },
    { data: 'SHIPPING_PENDING' },
    { data: 'CHECKDN_TIME' },
    { data: 'IMAGE_UPLOAD_TIME' },
    { data: 'TRUCK_TIME' },
    { data: 'IMAGE' },
    { data: 'STATUS' }
];
const orderTableHead = [
    { data: 'ORDERNO' },
    { data: 'TONO' },
    { data: 'DN_NO' },
    { data: 'DETAIL' },
    { data: 'DN_ITEM_NO' },
    { data: 'P_NO' },
    { data: 'P_NO_QTY' },
    { data: 'REAL_QTY' },
    { data: 'SAP_DOC' },
    { data: 'SAPTIME' },
    { data: 'SAP_MESSAGE' },
    { data: 'PALLETQTY' },
    { data: 'PALLET_NOT_ENOUGH' }
];

const dnTableHead = [
    { data: 'ORDER_NO' },
    { data: 'TO_NO' },
    { data: 'DN_NO' },
    { data: 'P_NO' },
    { data: 'PALLET_NO' },
    { data: 'QTY' },
    { data: 'CARTON_QTY' },
    { data: 'SHIPPING_TIME' }
];

const searchTableHead = [
    { data: 'ORDERNO' },
    { data: 'DETAIL' },
    { data: 'ORDER_TIME' },
    { data: 'CONTAINER_NO' },
    { data: 'TOTAL_PALLET' },
    { data: 'LOGISTIC_NO' },
    { data: 'CONTAINER_NUMBER' },
    { data: 'DRIVER_NAME' },
    { data: 'DRIVER_CONTACT' },
    { data: 'CREATE_TIME' },
    { data: 'FINISH_TIME' },
    { data: 'ORDER_PENDING_TIME' },
    { data: 'UPLOADTIME' },
    { data: 'SHIPPING_PENDING' },
    { data: 'CHECKDN_TIME' },
    { data: 'IMAGE_UPLOAD_TIME' },
    { data: 'TRUCK_TIME' },
    { data: 'IMAGE' },
    { data: 'STATUS' },
    { data: 'SAP_DOC' },
    { data: 'SAPTIME' },
    { data: 'SAP_MESSAGE' }
];

class whsOrderMappingFunction {
    show_error(titile, text) {
        swal({
            title: titile,
            text: text,
            confirmButtonColor: "#EF5350",
            type: "error"
        });
    }

    show_success(titile, text, reload = false) {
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

    show_warning(titile, text) {
        swal({
            title: titile,
            text: text,
            type: "warning",
            confirmButtonColor: "#2196F3"
        });
    }

    add_table(divID, tableID, thead) {
        try {
            // Remove old table
            let divChild = document.getElementById(tableID + '_wrapper');
            let divTable = document.getElementById(divID);
            divTable.removeChild(divChild);

            // ADD NEW TABLE
            let newTable = document.createElement("table");
            newTable.setAttribute('id', tableID);
            newTable.classList.add("table", "table-bordered", "re-error-code");
            divTable.appendChild(newTable);
            $('#' + tableID).html(thead);
        }
        catch (error) {
        }
    }
}

class whsOrderMapping extends whsOrderMappingFunction {
    create_uuid() {
        var tempUrl = URL.createObjectURL(new Blob());
        var uuid = tempUrl.toString();
        URL.revokeObjectURL(tempUrl);
        return uuid.substr(uuid.lastIndexOf("/") + 1);
    }

    search_total() {
        let data_input = {
            "IN_DB": in_db,
            "IN_SP": in_sp,
            "IN_EVENT": "SEARCH_TOTAL_INFOR",
            "IN_DATA": "{}"
        };
        $('#' + functionId + '-div_total').block({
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
        call_api(data_input)
            .then(response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                    dataAll = RemoveNull(response.Data);
                    if (dataAll.length <= 0) {
                        this.show_error('Message', 'No data');
                    }
                    $('#' + functionId + '-table_total')
                        // .on('draw.dt', function(){
                        //     console.log('loading');
                        // })
                        .on('init.dt', function () {
                            $('#' + functionId + '-div_total').unblock();
                        })
                        .DataTable({
                            autoWidth: false,
                            dom: '<"datatable-header"fBl><"datatable-scroll-wrap"t><"datatable-footer"ip>',
                            language: {
                                search: '<span>Filter:</span> _INPUT_',
                                lengthMenu: '<span>Show:</span> _MENU_',
                                paginate: { 'first': 'First', 'last': 'Last', 'next': '&rarr;', 'previous': '&larr;' }
                            },
                            scrollY: 480,
                            scrollX: 500,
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
                            data: dataAll,
                            columns: totalTableHead,
                            columnDefs: [
                                {
                                    targets: 1,
                                    render: function (data, type, row, meta) {
                                        return '<td>' +
                                            '<a href="#" data-val="' + data + '" id="detail_' + data + '"><u>Detail</u></a></td>';
                                    }
                                },
                                {
                                    targets: 17,
                                    render: function (data, type, row, meta) {
                                        return '<td>' +
                                            '<a href="#" data-val="' + data + '" id="image_' + data + '" data-toggle="modal" data-target="#' + functionId + '-modal_image"><u>Show Image</u></a></td>';
                                    }
                                }
                            ],
                            order: {
                                data: 'ORDER_TIME',
                                dir: 'desc'
                            }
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
                    $('#' + functionId + '-div_total').unblock();
                    this.show_error("Call API Fail", response.Message);
                }
            })
            .catch(error => {
                $('#' + functionId + '-div_total').unblock();
                this.show_error("Call API Fail", error);
                console.error('Error during POST request:', error);
            });
    }

    search_order(rowid) {
        let data_input = {
            "IN_DB": in_db,
            "IN_SP": in_sp,
            "IN_EVENT": "SEARCH_ORDER_DETAIL",
            "IN_DATA": "{'ROWID': '" + rowid + 
                "', 'LANGUAGE': '" + sessionStorage.getItem('LANGUAGE') + 
                "'}"
        };
        $('#' + functionId + '-div_table_order').block({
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
        call_api(data_input)
            .then(response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                    let dataOrder = RemoveNull(response.Data);
                    $('#' + functionId + '-table_order')
                        // .on('draw.dt', function(){
                        //     console.log('loading');
                        // })
                        .on('init.dt', function () {
                            $('#' + functionId + '-div_table_order').unblock();
                        })
                        .DataTable({
                            autoWidth: false,
                            dom: '<"datatable-header"fBl><"datatable-scroll-wrap"t><"datatable-footer"ip>',
                            language: {
                                search: '<span>Filter:</span> _INPUT_',
                                lengthMenu: '<span>Show:</span> _MENU_',
                                paginate: { 'first': 'First', 'last': 'Last', 'next': '&rarr;', 'previous': '&larr;' }
                            },
                            scrollY: 480,
                            scrollX: 500,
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
                            data: dataOrder,
                            columns: orderTableHead,
                            columnDefs: [
                                {
                                    targets: 3,
                                    render: function (data, type, row, meta) {
                                        return '<td>' +
                                            '<a href="#" data-val="' + data + '"><u>Detail</u></a></td>';
                                    }
                                },
                            ]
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
                    $('#' + functionId + '-div_table_order').unblock();
                    this.show_error("Call API Fail", response.Message);
                }
            })
            .catch(error => {
                $('#' + functionId + '-div_table_order').unblock();
                this.show_error("Call API Fail", error);
                console.error('Error during POST request:', error);
            });
    }

    search_dn(order, dn) {
        let data_input = {
            "IN_DB": in_db,
            "IN_SP": in_sp,
            "IN_EVENT": "SEARCH_DN_DETAIL",
            "IN_DATA": "{'ORDER_NO': '" + order +
                "', 'DN_NO': '" + dn + 
                "', 'LANGUAGE': '" + sessionStorage.getItem('LANGUAGE') + 
                "'}",
        };
        $('#' + functionId + '-div_table_dn').block({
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
        call_api(data_input)
            .then(response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                    let dataDN = RemoveNull(response.Data);
                    $('#' + functionId + '-table_dn')
                        // .on('draw.dt', function(){
                        //     console.log('loading');
                        // })
                        .on('init.dt', function () {
                            $('#' + functionId + '-div_table_dn').unblock();
                        })
                        .DataTable({
                            autoWidth: false,
                            dom: '<"datatable-header"fBl><"datatable-scroll-wrap"t><"datatable-footer"ip>',
                            language: {
                                search: '<span>Filter:</span> _INPUT_',
                                lengthMenu: '<span>Show:</span> _MENU_',
                                paginate: { 'first': 'First', 'last': 'Last', 'next': '&rarr;', 'previous': '&larr;' }
                            },
                            scrollY: 480,
                            scrollX: 500,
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
                            data: dataDN,
                            columns: dnTableHead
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
                    $('#' + functionId + '-div_table_dn').unblock();
                    this.show_error("Call API Fail", response.Message);
                }
            })
            .catch(error => {
                $('#' + functionId + '-div_table_dn').unblock();
                this.show_error("Call API Fail", error);
                console.error('Error during POST request:', error);
            });
    }

    search() {
        let data_input = {
            "IN_DB": in_db,
            "IN_SP": in_sp,
            "IN_EVENT": "SEARCH",
            "IN_DATA": "{'ORDER_NO': '" + $("#" + functionId + "-input_order_no").val().trim() +
                "', 'TO_DN_NO': '" + $("#" + functionId + "-input_to_dn").val().trim() + 
                "', 'DATE_FROM': '" + $("#" + functionId + "-input_date_from").val().trim() + 
                "', 'DATE_TO': '" + $("#" + functionId + "-input_date_to").val().trim() + 
                "', 'SKUNO': '" + $("#" + functionId + "-input_skuno").val().trim() + 
                "', 'PALLET_NO': '" + $("#" + functionId + "-input_pallet_no").val().trim() + 
                "', 'LOGISTIC_NO': '" + $("#" + functionId + "-input_logistic_no").val().trim() +
                "', 'LANGUAGE': '" + sessionStorage.getItem('LANGUAGE') + 
                "'}"
        };
        $('#' + functionId + '-div_total').block({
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
        call_api(data_input)
            .then(response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                    let dataSearch = RemoveNull(response.Data);
                    if (dataSearch.length <= 0) {
                        this.show_error('Message', 'No data');
                    }
                    $('#' + functionId + '-table_search')
                        // .on('draw.dt', function(){
                        //     console.log('loading');
                        // })
                        .on('init.dt', function () {
                            $('#' + functionId + '-div_total').unblock();
                        })
                        .DataTable({
                            autoWidth: false,
                            dom: '<"datatable-header"fBl><"datatable-scroll-wrap"t><"datatable-footer"ip>',
                            language: {
                                search: '<span>Filter:</span> _INPUT_',
                                lengthMenu: '<span>Show:</span> _MENU_',
                                paginate: { 'first': 'First', 'last': 'Last', 'next': '&rarr;', 'previous': '&larr;' }
                            },
                            scrollY: 480,
                            scrollX: 500,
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
                            data: dataSearch,
                            columns: searchTableHead,
                            columnDefs: [
                                {
                                    targets: 1,
                                    render: function (data, type, row, meta) {
                                        return '<td>' +
                                            '<a href="#" data-val="' + data + '" id="detail_' + data + '"><u>Detail</u></a></td>';
                                    }
                                },
                                {
                                    targets: 17,
                                    render: function (data, type, row, meta) {
                                        return '<td>' +
                                            '<a href="#" data-val="' + data + '" id="image_' + data + '" data-toggle="modal" data-target="#' + functionId + '-modal_image"><u>Show Image</u></a></td>';
                                    }
                                }
                            ]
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
                    $('#' + functionId + '-div_total').unblock();
                    this.show_error("Call API Fail", response.Message);
                }
            })
            .catch(error => {
                $('#' + functionId + '-div_total').unblock();
                this.show_error("Call API Fail", error);
                console.error('Error during POST request:', error);
            });

    }

    refresh() {
        // delete value of input
        let inputTags = document.querySelectorAll('input.whs-order-mapping');
        inputTags.forEach(input => {
            input.value = '';
        });
        let divTotal = document.getElementById(functionId + '-div_table_total');
        divTotal.style.display = 'block';
        let divSearch = document.getElementById(functionId + '-div_table_search');
        divSearch.style.display = 'none';
        this.search_total();
        this.search_order('abc');
        this.search_dn('abc', 'def');
    }

    show_image(order) {
        let data_input = {
            "IN_DB": in_db,
            "IN_SP": in_sp,
            "IN_EVENT": "SEARCH_IMAGE",
            "IN_DATA": "{'ORDER_NO': '" + order +
                "', 'LANGUAGE': '" + sessionStorage.getItem('LANGUAGE') + 
                "'}",
        };
        $('#' + functionId + '-div_total').block({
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
        call_api(data_input)
            .then(response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                    $('#' + functionId + '-div_total').unblock();
                    let dataImage = RemoveNull(response.Data);
                    for (let i = 0; i < dataImage.length; i++) {
                        const blob = this.convert_data(dataImage[i].FILEATTACH);
                        this.display_image(blob);
                    }
                    let titileModal = document.getElementById(functionId + '-title_modal');
                    titileModal.textContent = "Image of Orderno: " + orderNo;
                }
                else {
                    $('#' + functionId + '-div_total').unblock();
                    this.show_error("Call API fail", response.Message);
                }
            })
            .catch(error => {
                $('#' + functionId + '-div_total').unblock();
                console.error(error);
                this.show_error("Call API fail", error);
            })
    }

    display_image(blob) {
        let reader = new FileReader();
        reader.onload = function () {
            let imgUrl = reader.result;
            let panel = document.getElementById(functionId + '-panel_images');
            const img = document.createElement('img');
            img.src = imgUrl;
            const divElement = document.createElement('div');
            divElement.classList.add('row', 'text-center');
            divElement.appendChild(img);
            panel.appendChild(divElement);
            let divChild = document.createElement('div');
            divChild.style.height = '15px';
            panel.appendChild(divChild);
        }
        reader.readAsDataURL(blob);
    }

    convert_data(data) {
        const textBlob = data;
        const byteCharacters = atob(textBlob);
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
            byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);
        return new Blob([byteArray], { type: 'image/jpeg' });
    }
}
$(function () {
    //#region setup for new page
    const wom = new whsOrderMapping();
    functionId = wom.create_uuid();
    let elements = document.getElementsByClassName('whs-order-mapping');
    for (var i = 0; i < elements.length; i++) {
        let oldId = elements[i].getAttribute('id');
        elements[i].setAttribute('id', functionId + '-' + oldId);
    }

    // Add oninput event for requried input tags
    var inputElements = document.getElementsByTagName('input');
    for (var i = 0; i < inputElements.length; i++) {
        if (inputElements[i].id.includes(functionId)) {
            inputElements[i].setAttribute("oninput", "validate_input('" + functionId + "')");
        }
    }

    $('#' + functionId + '-function_name').html(function_name);
    $('[data-popup=tooltip-custom]').tooltip({
        template: '<div class="tooltip"><div class="bg-teal"><div class="tooltip-arrow"></div><div class="tooltip-inner"></div></div></div>'
    });

    $('#' + functionId + '-input_date_from').daterangepicker({
        timePicker: false,
        timePicker24Hour: false,
        opens: "center",
        locale: {
            format: 'YYYY/MM/DD HH:mm:ss'
        },
        singleDatePicker: true,
        autoUpdateInput: false
    });
    $('#' + functionId + '-input_date_from').on('apply.daterangepicker', function (e, picker) {
        picker.element.val(picker.startDate.format(picker.locale.format));
    });

    $('#' + functionId + '-input_date_to').daterangepicker({
        timePicker: false,
        timePicker24Hour: false,
        opens: "center",
        locale: {
            format: 'YYYY/MM/DD HH:mm:ss'
        },
        singleDatePicker: true,
        autoUpdateInput: false
    });
    $('#' + functionId + '-input_date_to').on('apply.daterangepicker', function (e, picker) {
        picker.element.val(picker.startDate.format(picker.locale.format));
    });
    //#endregion --Setup for new page

    wom.search_total();
    wom.search_order('abc');

    //#region Handle events
    // when click in total infor table
    $("#" + functionId + "-table_total").on('click', 'td', function (event) {
        const cellDetail = event.target.closest('a');
        if (cellDetail) {
            const id = cellDetail.getAttribute('id');
            if (/^image/.test(id)) {
                orderNo = cellDetail.getAttribute('data-val');
                wom.show_image(orderNo);
            }
            else {
                rowIdOrder = cellDetail.getAttribute('data-val');
                wom.search_order(rowIdOrder);
            }
        }
    });

    // when click in order infor table
    $("#" + functionId + "-table_order").on('click', 'td', function (event) {
        const cellDetail = event.target.closest('a');
        if (cellDetail) {
            const dnNo = cellDetail.getAttribute('data-val');
            wom.search_dn(rowIdOrder, dnNo);
        }
    });

    $('#' + functionId + '-btn_search').click(function () {
        let divTotal = document.getElementById(functionId + '-div_table_total');
        divTotal.style.display = 'none';
        let divSearch = document.getElementById(functionId + '-div_table_search');
        divSearch.style.display = 'block';
        wom.search();
        wom.search_order('abc');
        wom.search_dn('abc', 'def');
    });

    $("#" + functionId + "-table_search").on('click', 'td', function (event) {
        const cellDetail = event.target.closest('a');
        if (cellDetail) {
            const id = cellDetail.getAttribute('id');
            if (/^image/.test(id)) {
                orderNo = cellDetail.getAttribute('data-val');
                wom.show_image(orderNo);
            }
            else {
                rowIdOrder = cellDetail.getAttribute('data-val');
                wom.search_order(rowIdOrder);
            }
        }
    });

    $('#' + functionId + '-btn_refresh').click(function () {
        wom.refresh();
    });

    // Delete old image when hide modal
    $('#' + functionId + '-modal_image').on('hide.bs.modal', function () {
        let panel = document.getElementById(functionId + '-panel_images');
        while (panel.firstChild) {
            panel.removeChild(panel.lastChild);
        }
    })
    //#endregion --Handle events
});

function validate_input(menuCode) {
    const wom = new whsOrderMapping;
    let input = document.getElementsByTagName('input');
    for (var i = 0; i < input.length; i++) {
        if (input[i].id.includes(menuCode)) {
            if (/[\\'"\t]/gi.test(input[i].value)) {
                input[i].value = input[i].value.replace(/[\\'"\t]/gi, '');
                wom.show_warning("Warning", "Don't input special character");
                break;
            }
        }
    }
}
