const in_db = sessionStorage.getItem('DB_NAME');
const in_sp = "AP.TEST_DAILY_REPORT";
let functionID, last30Days = [];
let resultTranfer = [];

class testDailyReportFunction {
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
        return uuid.substr(uuid.lastIndexOf("/") + 1);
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
}

class testDailyReport extends testDailyReportFunction {
    //#region Function for Main window
    get_all_station = async function () {
        let data_input = {
            "IN_DB": in_db,
            "IN_SP": in_sp,
            "IN_EVENT": "SEARCH",
            "IN_DATA": "{'ACTION': 'GET_ALL_STATION'" +
                "}",
        };
        this.block_page(functionID + '-page');
        await call_api(data_input)
            .then(response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                    let dataAllStation = RemoveNull(response.Data);
                    let slStation = document.getElementById(functionID + '-sl_station');
                    // for (let i = 0; i < dataAllStation.length; i++) {
                    //     let option = document.createElement('option');
                    //     option.value = dataAllStation[i].STATION;
                    //     option.text = dataAllStation[i].STATION;
                    //     slStation.appendChild(option);
                    // }
                    // $('#' + functionID + '-sl_station').select2();

                    // Thêm option mới từ dữ liệu
                    for (let i = 0; i < dataAllStation.length; i++) {
                        let option = document.createElement('option');
                        option.value = dataAllStation[i].STATION;
                        option.text = dataAllStation[i].STATION;
                        slStation.appendChild(option);
                    }
                    $('#' + functionID + '-sl_station').selectpicker();
                    $('#' + functionID + '-page').unblock();
                }
                else {
                    $('#' + functionID + '-page').unblock();
                    this.show_error("Call API Fail", response.Message);
                }
            })
            .catch(error => {
                $('#' + functionID + '-page').unblock();
                this.show_error("Call API Fail", error);
                console.error('Error during POST request:', error);
            });
    }

    get_all_skuno = function () {
        let data_input = {
            "IN_DB": in_db,
            "IN_SP": in_sp,
            "IN_EVENT": "SEARCH",
            "IN_DATA": "{'ACTION': 'GET_ALL_SKUNO'" +
                "}",
        };
        this.block_page(functionID + '-page');
        call_api(data_input)
            .then(response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                    let dataAllSkuno = RemoveNull(response.Data);
                    let slSkuno = document.getElementById(functionID + '-sl_skuno');
                    for (let i = 0; i < dataAllSkuno.length; i++) {
                        let option = document.createElement('option');
                        option.value = dataAllSkuno[i].SKUNO;
                        option.text = dataAllSkuno[i].SKUNO;
                        slSkuno.appendChild(option);
                    }
                    $('#' + functionID + '-sl_skuno').select2();
                    $('#' + functionID + '-page').unblock();
                }
                else {
                    $('#' + functionID + '-page').unblock();
                    this.show_error("Call API Fail", response.Message);
                }
            })
            .catch(error => {
                $('#' + functionID + '-page').unblock();
                this.show_error("Call API Fail", error);
                console.error('Error during POST request:', error);
            });
    }

    get_data_table = function (_station, _period, _skuno, _date, _type) {
        let data_input = {
            "IN_DB": in_db,
            "IN_SP": in_sp,
            "IN_EVENT": "SEARCH_DATA_PASS",
            "IN_DATA": "{" +
                "'STATION': '" + _station + "'," +
                "'PERIOD': '" + _period + "'," +
                "'SKUNO': '" + _skuno + "'," +
                "'DATE': '" + _date + "'," +
                "'TYPE': '" + _type + "'" +
                "}"
        };
        let totalTableHead = [];

        this.block_page(functionID + '-div_table_total');
        call_api(data_input)
            .then(async response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                    let dataTable = RemoveNull(response.Data);
                    if (dataTable.length <= 0) {
                        $('#' + functionID + '-div_table_total').unblock();
                        this.show_error('Message', 'No data');
                    }
                    else {
                        totalTableHead = this.change_table_head(_period, last30Days);
                        dataTable = this.change_key_obj(dataTable, last30Days, _period);
                        this.create_total_table_head(_period, last30Days);
                        let arrTargets = [];
                        switch (_period) {
                            case 'NOW':
                            case '1':
                                arrTargets.push(3);
                                break;
                            case '7':
                                arrTargets = [3, 4, 5, 6, 7, 8, 9];
                                break;
                            case '30':
                                for (let i = 3; i < 33; i++) {
                                    arrTargets.push(i);
                                }
                                break;
                            default:
                                break;
                        }

                        $('#' + functionID + '-table_total')
                            .on('init.dt', function () {
                                $('#' + functionID + '-div_table_total').unblock();
                            })
                            .DataTable({
                                autoWidth: false,
                                dom: '<"datatable-header"fBl><"datatable-scroll-wrap"t><"datatable-footer"ip>',
                                language: {
                                    search: '<span>Filter:</span> _INPUT_',
                                    lengthMenu: '<span>Show:</span> _MENU_',
                                    paginate: { 'first': 'First', 'last': 'Last', 'next': '&rarr;', 'previous': '&larr;' }
                                },
                                scrollY: 600,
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
                                data: dataTable,
                                columns: totalTableHead,
                                columnDefs: [
                                    {
                                        targets: arrTargets,
                                        render: function (data, type, row, meta) {
                                            if (data === undefined || data === null || data === '') {
                                                return '<td></td>';
                                            }
                                            else {
                                                data = parseInt(data.substring(0, data.indexOf('%')));
                                                if (!isNaN(data)) {
                                                    if (data < 90) {
                                                        return '<td><label class="label-td label-unreached">' + data + '%</label></td>';
                                                    }
                                                    else if (90 >= data || data <= 95) {
                                                        return '<td><label class="label-td label-alarm">' + data + '%</label></td>';
                                                    }
                                                    else {
                                                        return '<td><label class="label-td label-reached">' + data + '%</label></td>';
                                                    }
                                                }
                                                else {
                                                    return '<td>' + data + '%</td>';
                                                }
                                            }
                                        }
                                    },
                                    {
                                        targets: 1,
                                        render: function (data, type, row, meta) {
                                            return '<td>' + '<a href="#" data-val="' + data + '" id="skuno_' + data + '" onclick="click_skuno(this)"><u>' + data + '</u></a></td>'
                                        }
                                    }
                                ],
                                order: {
                                    data: 'SKUNO',
                                    dir: 'asc'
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
                }
                else {
                    $('#' + functionID + '-div_table_total').unblock();
                    this.show_error("Call API Fail", response.Message);
                }
            })
            .catch(error => {
                $('#' + functionID + '-div_table_total').unblock();
                this.show_error("Call API Fail", error);
                console.error('Error during POST request:', error);
            });
    }

    get_last_30days = function () {
        let _last30Days = [];
        let currentDate = new Date();
        const options = { day: '2-digit', month: '2-digit' };
        for (let i = 29; i >= 0; i--) {
            let date = new Date(currentDate.getTime());
            date.setDate(date.getDate() - i);
            _last30Days.push(date.toLocaleString('vi-VN', options));
        }
        return _last30Days;
    }

    /**
     * todo: Change key of data get from procedure (event SEARCH_DATA_PASS). example: DAY1->26-05, DAY2->27-05
     */
    change_key_obj = function (_data, _arrColName, _period) {
        let newData = _data;
        let arrColName = _arrColName;
        for (let i = 0; i < newData.length; i++) {
            let newObj = {};
            newObj['CODENAME'] = newData[i].CODENAME;
            newObj['SKUNO'] = newData[i].SKUNO;
            newObj['STATION'] = newData[i].STATION;
            switch (_period) {
                case 'NOW':
                    newObj[arrColName[29]] = newData[i].DAY1;
                    break;
                case '1':
                    newObj['PASS'] = newData[i].DAY1;
                    break;
                case '7':
                    for (let j = 0; j < 7; j++) {
                        newObj[arrColName[j + 23]] = newData[i]['DAY' + (j + 1)];
                    }
                    break;
                case '30':
                    for (let j = 0; j < 30; j++) {
                        newObj[arrColName[j]] = newData[i]['DAY' + (j + 1)];
                    }
                    break;
                default:
                    break;
            }
            newData[i] = newObj;
        }
        return newData;
    }

    /**
     * todo: Create header table in html. Table must be has head before call Datatable() function
     * @param {*} _period 
     * @param {*get from last30Days} _arrDay 
     */
    create_total_table_head = function (_period, _arrDay) {
        this.remove_old_add_new_table(functionID + '-div_table_total', functionID + '-table_total');

        let table = document.getElementById(functionID + '-table_total');
        let thead = document.createElement('thead');
        let tr = document.createElement('tr');
        tr.classList.add('bg-primary');
        let th1 = document.createElement('th');
        th1.textContent = 'CODENAME';
        tr.appendChild(th1);
        let th2 = document.createElement('th');
        th2.textContent = 'SKUNO';
        tr.appendChild(th2);
        let th3 = document.createElement('th');
        th3.textContent = 'STATION';
        tr.appendChild(th3);
        switch (_period) {
            case 'NOW':
                let th = document.createElement('th');
                th.textContent = _arrDay[29];
                tr.appendChild(th);
                break;
            case '1':
                let th5 = document.createElement('th');
                th5.textContent = 'PASS';
                tr.appendChild(th5);
                break;
            case '7':
                for (let i = 23; i < 30; i++) {
                    let th4 = document.createElement('th');
                    th4.textContent = _arrDay[i];
                    tr.appendChild(th4);
                }
                break;
            case '30':
                for (let i = 0; i < 30; i++) {
                    let th4 = document.createElement('th');
                    th4.textContent = _arrDay[i];
                    tr.appendChild(th4);
                }
                break;
            default:
                break;
        }
        thead.appendChild(tr);
        table.appendChild(thead);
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
            newTable.classList.add("table", "table-bordered", "test-daily-report");
            divTable.appendChild(newTable);
        }
        catch (error) {
        }
    }

    /**
     * todo: Create table header object for Datatable() function
     * @param {*} _period 
     * @param {*get from last30Days} _arrTime 
     * @returns an array 
     */
    change_table_head = function (_period, _arrTime) {
        _arrTime = this.get_last_30days();
        let arrHead = [
            { 'data': 'CODENAME' },
            { 'data': 'SKUNO' },
            { 'data': 'STATION' }];
        switch (_period) {
            case 'NOW':
                arrHead.push({ 'data': _arrTime[29] });
                break;
            case '1':
                arrHead.push({ 'data': 'PASS' });
                break;
            case '7':
                for (let i = 6; i >= 0; i--) {
                    const element = _arrTime[29 - i];
                    arrHead.push({ 'data': element });
                }
                break;
            case '30':
                for (let i = 0; i < 30; i++) {
                    const element = _arrTime[i];
                    arrHead.push({ 'data': element });
                }
                break;
            default:
                break;
        }
        return arrHead;
    }
    //#endregion --Function for Main window

    //#region Function for Skuno information
    get_data_skuno = async function (_station, _period, _skuno, _date, _type) {
        let data_input = {
            "IN_DB": in_db,
            "IN_SP": in_sp,
            "IN_EVENT": "SEARCH_DATA_CHART",
            "IN_DATA": "{" +
                "'STATION': '" + _station + "'," +
                "'PERIOD': '" + _period + "'," +
                "'SKUNO': '" + _skuno + "'," +
                "'DATE': '" + _date + "'," +
                "'TYPE': '" + _type + "'" +
                "}"
        };
        call_api(data_input)
            .then(response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                    const dataChart = RemoveNull(response.Data);
                    console.log(dataChart);
                    resultTranfer = this.tranfer_data_to_chart(dataChart);
                }
                else {
                    this.show_error('Call API Fail', response.Message);
                }
            })
            .catch(error => {
                console.error('Error during POST request: ' + error);
                this.show_error('Call API Fail', error);
            })
    }

    /**
     * todo: Separates each key of the dataSkuno into an array to pass to the chart constructor
     * @param {*get from get_data_skuno func} _dataSkuno 
     * @returns an array contains 3 array childs
     */
    tranfer_data_to_chart = function (_dataSkuno) {
        let result = [], postDate = [], total = [], fail = [];
        _dataSkuno.forEach(element => {
            postDate.push(element.POSTDATE);
            total.push(parseInt(element.TOTAL));
            fail.push(parseInt(element.FAIL));
        });
        result.push(postDate);
        result.push(total);
        result.push(fail);
        return result;
    }

    show_chart = async function (_dataX, _dataYTotal, _dataYFail) {
        require.config({
            paths: {
                echarts: 'assets/js/plugins/visualization/echarts'
            }
        });

        require(
            [
                'echarts',
                'echarts/theme/limitless',
                'echarts/chart/bar',
                'echarts/chart/line'
            ],

            // Charts setup
            function (ec, limitless) {
                var thermometer_columns = ec.init(document.getElementById(functionID + '-chart'), limitless);
                var thermometer_columns_options = {

                    // Setup grid
                    grid: {
                        x: 35,
                        x2: 10,
                        y: 35,
                        y2: 25
                    },

                    // Add tooltip
                    tooltip: {
                        trigger: 'axis',
                        axisPointer: {
                            type: 'shadow' // 'line' | 'shadow'
                        },
                        formatter: function (params) {
                            return params[0].name + '<br/>'
                                + params[0].seriesName + ': ' + params[0].value + '<br/>'
                                + 'Pass: ' + (params[1].value - params[0].value) + '<br/>'
                                + params[1].seriesName + ': ' + (params[1].value);
                        }
                    },

                    // Add legend
                    legend: {
                        selectedMode: false,
                        data: ['Total', 'Fail']
                    },

                    // Enable drag recalculate
                    calculable: true,

                    // Horizontal axis
                    xAxis: [{
                        type: 'category',
                        data: _dataX
                    }],

                    // Vertical axis
                    yAxis: [{
                        type: 'value',
                        boundaryGap: [0, 0.1]
                    }],

                    // Add series
                    series: [
                        {
                            name: 'Total',
                            type: 'bar',
                            stack: 'sum',
                            barCategoryGap: '50%',
                            itemStyle: {
                                normal: {
                                    color: '#66BB6A',
                                    barBorderColor: '#66BB6A',
                                    barBorderWidth: 6,                                    
                                },                               
                            },
                            data: _dataYTotal
                        },
                        {
                            name: 'Fail',
                            type: 'bar',
                            stack: 'sum',
                            itemStyle: {
                                normal: {
                                    color: '#F44336',
                                    barBorderColor: '#F44336',
                                    barBorderWidth: 6,
                                    barBorderRadius: 0,
                                    label: {
                                        show: true,
                                        position: 'top',
                                        formatter: function (params) {
                                            for (var i = 0, l = thermometer_columns_options.xAxis[0].data.length; i < l; i++) {
                                                if (thermometer_columns_options.xAxis[0].data[i] == params.name) {
                                                    return thermometer_columns_options.series[0].data[i];
                                                }
                                            }
                                        },
                                        textStyle: {
                                            color: '#8470FF'
                                        }
                                    }
                                },
                                emphasis: {
                                    barBorderColor: '#F44336',
                                    barBorderWidth: 6,
                                    label: {
                                        show: true,
                                        textStyle: {
                                            color: '#8470FF'
                                        }
                                    }
                                }
                            },
                            data: _dataYFail
                        }
                    ]
                };

                thermometer_columns.setOption(thermometer_columns_options);

                window.onresize = function () {
                    setTimeout(function () {
                        thermometer_columns.resize();
                    }, 200);
                }
            }


        )
    }

    get_data_wo = function (_station, _period, _skuno, _date, _type) {
        let data_input = {
            "IN_DB": in_db,
            "IN_SP": in_sp,
            "IN_EVENT": "SEARCH_DATA_WO",
            "IN_DATA": "{" +
                "'STATION': '" + _station + "'," +
                "'PERIOD': '" + _period + "'," +
                "'SKUNO': '" + _skuno + "'," +
                "'DATE': '" + _date + "'," +
                "'TYPE': '" + _type + "'" +
                "}"
        };
        call_api(data_input)
            .then(response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                    const dataWO = RemoveNull(response.Data);
                    const woTableHead = [
                        { data: "SKUNO" },
                        { data: "POSTDATE" },
                        { data: "STATION" },
                        { data: "PRODUCTIONLINE" },
                        { data: "SHIFT" },
                        { data: "WORKORDERNO" },
                        { data: "TOTAL" },
                        { data: "PASS" },
                        { data: "FAIL" },
                        { data: "LASTEDITBY" },
                        { data: "LASTEDITDT" },
                    ];

                    $('#' + functionID + '-table_wo')
                        .DataTable({
                            autoWidth: false,
                            dom: '<"datatable-header"fBl><"datatable-scroll-wrap"t><"datatable-footer"ip>',
                            language: {
                                search: '<span>Filter:</span> _INPUT_',
                                lengthMenu: '<span>Show:</span> _MENU_',
                                paginate: { 'first': 'First', 'last': 'Last', 'next': '&rarr;', 'previous': '&larr;' }
                            },
                            scrollY: 600,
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
                            data: dataWO,
                            columns: woTableHead,
                            columnDefs: [
                                {
                                    targets: 5,
                                    render: function (data, type, row, meta) {
                                        return '<td>' + '<a href="#" data-val="' + data + '" id="wo_' + data + '" onclick="click_wo(this)"><u>' + data + '</u></a></td>'
                                    }
                                }
                            ],
                            // order: {
                            //     data: 'SKUNO',
                            //     dir: 'asc'
                            // }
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
                    this.show_error('Call API Fail', response.Message);
                }
            })
            .catch(error => {
                console.error('Error during POST request: ' + error);
                this.show_error('Call API Fail', error);
            })
    }

    get_data_sn = async function (_wo, _station, _postDate, _type) {
        let data_input = {
            "IN_DB": in_db,
            "IN_SP": in_sp,
            "IN_EVENT": "SEARCH_DATA_SN",
            "IN_DATA": "{" +
                "'WO': '" + _wo + "'," +
                "'STATION': '" + _station + "'," +
                "'POST_DATE': '" + _postDate + "'," +
                "'TYPE': '" + _type + "'" +
                "}"
        };
        call_api(data_input)
            .then(response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                    const dataSN = RemoveNull(response.Data);
                    const snTableHead = [
                        { data: "WORKORDERNO" },
                        { data: "SYSSERIALNO" },
                        { data: "SCANTIME" },
                        { data: "PRODUCTIONLINE" },
                        { data: "SHIFT" },
                        { data: "PRODUCTSTATUS" },
                        { data: "EVENTPASS" },
                        { data: "EVENTFAIL" },
                    ];

                    $('#' + functionID + '-table_sn')
                        .DataTable({
                            autoWidth: false,
                            dom: '<"datatable-header"fBl><"datatable-scroll-wrap"t><"datatable-footer"ip>',
                            language: {
                                search: '<span>Filter:</span> _INPUT_',
                                lengthMenu: '<span>Show:</span> _MENU_',
                                paginate: { 'first': 'First', 'last': 'Last', 'next': '&rarr;', 'previous': '&larr;' }
                            },
                            scrollY: 600,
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
                            data: dataSN,
                            columns: snTableHead,
                            // order: {
                            //     data: 'SCANTIME',
                            //     dir: 'asc'
                            // }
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
                    this.show_error('Call API Fail', response.Message);
                }
            })
            .catch(error => {
                console.error('Error during POST request: ' + error);
                this.show_error('Call API Fail', error);
            })
    }
    //#endregion --Function for Skuno information
}

