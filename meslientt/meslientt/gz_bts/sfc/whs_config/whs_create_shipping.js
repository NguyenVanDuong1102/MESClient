const in_db = sessionStorage.getItem('DB_NAME');
const in_sp = "AP.WHS_CREATE_SHIPPING";
const ipClient = sessionStorage.getItem('IP_CLIENT');
const empNo = sessionStorage.getItem('EMP_NO');
let functionId, newOrder, arrOrder, tableCar_init;
const toTableHead = [
    { data: 'SELECT' },
    { data: 'TONO' },
    { data: 'CREATETIME' },
    { data: 'SHIPADDRESS' },
];
const orderTableHead = [
    { data: 'SELECT' },
    { data: 'ORDERNO' },
    { data: 'TONO' },
    { data: 'SHIPDATE' },
    { data: 'PALLETQTY' },
    { data: 'CARTONQTY' }
];
const carTableHead = [
    { data: 'SHIP_DATE' },
    { data: 'CAR_NO' },
    { data: 'CONTAINER_NO' },
    { data: 'LOGISTIC_NO' },
    { data: 'DRIVER_NAME' },
    { data: 'PHONE_NO' }
];

class whsCreateShippingFunction {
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

    

    check_format_date = function (value) {
        let count = value.split('').filter(c => c === '/').length;
        const year = value.substring(0, value.indexOf('/'));
        const month = parseInt(value.substring(value.indexOf('/') + 1, value.lastIndexOf('/')));
        const day = parseInt(value.substring(value.lastIndexOf('/') + 1, value.length));
        return (count === 2 && year.length === 4 && parseInt(year) < 9999 && month > 0 && month < 12 && this.check_day(day, month, parseInt(year)) === true);
    }

    check_day = function (day, month, year) {
        const month31 = [1, 3, 5, 7, 8, 10, 12];
        const month30 = [4, 6, 9, 11];
        const month29 = 2;
        if (((month31.includes(month) && day <= 31) || (month30.includes(month) && day <= 30)) && day > 0) {
            return true;
        }
        else if (month === month29 && this.isLeapYear(year) === true && day <= 29 && day > 0) {
            return true;
        }
        else if (month === month29 && this.isLeapYear(year) === false && day <= 28 && day > 0) {
            return true;
        }
        else
            return false;
    }

    isLeapYear = function (year) {
        return ((year % 4 === 0 && year % 100 != 0) || year % 400 === 0);
    }
}
class whsCreateShipping extends whsCreateShippingFunction {
    create_uuid() {
        var tempUrl = URL.createObjectURL(new Blob());
        var uuid = tempUrl.toString();
        URL.revokeObjectURL(tempUrl);
        return uuid.substr(uuid.lastIndexOf("/") + 1);
    }

