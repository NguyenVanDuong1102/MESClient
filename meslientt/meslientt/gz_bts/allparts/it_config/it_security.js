let in_db = sessionStorage.getItem("DB_NAME");
let in_sp = "MES1.IT_SECURITY";
let type = "insert", dataRow, rowid,list_rowid = [];
let script_input = '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
	'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
	'<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
	'<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
	'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
	'<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';
    let strWO = document.getElementById('it_security_input_ip').value.trim();
$(function () {
	$('#it_security_function_name').html(function_name);
	itSecurity_SearhALL();

	$("#it_security_btn_search").click(function () {		
		itSecurity_Search();
	});

	$("#it_security_input_ip").keyup(function (e) {
		if (e.keyCode == "13") {
			itSecurity_Search();
		}
	});

	$('#it_security_btn_save').click(function () {
        if($("#it_security_ip").val() == "" && type == "insert"){
            show_error('Fill in all required fields','IP cannot be blank!');
            $("#it_security_skuno_i").focus();
            return false;
        }
        excute_action(type);
	});

	$('#it_security_choose_all_rows').on('change', function() {
		alert(this.checked);
		it_security_select_all(this.checked);
	});
	

	$('#it_security_sub_modal').on('show.bs.modal', function (event) {
		list_rowid = getAllCheckboxValues();
		if(list_rowid.length > 0){
			$("#it_security_div_type").css("display", "none");
			$("#it_security_div_ip").css("display", "none");
			$("#it_security_div_off_check").css("display", "block");
			type = "modify";
			$('#it_security_sub_modal .modal-title').text('Off check security');
		}else{
			$("#it_security_div_type").css("display", "block");
			$("#it_security_div_ip").css("display", "block");
			$("#it_security_div_off_check").css("display", "none");
			type = "insert";
			$('#it_security_sub_modal .modal-title').text('Add check security');
		}
		
	});
	// /*------------End Load Modal------------*/
});


function itSecurity_Search(){
    if ($('#it_security_input_ip').val().trim() == "") {
        remove_old_add_new_table('it_security_div_table', 'it_security_show_data');
        itSecurity_SearhALL();
    }
    else {
        remove_old_add_new_table('it_security_div_table', 'it_security_show_data');
        itSecurity_SearhOne();
    }
}

function itSecurity_SearhALL() {
	data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'SEARCH',
		'IN_DATA': '{"ACTION": "ALL"}'
	}
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				var dt = RemoveNull(response.Data);
				if (dt.length <= 0) {                    
					dt = [{
                        'MESSAGE':'No data!'
                    }]
				}
				show_datagrid_it_security(dt, '#it_security_show_data', script_input);
			} else {
				swal({
					title: "Call API Fail",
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

function itSecurity_SearhOne() {
	let data_input = {
		"IN_DB": in_db,
		"IN_SP": in_sp,
		"IN_EVENT": "SEARCH",
		"IN_DATA": "{'ACTION': 'IP', 'IP': '" + $('#it_security_input_ip').val().trim() + "'}",
	};
	call_api(data_input)
		.then((response) => {
			if (
				response.Message.substring(0, 2).toUpperCase() == "OK" &&
				response.Code == "1"
			) {
				let dt = RemoveNull(response.Data);
				if (dt.length <= 0) {                    
					dt = [{
                        'MESSAGE':'No data'
                    }]
				}
				show_datagrid_it_security(dt, "#it_security_show_data", script_input);
			} else {
				show_error("Call API Fail", response.Message);
			}
		})
		.catch((error) => {
			show_error("Call API Fail", error);
			console.error("Error during POST request:", error);
		});
}

function getAllCheckboxValues() {
	// Lấy đối tượng DataTable
    let table = $('#it_security_show_data').DataTable();

    // Lấy toàn bộ dữ liệu từ DataTable (bao gồm cả các trang không hiển thị)
    let allData = table.rows().nodes();
	const values = [];
    // Duyệt qua tất cả các dòng và set trạng thái checkbox
    $(allData).find('input[name="action-checkbox"]:checked').each(function () {
        values.push(this.getAttribute('data-val'));
    });

	return values;
}
function excute_action(type) {
	data_input = {
		"IN_DB": in_db,
		"IN_SP": in_sp,
		"IN_EVENT": type.toUpperCase(),
		"IN_DATA": "{'EMP_NO': '" + sessionStorage.getItem("EMP_NO").trim() +
			"', 'IP_CLIENT': '" + sessionStorage.getItem("IP_CLIENT").trim() +
			"', 'NOTE': '" + $("#it_security_textarea_note").val().trim() +
			"', 'MES_TYPE': '" + $("#it_security_select_type").val().trim() +
			"', 'IP_ADD': '" + $("#it_security_ip").val().trim() +
			"', 'OFF_CHECK': '" + $("#it_security_offCheck").val().trim() +
			"', 'ROWID': '" + list_rowid +
			"', 'LANGUAGE': '" + sessionStorage.getItem("LANGUAGE") + "'}"
	}
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				show_success('Execute successful',response.Message);
				remove_old_add_new_table('it_security_div_table', 'it_security_show_data');
				itSecurity_SearhALL();
			} else {
				show_error('API response FAIL',response.Message);
                return false;
			}
		})
		.catch(error => {
            show_error("Error", error);
            return false;
		});
}