$(function () {
    const tdr = new testDailyReport();
    functionID = tdr.create_uuid();


    let elements = document.getElementsByClassName('test-daily-report');
    for (let i = 0; i < elements.length; i++) {
        let oldId = elements[i].getAttribute('id');
        elements[i].setAttribute('id', functionID + '-' + oldId);
    }

    $('#' + functionID + '-function_name').html(function_name);
    //$('#' + functionID + '-sl_station').selectpicker();
    $('#' + functionID + '-sl_period').selectpicker();
    $('#' + functionID + '-sl_type').selectpicker();
    $('#' + functionID + '-input_date').daterangepicker({
        timePicker: false,
        timePicker24Hour: false,
        opens: "center",
        locale: {
            format: 'YYYY-MM-DD'
        },
        singleDatePicker: true,
        autoUpdateInput: false
    });
    $('#' + functionID + '-input_date').on('apply.daterangepicker', function (e, picker) {
        picker.element.val(picker.startDate.format(picker.locale.format));
    });

    $('[data-popup=tooltip-custom]').tooltip({
        template: '<div class="tooltip"><div class="bg-teal"><div class="tooltip-arrow"></div><div class="tooltip-inner"></div></div></div>'
    });

    last30Days = tdr.get_last_30days();

    setInterval(function ()
    { 
        var now = new Date().getTime();
		sessionStorage.setItem('TIME_SESSION', now); 
        tdr.get_data_table(slStation.value, slPeriod.value, slSkuno.value, inputDate.value.trim(), slType.value);
    }, 180000);

    window.setTimeout(() => {
        tdr.get_all_skuno();
        window.setTimeout(() => {
            tdr.get_data_table('BST', '7', 'ALL', '', 'FRESH');
        }, 200);
    }, 200);
    tdr.get_all_station();
})

