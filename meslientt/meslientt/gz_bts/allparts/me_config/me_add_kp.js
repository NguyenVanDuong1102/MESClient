me_add_kp_in_db = sessionStorage.getItem("DB_NAME");
me_add_kp_in_sp = 'MES1.ME_ADD_KP';
$(document).ready(function () {
    $('#me-add-kp-function-name').html(function_name);
    me_add_kp_search_all();

 
    $('#me-add-kp-btnSaveInsert').click(function (event) {
        //alert($("#cbb-APPLYTOFUNCTION-i").find('option').filter(':selected').text().trim());

        if ($("#me-add-kp-MEMO-i").val().trim() == '' ||
            $("#me-add-kp-KPNO-i").val().trim() == '' ) {
            swal({
                title: "Message",
                text: "Please input MEMO,KPNO!",
                confirmButtonColor: "#EF5350",
                type: "error"
            });
            $("#me-add-kp-MEMO-i").focus();
            return false;
        }
        me_add_kp_insert_new_model_parameter();
        $('#me-add-kp-insert_modal').modal('toggle');

    });

    $('#me-add-kp-btnCancelInsert').click(function () {
        $('#me-add-kp-insert_modal').modal('toggle');
    });

   

    $('#me-add-kp-btnConfirmDelete').click(function () {
        me_add_kp_delete_rowid(rowid);
        $('#me-add-kp-delete_modal').modal('toggle');
    });

    $('#me-add-kp-btnCancelDelete').click(function () {
        $('#me-add-kp-delete_modal').modal('toggle');
    });

    // /*--------------Load Modal-------------*/
    // $('#insert_modal').on('show.bs.modal', function (event) {
    // 	load_menu_group('#cbb-menu-group-i');
    // });
    $('#me-add-kp-insert_modal').on('show.bs.modal', function (event) {
        type = "insert";
        me_add_kp_get_rowid();
        if (rowid != "") {
            me_add_kp_search_rowid(rowid);
        }
        else {
            $("#me-add-kp-MEMO-i").val("");
            $("#me-add-kp-KPNO-i").val("");
            $("#me-add-kp-KPS_SKUNO-i").val("");
            $("#me-add-kp-ISCHECK-i").val("");
            $("#me-add-kp-SNRULE-i").val("");
            $("#me-add-kp-SKUVERSION-i").val("");
        }
    });
    $('#me-add-kp-show-data-update-modal').on('show.bs.modal', function (event) {
        type = "update";
        rowid = $(event.relatedTarget).data('val');
        me_add_kp_search_rowid(rowid);
        //alert(rowid);
    });

    $('#me-add-kp-show-data-delete-modal').on('show.bs.modal', function (event) {
        rowid = $(event.relatedTarget).data('val');
        //alert(rowid);
    });
    // /*------------End Load Modal------------*/
});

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

