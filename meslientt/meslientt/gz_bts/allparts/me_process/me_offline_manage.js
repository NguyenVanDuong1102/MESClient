me_offline_manage_in_dp = sessionStorage.getItem("DB_NAME");
me_offline_manage_in_sp = "MES1.ME_OFFLINE_MANAGE";

let me_offline_manage_rowid = '';
let me_offline_manage_smt_code = '';
let me_offline_manage_old_slot_no = '';
let me_offline_manage_old_kp_no = '';
let me_offline_manage_dt;
let script_input = '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';

$(function(){
    //#region ---------------- Begin: Get product data ----------------
    me_offline_manage_init_ui();

    me_offline_manage_get_product();

    $('#me_offline_manage_product').on('change keyup', function(){
        me_offline_manage_clear_values_1();
        let p_no = $('#me_offline_manage_product').val();
        if (p_no !== '') {
            me_offline_manage_get_version(p_no);
        }
    });

    $('#me_offline_manage_version').on('change keyup', function(){
        me_offline_manage_clear_values_2();
        let p_no = $('#me_offline_manage_product').val();
        let p_version = $('#me_offline_manage_version').val();
        if (p_no !== '' && p_version !== '') {
            me_offline_manage_get_desc(p_no, p_version);
            me_offline_manage_get_program(p_no, p_version);
        }
    });

    $('#me_offline_manage_program').on('change keyup', function(){
        me_offline_manage_clear_values_3();
        let p_no = $('#me_offline_manage_product').val();
        let p_version = $('#me_offline_manage_version').val();
        let program_name = $('#me_offline_manage_program').val();
        if (p_no !== '' && p_version !== '' && program_name !== '') {
            me_offline_manage_get_program_comment(p_no, p_version, program_name);
        }
    });

    $('#me_offline_manage_comment').on('change keyup', function(){
        me_offline_manage_clear_values_4();
        let p_no = $('#me_offline_manage_product').val();
        let p_version = $('#me_offline_manage_version').val();
        let program_name = $('#me_offline_manage_program').val();
        let comment = $('#me_offline_manage_comment').val();
        if (p_no !== '' && p_version !== '' && program_name !== '' && comment !== '') {
            me_offline_manage_get_smt_type(p_no, p_version, program_name, comment);
        }
    });

    $('#me_offline_manage_smt_type').on('change keyup', function(){
        let p_no = $('#me_offline_manage_product').val();
        let p_version = $('#me_offline_manage_version').val();
        let program_name = $('#me_offline_manage_program').val();
        let comment = $('#me_offline_manage_comment').val();
        let smt_type = $('#select2-me_offline_manage_smt_type-container').text();
        me_offline_manage_get_doc_ver(p_no, p_version, program_name, comment, smt_type);
    });

    $('#me_offline_manage_doc_ver').on('change keyup', function(){
        let p_no = $('#me_offline_manage_product').val();
        let p_version = $('#me_offline_manage_version').val();
        let program_name = $('#me_offline_manage_program').val();
        let comment = $('#me_offline_manage_comment').val();
        let smt_type = $('#select2-me_offline_manage_smt_type-container').text();
        let p_doc = $('#me_offline_manage_doc_ver').val();
        me_offline_manage_get_sheet_name(p_no, p_version, program_name, comment, smt_type, p_doc);
    });
    
    $('#me_offline_manage_sheet').on('change keyup', function(){
        let p_no = $('#me_offline_manage_product').val();
        let p_version = $('#me_offline_manage_version').val();
        let program_name = $('#me_offline_manage_program').val();
        let comment = $('#me_offline_manage_comment').val();
        let smt_type = $('#select2-me_offline_manage_smt_type-container').text();
        let p_doc = $('#me_offline_manage_doc_ver').val();
        let sheet_name = $('#select2-me_offline_manage_sheet-container').text();
        me_offline_manage_get_setup_sheet(p_no, p_version, program_name, comment, smt_type, p_doc, sheet_name);
    });

    //#endregion ---------------- End: Get product data ----------------

    //#region ---------------- Begin: Drop function ----------------
    $('#me_offline_manage_btn_confirm_drop').click(function(){
        me_offline_manage_drop_setup_sheet();
    });
    //#endregion ---------------- End: Drop function ----------------

    //#region ---------------- Begin: Modify function ----------------
    $('#me_offline_manage_data_table_setup_sheet-update-modal').on('show.bs.modal', function (event) {
        me_offline_manage_rowid = $(event.relatedTarget).data('val');
        me_offline_manage_get_data_by_rowid(me_offline_manage_rowid, 'modify');
    });

    $('#me_offline_manage_btnconfirm_modify').click(function(){
        me_offline_manage_modify_setup_sheet();
    });
    //#endregion ---------------- End: Modify function ----------------

    //#region ---------------- Begin: Replace KP function ----------------
    $('#me_offline_manage_data_table_setup_sheet-replace-kp-modal').on('show.bs.modal', function (event) {
        me_offline_manage_rowid = $(event.relatedTarget).data('val');
        me_offline_manage_get_data_by_rowid(me_offline_manage_rowid, 'replace_kp');
    });

    $('#me_offline_manage_replace_kp_no_3').keypress(function(event){
        if (event.which === 13){
            event.preventDefault();
            me_offline_manage_add_new_replace_kp();
        }
    });

    $('#me_offline_manage_btn_add_replace_kp').click(function(){
        me_offline_manage_add_new_replace_kp();
    });

    $('#me_offline_manage_btn_delete_replace_kp').click(function(){
        me_offline_manage_delete_replace_kp();
    });
    //#endregion ---------------- End: Replace KP function ----------------

    //#region ---------------- Begin: Export function ----------------
    $('#me_offline_manage_btn_export').click(function(){
        me_offline_manage_export();
    });
    //#endregion ---------------- End: Export function ----------------
});

