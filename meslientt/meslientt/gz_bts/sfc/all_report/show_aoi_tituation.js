let functionID = [];
var arrData = [];
var ArrWo = [];
let script_select = '<script type="text/javascript" src="assets/js/pages/form_select2.js"></script>';
class SHOW_AOI_TITUATION_FUNCTION {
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
        return uuid.slice(uuid.lastIndexOf("/") + 1);
    }
    set_uuid = function (className) {
        let elements = document.getElementsByClassName(className);
        for (let i = 0; i < elements.length; i++) {
            let oldId = elements[i].getAttribute('id');
            elements[i].setAttribute('id', functionID + '-' + oldId);
        }
        $('#' + functionID + '-function_name').html(function_name);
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
    remove_old_add_new_table = function (divID, tableID) {
        try {
            // Remove old table
            let divChild = document.getElementById(tableID + '_wrapper');
            let divTable = document.getElementById(divID);
            divTable.removeChild(divChild);

            // ADD NEW TABLE
            var newTable = document.createElement("table");
            newTable.setAttribute('id', tableID);
            newTable.classList.add("table",  "table-bordered", "SHOW-AOI-TITUATION");
            divTable.appendChild(newTable);
        }
        catch (error) {
            console.log('ERROR:'+error);
        }
    }
}

class SHOW_AOI_TITUATION extends SHOW_AOI_TITUATION_FUNCTION {
    constructor() {
        super();
        this.dp = sessionStorage.getItem("DB_NAME");
        this.sp = "AP.SHOW_AOI_TITUATION";
        this.url_api_sap = "";
    }
    formatDate = function (dateStr){
        let d = new Date(dateStr);
        let year = d.getFullYear();
        let month = (d.getMonth() + 1).toString().padStart(2, '0');
        let day = d.getDate().toString().padStart(2, '0');
        return year + '/' + month + '/' + day;
    }
    getData = async function () {
        this.block_page(functionID + '-main-content');
        let station = $('#' + functionID + '-cbbStation').val();
        let line = $('#' + functionID + '-cbbLine').val()
        let startTimeRaw = $('#' + functionID + '-txtDateFrom').val();
        let endTimeRaw = $('#' + functionID + '-txtDateTo').val();

        let startTime = this.formatDate(startTimeRaw);
        let endTime = this.formatDate(endTimeRaw);
        let data_input = {
            "IN_DB": this.dp,
            "IN_SP": this.sp,
            "IN_EVENT": "SEARCH",
            "IN_DATA": startTime.padEnd(30, ' ') +endTime.padEnd(30, ' ') +line.padEnd(20, ' ') + station.toString(),
        };

        const response = await call_api(data_input);
        if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
            var dt = RemoveNull(response.Data);
            if (dt.length <= 0) {
                dt = [{ 'Message': 'No Data' }];
            } 
            this.remove_old_add_new_table( functionID + '-div_data_table',  functionID + '-data_table');
            show_datagrid(dt, '#' + functionID + '-data_table', '');
            $('#' + functionID + '-data_table')
                .DataTable({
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
            this.show_error("Call API Fail", response.Message);
        }
        $('#' + functionID + '-main-content').unblock();
    }
    initDate = function(){
        let today = new Date();
        let year = today.getFullYear();
        let month = (today.getMonth() + 1).toString().padStart(2, '0');
        let day = today.getDate().toString().padStart(2, '0');
        let dateString = `${year}-${month}-${day}`;

        // Set the current date to both date input fields
        $('#' + functionID + '-txtDateFrom').val(dateString);
        $('#' + functionID + '-txtDateTo').val(dateString);
    }
}

$(function () {
    const obj_SHOW_AOI_TITUATION = new SHOW_AOI_TITUATION();
    functionID = obj_SHOW_AOI_TITUATION.create_uuid();
    obj_SHOW_AOI_TITUATION.set_uuid('SHOW-AOI-TITUATION');
    obj_SHOW_AOI_TITUATION.initDate();
    $('#' + functionID + '-btnSearch').click(function () {
        obj_SHOW_AOI_TITUATION.getData();
        //alert($('#'+functionID+'-cbb-WO').val());
    });

});
