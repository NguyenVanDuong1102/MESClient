iqc_msd_config_in_dp = sessionStorage.getItem("DB_NAME");
iqc_msd_config_in_sp = "MES1.IQC_MSD_CONFIG";

var iqc_msd_config_rowid;
var script_input = '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';

$(function(){

    //init class select2
    $(".select-single-tags").select2({
        tags: true
    });

    //#region ---------------- Begin: Get list msd ----------------

    iqc_msd_config_get_list_msd();

    $('#iqc_msd_config_btn_refresh').click(function(){
        iqc_msd_config_reset_data_table();
        iqc_msd_config_get_list_msd();
    });

    //#endregion ---------------- End: Get list msd ----------------


    //#region ---------------- Begin: Add new config ----------------

    $('#iqc_msd_config_cust_kp_no').keypress(function(event){
        if (event.which === 13){
            var cust_kp_no = $('#iqc_msd_config_cust_kp_no').val().trim();
            $('#iqc_msd_config_mfr_name option').remove();
            $('#iqc_msd_config_mfr_kp_no option').remove();
            if (cust_kp_no !== '') {
                iqc_msd_config_get_cmb_mfr_name(cust_kp_no);
            }
        }
    });

    $('#iqc_msd_config_cust_kp_no').on('input',function(event){      
        $('#iqc_msd_config_mfr_name option').remove();
        $('#iqc_msd_config_mfr_kp_no option').remove();
    });

    
    $("#iqc_msd_config_cust_kp_no").blur(function() {
        var cust_kp_no = $('#iqc_msd_config_cust_kp_no').val().trim();
            $('#iqc_msd_config_mfr_name option').remove();
            $('#iqc_msd_config_mfr_kp_no option').remove();
            if (cust_kp_no !== '') {
                iqc_msd_config_get_cmb_mfr_name(cust_kp_no);
            }
    });

    $('#iqc_msd_config_mfr_name').change(function(event){
        var cust_kp_no = $('#iqc_msd_config_cust_kp_no').val().trim();
        var mfr_name = $('#iqc_msd_config_mfr_name').val();
        $('#iqc_msd_config_mfr_kp_no option').remove();
        if (cust_kp_no !== '' && mfr_name !== '') {
            iqc_msd_config_get_cmb_mfr_kp_no(cust_kp_no, mfr_name);
        }
    });

    $('#iqc_msd_config_mfr_kp_no').change(function(event){
        var cust_kp_no = $('#iqc_msd_config_cust_kp_no').val().trim();
        data_input = {
            'IN_DB': iqc_msd_config_in_dp,
            'IN_SP': iqc_msd_config_in_sp,
            'IN_EVENT': 'GET_KP_LEVEL',
            'IN_DATA': "{'CUST_KP_NO':'"+cust_kp_no+"'}"
        }
        call_api(data_input)
            .then(response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {        
                    var dt = RemoveNull(response.Data);
                    if (dt.length > 0) {
                        $('#iqc_msd_config_kp_level').html("");
                        var stringHTML_KPLEVEL ='',
                        dt_KPLEVEL =[];
                        for(var i = 0; i < dt.length ; i++){
                            dt_KPLEVEL.push(dt[i].KP_LEVEL);
                            stringHTML_KPLEVEL +=  '<option value="' + dt[i].KP_LEVEL + '">' + dt[i].KP_LEVEL + '</option>';
                        }
                        $('#iqc_msd_config_kp_level').html(stringHTML_KPLEVEL);
                        $('#iqc_msd_config_kp_level').val(dt[0].KP_LEVEL).trigger('change');
                    }
                } else {
                    iqc_msd_config_show_message("Error", response.Message, "#EF5350", "error")
                }
            })
            .catch(error => {
                iqc_msd_config_show_message("Call API Fail", error, "#EF5350", "error")
            });
    });

    $('#iqc_msd_config_kp_level').on('change', function (){
        var kp_level = $('#iqc_msd_config_kp_level').val();
        data_input = {
            'IN_DB': iqc_msd_config_in_dp,
            'IN_SP': iqc_msd_config_in_sp,
            'IN_EVENT': 'GET_TIME_MSD',
            'IN_DATA': "{'KP_LEVEL':'"+kp_level+"'}"
        }
        call_api(data_input)
            .then(response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {        
                    var dt = RemoveNull(response.Data);
                    console.log(dt);
                    if (dt.length > 0) {
                        $('#iqc_msd_config_control_time').val(dt[0].CONTROL_TIME);
                        $('#iqc_msd_config_roast_time').val(dt[0].ROAST_TIME);
                    }
                } else {
                    iqc_msd_config_show_message("Error", response.Message, "#EF5350", "error")
                }
            })
            .catch(error => {
                iqc_msd_config_show_message("Call API Fail", error, "#EF5350", "error")
            });
    });

    $('#iqc_msd_config_btnconfirm_1').click(function(){
        var cust_kp_no = $('#iqc_msd_config_cust_kp_no').val().trim();
        var mfr_name = $('#iqc_msd_config_mfr_name').val();
        var mfr_kp_no = $('#iqc_msd_config_mfr_kp_no').val();
        var kp_level = $('#iqc_msd_config_kp_level').val().trim();
        var control_time = $('#iqc_msd_config_control_time').val().trim();
        var roast_time = $('#iqc_msd_config_roast_time').val().trim();
        var emp_no = sessionStorage.getItem("EMP_NO").trim();

        if (cust_kp_no === '' || mfr_name === '' || mfr_kp_no === '' || kp_level === '' || control_time === '' || roast_time === '') {
            iqc_msd_config_show_message("Error", "PLEASE ENTER FULL DATA.", "#EF5350", "error");
        }
        else {
            iqc_msd_config_add_config(cust_kp_no, mfr_name, mfr_kp_no, kp_level, control_time, roast_time, emp_no);
        }
    });

    //#endregion ---------------- End: Add new config ----------------


    //#region ---------------- Begin: Delete config ----------------

    $('#iqc_msd_config_data_table-delete-modal').on('show.bs.modal', function (event) {
        iqc_msd_config_rowid = $(event.relatedTarget).data('val');
    });

    $('#iqc_msd_config_btnconfirm_3').click(function(){
        var login_emp = sessionStorage.getItem("EMP_NO").trim();
        var ip_client = sessionStorage.getItem("IP_CLIENT").trim();
        iqc_msd_config_delete_config(iqc_msd_config_rowid, login_emp, ip_client);
    });

    //#endregion ---------------- End: Delete config ----------------

    
    //#region ---------------- Begin: Search data ----------------

    $('#iqc_msd_config_btn_search').click(function(){
        var text_search = $('#iqc_msd_config_text_search').val().trim();
        if (text_search !== '') {
            iqc_msd_config_search_data(text_search);
        }else{
            iqc_msd_config_show_message("Error", "PLEASE ENTER DATA.", "#EF5350", "error");
        }
    });

    //#endregion ---------------- End: Search data ----------------
});

