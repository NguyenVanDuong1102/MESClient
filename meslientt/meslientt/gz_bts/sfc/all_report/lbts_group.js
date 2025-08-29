var lbts_group_in_db = sessionStorage.getItem("DB_NAME");
var lbts_group_in_sp = 'AP.LBTS_GROUP';

var ip_list = [];//store ip existed
var missing_ip = [];//store new ip not existed
$(function() { 
	$('#lbts_group-function-name').html(function_name);	
    //Click button search
	$('#lbts_group_btnSearch').click(function () {
		if($("#lbts_group_input_data").val().trim() == "'" || $("#lbts_group_input_data").val().trim() == ''){
			swal({
                title: "Warning Input",
                text: "PLEASE INPUT SN!",
                confirmButtonColor: "#EF5350",
                type: "warning"
            });
		}else{		
			var ip_input = $("#lbts_group_input_data").val().trim();
			lbts_group_search_one(ip_input);
		}
    });
    //press enter
	$("#lbts_group_input_data").keypress(function (event) {//event when type enter
        var keycode = event.keycode ? event.keycode : event.which;       
        if (keycode == "13") {    
            if($("#lbts_group_input_data").val().trim() == "'" || $("#lbts_group_input_data").val().trim() == ''){
				swal({
                    title: "Warning Input",
                    text: "PLEASE INPUT SN!",
                    confirmButtonColor: "#EF5350",
                    type: "warning"
                });
			}else{		
				var ip_input = $("#lbts_group_input_data").val().trim();
				lbts_group_search_one(ip_input);
			}
        }
    });

    $("#lbts_group_input_data").on('input',function (){
		var sn = $("#lbts_group_input_data").val().trim();
        //remove special characters
		$("#lbts_group_input_data").val(sn.replace(/[^\w\s]/gi, '').toUpperCase());
	});


    
});

function lbts_group_search_one(sn_input){
	data_input = {
		'IN_DB': lbts_group_in_db,
		'IN_SP': lbts_group_in_sp,
		'IN_EVENT': 'SEARCH',
		'IN_DATA': "{'SN':'"+sn_input+"'}"
	}
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                dt = RemoveNull(response.Data);
                if(dt.length<=0){
                    dt = [{
                        'MESSAGE':'Khong tim thay du lieu!'
                    }]
                } 
                var script_input = '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
                        '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
                        '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
                        '<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';
                        remove_old_add_new_table('lbts_group_div_table','lbts_group_show_data');
                        show_datagrid(dt, '#lbts_group_show_data', script_input);
            } else {
                swal({
                    title: "API response Fail",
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

