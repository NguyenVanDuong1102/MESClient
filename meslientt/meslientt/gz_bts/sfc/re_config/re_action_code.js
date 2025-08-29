const in_db = sessionStorage.getItem("DB_NAME");
const in_sp = "AP.RE_ACTION_CODE";
const ipClient = sessionStorage.getItem('IP_CLIENT');
const empNo = sessionStorage.getItem('EMP_NO');
let dataAll, rowid, functionId;
const tableHead = '<thead><tr class="bg-primary"><th>CODENAME</th><th>CODEDESC1</th><th>CODEDESC2</th><th>LASTEDITBY</th><th>LASTEDITDT</th><th>CODENAME0</th><th>ACTION</th></tr></thead>';
class ReActionCodeFunction {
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

    add_table(divID, tableID, thead) {
        try {
            // Remove old table
            let divChild = document.getElementById(tableID + '_wrapper');
            let divTable = document.getElementById(divID);
            divTable.removeChild(divChild);

            // ADD NEW TABLE
            let newTable = document.createElement("table");
            newTable.setAttribute('id', tableID);
            newTable.classList.add("table", "table-bordered", "re-action-code");
            divTable.appendChild(newTable);
            $('#' + tableID).html(thead);
        }
        catch (error) {
        }
    }
}
class ReActionCode extends ReActionCodeFunction {
    create_uuid() {
        var tempUrl = URL.createObjectURL(new Blob());
        var uuid = tempUrl.toString();
        URL.revokeObjectURL(tempUrl);
        return uuid.substr(uuid.lastIndexOf("/") + 1);
    }

