var station_report_in_db = sessionStorage.getItem("DB_NAME");
var station_report_in_sp = 'AP.STATION_REPORT';
var station_report_statusRun = true;
var ip_list = [];//store ip existed
var missing_ip = [];//store new ip not existed
script_input = '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
								'<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';
$(function() { 
	$('#station_report-function-name').html(function_name);	
	station_report_search_all();
    station_report_add_suggest();
    //init class select2
    $(".select-single-tags").select2({
        tags: true
    });

    /* Start add change data-target into onClick for all rows in datatable*/
    document.addEventListener('DOMContentLoaded', changeToOnClick);

    // MutationObserver to observe changes in the DOM and apply the changeToOnClick function
    const observer = new MutationObserver((mutationsList, observer) => {
        for (let mutation of mutationsList) {
            if (mutation.type === 'childList') {
                changeToOnClick();
            }
        }
    });

    // Start observing the content element for added nodes
    observer.observe(document.getElementById('station_report_show_data'), { childList: true, subtree: true });
    /* End add change data-target into onClick for all rows in datatable*/
    
    
    //Click button search
	$('#station_report_btnSearch').click(function () {
		if($("#station_report_input_data").val().trim() == "'" || $("#station_report_input_data").val().trim() == ''){
			station_report_search_all();
		}else{		
			var ip_input = $("#station_report_input_data").val().trim();
			station_report_search_one(ip_input);
		}
		
    });

    //Click button search
    $('#station_report_btnSubmit').click(function () {
		var APP_ID = document.getElementById('station_report_cbb_app_id').value,
        LINE_NAME= document.getElementById('station_report_cbb_line_name').value,
        STATION_NAME= document.getElementById('station_report_cbb_station_name').value,
        IP= document.getElementById('station_report_cbb_ip').value,
        PORT= document.getElementById('station_report_tb_port').value,
        STATION_TYPE= document.getElementById('station_report_cbb_station_type').value,
        FLAG= document.getElementById('station_report_cbb_flag').value,
        URL_API= document.getElementById('station_report_tb_url_api').value,
        ACTION= document.getElementById('station_report_cbb_action').value;
		station_report_modify_data(APP_ID, LINE_NAME, STATION_NAME, IP, PORT, STATION_TYPE, FLAG, URL_API, ACTION);
    });

    //press enter
	$("#station_report_input_data").keypress(function (event) {//event when type enter
        var keycode = event.keycode ? event.keycode : event.which;       
        if (keycode == "13") {    
            if($("#station_report_input_data").val().trim() == "'" || $("#station_report_input_data").val().trim() == ''){
				//station_report_search_all();
			}else{		
				var ip_input = $("#station_report_input_data").val().trim();
				station_report_search_one(ip_input);
			}
        }
    });

    //change select in combobox floor
    document.getElementById("station_report_cbb_floor").addEventListener("change",function(event){
        //get value of option
        var range_ip = event.target.value;
        //
        missing_ip = station_report_get_missing_ip(ip_list,range_ip);
        //
        station_report_show_datagrid(missing_ip, '#station_report_show_data__notconfigIP', '');
    });

    
	
    

});

