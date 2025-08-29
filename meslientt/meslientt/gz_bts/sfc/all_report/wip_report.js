let in_db = sessionStorage.getItem("DB_NAME");
let in_sp = "AP.WIP_REPORT";
let script_input = '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';
let script_select = '<script type="text/javascript" src="assets/js/pages/form_select2.js"></script>';
let wip_report_statusRun = true;
let dataSkuno = [];
let sumWO = 0;
const numberSearch = 10;
$(function () {
    $("#wip_report_function_name").html(function_name);
    wip_report_get_skuno();
    $("#wip_report_btn_submit").click(async function (event) {
        try {
            dataSkuno = [];
            event.preventDefault();
            wip_report_statusRun = false;
            wip_report_blockUI();
            let divTable = document.getElementById('wip_report_div_table');
            while (divTable.firstChild) {
                divTable.removeChild(divTable.firstChild);
            }

            if ($('#wip_report_input_wo').val().trim() != "") {
                wip_report_search_by_wo();
            }
            else if ($('#wip_report_select_skuno').val().trim() != "") {
                await wip_report_search_by_skuno($('#wip_report_select_skuno').val(), 'wip_report_table');
            }
            else {
                //show_warning("Warning", "Please input workorderno or choose skuno!");
                await wip_report_search_all();
            }
        } catch (error) {

        }
        finally {
            // wip_report_statusRun = true;
            // wip_report_UnblockUI();
            wip_report_unblock_ui();
        }
    });

    $('#wip_report_button_back').click(function () {
        $('#wip_report_form_search').show();
        $('#wip_report_back').hide();
        // if ($('#wip_report_input_wo').val().trim() != "") {
        //     $('#wip_report_div_table').html("");
        //     wip_report_search_by_wo();
        // }
        // else if ($('#wip_report_select_skuno').val().trim() != "") {
        //     $('#wip_report_div_table').html("");
        //     wip_report_search_by_skuno($('#wip_report_select_skuno').val());
        // }
        $('#wip_report_div_table').show();
        $('#wip_report_div_table_detail').html("");
    });
    
    $('#wip_report_btn_excel').click(function () {
        try {
            var clonedTable = document.getElementById('wip_report_div_table').cloneNode(true);
    
            // Format mã số giữ số 0
            clonedTable.querySelectorAll('td').forEach(td => {
                if (/^0\d+/.test(td.textContent.trim())) {
                    td.setAttribute('style', "mso-number-format:'\\@';");
                    td.innerText = "'" + td.innerText.trim();  // Thêm dấu ' vào trước
                }
            });
    
            // Format lại header style cho Excel (ép inline)
            clonedTable.querySelectorAll('th').forEach(th => {
                th.style.backgroundColor = '#0095ff';
                th.style.color = 'white';
                th.style.border = '1px solid #ccc';
                th.style.textAlign = 'center';
                th.style.padding = '5px';
            });
    
            clonedTable.querySelectorAll('td').forEach(td => {
                td.style.border = '1px solid #ccc';
                td.style.padding = '5px';
            });
    
            var html = `
                <html xmlns:o="urn:schemas-microsoft-com:office:office" 
                    xmlns:x="urn:schemas-microsoft-com:office:excel" 
                    xmlns="http://www.w3.org/TR/REC-html40">
                <head>
                    <meta http-equiv="Content-Type" content="application/vnd.ms-excel; charset=UTF-8">
                </head>
                <body>
                    ${clonedTable.outerHTML}
                </body>
                </html>
            `;
    
            var blob = new Blob([html], { type: "application/vnd.ms-excel" });
            var url = URL.createObjectURL(blob);
    
            var a = document.createElement('a');
            a.href = url;
            a.download = 'exported_file.xls';
            a.click();
    
            setTimeout(() => URL.revokeObjectURL(url), 100);
        } catch (error) {
            console.log("Exception when export Excel:" + error);
        }
    });

    $('#wip_report_select_wo_type').on('show.bs.select', function () {
        // Disable/enable các option dựa theo điều kiện
        $(this).find('option').each(function () {
            let optionValue = $(this).val();

            if ($('#wip_report_input_wo').val().trim() != '' || $('#wip_report_select_skuno').val().trim() != '') {
                if (optionValue === 'SMT' || optionValue === 'SI' || optionValue === 'REWORK') {
                    $(this).prop('disabled', true);
                } else {
                    $(this).prop('disabled', false);
                }
            } else {
                // Enable tất cả options nếu khong nhap WO va khong chon SKUNO (select ALL)
                $(this).prop('disabled', false);
            }
        });

        // Refresh lại select box để cập nhật giao diện
        $('#wip_report_select_wo_type').selectpicker('refresh');
    });
});
function getFormattedDate() {
	var today = new Date();
	var year = today.getFullYear();
	var month = ("0" + (today.getMonth() + 1)).slice(-2);
	var day = ("0" + today.getDate()).slice(-2);
	return year + month + day;
}