//#region Handle events
const tdr = new testDailyReport();
let slStation = document.getElementById(functionID + '-sl_station');
let slPeriod = document.getElementById(functionID + '-sl_period');
let slSkuno = document.getElementById(functionID + '-sl_skuno');
let slType = document.getElementById(functionID + '-sl_type');
let divInputDate = document.getElementById(functionID + '-div_input_date');
let inputDate = document.getElementById(functionID + '-input_date');

let btnSearch = document.getElementById(functionID + '-btn_search');
btnSearch.addEventListener('click', function () {
    if (divInputDate.style.display === 'block' && inputDate.value.trim() == '') {
        inputDate.focus();
        tdr.show_warning('Warning', 'Please input date!');
    }
    else {
        tdr.get_data_table(slStation.value, slPeriod.value, slSkuno.value, inputDate.value.trim(), slType.value);
    }
});

slPeriod.addEventListener('change', function () {
    if (slPeriod.value === '1') {
        divInputDate.style.display = 'block';
    }
    else {
        divInputDate.style.display = 'none';
    }
});

inputDate.addEventListener('input', function () {
    const tdr = new testDailyReport();
    if (/[\\'"\t]/gi.test(inputDate.value)) {
        inputDate.value = inputDate.value.replace(/[\\'"\t]/gi, '');
        tdr.show_warning("Warning", "Don't input special character");
    }

});

let btnBack = document.getElementById(functionID + '-btn_back');
btnBack.addEventListener('click', function () {
    $('#' + functionID + '-div_main_window').show();
    $('#' + functionID + '-div_skuno_infor').hide();
    $('#' + functionID + '-tr_skuno_title').hide();

    if (divInputDate.style.display === 'block' && inputDate.value.trim() == '') {
        inputDate.focus();
        tdr.show_warning('Warning', 'Please input date!');
    }
    else {
        tdr.get_data_table(slStation.value, slPeriod.value, slSkuno.value, inputDate.value.trim(), slType.value);
    }
});

click_skuno = async function (_element) {
    $('#' + functionID + '-div_main_window').hide();
    $('#' + functionID + '-div_skuno_infor').show();
    $('#' + functionID + '-tr_skuno_title').show();
    $('#' + functionID + '-div_table_sn').hide();

    tdr.block_page(functionID + '-div_skuno_infor');
    const skuno = _element.getAttribute('data-val');
    $('#' + functionID + '-skuno_title').text("Information of " + skuno);
    await tdr.get_data_skuno(slStation.value, slPeriod.value, skuno, inputDate.value.trim(), slType.value);
    window.setTimeout(() => {
        tdr.show_chart(resultTranfer[0], resultTranfer[1], resultTranfer[2]);
        tdr.get_data_wo(slStation.value, slPeriod.value, skuno, inputDate.value.trim(), slType.value);
        $('#' + functionID + '-div_skuno_infor').unblock();
    }, 500);
}

click_wo = async function (_element) {
    $('#' + functionID + '-div_table_sn').show();

    const wo = _element.getAttribute('data-val');
    const tdWO = _element.parentElement;
    const tr = tdWO.parentElement;
    const postDate = tr.childNodes[1].textContent
    await tdr.get_data_sn(wo, slStation.value, postDate, slType.value);
}
//#endregion --Handle events