//#region ---------------- Begin: Get list msd ----------------

function iqc_msd_config_get_list_msd() {
    data_input = {
        'IN_DB': iqc_msd_config_in_dp,
        'IN_SP': iqc_msd_config_in_sp,
        'IN_EVENT': 'GET_LIST_MSD',
        'IN_DATA': '{}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    iqc_msd_config_show_datagrid(dt, '#iqc_msd_config_data_table', script_input);
                }
                else {
                    iqc_msd_config_show_message("Error", "NO MSD DATA", "#EF5350", "error")
                }
            } else {
                iqc_msd_config_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            iqc_msd_config_show_message("Call API Fail", error, "#EF5350", "error")
        });
}

function iqc_msd_config_show_datagrid(dt, id_table, script) {
    /*-----Begin Add thead-----*/
	thead = '<thead><tr class="bg-primary">';
	$.each(dt[0], function (i, dt_thead) {
		if(i.trim().toUpperCase()  == 'RADIO' || i.trim().toUpperCase()  == 'CHECKBOX')
			thead += '<th></th>';
		else
			thead += '<th>' + i.toUpperCase() + '</th>';
	});
	thead += '</tr></thead>';
	/*-----End Add thead------*/
	
	/*-----Begin Add tbody-----*/
	tbody = '<tbody>';
	$.each(dt, function (i, dt_tbody) {
		tbody += '<tr>';
		$.each(dt_tbody, function (key, val_data) {
			if (key.trim().toUpperCase() == 'ACTION')
			{
				tbody += '<td>' +
							'<ul class="icons-list" style="text-align: center;">' +
								'<li class="text-danger-600"><a href="#" data-val="' + val_data + '" data-toggle="modal" data-target="' + id_table + '-delete-modal"><i class="icon-trash"></i></a></li>' +
							'</ul>' +
						'</td>';
			}
			else if(key.trim().toUpperCase()  == 'RADIO'){
				tbody += '<td class="text-center">' + 
							'<input type="radio" data-val="' + val_data + '" name="action-radio">' +
						 '</td>';					
			}
			else if(key.trim().toUpperCase()  == 'CHECKBOX'){
				tbody += '<td class="text-center">' + 
							'<input type="checkbox" data-val="' + val_data + '" name="action-checkbox">' +
						 '</td>';					
			}
			else
			{
				tbody += '<td>' + val_data + '</td>';
			}
		});
		tbody += '</tr>';
	});
	tbody += '</tbody>' + script;
	/*-----End Add tbody-----*/
	$(id_table).html(thead + tbody);
	$('.table').removeClass("datatable-button-init-basic");
}

