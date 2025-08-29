const in_db = sessionStorage.getItem("DB_NAME");
const in_sp = "AP.ROUTE_CONFIG";
const script =
    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';
var allRouteID, //All route id
    arrayAllRoute = [], // Convert allRouteID object to Array
    allOfRouteID, //All information (select by route id)
    routeName;
var dataAllStation;
var NextId = "", LastId = "", routeID;
var StationStr;
var StationID;
var btnNewStation = document.getElementById("route_config_btn_add_station"),
    btnSave = document.getElementById("route_config_btn_save"),
    btnCopyRoute = document.getElementById("route_config_btn_copy_route"),
    btnDeleteRoute = document.getElementById("route_config_btn_delete_route"),
    listRouteToSave = [],
    listEventPoint = [],
    listStationDelete = [];
let index = 0;
const idNotCheck = 'route_config_input_excel';
const menuCode = 'route_config';
$(function () {
    $('#route_config_function_name').html(function_name);
    $('[data-popup=tooltip-custom]').tooltip({
        template: '<div class="tooltip"><div class="bg-teal"><div class="tooltip-arrow"></div><div class="tooltip-inner"></div></div></div>'
    });

    // Add oninput event for requried input tags
    var inputElements = document.getElementsByTagName('input');
    for (let i = 0; i < inputElements.length; i++) {
        if (inputElements[i].id != idNotCheck && inputElements[i].id != '' && inputElements[i].id.includes(menuCode)) {
            inputElements[i].setAttribute("oninput", "validate_input('" + menuCode + "')");
        }
        else {
            continue;
        }
    }

    get_all_route_id();

    //#region search route by route id
    var substringMatcher = function (strs) {
        return function findMatches(q, cb) {
            var matches, substringRegex;

            // an array that will be populated with substring matches
            matches = [];

            // regex used to determine if a string contains the substring `q`
            substrRegex = new RegExp(q, 'i');

            // iterate through the pool of strings and for any string that
            // contains the substring `q`, add it to the `matches` array
            $.each(strs, function (i, str) {
                if (substrRegex.test(str)) {

                    // the typeahead jQuery plugin expects suggestions to a
                    // JavaScript object, refer to typeahead docs for more info
                    matches.push({ value: str });
                }
            });

            cb(matches);
        };
    };

    $('.route-config-typeahead-basic').typeahead(
        {
            hint: true,
            highlight: true,
            minLength: 1
        },
        {
            name: 'states',
            displayKey: 'value',
            source: substringMatcher(arrayAllRoute)
        }
    );

    $("#route_config_btn_search").click(function () {
        search_route_config();
    });
    $("#route_config_input_route_id").keypress(function (event) {
        var keycode = event.keycode ? event.keycode : event.which;
        if (keycode == "13") {
            search_route_config();
        }
    });
    //#endregion search route by route id

    $('.route-config-file-input').fileinput({
        browseLabel: 'Choose file',
        browseIcon: '<i class="icon-file-plus"></i>',
        uploadIcon: '<i class="icon-file-upload2"></i>',
        removeIcon: '<i class="icon-cross3"></i>',
        layoutTemplates: {
            icon: '<i class="icon-file-check"></i>'
        },
        initialCaption: "No file selected",
        allowedFileExtensions: ["xlsx", "xls"]
    });

    $("#route_config_btn_save").click(function () {
        // swal({
        //     title: "Save change",
        //     text: "Are you sure you want to save?",
        //     type: "warning",
        //     showCancelButton: true,
        //     confirmButtonColor: "#2196F3",
        //     confirmButtonText: "Yes",
        //     cancelButtonText: "No"
        // },
        // function(isConfirm){
        //     if (isConfirm) {
        //         save_route_config();
        //     }
        // });
        save_route_config();
    });
});

jsPlumb.ready(function () {
    $('.dropdown .dropdown-menu').on('click.bs.dropdown', function () {
        return $('.dropdown').one('hide.bs.dropdown', function () {
            return false;
        });
    });
    //double click to delete connection
    jsPlumb.bind("click", function (conn, originalEvent) {
        if (confirm("Are you sure delete this connection?")) {
            jsPlumb.detach(conn);
        }
    });

    $(".ui-menu-item").on("click", function () {
        $("#route_config_input_route_id").val(this.value());
    })

    //event when right click to station in display
    $.contextMenu({
        selector: '.item',
        callback: function (key, options) {
            if (key == "edit") {
                StationID = options.$trigger.context.id;
                $('#route_config_edit_station_modal').modal('show');
            } else
                if (key == "delete") {
                    var Repair = $('#' + options.$trigger.context.id + ' h5').text();  //this is station want to delete
                    if (Repair != "Repair") {
                        var GetID = get_nextid_route_config(options.$trigger.context.id);
                        if (GetID[1] != null) {
                            NextId = GetID[1];
                        }
                        if (GetID[0] != null) {
                            LastId = GetID[0];
                        }
                        else {
                            LastId = "";
                        }
                    }
                    listStationDelete.push(Repair);
                    //Remove station in list
                    for (var i = 0; i < allOfRouteID.length; i++) {
                        if (Repair == allOfRouteID[i].EVENTPOINT) {
                            allOfRouteID.splice(i, 1);
                            break;
                        }
                    }

                    jsPlumb.removeAllEndpoints(options.$trigger.context.id);
                    options.$trigger.context.remove();
                    // NewConnect = get_lastid_route_config();
                    // StationX = $('#' + NewConnect).css('left');
                    // StationX = (parseInt(StationX) + 170).toString() + "px";
                }
        },
        items: {
            "edit": { name: "Edit" },
            "sep1": "---------",
            "delete": { name: "Delete", },
            // "sep2": "---------",
            // "Repair": { name: "Virtual", }
        }
    });

    // When loading new station modal
    $("#route_config_new_station_modal").on('show.bs.modal', function (event) {
        $("#route_config_route_id_st1").val(routeName);
    });

    // When loading edit station modal
    $("#route_config_edit_station_modal").on('show.bs.modal', function (event) {
        routeID = routeName;
        $("#route_config_route_id_st2").val(routeID);
        $("#route_config_event_point_st2").val(StationID);
        load_edit_station_route_config(routeID, StationID);
    });

    // When click button Edit on edit station modal
    $("#route_config_btn_edit_station").click(function () {
        edit_station_route_config(StationID);
    });

    // When click button Delete Route
    $("#route_config_btn_confirm_delete").click(function () {
        delete_route_config(allOfRouteID[0].ROUTEID);
    })

    // When loading Copy Route Modal
    $("#route_config_copy_route_modal").on('show.bs.modal', function (event) {
        $("#route_config_route_id_ro2").val(allOfRouteID[0].ROUTEID);
    });

    // When click btn Copy in Copy Route Modal
    $("#route_config_btn_copy_ro").click(function () {
        if ($("#route_config_new_route_id_ro2").val() == "") {
            show_error("Message", "Please input new route id");
        }
        else {
            copy_route_config($("#route_config_new_route_id_ro2").val());
        }
    });

    // When click button import in Import From Excel modal
    $("#route_config_btn_import").click(function () {
        var inputFile = document.getElementById("route_config_input_excel");
        var file = inputFile.files[0];
        import_route_config(file);
    });


});

