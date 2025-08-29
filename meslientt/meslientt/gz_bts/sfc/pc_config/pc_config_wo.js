let in_db = sessionStorage.getItem("DB_NAME");
let in_sp = "AP.PC_CONFIG_WO";
let dataAll, dt4, rowid,
    script = '';
let checkStep1 = false, checkStep2 = false, checkStep3 = false;
const menuCode = 'pc_config_wo';
$(function () {
    $("#work_order_manage_function_name").html(function_name);
    // Add oninput event for requried input tags
    let inputElements = document.getElementsByTagName('input');
    for (let i = 0; i < inputElements.length; i++) {
        if (inputElements[i].id != '' && inputElements[i].id.includes(menuCode)) {
            inputElements[i].setAttribute("oninput", "validate_input('" + menuCode + "')");
        }
        else {
            continue;
        }
    }
    search_wo_manage();

    $('#work_order_manage_convert_modal').on('show.bs.modal', function (event) {
        rowid = $(event.relatedTarget).data('val');
        show_step1_wo_manage(rowid);
    });

    $('#work_order_manage_release_modal').on('show.bs.modal', function (event) {
        rowid = $(event.relatedTarget).data('val');
    });

    $('#work_order_manage_btn_confirm_release').click(function () {
        release_wo_manage(rowid);
        // location.reload();
    });

    $('#work_order_manage_start_modal').on('show.bs.modal', function (event) {
        rowid = $(event.relatedTarget).data('val');
    });

    $('#work_order_manage_btn_confirm_start').click(function () {
        start_wo_manage(rowid);
    })


    $(".work-order-manage-steps-basic").steps({
        headerTag: "h6",
        bodyTag: "fieldset",
        transitionEffect: "fade",
        titleTemplate: '<span class="number">#index#</span> #title#',
        labels: {
            finish: 'Submit'
        },
        onStepChanging: function (event, currentIndex, newIndex) {
            if (currentIndex === 0 && newIndex === 1) {
                submit_step1_wo_manage();
                return checkStep1;
            }
            else if (currentIndex === 1 && newIndex === 2) {
                submit_step2_wo_manage();
                return checkStep2;
            }
            // else if (currentIndex === 2 && newIndex === 3) {
            //     submit_step3_wo_manage();
            //     return checkStep3;
            // }
            else {
                return true;
            }
        },
        // Show step
        onStepChanged: function (event, currentIndex, priorIndex) {
            if (currentIndex === 0) {
                show_step1_wo_manage();
            }
            else if (currentIndex === 1) {
                show_step2_wo_manage();
            }
            else if (currentIndex === 2) {
                show_step4_wo_manage();
            }
            // else if (currentIndex === 3) {
            //     show_step4_wo_manage();
            // }
        },
        onFinishing: function (event, currentIndex) {
            return true;
        },
        onFinished: function (event, currentIndex) {
            $('#work_order_manage_convert_modal').modal('toggle');
            show_success("Message", "Convert Work Order Success!");
            refresh_wo_manage();
        }
    });

    $('#work_order_manage_convert_modal').on('hidden.bs.modal', function () {
        refresh_wo_manage();
    });

});
async function search_wo_manage() {
    let data_input = {
        "IN_DB": in_db,
        "IN_SP": in_sp,
        "IN_EVENT": "WO_MANAGE_SEARCH",
        "IN_DATA": "{'ACTION': 'ALL'" +
            ",'LANGUAGE': '" + sessionStorage.getItem('LANGUAGE') +
            "'}"
    };
    call_api(data_input)
        .then(async response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                dataAll = RemoveNull(response.Data);
                remove_old_add_new_table('work_order_manage_div_total_table', 'work_order_manage_total_table');
                show_datagrid_wo_manage(dataAll, '#work_order_manage_total_table', script);
                if (dataAll[0].MESSAGE === undefined) {
                    for (var i = 0; i < dataAll.length; i++) {
                        //check status to setup color for button
                        await check_status_wo_manage(dataAll[i].ACTION, dataAll[i].WORK_ORDER_NO);
                    }
                }
            }
            else {
                show_error("Call API Fail in SEARCH ALL", response.Message);
            }
        })
        .catch(error => {
            show_error("Call API Fail", error);
            console.error('Error during POST request:', error);
        });
}

