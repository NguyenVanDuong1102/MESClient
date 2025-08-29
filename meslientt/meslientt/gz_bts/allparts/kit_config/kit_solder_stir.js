kit_solder_stir_in_db = sessionStorage.getItem("DB_NAME");
kit_solder_stir_in_sp = "MES1.KIT_SOLDER_STIR";

let script_input = '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';

$(function() {
    //#region ---------------- Begin: GET DATA ----------------
	kit_solder_stir_get_data();

	$('#kit_solder_stir_btn_refresh').click(function(){
        kit_solder_stir_get_data();
    })
	//#endregion ---------------- End: GET DATA ----------------

    //#region ---------------- Begin: START STIR ----------------
	$('#kit_solder_stir_trsn').keypress(function(event){
        if (event.which === 13){
            event.preventDefault();
			$('#kit_solder_stir_trsn').focus();
			$('#kit_solder_stir_trsn').select();
            let tr_sn = $('#kit_solder_stir_trsn').val().trim();

            if (tr_sn === '') {
                kit_solder_stir_show_message("Error", "PLEASE ENTER FULL DATA.", "#EF5350", "error");
            }
            else{
                kit_solder_stir_check_trsn_start_stir(tr_sn);
            }
        }
    });

	$('#kit_solder_stir_btn_start_stir').click(function () {
		let tr_sn = $('#kit_solder_stir_trsn').val().trim();
		let emp_no = sessionStorage.getItem("EMP_NO").trim();

		if (tr_sn === '') {
			kit_solder_stir_show_message("Error", "PLEASE ENTER FULL DATA.", "#EF5350", "error");
		} 
		else {
			kit_solder_stir_start_stir(tr_sn, emp_no);
		}
    });
	//#endregion ---------------- End: START STIR ----------------

	//#region ---------------- Begin: END STIR ----------------
	$('#kit_solder_stir_trsn_2').keypress(function(event){
        if (event.which === 13){
            event.preventDefault();
			$('#kit_solder_stir_trsn_2').focus();
			$('#kit_solder_stir_trsn_2').select();
        }
    });

	$('#kit_solder_stir_btn_end_stir').click(function () {
		kit_solder_stir_end_stir();
    });
	//#endregion ---------------- End: END STIR ----------------

	//#region ---------------- Begin: CONFIRM END ----------------
	$('#kit_solder_stir_trsn_3').keypress(function(event){
		if (event.which === 13){
			event.preventDefault();
			$('#kit_solder_stir_trsn_3').focus();
			$('#kit_solder_stir_trsn_3').select();
		}
	});

	$('#kit_confirm_end_stir_btn_confirm_end').click(function () {
		let tr_sn = $('#kit_solder_stir_trsn_3').val().trim();
		let emp_no = sessionStorage.getItem("EMP_NO").trim();

		if (tr_sn === '') {
			kit_solder_stir_show_message("Error", "PLEASE ENTER FULL DATA.", "#EF5350", "error");
		} 
		else {
			kit_solder_stir_confirm_end(tr_sn, emp_no);
		}
	});
	//#endregion ---------------- End: CONFIRM END ----------------

	//#region ---------------- Begin: CONFIRM END SI ----------------
	$('#kit_solder_stir_trsn_4').keypress(function(event){
		if (event.which === 13){
			event.preventDefault();
			$('#kit_solder_stir_trsn_4').focus();
			$('#kit_solder_stir_trsn_4').select();
		}
	});

	$('#kit_confirm_end_stir_btn_confirm_end_si').click(function () {
		let tr_sn = $('#kit_solder_stir_trsn_4').val().trim();
		let emp_no = sessionStorage.getItem("EMP_NO").trim();

		if (tr_sn === '') {
			kit_solder_stir_show_message("Error", "PLEASE ENTER FULL DATA.", "#EF5350", "error");
		} 
		else {
			kit_solder_stir_confirm_end_si(tr_sn, emp_no);
		}
	});
	//#endregion ---------------- End: CONFIRM END SI ----------------

});
     
//#region ---------------- Begin: GENERAL FUNCTIONS ----------------
function kit_solder_stir_show_message(title, text, color, type) {
    swal({
        title: title,
        text: text,
        confirmButtonColor: color,
        type: type
    });
}

function kit_solder_stir_reset_data_table() {
    $('#kit_solder_stir_div_data_table').html('<table id="kit_solder_stir_data_table" class="table datatable-basic datatable-button-init-basic table-bordered table-striped table-hover"></table>');
}
//#endregion ---------------- End: GENERAL FUNCTIONS ----------------


//#region ---------------- Begin: GET DATA ----------------
function kit_solder_stir_check_trsn_start_stir(tr_sn) {
	data_input = {
		'IN_DB': kit_solder_stir_in_db,
		'IN_SP': kit_solder_stir_in_sp,
		'IN_EVENT': 'CHECK_TRSN_START_STIR',
		'IN_DATA':  "{'TR_SN': '" + tr_sn +"'}"
	}
	call_api(data_input).then(response => {
		if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
            var dt = RemoveNull(response.Data);
            if (dt.length > 0) {

			}
		} else {
			kit_solder_stir_show_message("Error", response.Message, "#EF5350", "error")
		}
	})
	.catch(error => {
		kit_solder_stir_show_message("Call API Fail", error, "#EF5350", "error")
	});
}

