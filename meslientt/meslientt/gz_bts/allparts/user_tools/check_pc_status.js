let check_pc_status_in_db = sessionStorage.getItem("DB_NAME");
let check_pc_status_in_sp = "MES1.CHECK_PC_STATUS";

$(function () {
	$('#check_pc_status_function-name').html(function_name);
});

$("#check_pc_status_txt_sn").keyup(function (e) {
	if (e.keyCode === 13) {
		if ($('#check_pc_status_txt_sn').val().trim() == "") {
			swal({
				title: "Message",
				text: "PLS ENTER SOMETHING TO SERACH!",
				confirmButtonColor: "#EF5350",
				type: "warning"
			});
			return;
		}
		else {
			check_pc_status_remove_old_add_new_table('check_pc_status_div_table', 'check_pc_status_show_data');
			check_search_input($('#check_pc_status_txt_sn').val().trim())
		}
	}
})

$("#check_pc_status_btn_search").click(function () {
	if ($('#check_pc_status_txt_sn').val().trim() == "") {
		swal({
			title: "Message",
			text: "PLS ENTER SOMETHING TO SERACH!",
			confirmButtonColor: "#EF5350",
			type: "warning"
		});
		return;
	}
	else {
		check_pc_status_remove_old_add_new_table('check_pc_status_div_table', 'check_pc_status_show_data');
		check_search_input($('#check_pc_status_txt_sn').val().trim())
	}
})


async function check_search_input(search_input) {
	var search_by = {};
	const allowCharacters = ['V', 'P', 'F'];
	const Letter = search_input.substring(0, 1);
	const allISNumber = !isNaN(search_input);
	const isLetter = /^[A-Z]$/.test(Letter); //kiem tra ky tu dau tien co phai la chu hoa khong
	const isNumbers = !isNaN(search_input.substring(1)); // kiem tra nhung ky tu con lai co phai la so khong
	if(!isLetter && isNumbers){
		if(allISNumber){
			swal({
				title: "Message",
				text: `[ ${search_input} ] Hmm..., ARE YOU SEARCHING BY EMP OR IP?`,
				confirmButtonColor: "#EF5350",
				type: "warning"
			});
		}
		else{
			swal({
				title: "Message",
				text: `PLS CAPITALIZE THE CHARACTER [ ${Letter} ] IN [ ${search_input} ]`,
				confirmButtonColor: "#EF5350",
				type: "warning"
			});
		}
		return;
	}
	else if (isLetter && isNumbers) {
		var check = false;
		for (let i = 0; i < allowCharacters.length; i++) {
			if (Letter === allowCharacters[i]) {
				check = true;
				if (search_input.length === 8) {
					search_by = {
						"Key": "EMP",
						"Value": search_input
					};
					connect_To_API(search_by);
				}
				else {
					swal({
						title: "Message",
						text: "YOUR EMP IS MISSING OR WRONG. PLS CHECK AGAIN!",
						confirmButtonColor: "#EF5350",
						type: "warning"
					});
					return;
				}
			}
		}
		if (!check) {
			swal({
				title: "Message",
				text: "THIS EMP FORM IS NOT SET YET ON THIS PROGRAM",
				confirmButtonColor: "#EF5350",
				type: "warning"
			});
			return;
		}
	}
	else if (search_input.includes('.')) {
		const split_inputSearch = search_input.split('.');
		const allNumbers = split_inputSearch.every(allnumbe => !isNaN(allnumbe) && allnumbe.trim() !== "");
		if (allNumbers) {
			const concatIP = split_inputSearch.join('.');
			search_by = {
				"Key": "IP",
				"Value": concatIP
			};
			connect_To_API(search_by);
		}
		else {
			swal({
				title: "Message",
				text: "YOUR IP IS WRONG. PLS CHECK AGAIN!",
				confirmButtonColor: "#EF5350",
				type: "warning"
			});
			return;
		}
	}
	else if (search_input.includes(':')) {
		const split_inputSearch = search_input.split(':');
		const checkMAC = split_inputSearch.every(mac => /^[a-zA-Z0-9]+$/.test(mac));

		if (checkMAC) {
			const concatMAC = split_inputSearch.join(':');
			search_by = {
				"Key": "MAC",
				"Value": concatMAC
			};
			connect_To_API(search_by);
		}
		else {
			swal({
				title: "Message",
				text: "YOU MAC IS WRONG, PLS CHECK AGAIN!",
				confirmButtonColor: "#EF5350",
				type: "warning"
			});
			return;
		}
	}
	else {
		check_hostname(search_input);
	}
}



