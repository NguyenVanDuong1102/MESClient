const in_db = sessionStorage.getItem("DB_NAME");
const in_sp = "AP.MES_BST_REPAIR_CHECK";
let functionId;
const now = new Date();
const day = String(now.getDate()).padStart(2, '0');
const month = String(now.getMonth() + 1).padStart(2, '0');
const year = now.getFullYear();
const hour = String(now.getHours()).padStart(2, '0');
const minute = String(now.getMinutes()).padStart(2, '0');

const dateFrom = `${year}-${month}-${day} ${hour}:${minute}`;
const dateTo = `${year}-${month}-${day} ${'23'}:${'59'}`;
$(function () {
    functionId = create_uuid();
    var elements = document.getElementsByClassName('bst-repair-check');
    for (var i = 0; i < elements.length; i++) {
        let oldId = elements[i].getAttribute('id');
        elements[i].setAttribute('id', functionId + '-' + oldId);
    }

    // Add oninput event for requried input tags
    var inputElements = document.getElementsByTagName('input');
    for (var i = 0; i < inputElements.length; i++) {
        if (inputElements[i].id.includes(functionId)) {
            inputElements[i].setAttribute("oninput", "validate_input('" + functionId + "')");
        }
    }    

    $('#' + functionId + '-function_name').html(function_name);

    $('#' + functionId + '-input_date_from').daterangepicker({
        timePicker: true,
        opens: "center",
        applyClass: 'bg-slate-600',
        cancelClass: 'btn-default',
        locale: {
            format: 'YYYY-MM-DD HH:mm'
        },
        timePicker24Hour: true,
        singleDatePicker: true,
        startDate: dateFrom
    });

    $('#' + functionId + '-input_date_to').daterangepicker({
        timePicker: true,
        opens: "center",
        applyClass: 'bg-slate-600',
        cancelClass: 'btn-default',
        locale: {
            format: 'YYYY-MM-DD HH:mm'
        },
        timePicker24Hour: true,
        singleDatePicker: true,
        startDate: dateTo
    });

    $('#' + functionId + '-btn_search').click(function () {
        search_data_repair_bst();
    })
})

function create_uuid() {
    var tempUrl = URL.createObjectURL(new Blob());
    var uuid = tempUrl.toString();
    URL.revokeObjectURL(tempUrl);
    return uuid.substr(uuid.lastIndexOf("/") + 1);
}

async function fetchStatusForRow(sn) {
    let data_input = {
        "IN_DB": "TEDB",
        "IN_SP": "DBO.EFOXPROGRAM",
        "IN_EVENT": "CHECK_FINAL_TEST_BST",
        "IN_DATA": sn
    };
    try {
        const response = await call_api_te(data_input);
        if (response.Message?.substring(0, 2).toUpperCase() === 'OK' && response.Code === '1') {
            let dt = RemoveNull(response.Data);
            let dataStatus = RemoveNull(dt.Data);
            return dataStatus[0].Result == 1 ? "PASS" : "FAIL";
        } else {
            return "INVALID";
        }
    } catch (err) {
        console.error(sn + "-ERROR:", err);
        return "ERROR";
    }
}
async function getSTATUS_TE(dt){
    for(var i = 0; i < dt.length ;i++){
        var status = await fetchStatusForRow(dt[i].SYSSERIALNO);
        if(status=='PASS'||status=='FAIL'){
            dt[i].STATUS_TE = status;
        }
        
    }
}