function show_datagrid_wo_manage(dt, id_table, script) {
    /*-----Begin Add thead-----*/
    thead = '<thead><tr class="bg-blue-600">';
    $.each(dt[0], function (i, dt_thead) {
        thead += '<th>' + i.toUpperCase() + '</th>';
    });
    thead += '</tr></thead>';
    /*-----End Add thead------*/

    /*-----Begin Add tbody-----*/
    tbody = '<tbody>';
    $.each(dt, function (i, dt_tbody) {
        tbody += '<tr>';
        $.each(dt_tbody, function (key, val_data) {
            if (key == 'ACTION') {
                tbody += '<td class="text-center">' +
                    '<ul class="icons-list">' +
                    '<li class="dropdown">' +
                    '<a href="#" class="dropdown-toggle" data-toggle="dropdown">' +
                    '<i class="icon-menu9"></i>' +
                    '</a>' +
                    '<ul class="dropdown-menu dropdown-menu-right">' +
                    '<li><a href="#" data-val="' + val_data + '" data-toggle="modal" data-target="#work_order_manage_convert_modal" class="" id="convert_' + val_data + '"><i class=" icon-rotate-cw3"></i>Convert WO</a></li>' +
                    '<li><a href="#" data-val="' + val_data + '" data-toggle="modal" data-target="#work_order_manage_release_modal" class="" id="release_' + val_data + '"><i class="icon-arrow-right16"></i>Release WO</a></li>' +
                    '<li><a href="#" data-val="' + val_data + '" data-toggle="modal" data-target="#work_order_manage_start_modal" class="" id="start_' + val_data + '"><i class=" icon-point-right"></i>Start WO</a></li>' +
                    '</ul>' +
                    '</li>' +
                    '</ul>' +
                    '</td>'
            }
            else {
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

function show_datagrid_keypart_wo_manage(dt, id_table, script) {
    /*-----Begin Add thead-----*/
    thead = '<thead><tr>';
    $.each(dt[0], function (i, dt_thead) {
        thead += '<th>' + i.toUpperCase() + '</th>';
    });
    thead += '</tr></thead>';
    /*-----End Add thead------*/

    /*-----Begin Add tbody-----*/
    tbody = '<tbody  style="overflow: scroll;">';
    $.each(dt, function (i, dt_tbody) {
        tbody += '<tr>';
        $.each(dt_tbody, function (key, val_data) {
            if (key == 'CATEGORYNAME') {
                tbody += '<td><div class="checkbox">' +
                    '<label class="text-center"><input type="checkbox" id="' + 'checkbox_' + val_data + '"></label>' +
                    '</div></td>' +
                    '<td><select class="form-control" id="' + val_data + '"></select></td>';
            }
            else if (key == 'PRODCATEGORYNAME') {

            }
            else {
                tbody += '<td>' + val_data + '</td>';
            }
        });
        tbody += '</tr>';
    });
    tbody += '</tbody>' + script;
    /*-----End Add tbody-----*/
    $(id_table).html(thead + tbody);
}

async function show_step1_wo_manage(woID) {
    //Get infor from data table 
    for (let i = 0; i < dataAll.length; i++) {
        if (dataAll[i].ACTION == woID) {
            $("#c_step1_work_order").val(dataAll[i].WORK_ORDER_NO);
            let factory_id = document.getElementById("c_step1_factory_id"),
                start_station = document.getElementById("c_step1_start_station"),
                slRouteID = document.getElementById('c_step1_route_id');
            factory_id.value = dataAll[i].PLANT;
            $("#c_step1_workorder_date").val(dataAll[i].STARTDATE);
            $("#c_step1_workorder_qty").val(dataAll[i].ORDER_QTY);
            $("#c_step1_skuno").val(dataAll[i].SKUNO);
            if(sessionStorage.getItem('DB_NAME') === 'SFCF02'){
                $("#c_step1_workorder_route_type").val("VN");
            }
            else{
                $("#c_step1_workorder_route_type").val("HU");
            }
            // Search Skuno version, route id of skuno 
            let data_input1 = {
                "IN_DB": in_db,
                "IN_SP": in_sp,
                "IN_EVENT": "WO_MANAGE_SEARCH",
                "IN_DATA": "{'ACTION': 'SEARCH_INFOR_SKUNO'" +
                    ", 'SKUNO': '" + dataAll[i].SKUNO +
                    "', 'WORKORDERNO': '" + dataAll[i].WORK_ORDER_NO +
                    "', 'LANGUAGE': '" + sessionStorage.getItem('LANGUAGE') +
                    "'}"

            };
            let dataSkuno;
            await call_api(data_input1)
                .then(response => {
                    if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                        dataSkuno = RemoveNull(response.Data);
                        if (dataSkuno.length > 0) {
                            // for (var i = 0; i < dataSkuno.length; i++) {
                            //     var plant = factory_id.value != 'VNEC'? '':factory_id.value;
                            //     if (dataSkuno[i].PLANT == plant || dataSkuno[i].PLANT == undefined) {
                            //         slRouteID.value = dataSkuno[i].SFCROUTE;
                            //         break;
                            //     }                                                             
                            // }
                            slRouteID.value = dataSkuno[0].SFCROUTE;
                            $("#c_step1_skuno_version").val(dataSkuno[0].VERSION);
                        }
                        else {
                            show_warning("Error", dataAll[i].SKUNO + "data is null, Pls call PE check!");
                        }
                    }
                    else {
                        show_error("Call API Fail IN SEARCH_INFOR_SKUNO", response.Message);
                    }
                })
                .catch(error => {
                    show_error("Call API Fail", error);
                    console.error('Error during POST request:', error);
                });
            // Search Evenpoint by Skuno
            if (dataSkuno[0].CODENAME.includes('EMECH')) {
                let option = document.createElement("option");
                option.text = 'ALL';
                option.value = 'ALL';
                option.setAttribute('selected', 'true');
                start_station.appendChild(option);
            }

            let data_input2 = {
                "IN_DB": in_db,
                "IN_SP": in_sp,
                "IN_EVENT": "WO_MANAGE_SEARCH",
                "IN_DATA": "{'ACTION': 'SEARCH_EVENTPOINT'" +
                    ", 'SKUNO': '" + dataAll[i].SKUNO +
                    "', 'LANGUAGE': '" + sessionStorage.getItem('LANGUAGE') +
                    "'}"
            };
            await call_api(data_input2)
                .then(response => {
                    if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                        let dt2 = RemoveNull(response.Data);
                        if (dt2.length > 0) {
                            for (let i = 0; i < dt2.length; i++) {
                                let option = document.createElement("option");
                                option.text = dt2[i].EVENTPOINT;
                                option.value = dt2[i].EVENTPOINT;
                                if (i === 0) {
                                    option.setAttribute('selected', 'true');
                                }
                                start_station.appendChild(option);
                            }
                        }
                    }
                    else {
                        show_error("Call API Fail in SEARCH_EVENTPOINT", response.Message);
                    }
                })
                .catch(error => {
                    show_error("Call API Fail", error);
                    console.error('Error during POST request:', error);
                });


            break;
        }
    }

}

function submit_step1_wo_manage() {
    let factory_id = document.getElementById("c_step1_factory_id"),
        start_station = document.getElementById("c_step1_start_station"),
        wo_type = document.getElementById("c_step1_workorder_type"),
        wo_route_type = document.getElementById("c_step1_workorder_route_type"),
        check = true;
    // Return variable check, if check = false then don't next to step2
    if (factory_id.value == "" || start_station.value == "" || wo_type.value == "" || wo_route_type.value == "") {
        show_error("Message", "Please SELECT Factory ID, Start station, Workorder type, Work route type");
        checkStep1 = false;
    }
    else if (($("#c_step1_skuno_version").val() == '' || $("#c_step1_skuno_version").val() == null) && $("#c_step1_work_order").val().substring(0, 5) == '00273') {
        show_error("Message", "Please input Skuno Version");
    }
    else {
        let data_input = {
            "IN_DB": in_db,
            "IN_SP": in_sp,
            "IN_EVENT": "CONVERT_WO",
            "IN_DATA": "{'STEP': 'TC0010', 'WORK_ORDER': '" + $("#c_step1_work_order").val() +
                "', 'FACTORY_ID': '" + $("#c_step1_factory_id").val() +
                "', 'START_DATE': '" + $("#c_step1_workorder_date").val() +
                "', 'WO_QTY': '" + $("#c_step1_workorder_qty").val() +
                "', 'WO_TYPE': '" + $("#c_step1_workorder_type").val() +
                "', 'START_STATION': '" + $("#c_step1_start_station").val() +
                "', 'SKUNO': '" + $("#c_step1_skuno").val() +
                "', 'VERSION': '" + $("#c_step1_skuno_version").val() +
                "', 'SKUNAME': '" + $("#c_step1_skuno").val() +
                "', 'DESCRIPTION': '" + $("#c_step1_skuno_desc").val() +
                "', 'ROUTE_ID': '" + $("#c_step1_route_id").val() +
                "', 'WO_ROUTE_TYPE': '" + $("#c_step1_workorder_route_type").val() +
                "', 'EMP_NO': '" + sessionStorage.getItem("EMP_NO") +
                "', 'IP_CLIENT': '" + sessionStorage.getItem("IP_CLIENT") +
                "', 'PRODUCTION_LINE': 'LINE 1" +
                "', 'SHIFT': 'SHIFT" +
                "', 'TARGET_QTY': '0" +
                "', 'LANGUAGE': '" + sessionStorage.getItem('LANGUAGE') +
                "'}"
        };
        call_api(data_input)
            .then(response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                    checkStep1 = true;
                }
                else {
                    checkStep1 = false;
                    show_error("Call API Fail IN CONVERT_WO STEP1", response.Message);
                }
            })
            .catch(error => {
                checkStep1 = false;
                show_error("Call API Fail", error);
                console.error('Error during POST request:', error);
            });
    }
    //return check;
}

function show_step2_wo_manage() {
    let qty = document.getElementById("c_step1_workorder_qty").value,
        sel_production = document.getElementById("c_step2_production_line");
    $("#c_step2_total_qty").val(qty);
    $("#c_step2_workorder_qty").val(qty);

    let data_input = {
        "IN_DB": in_db,
        "IN_SP": in_sp,
        "IN_EVENT": "WO_MANAGE_SEARCH",
        "IN_DATA": "{'ACTION': 'SEARCH_PRODUCTION_LINE'" +
            ", 'LANGUAGE': '" + sessionStorage.getItem('LANGUAGE') +
            "'}"
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                let dt3 = RemoveNull(response.Data);
                if (dt3.length > 0) {
                    for (let i = 0; i < dt3.length; i++) {
                        let option = document.createElement("option");
                        option.text = dt3[i].PRODUCTIONLINE;
                        option.value = dt3[i].PRODUCTIONLINE;
                        if (i === 0) {
                            option.setAttribute('selected', 'true');
                        }
                        sel_production.appendChild(option);
                    }
                }
                else {
                    show_error("Error in SEARCH_PRODUCTION_LINE", "No production line");
                }
            }
            else {
                show_error("Call API Fail IN SEARCH_PRODUCTION_LINE", response.Message);
            }
        })
        .catch(error => {
            show_error("Call API Fail", error);
            console.error('Error during POST request:', error);
        })
}