async function check_hostname(hostname) {
	data_input = {
		'IN_DB': check_pc_status_in_db,
		'IN_SP': check_pc_status_in_sp,
		'IN_EVENT': 'CHECK_HOSTNAME',
		'IN_DATA': "{'HOSTNAME': '" + hostname + "'}"
	}
	await call_api(data_input)
			.then((response) => {
				if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
					const search_by = {
						"Key": "HOSTNAME",
						"Value": hostname
					};
					connect_To_API(search_by)
				}
				else {
					swal({
						title: "ERROR",
						text: "YOUR HOSTNAME IS WRONG OR YOU ARE ENTERING INCORRECT FORMAT, PLS CHECK AGAIN",
						confirmButtonColor: "#EF5350",
						type: "error"
					});
					return;
				}
			})
			.catch((error) => {
				swal({
					title: "ERROR",
					text: `ERROR WHILE CHECK HOSTNAME. ${error}`,
					confirmButtonColor: "#EF5350",
					type: "error"
				});
				return;
			});
}


async function connect_To_API(checkResult) {
	var hostname = '', ip = '', mac = '', emp = '';

	if (checkResult.Key == "EMP")
		emp = checkResult.Value;
	else if (checkResult.Key == "IP")
		ip = checkResult.Value;
	else if (checkResult.Key == "MAC")
		mac = checkResult.Value;
	else
		hostname = checkResult.Value;

	const urlapi = "http://10.220.117.111:8080/MESAPI/api/MES/APICallAPI";
	const data = {
		"IN_URL": "http://10.220.19.99:55962/MESAPI/api/MES/APICallAPI",
		"IN_JSON": {
			"IN_URL": "https://g-visual.cns.myfiinet.com/forward/asset/api/Configure/GetSelectAllList?host_name=" + hostname + "&emp_no=" + emp + "&mac=" + mac + "&ip=" + ip + "&page=1&size=100"
		}
	};

	try {
		var response = await fetch(urlapi, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
			},
			body: JSON.stringify(data),
		});

		if (!response.ok) {
			throw new Error(`API HAS STOPPED OR API PATH IS WRONG [${response.status}]`);
		}
		else {
			response = await response.json();
			if (response.Message == 'OK' && response.Code == '1') {
				const dataLength = JSON.stringify(response?.Data?.Data?.count, null, 2);
				if (dataLength == 0) {
					swal({
						title: "ERROR",
						text: `NO DATA RETURNED FOR THIS ${checkResult.Key}`,
						confirmButtonColor: "#EF5350",
						type: "error"
					});
					return;
				}
				else {
					const convertData = JSON.stringify(response?.Data?.Data?.data, null, 2);
					check_earch_data(convertData, checkResult.Key);
				}
			}
			else {
				swal({
					title: "ERROR",
					text: `[${response.status}] THERE WAS A PROPLEM WITH THE API. PLS CALL IT TO CHECK!`,
					confirmButtonColor: "#EF5350",
					type: "error"
				});
				return;
			}
		}
	}
	catch (error) {
		swal({
			title: "ERROR",
			text: `[${response.status}] THERE WAS A PROPLEM CONNECTING TO THE API, PLS CALL IT TO FIX!`,
			confirmButtonColor: "#EF5350",
			type: "error"
		});
		return;
	}
}