//#region   Functions Handle events
async function search_route_config() {
    listEventPoint = [];
    routeID = $('#route_config_input_route_id').val();
    if (routeID == "") {
        show_error("Message", "Please input route id");
    }
    else {
        let data_input = {
            IN_DB: in_db,
            IN_SP: in_sp,
            IN_EVENT: "SEARCH_ROUTE",
            IN_DATA: "{'ACTION': 'BY_ROUTE_ID'," +
                "'ROUTE_ID': '" + routeID + "'," +
                "'LANGUAGE': '" + sessionStorage.getItem('LANGUAGE') + "'" +
                "}"
        };
        await call_api(data_input)
            .then((response) => {
                if (response.Message.substring(0, 2).toUpperCase() == "OK" && response.Code == "1") {
                    if (response.Data.length > 0) {
                        $('.ibox-content').css("display", "block");
                        $(".panel-table").css("display", "block");
                        allOfRouteID = RemoveNull(response.Data);

                        routeName = allOfRouteID[0].ROUTEID;
                        for (var i = 0; i < allOfRouteID.length; i++) {
                            listEventPoint.push(allOfRouteID[i].EVENTPOINT);
                        }
                        listEventPoint.push("JOBFINISH");

                        //Enable button
                        btnNewStation.disabled = false;
                        btnSave.disabled = false;
                        btnCopyRoute.disabled = false;
                        btnDeleteRoute.disabled = false;

                        remove_old_add_new_table("route_config_div_table", "route_config_table_infor")
                        let table = document.getElementById('route_config_table_infor');
                        if (!table.classList.contains('datatable-button-init-basic')) {
                            table.classList.add('datatable-button-init-basic');
                        }
                        show_datagrid(allOfRouteID, "#route_config_table_infor", script);
                        load_chart_by_json(response.Data);
                        //load_all_station();
                    }
                    else {
                        show_error("Message", "No Data");
                    }

                } else {
                    show_error("Error", response.Message);
                }
            })
            .catch((error) => {
                show_error("Call API Fail", error);
                console.error("Error during POST request:", error);
            });
    }
}

var StationX = "80px";
var StationY = "120px";
var RepairStationX = "80px";
var RepairStationY = "250px";
// When click btn Add in add station modal
function create_new_station_route_config() {
    if (allOfRouteID == undefined) {
        allOfRouteID = [];
    }
    //Check event point and virtual station
    if ($("#route_config_event_point_st1").val() == "" || $("#route_config_not_check_finish_st1").val() == "" || $("#route_config_virtual_station_st1").val() == "" || $("#route_config_event_seqno_st1").val() == "") {
        show_error("Message", "Some infor must not be empty!");
    }
    else {
        //Check dup event seqno
        for (let i = 0; i < allOfRouteID.length; i++) {
            if ($("#route_config_event_seqno_st1").val() == allOfRouteID[i].EVENTSEQNO) {
                show_warning("Warning", "EVENTSEQNO is duplicated");
                return;
            }
        }

        if (NextId != "" && NextId != null && LastId != null && LastId != "") {
            var NextName = $('#' + NextId + ' h5').text();
            var LastName = $('#' + LastId + ' h5').text();
            if (NextName != "" && LastName != "") {
                NewConnect = LastId;
                StationX = $('#' + NewConnect).css('left');
                StationX = (parseInt(StationX) + 140).toString() + "px";
            }

        } else if (get_lastid_route_config() != "") {
            NextId = "";
            LastId = "";
            NewConnect = get_lastid_route_config();
            StationX = $('#' + NewConnect).css('left');
            StationX = (parseInt(StationX) + 140).toString() + "px";
        }
        if (NewConnect == "") {
            add_route_config();
        }
        if (StationX == "80px") {
            StationX = BlocksX.toString() + "px";
            StationY = BlocksY.toString() + "px";
        }

        // let uid = $('#Station option:selected').text();//new Date().getTime();
        let uid = $("#route_config_event_point_st1").val();
        let virtual = $("#route_config_virtual_station_st1").val();

        //check dup station
        let listID = $(".item").toArray();
        for (let i = 0; i < listID.length; i++) {
            if ($(listID[i]).attr("id") == uid) {
                show_warning("Warning", "Station " + uid + " duplicate");
                return;
            }
        }

        // if this's station then draw virtual station
        if (virtual == "Y") {
            var node = add_node_route_config('route_config_flow_panel', uid, uid, { x: RepairStationX, y: RepairStationY }, $('#StationType').val(), true);   //ADD NEW NODE
            jsPlumb.addEndpoint(uid, { anchor: "RightMiddle" }, SetConnectorStyle("#61B7CF", "StateMachine"));
            jsPlumb.addEndpoint(uid, { anchor: "TopCenter" }, SetConnectorStyle("#61B7CF", "Bezier"));
            jsPlumb.addEndpoint(uid, { anchor: "BottomCenter" }, SetConnectorStyle("#61B7CF", "Flowchart"));
            jsPlumb.addEndpoint(uid, { anchor: "LeftMiddle" }, SetConnectorStyle("#61B7CF", "Bezier"));
            jsPlumb.draggable(uid);
            //connect(uid, $("#next_route_config_virtual_station_st1").val(), "TopCenter", "BottomCenter", "StateMachine", "Y");            
        }
        else {

            var node = add_node_route_config('route_config_flow_panel', uid, uid, { x: StationX, y: StationY }, $('#StationType').val(), false);   //ADD NEW NODE
            jsPlumb.addEndpoint(uid, { anchor: "RightMiddle" }, SetConnectorStyle("#61B7CF", "StateMachine"));
            jsPlumb.addEndpoint(uid, { anchor: "TopCenter" }, SetConnectorStyle("#61B7CF", "Bezier"));
            jsPlumb.addEndpoint(uid, { anchor: "BottomCenter" }, SetConnectorStyle("#61B7CF", "Flowchart"));
            jsPlumb.addEndpoint(uid, { anchor: "LeftMiddle" }, SetConnectorStyle("#61B7CF", "Bezier"));
            jsPlumb.draggable(uid);
            //$("#" + 'node' + uid).draggable({ containment: "parent" });
            StationX = (parseInt(StationX.substring(0, StationX.lastIndexOf('p'))) + 140).toString() + "px";
            if (NewConnect == "") {
                NewConnect = uid;
            } else {
                //connect(NewConnect, uid, "RightMiddle", "LeftMiddle", "StateMachine");
                NewConnect = uid;
                if (NextId != "") {
                    //connect(uid, NextId, "RightMiddle", "LeftMiddle", "StateMachine");
                    NextId = "";
                    LastId = "";
                }
            }

        }
        // Add station information into list
        allOfRouteID.push({
            ROUTEID: $("#route_config_route_id_st1").val(),
            EVENTPOINT: uid,
            EVENTSEQNO: parseInt($("#route_config_event_seqno_st1").val()),
            EVENTFEATURE: $("#route_config_event_feature_st1").val(),
            EVENTDESC: $("#route_config_event_desc_st1").val(),
            BYPASSROUTE: 0,
            NEXTEVENTPOINT: "",
            RREVENTPOINT: $("#route_config_rr_event_point_st1").val(),
            NOTCHECKFINISH: $("#route_config_not_check_finish_st1").val(),
            VIRTUALSTATION: $("#route_config_virtual_station_st1").val()
        });
    }

}