//#region ---------------- Begin: General functions ----------------
function me_offline_manage_init_ui() {
    $(".select-single-tags").select2({
        tags: true
    });
}

function me_offline_manage_clear_values_1() {
    me_offline_manage_smt_code = '';
    me_offline_manage_old_slot_no = '';
    me_offline_manage_old_kp_no = '';
    $('#me_offline_manage_version option').remove();
    $('#me_offline_manage_program option').remove();
    $('#me_offline_manage_comment option').remove();
    $('#me_offline_manage_smt_type option').remove();
    $('#me_offline_manage_doc_ver option').remove();
    $('#me_offline_manage_sheet option').remove();
    $('#me_offline_manage_station option').remove();
    $('#select2-me_offline_manage_version-container').text('');
    $('#select2-me_offline_manage_program-container').text('');
    $('#select2-me_offline_manage_comment-container').text('');
    $('#select2-me_offline_manage_smt_type-container').text('');
    $('#select2-me_offline_manage_doc_ver-container').text('');
    $('#select2-me_offline_manage_sheet-container').text('');
    $('#me_offline_manage_desc').val('');
    me_offline_manage_reset_data_table();
}

function me_offline_manage_clear_values_2() {
    me_offline_manage_smt_code = '';
    me_offline_manage_old_slot_no = '';
    me_offline_manage_old_kp_no = '';
    $('#me_offline_manage_program option').remove();
    $('#me_offline_manage_comment option').remove();
    $('#me_offline_manage_smt_type option').remove();
    $('#me_offline_manage_doc_ver option').remove();
    $('#me_offline_manage_sheet option').remove();
    $('#me_offline_manage_station option').remove();
    $('#select2-me_offline_manage_program-container').text('');
    $('#select2-me_offline_manage_comment-container').text('');
    $('#select2-me_offline_manage_smt_type-container').text('');
    $('#select2-me_offline_manage_doc_ver-container').text('');
    $('#select2-me_offline_manage_sheet-container').text('');
    $('#me_offline_manage_desc').val('');
    me_offline_manage_reset_data_table();
}

function me_offline_manage_clear_values_3() {
    me_offline_manage_smt_code = '';
    me_offline_manage_old_slot_no = '';
    me_offline_manage_old_kp_no = '';
    $('#me_offline_manage_comment option').remove();
    $('#me_offline_manage_smt_type option').remove();
    $('#me_offline_manage_doc_ver option').remove();
    $('#me_offline_manage_sheet option').remove();
    $('#me_offline_manage_station option').remove();
    $('#select2-me_offline_manage_comment-container').text('');
    $('#select2-me_offline_manage_smt_type-container').text('');
    $('#select2-me_offline_manage_doc_ver-container').text('');
    $('#select2-me_offline_manage_sheet-container').text('');
    me_offline_manage_reset_data_table();
}

function me_offline_manage_clear_values_4() {
    me_offline_manage_smt_code = '';
    me_offline_manage_old_slot_no = '';
    me_offline_manage_old_kp_no = '';
    $('#me_offline_manage_smt_type option').remove();
    $('#me_offline_manage_doc_ver option').remove();
    $('#me_offline_manage_sheet option').remove();
    $('#me_offline_manage_station option').remove();
    $('#select2-me_offline_manage_smt_type-container').text('');
    $('#select2-me_offline_manage_doc_ver-container').text('');
    $('#select2-me_offline_manage_sheet-container').text('');
    me_offline_manage_reset_data_table();
}

function me_offline_manage_show_message(title, text, color, type) {
    swal({
        title: title,
        text: text,
        confirmButtonColor: color,
        type: type
    });
}

function me_offline_manage_reset_data_table() {
    $('#me_offline_manage_div_data_table_setup_sheet')
    .html('<table id="me_offline_manage_data_table_setup_sheet" class="table datatable-basic datatable-button-init-basic table-bordered table-striped table-hover"></table>');
}

function me_offline_manage_show_datagrid(dt, id_table, script) {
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
								'<li class="text-primary-600"><a href="#" data-val="' + val_data + '" data-toggle="modal" data-target="' + id_table + '-update-modal"><i class="icon-pencil7"></i></a></li>' +
								'<li class="text-success-600"><a href="#" data-val="' + val_data + '" data-toggle="modal" data-target="' + id_table + '-replace-kp-modal" style="margin-left: 8px;"><i class="icon-stack2"></i></a></li>' +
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
//#endregion ---------------- End: General functions ----------------

//#region ---------------- Begin: Get product data ----------------
function me_offline_manage_get_product() {
    data_input = {
        'IN_DB': me_offline_manage_in_dp,
        'IN_SP': me_offline_manage_in_sp,
        'IN_EVENT': 'GET_PRODUCT',
        'IN_DATA': '{}'
    }
    $('#me_offline_manage_product option').remove();
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    let options_html = '<option value="">Choose product</option>';;
                    dt.forEach(element => {
                        options_html += `<option value="${element.P_NO}">${element.P_NO}</option>`;
                    });
                    $('#me_offline_manage_product').html(options_html);
                }
                else {
                    $('#me_offline_manage_product').append('<option value="">NO DATA</option>');
                }
            } else {
                me_offline_manage_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            me_offline_manage_show_message("Call API Fail", error, "#EF5350", "error")
        });
}

