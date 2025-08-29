// --------------------------------Develop by Simba 2025/01/11----------------------------------
let in_db = sessionStorage.getItem("DB_NAME");
let in_sp = "AP.HWS_SEARCH_REPAIR_DATA";
const loaderElements = $('#hws_search_repair_data_div_table');
const script_input = '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
'<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
'<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
'<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';
let statusRun = true;
const tableData = '#hws_search_repair_data_show_data';
const inputSN = $('#hws_search_repair_data_txt_sn');
const btnSearch = $('#hws_search_repair_data_btn_search');
$(function () {
	$('#hws_search_repair_data_function-name').html(function_name);
	hws_search_repair_data("ALL");
});

inputSN.keyup(function(e){
	if(e.keyCode === 13){
		if(inputSN.val().trim() == ""){
			hws_search_repair_data("ALL");
		}
		else{
			hws_search_repair_data(inputSN.val().trim().toUpperCase());			
		}
	}
})

btnSearch.click(function(){
	if(inputSN.val().trim() == ""){
		hws_search_repair_data("ALL");
	}
	else{
		hws_search_repair_data(inputSN.val().trim().toUpperCase());			
	}
	
})

function hws_search_repair_data(sysserialno) {
	data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'SEARCH',
		'IN_DATA': sysserialno
	}
	statusRun = false;
    hws_search_repair_data_blockUI();
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				var dt = RemoveNull(response.Data);
				if (dt.length <= 0) {
					dt = [{ 'MESSAGE': 'No data' }];
				}
				remove_old_add_new_table('hws_search_repair_data_div_table','hws_search_repair_data_show_data');
				show_datagrid(dt, tableData, script_input);	
				$(tableData)
                        .DataTable({
                            autoWidth: false,
                            dom: '<"datatable-header"fBl><"datatable-scroll-wrap"t><"datatable-footer"ip>',
                            language: {
                                search: '<span>Filter:</span> _INPUT_',
                                lengthMenu: '<span>Show:</span> _MENU_',
                                paginate: { 'first': 'First', 'last': 'Last', 'next': '&rarr;', 'previous': '&larr;' }
                            },
                            scrollY: 800,
                            scrollX: 300,
                            scrollCollapse: true,
                            destroy: true,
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
				statusRun = true;
            	hws_search_repair_data_UnblockUI();
			} else {
				statusRun = true;
            	hws_search_repair_data_UnblockUI();
				swal({
					title: "Call API Fail",
					text: response.Message,
					confirmButtonColor: "#EF5350",
					type: "error"
				});
			}
		})
		.catch(error => {
			statusRun = true;
            hws_search_repair_data_UnblockUI();
			swal({
				title: "Call API Fail",
				text: error,
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			console.error('Error during POST request:', error);
		});
}

const remove_old_add_new_table = function(divID, tableID) {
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

// Hàm Block UI
function hws_search_repair_data_blockUI() {
    $(loaderElements).block({
        message: '<i class="icon-spinner6 spinner" style="font-size: 40px"></i>',
        overlayCSS: {
            backgroundColor: '#1B2024',
            opacity: 0.15,
            cursor: 'wait'
        },
        css: {
            border: 0,
            padding: 0,
            backgroundColor: 'none',
            color: '#fff',
        }
    });
}

// Hàm Unblock UI
function hws_search_repair_data_UnblockUI() {
    return new Promise((resolve) => {
        const interval = setInterval(() => {
            if (statusRun === true) {
                clearInterval(interval);
                $(loaderElements).unblock();
                resolve(); 
            }
        }, 100);
    });
}