function search_data_repair_bst() {
    let data_input = {
        "IN_DB": in_db,
        "IN_SP": in_sp,
        "IN_EVENT": "SEARCH",
        "IN_DATA": "{ 'ACTION': 'NO_NEED'" +
            ",'SN': '" + $('#' + functionId + '-input_sn').val().trim() + "'" +
            ",'DATE_FROM': '" + $('#' + functionId + '-input_date_from').val().trim() + "'" +
            ",'DATE_TO': '" + $('#' + functionId + '-input_date_to').val().trim() + "'" +
            ",'STATUS': '" + $('#' + functionId + '-sl_event_point').val().trim() + "'" +
            "}"
    };
    // block div while call API done
    var divLoad = document.getElementById(functionId + '-div_load');
    $(divLoad).block({
        message: '<i class="icon-spinner2 spinner"></i>',
        overlayCSS: {
            backgroundColor: '#1B2024',
            opacity: 0.8,
            cursor: 'wait'
        },
        css: {
            border: 0,
            padding: 0,
            backgroundColor: 'none',
            color: '#fff'
        }
    });
    call_api(data_input)
        .then(async response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                let dataLink = RemoveNull(response.Data);
                if (dataLink.length > 0) {
                    await getSTATUS_TE(dataLink);
                    console.log(dataLink);
                    remove_old_add_new_table(functionId + '-div_table', functionId + '-data_table');
                    show_datagrid(dataLink, '#' + functionId + '-data_table', '');
                    $('#' + functionId + '-data_table')//add pagening
                    .on('init.dt', function () {
                        $('#' + functionId + '-data_table').unblock();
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
                    $(divLoad).unblock();
                }
                else {
                    $(divLoad).unblock();
                    show_error("Error", "No data");
                }
            }
            else {
                $(divLoad).unblock();
                show_error("Error", response.Message);
            }
        })
        .catch(error => {
            $(divLoad).unblock();
            show_error("Error", error);
            console.error(error);
        })
}

//#region Check data of input tag
function validate_input(menuCode) {
    let input = document.getElementsByTagName('input');
    for (var i = 0; i < input.length; i++) {
        if (input[i].id.includes(menuCode)) {
            if (/[\\'"\t]/gi.test(input[i].value)) {
                input[i].value = input[i].value.replace(/[\\'"\t]/gi, '');
                show_warning("Warning", "Don't input special character");
                break;
            }
        }
    }
}
//#endregion --Check data of input tag

function remove_old_add_new_table(divID, tableID) {
    try {
        // Remove old table
        let divChild = document.getElementById(tableID + '_wrapper');
        let divTable = document.getElementById(divID);
        divTable.removeChild(divChild);

        // ADD NEW TABLE
        let newTable = document.createElement("table");
        newTable.setAttribute('id', tableID);
        newTable.classList.add("table", "datatable-basic", "datatable-button-init-basic", "table-bordered", "table-striped", "table-hover");
        divTable.appendChild(newTable);
    }
    catch (error) {
    }
}
async function show_datagrid_bst_repair_check(dt, id_table, script) {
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
	$.each(dt,async function (i, dt_tbody) {
		tbody += '<tr>';
         let sysserialno = dt_tbody.SYSSERIALNO
		$.each(dt_tbody,async function (key, val_data) {
			if (key.trim().toUpperCase() == 'ACTION')
			{
				tbody += '<td>' +
							'<ul class="icons-list" style="text-align: center;">' +
								'<li class="text-primary-600"><a href="#" data-val="' + val_data + '" data-toggle="modal" data-target="' + id_table + '-update-modal"><i class="icon-pencil7"></i></a></li>' +
								'<li class="text-danger-600"><a href="#" data-val="' + val_data + '" data-toggle="modal" data-target="' + id_table + '-delete-modal"><i class="icon-trash"></i></a></li>' +
							'</ul>' +
						'</td>';
			}
			else if(key.trim().toUpperCase()  == 'RADIO'){
				tbody += '<td class="text-center">' + 
							'<input type="radio" data-val="' + val_data + '" name="action-radio">' +
						 '</td>';					
			}
            else if(key.trim().toUpperCase()  == 'STATUS_TE'){
                let status_te = await fetchStatusForRow(sysserialno);
                console.log(status_te);
				tbody += '<td>' + status_te + '</td>';					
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
//#region Show notification using sweet alert
function show_error(titile, text) {
    swal({
        title: titile,
        text: text,
        confirmButtonColor: "#EF5350",
        type: "error",
    })
}

function show_success(titile, text, reload = false) {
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
                    window.location.reload();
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
//#endregion