// When load edit station modal
function load_edit_station_route_config(id, eventPoint) {
    for (var i = 0; i < allOfRouteID.length; i++) {
        if (id == allOfRouteID[i].ROUTEID && eventPoint == allOfRouteID[i].EVENTPOINT) {
            $("#route_config_event_seqno_st2").val(allOfRouteID[i].EVENTSEQNO);
            $("#route_config_event_feature_st2").val(allOfRouteID[i].EVENTFEATURE);
            $("#route_config_event_desc_st2").val(allOfRouteID[i].EVENTDESC);
            $("#route_config_rr_event_point_st2").val(allOfRouteID[i].RREVENTPOINT);
            $("#route_config_not_check_finish_st2").val(allOfRouteID[i].NOTCHECKFINISH);
            $("#route_config_by_pass_st2").val(allOfRouteID[i].BYPASSROUTE);
            $("#route_config_virtual_station_st2").val(allOfRouteID[i].VIRTUALSTATION);
            break;
        }
    }
}

// When click btn Edit in edit station modal
function edit_station_route_config(eventPoint) {
    const st = document.getElementById(eventPoint);
    const h5 = st.childNodes[0];
    h5.textContent = $("#route_config_event_point_st2").val().trim();
    const newEventPoint = $("#route_config_event_point_st2").val().trim();
    for (let i = 0; i < allOfRouteID.length; i++) {
        if (allOfRouteID[i].EVENTPOINT == st.id) {
            // If change event point then delete station and add again with new infor
            if (newEventPoint !== eventPoint) {
                var xValue = window.getComputedStyle(st).left;
                var yValue = window.getComputedStyle(st).top;
                jsPlumb.removeAllEndpoints(eventPoint);
                var node = add_node_route_config('route_config_flow_panel', newEventPoint, newEventPoint, { x: xValue, y: yValue }, $('#StationType').val(), false);   //ADD NEW NODE
                jsPlumb.addEndpoint(newEventPoint, { anchor: "RightMiddle" }, SetConnectorStyle("#61B7CF", "StateMachine"));
                jsPlumb.addEndpoint(newEventPoint, { anchor: "TopCenter" }, SetConnectorStyle("#61B7CF", "Bezier"));
                jsPlumb.addEndpoint(newEventPoint, { anchor: "BottomCenter" }, SetConnectorStyle("#61B7CF", "Flowchart"));
                jsPlumb.addEndpoint(newEventPoint, { anchor: "LeftMiddle" }, SetConnectorStyle("#61B7CF", "Bezier"));
                jsPlumb.draggable(newEventPoint);
                listStationDelete.push(eventPoint);
                allOfRouteID[i].EVENTPOINT = newEventPoint;
            }

            allOfRouteID[i].EVENTSEQNO = $("#route_config_event_seqno_st2").val();
            allOfRouteID[i].EVENTFEATURE = $("#route_config_event_feature_st2").val();
            allOfRouteID[i].EVENTDESC = $("#route_config_event_desc_st2").val();
            allOfRouteID[i].RREVENTPOINT = $("#route_config_rr_event_point_st2").val();
            allOfRouteID[i].NOTCHECKFINISH = $("#route_config_not_check_finish_st2").val();
            allOfRouteID[i].BYPASSROUTE = $("#route_config_by_pass_st2").find('option').filter(':selected').text().trim();
            allOfRouteID[i].VIRTUALSTATION = $("#route_config_virtual_station_st2").val();
            break;
        }
    }
}