async function check_earch_data(inputData, typeSearch) {
	inputData = JSON.parse(inputData);
	const dataTable = [];
	const ipNotConfig = [];
	for (let i = 0; i < inputData.length; i++) {
		const get_data = JSON.stringify(inputData[i], null, 2);
		data_input = {
			'IN_DB': check_pc_status_in_db,
			'IN_SP': check_pc_status_in_sp,
			'IN_EVENT': 'CHECK_DATA',
			'IN_DATA': get_data
		}
		await call_api(data_input)
			.then((response) => {
				if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
					let dt_temp = RemoveNull(response.Data);
					if (dt_temp.length > 0) {
						dt_temp.forEach(item => {
							dataTable.push(item);
						});
					}
				}
				else {
					if (typeSearch === "IP" || typeSearch === "EMP") {
						typeSearch = "IP";
						ipNotConfig.push(inputData[i].ip);
					}
					else if (typeSearch === "MAC") {
						ipNotConfig.push(inputData[i].mac);
					}
				}
			})
			.catch((error) => {
				swal({
					title: "ERROR",
					text: error,
					confirmButtonColor: "#EF5350",
					type: "error"
				});
			});
	};
	if (ipNotConfig.length > 0 && ipNotConfig.length <= 8) {
		var formatedIPs = ipNotConfig.map(ip =>
			JSON.stringify(ip, null, 2)
		).join("\n");
		swal({
			title: "WARNING",
			text: `${typeSearch}:\n${formatedIPs}\nNOT CONFIG ON ASSET SYSTEM`,
			confirmButtonColor: "#EF5350",
			type: "warning"
		});
	}
	else if (ipNotConfig.length > 8) {
		swal({
			title: "WARNING",
			text: `THERE ARE TOO MANY IPs OF THIS EMP: ${inputData[0].emp_no} NOT SET UP ON THE SYSTEM, PLS CALL IT TO THE SET UP`,
			confirmButtonColor: "#EF5350",
			type: "warning"
		});
	}

	if (dataTable.length <= 0) {
		swal({
			title: "ERROR",
			text: "NO DATA FOUND",
			confirmButtonColor: "#EF5350",
			type: "error"
		});
	}
	else {
		await check_pc_status();
	}
}


 
async function check_pc_status() {
	data_input = {
		'IN_DB': check_pc_status_in_db,
		'IN_SP': check_pc_status_in_sp,
		'IN_EVENT': 'CHECK_PASS_OR_FAIL',
		'IN_DATA': "{'DATA': '" + $('#check_pc_status_txt_sn').val().trim() + "'}"
	}

	await call_api(data_input)
		.then((response) => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				let dt_temp = RemoveNull(response.Data);
				if (dt_temp.length > 0) {
					show_datagrid(dt_temp, '#check_pc_status_show_data', '');
					check_pc_status_background_color_content();
					$('#check_pc_status_show_data')
						.on('init.dt', function () {
							$('#check_pc_status_show_data').unblock();
						})
						.DataTable({
							autoWidth: false,
							dom: '<"datatable-header"fBl><"datatable-scroll-wrap"t><"datatable-footer"ip>',
							language: {
								search: '<span>Filter:</span> _INPUT_',
								lengthMenu: '<span>Show:</span> _MENU_',
								paginate: { 'first': 'First', 'last': 'Last', 'next': '&rarr;', 'previous': '&larr;' }
							},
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
						$('input[type=search]').attr('placeholder', 'Type to filter...');
						$('.dataTables_length select').select2({
							minimumResultsForSearch: Infinity,
							width: 'auto'
						});
				}
				else {
					swal({
						title: "ERROR",
						text: "NO DATA RETURN FOR THIS PC STATUS",
						confirmButtonColor: "#EF5350",
						type: "error"
					});
				}
			}
			else {
				swal({
					title: "ERROR",
					text: 'ERROR IN SQL PROCEDURE, PLS CALL IT',
					confirmButtonColor: "#EF5350",
					type: "error"
				});
			}
		})
		.catch((error) => {
			swal({
				title: "ERROR",
				text: `ERROR WHILE CHECK DATA. ${error}`,
				confirmButtonColor: "#EF5350",
				type: "error"
			});
		});
}


function check_pc_status_remove_old_add_new_table(divID, tableID) {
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


function check_pc_status_background_color_content() {
	let table = document.getElementById("check_pc_status_show_data");
	let rows = table.querySelectorAll("tr");
	// kiem tra noi dung trong cot j hang i
	for (let i = 1; i < rows.length; i++) {
		for (let j = 9; j <= 12; j++) {
			// neu ton tai hang i cot j
			if (rows[i].cells[j]) {
				let cellContent = rows[i].cells[j].innerText.trim();
				if (cellContent.toLocaleUpperCase() === "PASS") {
					rows[i].cells[j].style.backgroundColor = "rgb(40, 167, 69)";
					rows[i].cells[j].style.textAlign = "center";
				}
				else if (cellContent.toLocaleUpperCase() === "FAIL") {
					rows[i].cells[j].style.backgroundColor = "rgba(255, 93, 81, 1)";
					rows[i].cells[j].style.textAlign = "center";
				}
				else {
					rows[i].cells[j].style.backgroundColor = "rgb(112, 112, 112)";
					rows[i].cells[j].style.color = "white";
					rows[i].cells[j].style.textAlign = "center";
				}
			}
		}
	}
}
