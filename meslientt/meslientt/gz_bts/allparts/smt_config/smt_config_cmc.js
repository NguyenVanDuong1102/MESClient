var smt_config_cmc_in_db = sessionStorage.getItem("DB_NAME");
var smt_config_cmc_in_sp = "MES1.SMT_CONFIG_CMC";
var smt_config_cmc_statusRun = true;
var ip_list = []; //store ip existed
var missing_ip = []; //store new ip not existed
let script_input =
    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';
$(function () {
    $("#smt_config_cmc-function-name").html(function_name);
    smt_config_cmc_search_all();
    //init class select2
    $(".select-single-tags").select2({
        tags: true,
    });

    /* Start add change data-target into onClick for all rows in datatable*/
    document.addEventListener("DOMContentLoaded", changeToOnClick);

    // MutationObserver to observe changes in the DOM and apply the changeToOnClick function
    const observer = new MutationObserver((mutationsList, observer) => {
        for (let mutation of mutationsList) {
            if (mutation.type === "childList") {
                changeToOnClick();
            }
        }
    });

    // Start observing the content element for added nodes
    observer.observe(document.getElementById("smt_config_cmc_show_data"), {
        childList: true,
        subtree: true,
    });
    /* End add change data-target into onClick for all rows in datatable*/

    //Click button search
    $("#smt_config_cmc_btnSearch").click(function () {
        if (
            $("#smt_config_cmc_input_data").val().trim() == "'" ||
            $("#smt_config_cmc_input_data").val().trim() == ""
        ) {
            smt_config_cmc_search_all();
        } else {
            var ip_input = $("#smt_config_cmc_input_data").val().trim();
            smt_config_cmc_search_one(ip_input);
        }
    });

    //Click button search
    $("#smt_config_cmc_btnSubmit").click(function () {
        var APP_ID = document.getElementById("smt_config_cmc_cbb_app_id").value,
            LINE_NAME = document.getElementById("smt_config_cmc_cbb_line_name").value,
            STATION_NAME = document.getElementById("smt_config_cmc_cbb_station_name").value,
            IP = document.getElementById("smt_config_cmc_cbb_ip").value,
            SP_NAME = document.getElementById("smt_config_cmc_cbb_sp").value,
            ACTION = document.getElementById("smt_config_cmc_cbb_action").value;
        smt_config_cmc_modify_data(
            APP_ID,
            LINE_NAME,
            STATION_NAME,
            IP,
            SP_NAME,
            ACTION
        );
    });

    //press enter
    $("#smt_config_cmc_input_data").keypress(function (event) {
        //event when type enter
        var keycode = event.keycode ? event.keycode : event.which;
        if (keycode == "13") {
            if (
                $("#smt_config_cmc_input_data").val().trim() == "'" ||
                $("#smt_config_cmc_input_data").val().trim() == ""
            ) {
                smt_config_cmc_search_all();
            } else {
                var ip_input = $("#smt_config_cmc_input_data").val().trim();
                smt_config_cmc_search_one(ip_input);
            }
        }
    });

    //combobox IP change
    $("#smt_config_cmc_cbb_ip").on("change", function () {
        var cell = document.getElementById("smt_config_cmc_pingStatus");
        cell.style.display = "none";
    });

    //icon check PING clicked
    $("#ipIcon").click(function () {
        var ip = $("#smt_config_cmc_cbb_ip").val();
        if (ip != "") {
            smt_config_cmc_check_ping(ip);
        }
    });
});

