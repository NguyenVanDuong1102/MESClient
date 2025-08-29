iqc_kproast_in_db = sessionStorage.getItem("DB_NAME");
iqc_kproast_in_sp = "MES1.IQC_KPROAST";

let script_input = '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';

$(function() {
	$('#iqc_kproast-function-name').html(function_name);	
	//#region ---------------- Begin: GET DATA ----------------
	iqc_kproast_get_data();

	setTimeout(function(){
		iqc_kproast_get_data();
	},300000);
	//#endregion ---------------- End: GET DATA ----------------
	
	$('#iqc_kproast_docno').keypress(function(event){
        if (event.which === 13){
            event.preventDefault();
			$('#iqc_kproast_docno').focus();
			$('#iqc_kproast_docno').select();
            let docno = $('#iqc_kproast_docno').val().trim();

            if (docno === '') {
                iqc_kproast_show_message("Error", "PLEASE ENTER FULL DATA.", "#EF5350", "error");
            } 
			else {
                iqc_kproast_check_docno(docno);
            }
        }
    });

	$('#iqc_kproast_btn_open_docno').click(function () {
		let doc_no = $('#iqc_kproast_docno').val().trim();
		let emp_no = sessionStorage.getItem("EMP_NO").trim();
		if (doc_no === '') {
			iqc_kproast_show_message("Error", "PLEASE ENTER FULL DATA.", "#EF5350", "error");
		} 
		else {
			iqc_kproast_open_docno(doc_no, 'OPEN', emp_no);
		}
    });

	$('#iqc_kproast_btn_remove_docno').click(function () {
		let doc_no = $('#iqc_kproast_docno').val().trim();
		let emp_no = sessionStorage.getItem("EMP_NO").trim();

		if (doc_no === '') {
			iqc_kproast_show_message("Error", "PLEASE ENTER FULL DATA.", "#EF5350", "error");
		} 
		else {
			iqc_kproast_open_docno(doc_no, 'REMOVE', emp_no);
		}
    });

	//#region ---------------- Begin: OPEN PACK ----------------
	$('#iqc_kproast_trsn_5').keypress(function(event){
        if (event.which === 13){
            event.preventDefault();
			$('#iqc_kproast_trsn_5').focus();
			$('#iqc_kproast_trsn_5').select();
            let tr_sn = $('#iqc_kproast_trsn_5').val().trim();
            if (tr_sn === '') {
                iqc_kproast_show_message("Error", "PLEASE ENTER FULL DATA.", "#EF5350", "error");
            } 
			else {
                iqc_kproast_check_trsn_open_pack(tr_sn);
            }
        }
    });

	$('#iqc_kproast_btn_open_pack').click(function () {
		let tr_sn = $('#iqc_kproast_trsn_5').val().trim();
		let msd_level = $('#iqc_kproast_msd_level_3').val().trim();
		let emp_no = sessionStorage.getItem("EMP_NO").trim();
		let open_time = $('#iqc_kproast_open_time').val().trim();
		if (tr_sn === '' || msd_level === '' || open_time === '') {
			iqc_kproast_show_message("Error", "PLEASE ENTER FULL DATA.", "#EF5350", "error");
		} 
		else {
			iqc_kproast_open_pack(tr_sn, msd_level,open_time, emp_no);
		}
    });


	//#endregion ---------------- End: OPEN PACK ----------------


	//#region ---------------- Begin: VACUUM PACK ----------------
	$('#iqc_kproast_trsn_6').keypress(function(event){
        if (event.which === 13){
            event.preventDefault();
			$('#iqc_kproast_trsn_6').focus();
			$('#iqc_kproast_trsn_6').select();
            let tr_sn = $('#iqc_kproast_trsn_6').val().trim();

            if (tr_sn === '') {
                iqc_kproast_show_message("Error", "PLEASE ENTER FULL DATA.", "#EF5350", "error");
            } 
			else {
                iqc_kproast_check_trsn_close_pack(tr_sn);
            }
        }
    });

	$('#iqc_kproast_btn_close_pack').click(function () {
		let tr_sn = $('#iqc_kproast_trsn_6').val().trim();
		let msd_level = $('#iqc_kproast_msd_level_4').val().trim();
		let emp_no = sessionStorage.getItem("EMP_NO").trim();

		if (tr_sn === '' || msd_level === '') {
			iqc_kproast_show_message("Error", "PLEASE ENTER FULL DATA.", "#EF5350", "error");
		} 
		else {
			iqc_kproast_close_pack(tr_sn, msd_level, emp_no);
		}
    });
	//#endregion ---------------- End: VACUUM PACK ----------------
});