async function wip_report_get_skuno() {
    try {
        wip_report_statusRun = false;
        wip_report_blockUI();
        data_input = {
            'IN_DB': in_db,
            'IN_SP': in_sp,
            'IN_EVENT': 'GET_SKUNO',
            'IN_DATA': "NO NEED"
        }
        const response = await call_api(data_input)
        if (response.Message.substring(0, 2).toUpperCase() == 'OK') {
            const dt = RemoveNull(response.Data);
            if (dt.length > 0) {
                $('#wip_report_class_select').html("");
                $('#wip_report_class_select').html("<select class='select-search' id='wip_report_select_skuno' data-width='100%'></select>");
                let stringHtml = '<option selected></option>';
                for (let i = 0; i < dt.length; i++) {
                    stringHtml += '<option value="' + dt[i].SKUNO + '">' + dt[i].SKUNO + '</option>'
                }
                stringHtml += script_select;
                $('#wip_report_select_skuno').html(stringHtml);
            }
        }
    }
    catch (error) {
        show_error("Call API Fail", error);
        console.error('Error during POST request:', error);
    }
    finally {
        wip_report_statusRun = true;
        wip_report_UnblockUI();
    }
}

async function fnc_search_by_skuno(dt_wo, idTable) {
    let dt_wip = [];
    for (let i = 0; i < dt_wo.length; i++) {
        const data_input = {
            'IN_DB': in_db,
            'IN_SP': in_sp,
            'IN_EVENT': 'SEARCH_BY_WO',
            'IN_DATA': dt_wo[i].WORKORDERNO
        }
        try {
            const response = await call_api(data_input);
            if (response.Message.substring(0, 2).toUpperCase() == 'OK') {
                const dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    if (!dt[0].hasOwnProperty('ERROR')) {
                        dt_wip.push(dt[0]);
                        if (i + 1 == dt_wo.length) {
                            let sums = dt_wip.reduce(function (acc, obj) {
                                Object.keys(obj).forEach(function (key) {
                                    if (key != "WORKORDERNO" && key != "CYCLEDAYS" && key != "WO_START_DATE" && key != "CLOSE") {
                                        acc[key] = (acc[key] || 0) + obj[key];
                                    }
                                    else if (key == "CYCLEDAYS" || key == "WO_START_DATE" || key == "CLOSE") {
                                        acc[key] = "";
                                    }
                                    else {
                                        acc[key] = "TOTAL_WIP";
                                    }
                                });
                                return acc;
                            }, {});
                            dt_wip.push(sums);
                            // $('#wip_report_div_table').html("");
                            // ttable = '<table  id = "wip_report_show_data" class = "table datatable-basic table-bordered table-striped table-hover"> </table>';
                            // $('#wip_report_div_table').html(ttable);
                            show_datagrid_wip_report(dt_wip, '#' + idTable)
                        }
                    }
                    else {
                        // $('#wip_report_div_table').html("");
                        // ttable = '<table  id = "wip_report_show_data" class = "table datatable-basic table-bordered table-striped table-hover"> </table>';
                        // $('#wip_report_div_table').html(ttable);
                        show_datagrid_wip_report(dt, idTable);
                        //return;
                    }
                }
            }
        } catch (error) {
            //show_error("Call API Fail", error);
            const dt = [{MESSAGE: error}];
            show_datagrid_wip_report(dt, idTable);
            console.error('Error during POST request:', error);
            return;
        }

    }
}