function me_offline_manage_get_version(p_no) {
    data_input = {
        'IN_DB': me_offline_manage_in_dp,
        'IN_SP': me_offline_manage_in_sp,
        'IN_EVENT': 'GET_VERSION',
        'IN_DATA': '{"P_NO": "' + p_no + '"}'
    }
    $('#me_offline_manage_version option').remove();
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    let options_html = '<option value="">Choose version</option>';
                    dt.forEach(element => {
                        options_html += `<option value="${element.P_VERSION}">${element.P_VERSION}</option>`;
                    });
                    $('#me_offline_manage_version').html(options_html);
                }
                else {
                    $('#me_offline_manage_version').append('<option value="">NO DATA</option>');
                }
            } else {
                me_offline_manage_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            me_offline_manage_show_message("Call API Fail", error, "#EF5350", "error")
        });
}

function me_offline_manage_get_desc(p_no, p_version) {
    data_input = {
        'IN_DB': me_offline_manage_in_dp,
        'IN_SP': me_offline_manage_in_sp,
        'IN_EVENT': 'GET_DESC',
        'IN_DATA': '{"P_NO": "' + p_no + '", "P_VERSION": "' + p_version + '"}'
    }
    $('#me_offline_manage_desc option').remove();
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    $('#me_offline_manage_desc').val(dt[0].P_DESC);
                }
            } else {
                me_offline_manage_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            me_offline_manage_show_message("Call API Fail", error, "#EF5350", "error")
        });
}

function me_offline_manage_get_program(p_no, p_version) {
    data_input = {
        'IN_DB': me_offline_manage_in_dp,
        'IN_SP': me_offline_manage_in_sp,
        'IN_EVENT': 'GET_PROGRAM',
        'IN_DATA': '{"P_NO": "' + p_no + '", "P_VERSION": "' + p_version + '"}'
    }
    $('#me_offline_manage_program option').remove();
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    let options_html = '<option value="">Choose program</option>';
                    dt.forEach(element => {
                        options_html += `<option value="${element.PROGRAM_NAME}">${element.PROGRAM_NAME}</option>`;
                    });
                    $('#me_offline_manage_program').html(options_html);
                }
                else {
                    $('#me_offline_manage_program').append('<option value="">NO DATA</option>');
                }
            } else {
                me_offline_manage_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            me_offline_manage_show_message("Call API Fail", error, "#EF5350", "error")
        });
}

function me_offline_manage_get_program_comment(p_no, p_version, program_name) {
    data_input = {
        'IN_DB': me_offline_manage_in_dp,
        'IN_SP': me_offline_manage_in_sp,
        'IN_EVENT': 'GET_PROGRAM_COMMENT',
        'IN_DATA': '{"P_NO": "' + p_no + '", "P_VERSION": "' + p_version + '", "PROGRAM_NAME": "' + program_name +'"}'
    }
    $('#me_offline_manage_comment option').remove();
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    let options_html = '<option value="">Choose comment</option>';
                    dt.forEach(element => {
                        options_html += `<option value="${element.PROGRAM_COMMENT}">${element.PROGRAM_COMMENT}</option>`;
                    });
                    $('#me_offline_manage_comment').html(options_html);
                }
                else {
                    $('#me_offline_manage_comment').append('<option value="">NO DATA</option>');
                }
            } else {
                me_offline_manage_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            me_offline_manage_show_message("Call API Fail", error, "#EF5350", "error")
        });
}

function me_offline_manage_get_smt_type(p_no, p_version, program_name, comment) {
    data_input = {
        'IN_DB': me_offline_manage_in_dp,
        'IN_SP': me_offline_manage_in_sp,
        'IN_EVENT': 'GET_SMT_TYPE',
        'IN_DATA': '{"P_NO": "' + p_no 
        + '", "P_VERSION": "' + p_version 
        + '", "PROGRAM_NAME": "' + program_name
        + '", "PROGRAM_COMMENT": "' + comment +'"}'
    }
    $('#me_offline_manage_smt_type option').remove();
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    let options_html = '<option value="">Choose value</option>';
                    dt.forEach(element => {
                        options_html += `<option value="${element.SMT_TYPE}">${element.SMT_TYPE}</option>`;
                    });
                    $('#me_offline_manage_smt_type').html(options_html);
                    $('#select2-me_offline_manage_smt_type-container').text(dt[0].SMT_TYPE);
                    // $('#me_offline_manage_smt_type').val(dt[0].SMT_TYPE);
                    me_offline_manage_get_doc_ver(p_no, p_version, program_name, comment, dt[0].SMT_TYPE);
                }
                else {
                    $('#me_offline_manage_smt_type').append('<option value="">NO DATA</option>');
                }
            } else {
                me_offline_manage_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            me_offline_manage_show_message("Call API Fail", error, "#EF5350", "error")
        });
}

function me_offline_manage_get_doc_ver(p_no, p_version, program_name, comment, smt_type) {
    data_input = {
        'IN_DB': me_offline_manage_in_dp,
        'IN_SP': me_offline_manage_in_sp,
        'IN_EVENT': 'GET_DOC_VERSION',
        'IN_DATA': '{"P_NO": "' + p_no 
        + '", "P_VERSION": "' + p_version 
        + '", "PROGRAM_NAME": "' + program_name
        + '", "PROGRAM_COMMENT": "' + comment
        + '", "SMT_TYPE": "' + smt_type +'"}'
    }
    $('#me_offline_manage_doc_ver option').remove();
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    let options_html = '<option value="">Choose value</option>';
                    dt.forEach(element => {
                        options_html += `<option value="${element.DOC_VERSION}">${element.DOC_VERSION}</option>`;
                    });
                    $('#me_offline_manage_doc_ver').html(options_html);

                    $('#select2-me_offline_manage_doc_ver-container').text(dt[0].DOC_VERSION);
                    me_offline_manage_get_sheet_name(p_no, p_version, program_name, comment, smt_type, dt[0].DOC_VERSION);
                }
                else {
                    $('#me_offline_manage_doc_ver').append('<option value="">NO DATA</option>');
                }
            } else {
                me_offline_manage_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            me_offline_manage_show_message("Call API Fail", error, "#EF5350", "error")
        });
}

