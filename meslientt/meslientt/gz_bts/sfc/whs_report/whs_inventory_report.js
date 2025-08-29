let in_db = sessionStorage.getItem("DB_NAME");
let in_sp = "AP.WHS_INVENTORY_REPORT";
let functionId;
const now = new Date();
const day = String(now.getDate()).padStart(2, '0');
const month = String(now.getMonth() + 1).padStart(2, '0');
const year = now.getFullYear();
const date = year + '-' + month + '-' + day;
const totalTableHead = '<thead><tr class="bg-primary"><th>STT_TOTAL</th><th>PALLET_NO</th><th>LOCATION</th></tr></thead>';
const missingTableHead = '<thead><tr class="bg-primary"><th>STT_MISSING</th><th>PALLET_NO</th><th>SKUNO</th><th>STATION</th><th>LOCATION</th></tr></thead>';
const scannedTableHead = '<thead><tr class="bg-primary"><th>STT_SCANNED</th><th>PALLET_NO</th><th>QTY</th><th>SKUNO</th><th>LOCATION</th><th>DATETIME</th></tr></thead>';
const allLocationTableHead = '<thead><tr class="bg-primary"><th>STT</th><th>RACKID</th><th>LOCATION</th><th>MAXQTY</th><th>DESCRIPTION</th><th>DATA1</th><th>DATA2</th></tr></thead>';
const statisticsTableHead = '<thead><tr class="bg-primary"><th>STT</th><th>TOTAL</th><th>MISSING</th><th>SCANNED</th><th>DATETIME</th><th>STATUS</th></tr></thead>';
let objDisplay = {
    'search': 'none',
    'all_location': 'none',
    'statistics': 'none'
};
$(function () {
    functionId = create_uuid();
    let elements = document.getElementsByClassName('whs-inventory-report');
    for (let i = 0; i < elements.length; i++) {
        let oldId = elements[i].getAttribute('id');
        elements[i].setAttribute('id', functionId + '-' + oldId);
    }

    // Add oninput event for requried input tags
    let inputElements = document.getElementsByTagName('input');
    for (let i = 0; i < inputElements.length; i++) {
        if (inputElements[i].id.includes(functionId)) {
            inputElements[i].setAttribute("oninput", "validate_input('" + functionId + "')");
        }
    }

    $("#" + functionId + '-function_name').html(function_name);
    $("#" + functionId + '-input_date').val(date);    

    // Default setup for datatable
    $.extend($.fn.dataTable.defaults, {
        autoWidth: false,
        dom: '<"datatable-header"fBl><"datatable-scroll-wrap"t><"datatable-footer"ip>',
        language: {
            search: '<span>Filter:</span> _INPUT_',
            lengthMenu: '<span>Show:</span> _MENU_',
            paginate: { 'first': 'First', 'last': 'Last', 'next': '&rarr;', 'previous': '&larr;' }
        },
        scrollY: 450,
        scrollCollapse: true,
    });

    //#region Handle event
    $("#" + functionId + '-btn_search').click(async function () {
        show_div_whs_inventory_report(objDisplay, ['search']);
        await search_total_whs_inventory_report();
        await search_missing_whs_inventory_report();
        await search_scanned_whs_inventory_report();
    });
    $("#" + functionId + '-btn_all_location').click(function () {
        show_div_whs_inventory_report(objDisplay, ['all_location']);
        search_all_location_whs_inventory_report();
    });

    $("#" + functionId + '-btn_inventory').click(async function () {
        show_div_whs_inventory_report(objDisplay, ['search'])
        await search_total_whs_inventory_report(true);
        await search_missing_whs_inventory_report(true);
        await search_scanned_whs_inventory_report(true);
    });

    $("#" + functionId + '-btn_finish').click(async function () {
        show_div_whs_inventory_report(objDisplay, ['search'])
        await finish_whs_inventory_report();
    });

    $("#" + functionId + '-btn_reset').click(async function () {
        show_div_whs_inventory_report(objDisplay, ['search'])
        await search_total_whs_inventory_report(true);
        await search_missing_whs_inventory_report(true);
        await search_scanned_whs_inventory_report(true);
    });

    $("#" + functionId + '-btn_statistics').click(async function () {
        show_div_whs_inventory_report(objDisplay, ['statistics']);
        await statistics_whs_inventory_report();
    });

    $("#" + functionId + '-btn_setup').click(async function () {
        show_div_whs_inventory_report(objDisplay, ['all_location']);
        await setup_whs_inventory_report();
    });
    //#endregion --Handle event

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

function create_uuid() {
    var tempUrl = URL.createObjectURL(new Blob());
    var uuid = tempUrl.toString();
    URL.revokeObjectURL(tempUrl);
    return uuid.substr(uuid.lastIndexOf("/") + 1);
}

function validate_input(menuCode) {   
    let input = document.getElementsByTagName('input');
    for (let i = 0; i < input.length; i++) {
        if (input[i].id.includes(menuCode)) {
            if (/[\\'"\t]/gi.test(input[i].value)) {
                input[i].value = input[i].value.replace(/[\\'"\t]/gi, '');
                show_warning("Warning", "Don't input special character");
                break;
            }
        }
    }
}

function add_table_whs_inventory_report(divID, tableID, thead) {
    try {
        // Remove old table
        let divChild = document.getElementById(tableID + '_wrapper');
        let divTable = document.getElementById(divID);
        divTable.removeChild(divChild);

        // ADD NEW TABLE
        let newTable = document.createElement("table");
        newTable.setAttribute('id', tableID);
        newTable.classList.add("table", "table-bordered", "whs-inventory-report");
        divTable.appendChild(newTable);
        $('#' + tableID).html(thead);
    }
    catch (error) {
    }
}

function show_div_whs_inventory_report(obj, key) {
    let divSearch = document.getElementById(functionId + '-div_search');
    let divAllLocation = document.getElementById(functionId + '-div_all_location');
    let divStatistic = document.getElementById(functionId + '-div_statistics');
    Object.keys(obj).forEach(k => {
        obj[k] = 'none';
    })
    for (let i = 0; i < key.length; i++) {
        obj[key[i]] = 'block';
    }
    divSearch.style.display = obj.search;
    divAllLocation.style.display = obj.all_location;
    divStatistic.style.display = obj.statistics;
}

//#region Search event
async function search_total_whs_inventory_report(allInventory = false) {
    let data_input = {
        "IN_DB": in_db,
        "IN_SP": in_sp,
        "IN_EVENT": "SEARCH",
        "IN_DATA": "{ 'ACTION': 'SEARCH_TOTAL'" +
            ",'LOCATION': '" + $("#" + functionId + "-input_location").val().trim() +
            "', 'ALL': '" + allInventory +
            "', 'LANGUAGE': '" + sessionStorage.getItem('LANGUAGE') + 
            "'}"
    };
    $('#' + functionId + '-div_table_total').block({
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
                let dataTotal = response.Data;
                add_table_whs_inventory_report(functionId + '-div_table_total', functionId + '-table_total', totalTableHead)
                $('#' + functionId + '-table_total')
                    // .on('draw.dt', function(){
                    //     console.log('loading');
                    // })
                    .on('init.dt', function () {
                        $('#' + functionId + '-div_table_total').unblock();
                    })
                    .DataTable({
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
                        data: dataTotal,
                        columns: [
                            { data: 'STT_TOTAL' },
                            { data: 'PALLET_NO' },
                            { data: 'LOCATION' }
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
                $('#' + functionId + '-div_table_total').unblock();
                show_error("Error", response.Message);
            }
        })
        .catch(error => {
            $('#' + functionId + '-div_table_total').unblock();
            show_error("Error", error);
            console.error(error);
        })
}

async function search_missing_whs_inventory_report(allInventory = false) {
    let data_input = {
        "IN_DB": in_db,
        "IN_SP": in_sp,
        "IN_EVENT": "SEARCH",
        "IN_DATA": "{ 'ACTION': 'SEARCH_MISSING'" +
            ",'LOCATION': '" + $("#" + functionId + "-input_location").val().trim() +
            "', 'ALL': '" + allInventory +
            "', 'LANGUAGE': '" + sessionStorage.getItem('LANGUAGE') + 
            "'}"
    };
    $('#' + functionId + '-div_table_missing').block({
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
                let dataMissing = response.Data;
                add_table_whs_inventory_report(functionId + '-div_table_missing', functionId + '-table_missing', missingTableHead)
                $('#' + functionId + '-table_missing')
                    .on('init.dt', function () {
                        $('#' + functionId + '-div_table_missing').unblock()
                    })
                    .DataTable({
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
                        data: dataMissing,
                        columns: [
                            { data: 'STT_MISSING' },
                            { data: 'PALLET_NO' },
                            { data: 'SKUNO' },
                            { data: 'STATION' },
                            { data: 'LOCATION' }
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
                $('#' + functionId + '-div_table_missing').unblock()
                show_error("Error", response.Message);
            }
        })
        .catch(error => {
            $('#' + functionId + '-div_table_missing').unblock()
            show_error("Error", error);
            console.error(error);
        })
}

async function search_scanned_whs_inventory_report(allInventory = false) {
    let data_input = {
        "IN_DB": in_db,
        "IN_SP": in_sp,
        "IN_EVENT": "SEARCH",
        "IN_DATA": "{ 'ACTION': 'SEARCH_SCANNED'" +
            ",'LOCATION': '" + $("#" + functionId + "-input_location").val().trim() +
            "', 'ALL': '" + allInventory +
            "', 'LANGUAGE': '" + sessionStorage.getItem('LANGUAGE') + 
            "'}"
    };
    $('#' + functionId + '-div_table_scanned').block({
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
                let dataScanned = response.Data;
                add_table_whs_inventory_report(functionId + '-div_table_scanned', functionId + '-table_scanned', scannedTableHead)
                $('#' + functionId + '-table_scanned')
                    .on('init.dt', function () {
                        $('#' + functionId + '-div_table_scanned').unblock();
                    })
                    .DataTable({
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
                        data: dataScanned,
                        columns: [
                            { data: 'STT_SCANNED' },
                            { data: 'PALLET_NO' },
                            { data: 'QTY' },
                            { data: 'SKUNO' },
                            { data: 'LOCATION' },
                            { data: 'DATETIME' }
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
                $('#' + functionId + '-div_table_scanned').unblock();
                show_error("Error", response.Message);
            }
        })
        .catch(error => {
            $('#' + functionId + '-div_table_scanned').unblock();
            show_error("Error", error);
            console.error(error);
        })
}

function search_all_location_whs_inventory_report() {
    let data_input = {
        "IN_DB": in_db,
        "IN_SP": in_sp,
        "IN_EVENT": "SEARCH",
        "IN_DATA": "{ 'ACTION': 'SEARCH_ALL_LOCATION'" +
            ", 'LANGUAGE': '" + sessionStorage.getItem('LANGUAGE') + 
            "'}"
    };
    $('#' + functionId + '-div_table_all_location').block({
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
                let dataAllLocation = RemoveNull(response.Data);
                add_table_whs_inventory_report(functionId + '-div_table_all_location', functionId + '-table_all_location', allLocationTableHead)
                $('#' + functionId + '-table_all_location')
                    .on('init.dt', function () {
                        $('#' + functionId + '-div_table_all_location').unblock();
                    })
                    .DataTable({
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
                        data: dataAllLocation,
                        columns: [
                            { data: 'STT' },
                            { data: 'RACKID' },
                            { data: 'LOCATION' },
                            { data: 'MAXQTY' },
                            { data: 'DESCRIPTION' },
                            { data: 'DATA1' },
                            { data: 'DATA2' }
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
                $('#' + functionId + '-div_table_all_location').unblock();
                show_error("Error", response.Message);
            }
        })
        .catch(error => {
            $('#' + functionId + '-div_table_all_location').unblock();
            show_error("Error", error);
            console.error(error);
        })
}

async function statistics_whs_inventory_report() {
    let data_input = {
        "IN_DB": in_db,
        "IN_SP": in_sp,
        "IN_EVENT": "SEARCH",
        "IN_DATA": "{ 'ACTION': 'SEARCH_STATISTICS'" +
            "', 'LANGUAGE': '" + sessionStorage.getItem('LANGUAGE') + 
            "'}"
    };
    $('#' + functionId + '-div_table_statistics').block({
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
                let dataStatistics = RemoveNull(response.Data);
                add_table_whs_inventory_report(functionId + '-div_table_statistics', functionId + '-table_statistics', statisticsTableHead);
                $('#' + functionId + '-table_statistics')
                    .on('init.dt', function () {
                        $('#' + functionId + '-div_table_statistics').unblock();
                    })
                    .DataTable({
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
                        data: dataStatistics,
                        columns: [
                            { data: 'STT' },
                            { data: 'TOTAL' },
                            { data: 'MISSING' },
                            { data: 'SCANNED' },
                            { data: 'DATETIME' },
                            { data: 'STATUS' }
                        ],
                        order: {
                            data: 'STT',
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
                $('#' + functionId + '-div_table_statistics').unblock();
                show_error("Error", response.Message);
            }
        })
        .catch(error => {
            $('#' + functionId + '-div_table_statistics').unblock();
            show_error("Error", error);
            console.error(error);
        })
}
//#endregion --Search event

//#region  Other events
async function finish_whs_inventory_report() {
    let data_input = {
        "IN_DB": in_db,
        "IN_SP": in_sp,
        "IN_EVENT": "FINISH",
        "IN_DATA": "{}"
    };
    $('#' + functionId + '-div_load').block({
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
                $('#' + functionId + '-div_load').unblock();
                show_success('Message', 'Finish inventory successfully!');
                search_total_whs_inventory_report(true);
                search_missing_whs_inventory_report(true);
                search_scanned_whs_inventory_report(true);
            }
            else {
                $('#' + functionId + '-div_load').unblock()
                show_error("Error", response.Message);
            }
        })
        .catch(error => {
            $('#' + functionId + '-div_load').unblock()
            show_error("Error", error);
            console.error(error);
        })
}

async function setup_whs_inventory_report() {
    if ($('#' + functionId + '-input_new_location').val().trim() == '') {
        $('#' + functionId + '-input_new_location').focus();
        show_warning("Warning", "Please input new location!");        
    }
    else {
        let data_input = {
            "IN_DB": in_db,
            "IN_SP": in_sp,
            "IN_EVENT": "SETUP",
            "IN_DATA": "{ 'NEW_LOCATION': '" + $('#' + functionId + '-input_new_location').val().trim() +
                "', 'EMP_NO': '" + sessionStorage.getItem('EMP_NO') +
                "', 'IP_CLIENT': '" + sessionStorage.getItem('IP_CLIENT') +
                "', 'LANGUAGE': '" + sessionStorage.getItem('LANGUAGE') + 
                "'}"
        };
        $('#' + functionId + '-div_load').block({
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
                    $('#' + functionId + '-div_load').unblock();
                    show_success("Message", "Setup new location successfully!");
                    search_all_location_whs_inventory_report();
                }
                else {
                    $('#' + functionId + '-div_load').unblock();
                    show_error("Error", response.Message);
                }
            })
            .catch(error => {
                $('#' + functionId + '-div_load').unblock();
                show_error("Error", error);
                console.error(error);
            })
    }
}
//#endregion --Other events

//#region Show notification using sweet alert
function show_error(titile, text) {
    swal({
        title: titile,
        text: text,
        confirmButtonColor: "#EF5350",
        type: "error",
    })
}

function show_success(titile, text, reload = false) {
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

function show_warning(titile, text) {
    swal({
        title: titile,
        text: text,
        type: "warning",
        confirmButtonColor: "#2196F3",
    });
}
//#endregion --Show notification using sweet alert