async function wip_report_search_by_skuno(skuno, idTable) {
    try {
        const data_input = {
            'IN_DB': in_db,
            'IN_SP': in_sp,
            'IN_EVENT': 'GET_WO_BY_SKU',
            'IN_DATA': "{'CLOSED' : '" + $('#wip_report_select_closed').val() +
                "', 'WO_TYPE' : '" + $('#wip_report_select_wo_type').val().toUpperCase() +
                "', 'SKUNO' : '" + skuno +
                "', 'FACTORY' : '" + in_db +
                "'}"
        }
        wip_report_add_new_table(idTable, skuno);
        const response = await call_api(data_input);
        if (response.Message.substring(0, 2).toUpperCase() == 'OK') {
            const dt_wo = RemoveNull(response.Data);
            if (dt_wo.length > 0) {
                await fnc_search_by_skuno(dt_wo, idTable);
            }
            else {
                const dt = [{ MESSAGE: 'NO DATA' }];
                show_datagrid_wip_report(dt, '#' + idTable);
            }
        }
        else {
            // $('#wip_report_div_table').html("");
            // ttable = '<table  id = "wip_report_show_data" class = "table datatable-basic table-bordered table-striped table-hover"> </table>';
            // $('#wip_report_div_table').html(ttable);
            const dt = [{ MESSAGE: response.Message }];
            show_datagrid_wip_report(dt, '#' + idTable, '')
        }
    }
    catch (error) {
        const dt = [{ MESSAGE: error }];
        show_datagrid_wip_report(dt, '#' + idTable);
        console.error('Error during POST request:', error);
    }
}

async function wip_report_search_all() {
    try {
        const dataInput = {
            'IN_DB': in_db,
            'IN_SP': in_sp,
            'IN_EVENT': 'GET_SKU_TO_SEARCH_ALL',
            'IN_DATA': "{'CLOSED' : '" + $('#wip_report_select_closed').val() +
                "', 'WO_TYPE' : '" + $('#wip_report_select_wo_type').val().toUpperCase() +
                "', 'FACTORY' : '" + in_db +
                "'}"
        }

        const response = await call_api(dataInput);
        if (response.Message.substring(0, 2).toUpperCase() == 'OK') {
            dataSkuno = RemoveNull(response.Data);
            if (dataSkuno.length > 0) {
                let divTable = document.getElementById('wip_report_div_table');
                let h3Element = document.createElement('h3');
                h3Element.textContent = `Total quantity of Skuno: ${dataSkuno.length}`;
                h3Element.classList.add('text-danger');
                divTable.appendChild(h3Element);

                for (let i = 0; i < dataSkuno.length; i++) {
                    const skuno = dataSkuno[i].SKUNO;
                    const newIDTable = `wip_report_table_${skuno.replace('.', '_')}_${i}`;
                    if (sumWO > numberSearch) {
                        sumWO = 0;
                        dataSkuno = dataSkuno.slice(i);
                        break;
                    }
                    // if the table has existed, don't create new table
                    else if (document.getElementById(newIDTable) != undefined || document.getElementById(newIDTable) != null) {
                        continue;
                    }
                    else {
                        await wip_report_search_by_skuno(skuno, newIDTable);
                        sumWO += parseInt(dataSkuno[i].COUNT_WO);
                    }
                }
            }
            else {
                wip_report_add_new_table('wip_report_show_message');
                const dt = [{ MESSAGE: 'NO DATA' }]
                show_datagrid_wip_report(dt, '#wip_report_show_message')
            }
        }
        else {
            wip_report_add_new_table('wip_report_show_message');
            const dt = [{ MESSAGE: response.Message }]
            show_datagrid_wip_report(dt, '#wip_report_show_message')
        }
    } catch (error) {
        show_error("Call API Fail", error);
        console.error('Error during POST request:', error);
    }

}