function me_offline_manage_get_sheet_name(p_no, p_version, program_name, comment, smt_type, doc_ver) {
    data_input = {
        'IN_DB': me_offline_manage_in_dp,
        'IN_SP': me_offline_manage_in_sp,
        'IN_EVENT': 'GET_SHEET_NAME',
        'IN_DATA': '{"P_NO": "' + p_no 
        + '", "P_VERSION": "' + p_version 
        + '", "PROGRAM_NAME": "' + program_name
        + '", "PROGRAM_COMMENT": "' + comment
        + '", "SMT_TYPE": "' + smt_type
        + '", "DOC_VERSION": "' + doc_ver +'"}'
    }
    // console.log('data_input: ' + JSON.stringify(data_input, null, 2))
    $('#me_offline_manage_sheet option').remove();
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                // console.log('sheet_name: ' + JSON.stringify(response, null, 2));
                if (dt.length > 0) {
                    let options_html = '<option value="">Choose value</option>';
                    dt.forEach(element => {
                        options_html += `<option value="${element.SHEET_NAME}">${element.SHEET_NAME}</option>`;
                    });
                    $('#me_offline_manage_sheet').html(options_html);
                    $('#select2-me_offline_manage_sheet-container').text(dt[0].SHEET_NAME);
                    me_offline_manage_get_setup_sheet(p_no, p_version, program_name, comment, smt_type, doc_ver, dt[0].SHEET_NAME);
                }
                else {
                    $('#me_offline_manage_sheet').append('<option value="">NO DATA</option>');
                }
            } else {
                me_offline_manage_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            me_offline_manage_show_message("Call API Fail", error, "#EF5350", "error")
        });
}

function me_offline_manage_get_setup_sheet(p_no, p_version, program_name, comment, smt_type, doc_ver, sheet_name) {
    data_input = {
        'IN_DB': me_offline_manage_in_dp,
        'IN_SP': me_offline_manage_in_sp,
        'IN_EVENT': 'GET_SETUP_SHEET',
        'IN_DATA': '{"P_NO": "' + p_no 
        + '", "P_VERSION": "' + p_version 
        + '", "PROGRAM_NAME": "' + program_name
        + '", "PROGRAM_COMMENT": "' + comment
        + '", "SMT_TYPE": "' + smt_type
        + '", "DOC_VERSION": "' + doc_ver
        + '", "SHEET_NAME": "' + sheet_name +'"}'
    }

    $('#me_offline_manage_product').val(p_no);
    $('#me_offline_manage_version').val(p_version);
    $('#me_offline_manage_program').val(program_name);
    $('#me_offline_manage_comment').val(comment);
    $('#me_offline_manage_smt_type').val(smt_type);
    $('#me_offline_manage_doc_ver').val(doc_ver);
    $('#me_offline_manage_sheet').val(sheet_name);

    // console.log(JSON.stringify(data_input, null, 2));
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    me_offline_manage_smt_code = dt[0].SMT_CODE;
                    me_offline_manage_reset_data_table();
                    me_offline_manage_show_datagrid(dt, '#me_offline_manage_data_table_setup_sheet', script_input);
                    me_offline_manage_get_station(dt[0].SMT_CODE);
                }
            } else {
                me_offline_manage_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            me_offline_manage_show_message("Call API Fail", error, "#EF5350", "error")
        });
}

function me_offline_manage_get_station(smt_code) {
    data_input = {
        'IN_DB': me_offline_manage_in_dp,
        'IN_SP': me_offline_manage_in_sp,
        'IN_EVENT': 'GET_STATION',
        'IN_DATA': '{"SMT_CODE": "' + smt_code + '"}'
    }
    $('#me_offline_manage_station option').remove();
    call_api(data_input)
        .then(response => {
            console.log(`SMT_CODE: ${smt_code} GET STATION: ` + JSON.stringify(response, null, 2));
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    let options_html = '';
                    dt.forEach(element => {
                        options_html += `<option value="${element.MACHINE_SN}">${element.MACHINE_SN}</option>`;
                    });
                    $('#me_offline_manage_station').html(options_html);
                }
                else {
                    $('#me_offline_manage_station').append('<option value="">NO DATA</option>');
                }
            } else {
                me_offline_manage_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            me_offline_manage_show_message("Call API Fail", error, "#EF5350", "error")
        });
}