function submit_step2_wo_manage() {
    let data_input = {
        "IN_DB": in_db,
        "IN_SP": in_sp,
        "IN_EVENT": "CONVERT_WO",
        "IN_DATA": "{'STEP': 'TC0020', 'WORK_ORDER': '" + $("#c_step1_work_order").val() +
            "', 'EMP_NO': '" + sessionStorage.getItem("EMP_NO") +
            "', 'FACTORY_ID': '" + $("#c_step1_factory_id").val() +
            "', 'PRODUCTION_LINE': '" + $("#c_step2_production_line").val() +
            "', 'SHIFT': '" + $("#c_step2_shift").val() +
            "', 'TARGET_QTY': '" + $("#c_step2_workorder_qty").val() +
            "', 'SKUNAME': 'SKUNAME" +
            "', 'LANGUAGE': '" + sessionStorage.getItem('LANGUAGE') +
            "'}"
    },
        sel_production = document.getElementById("c_step2_production_line"),
        sel_shift = document.getElementById("c_step2_shift");
    if (sel_production.value == "" || sel_shift.value == "") {
        show_error("Message", "Please choose production line and shift");
        checkStep2 = false;
    }
    else {
        call_api(data_input)
            .then(response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                    checkStep2 = true;
                }
                else {
                    show_error("Call API Fail IN CONVERT_WO STEP2", response.Message);
                    checkStep2 = false;
                }
            })
            .catch(error => {
                checkStep2 = false;
                show_error("Call API Fail", error);
                console.error('Error during POST request:', error);
            });
    }
}