//#endregion ---------------- End: Get list msd ----------------


//#region ---------------- Begin: Add new config ----------------

function iqc_msd_config_get_cmb_mfr_name(cust_kp_no) {
    data_input = {
        'IN_DB': iqc_msd_config_in_dp,
        'IN_SP': iqc_msd_config_in_sp,
        'IN_EVENT': 'GET_CMB_MFR_NAME',
        'IN_DATA': '{"CUST_KP_NO": "' + cust_kp_no + '"}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    $('#iqc_msd_config_mfr_name option').remove();
                    $('#iqc_msd_config_mfr_name').append('<option value="">Choose MFR_NAME</option>');
                    dt.forEach(element => {
                        $('#iqc_msd_config_mfr_name').append('<option value="'+element.MFR_NAME+'">'+element.MFR_NAME+'</option>');
                    });
                }
                else {
                    $('#iqc_msd_config_mfr_name option').remove();
                    $('#iqc_msd_config_mfr_name').append('<option value="">NO MFR_NAME DATA</option>');
                }
            } else {
                iqc_msd_config_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            iqc_msd_config_show_message("Call API Fail", error, "#EF5350", "error")
        });
}

function iqc_msd_config_get_cmb_mfr_kp_no(cust_kp_no, mfr_name) {
    data_input = {
        'IN_DB': iqc_msd_config_in_dp,
        'IN_SP': iqc_msd_config_in_sp,
        'IN_EVENT': 'GET_CMB_MFR_KP_NO',
        'IN_DATA': '{"CUST_KP_NO": "' + cust_kp_no + '", "MFR_NAME": "' + mfr_name + '"}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    $('#iqc_msd_config_mfr_kp_no option').remove();
                    $('#iqc_msd_config_mfr_kp_no').append('<option value="">Choose MFR_KP_NO</option>');
                    dt.forEach(element => {
                        $('#iqc_msd_config_mfr_kp_no').append('<option value="'+element.MFR_KP_NO+'">'+element.MFR_KP_NO+'</option>');
                    });
                }
                else {
                    $('#iqc_msd_config_mfr_kp_no option').remove();
                    $('#iqc_msd_config_mfr_kp_no').append('<option value="">NO MFR_KP_NO DATA</option>');
                }
            } else {
                iqc_msd_config_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            iqc_msd_config_show_message("Call API Fail", error, "#EF5350", "error")
        });
}