function me_offline_manage_get_data_by_rowid(me_offline_manage_rowid, modal_type) {
    let p_no = $('#me_offline_manage_product').val();
    let p_version = $('#me_offline_manage_version').val();
    let desc = $('#me_offline_manage_desc').val();
    let program_name = $('#me_offline_manage_program').val();
    let comment = $('#me_offline_manage_comment').val();
    let doc_ver = $('#select2-me_offline_manage_doc_ver-container').text();
    let sheet_name = $('#select2-me_offline_manage_sheet-container').text();
    let smt_type = $('#select2-me_offline_manage_smt_type-container').text();

    if (modal_type == 'modify') {
        $('#me_offline_manage_product_2').val(p_no);
        $('#me_offline_manage_version_2').val(p_version);
        $('#me_offline_manage_desc_2').val(desc);
        $('#me_offline_manage_program_2').val(program_name);
        $('#me_offline_manage_comment_2').val(comment);
        $('#me_offline_manage_doc_ver_2').val(doc_ver);
        $('#me_offline_manage_sheet_2').val(sheet_name);
        $('#me_offline_manage_smt_type_2').val(smt_type);
    }
    else if (modal_type == 'replace_kp'){
        $('#me_offline_manage_p_no_3').val(p_no);
        $('#me_offline_manage_p_ver_3').val(p_version);
    }

    const data_input = {
        'IN_DB': me_offline_manage_in_dp,
        'IN_SP': me_offline_manage_in_sp,
        'IN_EVENT': 'GET_DATA_BY_ROWID',
        'IN_DATA': '{"ROW_ID": "' + me_offline_manage_rowid + '"}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                let dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    if (modal_type == 'modify') {
                        $('#me_offline_manage_slot_2').val(dt[0].SLOT_NO);
                        $('#me_offline_manage_feeder_type_2').val(dt[0].FEEDER_TYPE);
                        $('#me_offline_manage_kp_no_2').val(dt[0].KP_NO);
                        $('#me_offline_manage_avl_2').val(dt[0].AVL);
                        $('#me_offline_manage_standard_qty_2').val(dt[0].STANDARD_QTY);
                        $('#me_offline_manage_process_2').val(dt[0].PROCESS_FLAG);
                        $('#me_offline_manage_support_pin_2').val(dt[0].SUPPORT_PIN);
                        $('#me_offline_manage_remark_2').val(dt[0].REMARKS);
                        $('#me_offline_manage_location_2').val(dt[0].LOCATION);
                        me_offline_manage_old_slot_no = dt[0].SLOT_NO;
                        me_offline_manage_old_kp_no = dt[0].KP_NO;
                    }
                    else if (modal_type == 'replace_kp'){
                        $('#me_offline_manage_slot_3').val(dt[0].SLOT_NO);
                        $('#me_offline_manage_kp_no_3').val(dt[0].KP_NO);
                        $('#me_offline_manage_qty_3').val(dt[0].STANDARD_QTY);
                        $('#me_offline_manage_smt_code_3').val(dt[0].SMT_CODE);
                        me_offline_manage_get_list_replace_kp_data(dt[0].SMT_CODE, dt[0].SLOT_NO, dt[0].KP_NO);
                    }
                }
                else {
                    me_offline_manage_show_message("Error", "NO DATA", "#EF5350", "error")
                }
            } else {
                me_offline_manage_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            me_offline_manage_show_message("Call API Fail", error, "#EF5350", "error")
        });
}
//#endregion ---------------- End: Get product data ----------------

//#region ---------------- Begin: Drop function ----------------
function me_offline_manage_drop_setup_sheet() {
    let p_no = $('#me_offline_manage_product').val();
    let p_version = $('#me_offline_manage_version').val();
    let program_name = $('#me_offline_manage_program').val();
    let comment = $('#me_offline_manage_comment').val();
    let smt_type = $('#me_offline_manage_smt_type').val();
    let doc_ver = $('#me_offline_manage_doc_ver').val();
    let sheet_name = $('#me_offline_manage_sheet').val();
    let login_emp = sessionStorage.getItem("EMP_NO").trim();
    let ip_client = sessionStorage.getItem("IP_CLIENT").trim();

    if (p_no === '' || p_version === '' || program_name === '' || comment === '' || smt_type === '' || 
        doc_ver === '' || sheet_name === '' || login_emp === '' || ip_client === '' || me_offline_manage_smt_code === ''
    ) {
        me_offline_manage_show_message("Error", "PLEASE ENTER FULL DATA.", "#EF5350", "error");
    }
    else {
        data_input = {
            'IN_DB': me_offline_manage_in_dp,
            'IN_SP': me_offline_manage_in_sp,
            'IN_EVENT': 'DROP_SETUP_SHEET',
            'IN_DATA': '{"SMT_CODE": "' + me_offline_manage_smt_code 
            + '", "EMP_NO": "' + login_emp
            + '", "IP_CLIENT": "' + ip_client +'"}'
        }
        call_api(data_input)
            .then(response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                    var dt = RemoveNull(response.Data);
                    if (dt.length > 0) {
                        me_offline_manage_clear_values_1();
                        me_offline_manage_show_message("SUCCESS", "DROP SETUP SHEET SUCCESSFULLY.", "green", "success");
                    }
                } else {
                    me_offline_manage_show_message("Error", response.Message, "#EF5350", "error")
                }
            })
            .catch(error => {
                me_offline_manage_show_message("Call API Fail", error, "#EF5350", "error")
            });
    }
}
//#endregion ---------------- End: Drop function ----------------