function show_step3_wo_manage() {
    const data_input = {
        "IN_DB": in_db,
        "IN_SP": in_sp,
        "IN_EVENT": "WO_MANAGE_SEARCH",
        "IN_DATA": "{'ACTION': 'SEARCH_KEYPART', 'WORK_ORDER': '" + $("#c_step1_work_order").val() +
            "', 'LANGUAGE': '" + sessionStorage.getItem('LANGUAGE') +
            "'}"
    };
    call_api(data_input)
        .then(async response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                dt4 = RemoveNull(response.Data);
                if (dt4.length > 0) {
                    show_datagrid_keypart_wo_manage(dt4, '#c_step3_table', script);
                    for (let i = 0; i < dt4.length; i++) {
                        //  Check keypart = 1 then checkbox is checked
                        if (dt4[i].KEYPART == '1') {
                            let checkbox = document.getElementById("checkbox_" + dt4[i].CATEGORYNAME);
                            checkbox.checked = true;
                        }
                        // get data for Category select
                        const data_input2 = {
                            "IN_DB": in_db,
                            "IN_SP": in_sp,
                            "IN_EVENT": "WO_MANAGE_SEARCH",
                            "IN_DATA": "{'ACTION': 'SEARCH_CATEGORY'" +
                                ", 'ROUTE_ID': '" + $("#c_step1_route_id").val() +
                                "', 'LANGUAGE': '" + sessionStorage.getItem('LANGUAGE') +
                                "'}"
                        },
                            sel_category = document.getElementById(dt4[i].CATEGORYNAME);
                        await call_api(data_input2)
                            .then(response_cate => {
                                if (response_cate.Message.substring(0, 2).toUpperCase() == 'OK' && response_cate.Code == '1') {
                                    let dt5 = RemoveNull(response_cate.Data);
                                    if (dt5.length > 0) {
                                        for (let j = 0; j < dt5.length; j++) {
                                            let option = document.createElement("option");
                                            option.text = dt5[j].PRODCATEGORY;
                                            option.value = dt5[j].PRODCATEGORY;
                                            if (dt5[j].PRODCATEGORY === dt4[i].PRODCATEGORYNAME) {
                                                option.selected = true;
                                            }
                                            sel_category.appendChild(option);
                                        }
                                    }
                                }
                            })
                            .catch(error => {
                                show_error("Call API Fail", error);
                                console.error('Error during POST request:', error);
                            })
                    }
                }
            }
            else {
                show_error("Call API Fail IN SEARCH_KEYPART", response.Message);
            }
        })
        .catch(error => {
            show_error("Call API Fail", error);
            console.error('Error during POST request:', error);
        })
}