function add_route_config() {
    let route = $("#route_config_route_id_ro1").val();
    if (arrayAllRoute.indexOf(route) !== -1) {
        show_error("Error", "Route id already exists on system. Please input another route id");
        return;
    }
    else if (route === "") {
        show_error("Message", "Please input route id");
        return;
    }
    else {
        $('.ibox-content').css("display", "block");
        NextId = "";
        LastId = "";
        BlocksX = 100;
        BlocksY = 120;
        NewConnect = "";
        StationX = "100px";
        StationY = "120px";
        RepairStationX = "100px";
        RepairStationY = "250px";
        RemoveAllConnect();

        $("#route_config_input_route_id").val(route);
        btnNewStation.disabled = false;
        btnSave.disabled = false;
        btnCopyRoute.disabled = true;
        btnDeleteRoute.disabled = true;
        if (allOfRouteID != undefined) {
            allOfRouteID = new Array();
        }
        routeName = route;
    }
}

// When click btn Confirm delete
function delete_route_config(routeID) {
    let data_input = {
        IN_DB: in_db,
        IN_SP: in_sp,
        IN_EVENT: "DELETE_ROUTE",
        IN_DATA: "{'ROUTE_ID': '" + routeID +
            "', 'EMP_NO': '" + sessionStorage.getItem("EMP_NO").trim() +
            "', 'IP_CLIENT': '" + sessionStorage.getItem("IP_CLIENT").trim() + "'," +
            "'LANGUAGE': '" + sessionStorage.getItem('LANGUAGE') + "'" +
            "}"
    };
    call_api(data_input)
        .then((response) => {
            if (response.Message.substring(0, 2).toUpperCase() == "OK" && response.Code == "1") {
                show_success("Message", "Delete route success", false);
                reload_route_config(true, routeID);
            } else {
                show_error("Call API Fail in DELETE_ROUTE", response.Message);
            }
        })
        .catch((error) => {
            show_error("Call API Fail", error);
            console.error("Error during POST request:", error);
        });
}

// When click btn Copy in Copy Route Modal
function copy_route_config(newRouteID) {
    // check duplicate route id
    if (arrayAllRoute.indexOf(newRouteID) !== -1) {
        show_error("Error", "Route id already exists on system. Please input another route id");
    }
    else {
        let data_input = {
            IN_DB: in_db,
            IN_SP: in_sp,
            IN_EVENT: "COPY_ROUTE",
            IN_DATA: "{'ROUTE_ID': '" + allOfRouteID[0].ROUTEID +
                "', 'NEW_ROUTE_ID': '" + newRouteID +
                "', 'EMP_NO': '" + sessionStorage.getItem("EMP_NO") + "'," +
                "'LANGUAGE': '" + sessionStorage.getItem('LANGUAGE') + "'" +
                "}"
        };
        call_api(data_input)
            .then((response) => {
                if (response.Message.substring(0, 2).toUpperCase() == "OK" && response.Code == "1") {
                    show_success("Message", "Copy route success!", false);
                    reload_route_config(false, newRouteID);
                } else {
                    show_error("Call API Fail in COPY_ROUTE", response.Message);
                }
            })
            .catch((error) => {
                show_error("Call API Fail", error);
                console.error("Error during POST request:", error);
            });
    }
}
//#endregion    Functions Handle events

async function get_all_route_id() {
    let data_input = {
        IN_DB: in_db,
        IN_SP: in_sp,
        IN_EVENT: "SEARCH_ROUTE",
        IN_DATA: "{'ACTION': 'ALL_ROUTE_ID'," +
            "'LANGUAGE': '" + sessionStorage.getItem('LANGUAGE') + "'" +
            "}"
    };
    await call_api(data_input)
        .then((response) => {
            if (
                response.Message.substring(0, 2).toUpperCase() == "OK" &&
                response.Code == "1"
            ) {
                allRouteID = RemoveNull(response.Data);
                if (response.Data.length > 0) {
                    for (var i = 0; i < allRouteID.length; i++) {
                        arrayAllRoute.push(allRouteID[i].ROUTEID);
                    }
                } else {
                    show_error("Message", "No data");
                }
            } else {
                show_error("Call API Fail in SEARCH_ROUTE", response.Message);
            }
        })
        .catch((error) => {
            show_error("Call API Fail", error);
            console.error("Error during POST request:", error);
        });
}

//get the last ID in route using for add new node function
function get_lastid_route_config() {
    var IsSkip = false;
    var FirstId = "";
    var LastId = "";
    var IsOneFirstId = false;
    var FirstIdNum = 0;
    var IdListIndex = 0;
    var IsRepair = false;
    var RepairIdArray = new Array();
    var SourceIdList = new Array();
    var TargetIdList = new Array();
    var list = jsPlumb.getAllConnections();//获取所有的链接  
    for (var i in list) {
        for (var j = 0; j < list[i].length; j++) {
            for (x in RepairIdArray) {
                if (RepairIdArray[x] == list[i][j]['targetId'] || RepairIdArray[x] == list[i][j]['sourceId']) {
                    IsRepair = true;
                }
            }
            if (list[i][j].endpoints[1].anchor.type == "TopCenter" || list[i][j].endpoints[0].anchor.type == "TopCenter") {
                IsSkip = true;
            }
            if (IsRepair == false && IsSkip == false) {
                SourceIdList[IdListIndex] = list[i][j]['sourceId'];
                if (list[i][j]['targetId'] != "") {
                    TargetIdList[IdListIndex] = list[i][j]['targetId'];
                }
                IdListIndex++;
            }
            IsRepair = false;
            IsSkip = false;
        }
    }

    IsOneFirstId = false;
    FirstIdNum = 0;
    for (var j in TargetIdList) {
        if (TargetIdList.hasOwnProperty(j)) {
            for (var i in SourceIdList) {
                if (SourceIdList.hasOwnProperty(i)) {
                    if (TargetIdList[j] == SourceIdList[i]) {
                        IsOneFirstId = true;
                    }
                }
            }
            if (IsOneFirstId == false) {
                LastId = TargetIdList[j];
                IsOneFirstId = false;

            }
            IsOneFirstId = false;
        }
    }
    return LastId;
}