function station_report_search_all(){
	data_input = {
		'IN_DB': station_report_in_db,
		'IN_SP': station_report_in_sp,
		'IN_EVENT': 'SEARCH',
		'IN_DATA': "{'ACTION':'FIND_ALL'}"
	}
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dataTable = RemoveNull(response.Data);
                if (dataTable.length > 0) {  
					remove_old_add_new_table('station_report_div_table','station_report_show_data');
					show_datagrid(dataTable, '#station_report_show_data', script_input);
                    changeToOnClick(); 	                                          
                    ip_list=dataTable;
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
function station_report_add_suggest(){
	data_input = {
		'IN_DB': station_report_in_db,
		'IN_SP': station_report_in_sp,
		'IN_EVENT': 'SEARCH',
		'IN_DATA': "{'ACTION':'FIND_SUGGEST'}"
	}
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                var dt_APPID =[],
                    dt_LINENAME =[],
                    dt_STATIONNAME =[],
                    dt_IP =[],
                    dt_STATIONTYPE =[],
                    stringHTML_APPID ='',
                    stringHTML_LINENAME ='',
                    stringHTML_STATIONNAME ='',
                    stringHTML_IP ='';
                    stringHTML_STATIONTYPE ='',
                    $('#station_report_cbb_app_id').html("");
                    $('#station_report_cbb_line_name').html("");
                    $('#station_report_cbb_station_name').html("");
                    $('#station_report_cbb_ip').html("");
                    $('#station_report_cbb_station_type').html("");
                    
                for(var i = 0; i < dt.length ; i++){
                    if(dt[i].APP_ID !='' && !dt_APPID.includes(dt[i].APP_ID)){
                        dt_APPID.push(dt[i].APP_ID);
                        stringHTML_APPID +=  '<option value="' + dt[i].APP_ID + '">' + dt[i].APP_ID + '</option>';
                    }
                    if(dt[i].LINE_NAME !='' && !dt_LINENAME.includes(dt[i].LINE_NAME)){
                        dt_LINENAME.push(dt[i].LINE_NAME);
                        stringHTML_LINENAME +=  '<option value="' + dt[i].LINE_NAME + '">' + dt[i].LINE_NAME + '</option>';
                    }                    
                    if(dt[i].STATION_NAME !='' && !dt_STATIONNAME.includes(dt[i].STATION_NAME)){
                        dt_STATIONNAME.push(dt[i].STATION_NAME);
                        stringHTML_STATIONNAME +=  '<option value="' + dt[i].STATION_NAME + '">' + dt[i].STATION_NAME + '</option>';
                    }
                    if(dt[i].STATION_TYPE !='' && !dt_STATIONTYPE.includes(dt[i].STATION_TYPE)){
                        dt_STATIONTYPE.push(dt[i].STATION_TYPE);
                        stringHTML_STATIONTYPE +=  '<option value="' + dt[i].STATION_TYPE + '">' + dt[i].STATION_TYPE + '</option>';
                    }
                    if(dt[i].IP !='' && !dt_IP.includes(dt[i].IP)){
                        dt_IP.push(dt[i].IP);
                        stringHTML_IP +=  '<option value="' + dt[i].IP + '">' + dt[i].IP + '</option>';
                    }
                }
                $('#station_report_cbb_app_id').html(stringHTML_APPID);
                $('#station_report_cbb_line_name').html(stringHTML_LINENAME);
                $('#station_report_cbb_station_name').html(stringHTML_STATIONNAME);
                $('#station_report_cbb_ip').html(stringHTML_IP);
                $('#station_report_cbb_station_type').html(stringHTML_STATIONTYPE);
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
function station_report_search_one(ip_input){
	data_input = {
		'IN_DB': station_report_in_db,
		'IN_SP': station_report_in_sp,
		'IN_EVENT': 'SEARCH',
		'IN_DATA': "{'ACTION':'FIND_ONE','IP':'"+ip_input+"'}"
	}
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    show_datagrid(dt, '#station_report_show_data', script_input);	
                    changeToOnClick(); 			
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
function station_report_modify_data(APP_ID, LINE_NAME, STATION_NAME, IP, PORT, STATION_TYPE, FLAG, URL_API, ACTION){
	data_input = {
		'IN_DB': station_report_in_db,
		'IN_SP': station_report_in_sp,
		'IN_EVENT': 'MODIFY_DATA',
		'IN_DATA': "{'APP_ID':'"+APP_ID+"','LINE_NAME':'"+LINE_NAME+"'"
        +",'STATION_NAME':'"+STATION_NAME+"','IP':'"+IP+"','PORT':'"+PORT+"'"
        +",'STATION_TYPE':'"+STATION_TYPE+"','FLAG':'"+FLAG+"','URL_API':'"+URL_API+"'"
        +",'ACTION':'"+ACTION+"','EMP_NO':'"+sessionStorage.getItem("EMP_NO")+"','IP_CLIENT':'"+sessionStorage.getItem("IP_CLIENT")+"'"
        +"}"
	}
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                swal({
                    title: ACTION+ " Successfully",
                    text: response.Message,
                    confirmButtonColor: "#EF5350",
                    type: "success"
                });
                if (ACTION == 'ADD' || ACTION == 'CHANGE' ) {
                    station_report_search_one(IP);
                }else{
                    station_report_search_all();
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
function station_report_check_ping(ip_need_check){
    station_report_blockUI('station_report_li_check_'+ip_need_check);
    var cell = document.getElementById('status_of_'+ip_need_check);
    data_input = {
		'IN_EVENT': 'CHECK_PING',
		'IN_DATA': ip_need_check
	}
    cell.innerText = 'Checking';
    cell.style.color = 'orange';
    var url_api = 'https://sfc-cloud-cns.myfiinet.com/MESAPI/api/MES/CallAPI';
    station_report_call_api_check_ping(data_input,url_api)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                //PING OK
                cell.innerText = 'Already used';
                cell.style.color = 'red';
            } else {
                //PING NG
                cell.innerText = 'OK';
                cell.style.color = 'green';
            }
            station_report_UnblockUI('station_report_li_check_'+ip_need_check);
        })
        .catch(error => {
            swal({
                title: "Call API Fail",
                text: error,
                confirmButtonColor: "#EF5350",
                type: "error"
            });
            console.error('Error during POST request:', error);
            cell.innerText = 'Call API Fail';
            cell.style.color = 'red';
            station_report_UnblockUI('station_report_li_check_'+ip_need_check);
        });
}

function station_report_get_missing_ip(list_ip_existed,range_ip){//range_ip like XX.YY.ZZ. (vd: 10.220.118.)
	var missingIPs = [];
	for(var i = 10;i<254;i++){
		const currentIP_obj ={"IP":range_ip+i,"STATUS":range_ip+i,"CHECK_PING":range_ip+i};
		if(!JSON.stringify(list_ip_existed).includes(currentIP_obj.IP)){//check existed?
			missingIPs.push(currentIP_obj);
		}
	}
    //get random 10 IP
    if(missingIPs.length <= 10){
        return missingIPs;
    }else{
        var randomObj = getRandomObjects(missingIPs,10)
        return randomObj;
    }
    
}

//function get random n objects in a JSON
function getRandomObjects(array,n){
    var shuffed = array.slice(0),     
    i = array.length,
    min = i - n,
    temp,
    index;
    while(i-- > n){
        index = Math.floor((i+1)*Math.random());
        temp = shuffed[index];
        shuffed[index] = shuffed[i];
        shuffed[i] = temp;
    }  
    return shuffed.slice(min);
}

// Define the functions to be called on click
function addModal(){
    changeModalTitle("Add new station for SMO_SCADA");
    $('#station_report_cbb_action').val('ADD').trigger('change');
    const selectElement_APPID = document.getElementById('station_report_cbb_app_id');
    selectElement_APPID.disabled = false;
    const selectElement_IP = document.getElementById('station_report_cbb_ip');
    selectElement_IP.disabled = false;
    $('#station_report_cbb_app_id').val('').trigger('change');
    $('#station_report_cbb_ip').val('').trigger('change');
    $('#station_report_cbb_line_name').val('').trigger('change');
    $('#station_report_cbb_station_name').val('').trigger('change');
    $('#station_report_tb_port').val('NULL');
    $('#station_report_cbb_station_type').val('').trigger('change');
    $('#station_report_cbb_flag').val('Y').trigger('change');
    $('#station_report_tb_url_api').val('');

    $('#station_report_add_modal').modal('show');
}
function updateModal(ip) {
    changeModalTitle("Update station for SMO_SCADA");
    data_input = {
        'IN_DB': station_report_in_db,
        'IN_SP': station_report_in_sp,
        'IN_EVENT': 'SEARCH',
		'IN_DATA': "{'ACTION':'FIND_ONE','IP':'"+ip+"'}"
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dataTable = RemoveNull(response.Data);
                if(dataTable.length > 0){
                    $('#station_report_cbb_app_id').val(dataTable[0].APP_ID).trigger('change');
                    $('#station_report_cbb_ip').val(dataTable[0].IP).trigger('change');
                    $('#station_report_cbb_line_name').val(dataTable[0].LINE_NAME).trigger('change');
                    $('#station_report_cbb_station_name').val(dataTable[0].STATION_NAME).trigger('change');
                    $('#station_report_tb_port').val(dataTable[0].PORT);
                    $('#station_report_cbb_station_type').val(dataTable[0].STATION_TYPE).trigger('change');
                    $('#station_report_cbb_flag').val(dataTable[0].FLAG).trigger('change');
                    $('#station_report_tb_url_api').val(dataTable[0].URL_API);
                    $('#station_report_cbb_action').val('CHANGE').trigger('change');
                    const selectElement_appID = document.getElementById('station_report_cbb_app_id');
                    selectElement_appID.disabled = true;
                    const selectElement_ip = document.getElementById('station_report_cbb_ip');
                    selectElement_ip.disabled = true; 
                    const selectElement_lineName = document.getElementById('station_report_cbb_line_name');
                    selectElement_lineName.disabled = false;
                    const selectElement_stationName = document.getElementById('station_report_cbb_station_name');
                    selectElement_stationName.disabled = false;
                    const selectElement_port = document.getElementById('station_report_tb_port');
                    selectElement_port.disabled = false;
                    const selectElement_stationType = document.getElementById('station_report_cbb_station_type');
                    selectElement_stationType.disabled = false;                 
                    $('#station_report_add_modal').modal('show');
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
function deleteModal(ip){
    changeModalTitle("Delete station for SMO_SCADA");
    data_input = {
        'IN_DB': station_report_in_db,
        'IN_SP': station_report_in_sp,
        'IN_EVENT': 'SEARCH',
		'IN_DATA': "{'ACTION':'FIND_ONE','IP':'"+ip+"'}"
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dataTable = RemoveNull(response.Data);
                if(dataTable.length > 0){
                    $('#station_report_cbb_app_id').val(dataTable[0].APP_ID).trigger('change');
                    $('#station_report_cbb_ip').val(dataTable[0].IP).trigger('change');
                    $('#station_report_cbb_line_name').val(dataTable[0].LINE_NAME).trigger('change');
                    $('#station_report_cbb_station_name').val(dataTable[0].STATION_NAME).trigger('change');
                    $('#station_report_tb_port').val(dataTable[0].PORT);
                    $('#station_report_cbb_station_type').val(dataTable[0].STATION_TYPE).trigger('change');
                    $('#station_report_cbb_flag').val(dataTable[0].FLAG).trigger('change');
                    $('#station_report_tb_url_api').val(dataTable[0].URL_API);
                    $('#station_report_cbb_action').val('REMOVE').trigger('change');
                    const selectElement_appID = document.getElementById('station_report_cbb_app_id');
                    selectElement_appID.disabled = true;
                    const selectElement_ip = document.getElementById('station_report_cbb_ip');
                    selectElement_ip.disabled = true;
                    const selectElement_lineName = document.getElementById('station_report_cbb_line_name');
                    selectElement_lineName.disabled = true;
                    const selectElement_stationName = document.getElementById('station_report_cbb_station_name');
                    selectElement_stationName.disabled = true;
                    const selectElement_port = document.getElementById('station_report_tb_port');
                    selectElement_port.disabled = true;
                    const selectElement_stationType = document.getElementById('station_report_cbb_station_type');
                    selectElement_stationType.disabled = true;
                    $('#station_report_add_modal').modal('show');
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
// Function to change the data-target attribute to an onclick event with data-val
function changeToOnClick() {
    // Select all anchor tags with the specified data-target attribute
    const anchors = document.querySelectorAll('a[data-toggle="modal"]');
    anchors.forEach(anchor => {
        // Get the value of data-val attribute
        const dataVal = anchor.getAttribute('data-val');

        // Determine which function to call based on the original data-target attribute
        let onclickFunction;
        if (anchor.getAttribute('data-target') === '#station_report_show_data-update-modal') {
            onclickFunction = 'updateModal';
        } else if (anchor.getAttribute('data-target') === '#station_report_show_data-delete-modal') {
            onclickFunction = 'deleteModal';
        }

        // Change the data-target attribute to an onclick event with data-val
        if (onclickFunction) {
            anchor.removeAttribute('data-target');
            anchor.setAttribute('onclick', `${onclickFunction}('${dataVal}')`);
        }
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

async function station_report_call_api_check_ping(data,api) {
    const response = await fetch(api, {
      method: 'POST',
      headers: {
            'Content-Type': 'application/json'
      },
      body: JSON.stringify(data)
});
return response.json();
}

function changeModalTitle(newTitle) {
    // Get the h5 element inside the modal
    const modalTitle = document.querySelector('#station_report_add_modal .modal-title');

    // Set the new title
    if (modalTitle) {
        modalTitle.textContent = newTitle;
    }
}

//use for searc_ip_not_config modal
function station_report_show_datagrid(dt, id_table, script) {
    /*-----Begin Add thead-----*/
	thead = '<thead><tr class="bg-primary">';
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
			if (key.trim().toUpperCase() == 'CHECK_PING')
			{
				tbody += '<td>' +
							'<ul class="icons-list" style="text-align: center;">' +
								'<li id="station_report_li_check_'+val_data+'" class="text-primary-600"><a href="#" name="station_report_icon_check_ping" data-val="'+val_data+'" onclick="station_report_check_ping(\''+val_data+'\')"><i class="icon-rocket"></i></a></li>' +	                               							
							'</ul>' +
						'</td>';
			}else if (key.trim().toUpperCase() == 'STATUS')
			{
				tbody += '<td id="status_of_'+val_data+'">----</td>';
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

function station_report_blockUI(id_needBlock){
	station_report_statusRun = false;
	var loader = document.getElementById(id_needBlock);
	$(loader).block({
		message: '<i class=" icon-spinner9 spinner"></i>',
		overlayCSS: {
			backgroundColor: '#1B2024',
			opacity: 0.15,
			cursor: 'wait'
		},
		css: {
			border: 0,
			padding: 0,
			backgroundColor: 'none',
			color: '#fff'
		}
	});
}

function station_report_UnblockUI(id_needUnBlock){
	station_report_statusRun = true;
	var loader = document.getElementById(id_needUnBlock);
	var interval = setInterval(function () {
        if(station_report_statusRun === true){
            clearInterval(interval);
            $(loader).unblock();
        }
    }, 100);
}
function calculateNetworkRange(ip, subnetMask) {
    function ipToBinary(ip) {
        return ip.split('.')
            .map(octet => parseInt(octet).toString(2).padStart(8, '0'))
            .join('');
    }

    function binaryToIp(binary) {
        return binary.match(/.{1,8}/g)
            .map(byte => parseInt(byte, 2))
            .join('.');
    }

    function calculateNetworkAddress(ipBinary, maskBinary) {
        return ipBinary.split('')
            .map((bit, idx) => bit === '1' && maskBinary[idx] === '1' ? '1' : '0')
            .join('');
    }

    function calculateBroadcastAddress(networkBinary, maskBinary) {
        return networkBinary.split('')
            .map((bit, idx) => maskBinary[idx] === '0' ? '1' : bit)
            .join('');
    }

    const ipBinary = ipToBinary(ip);
    const maskBinary = ipToBinary(subnetMask);

    const networkBinary = calculateNetworkAddress(ipBinary, maskBinary);
    const broadcastBinary = calculateBroadcastAddress(networkBinary, maskBinary);

    const networkAddress = binaryToIp(networkBinary);
    const broadcastAddress = binaryToIp(broadcastBinary);

    return {
        networkAddress: networkAddress,
        broadcastAddress: broadcastAddress,
        range: `${networkAddress} - ${broadcastAddress}`
    };
}
function calculateCIDR(subnetMask) {
    function ipToBinary(ip) {
        return ip.split('.')
            .map(octet => parseInt(octet).toString(2).padStart(8, '0'))
            .join('');
    }

    const maskBinary = ipToBinary(subnetMask);
    const cidr = maskBinary.split('1').length - 1;
    
    return cidr;
}