function kit_solder_stir_get_data() {
	data_input = {
		'IN_DB': kit_solder_stir_in_db,
		'IN_SP': kit_solder_stir_in_sp,
		'IN_EVENT': 'GET_DATA',
		'IN_DATA': '{}'
	}
	call_api(data_input)
	.then(response => {
		if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
			var dt = RemoveNull(response.Data);
			if (dt.length > 0) {
				kit_solder_stir_reset_data_table();
				show_datagrid(dt, '#kit_solder_stir_data_table', script_input);
			}
			else {
				kit_solder_stir_show_message("Error", "NO DATA", "#EF5350", "error")
			}
		}
		else {
			kit_solder_stir_show_message("Error", response.Message, "#EF5350", "error")
		}
	})
	.catch(error => {
		kit_solder_stir_show_message("Call API Fail", error, "#EF5350", "error")
	});
}
//#endregion ---------------- End: GET DATA ----------------


//#region ---------------- Begin: START stir ----------------
function kit_solder_stir_start_stir(tr_sn, emp_no) {
	data_input = {
		'IN_DB': kit_solder_stir_in_db,
		'IN_SP': kit_solder_stir_in_sp,
		'IN_EVENT': 'START_STIR',
		'IN_DATA':  "{'TR_SN': '" + tr_sn +
		"', 'EMP_NO': '" + emp_no + "'}"
	}
	call_api(data_input).then(response => {
		if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
			kit_solder_stir_show_message("SUCCESS", "START STIR SUCCESSFULLY.", "green", "success");
			kit_solder_stir_get_data();
		} 
		else {
			kit_solder_stir_show_message("Error", response.Message, "#EF5350", "error");
		}
	})
	.catch(error => {
		kit_solder_stir_show_message("Call API Fail", error, "#EF5350", "error");
	});
}
//#endregion ---------------- End: START stir ----------------


//#region ---------------- Begin: END stir ----------------
function kit_solder_stir_end_stir() {
	let tr_sn = $('#kit_solder_stir_trsn_2').val().trim();
	let emp_no = sessionStorage.getItem("EMP_NO").trim();

	$('#kit_solder_stir_trsn_2').focus();
	$('#kit_solder_stir_trsn_2').select();

	if (tr_sn === '') {
		kit_solder_stir_show_message("Error", "PLEASE ENTER FULL DATA.", "#EF5350", "error");
	}
	else {
		data_input = {
			'IN_DB': kit_solder_stir_in_db,
			'IN_SP': kit_solder_stir_in_sp,
			'IN_EVENT': 'END_STIR',
			'IN_DATA':  "{'TR_SN': '" + tr_sn +
			"', 'EMP_NO': '" + emp_no + "'}"
		}
		call_api(data_input).then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				kit_solder_stir_show_message("SUCCESS", "END STIR SUCCESSFULLY.", "green", "success");
				kit_solder_stir_get_data();
			} 
			else {
				kit_solder_stir_show_message("Error", response.Message, "#EF5350", "error");
			}
		})
		.catch(error => {
			kit_solder_stir_show_message("Call API Fail", error, "#EF5350", "error");
		});
	}
}
//#endregion ---------------- End: END stir ----------------


//#region ---------------- Begin: CONFIRM END ----------------
function kit_solder_stir_confirm_end(tr_sn, emp_no) {
	data_input = {
		'IN_DB': kit_solder_stir_in_db,
		'IN_SP': kit_solder_stir_in_sp,
		'IN_EVENT': 'CONFIRM_END',
		'IN_DATA':  "{'TR_SN': '" + tr_sn +
		"', 'EMP_NO': '" + emp_no + "'}"
	}
	call_api(data_input).then(response => {
		if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
			kit_solder_stir_show_message("SUCCESS", "CONFRIM END SUCCESSFULLY.", "green", "success");
			kit_solder_stir_get_data();
		} 
		else {
			kit_solder_stir_show_message("Error", response.Message, "#EF5350", "error");
		}
	})
	.catch(error => {
		kit_solder_stir_show_message("Call API Fail", error, "#EF5350", "error");
	});
}
//#endregion ---------------- End: CONFIRM END ----------------

//#region ---------------- Begin: CONFIRM END SI----------------
function kit_solder_stir_confirm_end_si(tr_sn, emp_no) {
	data_input = {
		'IN_DB': kit_solder_stir_in_db,
		'IN_SP': kit_solder_stir_in_sp,
		'IN_EVENT': 'CONFIRM_END_SI',
		'IN_DATA':  "{'TR_SN': '" + tr_sn +
		"', 'EMP_NO': '" + emp_no + "'}"
	}
	call_api(data_input).then(response => {
		if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
			kit_solder_stir_show_message("SUCCESS", "CONFRIM END SUCCESSFULLY.", "green", "success");
			kit_solder_stir_get_data();
		} 
		else {
			kit_solder_stir_show_message("Error", response.Message, "#EF5350", "error");
		}
	})
	.catch(error => {
		kit_solder_stir_show_message("Call API Fail", error, "#EF5350", "error");
	});
}
//#endregion ---------------- End: CONFIRM END SI ----------------
