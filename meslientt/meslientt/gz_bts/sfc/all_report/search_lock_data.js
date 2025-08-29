let in_db = sessionStorage.getItem("DB_NAME");
let in_sp = "AP.SEARCH_LOCK_DATA";
let script_input = '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
	'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
	'<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
	'<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
	'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
	'<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';
var textAreaInsert = document.getElementById('search_lock_data_textarea_message_i')
var textAreaUpdate = document.getElementById('search_lock_data_textarea_message')
let statusRun = true;
const tableData = '#search_lock_data_show_data'; 
const btnSearch = $('#search_lock_data_btn_search');
const searchWorkorderno = $('#search_lock_data_search_workorderno');
const searchSkuno = $('#search_lock_data_select_skuno');
const searchSOPName = $('#search_lock_data_search_sop_name');
const searchStation = $('#search_lock_data_search_station');
const searchLineName = $('#search_lock_data_search_line_name');
const searchLockTimeFrom = $('#search_lock_data_search_lock_time_from');
const searchStatus = $('#search_lock_data_search_status');
const searchReason = $('#search_lock_data_search_reason');
const searchLockBy = $('#search_lock_data_search_lock_by');
const searchUnlockBy = $('#search_lock_data_search_unlockby');
const searchDepartment = $('#search_lock_data_search_department');
const searchSysserialno = $('#search_lock_data_search_sysserialno');
const searchLockTimeTo = $('#search_lock_data_search_lock_time_to');
const searchIPUnlock = $('#search_lock_data_search_ip_unlock');

$(document).ready(function () {
    $('#search_lock_data_function_name').html(function_name);
    init();
});

async function init() {
    var dataVal = getParameterByName('data-val');
    console.log(dataVal);
    await search_lock_data_get_skuno();
    if(dataVal === '' || dataVal === null){
        await search_search_lock_data();
    }
    else{
        await search_search_lock_data_by_sn(dataVal);
    }
}

btnSearch.click(function(){
	search_search_lock_data();
})

function getParameterByName(name) {
    var url = window.location.href;
    name = name.replace(/[\[\]]/g, '\\$&');
    var regex = new RegExp('[?&]' + name + '(=([^&#]*)|&|#|$)');
    var results = regex.exec(url);
    if (!results) return null;
    if (!results[2]) return '';
    return decodeURIComponent(results[2].replace(/\+/g, ' '));
}