//#region ---------------- Begin: GENERAL FUNCTIONS ----------------
function iqc_kproast_show_message(title, text, color, type) {
    swal({
        title: title,
        text: text,
        confirmButtonColor: color,
        type: type
    });
}

function ConvertLocaltime(raw_time){
	let date = new Date(raw_time);

	let year = date.getFullYear();
    let month = String(date.getMonth() + 1).padStart(2, '0'); // Months are zero-based
    let day = String(date.getDate()).padStart(2, '0');
    let hours = String(date.getHours()).padStart(2, '0');
    let minutes = String(date.getMinutes()).padStart(2, '0');
    let seconds = String(date.getSeconds()).padStart(2, '0');

    return `${year}/${month}/${day} ${hours}:${minutes}:${seconds}`;

}

function iqc_kproast_reset_data_table() {
    $('#iqc_kproast_div_data_table').html('<table id="iqc_kproast_data_table" class="table datatable-basic datatable-button-init-basic table-bordered table-striped table-hover"></table>');
}
//#endregion ---------------- End: GENERAL FUNCTIONS ----------------


//#region ---------------- Begin: GET DATA ----------------
function iqc_kproast_get_data() {
	data_input = {
		'IN_DB': iqc_kproast_in_db,
		'IN_SP': iqc_kproast_in_sp,
		'IN_EVENT': 'GET_DATA',
		'IN_DATA': '{}'
	}
	call_api(data_input)
	.then(response => {
		if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
			var dt = RemoveNull(response.Data);

			if (dt.length > 0) {
				iqc_kproast_reset_data_table();
				show_datagrid(dt, '#iqc_kproast_data_table', script_input);
			}
			else {
				iqc_kproast_show_message("Error", "NO DATA", "#EF5350", "error")
			}
		}
		else {
			iqc_kproast_show_message("Error", response.Message, "#EF5350", "error")
		}
	})
	.catch(error => {
		iqc_kproast_show_message("Call API Fail", error, "#EF5350", "error")
	});
}
//#endregion ---------------- End: GET DATA ----------------


//#region ---------------- Begin: OPEN PACK ----------------
function iqc_kproast_check_trsn_open_pack(tr_sn) {
	data_input = {
		'IN_DB': iqc_kproast_in_db,
		'IN_SP': iqc_kproast_in_sp,
		'IN_EVENT': 'CHECK_TRSN_OPEN_PACK',
		'IN_DATA':  "{'TR_SN': '" + tr_sn +"'}"
	}
	call_api(data_input).then(response => {
		if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
            var dt = RemoveNull(response.Data);
            if (dt.length > 0) {
				$('#iqc_kproast_msd_level_3').val(dt[0].MSD_LEVEL);
				$('#iqc_kproast_open_time').val(dt[0].OPEN_TIME)
			}
		} else {
			iqc_kproast_show_message("Error", response.Message, "#EF5350", "error")
			$('#iqc_kproast_msd_level_3').val('');
			$('#iqc_kproast_open_time').val('');
		}
	})
	.catch(error => {
		iqc_kproast_show_message("Call API Fail", error, "#EF5350", "error")
	});
}

function iqc_kproast_open_pack(tr_sn, msd_level,open_time,emp_no) {
	data_input = {
		'IN_DB': iqc_kproast_in_db,
		'IN_SP': iqc_kproast_in_sp,
		'IN_EVENT': 'OPEN_PACK',
		'IN_DATA':  "{'TR_SN': '" + tr_sn +
		"', 'MSD_LEVEL': '" + msd_level +
		"', 'OPEN_TIME': '" + open_time +
		"', 'EMP_NO': '" + emp_no + "'}"
	}
	call_api(data_input).then(response => {
		if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
			iqc_kproast_show_message("SUCCESS", "OPEN PACK SUCCESSFULLY.", "green", "success");
			$('#iqc_kproast_msd_level_3').val('');
			iqc_kproast_get_data();
		} 
		else {
			iqc_kproast_show_message("Error", response.Message, "#EF5350", "error");
		}
	})
	.catch(error => {
		iqc_kproast_show_message("Call API Fail", error, "#EF5350", "error");
	});
}
//#endregion ---------------- End: OPEN PACK ----------------


