let in_db = sessionStorage.getItem("DB_NAME");
let in_sp = "AP.SFC_UPH";
let script_input = '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';
let script_select = '<script type="text/javascript" src="assets/js/pages/form_select2.js"></script>';
let today = new Date();
let formattedDate = today.getFullYear() + '-' + String(today.getMonth() + 1).padStart(2, '0') + '-' + String(today.getDate()).padStart(2, '0');
$(function () {
    $("#sfc_uph_function_name").html(function_name);
    document.getElementById('sfc_uph_input_date').value = formattedDate;
    sfc_uph_add_shift_hu();
    sfc_uph_get_line();
    sfc_uph_get_skuno();

    $("#sfc_uph_btn_submit").click(async function (event) {
        event.preventDefault();

        if ($('#sfc_uph_select_skuno').val().trim() != "") {
            if (in_db == 'SFCHU') {
                sfc_uph_search_hu();
            }
            else {
                sfc_uph_search();
            }
        }
        else {
            show_warning("Warning", "Please choose SKUNO!");
        }
    });

    $('#sfc_uph_button_back').click(function () {
        $('#sfc_uph_form_search').show();
        $('#sfc_uph_back').hide();
        $('#sfc_uph_div_table').show();
        $('#sfc_uph_div_table_detail').html("");
    });
});