function show_error(titile, text) {
	swal({
		title: titile,
		text: text,
		confirmButtonColor: "#EF5350",
		type: "error",
	});
}

function show_success(titile, text, reload = true) {
	if (reload == true) {
		swal(
			{
				title: titile,
				text: text,
				confirmButtonColor: "#66BB6A",
				type: "success",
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

function show_warning(titile, text) {
	swal({
		title: titile,
		text: text,
		type: "warning",
		confirmButtonColor: "#2196F3",
	});
}
function it_security_select_all(checkStatus) {
    // Lấy đối tượng DataTable
    let table = $('#it_security_show_data').DataTable();

    // Lấy toàn bộ dữ liệu từ DataTable (bao gồm cả các trang không hiển thị)
    let allData = table.rows().nodes();

    // Duyệt qua tất cả các dòng và set trạng thái checkbox
    $(allData).find('input[name="action-checkbox"]').each(function () {
        this.checked = checkStatus;
    });
}
function show_datagrid_it_security(dt, id_table, script) {
	/*-----Begin Add thead-----*/
	thead = '<thead><tr class="bg-primary">';
	$.each(dt[0], function (i, dt_thead) {
		if(i.toUpperCase() == "CHECKBOX"){
			thead += `<th class="text-center">
                        <label class="checkbox-inline checkbox-right">
                            <div>
								<span class="checked">
									<input type="checkbox"  id="it_security_choose_all_rows" onclick="it_security_select_all(this.checked)">
								</span>
							</div>
                            SELECT ALL
                        </label>
                    </th>`;
		}else{
			thead += '<th>' + i.toUpperCase() + '</th>';
		}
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
					'<li class="text-primary-600"><a href="#" data-val="' + val_data + '" data-toggle="modal" data-target="#it_security_update_modal"><i class="icon-pencil7"></i></a></li>' +
					'</ul>' +
					'</td>';
			}
			else if (key == 'RADIO') {
				tbody += '<td class="text-center">' +
					'<input type="radio" data-val="' + val_data + '"   data-target="#it_security_insert_modal" name="it_security_action_radio" class="styled">' +
					'</td>';
			}
			else if (key.trim().toUpperCase() == 'CHECKBOX') {
				tbody += '<td class="text-center">' +
					'<input type="checkbox" data-val="' + val_data + '" name="action-checkbox">' +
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

function remove_old_add_new_table(divID, tableID) {
	try {
		// Remove old table
		let divChild = document.getElementById(tableID + '_wrapper');
		let divTable = document.getElementById(divID);
		divTable.removeChild(divChild);

		// ADD NEW TABLE
		var newTable = document.createElement("table");
		newTable.setAttribute('id', tableID);
		newTable.classList.add("table", "datatable-basic", "datatable-button-init-basic", "table-bordered", "table-striped", "table-hover");
		divTable.appendChild(newTable);
	}
	catch (error) {
	}
}