function wip_report_search_by_wo() {
    try {
        data_input = {
            'IN_DB': in_db,
            'IN_SP': in_sp,
            'IN_EVENT': 'SEARCH_BY_WO',
            'IN_DATA': $('#wip_report_input_wo').val().trim()
        }
        //remove_old_add_new_table('wip_report_div_table','wip_report_show_data');
        call_api(data_input)
            .then(response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK') {
                    var dt = RemoveNull(response.Data);
                    if (dt.length > 0) {
                        $('#wip_report_div_table').html("");
                        ttable = '<table  id = "wip_report_show_data" class = "table datatable-basic table-bordered table-striped table-hover"> </table>';
                        $('#wip_report_div_table').html(ttable);
                        show_datagrid_wip_report(dt, '#wip_report_show_data', script_input)
                    }
                }
                else {
                    $('#wip_report_div_table').html("");
                    ttable = '<table  id = "wip_report_show_data" class = "table datatable-basic table-bordered table-striped table-hover"> </table>';
                    $('#wip_report_div_table').html(ttable);
                    dt = [{ MESSAGE: 'NO DATA' }]
                    show_datagrid_wip_report(dt, '#wip_report_show_data', script_input)
                }
            })
            .catch(error => {
                show_error("Call API Fail", error);
                console.error('Error during POST request:', error);
            });
    }
    catch (error) {
    }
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

async function wip_report_search_detail_station(data) {
    $('#wip_report_form_search').hide();
    $('#wip_report_back').show();
    $('#wip_report_div_table').hide();
    const index = data.split('#');
    const WO = index[0];
    const station = index[1];
    try {
        wip_report_statusRun = false;
        wip_report_blockUI();
        data_input = {
            'IN_DB': in_db,
            'IN_SP': in_sp,
            'IN_EVENT': 'SEARCH_DETAIL_STATION',
            'IN_DATA': "{'WORKORDERNO': '" + WO + "', 'SKUNO' : '" + $('#wip_report_select_skuno').val() + "',  'STATION':'" + station + "', 'CLOSED':'" + $('#wip_report_select_closed').val() + "', 'WO_TYPE' : '" + $('#wip_report_select_wo_type').val().toUpperCase() + "'}"
        }
        const response = await call_api(data_input)
        if (response.Message.substring(0, 2).toUpperCase() == 'OK') {
            const dt = RemoveNull(response.Data);
            if (dt.length > 0) {
                $('#wip_report_div_table_detail').html("");
                ttable = '<table  id = "wip_report_show_data_detail" class = "table datatable-basic datatable-button-init-basic table-bordered table-striped table-hover"> </table>';
                $('#wip_report_div_table_detail').html(ttable);
                show_datagrid_wip_report(dt, '#wip_report_show_data_detail');
                $('#wip_report_show_data_detail').DataTable({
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
                    }
                })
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
            show_error("Error", response.Message);
        }
    }
    catch (error) {
        show_error("Call API Fail", error);
        console.error('Error during POST request:', error);
    }
    finally {
        wip_report_statusRun = true;
        wip_report_UnblockUI();
    }
}