//#region ---------------- Begin: CLOSE PACK ----------------
function iqc_kproast_check_trsn_close_pack(tr_sn) {
	data_input = {
		'IN_DB': iqc_kproast_in_db,
		'IN_SP': iqc_kproast_in_sp,
		'IN_EVENT': 'CHECK_TRSN_CLOSE_PACK',
		'IN_DATA':  "{'TR_SN': '" + tr_sn +"'}"
	}
	call_api(data_input).then(response => {
		if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
            var dt = RemoveNull(response.Data);
            if (dt.length > 0) {
				$('#iqc_kproast_msd_level_4').val(dt[0].MSD_LEVEL);
                $('#iqc_kproast_floor_life_4').val(dt[0].FLOOR_LIFE);
                $('#iqc_kproast_left_life_3').val(dt[0].LEFT_LIFE);
			}
		} else {
			iqc_kproast_show_message("Error", response.Message, "#EF5350", "error")
			$('#iqc_kproast_msd_level_4').val('');
			$('#iqc_kproast_floor_life_4').val('');
			$('#iqc_kproast_left_life_3').val('');
		}
	})
	.catch(error => {
		iqc_kproast_show_message("Call API Fail", error, "#EF5350", "error")
	});
}

function iqc_kproast_close_pack(tr_sn, msd_level, emp_no) {
	data_input = {
		'IN_DB': iqc_kproast_in_db,
		'IN_SP': iqc_kproast_in_sp,
		'IN_EVENT': 'CLOSE_PACK',
		'IN_DATA':  "{'TR_SN': '" + tr_sn + "'}"
	}
	call_api(data_input).then(response => {
		if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
			iqc_kproast_show_message("SUCCESS", "CLOSE PACK SUCCESSFULLY.", "green", "success");
			$('#iqc_kproast_msd_level_4').val('');
			$('#iqc_kproast_floor_life_4').val('');
			$('#iqc_kproast_left_life_3').val('');
			iqc_kproast_get_data();
		} 
		else {
			iqc_kproast_show_message("Error", response.Message, "#EF5350", "error");
		}
	})
	.catch(error => {
		iqc_kproast_show_message("Call API Fail", error, "#EF5350", "error");
	});
}
//#endregion ---------------- End: CLOSE PACK ----------------

function iqc_kproast_check_docno(doc_no){
	data_input = {
		'IN_DB': iqc_kproast_in_db,
		'IN_SP': iqc_kproast_in_sp,
		'IN_EVENT': "OPEN_DOC_NO",
		'IN_DATA':  "{'TYPE':'CHECK','DOC_NO': '" + doc_no + "'}"
	}
	call_api(data_input).then(response => {
		if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
			var dt = RemoveNull(response.Data);
            if (dt.length > 0) {
				$('#iqc_kproast_docno_open_time').val(dt[0].OPEN_TIME);
			}
		} 
		else {
			iqc_kproast_show_message("Error", response.Message, "#EF5350", "error");
			$('#iqc_kproast_docno_open_time').val('N/A');
		}
	})
	.catch(error => {
		iqc_kproast_show_message("Call API Fail", error, "#EF5350", "error");
		$('#iqc_kproast_docno_open_time').val('N/A');
	});
}

function iqc_kproast_open_docno(doc_no,type,emp_no){
	data_input = {
		'IN_DB': iqc_kproast_in_db,
		'IN_SP': iqc_kproast_in_sp,
		'IN_EVENT': "OPEN_DOC_NO",
		'IN_DATA':  "{'TYPE':'"+type+"','DOC_NO': '" + doc_no + "','EMP_NO':'"+emp_no+"'}"
	}
	call_api(data_input).then(response => {
		if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
			iqc_kproast_show_message("SUCCESS", "CLOSE PACK SUCCESSFULLY.", "green", "success");
			var dt = RemoveNull(response.Data);
            if (dt.length > 0) {
				$('#iqc_kproast_docno_open_time').val(dt[0].OPEN_TIME);
			}
			iqc_kproast_get_data();
		} 
		else {
			iqc_kproast_show_message("Error", response.Message, "#EF5350", "error");
		}
	})
	.catch(error => {
		iqc_kproast_show_message("Call API Fail", error, "#EF5350", "error");
	});
}