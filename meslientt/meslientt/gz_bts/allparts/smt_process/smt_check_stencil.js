smt_check_stencil_in_dp = sessionStorage.getItem("DB_NAME");
smt_check_stencil_in_sp = "MES1.MES_SMT_CHECK_STENCIL";

var script_input = '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
                    '<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';

$(function(){
    smt_check_stencil_get_list_stencil();

    $('#smt_check_stencil_btn_refresh').click(function(){
        smt_check_stencil_reset_data_table();
        smt_check_stencil_get_list_stencil();
    })

    var intervalId = setInterval(() => {
        var element = document.getElementById('menu-smt_check_stencil');
        
        if (element === null) {
            clearInterval(intervalId);
        } else if (element.classList.contains('active')) {
            smt_check_stencil_reset_data_table();
            smt_check_stencil_get_list_stencil();
        }
    }, 30 * 1000);
});

function smt_check_stencil_show_message(title, text, color, type) {
    swal({
        title: title,
        text: text,
        confirmButtonColor: color,
        type: type
    });
}

function smt_check_stencil_reset_data_table() {
    $('#smt_check_stencil_div_data_table').html('<table id="smt_check_stencil_data_table" class="table datatable-button-init-basic table-bordered "></table>');
}

function smt_check_stencil_get_list_stencil() {
    data_input = {
        'IN_DB': smt_check_stencil_in_dp,
        'IN_SP': smt_check_stencil_in_sp,
        'IN_EVENT': 'GET_STENCIL_DATA_NO_LOG',
        'IN_DATA': '{}'
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    smt_check_stencil_show_datagrid(dt, '#smt_check_stencil_data_table', script_input);
                }
                else {
                    smt_check_stencil_show_message("Error", "NO DATA", "#EF5350", "error")
                }
            } else {
                smt_check_stencil_show_message("Error", response.Message, "#EF5350", "error")
            }
        })
        .catch(error => {
            smt_check_stencil_show_message("Call API Fail", error, "#EF5350", "error")
        });
}

function smt_check_stencil_show_datagrid(dt, id_table, script) {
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
        var rowClass = '';
        $.each(dt_tbody, function (key, val) {
            if (key.trim().toUpperCase() === 'TIME' && val <=30) {
                rowClass = 'bg-warning';
                return false; // break out of the loop once condition is met
            }
        });
        tbody += '<tr' + (rowClass ? ' class="' + rowClass + '"' : '') + '>';
        $.each(dt_tbody, function (key, val_data) {
            tbody += '<td>' + val_data + '</td>';
        });
        tbody += '</tr>';
    });
	tbody += '</tbody>' + script;
	/*-----End Add tbody-----*/
	$(id_table).html(thead + tbody);
	$('.table').removeClass("datatable-button-init-basic");
}