function get_nextid_route_config(ID) {
    var list = [];
    list = jsPlumb.getAllConnections();
    var IDList = Array();

    for (var i in list) {
        for (var j = 0; j < list[i].length; j++) {
            if (list[i][j]['targetId'] == ID) {
                IDList[0] = list[i][j]['sourceId'];
            }
            if (list[i][j]['sourceId'] == ID) {
                if ($('#' + list[i][j]['targetId'] + ' h5').text() != "Repair") {
                    IDList[1] = list[i][j]['targetId'];
                }
            }
        }
    }

    return IDList;
}

//add new node
function add_node_route_config(parentId, nodeId, nodeLable, position, StationType, IsRepair) {
    var RepairClass = "";
    if (IsRepair) {
        RepairClass = "Repair-class";
    }
    var panel = d3.select("#" + parentId);
    panel.append('div').style('top', position.y).style('left', position.x)

        .attr('id', nodeId).classed('item text-center ' + RepairClass, true)
        //.text(nodeLable);
        .append('h5').text(nodeLable);

    panel = d3.select("#" + nodeId);
    panel.append('a').style('display', 'none').text(StationType);
    return jsPlumb.getSelector('#' + nodeId)[0];
}
//remove all connections
function RemoveAllConnect() {
    var list = null;
    list = jsPlumb.getAllConnections();//Get all connections ;

    if (list != null) {
        for (var i in list) {
            var j = list[i].length;
            for (var x = 0; x < j; x++) {
                if (list[i].length != 0) {
                    jsPlumb.removeAllEndpoints(list[i][0]['sourceId']);
                }
            }
        }
    }
    $('.chart-design').empty();
}

var BlocksX = 100;
var BlocksY = 120;
//convert Json to chart, show chart on display
function load_chart_by_json(data) {
    //var data = $('#EDIT_TIME').val();
    var unpack = data;// JSON.parse(data);

    ImportFlage = true;
    if (!unpack) {
        return false;
    }
    BlocksX = 80;
    BlocksY = 120;
    RemoveAllConnect();
    for (var i = 0; i < unpack.length; i++) {
        let BlockId, BlockContent, StationType, BlockX, BlockY, blockAttr;
        // draw normal block
        if (unpack[i].VIRTUALSTATION == 'N') {
            let stationName = unpack[i].EVENTPOINT;
            BlockContent = stationName;
            BlockId = stationName;
            StationType = null;
            BlockX = BlocksX;
            BlockY = BlocksY;
            blockAttr = BlockId.split('-')[0];
            $('.chart-design').append("<div class=\"item text-center draggable " + blockAttr + " new-" + blockAttr + "\" id=\"" + BlockId + "\"><h5>" + BlockContent + "</h5><a>" + StationType + "</a></div>");
            $("#" + BlockId)
                .css("left", BlockX)
                .css("top", BlockY);
            $("#" + BlockId + " a").css("display", "none");
        }
        //draw repair block
        else {
            let repairName = unpack[i].EVENTPOINT;
            BlockId = repairName;
            BlockContent = repairName;
            blockAttr = BlockId.split('-')[0];
            $('.chart-design').append("<div class=\"item text-center draggable Repair-class " + blockAttr + " new-" + blockAttr + "\" id=\"" + BlockId + "\"><h5>" + BlockContent + "</h5><a>" + StationType + "</a></div>");
            $("#" + BlockId)
                .css("left", BlocksX)
                .css("top", BlocksY + 130);
            $("#" + BlockId + " a").css("display", "none");
        }
        BlocksX += 140;
    }
    //scan to draw connect station
    for (i = 0; i < unpack.length; i++) {
        let PageSourceId, PageSourceRepair = "N";
        let PageTargetId;
        PageSourceId = unpack[i].EVENTPOINT;
        PageSourceRepair = unpack[i].VIRTUALSTATION;
        PageTargetId = unpack[i].NEXTEVENTPOINT;
        if (PageTargetId == "" || PageTargetId == undefined || !listEventPoint.includes(PageTargetId)) {
            PageTargetId = PageSourceId;
        }
        let DotMain = "", DotNext = "", ConnectStyle = "";
        add_endpoint_route_config(PageSourceId, PageSourceRepair, PageTargetId);
        NewConnect = PageTargetId;

        if (PageSourceRepair == "N" && PageTargetId != "JOBFINISH") {
            // if this station can by pass
            if (i < unpack.length - 1 && unpack[i + 1].BYPASSROUTE == 1) {
                DotMain = "TopCenter";
                DotNext = "TopCenter";
                ConnectStyle = "Bezier";
            }
            else {
                DotMain = "RightMiddle";
                DotNext = "LeftMiddle";
                ConnectStyle = "StateMachine";
            }
            connect_route_config(PageSourceId, PageTargetId, DotMain, DotNext, ConnectStyle, PageSourceRepair);
        }
        else if (PageSourceRepair == "Y") {
            DotMain = "TopCenter";
            DotNext = "BottomCenter";
            ConnectStyle = "StateMachine";
            connect_route_config(PageSourceId, PageTargetId, DotMain, DotNext, ConnectStyle, PageSourceRepair);
        }
    }
}

//#region functions: draw connection with jsplumb

