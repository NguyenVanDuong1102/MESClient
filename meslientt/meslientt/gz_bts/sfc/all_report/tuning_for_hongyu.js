let in_db = sessionStorage.getItem("DB_NAME");
let in_sp = 'AP.TUNING_FOR_HONGYU';
let input_sn = '';
let start_date = '';
let end_date = '';
let checkbox_HUG = 0;
let tuning_for_hongyu_statusRun = true;

$(function () {
    $('#tuning_for_hongyu-function-name').html(function_name);
    $('#tuning_for_hongyu_btnSearch').click(function () {
        input_sn = $("#tuning_for_hongyu_txtSN").val().trim();
        start_date = document.getElementById('tuning_for_hongyu_txtDateFrom').value;
        end_date = document.getElementById('tuning_for_hongyu_txtDateTo').value;
        tuning_for_hongyu_search_data(input_sn, start_date, end_date);
    });
    $("#tuning_for_hongyu_txtSN").on('input', function () {
        let sn = $("#tuning_for_hongyu_txtSN").val().trim();
        $("#tuning_for_hongyu_txtSN").val(sn.replace(/[^\w\s]/gi, ''));
    });
});

function tuning_for_hongyu_blockUI() {
    let loader = document.getElementById('tuning_for_hongyu_mainForm');
    $(loader).block({
        message: '<i class="icon-spinner9 spinner"></i>',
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

function tuning_for_hongyu_UnblockUI() {
    let loader = document.getElementById('tuning_for_hongyu_mainForm');
    let interval = setInterval(function () {
        if (tuning_for_hongyu_statusRun === true) {
            clearInterval(interval);
            $(loader).unblock();
        }
    }, 100);
}

async function tuning_for_hongyu_search_data(input_sn, start_date, end_date) {
    let checkbox = document.getElementById("tuning_for_hongyu_cb_HUG");
    checkbox_HUG = checkbox.checked ? 1 : 0;
    let ship_date = document.getElementById('tuning_for_hongyu_txtShipDate').value;
    let data_input = {
        'IN_DB': in_db,
        'IN_SP': in_sp,
        'IN_EVENT': 'FIND_DATA',
        'IN_DATA': `{'SN':'${input_sn}', 'TO_HUG':'${checkbox_HUG}', 'START_DATE':'${start_date}', 'END_DATE':'${end_date}','SHIP_DATE':'${ship_date}'}`
    };
    tuning_for_hongyu_statusRun = false;
    tuning_for_hongyu_blockUI();
    try {
        let response = await call_api(data_input);
        if (response.Message.startsWith('OK') && response.Code === '1') {
            let dt = RemoveNull(response.Data);
            if (dt.length <= 0) {
                dt = [{ 'MESSAGE': 'Khong tim thay du lieu!' }];
            }
            tuning_for_hongyu_remove_old_add_new_table('tuning_for_hongyu_div_table', 'tuning_for_hongyu_show_data');
            show_datagrid(dt, '#tuning_for_hongyu_show_data', '');
            $('#tuning_for_hongyu_show_data')
                .on('init.dt', function () {
                    $('#tuning_for_hongyu_div_table').unblock();
                }).DataTable({
                    autoWidth: false,
                    dom: '<"datatable-header"fBl><"datatable-scroll-wrap"t><"datatable-footer"ip>',
                    language: {
                        search: '<span>Filter:</span> _INPUT_',
                        lengthMenu: '<span>Show:</span> _MENU_',
                        paginate: { 'first': 'First', 'last': 'Last', 'next': '&rarr;', 'previous': '&larr;' }
                    },
                    scrollY: 800,
                    scrollX: 300,
                    scrollCollapse: true,
                    destroy: true,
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
            $('input[type=search]').attr('placeholder', 'Type to filter...');
            $('.dataTables_length select').select2({
                minimumResultsForSearch: Infinity,
                width: 'auto'
            });
        } else {
            swal({
                title: "SP: AP.tuning_for_hongyu Response Fail",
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
        console.error('Error during POST request:', error);
    } finally {
        tuning_for_hongyu_statusRun = true;
        tuning_for_hongyu_UnblockUI();
    }
}

function tuning_for_hongyu_remove_old_add_new_table(divID, tableID) {
    try {
        let divChild = document.getElementById(tableID + '_wrapper');
        let divTable = document.getElementById(divID);
        divTable.removeChild(divChild);

        let newTable = document.createElement("table");
        newTable.id = tableID;
        newTable.classList.add("table", "table-bordered");
        divTable.appendChild(newTable);
    } catch (error) {
        console.error('Error in remove and add new table:', error);
    }
}
