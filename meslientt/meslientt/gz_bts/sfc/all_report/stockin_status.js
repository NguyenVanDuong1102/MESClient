let in_db = sessionStorage.getItem("DB_NAME");
let in_sp = 'AP.STOCKIN_STATUS';
var input_skuno = '';
var input_wo = '';
var date_picked = '';
var start_date = '';
var end_date = '';
var script_lib = '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';
$(function() { 
	init_bootstrap();
	init_date_default();
	$('#stockin_status-function-name').html(function_name);	
	$('#stockin_status_btnSearch').click(function () {		
		input_skuno = $("#stockin_status_input_skuno").val().trim();
		input_wo = $("#stockin_status_input_wo").val().trim();		
		start_date = document.getElementById('stockin_status_datefrom').value;
		end_date = document.getElementById('stockin_status_dateto').value;
		if (input_skuno.length == 0 && input_wo.length == 0) {
			swal({
				title: "Message",
				text: "Input cannot be Empty!",
				confirmButtonColor: "#EF5350",
				type: "warning"
			});
			$("#stockin_status_input_skuno").focus();
			return false;
		}
		if (start_date.toString().length == 0 && end_date.toString().length == 0) {
			swal({
				title: "Message",
				text: "Date field cannot be Empty!",
				confirmButtonColor: "#EF5350",
				type: "warning"
			});
			$("#stockin_status_input_skuno").focus();
			return false;
		}
		
		stockin_status_search(input_wo,input_skuno,start_date,end_date);
   	});
	$("#stockin_status_show_data").on('click', 'td', function (event) {
        const cellDetail = event.target.closest('a');
        if (cellDetail) {
            try {
                // const divTable = document.getElementById('stockin_status_div_table_pallet_wrapper');
                // const header = document.getElementsByClassName('datatable-header');
                // const footer = document.getElementsByClassName('datatable-footer');
                // console.log(header);
                // divTable.removeChild(header[1]);
                // divTable.removeChild(footer[1]);
            }
            catch (error) {
				console.log(error);
            }
            finally {
                remove_old_add_new_table('stockin_status_div_table_pallet', 'stockin_status_show_data_pallet');	
                stockin_status_search_pallet(input_wo,input_skuno,start_date,end_date);
            }
        }
    });
   // /*--------------Load Modal-------------*/
   $('#stockin_status_pallet_status_report').on('show.bs.modal', function (event) {
		var stockin_status_palletid = $(event.relatedTarget).data('val');
        stockin_status_pallet_status_report(stockin_status_palletid,input_wo,input_skuno,start_date,end_date);
	});
   // /*------------End Load Modal------------*/
});

