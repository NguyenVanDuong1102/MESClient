let in_db = 'SFCF02';
let in_sp = 'AP.TRACKING_KITTING_TO_LINE';
let input_sn = '';
let rowid, dataRowid;
let functionID;
let arrayAllSKUNO = [];
class trackingMaterialByWO {
    listID = {};

    show_error(titile, text) {
        swal({
            title: titile,
            text: text,
            confirmButtonColor: "#EF5350",
            type: "error"
        });
    }

    show_success(titile, text, reload = false) {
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
                        window.location.reload();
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

    show_warning(titile, text) {
        swal({
            title: titile,
            text: text,
            type: "warning",
            confirmButtonColor: "#2196F3"
        });
    }

    create_uuid() {
        var tempUrl = URL.createObjectURL(new Blob());
        var uuid = tempUrl.toString();
        URL.revokeObjectURL(tempUrl);
        return uuid.substr(uuid.lastIndexOf("/") + 1);
    }

    add_new_id(className) {
        let elements = document.getElementsByClassName(className);
        for (let i = 0; i < elements.length; i++) {
            let oldId = elements[i].getAttribute('id');
            let e = document.querySelectorAll('#' + oldId);
            if (e.length > 1) {
                this.show_error('Error', 'ID: "' + oldId + '" is duplicated. Please call IT to check!');
                break;
            }
            else {
                elements[i].setAttribute('id', functionID + '-' + oldId);
                this.listID[oldId] = functionID + '-' + oldId;
            }
        }
    }

    remove_old_add_new_table(divID, tableID) {
        try {
            let divChild = document.getElementById(tableID + '_wrapper');
            if( divChild != null){
                let divTable = document.getElementById(divID);
                divTable.removeChild(divChild);
        
                let newTable = document.createElement("table");
                newTable.id = tableID;
                newTable.classList.add("table", "table-bordered");
                divTable.appendChild(newTable);
            }           
        } catch (error) {
            console.error('Error in remove and add new table:', error);
        }
    }
    substringMatcher(strs) {
        return function findMatches(q, cb) {
            var matches, substringRegex;

            // an array that will be populated with substring matches
            matches = [];

            // regex used to determine if a string contains the substring `q`
            substringRegex = new RegExp(q, 'i');

            // iterate through the pool of strings and for any string that
            // contains the substring `q`, add it to the `matches` array
            $.each(strs, function (i, str) {
                if (substringRegex.test(str)) {

                    // the typeahead jQuery plugin expects suggestions to a
                    // JavaScript object, refer to typeahead docs for more info
                    matches.push({ value: str });
                }
            });

            cb(matches);
        };
    }

    showDateTime(dateTime_ID) {
        const inputElement = document.getElementById(dateTime_ID);
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');
        const seconds = String(now.getSeconds()).padStart(2, '0');

        const formattedDateTime = `${year}/${month}/${day} ${hours}:${minutes}:${seconds}`;
        inputElement.value = formattedDateTime;
    }

    getAll_suggest() {
        let data_input = {
            IN_DB: in_db,
            IN_SP: in_sp,
            IN_EVENT: "SEARCH_ALL_SUGGEST",
            IN_DATA: "{'ACTION': 'ALL_ROUTE_ID'}",
        };
        call_api(data_input)
            .then((response) => {
                if (response.Message.substring(0, 2).toUpperCase() == "OK" && response.Code == "1") {
                    var dt = RemoveNull(response.Data);
                    if (response.Data.length > 0) {
                        for (var i = 0; i < dt.length; i++) {
                            arrayAllSKUNO.push(dt[i].P_NO);  
                        }
                    } else {
                        this.show_error("Message", "No data");
                    }
                } else {
                    this.show_error("Call API Fail in SEARCH_ROUTE", response.Message);
                }
            })
            .catch((error) => {
                this.show_error("Call API Fail", error);
                console.error("Error during POST request:", error);
            });
    }

    search(skuno, wo, date_start,date_end) {
        var checkbox_time = document.getElementById(this.listID.checkbox_Time).checked?'1':'0';
        var checkbox_input = document.getElementById(this.listID.checkbox_Input).checked?'1':'0';
        let data_input = {
            'IN_DB': in_db,
            'IN_SP': in_sp,
            'IN_EVENT': 'SEARCH',
            'IN_DATA': "{'SKUNO': '" + skuno + "','WO':'" + wo + "','START_TIME':'" + date_start + "','END_TIME':'"+date_end+"','CHECKBOX_TIME':'"+checkbox_time+"','CHECKBOX_INPUT':'"+checkbox_input+"'}"
        }
        call_api(data_input)
            .then(response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                    let dt = RemoveNull(response.Data);
                    if (dt.length <= 0) {
                        dt = [{ 'MESSAGE': 'Khong tim thay du lieu!' }];
                    }
                    this.remove_old_add_new_table(this.listID.div_table, this.listID.show_data);
                    show_datagrid(dt, '#' + this.listID.show_data, '');
                    $('#' + this.listID.show_data)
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
                            destroy: true,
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
                    $('input[type=search]').attr('placeholder', 'Type to filter...');
                    $('.dataTables_length select').select2({
                        minimumResultsForSearch: Infinity,
                        width: 'auto'
                    });
                } else {
                    this.show_error("API Response Fail", response.Message);
                }
            })
            .catch(error => {
                this.show_error("Call API Fail", error);
                console.error('Error during POST request:', error);
            });
    }


}

$(function () {
    const object = new trackingMaterialByWO();   
    functionID = object.create_uuid(); 
    object.add_new_id('tracking-kit-to-line');
    $('#' + object.listID.function_name).html(function_name);

    object.getAll_suggest();
    object.showDateTime(object.listID.txtDateFrom);
    object.showDateTime(object.listID.txtDateTo);

    $('.typeahead-basic-for-skuno').typeahead(
        {
            hint: true,
            highlight: true,
            minLength: 1
        },
        {
            name: 'states',
            displayKey: 'value',
            source: object.substringMatcher(arrayAllSKUNO)
        }
    );
    

    $('#' + object.listID.txtSKUNO).on('input', function () {
        var input = $('#' + object.listID.txtSKUNO).val();
        var regex = /[^a-zA-Z0-9 .]/g;
        $('#' + object.listID.txtSKUNO).val(input.replace(regex, ''));
    });
    

    $('#' + object.listID.btnSearch).click(function () {
        var skuno = $('#' + object.listID.txtSKUNO).val();
        var wo = $('#' + object.listID.txtWO).val();
        var start_time = $('#' + object.listID.txtDateFrom).val();
        var end_time = $('#' + object.listID.txtDateTo).val();       
        object.search(skuno,wo,start_time,end_time);
    });

    object.search('', '', '','');
});