function iqc_msd_config_add_config(cust_kp_no, mfr_name, mfr_kp_no, kp_level, control_time, roast_time, emp_no) {
    data_input = {
        'IN_DB': iqc_msd_config_in_dp,
        'IN_SP': iqc_msd_config_in_sp,
        'IN_EVENT': 'ADD_CONFIG',
        'IN_DATA': '{"CUST_KP_NO": "' + cust_kp_no 
        + '", "MFR_NAME": "' + mfr_name 
        + '", "MFR_KP_NO": "' + mfr_kp_no 
        + '", "KP_LEVEL": "' + kp_level 
        + '", "CONTROL_TIME": "' + control_time 
        + '", "ROAST_TIME": "' + roast_time 
        + '", "EMP_NO": "' + emp_no 
        + '"}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    iqc_msd_config_reset_data_table();
                    iqc_msd_config_get_list_msd();
                    iqc_msd_config_show_message("SUCCESS", "ADD MSD CONFIG SUCCESSFULLY.", "green", "success");
                }
            } else {
                iqc_msd_config_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            iqc_msd_config_show_message("Call API Fail", error, "#EF5350", "error")
        });
}

//#endregion ---------------- End: Add new config ----------------


//#region ---------------- Begin: Delete config ----------------

function iqc_msd_config_delete_config(iqc_msd_config_rowid, login_emp, ip_client) {
    data_input = {
        'IN_DB': iqc_msd_config_in_dp,
        'IN_SP': iqc_msd_config_in_sp,
        'IN_EVENT': 'DELETE_CONFIG',
        'IN_DATA': '{"ROW_ID": "' + iqc_msd_config_rowid 
        + '", "LOGIN_EMP": "' + login_emp 
        + '", "IP_CLIENT": "' + ip_client 
        + '"}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    iqc_msd_config_reset_data_table();
                    iqc_msd_config_get_list_msd();
                    iqc_msd_config_show_message("SUCCESS", "DELETE MSD CONFIG SUCCESSFULLY.", "green", "success");
                }
            } else {
                iqc_msd_config_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            iqc_msd_config_show_message("Call API Fail", error, "#EF5350", "error")
        });
}

//#endregion ---------------- End: Delete config ----------------


//#region ---------------- Begin: Search data ----------------

function iqc_msd_config_search_data(text_search) {
    data_input = {
        'IN_DB': iqc_msd_config_in_dp,
        'IN_SP': iqc_msd_config_in_sp,
        'IN_EVENT': 'SEARCH_DATA',
        'IN_DATA': '{"TEXT_SEARCH": "' + text_search + '"}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    iqc_msd_config_reset_data_table();
                    iqc_msd_config_show_datagrid(dt, '#iqc_msd_config_data_table', script_input);
                }
                else {
                    iqc_msd_config_show_message("Error", "NO DATA", "#EF5350", "error")
                }
            } else {
                iqc_msd_config_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            iqc_msd_config_show_message("Call API Fail", error, "#EF5350", "error")
        });
}

//#endregion ---------------- End: Search data ----------------


//#region ---------------- Begin: General functions ----------------

function iqc_msd_config_show_message(title, text, color, type) {
    swal({
        title: title,
        text: text,
        confirmButtonColor: color,
        type: type
    });
}

function iqc_msd_config_reset_data_table() {
    $('#iqc_msd_config_div_data_table').html('<table id="iqc_msd_config_data_table" class="table datatable-basic datatable-button-init-basic table-bordered table-striped table-hover"></table>');
}

//#endregion ---------------- End: General functions ----------------