//#region ---------------- Begin: Modify function ----------------
function me_offline_manage_modify_setup_sheet() {
    let smt_code = me_offline_manage_smt_code;
    let slot_no_old = me_offline_manage_old_slot_no;
    let slot_no = $('#me_offline_manage_slot_2').val();
    let kp_no_old = me_offline_manage_old_kp_no;
    let kp_no = $('#me_offline_manage_kp_no_2').val();
    let feeder_type = $('#me_offline_manage_feeder_type_2').val();
    let avl = $('#me_offline_manage_avl_2').val();
    let process_flag = $('#me_offline_manage_process_2').val();
    let standard_qty = $('#me_offline_manage_standard_qty_2').val();
    let program_name = $('#me_offline_manage_program_2').val();
    let comment = $('#me_offline_manage_comment_2').val();
    let smt_type = $('#me_offline_manage_smt_type_2').val();
    let sheet_name = $('#me_offline_manage_sheet_2').val();
    let doc_ver = $('#me_offline_manage_doc_ver_2').val();
    let support_pin = $('#me_offline_manage_support_pin_2').val();
    let remarks = $('#me_offline_manage_remark_2').val();
    let emp_no = sessionStorage.getItem("EMP_NO").trim();
    let ip_client = sessionStorage.getItem("IP_CLIENT").trim();

    if (
        smt_code === '' ||
        slot_no_old === '' ||
        slot_no === '' ||
        kp_no_old === '' ||
        kp_no === '' ||
        feeder_type === '' ||
        avl === '' ||
        process_flag === '' ||
        standard_qty === '' ||
        program_name === '' ||
        comment === '' ||
        smt_type === '' ||
        sheet_name === '' ||
        doc_ver === '' ||
        emp_no === '' ||
        ip_client === ''
    ) {
        me_offline_manage_show_message("Error", "PLEASE ENTER FULL DATA.", "#EF5350", "error");
    }
    else {
        const data_input = {
            'IN_DB': me_offline_manage_in_dp,
            'IN_SP': me_offline_manage_in_sp,
            'IN_EVENT': 'MODIFY_SETUP_SHEET',
            'IN_DATA': '{"SMT_CODE": "' + smt_code 
            + '", "SLOT_NO_OLD": "' + slot_no_old 
            + '", "SLOT_NO": "' + slot_no
            + '", "KP_NO_OLD": "' + kp_no_old
            + '", "KP_NO": "' + kp_no
            + '", "FEEDER_TYPE": "' + feeder_type
            + '", "AVL": "' + avl
            + '", "PROCESS_FLAG": "' + process_flag
            + '", "STANDARD_QTY": "' + standard_qty
            + '", "PROGRAM_NAME": "' + program_name
            + '", "PROGRAM_COMMENT": "' + comment
            + '", "SMT_TYPE": "' + smt_type
            + '", "SHEET_NAME": "' + sheet_name
            + '", "DOC_VERSION": "' + doc_ver
            + '", "SUPPORT_PIN": "' + support_pin
            + '", "REMARKS": "' + remarks
            + '", "EMP_NO": "' + emp_no
            + '", "IP_CLIENT": "' + ip_client +'"}'
        }
        call_api(data_input)
            .then(response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                    let dt = RemoveNull(response.Data);
                    if (dt.length > 0) {
                        me_offline_manage_smt_code = dt[0].SMT_CODE;
                        me_offline_manage_reset_data_table();
                        me_offline_manage_show_datagrid(dt, '#me_offline_manage_data_table_setup_sheet', script_input);
                        me_offline_manage_get_station(dt[0].SMT_CODE);
                        me_offline_manage_show_message("SUCCESS", "MODIFY SETUP SHEET SUCCESSFULLY.", "green", "success");
                    }
                } 
                else {
                    me_offline_manage_show_message("Error", response.Message, "#EF5350", "error")
                }
            })
            .catch(error => {
                me_offline_manage_show_message("Call API Fail", error, "#EF5350", "error")
            });
    }
}
//#endregion ---------------- End: Modify function ----------------

//#region ---------------- Begin: Replace KP function ----------------
function me_offline_manage_get_list_replace_kp_data(smt_code, slot_no, kp_no) {
    data_input = {
        'IN_DB': me_offline_manage_in_dp,
        'IN_SP': me_offline_manage_in_sp,
        'IN_EVENT': 'GET_REPLACE_KP_DATA',
        'IN_DATA': '{"SMT_CODE": "' + smt_code + '", "SLOT_NO": "' + slot_no + '", "KP_NO": "' + kp_no +'"}'
    }
    $('#me_offline_manage_list_replace_kp_no_3 option').remove();
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    let options_html = '<option value="">Choose value</option>';
                    dt.forEach(element => {
                        options_html += `<option value="${element.REPLACE_KP_NO}">${element.REPLACE_KP_NO} --- ${element.CUST_KP_DESC}</option>`;
                    });
                    $('#me_offline_manage_list_replace_kp_no_3').html(options_html);
                }
                else {
                    $('#me_offline_manage_list_replace_kp_no_3').append('<option value="">NO DATA</option>');
                }
            } else {
                me_offline_manage_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            me_offline_manage_show_message("Call API Fail", error, "#EF5350", "error")
        });
}

function me_offline_manage_add_new_replace_kp() {
    let replace_kp = $('#me_offline_manage_replace_kp_no_3').val();
    let kp_no = $('#me_offline_manage_kp_no_3').val();
    let smt_code = $('#me_offline_manage_smt_code_3').val();
    let slot_no = $('#me_offline_manage_slot_3').val(); 
    let p_no = $('#me_offline_manage_p_no_3').val(); 
    let p_version = $('#me_offline_manage_p_ver_3').val(); 
    let standard_qty = $('#me_offline_manage_qty_3').val();
    let emp_no = sessionStorage.getItem("EMP_NO").trim();
    let ip_client = sessionStorage.getItem("IP_CLIENT").trim();

    if (
        replace_kp === '' ||
        kp_no === '' ||
        smt_code === '' ||
        slot_no === '' ||
        p_no === '' ||
        p_version === '' ||
        standard_qty === '' ||
        emp_no === '' ||
        ip_client === ''
    ) {
        me_offline_manage_show_message("Error", "PLEASE ENTER FULL DATA. (EXCEPT LIST REPLACE_KP_NO)", "#EF5350", "error");
    }
    else {
        const data_input = {
            'IN_DB': me_offline_manage_in_dp,
            'IN_SP': me_offline_manage_in_sp,
            'IN_EVENT': 'ADD_NEW_REPLACE_KP',
            'IN_DATA': '{"REPLACE_KP": "' + replace_kp 
            + '", "KP_NO": "' + kp_no 
            + '", "SMT_CODE": "' + smt_code
            + '", "SLOT_NO": "' + slot_no
            + '", "P_NO": "' + p_no
            + '", "P_VERSION": "' + p_version
            + '", "STANDARD_QTY": "' + standard_qty
            + '", "EMP_NO": "' + emp_no
            + '", "IP_CLIENT": "' + ip_client +'"}'
        }
        call_api(data_input)
            .then(response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                    let dt = RemoveNull(response.Data);
                    if (dt.length > 0) {
                        me_offline_manage_get_list_replace_kp_data(smt_code, slot_no, kp_no);
                        me_offline_manage_show_message("SUCCESS", "ADD NEW REPLACE_KP SUCCESSFULLY.", "green", "success");
                    }
                } 
                else {
                    me_offline_manage_show_message("Error", response.Message, "#EF5350", "error")
                }
            })
            .catch(error => {
                me_offline_manage_show_message("Call API Fail", error, "#EF5350", "error")
            });
    }
}