function SetConnectorStyle(Color, ConnectorStyle) {
    // Kiểu đường kết nối
    connectorPaintStyle = {
        lineWidth: 2,
        strokeStyle: Color,
        joinstyle: "round",
        outlineColor: "rgb(251,251,251)",
        outlineWidth: 2
    };

    // Kiểu di chuột trên đường kết nối
    connectorHoverStyle = {
        lineWidth: 2,
        strokeStyle: "#216477",
        outlineWidth: 2,
        outlineColor: "rgb(251,251,251)"
    };

    exampleEndpoint = {
        endpoint: "Dot",  // Hình dáng điểm kết nối
        paintStyle: { fillStyle: "#1C84C6", radius: 6 },// phong cách màu của điểm cuối
        connectorStyle: connectorPaintStyle,// màu sắc, kiểu dáng ,kích thước của đường kết nối
        connectorHoverStyle: connectorHoverStyle,
        //anchor: "AutoDefault",
        isSource: true,    // Có thể kéo được hay không
        connector: [ConnectorStyle, { stub: [40, 60], gap: 10, cornerRadius: 5, alwaysRespectStubs: true }],  // Các kiểu đường kết nối: [Bezier],[Flowchart],[StateMachine ],[Straight ]
        isTarget: true,    // Nó có thể đc đặt hay không (Điểm cuối của kết nối)
        maxConnections: -1,    // Số lượng đường tối đa mà 1 điểm có thể kết nối tới
        connectorOverlays: [["Arrow", { width: 10, length: 10, location: 1 }]]
    };
    return exampleEndpoint;
}

//make connections
function connect_route_config(PageSourceId, PageTargetId, Dot1, Dot2, ConnectStyle, PageSourceRepair = "N") {
    var clor = "#009933";
    switch (Dot1) {
        case "LeftMiddle": clor = "#009933";
    }
    // if (PageSourceRepair == "Y") clor = "#990000";  Green: #009933 ; Blue: #61B7CF
    if (PageSourceRepair == 'Y') clor = "#990000";
    jsPlumb.connect({
        source: PageSourceId,
        target: PageTargetId,
        //Vi tri diem neo
        anchors: [Dot1, Dot2],//Lay vi tri diem ket noi
        endpoint: ["Dot", { radius: 1 }],  //Hình dáng điểm cuối
        connectorStyle: connectorPaintStyle,//mau sac, kich thuoc va kieu dang cua day
        connectorHoverStyle: connectorHoverStyle,
        paintStyle: {
            strokeStyle: clor,
            opacity: 0.5,
            radius: 2,
            lineWidth: 2
        },//style mau cua diem cuoi
        isSource: true,    //是否可以拖动(作为连线出发点)
        connector: [ConnectStyle, { stub: [40, 60], gap: 10, cornerRadius: 5, alwaysRespectStubs: true }],  //Cac kieu ket noi la[Bezier],[Flowchart],[StateMachine ],[Straight ]
        isTarget: true,    //是否可以放置(连线终点)
        maxConnections: -1,    // 设置连接点最多可以连接几条线
        //覆盖物
        overlays: [
            ["Arrow", {//箭头的样式
                location: 1,
                visible: true,
                width: 11,
                length: 11,
                id: "ARROW",
            }]
        ]
    });
};
//add endpoid to station for drag connections
function add_endpoint_route_config(PageSourceId, PageSourceRepair, PageTargetId) {
    if (PageSourceRepair == "Y") {
        jsPlumb.addEndpoint(PageSourceId, { anchor: "TopCenter" }, SetConnectorStyle("#61B7CF", "Bezier"));
        jsPlumb.addEndpoint(PageSourceId, { anchor: "RightMiddle" }, SetConnectorStyle("#61B7CF", "StateMachine"));
        jsPlumb.addEndpoint(PageSourceId, { anchor: "BottomCenter" }, SetConnectorStyle("#61B7CF", "Flowchart"));
        jsPlumb.addEndpoint(PageSourceId, { anchor: "LeftMiddle" }, SetConnectorStyle("#61B7CF", "Bezier"));
        //jsPlumb.addEndpoint(PageSourceId, { anchor: "LeftMiddle" }, SetConnectorStyle("#61B7CF", "Bezier"));
    }
    else {
        jsPlumb.addEndpoint(PageSourceId, { anchor: "TopCenter" }, SetConnectorStyle("#61B7CF", "Bezier"));
        jsPlumb.addEndpoint(PageSourceId, { anchor: "RightMiddle" }, SetConnectorStyle("#61B7CF", "StateMachine"));
        jsPlumb.addEndpoint(PageSourceId, { anchor: "BottomCenter" }, SetConnectorStyle("#61B7CF", "Flowchart"));
        jsPlumb.addEndpoint(PageSourceId, { anchor: "LeftMiddle" }, SetConnectorStyle("#61B7CF", "Bezier"));
    }

    jsPlumb.draggable(PageSourceId);
    jsPlumb.draggable(PageTargetId);

    $("#" + PageSourceId).draggable({ containment: "parent" });//保证拖动不跨界
    $("#" + PageTargetId).draggable({ containment: "parent" });//保证拖动不跨界
};
//#endregion functions: draw connection with jsplumb