function me_add_kp_search_all() {
    data_input = {
        'IN_DB': me_add_kp_in_db,
        'IN_SP': me_add_kp_in_sp,
        'IN_EVENT': 'FIND_ALL',
        'IN_DATA': "{'ACTION':'FIND_ALL'}"
    }
    console.log(data_input);
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    console.log(dt);
                    script_input = '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
                        '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
                        '<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
                        '<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
                        '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
                        '<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';
                    show_datagrid_me_add_kp(dt, '#me-add-kp-show-data', script_input);//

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


function me_add_kp_search_rowid(rowid_input) {
    data_input = {
        'IN_DB': me_add_kp_in_db,
        'IN_SP': me_add_kp_in_sp,
        'IN_EVENT': 'ROWID',
        'IN_DATA': "{'ROWID':'" + rowid_input + "'}"
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {

                    if (type == "insert") {
                        $("#me-add-kp-MEMO-i").val(dt[0].MEMO);
                        $("#me-add-kp-KPNO-i").val(dt[0].KPNO);
                        $("#me-add-kp-KPS_SKUNO-i").val(dt[0].KPS_SKUNO);
                        $("#me-add-kp-ISCHECK-i").val(dt[0].ISCHECK);
                        $("#me-add-kp-SNRULE-i").val(dt[0].SNRULE);
                        $("#me-add-kp-SKUVERSION-i").val(dt[0].SKUVERSION);
                    }
                    else {
                        $("#me-add-kp-MEMO-u").val(dt[0].MEMO);
                        $("#me-add-kp-KPNO-u").val(dt[0].KPNO);
                        $("#me-add-kp-KPS_SKUNO-u").val(dt[0].KPS_SKUNO);
                        $("#me-add-kp-ISCHECK-u").val(dt[0].ISCHECK);
                        $("#me-add-kp-SNRULE-u").val(dt[0].SNRULE);
                        $("#me-add-kp-SKUVERSION-u").val(dt[0].SKUVERSION);
                    }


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
                    title: "ERROR",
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

function me_add_kp_insert_new_model_parameter() {
    if ($("#me-add-kp-MEMO-i").val().trim().length <= 200 && $("#me-add-kp-KPNO-i").val().trim().length <= 20) {
        const currentTime = new Date();
        data_input = {
            'IN_DB': me_add_kp_in_db,
            'IN_SP': me_add_kp_in_sp,
            'IN_EVENT': 'ADD',
            'IN_DATA': "{'MEMO':'" + $("#me-add-kp-MEMO-i").val().trim() + "'  " +
                ",'KPNO':'" + $("#me-add-kp-KPNO-i").val().trim() + "'  " +  
                ",'LASTEDITBY':'" + sessionStorage.getItem("EMP_NO") + "' " +
                ",'IP_CLIENT':'" + sessionStorage.getItem("IP_CLIENT") + "' }"
        }
        console.log(data_input);
        call_api(data_input)
            .then(response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                    swal({
                        title: "Message",
                        text: "Add successful!",
                        confirmButtonColor: "#EF5350",
                        type: "success"
                    }, function (willProceed) {
                        if (willProceed) {
                            remove_old_add_new_table('me-add-kp-div_table', 'me-add-kp-show-data');
                            me_add_kp_search_all();
                        } else {

                        }
                    });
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
    else {
        swal({
            title: "Message",
            text: "DATA ERROR FORMAT!"+$("#me-add-kp-KPNO-i").val().trim().length ,
            confirmButtonColor: "#EF5350",
            type: "error"
        });
    }
}
function show_datagrid_me_add_kp(dt, id_table, script) {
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
		$.each(dt_tbody, function (key, val_data) {
			if (key.trim().toUpperCase() == 'ACTION')
			{
				tbody += '<td>' +
							'<ul class="icons-list" style="text-align: center;">' +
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


function me_add_kp_delete_rowid(rowid) {
    data_input = {
        'IN_DB': me_add_kp_in_db,
        'IN_SP': me_add_kp_in_sp,
        'IN_EVENT': 'DELETE',
        'IN_DATA': "{'ROWID':'" + rowid + "'" +
            ",'LASTEDITBY':'" + sessionStorage.getItem("EMP_NO") + "' " +
            ",'IP_CLIENT':'" + sessionStorage.getItem("IP_CLIENT") + "'}"
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                swal({
                    title: "Message",
                    text: "Delete successful!",
                    confirmButtonColor: "#EF5350",
                    type: "success"
                }, function (willProceed) {
                    if (willProceed) {
                        remove_old_add_new_table('me-add-kp-div_table', 'me-add-kp-show-data');
                        me_add_kp_search_all();
                    } else {

                    }
                });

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
function me_add_kp_show_error(titile, text) {
    swal({
        title: titile,
        text: text,
        confirmButtonColor: "#EF5350",
        type: "error",
    });
}

function me_add_kp_show_success(titile, text) {
    swal(
        {
            title: titile,
            text: text,
            confirmButtonColor: "#66BB6A",
            type: "success",
        },
        function (willProceed) {
            if (willProceed) {
                remove_old_add_new_table('me-add-kp-div_table', 'me-add-kp-show-data');
                me_add_kp_search_all();
            } else {
            }
        }
    );
}

function me_add_kp_show_warning(titile, text) {
    swal({
        title: titile,
        text: text,
        type: "warning",
        confirmButtonColor: "#2196F3",
    });
}

function me_add_kp_get_rowid() {
    var radioInputs = document.querySelectorAll('#me-add-kp-show-data input[type="radio"]');
    let dem = 0;
    radioInputs.forEach(function (input) {
        if (input.checked) {
            rowid = input.getAttribute('data-val');
            console.log(rowid);
            dem += 1;
        }
    })
    if (dem == 0) {
        rowid = "";
    }
}
