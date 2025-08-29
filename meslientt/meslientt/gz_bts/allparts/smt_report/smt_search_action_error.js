const in_db = sessionStorage.getItem('DB_NAME');
const in_sp = "MES1.SMT_SEARCH_ACTION_ERROR";
let listID;
const functionName = function_name;
const colName = [
    { data: 'PROGRAM_NAME' },
    { data: 'EMP_NO' },
    { data: 'INPUT_DATA' },
    { data: 'DATA_TYPE' },
    { data: 'GROUP_NAME' },
    { data: 'SECTION' },
    { data: 'LOCATION' },
    { data: 'IN_STATION_TIME' },
    { data: 'IP_ADDRESS' },
    { data: 'ERROR_CODE' },
    { data: 'ERROR_DESC' },
    { data: 'OWNER' }
];

class SearchActionError {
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

    /**
     * todo: Add uuid to the postfix of element id 
     * @param {string} className specific name of function (menu_code)
     * @param {string} uuid 
     * @param {string} divID contains all element of function
     * @returns Object new ID
     */
    add_new_id(className, uuid, divID) {
        let elements = document.getElementsByClassName(className);
        let divMother = document.getElementById(divID);
        let list = {};
        for (let i = 0; i < elements.length; i++) {
            let oldId = elements[i].getAttribute('id');
            let e = divMother.querySelectorAll('#' + oldId);
            if (e.length > 1) {
                this.show_error('Error', 'ID: "' + oldId + '" is duplicated. Please call IT to check!');
                list = {};
                break;
            }
            else {
                elements[i].setAttribute('id', uuid + '-' + oldId);
                list[oldId] = uuid + '-' + oldId;
            }
        }
        return list;
    }

    block_page = function (id, message = 'Waiting search data...') {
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

    get_all_action = async () => {
        const dataInput = {
            IN_DB: in_db,
            IN_SP: in_sp,
            IN_EVENT: "GET_ALL_ACTION",
            IN_DATA: "{}"
        }
        try {
            const response = await call_api(dataInput);
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                const dataAllAction = RemoveNull(response.Data);
                if (dataAllAction.length > 0) {
                    let slAction = document.getElementById(listID.sl_action);
                    for (let i = 0; i < dataAllAction.length; i++) {
                        const action = dataAllAction[i].SECTION;
                        let option = document.createElement('option');
                        option.setAttribute('value', action);
                        option.textContent = action;
                        slAction.appendChild(option);
                    }
                    $(slAction).selectpicker();
                }
                else {
                    this.show_error('Error', `Can't get actions. Please call IT check!`);
                }
            }
            else {
                this.show_error('Error', `Can't get actions. Please call IT check!\n${response.Message}`);
            }
        } catch (error) {
            console.error(`Exception in get_all_action: ${error}`);
            this.show_error('Error', `Can't get actions. Please call IT check!\n${error}`);
        }

    }

    /**
     * Search data 
     * @param {string} isFirstTime default = '0'
     * @returns nothing
     */
    search_data = async (isFirstTime = '0') => {
        let data = [];
        try {            
            this.block_page('search_action_error_div');
            const time = $(`#${listID.sl_time}`).val();
            const period = $(`#${listID.input_period}`).val();
            if ((time == -1 || time === null || time === undefined) && (period == '' || period === undefined)) {
                this.show_warning('Warning', `Period is empty. Please enter period!`);
                return;
            }
            const action = document.getElementById(listID.sl_action).value;
            const empID = document.getElementById(listID.input_emp).value;
            if(empID !== null && empID !== undefined && empID.length > 20){
                this.show_warning('Warning', `Emp ID is too long. Please enter the shorter ID`);
                return;
            }
            const lang = sessionStorage.getItem('LANGUAGE') || 'en';

            const dataInput = {
                IN_DB: in_db,
                IN_SP: in_sp,
                IN_EVENT: "SEARCH_DATA",
                IN_DATA: `${time.padEnd(20, ' ')}${period.padEnd(60, ' ')}${action.padEnd(20, ' ')}${empID.padEnd(20, ' ')}${isFirstTime.padEnd(20, ' ')}${lang.padEnd(20, ' ')}`
            }          

            const response = await call_api(dataInput);
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                data = RemoveNull(response.Data);
                let table = document.getElementById(listID.table);
                $(table).DataTable({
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
                    },
                    data: data,
                    columns: colName,
                    order: {
                        data: 'IN_STATION_TIME',
                        dir: 'desc'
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
            else {
                this.show_error('Error', response.Message);
            }
        } catch (error) {
            console.error(`Exception in search_data: ${error}`);
            this.show_error('Error', error);
        }
        finally {
            data = null;
            $('#search_action_error_div').unblock();
        }
    }    
}

$(function () {
    const sar = new SearchActionError();
    sar.block_page('search_action_error_div');
    const functionID = 'i' + sar.create_uuid();
    listID = sar.add_new_id('search-action-error', functionID, 'search_action_error_div');

    $('#' + listID.function_name).html(functionName);
    $(`#${listID.sl_time}`).selectpicker();

    sar.get_all_action();
    $('#search_action_error_div').unblock();

    let slTime = document.getElementById(listID.sl_time);
    $(slTime).change(() => {
        let tdPeriod = document.getElementById(listID.td_period);
        if ($(slTime).val() == -1) {
            tdPeriod.style.display = 'block';
            let inputPeriod = document.getElementById(listID.input_period);
            $(inputPeriod).daterangepicker({
                timePicker: true,
                applyClass: 'bg-slate-600',
                cancelClass: 'btn-default',
                locale: {
                    format: 'DD/MM/YYYY HH:mm:ss',
                },
                autoUpdateInput: false,
                alwaysShowCalendars: false
            });
            $(inputPeriod).on('apply.daterangepicker', function (e, picker) {
                $(this).val(picker.startDate.format(picker.locale.format) + ' -- ' + picker.endDate.format(picker.locale.format));
            });
            $(inputPeriod).on('show.daterangepicker', function (e, picker) {
                let c = document.querySelectorAll(`div[class = "calendars"]`);
                c[0].style.display = 'none';
            })
            inputPeriod.focus();
        }
        else {
            tdPeriod.style.display = 'none';
        }
    })

    sar.search_data('1');

    let btnSearch = document.getElementById(listID.btn_search);
    btnSearch.addEventListener('click', () => {
        sar.search_data();
    })
    let inputEmp = document.getElementById(listID.input_emp);
    $(inputEmp).keypress(function (event) {
        let keycode = event.keycode ? event.keycode : event.which;
        if (keycode == "13") {
            sar.search_data();
        }
    });
})