function me_offline_manage_delete_replace_kp() {
    let replace_kp = $('#me_offline_manage_list_replace_kp_no_3').val();
    let kp_no = $('#me_offline_manage_kp_no_3').val();
    let smt_code = $('#me_offline_manage_smt_code_3').val();
    let slot_no = $('#me_offline_manage_slot_3').val(); 
    let p_no = $('#me_offline_manage_p_no_3').val(); 
    let p_version = $('#me_offline_manage_p_ver_3').val(); 
    let emp_no = sessionStorage.getItem("EMP_NO").trim();
    let ip_client = sessionStorage.getItem("IP_CLIENT").trim();

    if (
        replace_kp === '' ||
        kp_no === '' ||
        smt_code === '' ||
        slot_no === '' ||
        p_no === '' ||
        p_version === '' ||
        emp_no === '' ||
        ip_client === ''
    ) {
        me_offline_manage_show_message("Error", "PLEASE ENTER FULL DATA. (EXCEPT REPLACE_KP_NO)", "#EF5350", "error");
    }
    else {
        const data_input = {
            'IN_DB': me_offline_manage_in_dp,
            'IN_SP': me_offline_manage_in_sp,
            'IN_EVENT': 'DELETE_REPLACE_KP',
            'IN_DATA': '{"REPLACE_KP": "' + replace_kp 
            + '", "KP_NO": "' + kp_no 
            + '", "SMT_CODE": "' + smt_code
            + '", "SLOT_NO": "' + slot_no
            + '", "P_NO": "' + p_no
            + '", "P_VERSION": "' + p_version
            + '", "EMP_NO": "' + emp_no
            + '", "IP_CLIENT": "' + ip_client +'"}'
        }
        call_api(data_input)
            .then(response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                    let dt = RemoveNull(response.Data);
                    if (dt.length > 0) {
                        me_offline_manage_get_list_replace_kp_data(smt_code, slot_no, kp_no);
                        me_offline_manage_show_message("SUCCESS", "DELETE REPLACE_KP SUCCESSFULLY.", "green", "success");
                    }
                } 
                else {
                    me_offline_manage_show_message("Error", response.Message, "#EF5350", "error")
                }
            })
            .catch(error => {
                me_offline_manage_show_message("Call API Fail", error, "#EF5350", "error")
            });
    }
}
//#endregion ---------------- End: Replace KP function ----------------

//#region ---------------- Begin: Export function ----------------
function me_offline_manage_get_data_export() {
    return new Promise((resolve, reject) => {
        if (me_offline_manage_smt_code === '') {
            me_offline_manage_show_message("Error", "SMT CODE IS NULL, PLEASE CHECK.", "#EF5350", "error");
            reject("SMT code is null");
        } else {
            const data_input = {
                'IN_DB': me_offline_manage_in_dp,
                'IN_SP': me_offline_manage_in_sp,
                'IN_EVENT': 'GET_DATA_EXPORT',
                'IN_DATA': '{"SMT_CODE": "' + me_offline_manage_smt_code + '"}'
            };

            call_api(data_input)
                .then(response => {
                    if (response.Message.substring(0, 2).toUpperCase() === 'OK' && response.Code === '1') {
                        let dt = RemoveNull(response.Data);
                        if (!dt || dt.length === 0) {
                            me_offline_manage_show_message("Error", "NO DATA", "#EF5350", "error");
                            reject("No data");
                        } else {
                            me_offline_manage_dt = dt;
                            resolve(dt);
                        }
                    } else {
                        me_offline_manage_show_message("Error", response.Message, "#EF5350", "error");
                        reject(response.Message);
                    }
                })
                .catch(error => {
                    me_offline_manage_show_message("Call API Fail", error, "#EF5350", "error");
                    reject(error);
                });
        }
    });
}