    search_to(_toNo, _dateFrom, _dateTo) {
        let data_input = {
            "IN_DB": in_db,
            "IN_SP": in_sp,
            "IN_EVENT": "SEARCH",
            "IN_DATA": "{'ACTION': 'SEARCH_TO'," +
                "'TO_NO': '" + _toNo + "'," +
                "'DATE_FROM': '" + _dateFrom + "'," +
                "'DATE_TO': '" + _dateTo + "'" +
                "}",
        };
        $('#' + functionId + '-div_father').block({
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
                    let dataTO = RemoveNull(response.Data);
                    $('#' + functionId + '-table_to')
                        // .on('draw.dt', function(){
                        //     console.log('loading');
                        // })
                        .on('init.dt', function () {
                            $('#' + functionId + '-div_father').unblock();
                        })
                        .DataTable({
                            autoWidth: false,
                            dom: '<"datatable-header"fl><"datatable-scroll-wrap"t><"datatable-footer"ip>',
                            language: {
                                search: '<span>Filter:</span> _INPUT_',
                                lengthMenu: '<span>Show:</span> _MENU_',
                                paginate: { 'first': 'First', 'last': 'Last', 'next': '&rarr;', 'previous': '&larr;' }
                            },
                            scrollY: 250,
                            scrollX: 500,
                            scrollCollapse: true,
                            "bDestroy": true,
                            data: dataTO,
                            columns: toTableHead,
                            columnDefs: [
                                {
                                    targets: 0,
                                    render: function (data, type, row, meta) {
                                        return '<td class="text-center">' +
                                            '<input type="checkbox" data-val="' + data + '" name="' + functionId + '-to-checkbox">' +
                                            '</td>';
                                    }
                                }
                            ],
                            order: {
                                data: 'CREATETIME',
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
                    $('#' + functionId + '-div_father').unblock();
                    this.show_error("Call API Fail", response.Message);
                }
            })
            .catch(error => {
                $('#' + functionId + '-div_father').unblock();
                this.show_error("Call API Fail", error);
                console.error('Error during POST request:', error);
            });
    }

    search_order(_toNo) {
        let data_input = {
            "IN_DB": in_db,
            "IN_SP": in_sp,
            "IN_EVENT": "SEARCH",
            "IN_DATA": "{'ACTION': 'SEARCH_ORDER'" +
                ", 'TO_NO': '" + _toNo +
                "', 'LANGUAGE': '" + sessionStorage.getItem('LANGUAGE') +
                "'}",
        };
        let divTableOrder = document.getElementById(functionId + '-div_table_order');
        $('#' + functionId + '-div_father').block({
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
                    arrOrder = RemoveNull(response.Data);
                    if (arrOrder.length > 0) {
                        $('#' + functionId + '-input_order').val(arrOrder[0].ORDERNO);
                        divTableOrder.style.display = 'block';
                        $('#' + functionId + '-table_order')
                            // .on('draw.dt', function(){
                            //     console.log('loading');
                            // })
                            .on('init.dt', function () {
                                //$('#' + functionId + '-div_father').unblock();                                
                            })
                            .DataTable({
                                autoWidth: false,
                                dom: '<"datatable-header"><"datatable-scroll-wrap"t><"datatable-footer">',
                                scrollX: 300,
                                // scrollCollapse: false,
                                "bDestroy": true,
                                data: arrOrder,
                                columns: orderTableHead,
                                columnDefs: [
                                    {
                                        targets: 0,
                                        render: function (data, type, row, meta) {
                                            return '<td class="text-center">' +
                                                '<input type="checkbox" data-val="' + data + '" name="' + functionId + '-order-checkbox">' +
                                                '</td>';
                                        }
                                    }
                                ],
                            });
                        this.search_car_infor($('#' + functionId + '-input_order').val().trim());
                    }
                    else {
                        $('#' + functionId + '-input_order').val('');
                        $('#' + functionId + '-div_father').unblock();
                        divTableOrder.style.display = 'none';
                    }
                }
                else {
                    $('#' + functionId + '-div_father').unblock();
                    divTableOrder.style.display = 'none';
                    //this.show_error("Call API Fail", response.Message);
                }
            })
            .catch(error => {
                $('#' + functionId + '-div_father').unblock();
                divTableOrder.style.display = 'none';
                this.show_error("Call API Fail", error);
                console.error('Error during POST request:', error);
            });

    }

    load_order_no(_orderNo) {
        if (_orderNo === '' || _orderNo === null || _orderNo === undefined) {
            $('#' + functionId + '-input_order').focus();
            this.show_warning('Warning', 'Please input Order number!');

        }
        else {
            $('#' + functionId + '-div_father').block({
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
            let dataInputOrder = {
                "IN_DB": in_db,
                "IN_SP": in_sp,
                "IN_EVENT": "SEARCH",
                "IN_DATA": "{'ACTION': 'LOAD_ORDER_NO'" +
                    ", 'ORDER_NO': '" + _orderNo +
                    "', 'LANGUAGE': '" + sessionStorage.getItem('LANGUAGE') +
                    "'}",
            };
            let divTableOrder = document.getElementById(functionId + '-div_table_order');
            call_api(dataInputOrder)
                .then(response => {
                    if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                        arrOrder = RemoveNull(response.Data);
                        if (arrOrder.length > 0) {
                            this.show_datatable_order(functionId + '-div_table_order', functionId + '-table_order', arrOrder);
                        }
                        else {
                            // $('#' + functionId + '-div_father').unblock();
                            divTableOrder.style.display = 'none';
                            this.show_warning('Notification', 'No data of Order number');
                        }
                    }
                    else {
                        $('#' + functionId + '-div_father').unblock();
                        divTableOrder.style.display = 'none';
                        this.show_error("Call API Fail", response.Message);
                    }
                })
                .catch(error => {
                    $('#' + functionId + '-div_father').unblock();
                    divTableOrder.style.display = 'none';
                    this.show_error("Call API Fail", error);
                    console.error('Error during POST request:', error);
                });
        }
    }

    show_datatable_order(_divID, _tableID, _data) {
        let divTable = document.getElementById(_divID);
        divTable.style.display = 'block';
        $('#' + _tableID)
            // .on('draw.dt', function(){
            //     console.log('loading');
            // })
            .on('init.dt', function () {
                // $('#' + functionId + '-div_father').unblock();
            })
            .DataTable({
                autoWidth: false,
                dom: '<"datatable-header"><"datatable-scroll-wrap"t><"datatable-footer">',
                scrollX: 300,
                // scrollCollapse: false,
                "bDestroy": true,
                data: _data,
                columns: orderTableHead,
                columnDefs: [
                    {
                        targets: 0,
                        render: function (data, type, row, meta) {
                            return '<td class="text-center">' +
                                '<input type="checkbox" data-val="' + data + '" name="' + functionId + '-order-checkbox">' +
                                '</td>';
                        }
                    }
                ],
            });
    }

    search_car_infor(_orderNo) {
        if (tableCar_init) {
            tableCar_init.destroy();
        }
        let dataInputCar = {
            "IN_DB": in_db,
            "IN_SP": in_sp,
            "IN_EVENT": "SEARCH",
            "IN_DATA": "{'ACTION': 'SEARCH_CAR_INFOR'" +
                ", 'ORDER_NO': '" + _orderNo +
                "', 'LANGUAGE': '" + sessionStorage.getItem('LANGUAGE') +
                "'}",
        };
        call_api(dataInputCar)
            .then(response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                    let dataCar = RemoveNull(response.Data);
                    if (dataCar.length === 0) {
                        const emptyObject = {
                            SHIP_DATE: '',
                            CAR_NO: '',
                            CONTAINER_NO: '',
                            LOGISTIC_NO: '',
                            DRIVER_NAME: '',
                            PHONE_NO: ''
                        }
                        dataCar.push(emptyObject);
                    }
                    $('#' + functionId + '-div_father').unblock();
                    let tableCar = document.getElementById(functionId + '-table_car');
                    tableCar_init = new Handsontable(tableCar, {
                        data: dataCar,
                        colHeaders: ['SHIP_DATE', 'CAR_NO', 'CONTAINER_NO', 'LOGISTIC_NO', 'DRIVER_NAME', 'PHONE_NO'],
                        columns: [
                            {
                                data: 'SHIP_DATE',
                                type: 'date',
                                dateFormat: 'MM/DD/YYYY HH:MM',
                                correctFormat: true
                            },
                            {
                                data: 'CAR_NO'
                            },
                            {
                                data: 'CONTAINER_NO'
                            },
                            {
                                data: 'LOGISTIC_NO',

                            },
                            {
                                data: 'DRIVER_NAME',
                            },
                            {
                                data: 'PHONE_NO',
                            }
                        ],
                        colWidths: 170,
                        width: '100%',
                        manualColumnResize: true
                    });
                }
                else {
                    $('#' + functionId + '-div_father').unblock();
                    this.show_error("Call API Fail", response.Message);
                }
            })
            .catch(error => {
                $('#' + functionId + '-div_father').unblock();
                this.show_error("Call API Fail", error);
                console.error('Error during POST request:', error);
            });
    }