function smt_config_cmc_search_all() {
    data_input = {
        IN_DB: smt_config_cmc_in_db,
        IN_SP: smt_config_cmc_in_sp,
        IN_EVENT: "SEARCH",
        IN_DATA: "{'ACTION':'FIND_ALL'}",
    };
    call_api(data_input)
        .then((response) => {
            if (
                response.Message.substring(0, 2).toUpperCase() == "OK" &&
                response.Code == "1"
            ) {
                var dataTable = RemoveNull(response.Data);
                if (dataTable.length > 0) {
                    remove_old_add_new_table(
                        "smt_config_cmc_div_table",
                        "smt_config_cmc_show_data"
                    );
                    show_datagrid(dataTable, "#smt_config_cmc_show_data", script_input);
                    changeToOnClick();
                    ip_list = dataTable;
                } else {
                    swal({
                        title: "Message",
                        text: "No data.",
                        confirmButtonColor: "#EF5350",
                        type: "error",
                    });
                }
            } else {
                swal({
                    title: "Call API Fail",
                    text: response.Message,
                    confirmButtonColor: "#EF5350",
                    type: "error",
                });
            }
        })
        .catch((error) => {
            swal({
                title: "Call API Fail",
                text: error,
                confirmButtonColor: "#EF5350",
                type: "error",
            });
            console.error("Error during POST request:", error);
        });
}
function smt_config_cmc_add_suggest() {
    data_input = {
        IN_DB: smt_config_cmc_in_db,
        IN_SP: smt_config_cmc_in_sp,
        IN_EVENT: "SEARCH",
        IN_DATA: "{'ACTION':'FIND_SUGGEST'}",
    };
    call_api(data_input)
        .then((response) => {
            if (
                response.Message.substring(0, 2).toUpperCase() == "OK" &&
                response.Code == "1"
            ) {
                var dt = RemoveNull(response.Data);
                var dt_APPID = [],
                    dt_LINENAME = [],
                    dt_STATIONNAME = [],
                    dt_IP = [],
                    dt_SP = [],
                    stringHTML_APPID = "",
                    stringHTML_LINENAME = "",
                    stringHTML_STATIONNAME = "",
                    stringHTML_IP = "";
                stringHTML_SP = "";
                $("#smt_config_cmc_cbb_app_id").html("");
                $("#smt_config_cmc_cbb_line_name").html("");
                $("#smt_config_cmc_cbb_station_name").html("");
                $("#smt_config_cmc_cbb_ip").html("");
                $("#smt_config_cmc_cbb_sp").html("");

                for (var i = 0; i < dt.length; i++) {
                    if (dt[i].APP_ID != "" && !dt_APPID.includes(dt[i].APP_ID)) {
                        dt_APPID.push(dt[i].APP_ID);
                        stringHTML_APPID +=
                            '<option value="' +
                            dt[i].APP_ID +
                            '">' +
                            dt[i].APP_ID +
                            "</option>";
                    }
                    if (dt[i].LINE_NAME != "" && !dt_LINENAME.includes(dt[i].LINE_NAME)) {
                        dt_LINENAME.push(dt[i].LINE_NAME);
                        stringHTML_LINENAME +=
                            '<option value="' +
                            dt[i].LINE_NAME +
                            '">' +
                            dt[i].LINE_NAME +
                            "</option>";
                    }
                    if (
                        dt[i].STATION_NAME != "" &&
                        !dt_STATIONNAME.includes(dt[i].STATION_NAME)
                    ) {
                        dt_STATIONNAME.push(dt[i].STATION_NAME);
                        stringHTML_STATIONNAME +=
                            '<option value="' +
                            dt[i].STATION_NAME +
                            '">' +
                            dt[i].STATION_NAME +
                            "</option>";
                    }
                    if (dt[i].SP_NAME != "" && !dt_SP.includes(dt[i].SP_NAME)) {
                        dt_SP.push(dt[i].SP_NAME);
                        stringHTML_SP +=
                            '<option value="' +
                            dt[i].SP_NAME +
                            '">' +
                            dt[i].SP_NAME +
                            "</option>";
                    }
                    if (dt[i].IP != "" && !dt_IP.includes(dt[i].IP)) {
                        dt_IP.push(dt[i].IP);
                        stringHTML_IP +=
                            '<option value="' + dt[i].IP + '">' + dt[i].IP + "</option>";
                    }
                }
                $("#smt_config_cmc_cbb_app_id").html(stringHTML_APPID).prop("selectedIndex", -1);
                $("#smt_config_cmc_cbb_line_name").html(stringHTML_LINENAME).prop("selectedIndex", -1);
                $("#smt_config_cmc_cbb_station_name").html(stringHTML_STATIONNAME).prop("selectedIndex", -1);
                $("#smt_config_cmc_cbb_sp")
                    .html(stringHTML_SP)
                    .prop("selectedIndex", -1);
                $("#smt_config_cmc_cbb_ip").html(stringHTML_IP).prop("selectedIndex", -1);
            } else {
                swal({
                    title: "Call API Fail",
                    text: response.Message,
                    confirmButtonColor: "#EF5350",
                    type: "error",
                });
            }
        })
        .catch((error) => {
            swal({
                title: "Call API Fail",
                text: error,
                confirmButtonColor: "#EF5350",
                type: "error",
            });
            console.error("Error during POST request:", error);
        });
}
function smt_config_cmc_search_one(ip_input) {
    data_input = {
        IN_DB: smt_config_cmc_in_db,
        IN_SP: smt_config_cmc_in_sp,
        IN_EVENT: "SEARCH",
        IN_DATA: "{'ACTION':'FIND_ONE','IP':'" + ip_input + "'}",
    };
    call_api(data_input)
        .then((response) => {
            if (
                response.Message.substring(0, 2).toUpperCase() == "OK" &&
                response.Code == "1"
            ) {
                dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    show_datagrid(dt, "#smt_config_cmc_show_data", script_input);
                    changeToOnClick();
                } else {
                    swal({
                        title: "Message",
                        text: "No data.",
                        confirmButtonColor: "#EF5350",
                        type: "error",
                    });
                }
            } else {
                swal({
                    title: "Call API Fail",
                    text: response.Message,
                    confirmButtonColor: "#EF5350",
                    type: "error",
                });
            }
        })
        .catch((error) => {
            swal({
                title: "Call API Fail",
                text: error,
                confirmButtonColor: "#EF5350",
                type: "error",
            });
            console.error("Error during POST request:", error);
        });
}
function smt_config_cmc_modify_data(
    APP_ID,
    LINE_NAME,
    STATION_NAME,
    IP,
    SP_NAME,
    ACTION
) {
    data_input = {
        IN_DB: smt_config_cmc_in_db,
        IN_SP: smt_config_cmc_in_sp,
        IN_EVENT: "MODIFY_DATA",
        IN_DATA:
            "{'APP_ID':'" +
            APP_ID +
            "','LINE_NAME':'" +
            LINE_NAME +
            "'" +
            ",'STATION_NAME':'" +
            STATION_NAME +
            "','IP':'" +
            IP +
            "'" +
            ",'SP_NAME':'" +
            SP_NAME +
            "','ACTION':'" +
            ACTION +
            "','EMP_NO':'" +
            sessionStorage.getItem("EMP_NO") +
            "','IP_CLIENT':'" +
            sessionStorage.getItem("IP_CLIENT") +
            "'" +
            "}",
    };
    call_api(data_input)
        .then((response) => {
            if (
                response.Message.substring(0, 2).toUpperCase() == "OK" &&
                response.Code == "1"
            ) {
                swal({
                    title: ACTION + " Successfully",
                    text: response.Message,
                    confirmButtonColor: "#EF5350",
                    type: "success",
                });
                if (ACTION == "ADD" || ACTION == "CHANGE") {
                    smt_config_cmc_search_one(IP);
                } else {
                    smt_config_cmc_search_all();
                }
            } else {
                swal({
                    title: "Call API Fail",
                    text: response.Message,
                    confirmButtonColor: "#EF5350",
                    type: "error",
                });
            }
        })
        .catch((error) => {
            swal({
                title: "Call API Fail",
                text: error,
                confirmButtonColor: "#EF5350",
                type: "error",
            });
            console.error("Error during POST request:", error);
        });
}
function smt_config_cmc_check_ping(ip_need_check) {
    smt_config_cmc_blockUI("smt_config_cmc_cbb_ip");
    var cell = document.getElementById("smt_config_cmc_pingStatus");
    cell.style.display = "block";
    data_input = {
        IN_EVENT: "CHECK_PING",
        IN_DATA: ip_need_check,
    };
    cell.innerText = "Checking";
    cell.style.color = "orange";
    call_api(data_input)
        .then((response) => {
            if (
                response.Message.substring(0, 2).toUpperCase() == "OK" &&
                response.Code == "1"
            ) {
                //PING OK
                cell.innerText = "Ping OK";
                cell.style.color = "green";

            } else {
                //PING NG
                cell.innerText = "Ping Fail";
                cell.style.color = "red";
            }
        })
        .catch((error) => {
            swal({
                title: "Call API Fail",
                text: error,
                confirmButtonColor: "#EF5350",
                type: "error",
            });
            console.error("Error during POST request:", error);
            cell.innerText = "Call API Fail";
            cell.style.color = "red";
        })
        .finally(() => {
            smt_config_cmc_UnblockUI("smt_config_cmc_cbb_ip");
        });
}

