const in_db = sessionStorage.getItem('DB_NAME');
const in_sp = "MES1.WO_TR_CHECKOUT_SUMMARY";
const ipClient = sessionStorage.getItem('IP_CLIENT');
const empNo = sessionStorage.getItem('EMP_NO');
let functionId;

let script_input = '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';


class Notification_serchdata {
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

function kit_solder_stir_reset_data_table() {
    $('#trsn_detail_report_div_data_table').html('<table id="trsn_detail_report_data_table" class="table datatable-basic datatable-button-init-basic table-bordered table-striped table-hover"></table>');
}

class Search_data extends Notification_serchdata {
    create_uuid() {
        var tempUrl = URL.createObjectURL(new Blob());
        var uuid = tempUrl.toString();
        URL.revokeObjectURL(tempUrl);
        return uuid.substr(uuid.lastIndexOf("/") + 1);
    }

    search_data(_line, _wo, _dateFrom, _dateTo) {
        var bu;
        if(in_db.includes('GZ') || in_db.includes('TEST')){
            bu = 'BTS-VN';
        }
        else{
            bu = 'BTS-HU';
        }
        let data_input = {
            "IN_DB": in_db,
            "IN_SP": in_sp,
            "IN_EVENT": bu,
            "IN_DATA": "{'LINE': '" + _line + "'," +
                "'WO': '" + _wo + "'," +
                "'START_TIME': '" + _dateFrom.replace(/\//g, '-') + "'," +
                "'END_TIME': '" + _dateTo.replace(/\//g, '-') + "'" +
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
        console.log('DATA_INPUT' + JSON.stringify(data_input, null, 2));
        call_api(data_input)
            .then(response => {
                console.log(JSON.stringify(response, null, 2))
                if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                    let data = RemoveNull(response.Data);
                    if (data.length > 0) {
                        kit_solder_stir_reset_data_table();
                        $('#' + functionId + '-div_father').unblock();
                        show_datagrid(data, '#trsn_detail_report_data_table', script_input);
                    }
                    else{
                        kit_solder_stir_reset_data_table();
                        $('#' + functionId + '-div_father').unblock();
                        this.show_error("NO DATA FOUND", 'NOT FOUND DATA!');
                    }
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
}

$(function () {
    //#region Setup page
    const wcs = new Search_data();
    functionId = wcs.create_uuid();
    let elements = document.getElementsByClassName('query-data');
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

const wcs = new Search_data();
//#region Handle events
let Query_data = document.getElementById(functionId + '-btn_query');
Query_data.addEventListener('click', function () {
    const Line = $('#' + functionId + '-input_line').val().trim();
    const wo = $('#' + functionId + '-input_wo').val().trim();
    const dateFrom = $('#' + functionId + '-input_date_from').val().trim();
    const dateTo = $('#' + functionId + '-input_date_to').val().trim();
    if ((dateFrom != '' && !wcs.check_format_date(dateFrom)) || (dateTo != '' && !wcs.check_format_date(dateTo))) {
        wcs.show_warning('Warning', 'Please input correct date format (YYYY/MM/DD)!');
    }
    else {
        let divTableTO = document.getElementById('trsn_detail_report_div_data_table');
        divTableTO.style.display = 'block';
        if(Line !== '' && wo !== '' && dateFrom !== '' && dateTo !== ''){
            wcs.search_data(Line, wo, dateFrom, dateTo);
        }
        else{
            wcs.show_warning('Warning', 'Missing data, please check again!');
        }
    }
});

//#endregion Handle events
function validate_input(menuCode) {
    const wcs = new Search_data;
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