function show_datagrid_wip_report(dt, id_table, script = '') {
    /*-----Begin Add thead-----*/
    thead = '<thead><tr class="bg-primary">';
    $.each(dt[0], function (i, dt_thead) {
        if (i.toUpperCase() == "MESSAGE" || i.toUpperCase() == "ERROR") {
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
        var sysserialno = '';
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
            // else if (key == 'RADIO') {
            //     tbody += '<td class="text-center">' +
            //         '<input type="radio" data-val="' + val_data + '"   data-target="#pe_confirm_mpff_insert_modal" name="pe_confirm_mpff_action_radio" class="styled">' +
            //         '</td>';
            // }
            else if (key.trim().toUpperCase() == 'CHECKBOX') {
                tbody += '<td class="text-center">' +
                    '<input type="checkbox" class="checkbox" data-val="' + val_data + '" name="pe_confirm_mpff_checkbox">' +
                    '</td>';
            }
            else if (key.trim().toUpperCase() == 'SYSSERIALNO') {
                sysserialno = val_data;
                tbody += '<td style="text-align: center;">' +
                    '<a class="btn_menu btn_menu_level2"  data-id="system_status_tracking" data-menu_name="System Status Tracking" data-menu_path="gz_bts/sfc/all_report/system_status_tracking.html"   data-val="' + val_data + '" id="wo_' + val_data + '"   onclick="handleMenuClick(event)"><u>' + val_data + '</u></a>'
                    + '</td>';
            }
            else if (key.trim().toUpperCase() == 'KP_LOCK_STATUS') {
                tbody += '<td style="text-align: center;">' +
                    '<a class="btn_menu btn_menu_level2"  data-id="search_lock_data" data-menu_name="Search Lock Data" data-menu_path="gz_bts/sfc/all_report/search_lock_data.html"   data-val="' + sysserialno + '" id="kp_lock_status_' + val_data + '"   onclick="handleMenuClickLockStatus(event)"><u>' + val_data + '</u></a>'
                    + '</td>';
            }
            else {
                if (val_data != "0" && key.trim().toUpperCase() != 'WORKORDERNO' && key.trim().toUpperCase() != 'TOTAL_QUANTITY' && key.trim().toUpperCase() != 'WO_START_DATE' && key.trim().toUpperCase() != 'CYCLEDAYS' && key.trim().toUpperCase() != 'CLOSE' && key.trim().toUpperCase() != 'ERROR' && key.trim().toUpperCase() != 'MESSAGE'
                    && key.trim().toUpperCase() != 'FACTORYID' && key.trim().toUpperCase() != 'CURRENTEVENT' && key.trim().toUpperCase() != 'PARENTSN' && key.trim().toUpperCase() != 'NEXTEVENT' && key.trim().toUpperCase() != 'COMPLETED' && key.trim().toUpperCase() != 'SHIPPED' && key.trim().toUpperCase() != 'LASTEDITDT' && key.trim().toUpperCase() != 'LASTEDITBY') {
                    var index = wo + '#' + key + '#' + val_data;
                    tbody += '<td style="text-align: center;">' +
                        '<a href="javascript:void(0)" onclick="wip_report_search_detail_station(\'' + index + '\')"  data-val="' + val_data + '" id="wo_' + val_data + '"><u>' + val_data + '</u></a>'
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

function handleMenuClick(event) {
    event.preventDefault();

    // Lấy phần tử thẻ <a> mà người dùng nhấp vào
    var menuItem = event.currentTarget;

    // Lấy giá trị của thuộc tính data-val
    var dataVal = menuItem.getAttribute('data-val');

    // Lấy URL hiện tại
    var currentUrl = window.location.href;

    // Tạo URL mới với tham số data-val

    if (typeof check_sn_to_wip_report === 'function') {
        check_sn_to_wip_report(dataVal);
    }
    else {
        var newUrl = new URL(currentUrl);
        newUrl.searchParams.set('data-val', dataVal);
        // Cập nhật URL mà không chuyển hướng
        history.pushState(null, '', newUrl);
        setTimeout(function () {
            history.pushState(null, '', currentUrl);
        }, 1000);
    }
}

function handleMenuClickLockStatus(event) {
    console.log("test");
    event.preventDefault();

    // Lấy phần tử thẻ <a> mà người dùng nhấp vào
    var menuItem = event.currentTarget;

    // Lấy giá trị của thuộc tính data-val
    var dataVal = menuItem.getAttribute('data-val');

    // Lấy URL hiện tại
    var currentUrl = window.location.href;

    // Tạo URL mới với tham số data-val

    const tab = document.getElementById("menu-search_lock_data");

    if (typeof search_search_lock_data_by_sn === 'function' && tab) {
        search_search_lock_data_by_sn(dataVal);
    }
    else {
        var newUrl = new URL(currentUrl);
        newUrl.searchParams.set('data-val', dataVal);
        // Cập nhật URL mà không chuyển hướng
        history.pushState(null, '', newUrl);
        setTimeout(function () {
            history.pushState(null, '', currentUrl);
        }, 1000);
    }
}

function remove_old_add_new_table(divID, tableID) {
    try {
        // Remove old table
        let divChild = document.getElementById(tableID + '_wrapper');
        let divTable = document.getElementById(divID);
        divTable.removeChild(divChild);

        // ADD NEW TABLE
        var newTable = document.createElement("table");
        newTable.setAttribute('id', tableID);
        newTable.classList.add("table", "datatable-basic", "datatable-button-init-basic", "table-bordered", "table-striped", "table-hover");
        divTable.appendChild(newTable);
    }
    catch (error) {
    }
}

function wip_report_blockUI(message = 'Waiting get data...') {
    $('#wip_report_btn_excel').hide();
    // Disable scrolling on body
    document.body.style.overflow = 'hidden';

    var loader = document.getElementById('wip_report_main_form');
    $(loader).block({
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

function wip_report_UnblockUI() {
    // Re-enable scrolling
    document.body.style.overflow = 'auto';

    var loader = document.getElementById('wip_report_main_form');
    var interval = setInterval(function () {
        if (wip_report_statusRun === true) {
            clearInterval(interval);
            $(loader).unblock();
        }
    }, 100);
}

function checkScrollPosition(options = {}) {
    const {
        threshold = 98,
        debounceTime = 100
    } = options;

    let timeout;

    return function () {
        clearTimeout(timeout);

        timeout = setTimeout(async () => {
            // Check if user has scrolled to bottom
            const isAtBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2; // -2 pixels tolerance

            // Alternative percentage-based approach
            const scrollPosition = window.scrollY;
            const totalHeight = document.documentElement.scrollHeight;
            const viewportHeight = window.innerHeight;
            const scrollPercentage = (scrollPosition / (totalHeight - viewportHeight)) * 100;

            if ((isAtBottom || scrollPercentage >= threshold) && dataSkuno.length > 0 && document.getElementById('wip_report_div_table').style.display != 'none') {
                wip_report_statusRun = false;
                wip_report_blockUI();
                for (let i = 0; i < dataSkuno.length; i++) {
                    const skuno = dataSkuno[i].SKUNO;
                    const newIDTable = `wip_report_table_${skuno.replace('.', '_')}_${i}`;
                    if (sumWO > numberSearch) {
                        sumWO = 0;
                        dataSkuno = dataSkuno.slice(i);
                        break;
                    }
                    // if the table has existed, don't create new table
                    else if (document.getElementById(newIDTable) != null || document.getElementById(newIDTable) != undefined) {
                        continue;
                    }
                    else {
                        await wip_report_search_by_skuno(skuno, newIDTable);
                        sumWO += parseInt(dataSkuno[i].COUNT_WO || 0);
                    }                    
                }

                // wip_report_statusRun = true;
                // wip_report_UnblockUI();
                wip_report_unblock_ui();
            }
        }, debounceTime);
    }
}

// Update event listener with higher threshold
window.addEventListener('scroll', checkScrollPosition({
    threshold: 98,  // Increased threshold
    debounceTime: 100
}));

function wip_report_cut_wo(dt) {
    let arrResult = [];
    let count = 10;
    let arrTemp = [];
    for (let i = 0; i < dt.length; i++) {
        arrTemp.push(dt[i]);
        if (i / count == 3) {
            arrResult.push(arrTemp);
            count += 10
            arrTemp = [];
        }
        else if (i == dt.length - 1) {
            arrResult.push(arrTemp)
        }
    }
    return arrResult;
}

function wip_report_add_new_table(newID, titleTable = '') {
    let divTable = document.getElementById('wip_report_div_table');

    let newDiv = document.createElement('div');
    newDiv.classList.add('table-responsive')
    divTable.appendChild(newDiv)

    let newBr = document.createElement('br');
    let newP = document.createElement('p');
    newP.textContent = 'Skuno: ' + titleTable;
    newP.classList.add('text-bold');
    let newTable = document.createElement('table');
    newTable.id = newID;
    newTable.classList.add('table', 'datatable-basic', 'table-bordered', 'table-striped', 'table-hover');

    newDiv.appendChild(newBr);
    newDiv.appendChild(newP);
    newDiv.appendChild(newTable);
}

function wip_report_unblock_ui(){
    document.body.style.overflow = 'auto';
    let loader = document.getElementById('wip_report_main_form');
    $(loader).unblock();
    $('#wip_report_btn_excel').show();
}