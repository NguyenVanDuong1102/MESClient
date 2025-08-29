let in_db = sessionStorage.getItem("DB_NAME");
let in_sp = "AP.IT_SYSTEM";
var rowid, dataRowid;
$(function () {
	$('#function_manage_function_name').html(function_name);
	search_all_function_manage();
	it_system_ini_table_icon('function_manage_table_icon','function_manage_menu_icon_i','function_manage_icon-dropdown');//for modal insert
	it_system_ini_table_icon('function_manage_table_icon1','function_manage_menu_icon','function_manage_icon-dropdown1');//for modal update
	
	document.getElementById('function_manage_picker_color').addEventListener('input', function() {
        var colorPicker = document.getElementById('function_manage_picker_color');
        var textInput = document.getElementById('function_manage_menu_background_i');
        textInput.value = colorPicker.value;
		colorPicker.style.backgroundColor = colorPicker.value;
		document.getElementById("MenuLi").style.backgroundColor = colorPicker.value;
    });
	document.getElementById('function_manage_picker_color1').addEventListener('input', function() {
        var colorPicker = document.getElementById('function_manage_picker_color1');
        var textInput = document.getElementById('function_manage_menu_background');
        textInput.value = colorPicker.value;
		colorPicker.style.backgroundColor = colorPicker.value;
		document.getElementById("MenuLi_u").style.backgroundColor = colorPicker.value;
    });
	document.getElementById('function_manage_menu_name_i').addEventListener('input', function() {
        var menu_name = document.getElementById('function_manage_menu_name_i').value;
        var preview_name = document.getElementById('MenuTitleShow');
        preview_name.textContent  = menu_name;		
    });
	document.getElementById('function_manage_menu_name').addEventListener('input', function() {
        var menu_name = document.getElementById('function_manage_menu_name').value;
        var preview_name = document.getElementById('MenuTitleShow_u');
        preview_name.textContent  = menu_name;		
    });


	$('#function_manage_btn_save_insert').click(function () {
		if ($("#function_manage_menu_type_i").val().trim() == "'" || $("#function_manage_menu_type_i").val().trim() == '') {
			swal({
				title: "Message",
				text: "Please input Menu type!",
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			$("#function_manage_menu_type_i").focus();
			return false;
		}
		if ($("#function_manage_cbb_menu_group_i").find('option').filter(':selected').text().trim() == '---Choose---') {
			swal({
				title: "Message",
				text: "Please input Menu group!",
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			$("#function_manage_cbb_menu_group_i").focus();
			return false;
		}
		if ($("#function_manage_menu_name_i").val().trim() == "'" || $("#function_manage_menu_name_i").val().trim() == '') {
			swal({
				title: "Message",
				text: "Please input Menu name!",
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			$("#function_manage_menu_name_i").focus();
			return false;
		}
		if ($("#function_manage_menu_sort_i").val().trim() == "'" || $("#function_manage_menu_sort_i").val().trim() == '') {
			swal({
				title: "Message",
				text: "Please input Menu sort!",
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			$("#function_manage_menu_sort_i").focus();
			return false;
		}
		insert_menu_function_manage();
		$('#function_manage_insert_modal').modal('toggle');
	});


	$('#function_manage_btn_save_update').click(function () {
		update_function_manage(rowid);
		$('#function_manage_update_modal').modal('toggle');
	});


	$('#function_manage_btn_confirm_delete').click(function () {
		delete_function_manage(rowid);
		$('#function_manage_delete_modal').modal('toggle');
	});


	/*--------------Load Modal-------------*/
	$('#function_manage_insert_modal').on('show.bs.modal', function (event) {
		load_menu_group('#function_manage_cbb_menu_group_i');		
	});

	$('#function_manage_iconModal').on('show.bs.modal', function (event) {
		
	});

	$('#function_manage_update_modal').on('show.bs.modal', function (event) {
		rowid = $(event.relatedTarget).data('val');
		function_manage_search_rowid(rowid);
	});

	$('#function_manage_delete_modal').on('show.bs.modal', function (event) {
		rowid = $(event.relatedTarget).data('val');
		//alert(rowid);
	});

	/*------------End Load Modal------------*/

	let cbbMenuGroup = document.getElementById('function_manage_cbb_menu_group_i');
	cbbMenuGroup.addEventListener('change', function(){
		let data_input = {
			IN_DB: in_db,
			IN_SP: in_sp,
			IN_EVENT: "FUNCTION_MANAGE_SEARCH",
			IN_DATA: "{'ACTION': 'MAX_MENU_SORT' " +
				", 'MENU_GROUP': '" + $("#function_manage_cbb_menu_group_i").val() +
				"'}"
		}
		call_api(data_input)
			.then(response => {
				if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
					let maxMenuSort = response.Data[0].MAX;
					$("#function_manage_menu_sort_i").val(maxMenuSort + 1);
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
	})
});

function search_all_function_manage() {
	let data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'FUNCTION_MANAGE_SEARCH',
		'IN_DATA': '{"ACTION": "ALL"}'
	}
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				var dt = RemoveNull(response.Data);
				if (dt.length > 0) {
					let script_input = '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
						'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
						'<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
						'<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
						'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
						'<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';
					/*'<script type="text/javascript" src="assets/js/core/app.js"></script>' +*/
					show_datagrid(dt, '#function_manage_show_data', script_input);
				}
				else {
					swal({
						title: "Message",
						text: "No data.",
						confirmButtonColor: "#EF5350",
						type: "error"
					});
				}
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

function load_menu_group(cbb_menu_group) {
	let data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'FUNCTION_MANAGE_SEARCH',
		'IN_DATA': '{"ACTION": "MENU_GROUP"}'
		//'MENU_GROUP'.padEnd(20, ' ') + 'MENU_GROUP'.padEnd(20, ' ')
	}
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				var dt = RemoveNull(response.Data);
				if (dt.length > 0) {
					html = '<option value="">---Choose---</option>';
					$.each(dt, function (i, menu_group) {
						html += '<option value="' + menu_group.MENU_GROUP + '">' + menu_group.MENU_GROUP + '</option>';
					});
					$(cbb_menu_group).html(html);
				}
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

function function_manage_search_rowid(rowid_input) {
	let data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'FUNCTION_MANAGE_SEARCH',
		'IN_DATA': '{"ACTION": "ROWID", "ITEM": "' + rowid_input + '"}'
	}
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				dataRowid = RemoveNull(response.Data);
				if (dataRowid.length > 0) {
					data_input = {
						'IN_DB': in_db,
						'IN_SP': in_sp,
						'IN_EVENT': 'FUNCTION_MANAGE_SEARCH',
						'IN_DATA': '{"ACTION": "MENU_GROUP"}'
					}
					call_api(data_input)
						.then(response => {
							if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
								var dt_menu_group = RemoveNull(response.Data);
								if (dt_menu_group.length > 0) {
									html = '';
									$.each(dt_menu_group, function (i, menu_group) {
										html += '<option value="' + menu_group.MENU_GROUP + '">' + menu_group.MENU_GROUP + '</option>';
									});
									$('#function_manage_cbb_menu_group').html(html);
									$("#function_manage_cbb_menu_group").val(dataRowid[0].MENU_GROUP).change();
								}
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
					$('#function_manage_menu_type').val(dataRowid[0].MENU_TYPE);
					$('#function_manage_menu_name').val(dataRowid[0].MENU_NAME);
					$('#function_manage_menu_path').val(dataRowid[0].MENU_PATH);
					$('#function_manage_menu_description').val(dataRowid[0].DESCRIPTION);
					$('#function_manage_menu_level').val(dataRowid[0].MENU_LEVEL);
					$('#function_manage_menu_sort').val(dataRowid[0].MENU_SORT);
					$('#function_manage_flag').val(dataRowid[0].FLAG);
					$('#function_manage_menu_icon').val(dataRowid[0].ICON);				
					var initialColor = dataRowid[0].BACKGROUND_COLOR; // Change this to any desired initial color value
					// Check if the initial color is already a hex value
					if (!isHexColor(initialColor)) {
						initialColor = namedColorToHex(initialColor);
					}	
					$('#function_manage_menu_background').val(initialColor);		
					//set preview
					const preview_icon = document.getElementById("MenuIconShow_u");
					preview_icon.className = dataRowid[0].ICON;
					var preview_name = document.getElementById('MenuTitleShow_u');
        			preview_name.textContent  = dataRowid[0].MENU_NAME;	
					var colorPickerInput = document.getElementById("function_manage_picker_color1");
					colorPickerInput.value = initialColor;
            		colorPickerInput.style.backgroundColor = initialColor;
					document.getElementById("MenuLi_u").style.backgroundColor = initialColor;
					$('#function_manage_dept').val(dataRowid[0].DEPT);
				}
				else {
					swal({
						title: "Message",
						text: "RES_TABLE no data return.",
						confirmButtonColor: "#EF5350",
						type: "error"
					});
				}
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

function insert_menu_function_manage() {
	let menuPath = $("#function_manage_menu_path_i").val().trim();
	let menuCode = menuPath.substring(menuPath.lastIndexOf("/") + 1, menuPath.lastIndexOf("."));

	let data_input = {
		"IN_DB": in_db,
		"IN_SP": in_sp,
		"IN_EVENT": "FUNCTION_MANAGE_INSERT",
		"IN_DATA": "{'EMP_NO': '" + sessionStorage.getItem("EMP_NO").trim() +
			"', 'MENU_TYPE': '" + $("#function_manage_menu_type_i").val().trim() +
			"', 'MENU_CODE': '" + menuCode +
			"', 'MENU_GROUP': '" + $("#function_manage_cbb_menu_group_i").find('option').filter(':selected').text().trim() +
			"', 'MENU_NAME': '" + $("#function_manage_menu_name_i").val().trim() +
			"', 'MENU_PATH': '" + menuPath +
			"', 'DESCRIPTION': '" + $("#function_manage_menu_description_i").val().trim() +
			"', 'MENU_LEVEL': '" + $("#function_manage_menu_level_i").val().trim() +
			"', 'MENU_SORT': '" + $("#function_manage_menu_sort_i").val().trim() +
			"', 'ICON': '" + $("#function_manage_menu_icon_i").val().trim() +
			"', 'BACKGROUND_COLOR': '" + $("#function_manage_menu_background_i").val().trim() +
			"', 'DEPT': '" + $("#function_manage_dept_i").val().trim() +
			"', 'IP_CLIENT': '" + sessionStorage.getItem("IP_CLIENT").trim() +
			"'}"
	};
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				show_success("Message!", "Add new menu success!", false);
				remove_old_add_new_table('function_manage_div_table', 'function_manage_show_data');
				search_all_function_manage();
			} else {
				show_error("Call API Fail", response.Message);
			}
		})
		.catch(error => {
			show_error("Call API Fail", error);
			console.error('Error during POST request:', error);
		});
}

function update_function_manage(rowid) {
	let menuPath = $("#function_manage_menu_path").val().trim();
	let menuCode;
	if (dataRowid[0].MENU_LEVEL === 1) {
		menuCode = dataRowid[0].MENU_CODE;
	}
	else {
		menuCode = menuPath.substring(menuPath.lastIndexOf("/") + 1, menuPath.lastIndexOf("."));
	}

	let data_input = {
		"IN_DB": in_db,
		"IN_SP": in_sp,
		"IN_EVENT": "FUNCTION_MANAGE_UPDATE",
		"IN_DATA": "{'ROWID': '" + rowid +
			"', 'MENU_TYPE': '" + $("#function_manage_menu_type").val().trim() +
			"', 'MENU_GROUP': '" + $("#function_manage_cbb_menu_group").find('option').filter(':selected').text().trim() +
			"', 'MENU_CODE': '" + menuCode +
			"', 'MENU_NAME': '" + $("#function_manage_menu_name").val().trim() +
			"', 'MENU_PATH': '" + menuPath +
			"', 'DESCRIPTION': '" + $("#function_manage_menu_description").val().trim() +
			"', 'MENU_LEVEL': '" + $("#function_manage_menu_level").val().trim() +
			"', 'MENU_SORT': '" + $("#function_manage_menu_sort").val().trim() +
			"', 'FLAG': '" + $("#function_manage_flag").val().trim() +
			"', 'ICON': '" + $("#function_manage_menu_icon").val().trim() +
			"', 'BACKGROUND_COLOR': '" + $("#function_manage_menu_background").val().trim() +
			"', 'DEPT': '" + $("#function_manage_dept").val().trim() +
			"', 'IP_CLIENT': '" + sessionStorage.getItem("IP_CLIENT").trim() +
			"', 'EMP_NO': '" + sessionStorage.getItem("EMP_NO").trim() +
			"'}"
	}
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				show_success("Message", "Update menu success", false);
				remove_old_add_new_table('function_manage_div_table', 'function_manage_show_data');
				search_all_function_manage();
			} else {
				show_error("Call API Fail", response.Message);
			}
		})
		.catch(error => {
			show_error("Call API Fail", error);
			console.error('Error during POST request:', error);
		});
}

function delete_function_manage(rowid) {
	let data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'FUNCTION_MANAGE_DELETE',
		'IN_DATA': "{'ROWID': '" + rowid +
			"', 'IP_CLIENT': '" + sessionStorage.getItem("IP_CLIENT").trim() +
			"', 'EMP_NO': '" + sessionStorage.getItem("EMP_NO").trim() +
			"'}"
	}
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				show_success("Message", "Delete menu success", false);
				remove_old_add_new_table('function_manage_div_table', 'function_manage_show_data');
				search_all_function_manage();
			} else {
				show_error("Call API Fail", response.Message);
			}
		})
		.catch(error => {
			show_error("Call API Fail", error);
			console.error('Error during POST request:', error);
		});
}

//#region Extension Functions
function show_datagrid(dt, id_table, script) {
	/*-----Begin Add thead-----*/
	thead = '<thead><tr class="bg-primary">';
	$.each(dt[0], function (i, dt_thead) {
		thead += '<th>' + i.toUpperCase() + '</th>';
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
					'<li class="text-primary-600"><a href="#" data-val="' + val_data + '" data-toggle="modal" data-target="#function_manage_update_modal"><i class="icon-pencil7"></i></a></li>' +
					'<li class="text-danger-600"><a href="#" data-val="' + val_data + '" data-toggle="modal" data-target="#function_manage_delete_modal"><i class="icon-trash"></i></a></li>' +
					'</ul>' +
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
			},
			function (willProceed) {
				if (willProceed) {
					location.reload();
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

function show_warning(titile, text) {
	swal({
		title: titile,
		text: text,
		type: "warning",
		confirmButtonColor: "#2196F3",
	});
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
//#endregion Extension Functions

// Function to check if a string is a valid hex color
function isHexColor(color) {
	return /^#([0-9A-F]{3}){1,2}$/i.test(color);
}

// Function to convert named colors to hex
function namedColorToHex(color) {
	// Create a temporary div element
	var tempDiv = document.createElement('div');
	tempDiv.style.color = color;
	document.body.appendChild(tempDiv);

	// Get the computed color style
	var computedColor = window.getComputedStyle(tempDiv).color;

	// Remove the temporary div element
	document.body.removeChild(tempDiv);

	// Convert the RGB color to hex
	var rgb = computedColor.match(/\d+/g);
	var hex = '#' + ((1 << 24) + (parseInt(rgb[0]) << 16) + (parseInt(rgb[1]) << 8) + parseInt(rgb[2])).toString(16).slice(1);

	return hex;
}

// Hàm lấy danh sách các class icon của IcoMoon
function extractIconNames() {
	const styleSheets = document.styleSheets;
    const iconClasses = [];

    for (let i = 0; i < styleSheets.length; i++) {
        const cssRules = styleSheets[i].cssRules;
        if (cssRules) {
            for (let j = 5; j < cssRules.length; j++) {
                const rule = cssRules[j];
                if (rule.selectorText && rule.selectorText.startsWith('.icon-') && !rule.selectorText.includes("icon-object")) {
					var icon = rule.selectorText.replace('.', '');
					if (icon.includes("before")) {
						icon=icon.slice(0, -8);
					}
                    iconClasses.push(icon);
                }
            }
        }
    }
    return iconClasses;
}

// Hàm tạo bảng từ danh sách
function it_system_table_icon(list, cols) {
    // Tạo phần tử bảng
    const table = document.createElement('table');

    // Tạo hàng đầu tiên
    let row = document.createElement('tr');

    list.forEach((item, index) => {
        // Tạo ô và thêm vào hàng
        const cell = document.createElement('td');
        const icon = document.createElement('i');
        icon.className = item;
        cell.appendChild(icon);
        row.appendChild(cell);

        // Nếu đã đủ số cột, tạo hàng mới
        if ((index + 1) % cols === 0) {
            table.appendChild(row);
            row = document.createElement('tr');
        }
    });

    // Thêm hàng cuối cùng nếu còn dư
    if (row.children.length > 0) {
        table.appendChild(row);
    }

    return table;
}

function it_system_ini_table_icon(divTableIcon,ID_inputField,ID_icon){
	var iconNames = extractIconNames();
	// Chèn bảng vào phần tử HTML
	const tableContainer = document.getElementById(divTableIcon);
	const table = it_system_table_icon(iconNames, 8);
	tableContainer.appendChild(table);

	// Thêm icon vào input khi chọn icon từ dropdown
	var icons = document.querySelectorAll('#'+divTableIcon+' i');
	icons.forEach(function(icon) {
		icon.addEventListener('click', function() {
			var input = document.getElementById(ID_inputField);
			input.value = this.className;
			var classIcon = this.className
			if(ID_inputField=='function_manage_menu_icon_i'){//modal insert
				let span = document.getElementById("MenuIconShow");
				span.className = classIcon;
			}else{//modal update
				let span = document.getElementById("MenuIconShow_u");
				span.className = classIcon;
			}
			
			document.getElementById(divTableIcon).style.display = 'none';
		});
	});

    // Định nghĩa hàm khi người dùng click vào biểu tượng icon
    $('#'+ID_icon).click(function() {
        // Hiển thị hoặc ẩn danh sách icon khi click      
		var dropdown = document.getElementById(divTableIcon);
		var icon_show = document.getElementById(ID_icon+'_123');
		if (dropdown.style.display === 'block') {
			dropdown.style.display = 'none';
			if (icon_show.classList.contains("icon-eye-blocked")) {
				icon_show.classList.remove("icon-eye-blocked");
			}
			if (!icon_show.classList.contains("icon-eye")) {
				icon_show.classList.add("icon-eye");
			}
		} else {
			dropdown.style.display = 'block';			
			if (icon_show.classList.contains("icon-eye")) {
				icon_show.classList.remove("icon-eye");
			}
			if (!icon_show.classList.contains("icon-eye-blocked")) {
				icon_show.classList.add("icon-eye-blocked");
			}
		}
    });
}