async function save_route_config() {
    //self.parent.Loading(true);
    let list = [];
    let listNextStation = new Array();
    let checkStatus = true;
    let countSuccess = 0, stationFail = "Save fail in station: ";
    let iEventPoint, jEventPoint;

    list = jsPlumb.getAllConnections();//get all connections in display
    console.log(list);
    //remove dup connections
    for (let i in list) {
        for (let j = 0; j < list[i].length; j++) {
            for (let h = 0; h < list[i].length; h++) {
                if (list[i][j]["sourceId"] == list[i][h]["sourceId"] && list[i][j]["targetId"] == list[i][h]["targetId"] && j != h) {
                    list[i].splice(h, 1);
                }
            }
        }
    }

    // Add next station base on list connection
    for (let i = 0; i < allOfRouteID.length; i++) {
        if (allOfRouteID[i].EVENTFEATURE == "JOBFINISH") {
            allOfRouteID[i].NEXTEVENTPOINT = "JOBFINISH";
            listNextStation.push("JOBFINISH");
        }
        else {
            for (let j in list) {
                for (let k = 0; k < list[j].length; k++) {
                    if (allOfRouteID[i].EVENTPOINT == list[j][k]["sourceId"]) {
                        allOfRouteID[i].NEXTEVENTPOINT = list[j][k]["targetId"];
                        listNextStation.push(list[j][k]["targetId"]);
                    }
                }
            }
        }
    }

    // Get by pass station
    for (var i = 0; i < allOfRouteID.length; i++) {
        if (!listNextStation.includes(allOfRouteID[i].EVENTPOINT) && allOfRouteID[i].EVENTFEATURE != "JOBSTART" && allOfRouteID[i].EVENTFEATURE != "JOBFINISH" && allOfRouteID[i].VIRTUALSTATION != "Y") {
            allOfRouteID[i].BYPASSROUTE = 1;
        }
        // Check SEQNO of station
        for (var j = 1; j < allOfRouteID.length; j++) {
            if (allOfRouteID[i].NEXTEVENTPOINT == allOfRouteID[j].EVENTPOINT && allOfRouteID[i].EVENTSEQNO > allOfRouteID[j].EVENTSEQNO) {
                checkStatus = false;
                iEventPoint = allOfRouteID[i].EVENTPOINT;
                jEventPoint = allOfRouteID[j].EVENTPOINT;
            }
        }
    }
    if (checkStatus == false) {
        show_error("Error", "EVENTSEQNO of " + iEventPoint + " > EVENTSEQNO of " + jEventPoint + " . Please check!!");
        return;
    }
    else {
        var mess = "", result = "success";
        if (listStationDelete.length > 0) {
            // Delete old station
            let data_input = {
                IN_DB: in_db,
                IN_SP: in_sp,
                IN_EVENT: "DELETE_OLD_STATION",
                IN_DATA: "{'ROUTE_ID': '" + allOfRouteID[0].ROUTEID +
                    "', 'OLD_STATION': '" + listStationDelete.toString().trim() +
                    "', 'EMP_NO': '" + sessionStorage.getItem("EMP_NO") +
                    "', 'IP_CLIENT': '" + sessionStorage.getItem("IP_CLIENT") + "'," +
                    "'LANGUAGE': '" + sessionStorage.getItem('LANGUAGE') + "'" +
                    "}"
            };
            await call_api(data_input)
                .then((response) => {
                    if (response.Message.substring(0, 2).toUpperCase() == "OK" && response.Code == "1") {

                    } else {
                        mess = response.Message;
                        result = "fail";
                    }
                })
                .catch((error) => {
                    console.error("Error during POST request:", error);
                    mess = error;
                    result = "fail";
                });
        }
        if (result === "fail") {
            show_error("Error when DELETE_OLD_STATION", mess);
            return;
        }
        else {
            for (let i = 0; i < allOfRouteID.length; i++) {
                let data_input = {
                    IN_DB: in_db,
                    IN_SP: in_sp,
                    IN_EVENT: "SAVE_STATION",
                    IN_DATA: "{'ROUTE_ID': '" + allOfRouteID[i].ROUTEID +
                        "', 'EVENT_POINT': '" + allOfRouteID[i].EVENTPOINT +
                        "', 'EVENT_SEQNO': '" + allOfRouteID[i].EVENTSEQNO +
                        "', 'EVENT_FEATURE': '" + allOfRouteID[i].EVENTFEATURE +
                        "', 'BY_PASS': '" + allOfRouteID[i].BYPASSROUTE +
                        "', 'EVENT_DESC': '" + allOfRouteID[i].EVENTDESC +
                        "', 'NEXT_EVENT_POINT': '" + allOfRouteID[i].NEXTEVENTPOINT +
                        "', 'RR_EVENT_POINT': '" + allOfRouteID[i].RREVENTPOINT +
                        "', 'NOT_CHECK_FINISH': '" + allOfRouteID[i].NOTCHECKFINISH +
                        "', 'VIRTUAL_STATION': '" + allOfRouteID[i].VIRTUALSTATION +
                        "', 'EMP_NO': '" + sessionStorage.getItem("EMP_NO") +
                        "', 'IP_CLIENT': '" + sessionStorage.getItem("IP_CLIENT") + "'," +
                        "'LANGUAGE': '" + sessionStorage.getItem('LANGUAGE') + "'" +
                        "}"
                };
                await call_api(data_input)
                    .then((response1) => {
                        if (response1.Message.substring(0, 2).toUpperCase() == "OK" && response1.Code == "1") {
                            countSuccess++;
                        } else {
                            stationFail += allOfRouteID[i].EVENTPOINT + ";";
                        }
                    })
                    .catch((error) => {
                        stationFail += allOfRouteID[i].EVENTPOINT + "(ex);";
                        console.error("Error during POST request:", error);
                    });
            }
            // Show notification after save
            let total = allOfRouteID.length;
            if (countSuccess == total) {
                show_success("Message", "Save success!", false);
                reload_route_config(false, allOfRouteID[0].ROUTEID);
            }
            else if (countSuccess == 0) {
                show_error("Message", "Save error");
            }
            else {
                show_warning("Save finished",
                    "Station save success: " + countSuccess + "/" + total +
                    "\nStation save fail: " + (total - countSuccess) + "/" + total +
                    "\n" + stationFail
                );
                reload_route_config(false, allOfRouteID[0].ROUTEID);
            }
        }

    }

}