function init_bootstrap(){
	// ========================================
    //
    // Content area height
    //
    // ========================================


    // Calculate min height
    function containerHeight() {
        var availableHeight = $(window).height() - $('.page-container').offset().top - $('.navbar-fixed-bottom').outerHeight();

        $('.page-container').attr('style', 'min-height:' + availableHeight + 'px');
    }
	// ========================================
    //
    // Heading elements
    //
    // ========================================


    // Heading elements toggler
    // -------------------------

    // Add control button toggler to page and panel headers if have heading elements
    $('.panel-heading, .page-header-content, .panel-body, .panel-footer').has('> .heading-elements').append('<a class="heading-elements-toggle"><i class="icon-more"></i></a>');


    // Toggle visible state of heading elements
    $('.heading-elements-toggle').on('click', function() {
        $(this).parent().children('.heading-elements').toggleClass('visible');
    });
	
	// ========================================
    //
    // Element controls
    //
    // ========================================


    // Reload elements
    // -------------------------

    // Panels
    $('.panel [data-action=reload]').click(function (e) {
        e.preventDefault();
        var block = $(this).parent().parent().parent().parent().parent();
        $(block).block({ 
            message: '<i class="icon-spinner2 spinner"></i>',
            overlayCSS: {
                backgroundColor: '#fff',
                opacity: 0.8,
                cursor: 'wait',
                'box-shadow': '0 0 0 1px #ddd'
            },
            css: {
                border: 0,
                padding: 0,
                backgroundColor: 'none'
            }
        });

        // For demo purposes
        window.setTimeout(function () {
           $(block).unblock();
        }, 2000); 
    });


    // Sidebar categories
    $('.category-title [data-action=reload]').click(function (e) {
        e.preventDefault();
        var block = $(this).parent().parent().parent().parent();
        $(block).block({ 
            message: '<i class="icon-spinner2 spinner"></i>',
            overlayCSS: {
                backgroundColor: '#000',
                opacity: 0.5,
                cursor: 'wait',
                'box-shadow': '0 0 0 1px #000'
            },
            css: {
                border: 0,
                padding: 0,
                backgroundColor: 'none',
                color: '#fff'
            }
        });

        // For demo purposes
        window.setTimeout(function () {
           $(block).unblock();
        }, 2000); 
    }); 


    // Light sidebar categories
    $('.sidebar-default .category-title [data-action=reload]').click(function (e) {
        e.preventDefault();
        var block = $(this).parent().parent().parent().parent();
        $(block).block({ 
            message: '<i class="icon-spinner2 spinner"></i>',
            overlayCSS: {
                backgroundColor: '#fff',
                opacity: 0.8,
                cursor: 'wait',
                'box-shadow': '0 0 0 1px #ddd'
            },
            css: {
                border: 0,
                padding: 0,
                backgroundColor: 'none'
            }
        });

        // For demo purposes
        window.setTimeout(function () {
           $(block).unblock();
        }, 2000); 
    }); 



    // Collapse elements
    // -------------------------

    //
    // Sidebar categories
    //

    // Hide if collapsed by default
    $('.category-collapsed').children('.category-content').hide();


    // Rotate icon if collapsed by default
    $('.category-collapsed').find('[data-action=collapse]').addClass('rotate-180');


    // Collapse on click
    $('.category-title [data-action=collapse]').click(function (e) {
        e.preventDefault();
        var $categoryCollapse = $(this).parent().parent().parent().nextAll();
        $(this).parents('.category-title').toggleClass('category-collapsed');
        $(this).toggleClass('rotate-180');

        containerHeight(); // adjust page height

        $categoryCollapse.slideToggle(150);
    });


    //
    // Panels
    //

    // Hide if collapsed by default
    $('.panel-collapsed').children('.panel-heading').nextAll().hide();


    // Rotate icon if collapsed by default
    $('.panel-collapsed').find('[data-action=collapse]').addClass('rotate-180');


    // Collapse on click
    $('.panel [data-action=collapse]').click(function (e) {
        e.preventDefault();
        var $panelCollapse = $(this).parent().parent().parent().parent().nextAll();
        $(this).parents('.panel').toggleClass('panel-collapsed');
        $(this).toggleClass('rotate-180');

        containerHeight(); // recalculate page height

        $panelCollapse.slideToggle(150);
    });



    // Remove elements
    // -------------------------

    // Panels
    $('.panel [data-action=close]').click(function (e) {
        hide_panel_pallet();
    });


    // Sidebar categories
    $('.category-title [data-action=close]').click(function (e) {
        hide_panel_pallet();
    });
}

function init_date_default(){
	var today = new Date();
	var year = today.getFullYear();
	var month = String(today.getMonth()).padStart(2,'0');//add 0 front month if need
	var day = String(today.getDate()).padStart(2,'0');//add 0 front day if need
	var formattedDate = year+'-'+month+'-'+day;
	document.getElementById('stockin_status_datefrom').value=formattedDate;
	document.getElementById('stockin_status_dateto').value=formattedDate;
}

