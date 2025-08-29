kit_kproast_in_db = sessionStorage.getItem("DB_NAME");
kit_kproast_in_sp = "MES1.KIT_KPROAST";

let script_input = '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';

$(function() {
	//#region ---------------- Begin: GET DATA ----------------
	kit_kproast_get_data();

	$('#kit_kproast_btn_refresh').click(function(){
        kit_kproast_get_data();
    })
	//#endregion ---------------- End: GET DATA ----------------
	

	//#region ---------------- Begin: START ROAST ----------------
	$('#kit_kproast_trsn').keypress(function(event){
        if (event.which === 13){
            event.preventDefault();
			$('#kit_kproast_trsn').focus();
			$('#kit_kproast_trsn').select();
            let tr_sn = $('#kit_kproast_trsn').val().trim();

            if (tr_sn === '') {
                kit_kproast_show_message("Error", "PLEASE ENTER FULL DATA.", "#EF5350", "error");
            } 
			else {
                kit_kproast_check_trsn_start_roast(tr_sn);
            }
        }
    });

	$('#kit_kproast_btn_start_roast').click(function () {
		let tr_sn = $('#kit_kproast_trsn').val().trim();
		let msd_level = $('#kit_kproast_msd_level').val().trim();
		let emp_no = sessionStorage.getItem("EMP_NO").trim();

		if (tr_sn === '' || msd_level === '') {
			kit_kproast_show_message("Error", "PLEASE ENTER FULL DATA.", "#EF5350", "error");
		} 
		else {
			kit_kproast_start_roast(tr_sn, msd_level, emp_no);
		}
    });
	//#endregion ---------------- End: START ROAST ----------------
	

	//#region ---------------- Begin: END ROAST ----------------
	$('#kit_kproast_trsn_2').keypress(function(event){
        if (event.which === 13){
            event.preventDefault();
			kit_kproast_end_roast();
        }
    });

	$('#kit_kproast_btn_end_roast').click(function () {
		kit_kproast_end_roast();
    });
	//#endregion ---------------- End: END ROAST ----------------


	//#region ---------------- Begin: IN BOX ----------------
	$('#kit_kproast_trsn_3').keypress(function(event){
        if (event.which === 13){
            event.preventDefault();
			$('#kit_kproast_trsn_3').focus();
			$('#kit_kproast_trsn_3').select();
            let tr_sn = $('#kit_kproast_trsn_3').val().trim();

            if (tr_sn === '') {
                kit_kproast_show_message("Error", "PLEASE ENTER FULL DATA.", "#EF5350", "error");
            } 
			else {
                kit_kproast_check_trsn_inbox(tr_sn);
            }
        }
    });

	$('#kit_kproast_btn_inbox').click(function () {
		let tr_sn = $('#kit_kproast_trsn_3').val().trim();
		let msd_level = $('#kit_kproast_msd_level_2').val().trim();
		let emp_no = sessionStorage.getItem("EMP_NO").trim();

		if (tr_sn === '' || msd_level === '') {
			kit_kproast_show_message("Error", "PLEASE ENTER FULL DATA.", "#EF5350", "error");
		} 
		else {
			kit_kproast_in_box(tr_sn, msd_level, emp_no);
		}
    });
	//#endregion ---------------- End: IN BOX ----------------


	//#region ---------------- Begin: OUT BOX ----------------
	$('#kit_kproast_trsn_4').keypress(function(event){
        if (event.which === 13){
            event.preventDefault();
			kit_kproast_out_box();
        }
    });

	$('#kit_kproast_btn_outbox').click(function () {
		kit_kproast_out_box();
    });
	//#endregion ---------------- End: OUT BOX ----------------


	//#region ---------------- Begin: OPEN PACK ----------------
	$('#kit_kproast_trsn_5').keypress(function(event){
        if (event.which === 13){
            event.preventDefault();
			$('#kit_kproast_trsn_5').focus();
			$('#kit_kproast_trsn_5').select();
            let tr_sn = $('#kit_kproast_trsn_5').val().trim();

            if (tr_sn === '') {
                kit_kproast_show_message("Error", "PLEASE ENTER FULL DATA.", "#EF5350", "error");
            } 
			else {
                kit_kproast_check_trsn_open_pack(tr_sn);
            }
        }
    });

	$('#kit_kproast_btn_open_pack').click(function () {
		let tr_sn = $('#kit_kproast_trsn_5').val().trim();
		let msd_level = $('#kit_kproast_msd_level_3').val().trim();
		let emp_no = sessionStorage.getItem("EMP_NO").trim();

		if (tr_sn === '' || msd_level === '') {
			kit_kproast_show_message("Error", "PLEASE ENTER FULL DATA.", "#EF5350", "error");
		} 
		else {
			kit_kproast_open_pack(tr_sn, msd_level, emp_no);
		}
    });
	//#endregion ---------------- End: OPEN PACK ----------------


	//#region ---------------- Begin: VACUUM PACK ----------------
	$('#kit_kproast_trsn_6').keypress(function(event){
        if (event.which === 13){
            event.preventDefault();
			$('#kit_kproast_trsn_6').focus();
			$('#kit_kproast_trsn_6').select();
            let tr_sn = $('#kit_kproast_trsn_6').val().trim();

            if (tr_sn === '') {
                kit_kproast_show_message("Error", "PLEASE ENTER FULL DATA.", "#EF5350", "error");
            } 
			else {
                kit_kproast_check_trsn_vacuum_pack(tr_sn);
            }
        }
    });

	$('#kit_kproast_btn_vacuum_pack').click(function () {
		let tr_sn = $('#kit_kproast_trsn_6').val().trim();
		let msd_level = $('#kit_kproast_msd_level_4').val().trim();
		let emp_no = sessionStorage.getItem("EMP_NO").trim();

		if (tr_sn === '' || msd_level === '') {
			kit_kproast_show_message("Error", "PLEASE ENTER FULL DATA.", "#EF5350", "error");
		} 
		else {
			kit_kproast_vacuum_pack(tr_sn, msd_level, emp_no);
		}
    });
	//#endregion ---------------- End: VACUUM PACK ----------------
});

