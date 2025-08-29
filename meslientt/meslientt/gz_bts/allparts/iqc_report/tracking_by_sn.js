let in_db = 'SFCF02';
let in_sp = 'AP.TRACKING_BY_SN';
let input_sn = '';
let rowid, dataRowid;
let functionID;
class trackingBySN{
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

    search(sysserialno, tr_sn){
        let data_input = {
            'IN_DB': in_db,
            'IN_SP': in_sp,
            'IN_EVENT': 'SEARCH',
            'IN_DATA': "{'SYSSERIALNO': '"+sysserialno+"', 'TR_SN': '"+tr_sn+"'}"
        }
        call_api(data_input)
            .then(response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                    let dt = RemoveNull(response.Data);
                    if (dt.length <= 0) {
                        dt = [{ 'MESSAGE': 'Khong tim thay du lieu!' }];
                    }
                    this.remove_old_add_new_table(this.listID.div_table,this.listID.show_data);                   
                    show_datagrid(dt, '#'+this.listID.show_data, '');             
                    $('#'+this.listID.show_data)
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

$(function() {  
    const object = new trackingBySN();   
    functionID = object.create_uuid(); 
    object.add_new_id('tracking-by-sn');
    $('#' + object.listID.function_name).html(function_name);

    $('#' + object.listID.txtSN).on('input',function () {
        var input = $('#' + object.listID.txtSN).val();
        var regex = /[^a-zA-Z0-9 .]/g;
        $('#' + object.listID.txtSN).val(input.replace(regex,''));
    });

    $('#' + object.listID.btnSearch).click(function (){
        var input = $('#' + object.listID.txtSN).val();
        if (input.trim() === '') {
            object.show_error('Invalid Input','Input is required.');
            return;
        }
        object.search(input, '');
    });

    //object.search('DH194652145', '');
    function getParameterByName(name) {
		var url = window.location.href;
		name = name.replace(/[\[\]]/g, '\\$&');
		var regex = new RegExp('[?&]' + name + '(=([^&#]*)|&|#|$)');
		var results = regex.exec(url);
		if (!results) return null;
		if (!results[2]) return '';
		return decodeURIComponent(results[2].replace(/\+/g, ' '));
	}
	var dataVal = getParameterByName('data-val');
    if(dataVal == ""||dataVal == null){
        return;
    }
	var values = dataVal.split(',');
	var sysserialno = values[0]; // giá trị đầu tiên
	var tr_sn = values[1]
	object.search(sysserialno, tr_sn);
});