async function submit_step3_wo_manage() {
    // update keypart column = 0 
    let data_input = {
        "IN_DB": in_db,
        "IN_SP": in_sp,
        "IN_EVENT": "UPDATE_WORKDETAIL",
        "IN_DATA": "{'WORK_ORDER': '" + $("#c_step1_work_order").val() +
            "', 'LANGUAGE': '" + sessionStorage.getItem('LANGUAGE') +
            "'}"
    };
    await call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == "OK" && response.Code == "1") {
                checkStep3 = true;
            }
            else {
                checkStep3 = false;
                show_error("Call API Fail", response.Message);
            }
        })
        .catch(error => {
            checkStep3 = false;
            show_error("Call API Fail", error);
            console.error('Error during POST request:', error);
        })

    for (let i = 0; i < dt4.length; i++) {
        let checkbox = document.getElementById("checkbox_" + dt4[i].CATEGORYNAME),
            sel_category = document.getElementById(dt4[i].CATEGORYNAME);
        // if tick in checkbox then update mfworkdetail   $(checkBoxID).is(':checked')    $(categoryID).val()
        if (checkbox.checked) {
            // if length of sel_category.value > 20 then can't update b/c length of CATEGORYNAME col and PRODCATEGORYNAME col are 20 byte
            if (sel_category.value.length > 20) {
                sel_category.value = " ";
            }

            let data_input = {
                "IN_DB": in_db,
                "IN_SP": in_sp,
                "IN_EVENT": "CONVERT_WO",
                "IN_DATA": "{'STEP': 'TC0030', 'WORK_ORDER': '" + $("#c_step1_work_order").val() +
                    "', 'SKUNAME': '" + sel_category.value +
                    "', 'SKUNO': '" + dt4[i].PARTNO +
                    "', 'EMP_NO': '" + sessionStorage.getItem("EMP_NO") +
                    "', 'LANGUAGE': '" + sessionStorage.getItem('LANGUAGE') +
                    "'}"
            };
            await call_api(data_input)
                .then(response => {
                    if (response.Message.substring(0, 2).toUpperCase() == "OK" && response.Code == "1") {
                        checkStep3 = true;
                    }
                    else {
                        checkStep3 = false;
                        show_error("Call API Fail in CONVERT_WO STEP3", response.Message);
                    }
                })
                .catch(error => {
                    checkStep3 = false;
                    show_error("Call API Fail", error);
                    console.error('Error during POST request:', error);
                })
        }
    }
}

