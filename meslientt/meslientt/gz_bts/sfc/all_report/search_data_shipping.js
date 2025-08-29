let in_db = sessionStorage.getItem("DB_NAME");
let in_sp = "AP.SEARCH_DATA_SHIPPING";
var field = '',
    station = '',
    input_data = '',
    start_time = '',
    end_time = '',
    script_input = '',
    search_data_shipping_statusRun = true;
$(function () {
    $('#search_data_shipping_function-name').html(function_name);
    init_bootstrap();
    $('#search_data_shipping_btnSearch').click(function () {
        search_data_shipping_search_data();
    });
    $("#search_data_shipping_txtField").on('input', function () {
        var wo = $("#search_data_shipping_txtField").val().trim();
        //remove special characters except hyphen
        $("#search_data_shipping_txtField").val(wo.replace(/[^\w\s.\-]/gi, '').toUpperCase());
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

function show_panel_pallet(id_panel){
	var panel_pallet = document.getElementById(id_panel);
	panel_pallet.classList.remove('hidden');
    search_data_shipping_UnblockUI();
}

function hide_panel_pallet(id_panel){
	var panel_pallet = document.getElementById(id_panel);
	panel_pallet.classList.add('hidden');
}
function search_data_shipping_blockUI(){
	var loader = document.getElementById('search_data_shipping_mainForm');
    hide_panel_pallet('search_data_shipping_panel_1');
    hide_panel_pallet('search_data_shipping_panel_2');
    hide_panel_pallet('search_data_shipping_panel_3');
    hide_panel_pallet('search_data_shipping_panel_4');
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

function search_data_shipping_UnblockUI(){
	var loader = document.getElementById('search_data_shipping_mainForm');
	var interval = setInterval(function () {
        if(search_data_shipping_statusRun === true){
            clearInterval(interval);
            $(loader).unblock();
        }
    }, 100);
}
function search_data_shipping_H_Pallet(){
    field = $('#search_data_shipping_cbbField').find('option').filter(':selected').text().trim();
    station = $('#search_data_shipping_cbbStation').find('option').filter(':selected').text().trim();
    input_data = $('#search_data_shipping_txtField').val();
    start_time = '';
    end_time = '';
    var checkboxTime = document.getElementById("search_data_shipping_cb_Time");
    if(checkboxTime.checked){
        start_time = $('#search_data_shipping_txtDateFrom').val();
        end_time = $('#search_data_shipping_txtDateTo').val();
    }
    data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
        "IN_EVENT": "SEARCH_H_PALLET",
        "IN_DATA": "{'INPUT_DATA':'"+input_data+"','FIELD':'"+field+"','STATION':'"+station+"','START_DATE':'"+start_time+"','END_DATE':'"+end_time+"'}"
    }
    return new Promise((resolve, reject) => {
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				var dt = RemoveNull(response.Data);
                if(dt.length<=0){
                    dt = [{
                        'MESSAGE':'Khong tim thay du lieu!'
                    }]
                }            
                $("#search_data_shipping_show_data_1").addClass("datatable-button-init-basic");
                script_input = '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';
                remove_old_add_new_table('search_data_shipping_div_table_1','search_data_shipping_show_data_1');
                show_datagrid(dt, '#search_data_shipping_show_data_1', script_input);
                show_panel_pallet('search_data_shipping_panel_1');
                resolve(); // Khi dữ liệu được đưa vào bảng thành công
            }else{
                reject("API response error");
            }
		})
		.catch(error => {
			reject(error);
		});
    });    
}
function search_data_shipping_H_Total(){
    field = $('#search_data_shipping_cbbField').find('option').filter(':selected').text().trim();
    station = $('#search_data_shipping_cbbStation').find('option').filter(':selected').text().trim();
    input_data = $('#search_data_shipping_txtField').val();
    data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
        "IN_EVENT": "SEARCH_H_TOTAL",
        "IN_DATA": "{'INPUT_DATA':'"+input_data+"','FIELD':'"+field+"','STATION':'"+station+"'}"
    }
	return new Promise((resolve, reject) => {
        call_api(data_input)
            .then(response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                    let dt = RemoveNull(response.Data);
                    if(dt.length<=0){
                        dt = [{
                            'MESSAGE':'Khong tim thay du lieu!'
                        }];
                    }            
                    $("#search_data_shipping_show_data_2").addClass("datatable-button-init-basic");
                    const script_input = '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
                                '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
                                '<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
                                '<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
                                '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
                                '<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';
                    remove_old_add_new_table('search_data_shipping_div_table_2','search_data_shipping_show_data_2');
                    show_datagrid(dt, '#search_data_shipping_show_data_2', script_input);
                    show_panel_pallet('search_data_shipping_panel_2');
                    resolve(); // Khi dữ liệu được đưa vào bảng thành công
                } else {
                    reject("API response error");
                }
            })
            .catch(error => {
                reject(error);
            });
    });
}
function search_data_shipping_H_CheckinWH(){
    field = $('#search_data_shipping_cbbField').find('option').filter(':selected').text().trim();
    station = $('#search_data_shipping_cbbStation').find('option').filter(':selected').text().trim();
    input_data = $('#search_data_shipping_txtField').val();
    start_time = '';
    end_time = '';
    var checkboxTime = document.getElementById("search_data_shipping_cb_Time");
    if(checkboxTime.checked){
        start_time = $('#search_data_shipping_txtDateFrom').val();
        end_time = $('#search_data_shipping_txtDateTo').val();
    }
    data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
        "IN_EVENT": "SEARCH_H_CHECKINWH",
        "IN_DATA": "{'INPUT_DATA':'"+input_data+"','FIELD':'"+field+"','STATION':'"+station+"','START_DATE':'"+start_time+"','END_DATE':'"+end_time+"'}"
    }
    return new Promise((resolve, reject) => {
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				var dt = RemoveNull(response.Data);
                if(dt.length<=0){
                    dt = [{
                        'MESSAGE':'Khong tim thay du lieu!'
                    }]
                }            
                $("#search_data_shipping_show_data_3").addClass("datatable-button-init-basic");
                script_input = '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';
                remove_old_add_new_table('search_data_shipping_div_table_3','search_data_shipping_show_data_3');
                show_datagrid(dt, '#search_data_shipping_show_data_3', script_input);
                show_panel_pallet('search_data_shipping_panel_3');
                resolve(); // Khi dữ liệu được đưa vào bảng thành công
            }else{
                reject("API response error");
            }
		})
		.catch(error => {
			reject(error);
		});
    });
}
function search_data_shipping_H_Detail(){
    field = $('#search_data_shipping_cbbField').find('option').filter(':selected').text().trim();
    station = $('#search_data_shipping_cbbStation').find('option').filter(':selected').text().trim();
    input_data = $('#search_data_shipping_txtField').val();
    start_time = '';
    end_time = '';
    var checkboxTime = document.getElementById("search_data_shipping_cb_Time");
    if(checkboxTime.checked){
        start_time = $('#search_data_shipping_txtDateFrom').val();
        end_time = $('#search_data_shipping_txtDateTo').val();
    }
    data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
        "IN_EVENT": "SEARCH_H_DETAIL",
        "IN_DATA": "{'INPUT_DATA':'"+input_data+"','FIELD':'"+field+"','STATION':'"+station+"','START_DATE':'"+start_time+"','END_DATE':'"+end_time+"'}"
    }
    return new Promise((resolve, reject) => {
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				var dt = RemoveNull(response.Data);       
                if(dt.length<=0){
                    dt = [{
                        'MESSAGE':'Khong tim thay du lieu!'
                    }]
                }            
                $("#search_data_shipping_show_data_4").addClass("datatable-button-init-basic");
                script_input = '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';
                remove_old_add_new_table('search_data_shipping_div_table_4','search_data_shipping_show_data_4');
                show_datagrid(dt, '#search_data_shipping_show_data_4', script_input);
                show_panel_pallet('search_data_shipping_panel_4');
                resolve(); 
            }else{
                reject("API response error");
            }
		})
		.catch(error => {
			reject(error);
		});
    });
}

async function search_data_shipping_search_data(){
    search_data_shipping_blockUI();
    var checkbox2 = document.getElementById("search_data_shipping_cb_2");
    var checkbox3 = document.getElementById("search_data_shipping_cb_3");
    var checkbox4 = document.getElementById("search_data_shipping_cb_4");
    var checkbox5 = document.getElementById("search_data_shipping_cb_5");
    if (checkbox2.checked) {
        await search_data_shipping_H_Pallet();
    }
    if (checkbox3.checked) {
        await search_data_shipping_H_Total();
    }
    if (checkbox4.checked) {
        await search_data_shipping_H_CheckinWH();
    }
    if (checkbox5.checked) {
        await search_data_shipping_H_Detail();
    }
    search_data_shipping_UnblockUI();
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