async function me_offline_manage_export() {
    await me_offline_manage_get_data_export();
    const data = me_offline_manage_dt;
    const fileName = $('#me_offline_manage_product').val();
    const sheetName = $('#select2-me_offline_manage_sheet-container').text();
    const modelName = fileName;
    const e_document = $('#select2-me_offline_manage_doc_ver-container').text();
    const comment = $('#me_offline_manage_comment').val();
    const programName = $('#me_offline_manage_program').val();
    const machine = $('#select2-me_offline_manage_smt_type-container').text();
    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');

    if (![fileName, sheetName, modelName, e_document, comment, programName, machine, dateStr].every(Boolean)) {
        return me_offline_manage_show_message("Error", "PLEASE ENTER FULL DATA TO EXPORT.", "#EF5350", "error");
    }

    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet(sheetName);
    const fontArial = { name: 'Arial' };

    // Header merge + title
    [
        ['A1:F1', 'NETWORK  SYSTEM  GROUP', 20],
        ['A2:F2', 'FEEDER  SET  UP SHEET', 18]
    ].forEach(([range, text, size]) => {
        sheet.mergeCells(range);
        const cell = sheet.getCell(range.split(':')[0]);
        Object.assign(cell, {
            value: text,
            font: { ...fontArial, size, bold: true },
            alignment: { horizontal: 'center', vertical: 'center' }
        });
    });

    // Info rows
    const infoCells = [
        ['A3', 'Model Name:', 'B3', modelName],
        ['D3', 'Program Name:', 'E3', programName],
        ['A4', 'Document:', 'B4', e_document],
        ['D4', 'Machine:', 'E4', machine],
        ['A5', 'Comment:', 'B5', comment],
        ['D5', 'Date:', 'E5', dateStr]
    ];
    infoCells.forEach(([k1, v1, k2, v2]) => {
        sheet.getCell(k1).value = v1;
        sheet.getCell(k2).value = v2;
    });
    ['B3:C3', 'E3:F3', 'B4:C4', 'E4:F4', 'B5:C5', 'E5:F5'].forEach(r => sheet.mergeCells(r));

    // Header row
    const headers = ['SLOT NO', 'FEEDER', 'MATERIAL NO', 'AVL', 'DESCRIPTION', 'QTY', 'LOCATION'];
    const headerRow = sheet.getRow(6);
    headers.forEach((text, idx) => {
        const cell = headerRow.getCell(idx + 1);
        cell.value = text;
        cell.font = { ...fontArial, size: 10 };
        cell.alignment = { horizontal: 'center', vertical: 'center' };
    });

    // Dữ liệu bảng
    if (!Array.isArray(data)) return;
    const startDataRow = 7;
    const endDataRow = startDataRow + data.length - 1;
    data.forEach((rowObj, i) => {
        if (!rowObj) return;
        const row = sheet.getRow(startDataRow + i);
        const values = headers.map(h => rowObj[h] ?? '');
        values.forEach((val, j) => {
            const cell = row.getCell(j + 1);
            cell.value = val;
            cell.font = { ...fontArial, size: 10 };
            cell.alignment = {
                vertical: 'middle',
                horizontal: 'center',
                wrapText: headers[j] === 'LOCATION'
            };
        });
        row.height = 13;
        row.commit();
    });

    // Định dạng border cho từng ô
    for (let i = 6; i <= endDataRow; i++) {
        const row = sheet.getRow(i);
        for (let j = 1; j <= headers.length; j++) {
            const cell = row.getCell(j);
            const border = {
                top: { style: 'thin' },
                left: { style: 'thin' },
                bottom: { style: 'thin' },
                right: { style: 'thin' }
            };

            // Double border ngoài cùng
            if (i === 6) border.top = { style: 'double' };
            if (i === endDataRow) border.bottom = { style: 'double' };
            if (j === 1) border.left = { style: 'double' };
            if (j === headers.length) border.right = { style: 'double' };

            cell.border = border;
        }
    }

    // Tự động fit các cột trừ LOCATION
    headers.forEach((h, i) => {
        const col = sheet.getColumn(i + 1);
        if (h === "LOCATION") {
            col.width = 22;
        } else {
            let maxLen = h.length;
            for (let r = startDataRow; r <= endDataRow; r++) {
                const val = sheet.getRow(r).getCell(i + 1).value?.toString() || '';
                maxLen = Math.max(maxLen, val.length);
            }
            col.width = maxLen + 2;
        }
    });

    // Fit riêng cột A & D theo A3, D3
    sheet.getColumn('A').width = Math.max(sheet.getColumn('A').width, sheet.getCell('A3').value?.toString().length + 2);
    sheet.getColumn('D').width = Math.max(sheet.getColumn('D').width, sheet.getCell('D3').value?.toString().length + 2);

    // Dòng ~THE END~
    const endRowIdx = endDataRow + 1;
    const endRow = sheet.getRow(endRowIdx);
    endRow.getCell(1).value = "~THE END~";
    endRow.getCell(1).alignment = { horizontal: 'center', vertical: 'middle' };
    endRow.getCell(1).font = { ...fontArial };
    endRow.getCell(1).border = {
        top: { style: 'thin' },
        left: { style: 'thin' },
        right: { style: 'thin' },
        bottom: { style: 'thin' }
    };
    sheet.mergeCells(`A${endRowIdx}:G${endRowIdx}`);

    // Dòng tổng
    const totalRow = sheet.getRow(endRowIdx + 1);
    headers.forEach((h, i) => {
        totalRow.getCell(i + 1).border = {
            top: { style: 'double' },
            left: { style: 'double' },
            right: { style: 'double' },
            bottom: { style: 'double' }
        };
    });

    // Tổng số lượng QTY
    const qtyCol = headers.indexOf("QTY") + 1;
    if (qtyCol > 0) {
        const range = `${sheet.getColumn(qtyCol).letter}${startDataRow}:${sheet.getColumn(qtyCol).letter}${endDataRow}`;
        totalRow.getCell(qtyCol).value = { formula: `SUM(${range})` };
        totalRow.getCell(qtyCol).font = fontArial;
        totalRow.getCell(qtyCol).alignment = { horizontal: 'center' };
    }

    // Xuất file
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${fileName}.xlsx`;
    link.click();
}

//#endregion ---------------- End: Export function ----------------