async function sfc_uph_get_skuno() {
    try {
        data_input = {
            'IN_DB': in_db,
            'IN_SP': in_sp,
            'IN_EVENT': 'GET_SKUNO',
            'IN_DATA': "NO NEED"
        }
        await call_api(data_input)
            .then(response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK') {
                    var dt = RemoveNull(response.Data);
                    if (dt.length > 0) {

                        $('#sfc_uph_class_select_skuno').html("");
                        $('#sfc_uph_class_select_skuno').html("<select class='select-search' id='sfc_uph_select_skuno' data-width='100%'></select>");
                        var stringHtml = '<option selected></option>';
                        for (var i = 0; i < dt.length; i++) {

                            stringHtml += '<option value="' + dt[i].SKUNO + '" >' + dt[i].SKUNO + '</option>'

                        }
                        stringHtml += script_select;
                        $('#sfc_uph_select_skuno').html(stringHtml);
                    }
                }
                else {
                    console.log("khong có du lieu skuno");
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
async function sfc_uph_get_line() {
    try {
        data_input = {
            'IN_DB': in_db,
            'IN_SP': in_sp,
            'IN_EVENT': 'GET_LINE',
            'IN_DATA': "NO NEED"
        }

        const response = await call_api(data_input);
        if (response.Message.substring(0, 2).toUpperCase() == 'OK') {
            const dt = RemoveNull(response.Data);

            if (dt.length > 0) {
                $('#sfc_uph_class_select_line').html("");
                $('#sfc_uph_class_select_line').html("<select class='select-search' id='sfc_uph_select_line' data-width='100%'></select>");
                let stringHtml = '<option value="ALL" selected>ALL</option>';
                for (let i = 0; i < dt.length; i++) {
                    stringHtml += '<option value="' + dt[i].LINE_NAME + '" >' + dt[i].LINE_NAME + '</option>'
                }
                stringHtml += script_select;
                $('#sfc_uph_select_line').html(stringHtml);
            }
        }
        else {
            console.error("khong có du lieu line");
        }

    }
    catch (error) {
        show_error('Call API Fail', error);
        console.error('Error during POST request:', error);
    }
}

async function sfc_uph_search() {
    try {
        data_input = {
            'IN_DB': in_db,
            'IN_SP': in_sp,
            'IN_EVENT': 'SEARCH',
            'IN_DATA': "{'SKUNO' : '" + $('#sfc_uph_select_skuno').val() + "'}"
        }
        // remove_old_add_new_table('sfc_uph_div_table','sfc_uph_show_data');


        call_api(data_input)
            .then(async response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK') {
                    var dtStation = RemoveNull(response.Data);
                    if (dtStation.length > 0) {
                        await show_datagrid_sfc_uph(dtStation, '#sfc_uph_show_data', script_input);
                        await sfc_uph_report();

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
function sfc_uph_report() {
    try {
        data_input = {
            'IN_DB': in_db,
            'IN_SP': in_sp,
            'IN_EVENT': 'REPORT',
            'IN_DATA': "{'DATE': '" + $('#sfc_uph_input_date').val() + "', 'SKUNO' : '" + $('#sfc_uph_select_skuno').val() + "',  'LINE':'" + $('#sfc_uph_select_line').val() + "'}"
        }
        // remove_old_add_new_table('sfc_uph_div_table','sfc_uph_show_data');

        call_api(data_input)
            .then(response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK') {
                    var dt = RemoveNull(response.Data);
                    let table = document.getElementById('sfc_uph_show_data');
                    let valueHour = [];
                    table.querySelectorAll('tr td:first-child').forEach(function (cell) {
                        valueHour.push(cell.textContent.trim());
                    }
                    );

                    let thead = table.querySelector('thead');
                    let valueStation = [];
                    thead.querySelectorAll('tr:nth-child(2) th').forEach(function (th) {
                        valueStation.push(th.textContent.trim());
                    }
                    );


                    $.each(dt, function (i, dt_thead) {
                        let hour = "";
                        let station = "";
                        let suminput = "";
                        $.each(dt_thead, function (key, val_data) {


                            if (key == 'HOURPERIOD') {
                                hour = val_data;
                            }
                            else if (key == 'EVENTPOINT') {

                                station = val_data;

                            }
                            else {
                                suminput = val_data;
                            }
                        });
                        let rowIndex = valueHour.indexOf(hour) + 1;
                        let colIndex = valueStation.indexOf(station) + 1;

                        const cell = document.getElementById(`row${rowIndex}col${colIndex}`);
                        cell.textContent = suminput;
                        cell.style.color = 'red';

                        //console.log('rowin: ' + rowIndex + ' col : ' + colIndex + '/' + hour + '/' + station);
                    });

                    $.each(valueStation, function (j, index) {
                        const cellshift1 = document.getElementById(`row13col${j + 1}`);
                        for (let i = 0; i < 12; i++) {
                            const shift1 = document.getElementById(`row${i + 1}col${j + 1}`);
                            cellshift1.textContent = parseFloat(cellshift1.textContent) + parseFloat(shift1.textContent);
                        }
                        if (cellshift1.textContent != 0) {
                            cellshift1.style.color = 'red';
                        }
                        const cellshift2 = document.getElementById(`row26col${j + 1}`);
                        for (let i = 13; i < 25; i++) {
                            const shift2 = document.getElementById(`row${i + 1}col${j + 1}`);
                            cellshift2.textContent = parseFloat(cellshift2.textContent) + parseFloat(shift2.textContent);
                        }
                        if (cellshift2.textContent != 0) {
                            cellshift2.style.color = 'red';
                        }
                        const cellTotal = document.getElementById(`row27col${j + 1}`);
                        for (let i = 0; i < 26; i++) {
                            if (i != 12 && i != 25) {
                                const Total = document.getElementById(`row${i + 1}col${j + 1}`);
                                cellTotal.textContent = parseFloat(cellTotal.textContent) + parseFloat(Total.textContent)
                            }
                        }
                        if (cellTotal.textContent != 0) {
                            cellTotal.style.color = 'red';
                        }

                    });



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

function sfc_uph_add_shift_hu() {
    if (in_db == 'SFCHU') {
        let cbbShift = document.getElementById('sfc_uph_cbbField');
        let option = document.createElement('option');
        option.value = 'Unknow';
        option.text = 'SHIFT 3';
        cbbShift.appendChild(option);
    }
}

function show_datagrid_sfc_uph(dt, id_table, script) {
    /*-----Begin Add thead-----*/
    thead = '<thead><tr class="bg-primary">';
    thead += '<th style="text-align: center ; padding:1px;" rowspan="2">HOUR</th>';
    thead += '<th  style="text-align: center ; padding:1px;" colspan="' + dt.length + '">' + $('#sfc_uph_select_line').val() + '</th></tr><tr class="bg-primary">';

    $.each(dt, function (i, dt_thead) {
        $.each(dt_thead, function (key, val_data) {

            thead += '<th  style="text-align: center ; padding:1px;">' + val_data + '</th>';


        });
        //thead += '<th>' + i.toUpperCase() + '</th>';
    });
    thead += '</tr></thead>';
    /*-----End Add thead------*/

    /*-----Begin Add tbody-----*/
    tbody = '<tbody>';
    for (let i = 0; i < 27; i++) {
        let time = 0;
        let zero = "";
        if (i < 12) {
            time = 8 + i;
        }
        else {
            time = 7 + i;
            if (time >= 24) {
                time = time - 24;
            }
        }
        if (time < 10) {
            zero = "0";
        }
        else {
            zero = "";
        }

        if (i == 12) {
            tbody += '<tr >';
            tbody += '<td style="text-align: center;padding:1px;  background-color: cornflowerblue;">SHIFT 1 total :</td>';
            $.each(dt, function (j, dt_tbody) {
                tbody += '<td id="row' + (i + 1) + 'col' + (j + 1) + '" style="text-align: center;padding:1px; background-color: cornflowerblue;">0</td>';
            }); tbody += '</tr>';
        }
        else if (i == 25) {
            tbody += '<tr >';
            tbody += '<td style="text-align: center;padding:1px; background-color: cornflowerblue;">SHIFT 2 total :</td>';
            $.each(dt, function (j, dt_tbody) {
                tbody += '<td id="row' + (i + 1) + 'col' + (j + 1) + '" style="text-align: center;padding:1px; background-color: cornflowerblue; ">0</td>';
            }); tbody += '</tr>';
        }
        else if (i == 26) {
            tbody += '<tr>';
            tbody += '<td style="text-align: center; background-color: cornflowerblue;">TOTAL :</td>';
            $.each(dt, function (j, dt_tbody) {
                tbody += '<td id="row' + (i + 1) + 'col' + (j + 1) + '" style="text-align: center;padding:1px; background-color: cornflowerblue;">0</td>';
            }); tbody += '</tr>';
        }
        else {

            if (time == 9) {
                tbody += '<tr>';
                tbody += '<td  style="text-align: center ; padding:1px;" id="hour' + i + '" >' + zero + time + ':00-' + (time + 1) + ':00</td>';
                $.each(dt, function (j, dt_tbody) {
                    tbody += '<td id="row' + (i + 1) + 'col' + (j + 1) + '"  style="text-align: center ; padding:1px;">0</td>';
                }); tbody += '</tr>';

            }
            else {
                tbody += '<tr>';
                tbody += '<td  style="text-align: center ; padding:1px;">' + zero + time + ':00-' + zero + (time + 1) + ':00</td>';
                $.each(dt, function (j, dt_tbody) {
                    tbody += '<td id="row' + (i + 1) + 'col' + (j + 1) + '"  style="text-align: center ; padding:1px;">0</td>';
                }); tbody += '</tr>';
            }
        }

    }
    tbody += '</tbody>' + script;
    /*-----End Add tbody-----*/
    $(id_table).html(thead + tbody);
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

//#region function for Hungary
async function sfc_uph_search_hu() {
    try {
        data_input = {
            'IN_DB': in_db,
            'IN_SP': in_sp,
            'IN_EVENT': 'SEARCH',
            'IN_DATA': "{'SKUNO' : '" + $('#sfc_uph_select_skuno').val() + "'}"
        }
        // remove_old_add_new_table('sfc_uph_div_table','sfc_uph_show_data');
        const response = await call_api(data_input)
        if (response.Message.substring(0, 2).toUpperCase() == 'OK') {
            const dtStation = RemoveNull(response.Data);
            if (dtStation.length > 0) {
                show_datagrid_sfc_uph_hu(dtStation, '#sfc_uph_show_data', script_input);
                await sfc_uph_report_hu();
            }
        }
        else {
            show_error("Error", response.Message);
        }
    }
    catch (error) {
        show_error("Call API Fail", error);
        console.error('Error during POST request:', error);
    }
}

const get_total = (dt) => {
    const hourShift1 = ['06:00-07:00', '07:00-08:00', '08:00-09:00', '09:00-10:00', '10:00-11:00', '11:00-12:00', '12:00-13:00', '13:00-14:00'];
    const hourShift2 = ['14:00-15:00', '15:00-16:00', '16:00-17:00', '17:00-18:00', '18:00-19:00', '19:00-20:00', '20:00-21:00', '21:00-22:00'];
    const hourShift3 = ['22:00-23:00', '23:00-24:00', '00:00-01:00', '01:00-02:00', '02:00-03:00', '03:00-04:00', '04:00-05:00', '05:00-06:00'];

    // Lấy danh sách unique các EVENTPOINT
    const eventPoints = [...new Set(dt.map(item => item.EVENTPOINT))];

    // Khởi tạo các object tổng với giá trị ban đầu là 0
    let totalShift1 = {};
    let totalShift2 = {};
    let totalShift3 = {};
    let totalAll = {};

    eventPoints.forEach(point => {
        totalShift1[point] = 0;
        totalShift2[point] = 0;
        totalShift3[point] = 0;
        totalAll[point] = 0;
    });

    // Tính tổng theo từng ca
    dt.forEach(item => {
        if (hourShift1.includes(item.HOURPERIOD)) {
            totalShift1[item.EVENTPOINT] += item.QTY;
            totalAll[item.EVENTPOINT] += item.QTY;
        } else if (hourShift2.includes(item.HOURPERIOD)) {
            totalShift2[item.EVENTPOINT] += item.QTY;
            totalAll[item.EVENTPOINT] += item.QTY;
        } else if (hourShift3.includes(item.HOURPERIOD)) {
            totalShift3[item.EVENTPOINT] += item.QTY;
            totalAll[item.EVENTPOINT] += item.QTY;
        }
    });

    return {
        totalShift1,
        totalShift2,
        totalShift3,
        totalAll
    };
}

async function sfc_uph_report_hu() {
    try {
        const data_input = {
            'IN_DB': in_db,
            'IN_SP': in_sp,
            'IN_EVENT': 'REPORT',
            'IN_DATA': "{'DATE': '" + $('#sfc_uph_input_date').val() + "', 'SKUNO' : '" + $('#sfc_uph_select_skuno').val() + "',  'LINE':'" + $('#sfc_uph_select_line').val() + "'}"
        }
        // remove_old_add_new_table('sfc_uph_div_table','sfc_uph_show_data');
        const response = await call_api(data_input)
        if (response.Message.substring(0, 2).toUpperCase() == 'OK') {
            const data = RemoveNull(response.Data);
            if (data.length > 0) {
                const total = get_total(data);

                let table = document.getElementById('sfc_uph_show_data');
                table.querySelectorAll('tr td').forEach(cell => {
                    if (cell.id != null && cell.id != undefined && cell.id.includes('row')) {
                        const row = cell.id.slice(0, cell.id.indexOf('-')).replace('row', '').replace('_', '-'); //Hour period
                        const col = cell.id.slice(cell.id.indexOf('-') + 1); //Station name
                        for (let i = 0; i < data.length; i++) {
                            if (data[i].HOURPERIOD == row && data[i].EVENTPOINT == col) {
                                cell.textContent = data[i].QTY;
                            }
                        }

                        // Add total qty into cell
                        if (cell.id.includes('shift_1_total') && total.totalShift1[col] != undefined) {                            
                            cell.textContent = total.totalShift1[col]
                        }
                        else if (cell.id.includes('shift_2_total') && total.totalShift2[col] != undefined) {
                            cell.textContent =  total.totalShift2[col];
                        }
                        else if (cell.id.includes('shift_3_total') && total.totalShift3[col] != undefined) {
                            cell.textContent = total.totalShift3[col];
                        }
                        else if(cell.id.includes('rowtotal') && total.totalAll[col] != undefined){
                            cell.textContent = total.totalAll[col];
                        }

                        cell.textContent == '0' ? cell.style.color ='black' : cell.style.color = 'red';
                    }

                })

            }
        }
        else {
            show_error("Error", response.Message);
        }
    }
    catch (error) {
        show_error("Error", error);
        console.error('Error during POST request:', error);
    }
}

const apply_cell_total_styles = (element, id) => {
    Object.assign(element.style, {
        textAlign: 'center',
        padding: '1px',
        backgroundColor: 'cornflowerblue'
    });
    element.id = id;
    element.textContent = '0';
}

const apply_cell_total_title_style = (element, titile) => {
    Object.assign(element.style, {
        textAlign: 'center',
        backgroundColor: 'cornflowerblue'
    });
    element.textContent = titile;
}

const apply_cell_nomarl_style = (element, id) => {
    Object.assign(element.style, {
        textAlign: 'center',
        padding: '1px',
    });
    element.id = id;
    element.textContent = '0';
}

function show_datagrid_sfc_uph_hu(dt, id_table, script) {
    /*-----Begin Add thead-----*/
    thead = '<thead><tr class="bg-primary">';
    thead += '<th style="text-align: center ; padding:1px;" rowspan="2">HOUR</th>';
    thead += '<th  style="text-align: center ; padding:1px;" colspan="' + dt.length + '">' + $('#sfc_uph_select_line').val() + '</th></tr><tr class="bg-primary">';

    $.each(dt, function (i, dt_thead) {
        $.each(dt_thead, function (key, val_data) {
            thead += '<th  style="text-align: center ; padding:1px;">' + val_data + '</th>';
        });
    });
    thead += '</tr></thead>';
    $(id_table).html(thead);

    /*-----Begin Add tbody-----*/
    let tbody = document.createElement('tbody');
    for (let i = 0; i < 24; i++) {
        let time = i + 6;

        time >= 24 ? time -= 24 : time = time;

        let txtTime = time < 10 ? `0${time}:00` : `${time}:00`;
        let txtTime1 = (time + 1) < 10 ? `0${time + 1}:00` : `${time + 1}:00`;

        // Draw hour cell
        let tr = document.createElement('tr');
        let tdHour = document.createElement('td');
        tdHour.style.textAlign = 'center';
        tdHour.style.padding = '1px';
        tdHour.textContent = `${txtTime}-${txtTime1}`;
        tr.appendChild(tdHour);
        for (let j = 0; j < dt.length; j++) {
            let td = document.createElement('td');
            apply_cell_nomarl_style(td, `row${txtTime}_${txtTime1}-${dt[j].EVENTPOINT}`)
            tr.appendChild(td);
        }
        tbody.appendChild(tr);

        let trShiftTotal = document.createElement('tr');
        let trTotal = document.createElement('tr');
        switch (i) {
            case 7:     // Add shift 1 total
                let td1 = document.createElement('td');
                apply_cell_total_title_style(td1, 'SHIFT 1 total :')
                trShiftTotal.appendChild(td1);
                for (let j = 0; j < dt.length; j++) {
                    let td = document.createElement('td');
                    apply_cell_total_styles(td, `rowshift_1_total-${dt[j].EVENTPOINT}`)
                    trShiftTotal.appendChild(td);
                }
                break;
            case 15:    // Add shift 2 total
                let td2 = document.createElement('td');
                apply_cell_total_title_style(td2, 'SHIFT 2 total :')
                trShiftTotal.appendChild(td2);
                for (let j = 0; j < dt.length; j++) {
                    let td = document.createElement('td');
                    apply_cell_total_styles(td, `rowshift_2_total-${dt[j].EVENTPOINT}`)
                    trShiftTotal.appendChild(td);
                }
                break;
            case 23:    // Add shift 3 total and Total
                let td3 = document.createElement('td');
                apply_cell_total_title_style(td3, 'SHIFT 3 total :')
                trShiftTotal.appendChild(td3);
                for (let j = 0; j < dt.length; j++) {
                    let td = document.createElement('td');
                    apply_cell_total_styles(td, `rowshift_3_total-${dt[j].EVENTPOINT}`)
                    trShiftTotal.appendChild(td);
                }
                let td4 = document.createElement('td');

                Object.assign(td4.style, {
                    textAlign: 'center',
                    backgroundColor: 'cornflowerblue'
                })
                td4.textContent = 'TOTAL :';
                trTotal.appendChild(td4);
                for (let j = 0; j < dt.length; j++) {
                    let td = document.createElement('td');
                    apply_cell_total_styles(td, `rowtotal-${dt[j].EVENTPOINT}`)
                    trTotal.appendChild(td);
                }
                break;
            default:
                break;
        }
        tbody.appendChild(trShiftTotal);
        tbody.appendChild(trTotal);
    }
    document.getElementById(id_table.replace('#', '')).appendChild(tbody);
}
