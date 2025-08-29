let in_db = sessionStorage.getItem("DB_NAME");
let in_sp = "AP.SFC_YIELD_RATE";
let script_input = '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';
let script_select2 = '<script type="text/javascript" src="assets/js/pages/form_select2.js"></script>';
let script_bootrap_select = '<script type="text/javascript" src="assets/js/plugins/forms/selects/bootstrap_select.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/pages/form_bootstrap_select.js"></script>';
let check = false;
var dateStrings = [];
var dates = [];
var days = []
$(function () {
    $("#sfc_yield_rate_function_name").html(function_name);
    var currentDate = new Date();
    var currentYear = currentDate.getFullYear();
    $("#sfc_yield_rate_input_year").val(currentYear);
    var currentWeek = moment().week();
    var today = new Date();
    var dayOfWeek = today.getDay();
    if (dayOfWeek < 4) {
        currentWeek = currentWeek - 1;
        if (currentWeek < 10) {
            currentWeek = "0" + currentWeek;
        }
    }
    $("#sfc_yield_rate_input_week").val(currentWeek);

    //18/6/2025: Hieu Bui Add to set BeginDay and EndDay
    getBeginDayAndEndDay();
    $("#sfc_yield_rate_input_year").on('input',function(){
        getBeginDayAndEndDay();
    });
    $("#sfc_yield_rate_input_week").on('input',function(){
        getBeginDayAndEndDay();
    });
    //18/6/2025: End add

    sfc_yield_rate_get_skuno();

    $("#sfc_yield_rate_btn_submit").click(async function (event) {
        event.preventDefault();
        sfc_yield_rate_block_page('sfc_yield_rate_div_block');
        if(validateDate($("#sfc_yield_rate_input_BeginDay").val(), $("#sfc_yield_rate_input_EndDay").val())){
            var arraySkuno = [];
            $('#sfc_yield_rate_div_container').html('');
            arraySkuno = $('#sfc_yield_rate_select_skuno').val();
            var codename = $('#sfc_yield_rate_select_module').val();

            if (arraySkuno && arraySkuno.length > 0 && arraySkuno[0] != 'ALL') {
                for (var d = 0; d < arraySkuno.length; d++) {
                    await sfc_yield_rate_get_route(arraySkuno[d], arraySkuno[d], d);
                }
            }
            else {
                //await sfc_yield_rate_get_route('ALL',codename, 0);
                show_error("Invalid Input", "SKUNO cannot be blank!");
            }
        }
        // let result = GetWorkWeekDate($('#sfc_yield_rate_input_week').val(), $('#sfc_yield_rate_input_year').val());
        // console.log("WorkWeekFirstDate:", result.WorkWeekFirstDate);
        // console.log("WorkWeekEndDate:", result.WorkWeekEndDate);
        sfc_yield_rate_unblock_page('sfc_yield_rate_div_block');
    });


    $('#sfc_yield_rate_back').click(function () {
        $('#sfc_yield_rate_icon_plus').show();
        $('#sfc_yield_rate_back').hide();
        $('#sfc_yield_rate_div_container').show();
        $('#sfc_yield_rate_div_station_detail').html("");
    });
});
function validateDate(startDateStr, endDateStr) {
  const startDate = new Date(startDateStr);
  const endDate = new Date(endDateStr);

  if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
    show_error("ValidateDate","Invalid Date.");
    return false;
  }

  if (endDate < startDate) {
    show_warning("ValidateDate","EndDate must be greater then StartDate.");
    return false;
  }
  // Tính số ngày cách nhau
  const diffTime = endDate.getTime() - startDate.getTime();
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1;

  if (diffDays > 31) {
    show_warning("ValidateDate","The period cannot exceed 31 days.");
    return false;
  }

  return true;
}
function getBeginDayAndEndDay(){
    let result = GetWorkWeekDate($('#sfc_yield_rate_input_week').val(), $('#sfc_yield_rate_input_year').val());
    let beginDay,endDay;
    try{
        let startDate = new Date(result.WorkWeekFirstDate);
        //let endDate = new Date(result.WorkWeekFirstDate);
        in_db == 'SFCHU' ? startDate.setDate(startDate.getDate() + 1) : startDate.setDate(startDate.getDate() + 4);
        beginDay = startDate.getFullYear()+ '-' + ('0' + (startDate.getMonth() + 1)).slice(-2) + '-' + ('0' + startDate.getDate()).slice(-2);
        //endDate.setDate(startDate.getDate() + 6); 
        let endDate = new Date(startDate); 
        endDate.setDate(endDate.getDate() + 6);
        endDay = endDate.getFullYear()+ '-' + ('0' + (endDate.getMonth() + 1)).slice(-2) + '-' + ('0' + endDate.getDate()).slice(-2);
    }catch(e){
        console.log(e);
        beginDay = 'N/A';
        endDay = 'N/A';
    }
    
    $('#sfc_yield_rate_input_BeginDay').val(beginDay);
    $('#sfc_yield_rate_input_EndDay').val(endDay);
}
function GetWorkWeekDate(pWeek, pYear) {
    try {
        let lFirstDate;
        let lYear;
        let nam;
        let nam2;

        if (pWeek < 1) {
            return false;
        }

        if (pYear.trim().length === 0) {
            lYear = new Date().getFullYear().toString();
        } else {
            lYear = pYear;
        }

        nam = new Date("01-01-" + lYear).getDay();
        nam2 = new Date("01-01-" + lYear);
        lFirstDate = new Date(new Date("01-01-" + lYear).getTime() + (7 - new Date("01-01-" + lYear).getDay()) * 24 * 60 * 60 * 1000);

        let m_WorkWeekFirstDate = new Date(lFirstDate.getTime() + (pWeek - 2) * 7 * 24 * 60 * 60 * 1000);
        let m_WorkWeekEndDate = new Date(m_WorkWeekFirstDate.getTime() + 7 * 24 * 60 * 60 * 1000);

        m_WorkWeekFirstDate = m_WorkWeekFirstDate.getFullYear() + "-" + (m_WorkWeekFirstDate.getMonth() + 1) + "-" + m_WorkWeekFirstDate.getDate();
        m_WorkWeekEndDate = m_WorkWeekEndDate.getFullYear() + "-" + (m_WorkWeekEndDate.getMonth() + 1) + "-" + m_WorkWeekEndDate.getDate();

        return {
            WorkWeekFirstDate: m_WorkWeekFirstDate,
            WorkWeekEndDate: m_WorkWeekEndDate
        };
    } catch (ex) {
        return ex.message;
    }
}
async function sfc_yield_rate_get_route(skuno, codename, d) {
    try {
        let arrayStation = $('#sfc_yield_rate_select_station').val()||'';
        data_input = {
            'IN_DB': in_db,
            'IN_SP': in_sp,
            'IN_EVENT': 'GET_ROUTE',
            'IN_DATA': "{'WORKORDERNO' : '" + $('#sfc_yield_rate_select_wo').val() + "', 'SKUNO' : '" + skuno + "', 'CODENAME' : '" + codename + "', 'TYPE' : '" + $('#sfc_yield_rate_select_type').val() + "','STATION':'"+arrayStation+"'}"
        }
        await call_api(data_input)
            .then(async response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK') {
                    var dt = RemoveNull(response.Data);
                    if (dt.length > 0) {
                        var newDivTable = document.createElement('div');
                        newDivTable.id = 'sfc_yield_rate_div_table_' + d;
                        newDivTable.className = 'table-responsive';
                        divContainer = document.getElementById('sfc_yield_rate_div_container');
                        divContainer.appendChild(newDivTable);

                        // Tạo danh sách ngày
                        let currentDate = new Date($("#sfc_yield_rate_input_BeginDay").val());
                        let endDate = new Date($("#sfc_yield_rate_input_EndDay").val());
                        dateStrings = [];
                        while (currentDate <= endDate) {
                            const y = currentDate.getFullYear();
                            const m = currentDate.getMonth() + 1; // getMonth() trả về 0–11
                            const d = currentDate.getDate();

                            // Format thành 'YYYY-M-D'
                            dateStrings.push(`${y}-${m}-${d}`);

                            // Tăng 1 ngày
                            currentDate.setDate(currentDate.getDate() + 1);
                        }
                        days = [];
                        dates = [];
                        dateStrings.forEach(function (dateString) {
                            var dateObject = new Date(dateString);
                            var year = dateObject.getFullYear();
                            var month = ('0' + (dateObject.getMonth() + 1)).slice(-2);
                            var day = ('0' + dateObject.getDate()).slice(-2);
                            var formattedDate = year + '-' + month + '-' + day;
                            dates.push(formattedDate);
                            days.push(day);
                        });
                        if (isNaN(currentDate.getTime())) {
                            show_error("Error", "Invalid date format, please refresh the webpage");
                            return;
                        }

                        var idTable = 'sfc_yield_rate_table_' + d;
                        let stringHtml = '<div style = "font-style: italic;font-weight: 300;">Week: ' + $('#sfc_yield_rate_input_week').val() + '&nbsp;&nbsp;&nbsp;Skuno: ' + skuno + '&nbsp;&nbsp;&nbsp;Shift: ' + $('#sfc_yield_rate_select_shift').val() + '&nbsp;&nbsp;&nbsp;Line: ' + $('#sfc_yield_rate_select_line').val() + '&nbsp;&nbsp;&nbsp;Module: ' + $('#sfc_yield_rate_select_module').val() + '&nbsp;&nbsp;&nbsp;Workorderno: ' + $('#sfc_yield_rate_select_wo').val() + '</div> <table id = "' + idTable + '" class="table table-bordered"><tr class="bg-primary"><td rowspan="2">Active</td>'
                        for (var i = 0; i < dt.length; i++) {
                            stringHtml = stringHtml + '<td class="text-center" colspan="'+dateStrings.length+'">' + dt[i].EVENTPOINT + '</td>';
                        }
                        stringHtml = stringHtml + '<td class="text-center">Sum</td>';

                        stringHtml += '</tr><tr class="bg-primary">';

                        
                        for (var j = 0; j < dt.length; j++) {
                            for (var x = 0; x < dateStrings.length; x++) {
                                //stringHtml = stringHtml + '<td>' + days[x] + '</td>' 
                                var index = dates[x] + '#' + dt[j].EVENTPOINT + '#' + skuno;
                                stringHtml = stringHtml + '<td>' +
                                    '<a style = "color: white;" href="javascript:void(0)" onclick="sfc_yield_rate_detail_station(\'' + index + '\')"  data-val="' + days[x] + '" id="wo_' + days[x] + '"><u>' + days[x] + '</u></a>'
                                    + '</td>';
                            }
                        }
                        stringHtml += '</tr></table>';
                        var divTable = document.getElementById(newDivTable.id)
                        divTable.innerHTML = stringHtml;

                        //var table = document.querySelector('#sfc_yield_rate_div_table .table-bordered');
                        var table = document.getElementById(idTable);
                        // Lấy phần tử tbody từ bảng
                        var tbody = table.querySelector('tbody');

                        // Tạo một dòng mới
                        // var newRow = document.createElement('tr');
                        // newRow.className = 'new-row'; // Thêm class mới cho dòng này nếu cần
                        // var cell = document.createElement('td');
                        // cell.textContent = 'Total_Build'; // Đặt nội dung của ô này tùy ý
                        // newRow.appendChild(cell);  
                        // for (var k = 0; k < 3; k++) {                       
                        //     for(var u = 0; u < 7; u++){
                        //             var cell = document.createElement('td');
                        //             cell.textContent = '1'; // Đặt nội dung của ô này tùy ý
                        //             newRow.appendChild(cell);            
                        //     }
                        // }
                        // var cell = document.createElement('td');
                        // cell.textContent = '0'; // Đặt nội dung của ô này tùy ý
                        // newRow.appendChild(cell);  
                        // Thêm dòng mới vào cuối tbody
                        //tbody.appendChild(newRow);
                        var newRowBuild = document.createElement('tr');
                        newRowBuild.className = 'new-row';
                        var cellBuild = document.createElement('td');
                        cellBuild.textContent = 'FPY_Build';
                        newRowBuild.appendChild(cellBuild);
                        for (var k = 0; k < dt.length; k++) {
                            for (var u = 0; u < dateStrings.length; u++) {
                                var cellBuild = document.createElement('td');
                                cellBuild.textContent = '0';
                                cellBuild.id = 'fpy_cell_build_' + d + '_' + k + '_' + u;
                                newRowBuild.appendChild(cellBuild);
                            }
                        }
                        var cellBuildSum = document.createElement('td');
                        cellBuildSum.textContent = '0';
                        cellBuildSum.id = 'fpy_cell_build_sum_' + d;
                        newRowBuild.appendChild(cellBuildSum);

                        // Tạo dòng Total_Pass và thêm ô vào
                        var newRowPass = document.createElement('tr');
                        newRowPass.className = 'new-row';
                        var cellPass = document.createElement('td');
                        cellPass.textContent = 'FPY_Pass';
                        newRowPass.appendChild(cellPass);
                        for (var k = 0; k < dt.length; k++) {
                            for (var u = 0; u < dateStrings.length; u++) {
                                var cellPass = document.createElement('td');
                                cellPass.textContent = '0';
                                cellPass.id = 'fpy_cell_pass_' + d + '_' + k + '_' + u;
                                newRowPass.appendChild(cellPass);
                            }
                        }
                        var cellPassSum = document.createElement('td');
                        cellPassSum.textContent = '0';
                        cellPassSum.id = 'fpy_cell_pass_sum_' + d;
                        newRowPass.appendChild(cellPassSum);


                        // Tạo dòng Total_Fail và thêm ô vào
                        var newRowFail = document.createElement('tr');
                        newRowFail.className = 'new-row';
                        var cellFail = document.createElement('td');
                        cellFail.textContent = 'Total_Fail';
                        newRowFail.appendChild(cellFail);
                        for (var k = 0; k < dt.length; k++) {
                            for (var u = 0; u < dateStrings.length; u++) {
                                var cellFail = document.createElement('td');
                                cellFail.textContent = '0';
                                cellFail.id = 'fpy_cell_fail_' + d + '_' + k + '_' + u;
                                newRowFail.appendChild(cellFail);
                            }
                        }
                        var cellFailSum = document.createElement('td');
                        cellFailSum.textContent = '0';
                        cellFailSum.id = 'fpy_cell_fail_sum_' + d;
                        newRowFail.appendChild(cellFailSum);

                        var newRowYieldRate = document.createElement('tr');
                        newRowYieldRate.className = 'new-row';
                        newRowYieldRate.style.background = '#adc9eb';
                        var cellYieldRate = document.createElement('td');
                        cellYieldRate.textContent = 'FPY_Rate';
                        newRowYieldRate.appendChild(cellYieldRate);
                        for (var k = 0; k < dt.length; k++) {
                            for (var u = 0; u < dateStrings.length; u++) {
                                var cellYieldRate = document.createElement('td');
                                cellYieldRate.textContent = '0';
                                cellYieldRate.id = 'fpy_cell_rate_' + d + '_' + k + '_' + u;
                                newRowYieldRate.appendChild(cellYieldRate);
                            }
                        }
                        var cellYieldRateSum = document.createElement('td');
                        cellYieldRateSum.textContent = '0%';
                        cellYieldRateSum.id = 'fpy_cell_rate_sum_' + d;
                        newRowYieldRate.appendChild(cellYieldRateSum);

                        var newRowTotal = document.createElement('tr');
                        newRowTotal.className = 'new-row';
                        newRowTotal.textContent = 'Weekly Total:';

                        var newRowTotalBuild = document.createElement('tr');
                        newRowTotalBuild.className = 'new-row';
                        var cellTotalBuild = document.createElement('td');
                        cellTotalBuild.textContent = 'FPY_Build';
                        newRowTotalBuild.appendChild(cellTotalBuild);
                        for (var k = 0; k < dt.length; k++) {
                            var cellTotalBuild = document.createElement('td');
                            cellTotalBuild.textContent = '0';
                            cellTotalBuild.colSpan = dateStrings.length;
                            cellTotalBuild.id = 'fpy_cell_total_build_' + d + '_' + k;
                            cellTotalBuild.style.textAlign = 'center';
                            newRowTotalBuild.appendChild(cellTotalBuild);
                        }
                        var cellTotalFailSum = document.createElement('td');
                        cellTotalFailSum.textContent = '0';
                        cellTotalFailSum.id = 'fpy_cell_total_build_sum_' + d;
                        newRowTotalBuild.appendChild(cellTotalFailSum);

                        var newRowTotalPass = document.createElement('tr');
                        newRowTotalPass.className = 'new-row';
                        var cellTotalPass = document.createElement('td');
                        cellTotalPass.textContent = 'FPY_Pass';
                        newRowTotalPass.appendChild(cellTotalPass);
                        for (var k = 0; k < dt.length; k++) {
                            var cellTotalPass = document.createElement('td');
                            cellTotalPass.textContent = '0';
                            cellTotalPass.colSpan = dateStrings.length;
                            cellTotalPass.id = 'fpy_cell_total_pass_' + d + '_' + k;
                            cellTotalPass.style.textAlign = 'center';
                            newRowTotalPass.appendChild(cellTotalPass);
                        }
                        var cellTotalPassSum = document.createElement('td');
                        cellTotalPassSum.textContent = '0';
                        cellTotalPassSum.id = 'fpy_cell_total_pass_sum_' + d;
                        newRowTotalPass.appendChild(cellTotalPassSum);

                        var newRowTotalFail = document.createElement('tr');
                        newRowTotalFail.className = 'new-row';
                        var cellTotalFail = document.createElement('td');
                        cellTotalFail.textContent = 'FPY_Fail';
                        newRowTotalFail.appendChild(cellTotalFail);
                        for (var k = 0; k < dt.length; k++) {
                            var cellTotalFail = document.createElement('td');
                            cellTotalFail.textContent = '0';
                            cellTotalFail.colSpan = dateStrings.length;
                            cellTotalFail.id = 'fpy_cell_total_fail_' + d + '_' + k;
                            cellTotalFail.style.textAlign = 'center';
                            newRowTotalFail.appendChild(cellTotalFail);
                        }
                        var cellTotalFailSum = document.createElement('td');
                        cellTotalFailSum.id = 'fpy_cell_total_fail_sum_' + d;
                        cellTotalFailSum.textContent = "0";
                        newRowTotalFail.appendChild(cellTotalFailSum);



                        var newRowTotalRate = document.createElement('tr');
                        newRowTotalRate.className = 'new-row';
                        newRowTotalRate.style.background = '#adc9eb';
                        var cellTotalRate = document.createElement('td');
                        cellTotalRate.textContent = 'FPY_Rate';
                        newRowTotalRate.appendChild(cellTotalRate);
                        for (var k = 0; k < dt.length; k++) {
                            var cellTotalRate = document.createElement('td');
                            cellTotalRate.textContent = '0';
                            cellTotalRate.colSpan = dateStrings.length;
                            cellTotalRate.id = 'fpy_cell_total_rate_' + d + '_' + k;
                            cellTotalRate.style.textAlign = 'center';
                            newRowTotalRate.appendChild(cellTotalRate);
                        }
                        var cellTotalRateSum = document.createElement('td');
                        cellTotalRateSum.textContent = '0';
                        cellTotalRateSum.id = 'fpy_cell_total_rate_sum_' + d;
                        newRowTotalRate.appendChild(cellTotalRateSum);

                        var newRowReworkBuild = document.createElement('tr');
                        newRowReworkBuild.className = 'new-row';
                        var cellReworkBuild = document.createElement('td');
                        cellReworkBuild.textContent = 'Rework_Build';
                        newRowReworkBuild.appendChild(cellReworkBuild);
                        for (var k = 0; k < dt.length; k++) {
                            for (var u = 0; u < dateStrings.length; u++) {
                                var cellReworkBuild = document.createElement('td');
                                cellReworkBuild.textContent = '0';
                                cellReworkBuild.id = 'rework_cell_build_' + d + '_' + k + '_' + u;
                                newRowReworkBuild.appendChild(cellReworkBuild);
                            }
                        }
                        var cellReworkBuilSum = document.createElement('td');
                        cellReworkBuilSum.textContent = '0';
                        cellReworkBuilSum.id = 'rework_cell_build_sum_' + d;
                        newRowReworkBuild.appendChild(cellReworkBuilSum);

                        var newRowReworkPass = document.createElement('tr');
                        newRowReworkPass.className = 'new-row';
                        var cellReworkPass = document.createElement('td');
                        cellReworkPass.textContent = 'Rework_Pass';
                        newRowReworkPass.appendChild(cellReworkPass);
                        for (var k = 0; k < dt.length; k++) {
                            for (var u = 0; u < dateStrings.length; u++) {
                                var cellReworkPass = document.createElement('td');
                                cellReworkPass.textContent = '0';
                                cellReworkPass.id = 'rework_cell_pass_' + d + '_' + k + '_' + u;
                                newRowReworkPass.appendChild(cellReworkPass);
                            }
                        }
                        var cellReworkPassSum = document.createElement('td');
                        cellReworkPassSum.textContent = '0';
                        cellReworkPassSum.id = 'rework_cell_pass_sum_' + d;
                        newRowReworkPass.appendChild(cellReworkPassSum);

                        var newRowReworkFail = document.createElement('tr');
                        newRowReworkFail.className = 'new-row';
                        var cellReworkFail = document.createElement('td');
                        cellReworkFail.textContent = 'Rework_Fail';
                        newRowReworkFail.appendChild(cellReworkFail);
                        for (var k = 0; k < dt.length; k++) {
                            for (var u = 0; u < dateStrings.length; u++) {
                                var cellReworkFail = document.createElement('td');
                                cellReworkFail.textContent = '0';
                                cellReworkFail.id = 'rework_cell_fail_' + d + '_' + k + '_' + u;
                                newRowReworkFail.appendChild(cellReworkFail);
                            }
                        }
                        var cellReworkFailSum = document.createElement('td');
                        cellReworkFailSum.textContent = '0';
                        cellReworkFailSum.id = 'rework_cell_fail_sum_' + d;
                        newRowReworkFail.appendChild(cellReworkFailSum);

                        var newRowReworkYieldRate = document.createElement('tr');
                        newRowReworkYieldRate.className = 'new-row';
                        newRowReworkYieldRate.style.background = '#adc9eb';
                        var cellReworkYieldRate = document.createElement('td');
                        cellReworkYieldRate.textContent = 'Rework_Rate';
                        newRowReworkYieldRate.appendChild(cellReworkYieldRate);
                        for (var k = 0; k < dt.length; k++) {
                            for (var u = 0; u < dateStrings.length; u++) {
                                var cellReworkYieldRate = document.createElement('td');
                                cellReworkYieldRate.textContent = '0';
                                cellReworkYieldRate.id = 'rework_cell_rate_' + d + '_' + k + '_' + u;
                                newRowReworkYieldRate.appendChild(cellReworkYieldRate);
                            }
                        }
                        var cellReworkYieldRateSum = document.createElement('td');
                        cellReworkYieldRateSum.textContent = '0%';
                        cellReworkYieldRateSum.id = 'rework_cell_rate_sum_' + d;
                        newRowReworkYieldRate.appendChild(cellReworkYieldRateSum);

                        var newRowReworkTotalBuild = document.createElement('tr');
                        newRowReworkTotalBuild.className = 'new-row';
                        var cellReworkTotalBuild = document.createElement('td');
                        cellReworkTotalBuild.textContent = 'Rework_Build';
                        newRowReworkTotalBuild.appendChild(cellReworkTotalBuild);
                        for (var k = 0; k < dt.length; k++) {
                            var cellReworkTotalBuild = document.createElement('td');
                            cellReworkTotalBuild.textContent = '0';
                            cellReworkTotalBuild.colSpan = dateStrings.length;
                            cellReworkTotalBuild.id = 'rework_cell_total_build_' + d + '_' + k;
                            cellReworkTotalBuild.style.textAlign = 'center';
                            newRowReworkTotalBuild.appendChild(cellReworkTotalBuild);
                        }
                        var cellReworkTotalBuildSum = document.createElement('td');
                        cellReworkTotalBuildSum.textContent = '0';
                        cellReworkTotalBuildSum.id = 'rework_cell_total_build_sum_' + d;
                        newRowReworkTotalBuild.appendChild(cellReworkTotalBuildSum);

                        var newRowReworkTotalPass = document.createElement('tr');
                        newRowReworkTotalPass.className = 'new-row';
                        var cellReworkTotalPass = document.createElement('td');
                        cellReworkTotalPass.textContent = 'Rework_Pass';
                        newRowReworkTotalPass.appendChild(cellReworkTotalPass);
                        for (var k = 0; k < dt.length; k++) {
                            var cellReworkTotalPass = document.createElement('td');
                            cellReworkTotalPass.textContent = '0';
                            cellReworkTotalPass.colSpan = dateStrings.length;
                            cellReworkTotalPass.id = 'rework_cell_total_pass_' + d + '_' + k;
                            cellReworkTotalPass.style.textAlign = 'center';
                            newRowReworkTotalPass.appendChild(cellReworkTotalPass);
                        }
                        var cellReworkTotalPassSum = document.createElement('td');
                        cellReworkTotalPassSum.textContent = '0';
                        cellReworkTotalPassSum.id = 'rework_cell_total_pass_sum_' + d;
                        newRowReworkTotalPass.appendChild(cellReworkTotalPassSum);

                        var newRowReworkTotalFail = document.createElement('tr');
                        newRowReworkTotalFail.className = 'new-row';
                        var cellReworkTotalFail = document.createElement('td');
                        cellReworkTotalFail.textContent = 'Rework_Fail';
                        newRowReworkTotalFail.appendChild(cellReworkTotalFail);
                        for (var k = 0; k < dt.length; k++) {
                            var cellReworkTotalFail = document.createElement('td');
                            cellReworkTotalFail.textContent = '0';
                            cellReworkTotalFail.colSpan = dateStrings.length;
                            cellReworkTotalFail.id = 'rework_cell_total_fail_' + d + '_' + k;
                            cellReworkTotalFail.style.textAlign = 'center';
                            newRowReworkTotalFail.appendChild(cellReworkTotalFail);
                        }
                        var cellReworkTotalFailSum = document.createElement('td');
                        cellReworkTotalFailSum.textContent = '0';
                        cellReworkTotalFailSum.id = 'rework_cell_total_fail_sum_' + d;
                        newRowReworkTotalFail.appendChild(cellReworkTotalFailSum);

                        var newRowReworkTotalRate = document.createElement('tr');
                        newRowReworkTotalRate.className = 'new-row';
                        newRowReworkTotalRate.style.background = '#adc9eb';
                        var cellReworkTotalRate = document.createElement('td');
                        cellReworkTotalRate.textContent = 'Rework_Rate';
                        newRowReworkTotalRate.appendChild(cellReworkTotalRate);
                        for (var k = 0; k < dt.length; k++) {
                            var cellReworkTotalRate = document.createElement('td');
                            cellReworkTotalRate.textContent = '0';
                            cellReworkTotalRate.colSpan = dateStrings.length;
                            cellReworkTotalRate.id = 'rework_cell_total_rate_' + d + '_' + k;
                            cellReworkTotalRate.style.textAlign = 'center';
                            newRowReworkTotalRate.appendChild(cellReworkTotalRate);
                        }
                        var cellReworkTotalRateSum = document.createElement('td');
                        cellReworkTotalRateSum.textContent = '0';
                        cellReworkTotalRateSum.id = 'rework_cell_total_rate_sum_' + d;
                        newRowReworkTotalRate.appendChild(cellReworkTotalRateSum);

                        var typeCheck;
                        if ($('#sfc_yield_rate_checkbox_fpy').is(':checked') && $('#sfc_yield_rate_checkbox_rework').is(':not(:checked)')) {
                            typeCheck = 'FPY';
                            tbody.appendChild(newRowBuild);
                            tbody.appendChild(newRowPass);
                            tbody.appendChild(newRowFail);
                            tbody.appendChild(newRowYieldRate);
                            tbody.appendChild(newRowTotal);
                            tbody.appendChild(newRowTotalBuild);
                            tbody.appendChild(newRowTotalPass);
                            tbody.appendChild(newRowTotalFail);
                            tbody.appendChild(newRowTotalRate);
                        }
                        else if ($('#sfc_yield_rate_checkbox_rework').is(':checked') && $('#sfc_yield_rate_checkbox_fpy').is(':not(:checked)')) {
                            typeCheck = 'REWORK';
                            tbody.appendChild(newRowReworkBuild);
                            tbody.appendChild(newRowReworkPass);
                            tbody.appendChild(newRowReworkFail);
                            tbody.appendChild(newRowReworkYieldRate);
                            tbody.appendChild(newRowTotal);
                            tbody.appendChild(newRowReworkTotalBuild);
                            tbody.appendChild(newRowReworkTotalPass);
                            tbody.appendChild(newRowReworkTotalFail);
                            tbody.appendChild(newRowReworkTotalRate);
                        }
                        else {
                            typeCheck = 'ALL';
                            tbody.appendChild(newRowBuild);
                            tbody.appendChild(newRowPass);
                            tbody.appendChild(newRowFail);
                            tbody.appendChild(newRowYieldRate);
                            tbody.appendChild(newRowTotal);
                            tbody.appendChild(newRowReworkBuild);
                            tbody.appendChild(newRowReworkPass);
                            tbody.appendChild(newRowReworkFail);
                            tbody.appendChild(newRowReworkYieldRate);
                            tbody.appendChild(newRowTotal);
                            tbody.appendChild(newRowTotalBuild);
                            tbody.appendChild(newRowTotalPass);
                            tbody.appendChild(newRowTotalFail);
                            tbody.appendChild(newRowTotalRate);
                            tbody.appendChild(newRowReworkTotalBuild);
                            tbody.appendChild(newRowReworkTotalPass);
                            tbody.appendChild(newRowReworkTotalFail);
                            tbody.appendChild(newRowReworkTotalRate);
                        }

                        await sfc_yield_rate_sum_by_wo(dt, skuno, dates, d, typeCheck);
                        if (check == true) {
                            await sfc_yield_rate_sum_by_event(dt, skuno, dates[0], dates[dates.length-1], d, typeCheck);
                        }
                    }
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

async function sfc_yield_rate_sum_by_wo(dt, skuno, dates, d, typeCheck) {
    try {
        for (var k = 0; k < dt.length; k++) {
            // Vòng lặp để duyệt qua mỗi cột
            for (var u = 0; u < dates.length; u++) {
                data_input = {
                    'IN_DB': in_db,
                    'IN_SP': in_sp,
                    'IN_EVENT': 'SEARCH_DATA',
                    'IN_DATA': "{'TRANTYPE' : 'SUMBYWORKORDER', 'POSTDATE': '" + dates[u] + "', 'EVENTPOINT' : '" + dt[k].EVENTPOINT + "', 'WORKORDERNO' : '" + $('#sfc_yield_rate_select_wo').val() + "', 'SKUNO' : '" + skuno + "', 'MODULENO' : '" + $('#sfc_yield_rate_select_module').val() + "','PRODUCTIONLINE' : '" + $('#sfc_yield_rate_select_line').val() + "','SHIFT':'" + $('#sfc_yield_rate_select_shift').val() + "', 'TYPE' : '" + $('#sfc_yield_rate_select_type').val() + "'}"
                }
                await call_api(data_input)
                    .then(response => {
                        if (response.Message.substring(0, 2).toUpperCase() == 'OK') {
                            var dtCell = RemoveNull(response.Data);
                            if (dtCell.length > 0) {
                                for (var v = 0; v < dtCell.length; v++) {
                                    if (typeCheck == 'FPY') {
                                        //////////////////////////////FRESH/////////////////////////////////////////////
                                        // Lấy ô cần cập nhật dựa trên id
                                        var cellBuild = document.getElementById('fpy_cell_build_' + d + '_' + k + '_' + u);
                                        var cellBuildSum = document.getElementById('fpy_cell_build_sum_' + d);
                                        // Kiểm tra xem ô có tồn tại không
                                        if (cellBuild) {
                                            // Gán dữ liệu từ newData vào ô                                  
                                            if (dtCell[v].TOTALFRESHBUILD != "0") {
                                                cellBuild.textContent = parseInt(cellBuild.textContent) + parseInt(dtCell[v].TOTALFRESHBUILD);
                                                cellBuildSum.textContent = parseInt(cellBuildSum.textContent) + parseInt(dtCell[v].TOTALFRESHBUILD);
                                            }
                                        }

                                        var cellPass = document.getElementById('fpy_cell_pass_' + d + '_' + k + '_' + u);
                                        // Kiểm tra xem ô có tồn tại không
                                        var cellPassSum = document.getElementById('fpy_cell_pass_sum_' + d);
                                        if (cellPass) {
                                            // Gán dữ liệu từ newData vào ô                                    
                                            if (dtCell[v].TOTALFRESHPASS != "0") {
                                                cellPass.textContent = parseInt(cellPass.textContent) + parseInt(dtCell[v].TOTALFRESHPASS);
                                                cellPassSum.textContent = parseInt(cellPassSum.textContent) + parseInt(dtCell[v].TOTALFRESHPASS);
                                            }

                                        }

                                        var cellFail = document.getElementById('fpy_cell_fail_' + d + '_' + k + '_' + u);
                                        var cellFailSum = document.getElementById('fpy_cell_fail_sum_' + d);
                                        // Kiểm tra xem ô có tồn tại không
                                        if (cellFail) {
                                            // Gán dữ liệu từ newData vào ô                                  
                                            if (dtCell[v].TOTALFRESHFAIL != "0") {
                                                var aElement = document.createElement("a");
                                                aElement.href = "javascript:void(0)";
                                                var indexFPY = dates[u] + '#' + dt[k].EVENTPOINT + '#' + skuno + '#' + '1';
                                                aElement.onclick = function () {
                                                    sfc_yield_rate_search_date_repair(indexFPY);
                                                };
                                                // Tạo thẻ <u> và thêm nội dung "135" vào
                                                var uElement = document.createElement("u");
                                                uElement.textContent = parseInt(cellFail.textContent) + parseInt(dtCell[v].TOTALFRESHFAIL);
                                                // Thêm thẻ <u> vào trong thẻ <a>
                                                aElement.appendChild(uElement);
                                                // Xóa nội dung hiện tại của <td>
                                                cellFail.innerHTML = '';
                                                cellFail.appendChild(aElement);

                                                var aElementFailSum = document.createElement("a");
                                                aElementFailSum.href = "javascript:void(0)";
                                                aElementFailSum.onclick = function () {
                                                    var indexFPY = dates[0] + '#' + 'ALL' + '#' + skuno + '#' + '1';
                                                    sfc_yield_rate_search_date_repair(indexFPY);
                                                };
                                                var uElementFailSum = document.createElement("u");
                                                uElementFailSum.textContent = parseInt(cellFailSum.textContent) + parseInt(dtCell[v].TOTALFRESHFAIL);
                                                aElementFailSum.appendChild(uElementFailSum);
                                                cellFailSum.innerHTML = '';
                                                cellFailSum.appendChild(aElementFailSum);
                                                //cellFailSum.textContent = parseInt(cellFailSum.textContent) + parseInt(dtCell[v].TOTALFRESHFAIL);
                                            }
                                        }
                                        var rate = parseInt(cellPass.textContent) / parseInt(cellBuild.textContent) * 100;
                                        rate = rate.toFixed(2);
                                        var cellYieldRate = document.getElementById('fpy_cell_rate_' + d + '_' + k + '_' + u);

                                        if (dtCell[v].TOTALFRESHBUILD != 0) {
                                            if (rate == 0) {
                                                cellYieldRate.style.color = 'red';
                                            } else {
                                                if (rate == 100) {
                                                    cellYieldRate.style.color = 'green';
                                                } else {
                                                    cellYieldRate.style.color = 'red';
                                                }
                                            }
                                            cellYieldRate.textContent = rate.toString() + '%';
                                        }

                                        var rateSum = parseInt(cellPassSum.textContent) / parseInt(cellBuildSum.textContent) * 100;
                                        rateSum = rateSum.toFixed(2);
                                        var cellYieldRateSum = document.getElementById('fpy_cell_rate_sum_' + d);
                                        if (cellYieldRateSum) {
                                            cellYieldRateSum.textContent = rateSum.toString() + '%';
                                            if (cellPassSum.textContent != "0") {
                                                if (rateSum == 0) {
                                                    cellYieldRateSum.style.color = 'red';
                                                } else {
                                                    if (rateSum >= 95) {
                                                        cellYieldRateSum.style.color = 'green';
                                                    } else {
                                                        cellYieldRateSum.style.color = 'red';
                                                    }
                                                }
                                            } else {
                                                cellYieldRateSum.style.color = 'green';
                                            }
                                        }
                                    } else if (typeCheck == 'REWORK') {
                                        /////////////////////////////////REWORK//////////////////////////////////////////////
                                        // Lấy ô cần cập nhật dựa trên id
                                        var cellReworkBuild = document.getElementById('rework_cell_build_' + d + '_' + k + '_' + u);
                                        var cellReworkBuildSum = document.getElementById('rework_cell_build_sum_' + d);
                                        // Kiểm tra xem ô có tồn tại không
                                        if (cellReworkBuild) {
                                            // Gán dữ liệu từ newData vào ô                                  
                                            if (dtCell[v].TOTALREWORKBUILD != "0") {
                                                cellReworkBuild.textContent = parseInt(cellReworkBuild.textContent) + parseInt(dtCell[v].TOTALREWORKBUILD);
                                                cellReworkBuildSum.textContent = parseInt(cellReworkBuildSum.textContent) + parseInt(dtCell[v].TOTALREWORKBUILD);
                                            }
                                        }

                                        var cellReworkPass = document.getElementById('rework_cell_pass_' + d + '_' + k + '_' + u);
                                        // Kiểm tra xem ô có tồn tại không
                                        var cellReworkPassSum = document.getElementById('rework_cell_pass_sum_' + d);
                                        if (cellReworkPass) {
                                            // Gán dữ liệu từ newData vào ô                                    
                                            if (dtCell[v].TOTALREWORKPASS != "0") {
                                                cellReworkPass.textContent = parseInt(cellReworkPass.textContent) + parseInt(dtCell[v].TOTALREWORKPASS);
                                                cellReworkPassSum.textContent = parseInt(cellReworkPassSum.textContent) + parseInt(dtCell[v].TOTALREWORKPASS);
                                            }

                                        }

                                        var cellReworkFail = document.getElementById('rework_cell_fail_' + d + '_' + k + '_' + u);
                                        var cellReworkFailSum = document.getElementById('rework_cell_fail_sum_' + d);
                                        // Kiểm tra xem ô có tồn tại không
                                        if (cellReworkFail) {
                                            // Gán dữ liệu từ newData vào ô                                  
                                            if (dtCell[v].TOTALREWORKFAIL != "0") {
                                                var aElement = document.createElement("a");
                                                aElement.href = "javascript:void(0)";
                                                var index = dates[u] + '#' + dt[k].EVENTPOINT + '#' + skuno + '#' + '2';
                                                aElement.onclick = function () {
                                                    sfc_yield_rate_search_date_repair(index);
                                                };
                                                // Tạo thẻ <u> và thêm nội dung "135" vào
                                                var uElement = document.createElement("u");
                                                uElement.textContent = parseInt(cellReworkFail.textContent) + parseInt(dtCell[v].TOTALREWORKFAIL);
                                                // Thêm thẻ <u> vào trong thẻ <a>
                                                aElement.appendChild(uElement);
                                                // Xóa nội dung hiện tại của <td>
                                                cellReworkFail.innerHTML = '';
                                                cellReworkFail.appendChild(aElement);

                                                var aElementFailSum = document.createElement("a");
                                                aElementFailSum.href = "javascript:void(0)";
                                                aElementFailSum.onclick = function () {
                                                    var index = dates[0] + '#' + 'ALL' + '#' + skuno + '#' + '2';
                                                    sfc_yield_rate_search_date_repair(index);
                                                };
                                                var uElementFailSum = document.createElement("u");
                                                uElementFailSum.textContent = parseInt(cellReworkFailSum.textContent) + parseInt(dtCell[v].TOTALREWORKFAIL);
                                                aElementFailSum.appendChild(uElementFailSum);
                                                cellReworkFailSum.innerHTML = '';
                                                cellReworkFailSum.appendChild(aElementFailSum);

                                            }

                                        }
                                        var rate = parseInt(cellReworkPass.textContent) / parseInt(cellReworkBuild.textContent) * 100;
                                        rate = rate.toFixed(2);
                                        var cellReworkYieldRate = document.getElementById('rework_cell_rate_' + d + '_' + k + '_' + u);

                                        if (dtCell[v].TOTALREWORKPASS != "0") {
                                            if (rate == 0) {
                                                cellReworkYieldRate.style.color = 'red';
                                            } else {
                                                if (rate == 100) {
                                                    cellReworkYieldRate.style.color = 'green';
                                                } else {
                                                    cellReworkYieldRate.style.color = 'red';
                                                }
                                            }
                                            cellReworkYieldRate.textContent = rate.toString() + '%';
                                        }

                                        var rateSum = parseInt(cellReworkPassSum.textContent) / parseInt(cellReworkBuildSum.textContent) * 100;
                                        rateSum = rateSum.toFixed(2);
                                        var cellReworkYieldRateSum = document.getElementById('rework_cell_rate_sum_' + d);
                                        if (cellReworkYieldRateSum) {
                                            cellReworkYieldRateSum.textContent = rateSum.toString() + '%';
                                            if (cellReworkPassSum.textContent != "0") {
                                                if (rateSum == 0) {
                                                    cellReworkYieldRateSum.style.color = 'red';
                                                } else {
                                                    if (rateSum >= 95) {
                                                        cellReworkYieldRateSum.style.color = 'green';
                                                    } else {
                                                        cellReworkYieldRateSum.style.color = 'red';
                                                    }
                                                }
                                            } else {
                                                cellReworkYieldRateSum.style.color = 'green';
                                            }
                                        }
                                    } else {
                                        ////////////////////////////////FRESH/////////////////////////////////////////////
                                        var cellBuild = document.getElementById('fpy_cell_build_' + d + '_' + k + '_' + u);
                                        var cellBuildSum = document.getElementById('fpy_cell_build_sum_' + d);
                                        // Kiểm tra xem ô có tồn tại không
                                        if (cellBuild) {
                                            // Gán dữ liệu từ newData vào ô                                  
                                            if (dtCell[v].TOTALFRESHBUILD != "0") {
                                                cellBuild.textContent = parseInt(cellBuild.textContent) + parseInt(dtCell[v].TOTALFRESHBUILD);
                                                cellBuildSum.textContent = parseInt(cellBuildSum.textContent) + parseInt(dtCell[v].TOTALFRESHBUILD);
                                            }
                                        }

                                        var cellPass = document.getElementById('fpy_cell_pass_' + d + '_' + k + '_' + u);
                                        // Kiểm tra xem ô có tồn tại không
                                        var cellPassSum = document.getElementById('fpy_cell_pass_sum_' + d);
                                        if (cellPass) {
                                            // Gán dữ liệu từ newData vào ô                                    
                                            if (dtCell[v].TOTALFRESHPASS != "0") {
                                                cellPass.textContent = parseInt(cellPass.textContent) + parseInt(dtCell[v].TOTALFRESHPASS);
                                                cellPassSum.textContent = parseInt(cellPassSum.textContent) + parseInt(dtCell[v].TOTALFRESHPASS);
                                            }

                                        }

                                        var cellFail = document.getElementById('fpy_cell_fail_' + d + '_' + k + '_' + u);
                                        var cellFailSum = document.getElementById('fpy_cell_fail_sum_' + d);
                                        // Kiểm tra xem ô có tồn tại không
                                        if (cellFail) {
                                            // Gán dữ liệu từ newData vào ô                                  
                                            if (dtCell[v].TOTALFRESHFAIL != "0") {
                                                var aElement = document.createElement("a");
                                                aElement.href = "javascript:void(0)";
                                                var indexFPY = dates[u] + '#' + dt[k].EVENTPOINT + '#' + skuno + '#' + '1';
                                                aElement.onclick = function () {
                                                    sfc_yield_rate_search_date_repair(indexFPY);
                                                };
                                                // Tạo thẻ <u> và thêm nội dung "135" vào
                                                var uElement = document.createElement("u");
                                                uElement.textContent = parseInt(cellFail.textContent) + parseInt(dtCell[v].TOTALFRESHFAIL);
                                                // Thêm thẻ <u> vào trong thẻ <a>
                                                aElement.appendChild(uElement);
                                                // Xóa nội dung hiện tại của <td>
                                                cellFail.innerHTML = '';
                                                cellFail.appendChild(aElement);

                                                var aElementFailSum = document.createElement("a");
                                                aElementFailSum.href = "javascript:void(0)";
                                                aElementFailSum.onclick = function () {
                                                    var indexFPY = dates[0] + '#' + 'ALL' + '#' + skuno + '#' + '1';
                                                    sfc_yield_rate_search_date_repair(indexFPY);
                                                };
                                                var uElementFailSum = document.createElement("u");
                                                uElementFailSum.textContent = parseInt(cellFailSum.textContent) + parseInt(dtCell[v].TOTALFRESHFAIL);
                                                aElementFailSum.appendChild(uElementFailSum);
                                                cellFailSum.innerHTML = '';
                                                cellFailSum.appendChild(aElementFailSum);
                                            }
                                        }
                                        var rate = parseInt(cellPass.textContent) / parseInt(cellBuild.textContent) * 100;
                                        rate = rate.toFixed(2);
                                        var cellYieldRate = document.getElementById('fpy_cell_rate_' + d + '_' + k + '_' + u);

                                        if (dtCell[v].TOTALFRESHBUILD != 0) {
                                            if (rate == 0) {
                                                cellYieldRate.style.color = 'red';
                                            } else {
                                                if (rate == 100) {
                                                    cellYieldRate.style.color = 'green';
                                                } else {
                                                    cellYieldRate.style.color = 'red';
                                                }
                                            }
                                            cellYieldRate.textContent = rate.toString() + '%';
                                        }

                                        var rateSum = parseInt(cellPassSum.textContent) / parseInt(cellBuildSum.textContent) * 100;
                                        rateSum = rateSum.toFixed(2);
                                        var cellYieldRateSum = document.getElementById('fpy_cell_rate_sum_' + d);
                                        if (cellYieldRateSum) {
                                            cellYieldRateSum.textContent = rateSum.toString() + '%';
                                            if (cellPassSum.textContent != "0") {
                                                if (rateSum == 0) {
                                                    cellYieldRateSum.style.color = 'red';
                                                } else {
                                                    if (rateSum >= 95) {
                                                        cellYieldRateSum.style.color = 'green';
                                                    } else {
                                                        cellYieldRateSum.style.color = 'red';
                                                    }
                                                }
                                            } else {
                                                cellYieldRateSum.style.color = 'green';
                                            }
                                        }
                                        ///////////////////////////////////////REWORK/////////////////////////////////////////////
                                        // Lấy ô cần cập nhật dựa trên id
                                        var cellReworkBuild = document.getElementById('rework_cell_build_' + d + '_' + k + '_' + u);
                                        var cellReworkBuildSum = document.getElementById('rework_cell_build_sum_' + d);
                                        // Kiểm tra xem ô có tồn tại không
                                        if (cellReworkBuild) {
                                            // Gán dữ liệu từ newData vào ô                                  
                                            if (dtCell[v].TOTALREWORKBUILD != "0") {
                                                cellReworkBuild.textContent = parseInt(cellReworkBuild.textContent) + parseInt(dtCell[v].TOTALREWORKBUILD);
                                                cellReworkBuildSum.textContent = parseInt(cellReworkBuildSum.textContent) + parseInt(dtCell[v].TOTALREWORKBUILD);
                                            }
                                        }

                                        var cellReworkPass = document.getElementById('rework_cell_pass_' + d + '_' + k + '_' + u);
                                        // Kiểm tra xem ô có tồn tại không
                                        var cellReworkPassSum = document.getElementById('rework_cell_pass_sum_' + d);
                                        if (cellReworkPass) {
                                            // Gán dữ liệu từ newData vào ô                                    
                                            if (dtCell[v].TOTALREWORKPASS != "0") {
                                                cellReworkPass.textContent = parseInt(cellReworkPass.textContent) + parseInt(dtCell[v].TOTALREWORKPASS);
                                                cellReworkPassSum.textContent = parseInt(cellReworkPassSum.textContent) + parseInt(dtCell[v].TOTALREWORKPASS);
                                            }

                                        }

                                        var cellReworkFail = document.getElementById('rework_cell_fail_' + d + '_' + k + '_' + u);
                                        var cellReworkFailSum = document.getElementById('rework_cell_fail_sum_' + d);
                                        // Kiểm tra xem ô có tồn tại không
                                        if (cellReworkFail) {
                                            // Gán dữ liệu từ newData vào ô                                  
                                            if (dtCell[v].TOTALREWORKFAIL != "0") {
                                                var aElement = document.createElement("a");
                                                aElement.href = "javascript:void(0)";
                                                var index = dates[u] + '#' + dt[k].EVENTPOINT + '#' + skuno + '#' + '2';
                                                aElement.onclick = function () {
                                                    sfc_yield_rate_search_date_repair(index);
                                                };
                                                // Tạo thẻ <u> và thêm nội dung "135" vào
                                                var uElement = document.createElement("u");
                                                uElement.textContent = parseInt(cellReworkFail.textContent) + parseInt(dtCell[v].TOTALREWORKFAIL);
                                                // Thêm thẻ <u> vào trong thẻ <a>
                                                aElement.appendChild(uElement);
                                                // Xóa nội dung hiện tại của <td>
                                                cellReworkFail.innerHTML = '';
                                                cellReworkFail.appendChild(aElement);

                                                var aElementFailSum = document.createElement("a");
                                                aElementFailSum.href = "javascript:void(0)";
                                                aElementFailSum.onclick = function () {
                                                    var index = dates[0] + '#' + 'ALL' + '#' + skuno + '#' + '2';
                                                    sfc_yield_rate_search_date_repair(index);
                                                };
                                                var uElementFailSum = document.createElement("u");
                                                uElementFailSum.textContent = parseInt(cellReworkFailSum.textContent) + parseInt(dtCell[v].TOTALREWORKFAIL);
                                                aElementFailSum.appendChild(uElementFailSum);
                                                cellReworkFailSum.innerHTML = '';
                                                cellReworkFailSum.appendChild(aElementFailSum);
                                            }

                                        }
                                        var rate = parseInt(cellReworkPass.textContent) / parseInt(cellReworkBuild.textContent) * 100;
                                        rate = rate.toFixed(2);
                                        var cellReworkYieldRate = document.getElementById('rework_cell_rate_' + d + '_' + k + '_' + u);

                                        if (dtCell[v].TOTALREWORKPASS != "0") {
                                            if (rate == 0) {
                                                cellReworkYieldRate.style.color = 'red';
                                            } else {
                                                if (rate == 100) {
                                                    cellReworkYieldRate.style.color = 'green';
                                                } else {
                                                    cellReworkYieldRate.style.color = 'red';
                                                }
                                            }
                                            cellReworkYieldRate.textContent = rate.toString() + '%';
                                        }

                                        var rateSum = parseInt(cellReworkPassSum.textContent) / parseInt(cellReworkBuildSum.textContent) * 100;
                                        rateSum = rateSum.toFixed(2);
                                        var cellReworkYieldRateSum = document.getElementById('rework_cell_rate_sum_' + d);
                                        if (cellReworkYieldRateSum) {
                                            cellReworkYieldRateSum.textContent = rateSum.toString() + '%';
                                            if (cellReworkPassSum.textContent != "0") {
                                                if (rateSum == 0) {
                                                    cellReworkYieldRateSum.style.color = 'red';
                                                } else {
                                                    if (rateSum >= 95) {
                                                        cellReworkYieldRateSum.style.color = 'green';
                                                    } else {
                                                        cellReworkYieldRateSum.style.color = 'red';
                                                    }
                                                }
                                            } else {
                                                cellReworkYieldRateSum.style.color = 'green';
                                            }
                                        }
                                    }
                                }
                            }
                        }
                        check = true;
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
        }

    }
    catch (error) {
    }
}

async function sfc_yield_rate_sum_by_event(dt, skuno, startDate, endDate, d, typeCheck) {
    try {
        for (var k = 0; k < dt.length; k++) {
            data_input1 = {
                'IN_DB': in_db,
                'IN_SP': in_sp,
                'IN_EVENT': 'SEARCH_DATA',
                'IN_DATA': "{'TRANTYPE' : 'SUMEVENTPOINT', 'EVENTPOINT' : '" + dt[k].EVENTPOINT + "', 'WORKORDERNO' : '" + $('#sfc_yield_rate_select_wo').val() + "', 'SKUNO' : '" + skuno + "', 'MODULENO' : '" + $('#sfc_yield_rate_select_module').val() + "','PRODUCTIONLINE' : '" + $('#sfc_yield_rate_select_line').val() + "', 'START_DATE' : '" + startDate + "', 'END_DATE' : '" + endDate + "','SHIFT':'" + $('#sfc_yield_rate_select_shift').val() + "', 'TYPE' : '" + $('#sfc_yield_rate_select_type').val() + "'}"
            }
            await call_api(data_input1)
                .then(response => {
                    if (response.Message.substring(0, 2).toUpperCase() == 'OK') {
                        var dtCell = RemoveNull(response.Data);
                        if (dtCell.length > 0) {
                            for (var v = 0; v < dtCell.length; v++) {
                                if (typeCheck == 'FPY') {
                                    //////////////////////////////////FRESH//////////////////////////////
                                    // Lấy ô cần cập nhật dựa trên id
                                    var cellTotalBuild = document.getElementById('fpy_cell_total_build_' + d + '_' + k);
                                    var cellTotalBuildSum = document.getElementById('fpy_cell_total_build_sum_' + d);
                                    // Kiểm tra xem ô có tồn tại không
                                    if (cellTotalBuild) {
                                        // Gán dữ liệu từ newData vào ô                                  
                                        if (dtCell[v].TOTALFRESHBUILD != "0") {
                                            cellTotalBuild.textContent = parseInt(cellTotalBuild.textContent) + parseInt(dtCell[v].TOTALFRESHBUILD);
                                            cellTotalBuildSum.textContent = parseInt(cellTotalBuildSum.textContent) + parseInt(dtCell[v].TOTALFRESHBUILD);
                                        }
                                    }

                                    var cellTotalPass = document.getElementById('fpy_cell_total_pass_' + d + '_' + k);
                                    var cellTotalPassSum = document.getElementById('fpy_cell_total_pass_sum_' + d);
                                    // Kiểm tra xem ô có tồn tại không
                                    if (cellTotalPass) {
                                        // Gán dữ liệu từ newData vào ô                                    
                                        if (dtCell[v].TOTALFRESHPASS != "0") {
                                            cellTotalPass.textContent = parseInt(cellTotalPass.textContent) + parseInt(dtCell[v].TOTALFRESHPASS);
                                            cellTotalPassSum.textContent = parseInt(cellTotalPassSum.textContent) + parseInt(dtCell[v].TOTALFRESHPASS);
                                        }

                                    }

                                    var cellTotalFail = document.getElementById('fpy_cell_total_fail_' + d + '_' + k);
                                    var cellTotalFailSum = document.getElementById('fpy_cell_total_fail_sum_' + d);
                                    // Kiểm tra xem ô có tồn tại không
                                    if (cellTotalFail) {
                                        // Gán dữ liệu từ newData vào ô                                  
                                        if (dtCell[v].TOTALFRESHFAIL != "0") {
                                            var aElement = document.createElement("a");
                                            aElement.href = "javascript:void(0)";
                                            var indexFPY = dates[0] + '#' + dt[k].EVENTPOINT + '#' + skuno + '#' + '1';
                                            aElement.onclick = function () {
                                                sfc_yield_rate_search_date_repair(indexFPY, 'WEEK_TOTAL');
                                            };
                                            // Tạo thẻ <u> và thêm nội dung "135" vào
                                            var uElement = document.createElement("u");
                                            uElement.textContent = parseInt(cellTotalFail.textContent) + parseInt(dtCell[v].TOTALFRESHFAIL);
                                            // Thêm thẻ <u> vào trong thẻ <a>
                                            aElement.appendChild(uElement);
                                            // Xóa nội dung hiện tại của <td>
                                            cellTotalFail.innerHTML = '';
                                            cellTotalFail.appendChild(aElement);

                                            var aElementFailSum = document.createElement("a");
                                            aElementFailSum.href = "javascript:void(0)";
                                            aElementFailSum.onclick = function () {
                                                var indexFPY = dates[0] + '#' + 'ALL' + '#' + skuno + '#' + '1';
                                                sfc_yield_rate_search_date_repair(indexFPY, 'WEEK_TOTAL');
                                            };
                                            var uElementFailSum = document.createElement("u");
                                            uElementFailSum.textContent = parseInt(cellTotalFailSum.textContent) + parseInt(dtCell[v].TOTALFRESHFAIL);
                                            aElementFailSum.appendChild(uElementFailSum);
                                            cellTotalFailSum.innerHTML = '';
                                            cellTotalFailSum.appendChild(aElementFailSum);
                                        }

                                    }
                                    var rate = parseInt(cellTotalPass.textContent) / parseInt(cellTotalBuild.textContent) * 100;
                                    rate = rate.toFixed(2);
                                    var cellTotalRate = document.getElementById('fpy_cell_total_rate_' + d + '_' + k);

                                    if (dtCell[v].TOTALFRESHPASS != "0") {
                                        if (rate == 0) {
                                            cellTotalRate.style.color = 'red';
                                        } else {
                                            if (rate == 100) {
                                                cellTotalRate.style.color = 'green';
                                            } else {
                                                cellTotalRate.style.color = 'red';
                                            }
                                        }
                                        cellTotalRate.textContent = rate.toString() + '%';
                                    }

                                    var rateSum = parseInt(cellTotalPassSum.textContent) / parseInt(cellTotalBuildSum.textContent) * 100;
                                    rateSum = rateSum.toFixed(2);
                                    var cellTotalRateSum = document.getElementById('fpy_cell_total_rate_sum_' + d);
                                    if (cellTotalRateSum) {
                                        if (cellTotalBuildSum.textContent != "0") {
                                            if (rateSum == 0) {
                                                cellTotalRateSum.style.color = 'red';
                                            } else {
                                                if (rateSum >= 95) {
                                                    cellTotalRateSum.style.color = 'green';
                                                } else {
                                                    cellTotalRateSum.style.color = 'red';
                                                }
                                            }
                                            cellTotalRateSum.textContent = rateSum.toString() + '%';
                                        }
                                    }
                                }
                                else if (typeCheck == 'REWORK') {
                                    ////////////////////////////////////REWORK/////////////////////////////
                                    // Lấy ô cần cập nhật dựa trên id
                                    var cellReworkTotalBuild = document.getElementById('rework_cell_total_build_' + d + '_' + k);
                                    var cellReworkTotalBuildSum = document.getElementById('rework_cell_total_build_sum_' + d);
                                    // Kiểm tra xem ô có tồn tại không
                                    if (cellReworkTotalBuild) {
                                        // Gán dữ liệu từ newData vào ô                                  
                                        if (dtCell[v].TOTALREWORKBUILD != "0") {
                                            cellReworkTotalBuild.textContent = parseInt(cellReworkTotalBuild.textContent) + parseInt(dtCell[v].TOTALREWORKBUILD);
                                            cellReworkTotalBuildSum.textContent = parseInt(cellReworkTotalBuildSum.textContent) + parseInt(dtCell[v].TOTALREWORKBUILD);
                                        }
                                    }

                                    var cellReworkTotalPass = document.getElementById('rework_cell_total_pass_' + d + '_' + k);
                                    var cellReworkTotalPassSum = document.getElementById('rework_cell_total_pass_sum_' + d);
                                    // Kiểm tra xem ô có tồn tại không
                                    if (cellReworkTotalPass) {
                                        // Gán dữ liệu từ newData vào ô                                    
                                        if (dtCell[v].TOTALREWORKPASS != "0") {
                                            cellReworkTotalPass.textContent = parseInt(cellReworkTotalPass.textContent) + parseInt(dtCell[v].TOTALREWORKPASS);
                                            cellReworkTotalPassSum.textContent = parseInt(cellReworkTotalPassSum.textContent) + parseInt(dtCell[v].TOTALREWORKPASS);
                                        }

                                    }

                                    var cellReworkTotalFail = document.getElementById('rework_cell_total_fail_' + d + '_' + k);
                                    var cellReworkTotalFailSum = document.getElementById('rework_cell_total_fail_sum_' + d);
                                    // Kiểm tra xem ô có tồn tại không
                                    if (cellReworkTotalFail) {
                                        // Gán dữ liệu từ newData vào ô                                  
                                        if (dtCell[v].TOTALREWORKFAIL != "0") {
                                            var aElement = document.createElement("a");
                                            aElement.href = "javascript:void(0)";
                                            var index = dates[0] + '#' + dt[k].EVENTPOINT + '#' + skuno + '#' + '1';
                                            aElement.onclick = function () {
                                                sfc_yield_rate_search_date_repair(index, 'WEEK_TOTAL');
                                            };
                                            // Tạo thẻ <u> và thêm nội dung "135" vào
                                            var uElement = document.createElement("u");
                                            uElement.textContent = parseInt(cellReworkTotalFail.textContent) + parseInt(dtCell[v].TOTALREWORKFAIL);
                                            // Thêm thẻ <u> vào trong thẻ <a>
                                            aElement.appendChild(uElement);
                                            // Xóa nội dung hiện tại của <td>
                                            cellReworkTotalFail.innerHTML = '';
                                            cellReworkTotalFail.appendChild(aElement);

                                            var aElementFailSum = document.createElement("a");
                                            aElementFailSum.href = "javascript:void(0)";
                                            aElementFailSum.onclick = function () {
                                                var index = dates[0] + '#' + 'ALL' + '#' + skuno + '#' + '1';
                                                sfc_yield_rate_search_date_repair(index, 'WEEK_TOTAL');
                                            };
                                            var uElementFailSum = document.createElement("u");
                                            uElementFailSum.textContent = parseInt(cellReworkTotalFailSum.textContent) + parseInt(dtCell[v].TOTALREWORKFAIL);
                                            aElementFailSum.appendChild(uElementFailSum);
                                            cellReworkTotalFailSum.innerHTML = '';
                                            cellReworkTotalFailSum.appendChild(aElementFailSum);
                                        }

                                    }
                                    var rate = parseInt(cellReworkTotalPass.textContent) / parseInt(cellReworkTotalBuild.textContent) * 100;
                                    rate = rate.toFixed(2);
                                    var cellReworkTotalRate = document.getElementById('rework_cell_total_rate_' + d + '_' + k);

                                    if (dtCell[v].TOTALREWORKPASS != "0") {
                                        if (rate == 0) {
                                            cellReworkTotalRate.style.color = 'red';
                                        } else {
                                            if (rate == 100) {
                                                cellReworkTotalRate.style.color = 'green';
                                            } else {
                                                cellReworkTotalRate.style.color = 'red';
                                            }
                                        }
                                        cellReworkTotalRate.textContent = rate.toString() + '%';
                                    }

                                    var rateSum = parseInt(cellReworkTotalPassSum.textContent) / parseInt(cellReworkTotalBuildSum.textContent) * 100;
                                    rateSum = rateSum.toFixed(2);
                                    var cellReworkTotalRateSum = document.getElementById('rework_cell_total_rate_sum_' + d);
                                    if (cellReworkTotalRateSum) {
                                        cellReworkTotalRateSum.textContent = rateSum.toString() + '%';
                                        if (cellReworkTotalBuildSum.textContent != "0") {
                                            if (rateSum == 0) {
                                                cellReworkTotalRateSum.style.color = 'red';
                                            } else {
                                                if (rateSum >= 95) {
                                                    cellReworkTotalRateSum.style.color = 'green';
                                                } else {
                                                    cellReworkTotalRateSum.style.color = 'red';
                                                }
                                            }
                                        }
                                    }
                                }
                                else {
                                    //////////////////////////////////FRESH//////////////////////////////
                                    // Lấy ô cần cập nhật dựa trên id
                                    var cellTotalBuild = document.getElementById('fpy_cell_total_build_' + d + '_' + k);
                                    var cellTotalBuildSum = document.getElementById('fpy_cell_total_build_sum_' + d);
                                    // Kiểm tra xem ô có tồn tại không
                                    if (cellTotalBuild) {
                                        // Gán dữ liệu từ newData vào ô                                  
                                        if (dtCell[v].TOTALFRESHBUILD != "0") {
                                            cellTotalBuild.textContent = parseInt(cellTotalBuild.textContent) + parseInt(dtCell[v].TOTALFRESHBUILD);
                                            cellTotalBuildSum.textContent = parseInt(cellTotalBuildSum.textContent) + parseInt(dtCell[v].TOTALFRESHBUILD);
                                        }
                                    }

                                    var cellTotalPass = document.getElementById('fpy_cell_total_pass_' + d + '_' + k);
                                    var cellTotalPassSum = document.getElementById('fpy_cell_total_pass_sum_' + d);
                                    // Kiểm tra xem ô có tồn tại không
                                    if (cellTotalPass) {
                                        // Gán dữ liệu từ newData vào ô                                    
                                        if (dtCell[v].TOTALFRESHPASS != "0") {
                                            cellTotalPass.textContent = parseInt(cellTotalPass.textContent) + parseInt(dtCell[v].TOTALFRESHPASS);
                                            cellTotalPassSum.textContent = parseInt(cellTotalPassSum.textContent) + parseInt(dtCell[v].TOTALFRESHPASS);
                                        }

                                    }

                                    var cellTotalFail = document.getElementById('fpy_cell_total_fail_' + d + '_' + k);
                                    var cellTotalFailSum = document.getElementById('fpy_cell_total_fail_sum_' + d);
                                    // Kiểm tra xem ô có tồn tại không
                                    if (cellTotalFail) {
                                        // Gán dữ liệu từ newData vào ô                                  
                                        if (dtCell[v].TOTALFRESHFAIL != "0") {
                                            var aElement = document.createElement("a");
                                            aElement.href = "javascript:void(0)";
                                            var indexFPY = dates[0] + '#' + dt[k].EVENTPOINT + '#' + skuno + '#' + '1';
                                            aElement.onclick = function () {
                                                sfc_yield_rate_search_date_repair(indexFPY, 'WEEK_TOTAL');
                                            };
                                            // Tạo thẻ <u> và thêm nội dung "135" vào
                                            var uElement = document.createElement("u");
                                            uElement.textContent = parseInt(cellTotalFail.textContent) + parseInt(dtCell[v].TOTALFRESHFAIL);
                                            // Thêm thẻ <u> vào trong thẻ <a>
                                            aElement.appendChild(uElement);
                                            // Xóa nội dung hiện tại của <td>
                                            cellTotalFail.innerHTML = '';
                                            cellTotalFail.appendChild(aElement);

                                            var aElementFailSum = document.createElement("a");
                                            aElementFailSum.href = "javascript:void(0)";
                                            aElementFailSum.onclick = function () {
                                                var indexFPY = dates[0] + '#' + 'ALL' + '#' + skuno + '#' + '1';
                                                sfc_yield_rate_search_date_repair(indexFPY, 'WEEK_TOTAL');
                                            };
                                            var uElementFailSum = document.createElement("u");
                                            uElementFailSum.textContent = parseInt(cellTotalFailSum.textContent) + parseInt(dtCell[v].TOTALFRESHFAIL);
                                            aElementFailSum.appendChild(uElementFailSum);
                                            cellTotalFailSum.innerHTML = '';
                                            cellTotalFailSum.appendChild(aElementFailSum);
                                        }

                                    }
                                    var rate = parseInt(cellTotalPass.textContent) / parseInt(cellTotalBuild.textContent) * 100;
                                    rate = rate.toFixed(2);
                                    var cellTotalRate = document.getElementById('fpy_cell_total_rate_' + d + '_' + k);

                                    if (dtCell[v].TOTALFRESHPASS != "0") {
                                        if (rate == 0) {
                                            cellTotalRate.style.color = 'red';
                                        } else {
                                            if (rate == 100) {
                                                cellTotalRate.style.color = 'green';
                                            } else {
                                                cellTotalRate.style.color = 'red';
                                            }
                                        }
                                        cellTotalRate.textContent = rate.toString() + '%';
                                    }

                                    var rateSum = parseInt(cellTotalPassSum.textContent) / parseInt(cellTotalBuildSum.textContent) * 100;
                                    rateSum = rateSum.toFixed(2);
                                    var cellTotalRateSum = document.getElementById('fpy_cell_total_rate_sum_' + d);
                                    if (cellTotalRateSum) {
                                        if (cellTotalBuildSum.textContent != "0") {
                                            if (rateSum == 0) {
                                                cellTotalRateSum.style.color = 'red';
                                            } else {
                                                if (rateSum >= 95) {
                                                    cellTotalRateSum.style.color = 'green';
                                                } else {
                                                    cellTotalRateSum.style.color = 'red';
                                                }
                                            }
                                            cellTotalRateSum.textContent = rateSum.toString() + '%';
                                        }
                                    }
                                    ////////////////////////////////////REWORK/////////////////////////////
                                    // Lấy ô cần cập nhật dựa trên id
                                    var cellReworkTotalBuild = document.getElementById('rework_cell_total_build_' + d + '_' + k);
                                    var cellReworkTotalBuildSum = document.getElementById('rework_cell_total_build_sum_' + d);
                                    // Kiểm tra xem ô có tồn tại không
                                    if (cellReworkTotalBuild) {
                                        // Gán dữ liệu từ newData vào ô                                  
                                        if (dtCell[v].TOTALREWORKBUILD != "0") {
                                            cellReworkTotalBuild.textContent = parseInt(cellReworkTotalBuild.textContent) + parseInt(dtCell[v].TOTALREWORKBUILD);
                                            cellReworkTotalBuildSum.textContent = parseInt(cellReworkTotalBuildSum.textContent) + parseInt(dtCell[v].TOTALREWORKBUILD);
                                        }
                                    }

                                    var cellReworkTotalPass = document.getElementById('rework_cell_total_pass_' + d + '_' + k);
                                    var cellReworkTotalPassSum = document.getElementById('rework_cell_total_pass_sum_' + d);
                                    // Kiểm tra xem ô có tồn tại không
                                    if (cellReworkTotalPass) {
                                        // Gán dữ liệu từ newData vào ô                                    
                                        if (dtCell[v].TOTALREWORKPASS != "0") {
                                            cellReworkTotalPass.textContent = parseInt(cellReworkTotalPass.textContent) + parseInt(dtCell[v].TOTALREWORKPASS);
                                            cellReworkTotalPassSum.textContent = parseInt(cellReworkTotalPassSum.textContent) + parseInt(dtCell[v].TOTALREWORKPASS);
                                        }

                                    }

                                    var cellReworkTotalFail = document.getElementById('rework_cell_total_fail_' + d + '_' + k);
                                    var cellReworkTotalFailSum = document.getElementById('rework_cell_total_fail_sum_' + d);
                                    // Kiểm tra xem ô có tồn tại không
                                    if (cellReworkTotalFail) {
                                        // Gán dữ liệu từ newData vào ô                                  
                                        if (dtCell[v].TOTALREWORKFAIL != "0") {
                                            var aElement = document.createElement("a");
                                            aElement.href = "javascript:void(0)";
                                            var index = dates[0] + '#' + dt[k].EVENTPOINT + '#' + skuno + '#' + '2';
                                            aElement.onclick = function () {
                                                sfc_yield_rate_search_date_repair(index, 'WEEK_TOTAL');
                                            };
                                            // Tạo thẻ <u> và thêm nội dung "135" vào
                                            var uElement = document.createElement("u");
                                            uElement.textContent = parseInt(cellReworkTotalFail.textContent) + parseInt(dtCell[v].TOTALREWORKFAIL);
                                            // Thêm thẻ <u> vào trong thẻ <a>
                                            aElement.appendChild(uElement);
                                            // Xóa nội dung hiện tại của <td>
                                            cellReworkTotalFail.innerHTML = '';
                                            cellReworkTotalFail.appendChild(aElement);

                                            var aElementFailSum = document.createElement("a");
                                            aElementFailSum.href = "javascript:void(0)";
                                            aElementFailSum.onclick = function () {
                                                var index = dates[0] + '#' + 'ALL' + '#' + skuno + '#' + '2';
                                                sfc_yield_rate_search_date_repair(index, 'WEEK_TOTAL');
                                            };
                                            var uElementFailSum = document.createElement("u");
                                            uElementFailSum.textContent = parseInt(cellReworkTotalFailSum.textContent) + parseInt(dtCell[v].TOTALREWORKFAIL);
                                            aElementFailSum.appendChild(uElementFailSum);
                                            cellReworkTotalFailSum.innerHTML = '';
                                            cellReworkTotalFailSum.appendChild(aElementFailSum);
                                        }

                                    }
                                    var rate = parseInt(cellReworkTotalPass.textContent) / parseInt(cellReworkTotalBuild.textContent) * 100;
                                    rate = rate.toFixed(2);
                                    var cellReworkTotalRate = document.getElementById('rework_cell_total_rate_' + d + '_' + k);

                                    if (dtCell[v].TOTALREWORKPASS != "0") {
                                        if (rate == 0) {
                                            cellReworkTotalRate.style.color = 'red';
                                        } else {
                                            if (rate == 100) {
                                                cellReworkTotalRate.style.color = 'green';
                                            } else {
                                                cellReworkTotalRate.style.color = 'red';
                                            }
                                        }
                                        cellReworkTotalRate.textContent = rate.toString() + '%';
                                    }

                                    var rateSum = parseInt(cellReworkTotalPassSum.textContent) / parseInt(cellReworkTotalBuildSum.textContent) * 100;
                                    rateSum = rateSum.toFixed(2);
                                    var cellReworkTotalRateSum = document.getElementById('rework_cell_total_rate_sum_' + d);
                                    if (cellReworkTotalRateSum) {
                                        cellReworkTotalRateSum.textContent = rateSum.toString() + '%';
                                        if (cellReworkTotalBuildSum.textContent != "0") {
                                            if (rateSum == 0) {
                                                cellReworkTotalRateSum.style.color = 'red';
                                            } else {
                                                if (rateSum >= 95) {
                                                    cellReworkTotalRateSum.style.color = 'green';
                                                } else {
                                                    cellReworkTotalRateSum.style.color = 'red';
                                                }
                                            }
                                        }
                                    }
                                }
                            }
                        }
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

    }
    catch (error) {
    }
}

async function sfc_yield_rate_get_skuno() {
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
                        var stringHtml = '';
                        for (var i = 0; i < dt.length; i++) {
                            stringHtml = stringHtml + '<option value="' + dt[i].SKUNO + '">' + dt[i].SKUNO + '</option>'
                        }
                        $('#sfc_yield_rate_select_skuno').html(stringHtml);
                        sfc_yield_rate_get_line();
                    }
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

function sfc_yield_rate_detail_station(data) {
    $('#sfc_yield_rate_div_container').hide();
    $('#sfc_yield_rate_icon_plus').hide();
    $('#sfc_yield_rate_back').show();
    console.log(data);
    var index = data.split('#');
    var date = index[0];
    var station = index[1];
    var skuno = index[2];
    try {
        data_input = {
            'IN_DB': in_db,
            'IN_SP': in_sp,
            'IN_EVENT': 'SEARCH_DETAIL_STATION',
            'IN_DATA': "{'POSTDATE': '" + date + "', 'EVENTPOINT' : '" + station + "',  'SKUNO':'" + skuno + "', 'PRODUCTIONLINE':'" + $('#sfc_yield_rate_select_line').val() + "', 'SHIFT': '" + $('#sfc_yield_rate_select_shift').val() + "'}"
        }
        call_api(data_input)
            .then(response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK') {
                    var dt = RemoveNull(response.Data);
                    if (dt.length > 0) {
                        ttable = '<table  id = "sfc_yield_rate_show_data_detail" class = "table datatable-basic datatable-button-init-basic table-bordered table-striped table-hover"> </table>';
                        $('#sfc_yield_rate_div_station_detail').html(ttable);
                        show_datagrid(dt, '#sfc_yield_rate_show_data_detail', script_input)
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
    catch (error) { }
}

function sfc_yield_rate_search_date_repair(data, type) {
    console.log(data);
    console.log(type);
    $('#sfc_yield_rate_div_container').hide();
    $('#sfc_yield_rate_icon_plus').hide();
    $('#sfc_yield_rate_back').show();
    var index = data.split('#');
    var start_date = index[0];
    var station = index[1];
    var skuno = index[2];
    var rework = index[3];
    var end_date = new Date(start_date);
    var tran_type = '';
    if (station == 'ALL') {
        end_date = new Date($("#sfc_yield_rate_input_EndDay").val());
        tran_type = $('#sfc_yield_rate_select_station').val()?'TC0012':'TC0011';
    }
    else if (type == 'WEEK_TOTAL') {
        end_date = new Date($("#sfc_yield_rate_input_EndDay").val());
        tran_type = 'TC0010'
    }
    else {
        end_date.setDate(end_date.getDate() + 1);
        tran_type = 'TC0010'
    }
    //end_date.setDate(end_date.getDate() + 1);
    var ngay = end_date.getDate();
    var thang = end_date.getMonth() + 1;
    var nam = end_date.getFullYear();
    end_date = nam + '-' + (thang < 10 ? '0' : '') + thang + '-' + (ngay < 10 ? '0' : '') + ngay;
    station = tran_type=='TC0012'?$('#sfc_yield_rate_select_station').val():index[1];
    try {
        data_input = {
            'IN_DB': in_db,
            'IN_SP': in_sp,
            'IN_EVENT': 'SEARCH_DATA_REPAIR',
            'IN_DATA': "{'TRANTYPE': '" + tran_type + "', 'EVENTPOINT' : '" + station + "',  'SKUNO':'" + skuno + "', 'PRODUCTIONLINE':'" + $('#sfc_yield_rate_select_line').val() + "', 'SHIFT': '" + $('#sfc_yield_rate_select_shift').val() + "','WORKORDERNO': '" + $('#sfc_yield_rate_select_wo').val() + "', 'REWORK': '" + rework + "', 'START_DATE': '" + start_date + "', 'END_DATE':'" + end_date + "', 'TYPE' : '" + $('#sfc_yield_rate_select_type').val() + "'}"
        }
        call_api(data_input)
            .then(response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK') {
                    var dt = RemoveNull(response.Data);
                    if (dt.length > 0) {
                        ttable = '<table  id = "sfc_yield_rate_show_data_detail" class = "table datatable-basic datatable-button-init-basic table-bordered table-striped table-hover"> </table>';
                        $('#sfc_yield_rate_div_station_detail').html(ttable);
                        show_datagrid(dt, '#sfc_yield_rate_show_data_detail', script_input)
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
    catch (error) { }
}

async function sfc_yield_rate_get_line() {
    try {
        data_input = {
            'IN_DB': in_db,
            'IN_SP': in_sp,
            'IN_EVENT': 'GET_LINE',
            'IN_DATA': "NO NEED"
        }
        await call_api(data_input)
            .then(response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK') {
                    var dt = RemoveNull(response.Data);
                    if (dt.length > 0) {
                        $('#sfc_yield_rate_class_line').html("<select data-placeholder='Select your state' class='bootstrap-select' id='sfc_yield_rate_select_line' data-width='100%'></select>");
                        var stringHtml = '<option value="ALL" selected>ALL</option>';
                        for (var i = 0; i < dt.length; i++) {
                            stringHtml += '<option value="' + dt[i].LINE_NAME + '">' + dt[i].LINE_NAME + '</option>'
                        }
                        stringHtml += script_bootrap_select;
                        $('#sfc_yield_rate_select_line').html(stringHtml);
                        sfc_yield_rate_get_module();
                    }
                    check = true;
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

async function sfc_yield_rate_get_module() {
    try {
        data_input = {
            'IN_DB': in_db,
            'IN_SP': in_sp,
            'IN_EVENT': 'GET_MODULE',
            'IN_DATA': "NO NEED"
        }
        await call_api(data_input)
            .then(response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK') {
                    var dt = RemoveNull(response.Data);
                    if (dt.length > 0) {
                        $('#sfc_yield_rate_class_module').html("<select data-placeholder='Select your state' class='select-search' id='sfc_yield_rate_select_module' data-width='100%'></select>");
                        var stringHtml = '<option value="ALL" selected>ALL</option>';
                        for (var i = 0; i < dt.length; i++) {
                            stringHtml += '<option value="' + dt[i].CODENAME + '">' + dt[i].CODENAME + '</option>'
                        }
                        stringHtml += script_select2;
                        $('#sfc_yield_rate_select_module').html(stringHtml);
                        sfc_yield_rate_get_wo();
                    }
                    check = true;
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
async function sfc_yield_rate_get_station(){
    try {
        data_input = {
            'IN_DB': in_db,
            'IN_SP': in_sp,
            'IN_EVENT': 'GET_STATION',
            'IN_DATA': "NO NEED"
        }
        await call_api(data_input)
            .then(response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK') {
                    var dt = RemoveNull(response.Data);
                    if (dt.length > 0) {
                        var stringHtml = '';
                        for (var i = 0; i < dt.length; i++) {
                            stringHtml = stringHtml + '<option value="' + dt[i].EVENTPOINT + '">' + dt[i].EVENTPOINT + '</option>'
                        }
                        $('#sfc_yield_rate_select_station').html(stringHtml);
                    }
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
async function sfc_yield_rate_get_wo() {
    try {
        data_input = {
            'IN_DB': in_db,
            'IN_SP': in_sp,
            'IN_EVENT': 'GET_WO',
            'IN_DATA': "NO NEED"
        }
        await call_api(data_input)
            .then(response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK') {
                    var dt = RemoveNull(response.Data);
                    if (dt.length > 0) {
                        $('#sfc_yield_rate_class_wo').html("<select data-placeholder='Select your state' class='select-search' id='sfc_yield_rate_select_wo' data-width='100%'></select>");
                        var stringHtml = '<option value="ALL" selected>ALL</option>';
                        for (var i = 0; i < dt.length; i++) {
                            stringHtml += '<option value="' + dt[i].WORKORDERNO + '">' + dt[i].WORKORDERNO + '</option>'
                        }
                        stringHtml += script_select2;
                        $('#sfc_yield_rate_select_wo').html(stringHtml);
                    }
                    sfc_yield_rate_get_station();
                    check = true;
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
// async function sfc_yield_rate_search_by_skuno() {
//     try {
//         remove_old_add_new_table('sfc_yield_rate_div_table', 'sfc_yield_rate_show_data');
//         var dt_wip = [];
//         data_input = {
//             'IN_DB': in_db,
//             'IN_SP': in_sp,
//             'IN_EVENT': 'GET_WO_BY_SKU',
//             'IN_DATA': "{'CLOSED' : '" + $('#sfc_yield_rate_select_closed').val() + "', 'WO_TYPE' : '" + $('#sfc_yield_rate_select_wo_type').val().toUpperCase() + "', 'SKUNO' : '" + $('#sfc_yield_rate_select_skuno').val() + "'}"
//         }
//         await call_api(data_input)
//             .then(response => {
//                 if (response.Message.substring(0, 2).toUpperCase() == 'OK') {
//                     var dt_wo = RemoveNull(response.Data);
//                     if (dt_wo.length > 0) {
//                         test(dt_wo);
//                         // check = true;
//                         // if(check == true){
//                         //     for(var i = 0; i < dt_wo.length; i++){     
//                         //         data_input = {
//                         //             'IN_DB': in_db,
//                         //             'IN_SP': in_sp,
//                         //             'IN_EVENT': 'SEARCH_BY_WO',
//                         //             'IN_DATA': dt_wo[i].WORKORDERNO
//                         //         }
//                         //             check = false;
//                         //             call_api(data_input)
//                         //             .then(response => {
//                         //                 if (response.Message.substring(0, 2).toUpperCase() == 'OK') {
//                         //                     var dt = RemoveNull(response.Data);
//                         //                     if(dt.length > 0){

//                         //                         dt_wip.push(dt[0]);
//                         //                         if(dt_wip.length == dt_wo.length){
//                         //                             if(dt_wip.length > 0){
//                         //                                 show_datagrid_sfc_yield_rate(dt_wip, '#sfc_yield_rate_show_data', script_input)
//                         //                             }else{
//                         //                                 dt = [{ERROR : 'NO DATA'}]
//                         //                                 show_datagrid_sfc_yield_rate(dt, '#sfc_yield_rate_show_data', script_input)
//                         //                             } 
//                         //                         }
//                         //                     }                  
//                         //                 } 
//                         //                 else{
//                         //                     show_error("Error", response.Message);
//                         //                 }
//                         //                 check = true;
//                         //             })
//                         //             .catch(error => {
//                         //                 swal({
//                         //                     title: "Call API Fail",
//                         //                     text: error,
//                         //                     confirmButtonColor: "#EF5350",
//                         //                     type: "error"
//                         //                 });
//                         //                 console.error('Error during POST request:', error);
//                         //                 check = true;
//                         //         });    

//                         //     }  
//                         // }                                           
//                     }
//                     else {
//                         dt = [{ ERROR: 'NO DATA' }]
//                         show_datagrid_sfc_yield_rate(dt, '#sfc_yield_rate_show_data', script_input)
//                     }

//                 }
//                 else {
//                     show_error("Error", response.Message);
//                 }
//             })
//             .catch(error => {
//                 swal({
//                     title: "Call API Fail",
//                     text: error,
//                     confirmButtonColor: "#EF5350",
//                     type: "error"
//                 });
//                 console.error('Error during POST request:', error);
//             });
//     }
//     catch (error) {
//     }
// }


// function sfc_yield_rate_search_by_wo() {
//     try {
//         data_input = {
//             'IN_DB': in_db,
//             'IN_SP': in_sp,
//             'IN_EVENT': 'SEARCH_BY_WO',
//             'IN_DATA': $('#sfc_yield_rate_input_wo').val().trim()
//         }
//         remove_old_add_new_table('sfc_yield_rate_div_table', 'sfc_yield_rate_show_data');
//         call_api(data_input)
//             .then(response => {
//                 if (response.Message.substring(0, 2).toUpperCase() == 'OK') {
//                     var dt = RemoveNull(response.Data);
//                     if (dt.length > 0) {
//                         show_datagrid_sfc_yield_rate(dt, '#sfc_yield_rate_show_data', script_input)
//                     }
//                 }
//                 else {
//                     show_error("Error", response.Message);
//                 }
//             })
//             .catch(error => {
//                 swal({
//                     title: "Call API Fail",
//                     text: error,
//                     confirmButtonColor: "#EF5350",
//                     type: "error"
//                 });
//                 console.error('Error during POST request:', error);
//             });
//     }
//     catch (error) {
//     }
// }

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


function show_datagrid_sfc_yield_rate(dt, id_table, script) {
    /*-----Begin Add thead-----*/
    thead = '<thead><tr class="bg-primary">';
    $.each(dt[0], function (i, dt_thead) {
        if (i.toUpperCase() == "ERROR") {
            thead = '<thead><tr class="bg-warning">';
            thead += '<th>' + i.toUpperCase() + '</th>';
        } else {
            thead += '<th>' + i.toUpperCase() + '</th>';
        }
        //thead += '<th>' + i.toUpperCase() + '</th>';
    });
    thead += '</tr></thead>';
    /*-----End Add thead------*/

    /*-----Begin Add tbody-----*/
    tbody = '<tbody>';
    $.each(dt, function (i, dt_tbody) {
        var wo = '';
        tbody += '<tr>';
        $.each(dt_tbody, function (key, val_data) {
            if (key == 'WORKORDERNO') {
                wo = val_data;
            }
            if (key == 'ACTION') {
                tbody += '<td>' +
                    '<ul class="icons-list" style="text-align: center;">' +
                    '<li class="text-primary-600"><a href="#" data-val="' + val_data + '" data-toggle="modal" data-target="#pe_confirm_mpff_update_modal"><i class="icon-pencil7"></i></a></li>' +
                    '<li class="text-danger-600"><a href="#" data-val="' + val_data + '" data-toggle="modal" data-target="#pe_confirm_mpff_delete_modal"><i class="icon-trash"></i></a></li>' +
                    '</ul>' +
                    '</td>';
            }
            else if (key == 'RADIO') {
                tbody += '<td class="text-center">' +
                    '<input type="radio" data-val="' + val_data + '"   data-target="#pe_confirm_mpff_insert_modal" name="pe_confirm_mpff_action_radio" class="styled">' +
                    '</td>';
            }
            else if (key.trim().toUpperCase() == 'CHECKBOX') {
                tbody += '<td class="text-center">' +
                    '<input type="checkbox" class="checkbox" data-val="' + val_data + '" name="pe_confirm_mpff_checkbox">' +
                    '</td>';
            }
            else {
                if (val_data != "0" && key.trim().toUpperCase() != 'WORKORDERNO' && key.trim().toUpperCase() != 'TOTAL_QUANTITY' && key.trim().toUpperCase() != 'WO_START_DATE' && key.trim().toUpperCase() != 'CYCLEDAYS' && key.trim().toUpperCase() != 'ERROR') {
                    var index = wo + '#' + key + '#' + val_data;
                    tbody += '<td style="text-align: center;">' +
                        '<a href="javascript:void(0)" onclick="sfc_yield_rate_search_detail_station(\'' + index + '\')"  data-val="' + val_data + '" id="wo_' + val_data + '"><u>' + val_data + '</u></a>'
                        + '</td>';
                }
                else {
                    tbody += '<td style="text-align: center;">' + val_data + '</td>';
                }
            }
        });
        tbody += '</tr>';
    });
    tbody += '</tbody>' + script;
    /*-----End Add tbody-----*/
    $(id_table).html(thead + tbody);
}

function remove_old_add_new_table(divID, tableID) {
    try {
        // Remove old table
        let divChild = document.getElementById(tableID);
        let divTable = document.getElementById(divID);
        divTable.removeChild(divChild);

        // ADD NEW TABLE
        var newTable = document.createElement("table");
        newTable.setAttribute('id', tableID);
        newTable.classList.add("table", "datatable-basic", "table-bordered", "table-striped", "table-hover");
        divTable.appendChild(newTable);
    }
    catch (error) {
    }
}

function sfc_yield_rate_block_page(id, message = 'Waiting search data...') {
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

function sfc_yield_rate_unblock_page(id){
    $(`#${id}`).unblock();
}