async function show_step4_wo_manage() {
    const data_input1 = {
        "IN_DB": in_db,
        "IN_SP": in_sp,
        "IN_EVENT": "WO_MANAGE_SEARCH",
        "IN_DATA": "{'ACTION': 'SEARCH_MFWORKORDER'" +
            ", 'WORK_ORDER': '" + $("#c_step1_work_order").val() +
            "', 'LANGUAGE': '" + sessionStorage.getItem('LANGUAGE') +
            "'}"
    };
    await call_api(data_input1)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                let dt6 = RemoveNull(response.Data);
                if (dt6.length > 0) {
                    show_datagrid_wo_manage(dt6, "#wo_infor_table", script);
                }
                else {
                    show_error("Message", "No data in MFWORKORDER");
                }
            }
            else {
                show_error("Call API Fail in Action: SEARCH_MFWORKORDER", response.Message);
            }
        })
        .catch(error => {
            show_error("Call API Fail", error);
            console.error('Error during POST request:', error);
        })

    const data_input2 = {
        "IN_DB": in_db,
        "IN_SP": in_sp,
        "IN_EVENT": "WO_MANAGE_SEARCH",
        "IN_DATA": "{'ACTION': 'SEARCH_MFWORKLAYOUT'" +
            ", 'WORK_ORDER': '" + $("#c_step1_work_order").val() +
            "', 'LANGUAGE': '" + sessionStorage.getItem('LANGUAGE') +
            "'}"
    };
    await call_api(data_input2)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                let dt7 = RemoveNull(response.Data);
                if (dt7.length > 0) {
                    show_datagrid_wo_manage(dt7, "#wo_layout_table", script);
                }
                else {
                    show_error("Message", "No data in MFWORKLAYOUT");
                }
            }
            else {
                show_error("Call API Fail in Action: SEARCH_MFWORKLAYOUT", response.Message);
            }
        })
        .catch(error => {
            show_error("Call API Fail", error);
            console.error('Error during POST request:', error);
        })

    // var data_input3 = {
    //     "IN_DB": in_db,
    //     "IN_SP": in_sp,
    //     "IN_EVENT": "WO_MANAGE_SEARCH",
    //     "IN_DATA": "{'ACTION': 'SEARCH_MFWORKDETAIL', 'WORK_ORDER': '" + $("#c_step1_work_order").val() + "'}"
    // };
    // call_api(data_input3)
    //     .then(response => {
    //         if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
    //             var dt8 = RemoveNull(response.Data);
    //             if (dt8.length > 0) {
    //                 show_datagrid_wo_manage(dt8, "#wo_detail_table", script);
    //             }
    //             else {
    //                 show_warning("Warning", "No data in MFWORKDETAIL");
    //             }
    //         }
    //         else {
    //             show_error("Call API Fail in Action: SEARCH_MFWORKDETAIL", response.Message);
    //         }
    //     })
    //     .catch(error => {
    //         show_error("Call API Fail", error);
    //         console.error('Error during POST request:', error);
    //     })
}

