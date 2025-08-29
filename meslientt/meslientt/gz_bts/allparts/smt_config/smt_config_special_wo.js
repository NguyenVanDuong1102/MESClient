let smt_config_special_wo_in_db = sessionStorage.getItem("DB_NAME");
let smt_config_special_wo_in_sp = "MES1.SMT_CONFIG_SPECIAL_WO";
let cmc_config_special_wo_rowid ='';
let input_station = '';
let input_kp_no = '';
let input_slot_no = '';
$(function () {
    $('#smt_config_special_wo_function_name').html(function_name);
    smt_config_special_wo_search_all();
    $('#smt_config_special_wo_btn_refresh').click(function () {
        smt_config_special_wo_search_all();
    });

    $('#smt_config_special_wo_btnSaveInsert').click(function () {
        input_station = $('#smt_config_special_wo_STATION').find('option').filter(':selected').val();
        input_kp_no = $('#smt_config_special_wo_KP_NO').find('option').filter(':selected').val();
        input_slot_no = $('#smt_config_special_wo_SLOT_NO').find('option').filter(':selected').val();
        if($('#smt_config_special_wo_WO').val() == undefined || input_station == undefined ||
            input_kp_no == undefined || input_slot_no == undefined){
            swal({
                title: "Invalid Input",
                text: "Please fill all input fields!",
                confirmButtonColor: "#D84315",
                type: "warning"
            });
            return;
        }
        smt_config_special_wo();
    });
    $('#smt_config_special_wo_WO').on('input',function(){
        const maxLength = 12; // Giới hạn số ký tự
        if (this.value.length > maxLength) {
            this.value = this.value.slice(0, maxLength); // Cắt bỏ ký tự thừa
        }
        clearSelectItem('smt_config_special_wo_STATION');
        clearSelectItem('smt_config_special_wo_KP_NO');
        clearSelectItem('smt_config_special_wo_SLOT_NO');
    });
    $('#smt_config_special_wo_WO').keypress(function (event) {
        var keycode = event.keycode ? event.keycode : event.which;
        if (keycode == "13") {
            event.preventDefault();
            clearSelectItem('smt_config_special_wo_STATION');
            clearSelectItem('smt_config_special_wo_KP_NO');
            clearSelectItem('smt_config_special_wo_SLOT_NO');
            data_input = {
                'IN_DB': smt_config_special_wo_in_db,
                'IN_SP': smt_config_special_wo_in_sp,
                'IN_EVENT': 'SEARCH_STATION',
                'IN_DATA': "{'WO':'"+$('#smt_config_special_wo_WO').val().trim() +"'}"
            }
            call_api(data_input)
                .then(response => {
                    if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                        let dt = RemoveNull(response.Data);
                        if (dt.length > 0) {
                            for(var i = 0 ; i < dt.length ; i++){
                                setSelectItem('smt_config_special_wo_STATION',dt[i].STATION);
                            }
                            
                        }else{
                            clearSelectItem('smt_config_special_wo_STATION');
                            clearSelectItem('smt_config_special_wo_KP_NO');
                            clearSelectItem('smt_config_special_wo_SLOT_NO');
                            swal({
                                title: "No Data",
                                text: "Cannot get Station from WO",
                                confirmButtonColor: "#EF5350",
                                type: "error"
                            });
                        }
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
    });
    $('#smt_config_special_wo_STATION').on('change',function(){
        clearSelectItem('smt_config_special_wo_KP_NO');
        clearSelectItem('smt_config_special_wo_SLOT_NO');
        data_input = {
            'IN_DB': smt_config_special_wo_in_db,
            'IN_SP': smt_config_special_wo_in_sp,
            'IN_EVENT': 'SEARCH_KP_NO',
            'IN_DATA': "{'WO':'"+$('#smt_config_special_wo_WO').val().trim() +"','STATION':'"+
            $('#smt_config_special_wo_STATION').find('option').filter(':selected').val().trim()+"'}"
        }
        call_api(data_input)
            .then(response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                    let dt = RemoveNull(response.Data);
                    if (dt.length > 0) {
                        for(var i = 0 ; i < dt.length ; i++){
                            setSelectItem('smt_config_special_wo_KP_NO',dt[i].KP_NO);
                        }
                        
                    }else{
                        clearSelectItem('smt_config_special_wo_STATION');
                        clearSelectItem('smt_config_special_wo_KP_NO');
                        clearSelectItem('smt_config_special_wo_SLOT_NO');
                        swal({
                            title: "No Data",
                            text: "Cannot get KP from STATION AND WO",
                            confirmButtonColor: "#EF5350",
                            type: "error"
                        });
                    }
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
    })
    $('#smt_config_special_wo_KP_NO').on('change',function(){
        clearSelectItem('smt_config_special_wo_SLOT_NO');
        data_input = {
            'IN_DB': smt_config_special_wo_in_db,
            'IN_SP': smt_config_special_wo_in_sp,
            'IN_EVENT': 'SEARCH_SLOT_NO',
            'IN_DATA': "{'WO':'"+$('#smt_config_special_wo_WO').val().trim() +"','STATION':'"+
            $('#smt_config_special_wo_STATION').find('option').filter(':selected').val().trim()+"',"+
            "'KP_NO':'"+$('#smt_config_special_wo_KP_NO').find('option').filter(':selected').val().trim()+"'}"
        }
        call_api(data_input)
            .then(response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                    let dt = RemoveNull(response.Data);
                    if (dt.length > 0) {
                        for(var i = 0 ; i < dt.length ; i++){
                            setSelectItem('smt_config_special_wo_SLOT_NO',dt[i].SLOT_NO);
                        }
                        
                    }else{
                        clearSelectItem('smt_config_special_wo_STATION');
                        clearSelectItem('smt_config_special_wo_KP_NO');
                        clearSelectItem('smt_config_special_wo_SLOT_NO');
                        swal({
                            title: "No Data",
                            text: "Cannot get KP from STATION AND WO",
                            confirmButtonColor: "#EF5350",
                            type: "error"
                        });
                    }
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
    })
    $('#smt_config_special_wo-btnConfirmDelete').click(function (){
        smt_config_special_wo_delete_config(cmc_config_special_wo_rowid);
    });

    $("#smt_config_special_wo-show-data-delete-modal").on('show.bs.modal', function (event) {
		cmc_config_special_wo_rowid = $(event.relatedTarget).data('val');	
	});
});

function smt_config_special_wo_reset_data_table() {
    $('#smt_config_special_wo_div_data_table').html('<table id="smt_config_special_wo_data_table" class="table datatable-basic table-bordered table-striped"></table>');
}

function smt_config_special_wo_search_all() {
    data_input = {
        'IN_DB': smt_config_special_wo_in_db,
        'IN_SP': smt_config_special_wo_in_sp,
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
                smt_config_special_wo_reset_data_table();
                show_datagrid_smt_config_special_wo(dt, '#smt_config_special_wo_data_table', '');
                $('#smt_config_special_wo_data_table')
                    .on('init.dt', function () {
                        $('#smt_config_special_wo_data_table').unblock();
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

function smt_config_special_wo() {
    input_station = $('#smt_config_special_wo_STATION').find('option').filter(':selected').val();
    input_kp_no = $('#smt_config_special_wo_KP_NO').find('option').filter(':selected').val();
    input_slot_no = $('#smt_config_special_wo_SLOT_NO').find('option').filter(':selected').val();
    data_input = {
        'IN_DB': smt_config_special_wo_in_db,
        'IN_SP': smt_config_special_wo_in_sp,
        'IN_EVENT': 'ADD_CONFIG',
        'IN_DATA': "{'EMP_NO' : '" + sessionStorage.getItem("EMP_NO").trim() 
        + "', 'WO': '" + $('#smt_config_special_wo_WO').val().trim()
        + "', 'STATION': '" + input_station
        + "', 'KP_NO': '" + input_kp_no
        + "', 'SLOT_NO': '" + input_slot_no
        + "','IP_CLIENT':'" + sessionStorage.getItem("IP_CLIENT").trim() + "'}"
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                swal({
                    title: "Message",
                    text: "Add Config Special Ưo OK! ",
                    confirmButtonColor: "#66BB6A",
                    type: "success",
                })
                let dt = RemoveNull(response.Data);
                if (dt.length <= 0) {
                    dt = [{
                        'MESSAGE': 'Khong tim thay du lieu!'
                    }]
                }

                smt_config_special_wo_reset_data_table();
                show_datagrid_smt_config_special_wo(dt, '#smt_config_special_wo_data_table', '');
                $('#smt_config_special_wo_data_table')
                    .on('init.dt', function () {
                        $('#smt_config_special_wo_data_table').unblock();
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
function smt_config_special_wo_delete_config(rowid){
    data_input = {
        'IN_DB': smt_config_special_wo_in_db,
        'IN_SP': smt_config_special_wo_in_sp,
        'IN_EVENT': 'DELETE_CONFIG',
        'IN_DATA': "{'ACTION':'DELETE_CONFIG','ROWID':'"+rowid+"','EMP_NO' : '" + sessionStorage.getItem("EMP_NO").trim() + "','IP_CLIENT':'" + sessionStorage.getItem("IP_CLIENT").trim() + "'}"
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                swal({
                    title: "Message",
                    text: "Delete Config successful!",
                    confirmButtonColor: "#66BB6A",
                    type: "success",
                });
                smt_config_special_wo_search_all();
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
function clearSelectItem(idSelectElement){
    // Lấy phần tử select bằng id
    var selectElement = document.getElementById(idSelectElement);
    
    // Kiểm tra nếu phần tử tồn tại
    if (selectElement) {
        // Xóa tất cả các option
        selectElement.innerHTML = '';
    } else {
        console.log("Phần tử select không tồn tại.");
    }
}
function setSelectItem(idSelectElement,val){
    // Lấy phần tử select bằng id
    var selectElement = document.getElementById(idSelectElement);
    
    // Kiểm tra nếu phần tử tồn tại
    if (selectElement) {
        // Tạo một phần tử <option> mới
        var newOption = document.createElement('option');
        
        // Thiết lập giá trị và nội dung hiển thị cho option
        newOption.value = val;
        newOption.text = val;

        // Thêm option mới vào cuối thẻ <select>
        selectElement.add(newOption);
    } else {
        console.log("Phần tử select không tồn tại.");
    }
}
function show_datagrid_smt_config_special_wo(dt, id_table, script) {
    /*-----Begin Add thead-----*/
    thead = '<thead><tr class="bg-primary">';
    $.each(dt[0], function (i, dt_thead) {
        if (i.toUpperCase() == "ACTION") {
            thead += '<th style="text-align: center;">ACTION</th>';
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
                    '<li class="text-danger-600"><a href="#" data-val="' + val_data + '" data-toggle="modal" data-target="#smt_config_special_wo-show-data-delete-modal" "><i class="icon-trash"></i></a></li>' +
                    '</ul>' +
                    '</td>';
            }
            else if (key.trim().toUpperCase() == 'CHECKBOX') {
                tbody += '<td class="text-center">' +
                    '<input type="checkbox" class="checkbox" data-val="' + val_data + '" name="smt_config_special_wo_checkbox">' +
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