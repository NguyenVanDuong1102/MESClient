let in_db = 'SFCF02';
let in_sp = 'AP.TRACKING_BY_PARTNO';
let input_sn = '';
let rowid, dataRowid;
let functionID;
let arrayAllKP_no = [],
    arrayAllDate_code = [],
    arrayAllMfr_code = [];
class trackingByPartno {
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
                            if(dt[i].KP_NO!=''){
                                arrayAllKP_no.push(dt[i].KP_NO);
                            }
                            if(dt[i].DATE_CODE!=''){
                                arrayAllDate_code.push(dt[i].DATE_CODE);
                            }
                            if(dt[i].MFR_CODE!=''){
                                arrayAllMfr_code.push(dt[i].MFR_CODE);
                            } 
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

    search(kp_no, date_code, mfr_code) {
        let data_input = {
            'IN_DB': in_db,
            'IN_SP': in_sp,
            'IN_EVENT': 'SEARCH',
            'IN_DATA': "{'KP_NO': '" + kp_no + "','DATE_CODE':'" + date_code + "','MFR_CODE':'" + mfr_code + "'}"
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
    const object = new trackingByPartno();   
    functionID = object.create_uuid(); 
    object.add_new_id('tracking-by-partno');
    $('#' + object.listID.function_name).html(function_name);

    object.getAll_suggest();

    $('.typeahead-basic-for-kp_no').typeahead(
        {
            hint: true,
            highlight: true,
            minLength: 1
        },
        {
            name: 'states',
            displayKey: 'value',
            source: object.substringMatcher(arrayAllKP_no)
        }
    );
    $('.typeahead-basic-for-date_code').typeahead(
        {
            hint: true,
            highlight: true,
            minLength: 1
        },
        {
            name: 'states',
            displayKey: 'value',
            source: object.substringMatcher(arrayAllDate_code)
        }
    );
    $('.typeahead-basic-for-mfr_code').typeahead(
        {
            hint: true,
            highlight: true,
            minLength: 1
        },
        {
            name: 'states',
            displayKey: 'value',
            source: object.substringMatcher(arrayAllMfr_code)
        }
    );

    $('#' + object.listID.txtKP_NO).on('input', function () {
        var input = $('#' + object.listID.txtKP_NO).val();
        var regex = /[^a-zA-Z0-9 .]/g;
        $('#' + object.listID.txtKP_NO).val(input.replace(regex, ''));
    });
    $('#' + object.listID.txtDATE_CODE).on('input', function () {
        var input = $('#' + object.listID.txtDATE_CODE).val();
        var regex = /[^a-zA-Z0-9 .]/g;
        $('#' + object.listID.txtDATE_CODE).val(input.replace(regex, ''));
    });
    $('#' + object.listID.txtMFR_CODE).on('input', function () {
        var input = $('#' + object.listID.txtMFR_CODE).val();
        var regex = /[^a-zA-Z0-9 .]/g;
        $('#' + object.listID.txtMFR_CODE).val(input.replace(regex, ''));
    });

    $('#' + object.listID.btnSearch).click(function () {
        var kp_no = $('#' + object.listID.txtKP_NO).val();
        var date_code = $('#' + object.listID.txtDATE_CODE).val();
        var mfr_code = $('#' + object.listID.txtMFR_CODE).val();
        if (kp_no.trim() === ''||(date_code.trim() === ''&& mfr_code.trim() === '')) {
            object.show_error('Invalid Input', 'Input is required.');
            return;
        }
        object.search(kp_no,date_code,mfr_code);
    });

    object.search('P488210', '20211020', 'E3');
});