function release_wo_manage(id) {
    const data_input = {
        "IN_DB": in_db,
        "IN_SP": in_sp,
        "IN_EVENT": "RELEASE_WO",
        "IN_DATA": "{'ROWID': '" + id +
            "', 'EMP_NO': '" + sessionStorage.getItem("EMP_NO") +
            "', 'IP_CLIENT': '" + sessionStorage.getItem("IP_CLIENT") +
            "', 'LANGUAGE': '" + sessionStorage.getItem('LANGUAGE') +
            "'}"
    };
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                show_success("Message", "Release WO success!");
            }
            else {
                show_error("Call API Fail in RELEASE_WO", response.Message);
            }
        })
        .catch(error => {
            show_error("Call API Fail", error);
            console.error('Error during POST request:', error);
        })
}

// Check status of workorder to change button color
async function check_status_wo_manage(id, wo) {
    //khi search tất cả WO, do dùng class datatable-button-init-basic nên chỉ hiện 10 giá trị đầu tiên
    // nếu getElement như bên dưới sẽ lỗi do WO từ thứ 11 trở đi chưa đc ghi vào giao diện -> cần bắt try, catch
    try {
        var btnConvert = document.getElementById("convert_" + id),
            btnRelease = document.getElementById("release_" + id),
            btnStart = document.getElementById("start_" + id);
    }
    catch (error) {
        console.error(error);
    }
    const data_input = {
        "IN_DB": in_db,
        "IN_SP": in_sp,
        "IN_EVENT": "CHECK_STATUS",
        "IN_DATA": "{'WORK_ORDER': '" + wo +
            "', 'LANGUAGE': '" + sessionStorage.getItem('LANGUAGE') +
            "'}"
    };
    await call_api(data_input)
        .then(response => {
            switch (response.Message.toUpperCase()) {
                case "CONVERTED":
                    //convert's color is green
                    btnConvert.classList.add('text-success-600');
                    btnConvert.classList.add('link-disabled');
                    btnRelease.classList.add('text-danger-600');
                    btnStart.classList.add('text-danger-600');
                    btnStart.classList.add('link-disabled');
                    break;
                case "RELEASED":
                    //release's color is green and convert's color is green
                    btnConvert.classList.add('text-success-600');
                    btnConvert.classList.add('link-disabled');
                    btnRelease.classList.add('text-success-600');
                    btnRelease.classList.add('link-disabled');
                    btnStart.classList.add('text-danger-600');
                    break;
                default:
                    //convert and default is red
                    btnConvert.classList.add('text-danger-600');
                    btnRelease.classList.add('text-danger-600');
                    btnRelease.classList.add('link-disabled');
                    btnStart.classList.add('text-danger-600');
                    btnStart.classList.add('link-disabled');
            }
        })
        .catch(error => {
            show_error("Call API Fail", error);
            console.error('Error during POST request:', error);
        })
}

