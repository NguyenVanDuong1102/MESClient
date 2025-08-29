let smt_unlock_cmc_in_db = sessionStorage.getItem("DB_NAME");
let smt_unlock_cmc_in_sp = "MES1.SMT_UNLOCK_CMC";
let countSellect = 0;
let listUnlockCMC = new Array();
let listUnlockCMC_IP = new Array();
let cmc_unlock_cmc_rowid ='';
$(function () {
    $('#smt_unlock_cmc_function_name').html(function_name);
    smt_unlock_cmc_search_all();
    $('#smt_unlock_cmc_btn_refresh').click(function () {
        smt_unlock_cmc_search_all();
    });

    $('#smt_unlock_cmc_btn_unlock').click(function () {
        smt_unlock_cmc();
    });

    $("#smt_unlock_cmc_text_reason").on("input", function () {
        // Lấy độ dài của nội dung trong textarea
        var length = $(this).val().length;

        // Hiển thị số ký tự đã nhập
        $("#smt_unlock_cmc_charCount").text(length + "/300");

        // Kiểm tra xem có vượt quá giới hạn 300 ký tự không
        if (length > 300) {
            // Nếu vượt quá, cắt ngắn nội dung và cập nhật lại textarea
            var trimmedText = $(this).val().substring(0, 300);
            $(this).val(trimmedText);
            // Hiển thị số ký tự đã nhập sau khi cắt ngắn
            $("#smt_unlock_cmc_charCount").text("300/300");
        }
    });

    $("#smt_unlock_cmc_abnormal_modal").on('show.bs.modal', function (event) {
        let checkboxes = document.getElementsByName('smt_unlock_cmc_checkbox');
        listUnlockCMC = [];
        listUnlockCMC_IP = [];
        let countSellect = 0;
        checkboxes.forEach(function (input) {
            if (input.checked) {
                countSellect++;
                let rowid = input.getAttribute('data-val');
                listUnlockCMC.push(rowid)
                let row = input.closest('tr'); // Tìm hàng chứa checkbox
                let ip = row.cells[3].innerText; // Lấy giá trị IP từ cột thứ 4 (index = 3)
                listUnlockCMC_IP.push(ip)
            }
        });
        if (countSellect === 0) {
            swal({
                title: "Warning",
                text: "No CMC selected. Please choose CMC!",
                type: "warning",
                confirmButtonColor: "#2196F3",
            });
            event.preventDefault(); // Ngăn không cho modal hiển thị
        }
    });

    $('#smt_unlock_cmc_btn_submit_abnormal').click(function () {
        const reason = $('#smt_unlock_cmc_text_reason').val();

        if (reason.length === 0) {
            swal({
                title: "Warning",
                text: "Reason unlock abnormal cannot be empty. Please enter a reason!",
                type: "warning",
                confirmButtonColor: "#2196F3",
            });
            return;
        }

        smt_unlock_cmc_abnormal();
    });

    $('#smt_unlock_cmc_config_no_check').on('show.bs.modal',function(event){
        smt_unlock_cmc_search_config();
    });

    $('#smt_unlock_cmc_btn_history').click(function () {
        smt_unlock_cmc_search_history();
    });
    $("button[name='smt_unlock_cmc_toggleClass']").on('click', function () {
        // Đặt lại tất cả button có name 'smt_unlock_cmc_toggleClass' về class btn-primary
        $("button[name='smt_unlock_cmc_toggleClass']").removeClass("btn-success").addClass("bg-grey");

        // Đổi class của button được click sang btn-success
        $(this).removeClass("bg-grey").addClass("btn-success");
    });
    
    $('#smt_unlock_cmc-btnConfirmDelete').click(function (){
        smt_unlcok_cmc_delete_config_no_check(cmc_unlock_cmc_rowid);
    });
    

    $('#cmc_unlock_cmc_btn_add').click(function (event){
        event.preventDefault();
        var skuno = $('#cmc_unlock_cmc_input_skuno').val().trim();
        if(skuno.length == 0 ){
            swal({
                title: "Error Input",
                text: "Skuno cannot be blank!",
                confirmButtonColor: "#EF5350",
                type: "error"
            });
            return;
        }
        smt_unlcok_cmc_config_no_check(skuno);
    });

    $("#smt_unlock_cmc-show-data-delete-modal").on('show.bs.modal', function (event) {
		cmc_unlock_cmc_rowid = $(event.relatedTarget).data('val');	
        data_input = {
            'IN_DB': smt_unlock_cmc_in_db,
            'IN_SP': smt_unlock_cmc_in_sp,
            'IN_EVENT': 'CONFIG_NO_CHECK',
            'IN_DATA': "{'ACTION':'SEARCH_ROWID','ROWID':'"+cmc_unlock_cmc_rowid+"'}"
        }
        call_api(data_input)
            .then(response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                    let dt = RemoveNull(response.Data);
                    if (dt.length <= 0) {
                        swal({
                            title: "Invalid data !!!",
                            text: "Not Found data, please call IT check!",
                            confirmButtonColor: "#EF5350",
                            type: "error"
                        });
                        $('#smt_unlock_cmc-show-data-delete-modal').modal('toggle');
                    }
                    else {
                        // Lấy modal theo ID
                        const modal = document.getElementById('smt_unlock_cmc-show-data-delete-modal');

                        // Tìm phần tử body bên trong modal
                        const modalBody = modal.querySelector('.modal-body');

                        // Kiểm tra nếu modalBody tồn tại và thay đổi nội dung
                        if (modalBody) {
                        modalBody.innerHTML = "Are you sure you want to delete this skuno ("+dt[0].SKUNO+")"; // Cập nhật nội dung mong muốn
                        }
                    }
                } else {
                    swal({
                        title: "API response fail !!!",
                        text: response.Message,
                        confirmButtonColor: "#EF5350",
                        type: "error"
                    });
                    $('#smt_unlock_cmc-show-data-delete-modal').modal('toggle');
                }
            })
            .catch(error => {
                swal({
                    title: "Call API Fail !!!",
                    text: error,
                    confirmButtonColor: "#EF5350",
                    type: "error"
                });
                $('#smt_unlock_cmc-show-data-delete-modal').modal('toggle');
            });
	});
});