//#region ---------------- Begin: GENERAL FUNCTIONS ----------------
function kit_kproast_show_message(title, text, color, type) {
    swal({
        title: title,
        text: text,
        confirmButtonColor: color,
        type: type
    });
}

function kit_kproast_reset_data_table() {
    $('#kit_kproast_div_data_table').html('<table id="kit_kproast_data_table" class="table datatable-basic datatable-button-init-basic table-bordered table-striped table-hover"></table>');
}
//#endregion ---------------- End: GENERAL FUNCTIONS ----------------


//#region ---------------- Begin: GET DATA ----------------
function kit_kproast_get_data() {
	data_input = {
		'IN_DB': kit_kproast_in_db,
		'IN_SP': kit_kproast_in_sp,
		'IN_EVENT': 'GET_DATA',
		'IN_DATA': '{}'
	}
	call_api(data_input)
	.then(response => {
		if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
			var dt = RemoveNull(response.Data);
			if (dt.length > 0) {
				kit_kproast_reset_data_table();
				show_datagrid(dt, '#kit_kproast_data_table', script_input);
			}
			else {
				kit_kproast_show_message("Error", "NO DATA", "#EF5350", "error")
			}
		}
		else {
			kit_kproast_show_message("Error", response.Message, "#EF5350", "error")
		}
	})
	.catch(error => {
		kit_kproast_show_message("Call API Fail", error, "#EF5350", "error")
	});
}
//#endregion ---------------- End: GET DATA ----------------


//#region ---------------- Begin: START ROAST ----------------
function kit_kproast_check_trsn_start_roast(tr_sn) {
	data_input = {
		'IN_DB': kit_kproast_in_db,
		'IN_SP': kit_kproast_in_sp,
		'IN_EVENT': 'CHECK_TRSN_START_ROAST',
		'IN_DATA':  "{'TR_SN': '" + tr_sn +"'}"
	}
	call_api(data_input).then(response => {
		if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
            var dt = RemoveNull(response.Data);
            if (dt.length > 0) {
				$('#kit_kproast_msd_level').val(dt[0].MSD_LEVEL);
                $('#kit_kproast_floor_life').val(dt[0].FLOOR_LIFE);
			}
		} else {
			kit_kproast_show_message("Error", response.Message, "#EF5350", "error")
			$('#kit_kproast_msd_level').val('');
			$('#kit_kproast_floor_life').val('');
		}
	})
	.catch(error => {
		kit_kproast_show_message("Call API Fail", error, "#EF5350", "error")
	});
}

function kit_kproast_start_roast(tr_sn, msd_level, emp_no) {
	data_input = {
		'IN_DB': kit_kproast_in_db,
		'IN_SP': kit_kproast_in_sp,
		'IN_EVENT': 'START_ROAST',
		'IN_DATA':  "{'TR_SN': '" + tr_sn +
		"', 'MSD_LEVEL': '" + msd_level +
		"', 'EMP_NO': '" + emp_no + "'}"
	}
	call_api(data_input).then(response => {
		if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
			kit_kproast_show_message("SUCCESS", "START ROAST SUCCESSFULLY.", "green", "success");
			$('#kit_kproast_msd_level').val('');
			$('#kit_kproast_floor_life').val('');
			kit_kproast_get_data();
		} 
		else {
			kit_kproast_show_message("Error", response.Message, "#EF5350", "error");
		}
	})
	.catch(error => {
		kit_kproast_show_message("Call API Fail", error, "#EF5350", "error");
	});
}
//#endregion ---------------- End: START ROAST ----------------