function start_wo_manage(id) {
    const data_input = {
        "IN_DB": in_db,
        "IN_SP": in_sp,
        "IN_EVENT": "START_WO",
        "IN_DATA": "{'ROWID': '" + id +
            "', 'EMP_NO': '" + sessionStorage.getItem("EMP_NO") +
            "', 'IP_CLIENT': '" + sessionStorage.getItem("IP_CLIENT") +
            "', 'LANGUAGE': '" + sessionStorage.getItem('LANGUAGE') +
            "'}"
    };
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                show_success("Message", "Start WO success!");
            }
            else {
                show_error("Call API Fail in START_WO", response.Message);
            }
        })
        .catch(error => {
            show_error("Call API Fail", error);
            console.error('Error during POST request:', error);
        });
}

async function refresh_wo_manage() {
    let selFactory = document.getElementById('c_step1_factory_id');
    selFactoryLength = selFactory.length;
    for (let i = 0; i < selFactoryLength; i++) {
        if (selFactory.options[i].text !== 'ALL') {
            selFactory.remove(i);
        }
    }
    $("#c_step1_workorder_date").val('');
    $("#c_step1_workorder_qty").val('');

    let selStation = document.getElementById('c_step1_start_station');
    while (selStation.length > 0) {
        selStation.remove(0);
    }

    $("#c_step1_skuno").val('');
    $("#c_step1_skuno_version").val('');
    $("#c_step1_skuno").val('');
    $("#c_step1_skuno_desc").val('');
    // $("#c_step1_route_id").val('');

    $("#c_step2_production_line").val('');
    $("#c_step2_workorder_qty").val('');

    await reset_step_wo_manage('#reset_form', 3);
    await search_wo_manage();
}

async function reset_step_wo_manage(elementTarget, noOfSteps) {
    noOfSteps = noOfSteps - 1;
    let currentIndex = $(elementTarget).steps('getCurrentIndex');
    if (currentIndex >= 1) {
        for (let x = 0; x < currentIndex; x++) {
            $(elementTarget).steps('previous');
        }
    }
    window.setTimeout(function resetHeaderCall() {
        let y, steps;
        for (y = 0, steps = 2; y < noOfSteps; y++) {
            try {
                $(`${elementTarget} > .steps > ul > li:nth-child(${steps})`).removeClass("done");
                $(`${elementTarget} > .steps > ul > li:nth-child(${steps})`).removeClass("current");
                $(`${elementTarget} > .steps > ul > li:nth-child(${steps})`).addClass("disabled");
            }
            catch (err) {

            }
            steps++;
        }
    }, 50);
}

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

function show_error(titile, text) {
    swal({
        title: titile,
        text: text,
        confirmButtonColor: "#EF5350",
        type: "error"
    });
}

function show_success(titile, text, reload = true) {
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
                    refresh_wo_manage();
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
        confirmButtonColor: "#2196F3"
    });
}

function validate_input(menuCode) {
    let input = document.getElementsByTagName('input');
    for (let i = 0; i < input.length; i++) {
        if (input[i].id.includes(menuCode)) {
            if (/[\\'"\t]/gi.test(input[i].value)) {
                input[i].value = input[i].value.replace(/[\\'"\t]/gi, '');
                show_warning("Warning", "Don't input special character");
                break;
            }
        }
    }
}