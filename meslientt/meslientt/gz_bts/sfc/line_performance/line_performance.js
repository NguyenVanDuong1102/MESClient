
$(function () {
    $("#search").stop().animate({ left: '-260px' });
    $('#icon-ShowHide').removeClass('icon-minus-circle2').addClass('icon-plus-circle2');
    HideConfig();
    blnScrolled = false;
    show_data();
    setInterval(show_data, 20000);
});

var blnScrolled = true;
function ShowHide() {
    if (blnScrolled == false) {
        $("#search").stop().animate({ left: '-9px' });
        $('#icon-ShowHide').removeClass('icon-plus-circle2').addClass('icon-minus-circle2');
        blnScrolled = true;
    }
    else {
        $("#search").stop().animate({ left: '-260px' });
        $('#icon-ShowHide').removeClass('icon-minus-circle2').addClass('icon-plus-circle2');
        blnScrolled = false;
    }
}


function ShowConfig() {
    $("#Config-color").stop().animate({ left: '60px' });
}

function HideConfig() {
    $("#Config-color").stop().animate({ left: '-445px' });
}

var myWindow;
function OpenWindows(url) {
    myWindow = window.open(url, "", "width=900,height=400");
}



function show_data() {
    line_name = $("#cbLineName").val().replace(/^\s+|\s+$/g, "");
    cbSection = $("#cbSection").val().replace(/^\s+|\s+$/g, "");
    if (line_name == '') {
        return;
    }
    data_input = {
        'IN_DB': 'SFCF02',
        'IN_SP': "AP.LINE_PERFORMANCE",
        'IN_EVENT': "LINE_PERFORMANCE",
        'IN_DATA': "{'SECTION': '" + cbSection +
            "', 'LINE_NAME': '" + line_name + "'}"
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    /*-----Begin Add menu level 1-----*/
                    var html_line_performance = '';
                    $('#table').html("");
                    var greenQty = 0, yellowQty = 0, redQty = 0;

                    var lines = {};
                    dt.forEach(function (item) {
                        if (!lines[item.PRODUCTIONLINE]) {
                            lines[item.PRODUCTIONLINE] = [];
                        }
                        lines[item.PRODUCTIONLINE].push(item.EVENTNAME, item.EVENTNAME, item.SKUNO, item.WORKORDERNO, item.WORKORDERQTY, item.TOTAL_PASS, item.WIP, item.UPH, item.REAL_UPH);

                    });
                    for (var PRODUCTIONLINE in lines) {
                        var divRow = document.createElement('div')
                        divRow.className = 'menu-row';
                        var divTitle = document.createElement('div');
                        divTitle.textContent = PRODUCTIONLINE;
                        divTitle.className = 'menu-title'
                        var ul = document.createElement('ul');
                        ul.className = 'row menu_center'
                        divRow.appendChild(divTitle);
                        divRow.appendChild(ul);
                        var html_line_performance = '';
                        $.each(dt, function (i, station) {
                            if (station.PRODUCTIONLINE == PRODUCTIONLINE) {
                                if (station.PERFORMANCE >= 80) {
                                    colorStatus = "green";
                                    greenQty++;
                                }
                                else if (station.PERFORMANCE == 0) {
                                    colorStatus = "red";
                                    redQty++;
                                }
                                else {
                                    colorStatus = "yellow";
                                    yellowQty++;
                                }
                                //html_line_performance = '<li class="col-lg-2 col-sm-4"> <div class="panel" style="background-color:#4e4ef3 ; margin: 0; border-color: #767373;"> <div class="panel-body" style="color: aliceblue; padding: 10px;"> <div class="heading-elements"> '+PRODUCTIONLINE+' </div> <h3 class="no-margin">'+station.EVENTNAME+'</h3> <div class="row"><div class="col-md-2"><div style="width: 40px; height: 40px; background-color: '+colorStatus+'; border-radius: 50%;"></div></div><div class="col-md-9"><div class="text-muted text-size-small" style="color: aliceblue;">UPH: '+station.UPH+' / Actual: '+station.ACTUAL_UPH+'</div><div class="text-muted text-size-small" style="color: aliceblue;">WO: '+station.WORKORDERNO+'</div><span class="text-muted text-size-small" style="color: aliceblue;">REQUEST:'+station.WORKORDERQTY+' / WIP: '+station.WIP+'</span> <span class="text-muted text-size-small" style="color: aliceblue;">PERFORMANCE:'+station.PERFORMANCE+'%</span></div></div></div></div></li>';
                                html_line_performance = '<li class="col-lg-2 col-sm-4"> <div class="panel" style="background-color:#014c85 ; margin: 0; border-color: #767373;"> <div class="panel-body" style="color: aliceblue; padding: 10px;"> <div class="row"><div class="col-md-2" style=" margin-top: 17%"><div class="' + colorStatus + '-circle" style="width: 40px; height: 40px; background-color: ' + colorStatus + '; border-radius: 50%;"></div></div> <div class="col-md-9"><div><h3 class="no-margin">' + station.EVENTNAME + '</h3> </div><div class="text-muted text-size-small">WO: ' + station.WORKORDERNO + '</div><div class="text-muted text-size-small">UPH: ' + station.UPH + ' / Actual: ' + station.ACTUAL_UPH + '</div><div class="text-muted text-size-small" style="color:#ff9031">NG: ' + station.NG + '</div> <div class="text-muted text-size-small">PERFORMANCE: ' + station.PERFORMANCE + '% </div></div></div></div></div></li>';

                                ul.innerHTML += html_line_performance;
                            }
                        });
                        $('#table').append(divRow);
                    }
                    document.getElementById("greenQty").innerHTML = "GREEN: " + greenQty + " STATON";
                    document.getElementById("yellowQty").innerHTML = "YELLOW: " + yellowQty + " STATON";
                    document.getElementById("redQty").innerHTML = "RED: " + redQty + " STATON";
                    $("#search").stop().animate({ left: '-260px' });
                    $('#icon-ShowHide').removeClass('icon-minus-circle2').addClass('icon-plus-circle2');
                    blnScrolled = false;
                }
                else {
                    $('#table').html("");
                    swal({
                        title: "Message",
                        text: "There is no data for this production line",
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

function GetLineName( cbSection) {
    data_input = {
        'IN_DB': 'SFCF02',
        'IN_SP': "AP.LINE_PERFORMANCE",
        'IN_EVENT': "GET_LINE",
        'IN_DATA': "{ 'SECTION': '" + cbSection + "'}"

    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                var items = '';
                if (dt.length > 0) {
                    $('#cbLineName' + " option").not(':first').remove();
                    $.each(dt, function (i, item) {
                        items = "<option value='" + item.LINE_NAME + "'>" + item.LINE_NAME + "</option>";
                        $('#cbLineName').append(items);                      
                    });
                    var selectElement = document.getElementById("cbLineName");   
                    selectElement.selectedIndex  = 1;
                    show_data();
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