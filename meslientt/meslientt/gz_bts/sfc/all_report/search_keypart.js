let in_db = sessionStorage.getItem("DB_NAME");
let in_sp = "AP.SEARCH_KEYPART";
$(function () {
	$('#search_keypart_function-name').html(function_name);
	search_keypart("ALL");
});

$("#search_keypart_txt_sn").keyup(function(e){
	if(e.keyCode === 13){
		if($('#search_keypart_txt_sn').val().trim() == ""){
			swal({
				title: "Message",
				text: "SN is null, please input SN!",
				confirmButtonColor: "#EF5350",
				type: "warning"	
			});
			return;
		}
		else{
			search_keypart_remove_old_add_new_table('search_keypart_div_table','search_keypart_show_data');
			search_keypart($('#search_keypart_txt_sn').val().trim().toUpperCase());			
		}
	}
})

$("#search_keypart_btn_search").click(function(){
	if($('#search_keypart_txt_sn').val().trim() == ""){
		swal({
			title: "Message",
			text: "SN is null, please input SN!",
			confirmButtonColor: "#EF5350",
			type: "warning"	
		});
		return;
	}
	else{
		search_keypart_remove_old_add_new_table('search_keypart_div_table','search_keypart_show_data');
		search_keypart($('#search_keypart_txt_sn').val().trim().toUpperCase());			
	}
	
})

function search_keypart(sysserialno) {
    var in_event;
    if($('#cbHistory').prop("checked")){
        in_event = 'SEARCH_KEYPART_HIS';
    }
    else
    {
        in_event = 'SEARCH_KEYPART';
    }
    
	data_input = {
		'IN_DB': in_db,
		'IN_SP': in_sp,
		'IN_EVENT': in_event,
		'IN_DATA': '{"SYSSERIALNO": "'+sysserialno+'"}'
	}
	call_api(data_input)
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				var dt = RemoveNull(response.Data);
				if (dt.length > 0) {
					script_input = '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
						'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
						'<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
						'<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
						'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
						'<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';
                        
					    show_datagrid_search_keypart(dt, '#search_keypart_show_data', script_input);
				}
				else {
					swal({
						title: "Message",
						text: "No data.",
						confirmButtonColor: "#EF5350",
						type: "error"	
					});
					
					$('#grid_data').html("");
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

function search_keypart_remove_old_add_new_table(divID, tableID) {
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

function show_datagrid_search_keypart(dt, id_table, script) {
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
	$.each(dt, function (i, dt_tbody) {
		tbody += '<tr>';
		var sysserialno = "";
		var cserialno = "";
		$.each(dt_tbody, function (key, val_data) {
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
			else if(key.trim().toUpperCase()  == 'CHECKBOX'){
				tbody += '<td class="text-center">' + 
							'<input type="checkbox" data-val="' + val_data + '" name="action-checkbox">' +
						 '</td>';					
			}
			else if(key.trim().toUpperCase()  == 'SYSSERIALNO'){
				sysserialno = val_data;
				tbody += '<td>' + val_data + '</td>';		
			}
			else if (key.trim().toUpperCase() == 'CSERIALNO' && val_data.substring(0, 1) == "P" && val_data.length == 12) //is TR_SN gel
			{
				cserialno = val_data;
				params = sysserialno + ',' + val_data ;
				tbody += '<td>' +
                    '<a class="btn_menu btn_menu_level2"  data-id="tracking_by_sn" data-menu_name="Tracking By SN" data-menu_path="gz_bts/allparts/iqc_report/tracking_by_sn.html"   data-val= "' + params + '" id="sn_' + val_data + '"   onclick="handleMenuClick(event)"><u>'+val_data+'</u></a>'
                    + '</td>';
			}	
			else if (key.trim().toUpperCase() == 'SN' && val_data.substring(0, 1) == "P" && val_data.length == 12) //is LAST TR_SN gel
			{
				params = sysserialno + ',' +  val_data;
				tbody += '<td>' +
                    '<a class="btn_menu btn_menu_level2"  data-id="tracking_by_sn" data-menu_name="Tracking By SN" data-menu_path="gz_bts/allparts/iqc_report/tracking_by_sn.html"   data-val= "' + params + '" id="sn_' + val_data + '"   onclick="handleMenuClick(event)"><u>'+val_data+'</u></a>'
                    + '</td>';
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

function handleMenuClick(event) {
    event.preventDefault();
    var menuItem = event.currentTarget;
    var dataVal = menuItem.getAttribute('data-val');
    var currentUrl = window.location.href;
    if (typeof search === 'function') {
        search(dataVal);
    } 
    else
    {
        var newUrl = new URL(currentUrl);
        newUrl.searchParams.set('data-val', dataVal);
        history.pushState(null, '', newUrl);
        setTimeout(function() {
            history.pushState(null, '', currentUrl);
        }, 1000); 
    }
}