//function get random n objects in a JSON
function getRandomObjects(array, n) {
    var shuffed = array.slice(0),
        i = array.length,
        min = i - n,
        temp,
        index;
    while (i-- > n) {
        index = Math.floor((i + 1) * Math.random());
        temp = shuffed[index];
        shuffed[index] = shuffed[i];
        shuffed[i] = temp;
    }
    return shuffed.slice(min);
}

// Define the functions to be called on click
function addModal() {
    changeModalTitle("Add new station for SMO_SCADA");
    $("#smt_config_cmc_cbb_action").val("ADD").trigger("change");
    const selectElement_APPID = document.getElementById(
        "smt_config_cmc_cbb_app_id"
    );
    smt_config_cmc_add_suggest();
    $("#smt_config_cmc_add_modal").modal("show");
}
function updateModal(ip) {
    changeModalTitle("Update station for MES_SCADA");
    data_input = {
        IN_DB: smt_config_cmc_in_db,
        IN_SP: smt_config_cmc_in_sp,
        IN_EVENT: "SEARCH",
        IN_DATA: "{'ACTION':'FIND_ONE','IP':'" + ip + "'}",
    };
    call_api(data_input)
        .then((response) => {
            if (
                response.Message.substring(0, 2).toUpperCase() == "OK" &&
                response.Code == "1"
            ) {
                var dataTable = RemoveNull(response.Data);
                if (dataTable.length > 0) {
                    $("#smt_config_cmc_cbb_app_id")
                        .val(dataTable[0].APP_ID)
                        .trigger("change");
                    $("#smt_config_cmc_cbb_ip").val(dataTable[0].IP).trigger("change");
                    $("#smt_config_cmc_cbb_line_name")
                        .val(dataTable[0].LINE_NAME)
                        .trigger("change");
                    $("#smt_config_cmc_cbb_station_name")
                        .val(dataTable[0].STATION_NAME)
                        .trigger("change");
                    $("#smt_config_cmc_cbb_sp")
                        .val(dataTable[0].SP_NAME)
                        .trigger("change");
                    $("#smt_config_cmc_cbb_action").val("CHANGE").trigger("change");
                    const selectElement_appID = document.getElementById(
                        "smt_config_cmc_cbb_app_id"
                    );
                    selectElement_appID.disabled = true;
                    const selectElement_ip = document.getElementById(
                        "smt_config_cmc_cbb_ip"
                    );
                    selectElement_ip.disabled = true;
                    const selectElement_lineName = document.getElementById(
                        "smt_config_cmc_cbb_line_name"
                    );
                    selectElement_lineName.disabled = false;
                    const selectElement_stationName = document.getElementById(
                        "smt_config_cmc_cbb_station_name"
                    );
                    selectElement_stationName.disabled = false;
                    const selectElement_sp = document.getElementById(
                        "smt_config_cmc_cbb_sp"
                    );
                    selectElement_sp.disabled = false;
                    $("#smt_config_cmc_add_modal").modal("show");
                }
            } else {
                swal({
                    title: "Call API Fail",
                    text: response.Message,
                    confirmButtonColor: "#EF5350",
                    type: "error",
                });
            }
        })
        .catch((error) => {
            swal({
                title: "Call API Fail",
                text: error,
                confirmButtonColor: "#EF5350",
                type: "error",
            });
            console.error("Error during POST request:", error);
        });
}
function deleteModal(ip) {
    changeModalTitle("Delete station for MES_SCADA");
    data_input = {
        IN_DB: smt_config_cmc_in_db,
        IN_SP: smt_config_cmc_in_sp,
        IN_EVENT: "SEARCH",
        IN_DATA: "{'ACTION':'FIND_ONE','IP':'" + ip + "'}",
    };
    call_api(data_input)
        .then((response) => {
            if (
                response.Message.substring(0, 2).toUpperCase() == "OK" &&
                response.Code == "1"
            ) {
                var dataTable = RemoveNull(response.Data);
                if (dataTable.length > 0) {
                    $("#smt_config_cmc_cbb_app_id")
                        .val(dataTable[0].APP_ID)
                        .trigger("change");
                    $("#smt_config_cmc_cbb_ip").val(dataTable[0].IP).trigger("change");
                    $("#smt_config_cmc_cbb_line_name")
                        .val(dataTable[0].LINE_NAME)
                        .trigger("change");
                    $("#smt_config_cmc_cbb_station_name")
                        .val(dataTable[0].STATION_NAME)
                        .trigger("change");
                    $("#smt_config_cmc_cbb_sp")
                        .val(dataTable[0].SP_NAME)
                        .trigger("change");
                    $("#smt_config_cmc_cbb_action").val("REMOVE").trigger("change");
                    const selectElement_appID = document.getElementById(
                        "smt_config_cmc_cbb_app_id"
                    );
                    selectElement_appID.disabled = true;
                    const selectElement_ip = document.getElementById(
                        "smt_config_cmc_cbb_ip"
                    );
                    selectElement_ip.disabled = true;
                    const selectElement_lineName = document.getElementById(
                        "smt_config_cmc_cbb_line_name"
                    );
                    selectElement_lineName.disabled = true;
                    const selectElement_stationName = document.getElementById(
                        "smt_config_cmc_cbb_station_name"
                    );
                    selectElement_stationName.disabled = true;
                    const selectElement_sp = document.getElementById(
                        "smt_config_cmc_cbb_sp"
                    );
                    selectElement_sp.disabled = true;
                    $("#smt_config_cmc_add_modal").modal("show");
                }
            } else {
                swal({
                    title: "Call API Fail",
                    text: response.Message,
                    confirmButtonColor: "#EF5350",
                    type: "error",
                });
            }
        })
        .catch((error) => {
            swal({
                title: "Call API Fail",
                text: error,
                confirmButtonColor: "#EF5350",
                type: "error",
            });
            console.error("Error during POST request:", error);
        });
}
// Function to change the data-target attribute to an onclick event with data-val
function changeToOnClick() {
    // Select all anchor tags with the specified data-target attribute
    const anchors = document.querySelectorAll('a[data-toggle="modal"]');
    anchors.forEach((anchor) => {
        // Get the value of data-val attribute
        const dataVal = anchor.getAttribute("data-val");

        // Determine which function to call based on the original data-target attribute
        let onclickFunction;
        if (
            anchor.getAttribute("data-target") ===
            "#smt_config_cmc_show_data-update-modal"
        ) {
            onclickFunction = "updateModal";
        } else if (
            anchor.getAttribute("data-target") ===
            "#smt_config_cmc_show_data-delete-modal"
        ) {
            onclickFunction = "deleteModal";
        }

        // Change the data-target attribute to an onclick event with data-val
        if (onclickFunction) {
            anchor.removeAttribute("data-target");
            anchor.setAttribute("onclick", `${onclickFunction}('${dataVal}')`);
        }
    });
}
function remove_old_add_new_table(divID, tableID) {
    try {
        // Remove old table
        let divChild = document.getElementById(tableID + "_wrapper");
        let divTable = document.getElementById(divID);
        divTable.removeChild(divChild);

        // ADD NEW TABLE
        var newTable = document.createElement("table");
        newTable.setAttribute("id", tableID);
        newTable.classList.add(
            "table",
            "datatable-basic",
            "datatable-button-init-basic",
            "table-bordered",
            "table-striped",
            "table-hover"
        );
        divTable.appendChild(newTable);
    } catch (error) { }
}
function changeModalTitle(newTitle) {
    // Get the h5 element inside the modal
    const modalTitle = document.querySelector(
        "#smt_config_cmc_add_modal .modal-title"
    );

    // Set the new title
    if (modalTitle) {
        modalTitle.textContent = newTitle;
    }
}
//use for searc_ip_not_config modal
function smt_config_cmc_show_datagrid(dt, id_table, script) {
    /*-----Begin Add thead-----*/
    thead = '<thead><tr class="bg-primary">';
    $.each(dt[0], function (i, dt_thead) {
        thead += "<th>" + i.toUpperCase() + "</th>";
    });
    thead += "</tr></thead>";
    /*-----End Add thead------*/

    /*-----Begin Add tbody-----*/
    tbody = "<tbody>";
    $.each(dt, function (i, dt_tbody) {
        tbody += "<tr>";
        $.each(dt_tbody, function (key, val_data) {
            if (key.trim().toUpperCase() == "CHECK_PING") {
                tbody +=
                    "<td>" +
                    '<ul class="icons-list" style="text-align: center;">' +
                    '<li id="smt_config_cmc_li_check_' +
                    val_data +
                    '" class="text-primary-600"><a href="#" name="smt_config_cmc_icon_check_ping" data-val="' +
                    val_data +
                    '" onclick="smt_config_cmc_check_ping(\'' +
                    val_data +
                    '\')"><i class="icon-rocket"></i></a></li>' +
                    "</ul>" +
                    "</td>";
            } else if (key.trim().toUpperCase() == "STATUS") {
                tbody += '<td id="status_of_' + val_data + '">----</td>';
            } else {
                tbody += "<td>" + val_data + "</td>";
            }
        });
        tbody += "</tr>";
    });
    tbody += "</tbody>" + script;
    /*-----End Add tbody-----*/
    $(id_table).html(thead + tbody);
    $(".table").removeClass("datatable-button-init-basic");
}

function smt_config_cmc_blockUI(id_needBlock) {
    smt_config_cmc_statusRun = false;
    var loader = document.getElementById(id_needBlock);
    $(loader).block({
        message: '<i class=" icon-spinner9 spinner"></i>',
        overlayCSS: {
            backgroundColor: "#1B2024",
            opacity: 0.15,
            cursor: "wait",
        },
        css: {
            border: 0,
            padding: 0,
            backgroundColor: "none",
            color: "#fff",
        },
    });
}

function smt_config_cmc_UnblockUI(id_needUnBlock) {
    smt_config_cmc_statusRun = true;
    var loader = document.getElementById(id_needUnBlock);
    var interval = setInterval(function () {
        if (smt_config_cmc_statusRun === true) {
            clearInterval(interval);
            $(loader).unblock();
        }
    }, 100);
}