function stockin_status_search(wo,skuno,start_date,end_date) {
	data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'FIND_ALL',
		'IN_DATA': "{'WO':'"+wo+"','SKUNO':'"+skuno+"','START_DATE':'"+start_date+"','END_DATE':'"+end_date+"'}"
	}
	call_api(data_input)
	.then(response => {
		if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
			var dt = RemoveNull(response.Data);
			if (dt.length > 0) {
               							
				stockin_status_show_datagrid(dt, '#stockin_status_show_data', ''); 
                hide_panel_pallet();
                
			}
			else {
				swal({
					title: "Message",
					text: "No data.",
					confirmButtonColor: "#EF5350",
					type: "error"
				});
                hide_panel_pallet();
                $('#stockin_status_show_data').html('');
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

function stockin_status_search_pallet(wo,skuno,start_date,end_date) {
	data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'FIND_PALLET',
		'IN_DATA': "{'WO':'"+wo+"','SKUNO':'"+skuno+"','START_DATE':'"+start_date+"','END_DATE':'"+end_date+"'}"
	}
	call_api(data_input)
	.then(response => {
		if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
			var dt = RemoveNull(response.Data);
			if (dt.length > 0) {
				show_panel_pallet();	
                remove_old_add_new_table('stockin_status_div_table_pallet', 'stockin_status_show_data_pallet');		
				stockin_status_show_datagrid(dt, '#stockin_status_show_data_pallet', '');		
				$('#stockin_status_show_data_pallet')
                            .on('init.dt', function () {
                                $('#stockin_status_div_table_pallet').unblock();
                            })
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

function stockin_status_pallet_status_report(stockin_status_palletid,wo,skuno,start_date,end_date){
    data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'FIND_PALLET_DETAIL',
		'IN_DATA': "{'WO':'"+wo+"','SKUNO':'"+skuno+"','START_DATE':'"+start_date+"','END_DATE':'"+end_date+"','PALLETID':'"+stockin_status_palletid+"'}"
	}
    console.log(data_input);
	call_api(data_input)
	.then(response => {
		if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
			var dt = RemoveNull(response.Data);
			if (dt.length > 0) {	
				stockin_status_show_datagrid(dt, '#stockin_status_show_data_pallet_detail', '');								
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

function stockin_status_show_datagrid(dt, id_table, script) {
    /*-----Begin Add thead-----*/
	thead = '<thead><tr class="bg-primary" style="text-align: center;">';
	$.each(dt[0], function (i, dt_thead) {
		if(i.trim().toUpperCase()  == 'RADIO' || i.trim().toUpperCase()  == 'CHECKBOX')
			thead += '<th></th>';
		else
			thead += '<th style="text-align: center;">' + i.toUpperCase() + '</th>';
	});
	thead += '</tr></thead>';
	/*-----End Add thead------*/	
	/*-----Begin Add tbody-----*/
	tbody = '<tbody>';
	$.each(dt, function (i, dt_tbody) {
		tbody += '<tr>';
		$.each(dt_tbody, function (key, val_data) {
			if (key.trim().toUpperCase() == 'SKUNO')
			{
				tbody +=
                    '<td style="text-align: center;">' +
                    '<a href="#" data-val="' + val_data + '"><u>'+val_data+'</u></a>'+
                '</td>';
			}else if (key.trim().toUpperCase() == 'PARENTBUNDLENO' || key.trim().toUpperCase() == 'PACKNO')
			{
				tbody +=
                    '<td style="text-align: center;">' +
                    '<a href="#" data-toggle="modal" data-target="#stockin_status_pallet_status_report" data-val="' + val_data + '" id="pallet_' + val_data + '"><u>'+val_data+'</u></a>'+
                '</td>';
			}			
			else
			{
				tbody += '<td style="text-align: center;">' + val_data + '</td>';
			}
		});
		tbody += '</tr>';
	});
	tbody += '</tbody>' + script;
	/*-----End Add tbody-----*/
    	
	$(id_table).html(thead + tbody);
    $('.table').removeClass("datatable-button-init-basic");
}

function remove_old_add_new_table(divID, tableID) {
    try {
        // Remove old table
        let divChild = document.getElementById(tableID + '_wrapper');//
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

function show_panel_pallet(){
	var panel_pallet = document.getElementById('stockin_status_panel_pallet');
	panel_pallet.classList.remove('hidden');
}

function hide_panel_pallet(){
	var panel_pallet = document.getElementById('stockin_status_panel_pallet');
	panel_pallet.classList.add('hidden');
}