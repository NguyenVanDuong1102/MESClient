var //apiUrl = 'https://sfc-cloud-cns.myfiinet.com/MESAPI/api/MES/CallAPI',
	apiUrlSap = 'https://sfc-cloud-cns.myfiinet.com/MESAPI/api/SAP/SAPConnection',
	//apiUrl = 'http://10.220.12.86:8088/MESAPI/api/MES/CallAPI',	
	//apiUrl = 'http://10.220.15.54:8088/MESAPI/api/MES/CallAPI',
	apiUrl = 'http://localhost:8181/MESAPI/api/MES/CallAPI',
	in_db = '',
	in_sp = '',
	sp_core = '',
	data_input = '', 
	myWindow = '', 
	page = '', 
	page_split = '', 
	page_load = '', 
	ip_client = '',
	dbname = '',
	username = '',
	pwd = '',
	html = '',
	html_temp = '',
	html_menu_center = '',
	thead = '';
	tbody = '',
	time_now = '',
	time_session = '',
	menu_group = '',
	function_name = '',
	rowid = '',
	script_input = '',
	menu_active_level_1 = '',
	menu_active_level_2 = '';

function OpenWindows(url) {
    myWindow = window.open(url, "", "width=900,height=400");
}

function getUrlParameter(sParam) {
    var sPageURL = window.location.search.substring(1),
        sURLVariables = sPageURL.split('&'),
        sParameterName,
        i;
    for (i = 0; i < sURLVariables.length; i++) {
        sParameterName = sURLVariables[i].split('=');

        if (sParameterName[0] === sParam) {
            return sParameterName[1] === undefined ? true : decodeURIComponent(sParameterName[1]);
        }
    }
    return false;
};

function RemoveNull(obj) {
    var str = JSON.stringify(obj, function(key, val) {
        if (val == null) return '';
        return val;
    });
    return JSON.parse(str);
}

function toUpperCaseFirst(string) {
	let sentence = string.toLowerCase().split(" ");
	for(var i = 0; i < sentence.length; i++) {
		sentence[i] = sentence[i][0].toUpperCase() + sentence[i].slice(1);
	}
	return sentence.join(" ");
}

function show_datagrid(dt, id_table, script) {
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
								'<li class="text-primary-600"><a href="#" data-val="' + val_data + '" data-toggle="modal" data-target="' + id_table + '-update-modal"><i class="icon-pencil7"></i></a></li>' +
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

async function call_api(data) {
  	const response = await fetch(apiUrl, {
    	method: 'POST',
    	headers: {
      		'Content-Type': 'application/json'
    	},
    	body: JSON.stringify(data)
  });
  return response.json();
}

async function call_api_sap(data) {
  	const response = await fetch(apiUrlSap, {
    	method: 'POST',
    	headers: {
      		'Content-Type': 'application/json'
    	},
    	body: JSON.stringify(data)
  });
  return response.json();
}

async function call_api_new(IN_DB, IN_SP, IN_EVENT, IN_DATA) {
	data_input = {
		'IN_DB': IN_DB,
		'IN_SP': IN_SP,
		'IN_EVENT': IN_EVENT,
		'IN_DATA': IN_DATA
	}
	const response = await fetch(apiUrl, {
	  	method: 'POST',
	  	headers: {
			'Content-Type': 'application/json'
	  	},
	  	body: JSON.stringify(data_input)
	});
	return response.json();
  }

// Hàm để load dữ liệu và làm mới nội dung tab
function loadTabData(tabId, path){
	$.ajax({
		url: path,
		type: 'GET',
		dataType: 'html',
		success: function(response){
			// Cập nhật nội dung
			$(tabId).html(response);
		},
		error: function(xhr, status, error){
			console.error('Error loading tab data: ', error);
		}
	})
}