function smt_unlock_cmc_reset_data_table() {
    $('#smt_unlock_cmc_div_data_table').html('<table id="smt_unlock_cmc_data_table" class="table datatable-basic table-bordered table-striped"></table>');
}

function smt_unlock_cmc_search_all() {
    data_input = {
        'IN_DB': smt_unlock_cmc_in_db,
        'IN_SP': smt_unlock_cmc_in_sp,
        'IN_EVENT': 'SEARCH_ALL',
        'IN_DATA': '{}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                let dt = RemoveNull(response.Data);
                if (dt.length <= 0) {
                    dt = [{
                        'MESSAGE': 'Khong tim thay du lieu!'
                    }]
                }
                smt_unlock_cmc_reset_data_table();
                show_datagrid_smt_unlock_cmc(dt, '#smt_unlock_cmc_data_table', '');
                $('#smt_unlock_cmc_data_table')
                    .on('init.dt', function () {
                        $('#smt_unlock_cmc_data_table').unblock();
                    })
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

            } else {
                swal({
                    title: "Error",
                    text: response.Message,
                    confirmButtonColor: "#EF5350",
                    type: "error"
                });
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

function smt_unlock_cmc_search_config() {
    data_input = {
        'IN_DB': smt_unlock_cmc_in_db,
        'IN_SP': smt_unlock_cmc_in_sp,
        'IN_EVENT': 'CONFIG_NO_CHECK',
        'IN_DATA': "{'ACTION':'SEARCH_CONFIG'}"
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                let dt = RemoveNull(response.Data);
                if (dt.length <= 0) {
                    dt = [{
                        'MESSAGE': 'Khong tim thay du lieu!'
                    }]
                }
                $('#smt_unlock_cmc_div_table_config').html('<table id="smt_unlock_cmc_show_config_data" class="table table-bordered"></table>');
                show_datagrid_smt_unlock_cmc(dt, '#smt_unlock_cmc_show_config_data', '');
                $('#smt_unlock_cmc_show_config_data')
                    .on('init.dt', function () {
                        $('#smt_unlock_cmc_show_config_data').unblock();
                    })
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
                $('input[type=search]').attr('placeholder', 'Type to search...');
                // Enable Select2 select for the length option
                $('.dataTables_length select').select2({
                    minimumResultsForSearch: Infinity,
                    width: 'auto'
                });

            } else {
                swal({
                    title: "Error",
                    text: response.Message,
                    confirmButtonColor: "#EF5350",
                    type: "error"
                });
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

function smt_unlock_cmc_search_history() {
    data_input = {
        'IN_DB': smt_unlock_cmc_in_db,
        'IN_SP': smt_unlock_cmc_in_sp,
        'IN_EVENT': 'SEARCH_HISTORY',
        'IN_DATA': '{}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                let dt = RemoveNull(response.Data);
                if (dt.length <= 0) {
                    dt = [{
                        'MESSAGE': 'Khong tim thay du lieu!'
                    }]
                }

                smt_unlock_cmc_reset_data_table();
                show_datagrid_smt_unlock_cmc(dt, '#smt_unlock_cmc_data_table', '');
                $('#smt_unlock_cmc_data_table')
                    .on('init.dt', function () {
                        $('#smt_unlock_cmc_data_table').unblock();
                    })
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

            } else {
                swal({
                    title: "Error",
                    text: response.Message,
                    confirmButtonColor: "#EF5350",
                    type: "error"
                });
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

function smt_unlock_cmc() {
    let checkboxes = document.getElementsByName('smt_unlock_cmc_checkbox');
    listUnlockCMC = [];
    listUnlockCMC_IP = [];
    let countSellect = 0;
    checkboxes.forEach(function (input) {
        if (input.checked) {
            countSellect++;
            let rowid = input.getAttribute('data-val');
            listUnlockCMC.push(rowid)
            let row = input.closest('tr'); // Tìm hàng chứa checkbox
            let ip = row.cells[3].innerText; // Lấy giá trị IP từ cột thứ 4 (index = 3)
            listUnlockCMC_IP.push(ip)
        }
    });
    if (countSellect === 0) {
        swal({
            title: "Warning",
            text: "No CMC selected. Please choose CMC!",
            type: "warning",
            confirmButtonColor: "#2196F3",
        });
        return;
    }
    else {
        data_input = {
            'IN_DB': smt_unlock_cmc_in_db,
            'IN_SP': smt_unlock_cmc_in_sp,
            'IN_EVENT': 'UNLOCK_CMC',
            'IN_DATA': "{'EMP_NO' : '" + sessionStorage.getItem("EMP_NO").trim() + "', 'LIST_CMC_ROWID': '" + listUnlockCMC.toString() + "','IP_CLIENT':'" + sessionStorage.getItem("IP_CLIENT").trim() + "'}"
        }
        call_api(data_input)
            .then(response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                    swal({
                        title: "Message",
                        text: "Unlock CMC OK! " + countSellect + " CMC",
                        confirmButtonColor: "#66BB6A",
                        type: "success",
                    })
                    let dt = RemoveNull(response.Data);
                    if (dt.length <= 0) {
                        dt = [{
                            'MESSAGE': 'Khong tim thay du lieu!'
                        }]
                    }
//                     let data_send_mail = {
//                         "MAIL_SUBJECT": "The CMC " + listUnlockCMC_IP.toString() + " is/are unlocked MFT control by " + sessionStorage.getItem("EMP_NO").trim() + " (" + sessionStorage.getItem("EMP_NAME").trim() + ")",
//                         "MAIL_TO": "de-xin.chen@mail.foxconn.com,lucy.dx.yang@mail.foxconn.com,wen-huo.wu@mail.foxconn.com",
//                         "MAIL_CC": "cpe-vnit-bts@mail.foxconn.com,oliver.sx.shao@mail.foxconn.com",
//                         "MAIL_BCC": "",
//                         "MAIL_CONTENT":
//                             `Dear SMT,

// The CMC ${listUnlockCMC_IP.toString()} is/are unlocked MFT control by ${sessionStorage.getItem("EMP_NO").trim()} (${sessionStorage.getItem("EMP_NAME").trim()})
// Thank you!


// ===========================================================
// This is an automated notification email, please do not reply.
// If any problem occurs, please contact BTS IT (Ext: 535-30123/ 535-30615)
// E-mail:cpe-vnit-bts@mail.foxconn.com
// `
//                     };
//                     call_api_send_mail(data_send_mail)
//                         .then(response => {
//                             console.log(response.Message);
//                         });

                    smt_unlock_cmc_reset_data_table();
                    show_datagrid_smt_unlock_cmc(dt, '#smt_unlock_cmc_data_table', '');
                    $('#smt_unlock_cmc_data_table')
                        .on('init.dt', function () {
                            $('#smt_unlock_cmc_data_table').unblock();
                        })
                        .DataTable({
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
                    swal({
                        title: "API Response Fail",
                        text: response.Message,
                        confirmButtonColor: "#EF5350",
                        type: "error"
                    });
                    return;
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

function smt_unlock_cmc_abnormal() {
    data_input = {
        'IN_DB': smt_unlock_cmc_in_db,
        'IN_SP': smt_unlock_cmc_in_sp,
        'IN_EVENT': 'UNLOCK_CMC_ABNORMAL',
        'IN_DATA': "{'EMP_NO' : '" + sessionStorage.getItem("EMP_NO").trim() + "', 'LIST_CMC_ROWID': '" + listUnlockCMC.toString() + "','IP_CLIENT':'" + sessionStorage.getItem("IP_CLIENT").trim() + "','REASON':'" + $('#smt_unlock_cmc_text_reason').val() + "'}"
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                swal({
                    title: "Message",
                    text: "Unlock abnormal CMC OK! " + countSellect + " CMC",
                    confirmButtonColor: "#66BB6A",
                    type: "success",
                })
                let dt = RemoveNull(response.Data);
                if (dt.length <= 0) {
                    dt = [{
                        'MESSAGE': 'Khong tim thay du lieu!'
                    }]
                }
                /*
                "MAIL_TO": "de-xin.chen@mail.foxconn.com,lucy.dx.yang@mail.foxconn.com,wen-huo.wu@mail.foxconn.com",
                "MAIL_CC": "cpe-vnit-bts@mail.foxconn.com,oliver.sx.shao@mail.foxconn.com",
                */
//                 let data_send_mail = {
//                     "MAIL_SUBJECT": "The CMC " + listUnlockCMC_IP.toString() + " is/are unlocked abnormal MFT control by " + sessionStorage.getItem("EMP_NO").trim() + " (" + sessionStorage.getItem("EMP_NAME").trim() + ")",
//                     "MAIL_TO": "de-xin.chen@mail.foxconn.com,lucy.dx.yang@mail.foxconn.com,wen-huo.wu@mail.foxconn.com",
//                     "MAIL_CC": "cpe-vnit-bts@mail.foxconn.com,oliver.sx.shao@mail.foxconn.com",
//                     "MAIL_BCC": "",
//                     "MAIL_CONTENT":
//                         `Dear SMT,

// The CMC ${listUnlockCMC_IP.toString()} is/are unlocked abnormal MFT control by ${sessionStorage.getItem("EMP_NO").trim()} (${sessionStorage.getItem("EMP_NAME").trim()})

// Reason: ${$('#smt_unlock_cmc_text_reason').val()}

// Thank you!


// ===========================================================
// This is an automated notification email, please do not reply.
// If any problem occurs, please contact BTS IT (Ext: 535-30123/ 535-30615)
// E-mail:cpe-vnit-bts@mail.foxconn.com
// `
//                 };
//                 call_api_send_mail(data_send_mail)
//                     .then(response => {
//                         console.log(response.Message);
//                     })
//                     .catch(error => {
//                         console.error('error when call api send mail:', error)
//                     });

                smt_unlock_cmc_reset_data_table();
                show_datagrid_smt_unlock_cmc(dt, '#smt_unlock_cmc_data_table', '');
                $('#smt_unlock_cmc_data_table')
                    .on('init.dt', function () {
                        $('#smt_unlock_cmc_data_table').unblock();
                    })
                    .DataTable({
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
                swal({
                    title: "API Response Fail",
                    text: response.Message,
                    confirmButtonColor: "#EF5350",
                    type: "error"
                });
                return;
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

function smt_unlcok_cmc_config_no_check(skuno){
    data_input = {
        'IN_DB': smt_unlock_cmc_in_db,
        'IN_SP': smt_unlock_cmc_in_sp,
        'IN_EVENT': 'CONFIG_NO_CHECK',
        'IN_DATA': "{'ACTION':'ADD_CONFIG','SKUNO':'"+skuno+"','EMP_NO' : '" + sessionStorage.getItem("EMP_NO").trim() + "','IP_CLIENT':'" + sessionStorage.getItem("IP_CLIENT").trim() + "'}"
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                swal({
                    title: "Message",
                    text: "Add SKUNO: " + skuno + " no check MFT successful!",
                    confirmButtonColor: "#66BB6A",
                    type: "success",
                })
                smt_unlock_cmc_search_config();
            } else {
                swal({
                    title: "Error",
                    text: response.Message,
                    confirmButtonColor: "#EF5350",
                    type: "error"
                });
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

function smt_unlcok_cmc_delete_config_no_check(rowid){
    data_input = {
        'IN_DB': smt_unlock_cmc_in_db,
        'IN_SP': smt_unlock_cmc_in_sp,
        'IN_EVENT': 'CONFIG_NO_CHECK',
        'IN_DATA': "{'ACTION':'DELETE_CONFIG','ROWID':'"+rowid+"','EMP_NO' : '" + sessionStorage.getItem("EMP_NO").trim() + "','IP_CLIENT':'" + sessionStorage.getItem("IP_CLIENT").trim() + "'}"
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                swal({
                    title: "Message",
                    text: "Delete SKUNO no check MFT successful!",
                    confirmButtonColor: "#66BB6A",
                    type: "success",
                });
                smt_unlock_cmc_search_config();
            } else {
                swal({
                    title: "Error",
                    text: response.Message,
                    confirmButtonColor: "#EF5350",
                    type: "error"
                });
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

function show_datagrid_smt_unlock_cmc(dt, id_table, script) {
    /*-----Begin Add thead-----*/
    thead = '<thead><tr class="bg-primary">';
    $.each(dt[0], function (i, dt_thead) {
        if (i.toUpperCase() == "CHECKBOX") {
            thead += '<th> </th>';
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
        tbody += '<tr>';
        $.each(dt_tbody, function (key, val_data) {
            if (key == 'ACTION') {
                tbody += '<td>' +
                    '<ul class="icons-list" style="text-align: center;">' +
                    '<li class="text-danger-600"><a href="#" data-val="' + val_data + '" data-toggle="modal" data-target="#smt_unlock_cmc-show-data-delete-modal" "><i class="icon-trash"></i></a></li>' +
                    '</ul>' +
                    '</td>';
            }
            else if (key.trim().toUpperCase() == 'CHECKBOX') {
                tbody += '<td class="text-center">' +
                    '<input type="checkbox" class="checkbox" data-val="' + val_data + '" name="smt_unlock_cmc_checkbox">' +
                    '</td>';
            }
            else {
                tbody += '<td>' + val_data + '</td>';
            }
        });
        tbody += '</tr>';
    });
    tbody += '</tbody>' + script;
    /*-----End Add tbody-----*/
    $(id_table).html(thead + tbody);
}

async function call_api_send_mail(data) {
    const response = await fetch('https://sfc-cloud-cns.myfiinet.com/MESAPI/api/MES/SendMail', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
    });
    return response.json();
}