async function search_search_lock_data() {
    let regex = /[^a-zA-Z0-9\s,.()\/\\]/;

    if (regex.test(searchSysserialno.val().trim())) {
        show_error("Message", "Sysserialno invalid!");
        searchSysserialno.select();
        return;
    }

    if (regex.test(searchSkuno.val().trim())) {
        show_error("Message", "Skuno invalid!");
        searchSkuno.select();
        return;
    }

    if (regex.test(searchWorkorderno.val().trim())) {
        show_error("Message", "Workorderno invalid!");
        searchWorkorderno.select();
        return;
    }

    if (regex.test(searchStation.val().trim())) {
        show_error("Message", "Station invalid!");
        searchStation.select();
        return;
    }

    if (regex.test(searchLockBy.val().trim())) {
        show_error("Message", "Lockby invalid!");
        searchLockBy.select();
        return;
    }

    if (regex.test(searchUnlockBy.val().trim())) {
        show_error("Message", "UnLockby invalid!");
        searchUnlockBy.select();
        return;
    }

    if (regex.test(searchIPUnlock.val().trim())) {
        show_error("Message", "IP unlock invalid!");
        searchIPUnlock.select();
        return;
    }

    const loaderElements = $('#search_lock_data_form');
    let data_input = {
        'IN_DB': in_db,
        'IN_SP': in_sp,
        'IN_EVENT': 'SEARCH',
        'IN_DATA': JSON.stringify({
            "SKUNO": searchSkuno.val().trim(),
            "SYSSERIALNO": searchSysserialno.val().trim(),
            "WORKORDERNO": searchWorkorderno.val().trim(),
            "STATION": searchStation.val().trim(),
            "STATUS": searchStatus.val().trim(),
            "REASON": searchReason.val().trim(),
            "LOCKBY": searchLockBy.val().trim(),
            "UNLOCKBY": searchUnlockBy.val().trim(),
            "DEPARTMENT": searchDepartment.val().trim(),
            "IPUNLOCK": searchIPUnlock.val().trim(),
            "LOCK_TIME_FROM": search_lock_data_format_date('search_lock_data_search_lock_time_from'),
            "LOCK_TIME_TO": search_lock_data_format_date('search_lock_data_search_lock_time_to')
        })
    };

    statusRun = false;
    search_lock_data_blockUI(loaderElements);
    try {
        let response = await call_api(data_input);

        if (response.Message.substring(0, 2).toUpperCase() === 'OK' && response.Code === '1') {
            let dt = RemoveNull(response.Data);
            create_total_table_head();
            $(tableData)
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
                    data: dt,
                    columns: [
                        { data: 'NO' },
                        { data: 'SYSSERIALNO' },
                        { data: 'SKUNO' },
                        { data: 'WORKORDERNO' },
                        { data: 'STATUS' },
                        { data: 'STATION' },
                        { data: 'NOTE' },
                        { data: 'LOCKBY' },
                        { data: 'LOCKDATE' },
                        { data: 'UNLOCKBY' },
                        { data: 'UNLOCKDATE' },
                        { data: 'DEPT' },
                        { data: 'IP_UNLOCK' },
                        { data: 'REASON_UNLOCK' }],
                    columnDefs: [
                        {
                            targets: 4,
                            render: function (data) {
                                if (data === undefined || data === null || data === '') {
                                    return '<td></td>';
                                }
                                else {
                                    if (data === 'Unlocked') {
                                        return '<b class="text-success">' + data + '</b>';
                                    }
                                    else {
                                        return '<b class="text-danger">' + data + '</b>';
                                    }
                                }
                            }
                        }
                    ],
                    order: {
                        data: 'NO',
                        dir: 'asc'
                    }
                });
            $('input[type=search]').attr('placeholder', 'Type to filter...');
            $('.dataTables_length select').select2({
                minimumResultsForSearch: Infinity,
                width: 'auto'
            });
        } else {
            swal({
                title: "Call API Fail",
                text: response.Message,
                confirmButtonColor: "#EF5350",
                type: "error"
            });
        }
    } catch (error) {
        swal({
            title: "Call API Fail",
            text: error,
            confirmButtonColor: "#EF5350",
            type: "error"
        });
        console.error('Error during API call:', error);
    } finally {
        statusRun = true;
        search_lock_data_UnblockUI(loaderElements);
    }
}

async function search_search_lock_data_by_sn(strSN) {
    const loaderElements = $('#search_lock_data_form');
    let data_input = {
        'IN_DB': in_db,
        'IN_SP': in_sp,
        'IN_EVENT': 'SEARCH',
        'IN_DATA': JSON.stringify({
            "SYSSERIALNO": strSN,
            "STATUS": searchStatus.val().trim()
        })
    };

    statusRun = false;
    search_lock_data_blockUI(loaderElements);

    try {
        let response = await call_api(data_input);

        if (response.Message.substring(0, 2).toUpperCase() === 'OK' && response.Code === '1') {
            let dt = RemoveNull(response.Data);
            create_total_table_head();
            $(tableData)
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
                    data: dt,
                    columns: [
                        { data: 'NO' },
                        { data: 'SYSSERIALNO' },
                        { data: 'SKUNO' },
                        { data: 'WORKORDERNO' },
                        { data: 'STATUS' },
                        { data: 'STATION' },
                        { data: 'NOTE' },
                        { data: 'LOCKBY' },
                        { data: 'LOCKDATE' },
                        { data: 'UNLOCKBY' },
                        { data: 'UNLOCKDATE' },
                        { data: 'DEPT' },
                        { data: 'IP_UNLOCK' },
                        { data: 'REASON_UNLOCK' }],
                    columnDefs: [
                        {
                            targets: 4,
                            render: function (data) {
                                if (data === undefined || data === null || data === '') {
                                    return '<td></td>';
                                }
                                else {
                                    if (data === 'Unlocked') {
                                        return '<b class="text-success">' + data + '</b>';
                                    }
                                    else {
                                        return '<b class="text-danger">' + data + '</b>';
                                    }
                                }
                            }
                        }
                    ],
                    order: {
                        data: 'NO',
                        dir: 'asc'
                    }
                });
            $('input[type=search]').attr('placeholder', 'Type to filter...');
            $('.dataTables_length select').select2({
                minimumResultsForSearch: Infinity,
                width: 'auto'
            });
        } else {
            swal({
                title: "Call API Fail",
                text: response.Message,
                confirmButtonColor: "#EF5350",
                type: "error"
            });
        }
    } catch (error) {
        swal({
            title: "Call API Fail",
            text: error,
            confirmButtonColor: "#EF5350",
            type: "error"
        });
        console.error('Error during API call:', error);
    } finally {
        statusRun = true;
        search_lock_data_UnblockUI(loaderElements);
    }
}