    get_checkbox_value(name) {
        const checkboxs = document.getElementsByName(name);
        let value = [];
        checkboxs.forEach(element => {
            if (element.checked) {
                value.push(element.getAttribute('data-val'));
            }
        });
        return value;
    }

    async merge_to(_arrOrder, _carInfor) {
        const resultCheck = this.check_data_merge(_arrOrder, _carInfor);
        if (resultCheck.status === 'OK') {
            $('#' + functionId + '-div_father').block({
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
            let TO_NO_LIST = '';
            for (let i = 0; i < _arrOrder.length; i++) {
                TO_NO_LIST += _arrOrder[i].TONO + ','
            }
            TO_NO_LIST = TO_NO_LIST.slice(0, -1);
            let dataInputPDA = {
                "IN_DB": in_db,
                "IN_SP": in_sp,
                "IN_EVENT": "DELETE_INSERT_PDA",
                "IN_DATA": "{'EMP_NO': '" + empNo + 
                    "', 'IP_CLIENT': '" + ipClient +
                    "', 'ORDER_NO': '" + _arrOrder[0].ORDERNO +
                    "', 'TO_NO': '" + TO_NO_LIST + 
                    "', 'PALLET_QTY': '" + _arrOrder[0].PALLETQTY +
                    "', 'CARTON_QTY': '" + _arrOrder[0].CARTONQTY +
                    "', 'SHIP_DATE': '" + _arrOrder[0].SHIPDATE + 
                    "', 'LANGUAGE': '" + sessionStorage.getItem('LANGUAGE') + 
                    "'}",
            };
            
            await call_api(dataInputPDA)
                .then(response => {
                    if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {

                    }
                    else {
                        $('#' + functionId + '-div_father').unblock();
                        this.show_error("Call API Fail", response.Message);
                        return;
                    }
                })
                .catch(error => {
                    $('#' + functionId + '-div_father').unblock();
                    this.show_error("Call API Fail", error);
                    console.error('Error during POST request:', error);
                    return;
                });


            let dataInput = {
                "IN_DB": in_db,
                "IN_SP": in_sp,
                "IN_EVENT": "MODIFY_SHIPMENT",
                "IN_DATA": "{'EMP_NO': '" + empNo +
                    "', 'IP_CLIENT': '" + ipClient +
                    "', 'ORDER_NO': '" + _arrOrder[0].ORDERNO +
                    "', 'SHIP_DATE': '" + _carInfor[0] +
                    "', 'CAR_NO': '" + _carInfor[1] +
                    "', 'CONTAINER_NO': '" + _carInfor[2] +
                    "', 'LOGISTIC_NO': '" + _carInfor[3] +
                    "', 'DRIVER_NAME': '" + _carInfor[4] +
                    "', 'PHONE_NO': '" + _carInfor[5] +
                    "', 'LANGUAGE': '" + sessionStorage.getItem('LANGUAGE') + 
                    "'}",
            };
            await call_api(dataInput)
                .then(response => {
                    if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                        $('#' + functionId + '-div_father').unblock();
                        this.show_success("Message", "Merge, Update TO successfully!");
                        this.load_order_no(_arrOrder[0].ORDERNO);
                        this.search_car_infor(_arrOrder[0].ORDERNO);
                    }
                    else {
                        $('#' + functionId + '-div_father').unblock();
                        this.show_error("Call API Fail", response.Message);
                    }
                })
                .catch(error => {
                    $('#' + functionId + '-div_father').unblock();
                    this.show_error("Call API Fail", error);
                    console.error('Error during POST request:', error);
                });
        }
        else {
            this.show_warning("Warning", resultCheck.message);
        }
    }

    check_data_merge(_arrOrder, _carInfor) {
        let result = {
            status: '',
            message: ''
        }
        if (_arrOrder.length === 0 || _arrOrder === undefined || _carInfor.every(el => el === '') || _carInfor === undefined) {
            result.status = 'NG';
            result.message = 'Please select at least an Order number and input all Car information!';
            return result;
        }
        // remove special char
        _carInfor.forEach(infor => {
            if (/[\\'"\t]/gi.test(infor)) {
                infor = infor.replace(/[\\'"\t]/gi, '');
            }
        });
        // check length of data
        const _shipDate = _carInfor[0],
            _carNO = _carInfor[1],
            _containerNO = _carInfor[2],
            _logisticNO = _carInfor[3],
            _driverName = _carInfor[4],
            _phoneNO = _carInfor[5];
        if (_shipDate.length > 50) {
            result.status = 'NG';
            result.message = 'Length of SHIP_DATE must be less than or equal to 50 char';
        }
        else if (_carNO.length > 100) {
            result.status = 'NG';
            result.message = 'Length of CAR_NO must be less than or equal to 100 char';
        }
        else if (_containerNO.length > 100) {
            result.status = 'NG';
            result.message = 'Length of CONTAINER_NO must be less than or equal to 100 char';
        }
        else if (_logisticNO.length > 300) {
            result.status = 'NG';
            result.message = 'Length of LOGISTIC_NO must be less than or equal to 300 char';
        }
        else if (_driverName.length > 200) {
            result.status = 'NG';
            result.message = 'Length of DRIVER_NAME must be less than or equal to 200 char';
        }
        else if (_phoneNO.length > 100) {
            result.status = 'NG';
            result.message = 'Length of PHONE_NO must be less than or equal to 100 char';
        }
        else {
            result.status = 'OK';
            result.message = 'OK';
        }
        return result;
    }

    cancel_page = function () {
        $('#' + functionId + '-input_to').val('');
        $('#' + functionId + '-input_date_from').val('');
        $('#' + functionId + '-input_date_to').val('');
        $('#' + functionId + '-input_order').val('');

        this.search_to('#', '', '');
        let divTableTO = document.getElementById(functionId + '-div_table_to');
        divTableTO.style.display = 'none';
        window.setTimeout(function () {
            wcs.search_order('#');
            window.setTimeout(function () {
                wcs.search_car_infor('abc');
            }, 200);
        }, 200);
    }

    async delete_so(){
        const so_no_input = $('#' + functionId + '-input_order').val().trim();
        if(so_no_input === ""){
            $('#' + functionId + '-div_father').unblock();
            this.show_warning("Warning", "SO is invalid, pls check!!!");
            return;
        }
            let Get_SO_data = {
                "IN_DB": in_db,
                "IN_SP": in_sp,
                "IN_EVENT": "DELETE_SO",
                "IN_DATA": "{'SO_NO': '" + $('#' + functionId + '-input_order').val().trim() + 
                "', 'LANGUAGE': '" + sessionStorage.getItem('LANGUAGE') + 
                "'}"
            };
            await call_api(Get_SO_data)
            .then(response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                    $('#' + functionId + '-div_father').unblock();
                        this.show_success("Successfully", response.Message);
                }
                else{
                    if (response.Message.toLowerCase().includes("invalid")) {
                        $('#' + functionId + '-div_father').unblock();
                        this.show_error("Error Procedure", "The procedure is invalid, pls call IT.");
                        return;
                    }
                    else {
                        $('#' + functionId + '-div_father').unblock();
                        this.show_warning("Warning", response.Message);
                        return;
                    }
                }
                let divTableOrder = document.getElementById(functionId + '-div_table_order');
                let divTableCar = document.getElementById(functionId + '-table_car');
                divTableCar.style.display = 'none';
                divTableOrder.style.display = 'none';
                // let dataCar = [];
                // const emptyObject = {
                //     SHIP_DATE: '',
                //     CAR_NO: '',
                //     CONTAINER_NO: '',
                //     LOGISTIC_NO: '',
                //     DRIVER_NAME: '',
                //     PHONE_NO: ''
                // }
                // dataCar.push(emptyObject);
                // $('#' + functionId + '-div_father').unblock();
                //     let tableCar = document.getElementById(functionId + '-table_car');
                //     tableCar_init = new Handsontable(tableCar, {
                //         data: dataCar,
                //         colHeaders: ['SHIP_DATE', 'CAR_NO', 'CONTAINER_NO', 'LOGISTIC_NO', 'DRIVER_NAME', 'PHONE_NO'],
                //         columns: [
                //             {
                //                 data: 'SHIP_DATE',
                //                 type: 'date',
                //                 dateFormat: 'MM/DD/YYYY HH:MM',
                //                 correctFormat: true
                //             },
                //             {
                //                 data: 'CAR_NO'
                //             },
                //             {
                //                 data: 'CONTAINER_NO'
                //             },
                //             {
                //                 data: 'LOGISTIC_NO',

                //             },
                //             {
                //                 data: 'DRIVER_NAME',
                //             },
                //             {
                //                 data: 'PHONE_NO',
                //             }
                //         ],
                //         colWidths: 170,
                //         width: '100%',
                //         manualColumnResize: true
                //     });
                
            })
            .catch(error => {
                $('#' + functionId + '-div_father').unblock();
                this.show_error("Call API Fail", error); 
                console.error('Error during POST request:', error);
                return;
            });
    }
}
$(function () {
    //#region Setup page
    const wcs = new whsCreateShipping();
    functionId = wcs.create_uuid();
    let elements = document.getElementsByClassName('whs-create-shipping');
    for (let i = 0; i < elements.length; i++) {
        let oldId = elements[i].getAttribute('id');
        elements[i].setAttribute('id', functionId + '-' + oldId);
    }
    $('#' + functionId + '-function_name').html(function_name); 

    // Add oninput event for requried input tags
    var inputElements = document.getElementsByTagName('input');
    for (var i = 0; i < inputElements.length; i++) {
        if (inputElements[i].id.includes(functionId)) {
            inputElements[i].setAttribute("oninput", "validate_input('" + functionId + "')");
        }
    }

    $('#' + functionId + '-input_date_from').daterangepicker({
        timePicker: false,
        timePicker24Hour: false,
        opens: "center",
        locale: {
            format: 'YYYY/MM/DD'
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
            format: 'YYYY/MM/DD'
        },
        singleDatePicker: true,
        autoUpdateInput: false
    });
    $('#' + functionId + '-input_date_to').on('apply.daterangepicker', function (e, picker) {
        picker.element.val(picker.startDate.format(picker.locale.format));
    });
    //#endregion --Setup page

    // Calculate min height
    function containerHeight() {
        var availableHeight = $(window).height() - $('.page-container').offset().top - $('.navbar-fixed-bottom').outerHeight();
        $('.page-container').attr('style', 'min-height:' + availableHeight + 'px');
    }
    containerHeight();
    // Hide if collapsed by default
    $('.panel-collapsed').children('.panel-heading').nextAll().hide();
    // Rotate icon if collapsed by default
    $('.panel-collapsed').find('[data-action=collapse]').addClass('rotate-180');
    // Collapse on click
    $('.panel [data-action=collapse]').click(function (e) {
        e.preventDefault();
        var $panelCollapse = $(this).parent().parent().parent().parent().nextAll();
        $(this).parents('.panel').toggleClass('panel-collapsed');
        $(this).toggleClass('rotate-180');

        containerHeight(); // recalculate page height

        $panelCollapse.slideToggle(150);
    });
});

const wcs = new whsCreateShipping();
//#region Handle events
let btnGetTO = document.getElementById(functionId + '-btn_get_to');
btnGetTO.addEventListener('click', function () {
    const toNo = $('#' + functionId + '-input_to').val().trim();
    const dateFrom = $('#' + functionId + '-input_date_from').val().trim();
    const dateTo = $('#' + functionId + '-input_date_to').val().trim();
    if ((dateFrom != '' && !wcs.check_format_date(dateFrom)) || (dateTo != '' && !wcs.check_format_date(dateTo))) {
        wcs.show_warning('Warning', 'Please input correct date format (YYYY/MM/DD)!');
    }
    else {
        let divTableTO = document.getElementById(functionId + '-div_table_to');
        divTableTO.style.display = 'block';
        wcs.search_to(toNo, dateFrom, dateTo);
        window.setTimeout(function () {
            wcs.search_order(toNo);
            window.setTimeout(function () {
                wcs.search_car_infor('abc');
            }, 200);
        }, 200);
    }
});



let btnGetOrder = document.getElementById(functionId + '-btn_get_order');
btnGetOrder.addEventListener('click', function () {
    const orderNo = $('#' + functionId + '-input_order').val().trim();
    wcs.load_order_no(orderNo);
    window.setTimeout(function () {
        wcs.search_car_infor(orderNo);
    }, 100)
});

let btnShowQR = document.getElementById(functionId + '-btn_show_qr');
let qrCode = new QRCode(document.getElementById(functionId + '-qr_code'),
    {
        width: 150,
        height: 150
    });
btnShowQR.addEventListener('click', function () {
    const orderNo = $('#' + functionId + '-input_order').val().trim();
    let titileModal = document.getElementById(functionId + '-title_modal');
    if (orderNo === '' || orderNo === null || orderNo === undefined) {
        wcs.show_warning('Warning', 'Please input Order number!');
    }
    else {
        titileModal.textContent = 'QR code of Order no: ' + orderNo;
        qrCode.makeCode(orderNo);
        $('#whs_create_shipping_modal_qr').modal('show');
    }
});

let btnNewOrder = document.getElementById(functionId + '-btn_new_order');
btnNewOrder.addEventListener('click', function () {
    const now = new Date();
    const year = now.getFullYear().toString().slice(-2);
    const month = (now.getMonth() + 1).toString().slice(-2);
    const day = now.getDate().toString().slice(-2);
    const hour = now.getHours().toString();
    const minute = now.getMinutes().toString();
    const second = now.getSeconds().toString();
    const miliSecond = now.getMilliseconds().toString().padStart(4, '0');
    newOrder = 'SO' + year + month + day + hour + minute + second + miliSecond;
    $('#' + functionId + '-input_order').val(newOrder);
});

let btnArrowRight = document.getElementById(functionId + '-btn_arrow_right');
btnArrowRight.addEventListener('click', function () {
    const orderNo = $('#' + functionId + '-input_order').val().trim();
    arrOrder = [];
    let tonoValues = [];
    var table = document.getElementById(functionId + '-table_order');

    if (table) {
        var tbody = table.getElementsByTagName('tbody')[0];
        if (tbody) {
            var rows = tbody.getElementsByTagName('tr');


            for (var i = 0; i < rows.length; i++) {
                var cells = rows[i].getElementsByTagName('td');
                if (cells.length > 2) { // Kiểm tra xem có đủ số ô cần thiết
                    var tono = cells[2].innerText.trim(); // Lấy giá trị từ cột TONO (index 2)
                    tonoValues.push(tono);
                }
            }

            console.log(tonoValues);
        } else {
            console.error('Không tìm thấy tbody trong bảng.');
        }
    } else {
        console.error('Không tìm thấy bảng với id đã chỉ định.');
    }
    // Get data of Order no
    if (orderNo === null || orderNo === undefined || orderNo === '') {
        wcs.show_warning('Warning', 'Please get new order number before click arrow!');
    }
    else {
        if (tonoValues.length > 0) {

            for (let i = 0; i < tonoValues.length; i++) {
                let objOrder = {
                    SELECT: '',
                    ORDERNO: '',
                    TONO: '',
                    SHIPDATE: '',
                    PALLETQTY: 0,
                    CARTONQTY: 0
                };
                let count = 0;
                if (tonoValues[i] != '') {
                    if (arrOrder.length > 0) {
                        loop: for (let j = 0; j < arrOrder.length; j++) {
                            if (arrOrder[j].TONO == tonoValues[i]) {
                                count++;
                                break loop;
                            }
                        }
                        if (count === 0) {
                            objOrder.SELECT = orderNo;
                            objOrder.ORDERNO = orderNo;
                            objOrder.TONO = tonoValues[i];

                        }
                    }
                    else {
                        objOrder.SELECT = orderNo;
                        objOrder.ORDERNO = orderNo;
                        objOrder.TONO = tonoValues[i];

                    }
                    if (objOrder.TONO != '') {
                        arrOrder.push(objOrder);
                    }
                }
            }

        }

        const toNo = wcs.get_checkbox_value(functionId + '-to-checkbox');
        if (toNo.length > 0) {

            for (let i = 0; i < toNo.length; i++) {

                let objOrder = {
                    SELECT: '',
                    ORDERNO: '',
                    TONO: '',
                    SHIPDATE: '',
                    PALLETQTY: 0,
                    CARTONQTY: 0
                };
                let count = 0;

                if (arrOrder.length > 0) {
                    loop: for (let j = 0; j < arrOrder.length; j++) {
                        if (arrOrder[j].TONO == toNo[i]) {
                            count++;
                            break loop;
                        }
                    }
                    if (count === 0) {
                        objOrder.SELECT = orderNo;
                        objOrder.ORDERNO = orderNo;
                        objOrder.TONO = toNo[i];
                    }
                }
                else {
                    objOrder.SELECT = orderNo;
                    objOrder.ORDERNO = orderNo;
                    objOrder.TONO = toNo[i];

                }

                if (objOrder.TONO != '') {
                    arrOrder.push(objOrder);
                }
            }


            wcs.show_datatable_order(functionId + '-div_table_order', functionId + '-table_order', arrOrder);
            if (arrOrder.length === 0) {
                let divTableOrder = document.getElementById(functionId + '-div_table_order');
                divTableOrder.style.display = 'none';
            }
        }
        else {
            wcs.show_warning('Warning', 'Please select at least a TO number!');
        }
    }


});

let btnArrowLeft = document.getElementById(functionId + '-btn_arrow_left');
btnArrowLeft.addEventListener('click', function () {
    const checkboxs = document.getElementsByName(functionId + '-order-checkbox');
    checkboxs.forEach(element => {
        if (element.checked) {
            const father = element.parentElement;
            const grandFather = father.parentElement;
            const toNO = grandFather.childNodes[2].textContent;
            loop_arrOrder: for (let i = 0; i < arrOrder.length; i++) {
                if (arrOrder[i].TONO === toNO) {
                    arrOrder = arrOrder.filter((el) => el !== arrOrder[i]);
                    break loop_arrOrder;
                }
            }
        }
    });
    wcs.show_datatable_order(functionId + '-div_table_order', functionId + '-table_order', arrOrder);
    if (arrOrder === undefined || arrOrder.length === 0) {
        let divTableOrder = document.getElementById(functionId + '-div_table_order');
        divTableOrder.style.display = 'none';
    }
});

let btnMergeUpdate = document.getElementById(functionId + '-btn_merge_update');
btnMergeUpdate.addEventListener('click', function () {
    let arrRowSelected = [];
    const checkboxs = document.getElementsByName(functionId + '-order-checkbox');
    checkboxs.forEach(element => {
        if (element.checked) {
            const father = element.parentElement;
            const grandFather = father.parentElement;
            let rowSelected = {
                'ORDERNO': '',
                'TONO': '',
                'SHIPDATE': '',
                'PALLETQTY': '',
                'CARTONQTY': ''
            }
            rowSelected.ORDERNO = grandFather.childNodes[1].textContent;
            rowSelected.TONO = grandFather.childNodes[2].textContent;
            rowSelected.SHIPDATE = grandFather.childNodes[3].textContent;
            rowSelected.PALLETQTY = grandFather.childNodes[4].textContent;
            rowSelected.CARTONQTY = grandFather.childNodes[5].textContent;
            arrRowSelected.push(rowSelected);
        }
    });
    const rowData = tableCar_init.getDataAtRow(0);
    wcs.merge_to(arrRowSelected, rowData);
});

let btnCancel = document.getElementById(functionId + '-btn_cancel');
btnCancel.addEventListener('click', function () {
    wcs.cancel_page();
});

let btnDeleteSo = document.getElementById(functionId + '-btn_delete_so');
btnDeleteSo.addEventListener('click', async function () {
    await wcs.delete_so();
});

//#endregion Handle events

function validate_input(menuCode) {
    const wcs = new whsCreateShipping;
    let input = document.getElementsByTagName('input');
    for (var i = 0; i < input.length; i++) {
        if (input[i].id.includes(menuCode)) {
            if (/[\\'"\t]/gi.test(input[i].value)) {
                input[i].value = input[i].value.replace(/[\\'"\t]/gi, '');
                wcs.show_warning("Warning", "Don't input special character");
                break;
            }
        }
    }
}



