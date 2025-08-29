let in_db = sessionStorage.getItem("DB_NAME");
let in_sp = "AP.FILTER_MANAGER";
var wo = '',
    skuno = '',
    station_no = '',
    station_name = '',
    start_time = '',
    end_time = '',
    script_input = '',
    script_select='<script type="text/javascript" src="assets/js/pages/form_select2.js"></script>';
    filter_manager_statusRun = true;
$(function () {
    $('#filter_manager_function_name').html(function_name);
    init_bootstrap();
    filter_manager_getSKUNO();
    $('#filter_manager_btnSearch').click(function () {
        hide_panel_pallet('filter_manager_panel_1');
        filter_manager_search_data();
    });
    $("#filter_manager_EMP").on('input',function (){
		var emp = $("#filter_manager_EMP").val().trim();
        //remove special characters
		$("#filter_manager_EMP").val(emp.replace(/[^\w\s]/gi, '').toUpperCase());
	});
    $("#filter_manager_StationNo").on('input',function (){
		var stationNo = $("#filter_manager_StationNo").val().trim();
        //remove special characters
		$("#filter_manager_StationNo").val(stationNo.replace(/[^\w\s]/gi, '').toUpperCase());
	});
    $("#filter_manager_StationName").on('input',function (){
		var stationName = $("#filter_manager_StationName").val().trim();
        //remove special characters
		$("#filter_manager_StationName").val(stationName.replace(/[^\w\s]/gi, '').toUpperCase());
	});
    $("#filter_manager_WO").on('input',function (){
		var wo = $("#filter_manager_WO").val().trim();
        //remove special characters
		$("#filter_manager_WO").val(wo.replace(/[^\w\s]/gi, '').toUpperCase());
	});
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
        var id_panel = $(this).closest('.panel').attr('id');
        hide_panel_pallet(id_panel);
    });


    // Sidebar categories
    $('.category-title [data-action=close]').click(function (e) {
        var id_panel = $(this).closest('.panel').attr('id');
        hide_panel_pallet(id_panel);
    });
}

function filter_manager_getSKUNO(){
    data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': 'FIND_ALL_SKUNO',
		'IN_DATA': '{"NO_NEED": "NO_NEED"}'
	}
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				var dt = RemoveNull(response.Data);
				if (dt.length > 0) {		
                    $('#filter_manager_div_cbb_skuno').html("");
                    $('#filter_manager_div_cbb_skuno').html("<select class='select-search' id='filter_manager_cbbSKUNO' data-width='100%'></select>");
                    var stringHtml = '<option selected></option>' ;
                    for (var i = 0; i < dt.length; i++) {
                        stringHtml +=  '<option value="' + dt[i].SKUNO + '">' + dt[i].SKUNO + '</option>'                          
                    }
                    stringHtml += script_select;
                    $('#filter_manager_cbbSKUNO').html(stringHtml);
				}
				else {
					console.log("FIND_ALL_SKUNO No Data");
				}
			} else {
				console.log("FIND_ALL_SKUNO Error: "+response.Message);
			}
		})
		.catch(error => {
			console.error('Error during POST request:', error);
		});
}

function show_panel_pallet(id_panel){
	var panel_pallet = document.getElementById(id_panel);
	panel_pallet.classList.remove('hidden');
    filter_manager_UnblockUI();
}

function hide_panel_pallet(id_panel){
	var panel_pallet = document.getElementById(id_panel);
	panel_pallet.classList.add('hidden');
}
function filter_manager_blockUI(){
    filter_manager_statusRun = false;
	var loader = document.getElementById('filter_manager_mainForm');
	$(loader).block({
		message: '<i class=" icon-spinner9 spinner"></i>',
		overlayCSS: {
			backgroundColor: '#1B2024',
			opacity: 0.15,
			cursor: 'wait'
		},
		css: {
			border: 0,
			padding: 0,
			backgroundColor: 'none',
			color: '#fff'
		}
	});
    
}

function filter_manager_UnblockUI(){
    filter_manager_statusRun = true;
	var loader = document.getElementById('filter_manager_mainForm');
	var interval = setInterval(function () {
        if(filter_manager_statusRun === true){
            clearInterval(interval);
            $(loader).unblock();
        }
    }, 100);
}


async function filter_manager_search_data(){
    filter_manager_blockUI();
    wo = $('#filter_manager_WO').val();
    skuno = $('#filter_manager_cbbSKUNO').find('option').filter(':selected').text().trim();
    station_no =  $('#filter_manager_StationNo').val();
    station_name =  $('#filter_manager_StationName').val();
    emp_no = $('#filter_manager_EMP').val();
    start_time = $('#filter_manager_txtDateFrom').val();
    end_time = $('#filter_manager_txtDateTo').val();
    if(emp_no.length <= 0){
        emp_no = 'ALL';
    }
    if(station_no.length <= 0){
        station_no = 'ALL';
    }
    if(station_name.length <= 0){
        station_name = 'ALL';
    }
    data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
        "IN_EVENT": "SEARCH_DATA",
        "IN_DATA": "{'WO':'"+wo+"','SKUNO':'"+skuno+"','STATION_NO':'"+station_no+"','STATION_NAME':'"+station_name+"','EMP_NO':'"+emp_no+"','START_DATE':'"+start_time+"','END_DATE':'"+end_time+"'}"
    }
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				var dt = RemoveNull(response.Data);
                if(dt.length<=0){
                    dt = [{
                        'MESSAGE':'Khong tim thay du lieu!'
                    }]
                }                             
                filter_manager_remove_old_add_new_table('filter_manager_div_table_1','filter_manager_show_data_1');
                show_datagrid(dt, '#filter_manager_show_data_1', ''); 
                $('#filter_manager_show_data_1').on('init.dt', function () {
					$('#filter_manager_div_table_1').unblock();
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
                show_panel_pallet('filter_manager_panel_1');            
                filter_manager_UnblockUI();
            }else{
                console.log("API response error");
                filter_manager_UnblockUI();
            }
		})
		.catch(error => {
			console.log(error);
            filter_manager_UnblockUI();
		});
    
}
function filter_manager_remove_old_add_new_table(divID, tableID) {
    try {
        // Remove old table
        let divChild = document.getElementById(tableID + '_wrapper');
        let divTable = document.getElementById(divID);
        divTable.removeChild(divChild);

        // ADD NEW TABLE
        var newTable = document.createElement("table");
        newTable.setAttribute('id', tableID);
        newTable.classList.add("table",  "table-bordered");
        divTable.appendChild(newTable);
    }
    catch (error) {
    }
}