async function search_lock_data_get_skuno() {
	data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'GET_SKUNO',
		'IN_DATA': 'NO_NEED'
	}
    try {
        const response = await call_api(data_input);
        if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
            var dt = RemoveNull(response.Data);
            if (dt.length > 0) {
                const selectElement = document.getElementById('search_lock_data_select_skuno');
                selectElement.innerHTML = '';
                const defaultOption = document.createElement('option');
                defaultOption.text = 'ALL';
                selectElement.add(defaultOption);
                dt.forEach(item => {
                    const option = document.createElement('option');
                    option.value = item.SKUNO; 
                    option.text = item.SKUNO; 
                    selectElement.add(option);
                });
            }
        }
    } catch (error) {
        console.error('Error during POST request:', error);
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


function show_success(titile, text, reload = true) {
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

function search_lock_data_blockUI(loaderElements) {
    $(loaderElements).block({
        message: '<i class="icon-spinner6 spinner" style="font-size: 40px"></i>',
        overlayCSS: {
            backgroundColor: '#1B2024',
            opacity: 0.15,
            cursor: 'wait'
        },
        css: {
            border: 0,
            padding: 0,
            backgroundColor: 'none',
            color: '#374a58',
        }
    });
}

function search_lock_data_UnblockUI(loaderElements) {
    return new Promise((resolve) => {
        const interval = setInterval(() => {
            if (statusRun === true) {
                clearInterval(interval);
                $(loaderElements).unblock();
                resolve(); 
            }
        }, 100);
    });
}

const create_total_table_head = function () {
    search_lock_data_remove_old_add_new_table('search_lock_data_div_table', 'search_lock_data_show_data');
    const headers = ['NO', 'SYSSERIALNO', 'SKUNO', 'WORKORDERNO', 'STATUS', 'STATION', 'REASON', 'LOCKBY', 'LOCKDATE', 'UNLOCKBY', 'UNLOCKDATE', 'DEPT', 'IP_UNLOCK', 'REASON_UNLOCK'];
    let table = document.getElementById('search_lock_data_show_data');
    let thead = document.createElement('thead');
    let tr = document.createElement('tr');
    tr.classList.add('bg-primary');

    headers.forEach(header => {
        const th = document.createElement('th');
        th.textContent = header;
        tr.appendChild(th);
    });

    thead.appendChild(tr);
    table.appendChild(thead);
};

function search_lock_data_remove_old_add_new_table(divID, tableID) {
    try {
        // Remove old table
        let divChild = document.getElementById(tableID + '_wrapper');
        let divTable = document.getElementById(divID);
        divTable.removeChild(divChild);

        // ADD NEW TABLE
        var newTable = document.createElement("table");
        newTable.setAttribute('id', tableID);
        newTable.classList.add("table", "table-bordered");
        divTable.appendChild(newTable);
    }
    catch (error) {
    }
}

function search_lock_data_format_date(input_date) {
    const datetimeInput = document.getElementById(input_date).value;
    const date = new Date(datetimeInput);

    if (!isNaN(date.getTime())) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        const seconds = String(date.getSeconds()).padStart(2, '0');

        const formattedDate = `${year}/${month}/${day} ${hours}:${minutes}:${seconds}`;
        return formattedDate;
    } else {
        return '';
    }
}