//#region ---------------- Begin: END ROAST ----------------
function kit_kproast_end_roast() {
	let tr_sn = $('#kit_kproast_trsn_2').val().trim();
	let emp_no = sessionStorage.getItem("EMP_NO").trim();

	$('#kit_kproast_trsn_2').focus();
	$('#kit_kproast_trsn_2').select();

	if (tr_sn === '') {
		kit_kproast_show_message("Error", "PLEASE ENTER FULL DATA.", "#EF5350", "error");
	}
	else {
		data_input = {
			'IN_DB': kit_kproast_in_db,
			'IN_SP': kit_kproast_in_sp,
			'IN_EVENT': 'END_ROAST',
			'IN_DATA':  "{'TR_SN': '" + tr_sn +
			"', 'EMP_NO': '" + emp_no + "'}"
		}
		call_api(data_input).then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				kit_kproast_show_message("SUCCESS", "END ROAST SUCCESSFULLY.", "green", "success");
				kit_kproast_get_data();
			} 
			else {
				kit_kproast_show_message("Error", response.Message, "#EF5350", "error");
			}
		})
		.catch(error => {
			kit_kproast_show_message("Call API Fail", error, "#EF5350", "error");
		});
	}
}
//#endregion ---------------- End: END ROAST ----------------


//#region ---------------- Begin: IN BOX ----------------
function kit_kproast_check_trsn_inbox(tr_sn) {
	data_input = {
		'IN_DB': kit_kproast_in_db,
		'IN_SP': kit_kproast_in_sp,
		'IN_EVENT': 'CHECK_TRSN_INBOX',
		'IN_DATA':  "{'TR_SN': '" + tr_sn +"'}"
	}
	call_api(data_input).then(response => {
		if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
            var dt = RemoveNull(response.Data);
            if (dt.length > 0) {
				$('#kit_kproast_msd_level_2').val(dt[0].MSD_LEVEL);
                $('#kit_kproast_floor_life_2').val(dt[0].FLOOR_LIFE);
                $('#kit_kproast_left_life').val(dt[0].LEFT_LIFE);
			}
		} else {
			kit_kproast_show_message("Error", response.Message, "#EF5350", "error")
			$('#kit_kproast_msd_level_2').val('');
			$('#kit_kproast_floor_life_2').val('');
			$('#kit_kproast_left_life').val('');
		}
	})
	.catch(error => {
		kit_kproast_show_message("Call API Fail", error, "#EF5350", "error")
	});
}

function kit_kproast_in_box(tr_sn, msd_level, emp_no) {
	data_input = {
		'IN_DB': kit_kproast_in_db,
		'IN_SP': kit_kproast_in_sp,
		'IN_EVENT': 'IN_BOX',
		'IN_DATA':  "{'TR_SN': '" + tr_sn +
		"', 'MSD_LEVEL': '" + msd_level +
		"', 'EMP_NO': '" + emp_no + "'}"
	}
	call_api(data_input).then(response => {
		if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
			kit_kproast_show_message("SUCCESS", "IN BOX SUCCESSFULLY.", "green", "success");
			$('#kit_kproast_msd_level_2').val('');
			$('#kit_kproast_floor_life_2').val('');
			$('#kit_kproast_left_life').val('');
			kit_kproast_get_data();
		} 
		else {
			kit_kproast_show_message("Error", response.Message, "#EF5350", "error");
		}
	})
	.catch(error => {
		kit_kproast_show_message("Call API Fail", error, "#EF5350", "error");
	});
}
//#endregion ---------------- End: IN BOX ----------------


//#region ---------------- Begin: OUT BOX ----------------
function kit_kproast_out_box() {
	let tr_sn = $('#kit_kproast_trsn_4').val().trim();
	let emp_no = sessionStorage.getItem("EMP_NO").trim();

	$('#kit_kproast_trsn_4').focus();
	$('#kit_kproast_trsn_4').select();

	if (tr_sn === '') {
		kit_kproast_show_message("Error", "PLEASE ENTER FULL DATA.", "#EF5350", "error");
	}
	else {
		data_input = {
			'IN_DB': kit_kproast_in_db,
			'IN_SP': kit_kproast_in_sp,
			'IN_EVENT': 'OUT_BOX',
			'IN_DATA':  "{'TR_SN': '" + tr_sn +
			"', 'EMP_NO': '" + emp_no + "'}"
		}
		call_api(data_input).then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				kit_kproast_show_message("SUCCESS", "OUT BOX SUCCESSFULLY.", "green", "success");
				kit_kproast_get_data();
			} 
			else {
				kit_kproast_show_message("Error", response.Message, "#EF5350", "error");
			}
		})
		.catch(error => {
			kit_kproast_show_message("Call API Fail", error, "#EF5350", "error");
		});
	}
}
//#endregion ---------------- End: OUT BOX ----------------