    search_all() {
        let data_input = {
            "IN_DB": in_db,
            "IN_SP": in_sp,
            "IN_EVENT": "ACTION_CODE_SEARCH",
            "IN_DATA": "{'ACTION': 'ALL'}"
        };
        $('#' + functionId + '-div_table').block({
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
                    dataAll = RemoveNull(response.Data);
                    if (dataAll.length <= 0) {
                        this.show_error('Message', 'No data');
                    }
                    //this.add_table(functionId + '-div_table', functionId + '-table', tableHead)
                    $('#' + functionId + '-table')
                        // .on('draw.dt', function(){
                        //     console.log('loading');
                        // })
                        .on('init.dt', function () {
                            $('#' + functionId + '-div_table').unblock();
                        })
                        .DataTable({
                            autoWidth: false,
                            dom: '<"datatable-header"fBl><"datatable-scroll-wrap"t><"datatable-footer"ip>',
                            language: {
                                search: '<span>Filter:</span> _INPUT_',
                                lengthMenu: '<span>Show:</span> _MENU_',
                                paginate: { 'first': 'First', 'last': 'Last', 'next': '&rarr;', 'previous': '&larr;' }
                            },
                            scrollY: 480,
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
                            data: dataAll,
                            columns: [
                                { data: 'CODENAME' },
                                { data: 'CODEDESC1' },
                                { data: 'CODEDESC2' },
                                { data: 'LASTEDITBY' },
                                { data: 'LASTEDITDT' },
                                { data: 'CODENAME0' },
                                { data: 'ACTION' }
                            ],
                            columnDefs: [
                                {
                                    targets: 6,
                                    render: function (data, type, row, meta) {
                                        return '<ul class="icons-list" style="text-align: center;">' +
                                            '<li class="text-primary-600"><a href="#" data-val="' + data + '" data-toggle="modal" data-target="#' + functionId + '-modal_update"><i class="icon-pencil7"></i></a></li>' +
                                            '<li class="text-danger-600"><a href="#" data-val="' + data + '" data-toggle="modal" data-target="#' + functionId + '-modal_delete"><i class="icon-trash"></i></a></li>' +
                                            '</ul>';
                                    }
                                }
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
                    $('#' + functionId + '-div_table').unblock();
                    this.show_error("Call API Fail", response.Message);
                }
            })
            .catch(error => {
                $('#' + functionId + '-div_table').unblock();
                this.show_error("Call API Fail", error);
                console.error('Error during POST request:', error);
            });
    }

    search_action_code() {
        if ($("#" + functionId + "-input_code_name").val().trim() === '') {
            this.search_all();
        }
        else {
            let data_input = {
                "IN_DB": in_db,
                "IN_SP": in_sp,
                "IN_EVENT": "ACTION_CODE_SEARCH",
                "IN_DATA": "{'ACTION': 'ONE_ACTION_CODE'," +
                    "'CODE_NAME': '" + $("#" + functionId + "-input_code_name").val().trim() + "'" +
                    "}"
            };
            $('#' + functionId + '-div_table').block({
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
                        let dataActionCode = RemoveNull(response.Data);
                        if (dataActionCode.length <= 0) {
                            this.show_error('Message', 'No data');
                        }
                        //this.add_table(functionId + '-div_table', functionId + '-table', tableHead)
                        $('#' + functionId + '-table')
                            // .on('draw.dt', function(){
                            //     console.log('loading');
                            // })
                            .on('init.dt', function () {
                                $('#' + functionId + '-div_table').unblock();
                            })
                            .DataTable({
                                autoWidth: false,
                                dom: '<"datatable-header"fBl><"datatable-scroll-wrap"t><"datatable-footer"ip>',
                                language: {
                                    search: '<span>Filter:</span> _INPUT_',
                                    lengthMenu: '<span>Show:</span> _MENU_',
                                    paginate: { 'first': 'First', 'last': 'Last', 'next': '&rarr;', 'previous': '&larr;' }
                                },
                                scrollY: 480,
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
                                data: dataActionCode,
                                columns: [
                                    { data: 'CODENAME' },
                                    { data: 'CODEDESC1' },
                                    { data: 'CODEDESC2' },
                                    { data: 'LASTEDITBY' },
                                    { data: 'LASTEDITDT' },
                                    { data: 'CODENAME0' },
                                    { data: 'ACTION' }
                                ],
                                columnDefs: [
                                    {
                                        targets: 6,
                                        render: function (data, type, row, meta) {
                                            return '<ul class="icons-list" style="text-align: center;">' +
                                                '<li class="text-primary-600"><a href="#" data-val="' + data + '" data-toggle="modal" data-target="#' + functionId + '-modal_update"><i class="icon-pencil7"></i></a></li>' +
                                                '<li class="text-danger-600"><a href="#" data-val="' + data + '" data-toggle="modal" data-target="#' + functionId + '-modal_delete"><i class="icon-trash"></i></a></li>' +
                                                '</ul>';
                                        }
                                    }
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
                        $('#' + functionId + '-div_table').unblock();
                        this.show_error("Call API Fail", response.Message);
                    }
                })
                .catch(error => {
                    $('#' + functionId + '-div_table').unblock();
                    this.show_error("Call API Fail", error);
                    console.error('Error during POST request:', error);
                });
        }

    }

    insert_action_code() {
        if ($("#" + functionId + "-code_name_i").val() == "" || $("#" + functionId + "-code_desc1_i").val() == "") {
            this.show_error("Error", "Some infor must not be empty");
        }
        else {
            let data_input = {
                "IN_DB": in_db,
                "IN_SP": in_sp,
                "IN_EVENT": "ACTION_CODE_INSERT",
                "IN_DATA": "{'EMP_NO': '" + empNo +
                    "', 'CODE_DESC1': '" + $("#" + functionId + "-code_desc1_i").val().trim() +
                    "', 'CODE_DESC2': '" + $("#" + functionId + "-code_desc2_i").val().trim() +
                    "', 'CODE_NAME': '" + $("#" + functionId + "-code_name_i").val().trim() +
                    "', 'IP_CLIENT': '" + ipClient +
                    "', 'LANGUAGE': '" + sessionStorage.getItem('LANGUAGE')+
                    "'}"
            }
            call_api(data_input)
                .then(response => {
                    if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                        this.show_success("Message", "Add new action code success!");
                        $("#" + functionId + "-input_code_name").val($("#" + functionId + "-code_name_i").val().trim());
                        this.search_action_code();
                    } else {
                        this.show_error("Call API Fail", response.Message);
                    }
                })
                .catch(error => {
                    this.show_error("Call API Fail", error);
                    console.error('Error during POST request:', error);
                });
        }
    }

    delete_action_code(rowid_input) {
        let data_input = {
            "IN_DB": in_db,
            "IN_SP": in_sp,
            "IN_EVENT": "ACTION_CODE_DELETE",
            "IN_DATA": "{'ROWID': '" + rowid_input + "'," +
                "'EMP_NO': '" + empNo.trim() + "'," +
                "'IP_CLIENT': '" + ipClient.trim() + "'" +
                "}"
        }
        call_api(data_input)
            .then(response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                    this.show_success("Message", "Delete action code success");
                    $("#" + functionId + "-input_code_name").val('');
                    this.search_all();
                } else {
                    this.show_error("Call API Fail", response.Message);
                }
            })
            .catch(error => {
                this.show_error("Call API Fail", error);
                console.error('Error during POST request:', error);
            });
    }

    search_rowid(rowid_input) {
        let data_input = {
            "IN_DB": in_db,
            "IN_SP": in_sp,
            "IN_EVENT": "ACTION_CODE_SEARCH",
            "IN_DATA": "{'ACTION': 'ROWID', 'ROWID': '" + rowid_input + "'}"
        }
        call_api(data_input)
            .then(response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                    let dt = RemoveNull(response.Data);
                    if (dt.length > 0) {
                        $("#" + functionId + "-code_name").val(dt[0].CODENAME);
                        $("#" + functionId + "-code_desc1").val(dt[0].CODEDESC1);
                        $("#" + functionId + "-code_desc2").val(dt[0].CODEDESC2);
                    }
                    else {
                        this.show_error("Message", "Can not get the Action Code infor");
                    }
                } else {
                    this.show_error("Call API Fail", response.Message);
                }
            })
            .catch(error => {
                this.show_error("Call API Fail", error);
                console.error('Error during POST request:', error);
            });
    }

    update_rowid(rowid_input) {
        if ($("#" + functionId + "-code_name").val() == "" || $("#" + functionId + "-code_desc1").val() == "") {
            this.show_error("Error", "Some infor must not be empty");
        }
        else {
            let data_input = {
                "IN_DB": in_db,
                "IN_SP": in_sp,
                "IN_EVENT": "ACTION_CODE_UPDATE",
                "IN_DATA": "{'ROWID': '" + rowid_input +
                    "', 'CODE_DESC1': '" + $("#" + functionId + "-code_desc1").val() +
                    "', 'CODE_DESC2': '" + $("#" + functionId + "-code_desc2").val() +
                    "', 'EMP_NO': '" + empNo.trim() +
                    "', 'IP_CLIENT': '" + ipClient.trim() +
                    "'}"
            };
            call_api(data_input)
                .then(response => {
                    if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                        this.show_success("Message", "Update action code success");
                        $("#" + functionId + "-input_code_name").val($("#" + functionId + "-code_name").val().trim());
                        this.search_action_code();
                    } else {
                        this.show_error("Call API Fail", response.Message);
                    }
                })
                .catch(error => {
                    this.show_error("Call API Fail", error);
                    console.error('Error during POST request:', error);
                });
        }
    }
}
$(function () {
    const rac = new ReActionCode();
    functionId = rac.create_uuid();
    let elements = document.getElementsByClassName('re-action-code');
    for (var i = 0; i < elements.length; i++) {
        let oldId = elements[i].getAttribute('id');
        elements[i].setAttribute('id', functionId + '-' + oldId);
    }

    // Add oninput event for requried input tags
    var inputElements = document.getElementsByTagName('input');
    for (var i = 0; i < inputElements.length; i++) {
        if (inputElements[i].id.includes(functionId)) {
            inputElements[i].setAttribute("oninput", "validate_input('" + functionId + "')");
        }
    }

    $('#' + functionId + '-function-name').html(function_name);
    $('[data-popup=tooltip-custom]').tooltip({
        template: '<div class="tooltip"><div class="bg-teal"><div class="tooltip-arrow"></div><div class="tooltip-inner"></div></div></div>'
    });
    rac.search_all();

    $('#' + functionId + '-btn_search').click(function () {
        rac.search_action_code();
    });

    $('#' + functionId + '-input_code_name').keypress(function (event) {
        let keycode = event.keycode ? event.keycode : event.which;
        if (keycode == "13") {
            rac.search_action_code();
        }
    });

    $('#' + functionId + '-btn_save_insert').click(function () {
        rac.insert_action_code();
    });

    $('#' + functionId + '-modal_update').on('show.bs.modal', function (event) {
        rowid = $(event.relatedTarget).data('val');
        rac.search_rowid(rowid);
    });

    $('#' + functionId + '-btn_save_update').click(function () {
        rac.update_rowid(rowid);
    });

    $('#' + functionId + '-modal_delete').on('show.bs.modal', function (event) {
        rowid = $(event.relatedTarget).data('val');
    });

    $('#' + functionId + '-btn_confirm_delete').click(function () {
        rac.delete_action_code(rowid);
    });
});

function validate_input(menuCode) {
    const rac = new ReActionCode;
    let input = document.getElementsByTagName('input');
    for (var i = 0; i < input.length; i++) {
        if (input[i].id.includes(menuCode)) {
            if (/[\\'"\t]/gi.test(input[i].value)) {
                input[i].value = input[i].value.replace(/[\\'"\t]/gi, '');
                rac.show_warning("Warning", "Don't input special character");
                break;
            }
        }
    }
}