async function import_route_config(excelFile) {
    let check = true;
    const workbook = XLSX.read(await excelFile.arrayBuffer());
    const worksheet = workbook.Sheets["Sheet1"];
    const dt = XLSX.utils.sheet_to_json(worksheet);
    // Check value in excel file
    const colNames = Object.keys(dt[0]);//get column name from file Excel
    let countPass = 0, countFail = 0;
    let strRowFail = "Row Fail: ";
    const requestCol = ["ROUTEID", "EVENTPOINT", "EVENTSEQNO", "BYPASSROUTE", "NOTCHECKFINISH", "VIRTUALSTATION", "NEXTEVENTPOINT"];//array includes required column 
    if (requestCol.length > colNames.length) {//check quantity between quantity col in Excel and quantity col in array col required
        check = false;
    } else {
        for (const col of requestCol) {//compare between cols in Excel and cols in array col required
            if (colNames.includes(col)) {
                check = true;
            } else {
                check = false;
                break;
            }
        }
    }
    // If value is correct, insert each row into the database and show in html table
    if (check == true) {
        const colCheckUndefied = ["ROUTEID", "EVENTPOINT", "EVENTSEQNO", "BYPASSROUTE", "NOTCHECKFINISH", "VIRTUALSTATION", "NEXTEVENTPOINT"];
        for (let i = 0; i < dt.length; i++) {
            if (hasEmptyField(dt[i], colCheckUndefied) || isNaN(dt[i].EVENTSEQNO) || isNaN(dt[i].BYPASSROUTE)) {
                countFail++;
                strRowFail += (i + 1) + '(empty);';
            }
            else if (dt[i].ROUTEID.length > 30 || dt[i].EVENTPOINT.length > 30 || dt[i].EVENTSEQNO > 99999 || dt[i].BYPASSROUTE > 99
                || dt[i].NOTCHECKFINISH.length > 1 || dt[i].VIRTUALSTATION.length > 1 || dt[i].NEXTEVENTPOINT.length > 30) {

                countFail++;
                strRowFail += (i + 1) + '(long);';
            }
            else {
                let data_input = {
                    IN_DB: in_db,
                    IN_SP: in_sp,
                    IN_EVENT: "SAVE_STATION",
                    IN_DATA: "{'ROUTE_ID': '" + dt[i].ROUTEID +
                        "', 'EVENT_POINT': '" + dt[i].EVENTPOINT +
                        "', 'EVENT_SEQNO': '" + dt[i].EVENTSEQNO +
                        "', 'EVENT_FEATURE': '" + tranfer_underfied(dt[i].EVENTFEATURE, 20) +
                        "', 'BY_PASS': '" + dt[i].BYPASSROUTE +
                        "', 'EVENT_DESC': '" + tranfer_underfied(dt[i].EVENTDESC, 100) +
                        "', 'NEXT_EVENT_POINT': '" + dt[i].NEXTEVENTPOINT +
                        "', 'RR_EVENT_POINT': '" + tranfer_underfied(dt[i].RREVENTPOINT, 30) +
                        "', 'NOT_CHECK_FINISH': '" + dt[i].NOTCHECKFINISH +
                        "', 'VIRTUAL_STATION': '" + dt[i].VIRTUALSTATION +
                        "', 'EMP_NO': '" + sessionStorage.getItem("EMP_NO").trim() +
                        "', 'IP_CLIENT': '" + sessionStorage.getItem("IP_CLIENT").trim() + "'," +
                        "'LANGUAGE': '" + sessionStorage.getItem('LANGUAGE') + "'" +
                        "}"
                };
                await call_api(data_input)
                    .then((response) => {
                        if (response.Message.substring(0, 2).toUpperCase() == "OK" && response.Code == "1") {
                            countPass++;
                        } else {
                            countFail++;
                            strRowFail += (i + 1) + '(ex);';
                        }
                    })
                    .catch((error) => {
                        show_error("Call API Fail", error);
                        console.error("Error during POST request:", error);
                        i = 99999;
                        check = false;
                    });
            }
        }
        if (countPass == dt.length) {
            show_success("Import from Excel file Successful!", "Insert success: " + countPass + "/" + dt.length, false);
        } else {
            show_warning("Import from Excel file Finished!", "Insert success: " + countPass + "/" + dt.length + "\nInsert fail: " + countFail + "/" + dt.length + "\n" + strRowFail);
        }

        $('#input_route_id').val(dt[0].ROUTEID);
        //remove_old_add_new_table('route_config_div_table', 'route_config_table_infor');
        reload_route_config(false, dt[0].ROUTEID);
        $('#route_config_form_load').wrap('<form>').closest('form').get(0).reset();
        $('#route_config_form_load').unwrap();
    }
    else {
        show_error("Error", "Some values of file are incorrect or empty, please check excel file");
    }
}

function hasEmptyField(row, columns) {
    let status = false;
    columns.forEach(function (col) {
        if (row[col] == undefined) {//check data is null or not (true = has data null)
            status = true;
            return;
        }
    });
    return status;
}
function tranfer_underfied(undefinedString, maxLength) {
    if (undefinedString == undefined) {
        return "";
    }
    else if (undefinedString.length > maxLength) {
        return undefinedString.substring(0, maxLength - 1).trim();
    }
    else
        return undefinedString;
}

function reload_route_config(isDelete = false, routeID) {
    listEventPoint = [];
    listStationDelete = [];
    // if delete then clear flow panel and table, disabled button, reset variable    
    if (isDelete == true) {
        // Clear flow panel and table
        RemoveAllConnect();
        $('.ibox-content').css("display", "none");
        $(".panel-table").css("display", "none");

        // Reset variable
        allOfRouteID = [];
        NextId = "";
        LastId = "";
        BlocksX = 100;
        BlocksY = 120;
        NewConnect = "";
        StationX = "100px";
        StationY = "120px";
        RepairStationX = "100px";
        RepairStationY = "250px";
        $("#route_config_input_route_id").val("");

        //Disable button
        btnNewStation.disabled = true;
        btnSave.disabled = true;
        btnCopyRoute.disabled = true;
        btnDeleteRoute.disabled = true;

        let index = arrayAllRoute.indexOf(routeID);
        if (index !== -1) {
            arrayAllRoute.splice(index, 1);
        }
    }
    else {
        $("#route_config_input_route_id").val(routeID);
        let index = arrayAllRoute.indexOf(routeID);
        if (index === -1) {
            arrayAllRoute.push(routeID);
        }
        search_route_config();
    }
}

//#region Extension functions
function show_error(titile, text) {
    swal({
        title: titile,
        text: text,
        confirmButtonColor: "#EF5350",
        type: "error",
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
                    location.reload();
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
        confirmButtonColor: "#2196F3",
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

function validate_input(menuCode) {
    let input = document.getElementsByTagName('input');
    for (var i = 0; i < input.length; i++) {
        if (input[i].id.includes(menuCode)) {
            if (/[\\'"\t]/gi.test(input[i].value)) {
                input[i].value = input[i].value.replace(/[\\'"\t]/gi, '');
                show_warning("Warning", "Don't input special character");
                break;
            }
        }
    }
}
//#endregion Extension functions