//#region ---------------- Begin: OPEN PACK ----------------
function kit_kproast_check_trsn_open_pack(tr_sn) {
	data_input = {
		'IN_DB': kit_kproast_in_db,
		'IN_SP': kit_kproast_in_sp,
		'IN_EVENT': 'CHECK_TRSN_OPEN_PACK',
		'IN_DATA':  "{'TR_SN': '" + tr_sn +"'}"
	}
	call_api(data_input).then(response => {
		if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
            var dt = RemoveNull(response.Data);
            if (dt.length > 0) {
				$('#kit_kproast_msd_level_3').val(dt[0].MSD_LEVEL);
                $('#kit_kproast_floor_life_3').val(dt[0].FLOOR_LIFE);
                $('#kit_kproast_left_life_2').val(dt[0].LEFT_LIFE);
			}
		} else {
			kit_kproast_show_message("Error", response.Message, "#EF5350", "error")
			$('#kit_kproast_msd_level_3').val('');
			$('#kit_kproast_floor_life_3').val('');
			$('#kit_kproast_left_life_2').val('');
		}
	})
	.catch(error => {
		kit_kproast_show_message("Call API Fail", error, "#EF5350", "error")
	});
}

function kit_kproast_open_pack(tr_sn, msd_level, emp_no) {
	data_input = {
		'IN_DB': kit_kproast_in_db,
		'IN_SP': kit_kproast_in_sp,
		'IN_EVENT': 'OPEN_PACK',
		'IN_DATA':  "{'TR_SN': '" + tr_sn +
		"', 'MSD_LEVEL': '" + msd_level +
		"', 'EMP_NO': '" + emp_no + "'}"
	}
	call_api(data_input).then(response => {
		if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
			kit_kproast_show_message("SUCCESS", "OPEN PACK SUCCESSFULLY.", "green", "success");
			$('#kit_kproast_msd_level_3').val('');
			$('#kit_kproast_floor_life_3').val('');
			$('#kit_kproast_left_life_2').val('');
			kit_kproast_get_data();
		} 
		else {
			kit_kproast_show_message("Error", response.Message, "#EF5350", "error");
		}
	})
	.catch(error => {
		kit_kproast_show_message("Call API Fail", error, "#EF5350", "error");
	});
}
//#endregion ---------------- End: OPEN PACK ----------------


//#region ---------------- Begin: VACUUM PACK ----------------
function kit_kproast_check_trsn_vacuum_pack(tr_sn) {
	data_input = {
		'IN_DB': kit_kproast_in_db,
		'IN_SP': kit_kproast_in_sp,
		'IN_EVENT': 'CHECK_TRSN_VACUUM_PACK',
		'IN_DATA':  "{'TR_SN': '" + tr_sn +"'}"
	}
	call_api(data_input).then(response => {
		if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
            var dt = RemoveNull(response.Data);
            if (dt.length > 0) {
				$('#kit_kproast_msd_level_4').val(dt[0].MSD_LEVEL);
                $('#kit_kproast_floor_life_4').val(dt[0].FLOOR_LIFE);
                $('#kit_kproast_left_life_3').val(dt[0].LEFT_LIFE);
			}
		} else {
			kit_kproast_show_message("Error", response.Message, "#EF5350", "error")
			$('#kit_kproast_msd_level_4').val('');
			$('#kit_kproast_floor_life_4').val('');
			$('#kit_kproast_left_life_3').val('');
		}
	})
	.catch(error => {
		kit_kproast_show_message("Call API Fail", error, "#EF5350", "error")
	});
}

function kit_kproast_vacuum_pack(tr_sn, msd_level, emp_no) {
	data_input = {
		'IN_DB': kit_kproast_in_db,
		'IN_SP': kit_kproast_in_sp,
		'IN_EVENT': 'VACUUM_PACK',
		'IN_DATA':  "{'TR_SN': '" + tr_sn +
		"', 'MSD_LEVEL': '" + msd_level +
		"', 'EMP_NO': '" + emp_no + "'}"
	}
	call_api(data_input).then(response => {
		if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
			kit_kproast_show_message("SUCCESS", "VACUUM PACK SUCCESSFULLY.", "green", "success");
			$('#kit_kproast_msd_level_4').val('');
			$('#kit_kproast_floor_life_4').val('');
			$('#kit_kproast_left_life_3').val('');
			kit_kproast_get_data();
		} 
		else {
			kit_kproast_show_message("Error", response.Message, "#EF5350", "error");
		}
	})
	.catch(error => {
		kit_kproast_show_message("Call API Fail", error, "#EF5350", "error");
	});
}
//#endregion ---------------- End: VACUUM PACK ----------------