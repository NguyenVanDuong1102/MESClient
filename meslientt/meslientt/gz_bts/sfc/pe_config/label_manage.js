label_manage_in_db = sessionStorage.getItem("DB_NAME");
label_manage_in_sp = 'AP.LABEL_MANAGE';
const urlAPI1 = 'https://bts-sfc-cns.myfiinet.com/MESAPI/api/MES/ManageFile';//10.220.117.114
//const urlAPI1 = 'http://10.220.12.86:1541/MESAPI/api/MES/ManageFile';
const urlAPI2 = 'https://bts-cloud-mes-cns.myfiinet.com/MESAPI/api/MES/ManageFile';//10.220.7.104
const tables = {};
var tablebuttonFordel = [];
var dttracking = [];
let buttonsHtml = '';
var typeLabel = '';
var labelindex = 0;
var verifyLabel = '';
var typeCheck;
//var sopFolderPath = 'http://10.220.15.107:8088/MESAPI/UPLOAD_FILES/LABEL_MANAGE/';
var sopFolderPath = 'https://bts-cloud-mes-cns.myfiinet.com/MESAPI/UPLOAD_FILES/LABEL_MANAGE/';//10.220.7.104
$(function () {
    $('#label-manage-function-name').html(function_name);
    label_manage_search_all('');

    $('#label-manage-btnConfirmDelete').click(function () {
        console.log('ten file:' + rowid);
        label_manage_deleteFile(rowid, typeLabel, 'LABEL');
        $('#label-manage-delete_modal').modal('toggle');
    });

    $('#label-manage-btnCancelDelete').click(function () {
        $('#label-manage-delete_modal').modal('toggle');
    });

    $('#label-manage-delete-modal').on('show.bs.modal', function (event) {
        rowid = $(event.relatedTarget).data('val');

    });
    $('#label-manage-btnIsCHECK').click(function () {
        verifyLabel = 'Verify label when online! Link';
        typeCheck = 1;
        console.log('ten file:' + rowid);
        $('#label-manage-online_modal').modal('toggle');
        label_manage_onlineFile(rowid, typeLabel);
    });
    $('#label-manage-btnNotCHECK').click(function () {
        verifyLabel = 'Do not verify label when online! Link';
        typeCheck = 0;
        console.log('ten file:' + rowid);
        $('#label-manage-online_modal').modal('toggle');
        label_manage_onlineFile(rowid, typeLabel);
    });

    $('#label-manage-btnCancelOnline').click(function () {
        $('#label-manage-online_modal').modal('toggle');
    });
    $('#label-manage-confirm-online-modal').on('show.bs.modal', function (event) {
        $('#label-manage-online_modal').modal('toggle');

    });
    $('#label-manage-online-modal').on('show.bs.modal', function (event) {
        rowid = $(event.relatedTarget).data('val');

    });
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
async function check_label_status() {
    dttracking = [];
    data_input = {
        'IN_DB': label_manage_in_db,
        'IN_SP': label_manage_in_sp,
        'IN_EVENT': 'CHECK_LABEL_STATUS',
        'IN_DATA': "{'LABELNAME':'NULL'}"
    }

    await call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                dttracking = RemoveNull(response.Data);
                console.log(dttracking);
                return dttracking;

            }
        })
        .catch(error => {
            label_manage_show_error(" Call API Fail", error);
            console.error('Error during POST request:', error);
        });
}
function label_manage_blockUI() {
    label_manage_statusRun = false;
    var loader = document.getElementById('label_manage_div');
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

function label_manage_unblockUI() {
    label_manage_statusRun = true;
    var loader = document.getElementById('label_manage_div');
    var interval = setInterval(function () {
        if (label_manage_statusRun === true) {
            clearInterval(interval);
            $(loader).unblock();
        }
    }, 100);
}

async function label_manage_search_all(Folder) {
    console.log("Đường dẫn tới thư mục LABEL_MANAGE trên IIS: " + sopFolderPath + Folder);
    try {
        await check_label_status();
        const response = await fetch(sopFolderPath + Folder);
        const html = await response.text();
        const parser = new DOMParser();
        const doc = parser.parseFromString(html, 'text/html');
        const pre = doc.querySelector('pre');
        const tableName = 'table_' + Folder;
        tables[tableName] = [];

        if (Folder == '') {
            tablebuttonFordel = [];
            buttonsHtml = '';
            document.getElementById('button-container').innerHTML = '';
        }

        if (pre) {
            const lines = pre.innerHTML.split('<br>').filter(line => line.trim().length > 0);

            for (const line of lines) {
               
                const linkMatch = line.match(/<a href="([^"]+)">([^<]+)<\/a>/);
                const timeMatch = line.match(/^\s*(\d{1,2}\/\d{1,2}\/\d{2,4}\s+\d{1,2}:\d{2}(?:\s*[AP]M)?|\d{4}\/\d{1,2}\/\d{1,2}\s+\d{1,2}:\d{2})/);
                // Điều chỉnh regex để bắt kích thước file với định dạng thời gian 12 giờ và 24 giờ
                const sizeMatch = line.match(/(?:\d+\s+[AP]M\s+|\d{1,2}:\d{2}\s+)(\d+)\s*(?:&lt;dir&gt;|<a href)/);

                // const timeMatch = line.match(/^\s*(\d+\/\d+\/\d+\s+\d+:\d+\s+[AP]M)/);
                // const sizeMatch = line.match(/^\s*\d+\/\d+\/\d+\s+\d+:\d+\s+[AP]M\s+(\d+)/);
                const isDirectory = /&lt;dir&gt;/.test(line);

                let time = 'Unknown';
                if (timeMatch) {
                    time = timeMatch[0].trim();
                }
                const size = isDirectory ? 'Folder' : (sizeMatch ? sizeMatch[1] : 'Unknown');

                if (linkMatch && timeMatch && linkMatch[2].trim() !== 'web.config') {
                    if (!isDirectory && ['LAB', 'XLS', 'XLSX', 'LAB_WAIT_CONFIRM'].includes(linkMatch[2].trim().toUpperCase().split('.').pop())) {
                        let labelStatus = await label_manage_processFiles(linkMatch[2].trim());
                        if (labelStatus != 'UNTRACKING'||['XLS', 'XLSX'].includes(linkMatch[2].trim().toUpperCase().split('.').pop()))
                        {
                        tables[tableName].push({
                            NAME: linkMatch[2].trim(),
                            SIZE:size,
                            TYPE: 'File',
                            MODIFIED: time,
                            STATUS: labelStatus,
                            ACTION: linkMatch[2].trim()
                        });
                        }
                    }
                    if (isDirectory) {
                        tablebuttonFordel.push({
                            BUTTON: linkMatch[2].trim(),
                        });

                        const panelDiv = document.getElementById('label_manage_div');
                        const divTable = document.createElement('div');
                        divTable.id = linkMatch[2] + 'label-manage-div_table';
                        divTable.className = "panel-body";

                        const newTable = document.createElement("table");
                        newTable.setAttribute('id', linkMatch[2] + 'label-manage-show-data');
                        divTable.appendChild(newTable);
                        panelDiv.appendChild(divTable);

                        label_manage_search_all(linkMatch[2]);

                        buttonsHtml += `<button onclick="label_manage_show_one_table('${linkMatch[2]}')" id="${linkMatch[2]}" class="btn btn-primary">${linkMatch[2]}</button> `;
                    }
                }
            }

            if (Folder == '') {
                document.getElementById('button-container').innerHTML = buttonsHtml;
                label_manage_show_one_table('');
            }

            if (tables[tableName].length > 0 && Folder !== '') {
                const script_input = ` <script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>
                    <script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>
                    <script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>
                    <script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>
                    <script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>
                    <script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>`;

                remove_old_add_new_table(Folder + 'label-manage-div_table', Folder + 'label-manage-show-data');
                label_manage_show_datagrid(tables[tableName], '#' + Folder + 'label-manage-show-data', script_input, '#' + Folder + 'label-manage-div_table', Folder);
            }
        }
    } catch (error) {
        label_manage_show_error(" Call API Fail", error);
        console.error('Error during POST request:', error);
    }
}

function label_manage_show_one_table(button) {
    if (button == 'BOXLABEL') {
        labelindex = 0;
    }
    else if (button == 'PACKOUT') {
        labelindex = 1;
    }
    else if (button == 'SHIPPING') {
        labelindex = 2;
    }
    else if (button == 'SHIPOUT') {
        labelindex = 3;
    }
    else if (button == 'LABELPRINT') {
        labelindex = 4;
    }
    else if (button == 'BT_LABEL') {
        labelindex = 5;
    }
    else if (button == 'PD_LABEL') {
        labelindex = 6;
    }
    for (var i = 0; i < tablebuttonFordel.length; i++) {
        if (button == '') {
            if (i == 0) {
                const btn = document.getElementById(tablebuttonFordel[i].BUTTON);
                btn.style.backgroundColor = 'white';
                btn.style.color = '#2196F3';
                const table_show = document.getElementById(tablebuttonFordel[i].BUTTON + `label-manage-div_table`);
                table_show.style.display = 'block';
                typeLabel = tablebuttonFordel[i].BUTTON

            }
            else {
                const btn = document.getElementById(tablebuttonFordel[i].BUTTON);
                btn.style.backgroundColor = '#2196F3';
                btn.style.color = 'white';
                const table_show = document.getElementById(tablebuttonFordel[i].BUTTON + `label-manage-div_table`);
                table_show.style.display = 'none';
            }
        }
        else {
            if (tablebuttonFordel[i].BUTTON == button) {
                const btn = document.getElementById(button);
                btn.style.backgroundColor = 'white';
                btn.style.color = '#2196F3';
                const table_show = document.getElementById(button + `label-manage-div_table`);
                table_show.style.display = 'block';
                typeLabel = tablebuttonFordel[i].BUTTON
            }
            else {
                const btn = document.getElementById(tablebuttonFordel[i].BUTTON);
                btn.style.backgroundColor = '#2196F3';
                btn.style.color = 'white';
                const table_show = document.getElementById(tablebuttonFordel[i].BUTTON + `label-manage-div_table`);
                table_show.style.display = 'none';
            }
        }
    }
}

function label_manage_show_datagrid(dt, id_table, script, div_table, Folder) {
    /*-----Begin Add thead-----*/
    thead = ' <table id="' + id_table.substring(1) + '"    class="table datatable-basic datatable-button-init-basic table-bordered table-striped table-hover"><thead><tr class="bg-primary">';
    $.each(dt[0], function (i, dt_thead) {
        if (i.trim().toUpperCase() == 'RADIO' || i.trim().toUpperCase() == 'CHECKBOX')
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
            if (key.trim().toUpperCase() == 'ACTION') {
                tbody += '<td>' +
                    '<ul class="icons-list" style="text-align: center;">' +
                    '<li class=""><a href="#" data-val="' + val_data + '"  data-toggle="modal" data-target="#label-manage-online-modal" class="btn btn-primary" style=" color: white;"> <i class=" icon-clipboard5"></i>  Online</a></li>' +
                    '<li class=""><a href="#" data-val="' + val_data + '"  data-toggle="modal" data-target="#label-manage-delete-modal" class="btn bg-danger"  style=" color: white;"><i class="icon-trash"></i>  Delete</a></li>' +
                    '</ul>' +
                    '</td>';

            }
            else if (key.trim().toUpperCase() == 'NAME') {
                tbody += '<td><a href="' + sopFolderPath + Folder + '/' + val_data + '" target="_blank">' + val_data + '</a>  </td>';
            }
            else {
                tbody += '<td>' + val_data + '</td>';
            }
        });
        tbody += '</tr>';
    });
    tbody += '</tbody>' + script;
    /*-----End Add tbody-----*/
    $(div_table).html(thead + tbody);
    $('.table').removeClass("datatable-button-init-basic");
}

async function label_manage_uploadFile() {
    label_manage_blockUI()
    var fileInput = document.getElementById('fileInput');
    var file = fileInput.files[0];

    var crc322 = '';

    if (!file) {
        label_manage_show_warning("Error", " Please select a file to upload.")
        return;
    }
    const extension = file.name.substring(file.name.lastIndexOf('.')).toUpperCase();
    var table_name = 'table_' + typeLabel;

    if (extension !== ".LAB") {
        if (typeLabel == 'SHIPPING') {
            if (extension !== ".XLS" && extension !== ".XLSX") {
                label_manage_show_warning("Error", "The name of the file is not .lab or .xls or .xlsx")
                return;
            }
        } else {
            label_manage_show_warning("Error", "The name of the file is not .lab")
            return;
        }
    }


    for (let i = 0; i < tables[table_name].length; i++) {
        const element = tables[table_name][i];

        if (element.NAME === file.name) {
            if (confirm(`The label '${file.name}' already exists in '${file.name}',\ndo you want to replace?`)) {
                const fileNameWithoutExtension = file.name.substring(0, file.name.lastIndexOf('.'));
                const newName = `${fileNameWithoutExtension}.${sessionStorage.getItem("EMP_NO")}${new Date().toISOString().replace(/[-:T]/g, '').slice(0, 12)}.bak`;
                await label_manage_calculateCRC32(file).then(async crc32Value => {
                    console.log(crc32Value);
                    if (crc32Value === 0) {
                        label_manage_show_warning("Error", 'Label checksum error. Please check the file and try again.');
                        return;
                    } else {
                        crc322 = crc32Value;

                    }
                }).catch(error => {
                    label_manage_show_error(" Call API Fail", error);
                });
                const isValid = await label_manage_checkmd5(file.name, crc322);
                console.log(isValid);
                if (!isValid) {
                    label_manage_show_warning("Error", 'This label dup md5 with other label\nPlease modify and upload again');
                    return;
                }
                await label_manage_renameFile(typeLabel, file.name, newName);
            }
            else {
                label_manage_unblockUI();
                return;
            }
        }
        if (element.NAME === (file.name + "_WAIT_CONFIRM")) {
            if (confirm(`The label '${file.name}' already exists in '${file.name}',\ndo you want to replace?`)) {
                await label_manage_calculateCRC32(file).then(async crc32Value => {
                    console.log(crc32Value);
                    if (crc32Value === 0) {
                        label_manage_show_warning("Error", 'Label checksum error. Please check the file and try again.');
                        return;
                    } else {
                        crc322 = crc32Value;

                    }
                }).catch(error => {
                    label_manage_show_error(" Call API Fail", error);
                });
                const isValid = await label_manage_checkmd5(file.name, crc322);
                console.log(isValid);
                if (!isValid) {
                    label_manage_show_warning("Error", 'This label dup md5 with other label\nPlease modify and upload again');
                    return;
                }
                await label_manage_deleteFile(file.name + '_WAIT_CONFIRM', typeLabel, 'FILE');
            }
            else {
                label_manage_unblockUI();
                return;
            }
        }
    }
    await label_manage_calculateCRC32(file).then(async crc32Value => {
        console.log(crc32Value);
        if (crc32Value === 0) {
            label_manage_show_warning("Error", 'Label checksum error. Please check the file and try again.');
            return;
        } else {
            crc322 = crc32Value;

        }
    }).catch(error => {
        label_manage_show_error(" Call API Fail", error);
    });
    const isValid = await label_manage_checkmd5(file.name, crc322);
    console.log(isValid);
    if (!isValid) {
        label_manage_show_warning("Error", 'This label dup md5 with other label\nPlease modify and upload again');
        return;
    }

    if (extension == '.LAB') {
        labelName = file.name + "_WAIT_CONFIRM";
    }
    else {
        labelName = file.name;
    }
    const data_input_file = {
        'IN_EVENT': 'UPLOAD',
        'IN_PATH_FILE': 'LABEL_MANAGE/' + typeLabel + '/' + labelName
    };
    const formData = new FormData();
    formData.append('file', document.getElementById('fileInput').files[0]);
    formData.append('DATA_INPUT', JSON.stringify(data_input_file));

   await call_api_file(formData, urlAPI1)
        .then(async response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') { 
                if (extension == '.LAB') {
                    const data_input_file = {
                        'IN_EVENT': 'CHECK_FILE',
                        'IN_PATH_FILE': 'LABEL_MANAGE/' + typeLabel + '/' + labelName,
                    };
                    console.log(data_input_file);
                    call_api_file(data_input_file, urlAPI1)
                        .then(async response => {
                            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                                const doc = response.Data;
                                console.log(doc);
                                var Varname = "";
                                var Varvalue = "";
                                var FomulaName = "";
                                var FomulaExps = "";
                                var FomulaValue = "";
                                var Barcode_name = "";
                                var Barcode_printable = "";
                                var Barcode_left = "";
                                var Barcode_top = "";
                                var Barcode_var = "";
                                var Barcode_bar = "";
                                var Barcode_data = "";
                                var Barcode_data1 = "";
                                var Text_name = "";
                                var Text_left = "";
                                var Text_top = "";
                                var Text_var = "";
                                var Text_data = "";
                                var Text_data1 = "";

                                // Hiển thị FormVariables

                                doc.FormVariables.forEach(item => {
                                    Varname += item.Name + ',';
                                    Varvalue += item.Value + ',';
                                });

                                doc.FreeVariables.forEach(item => {
                                    Varname += item.Name + ',';
                                    Varvalue += item.Value + ',';
                                });
                                // Hiển thị Formulas
                                doc.Formulas.forEach(item => {

                                    FomulaName += item.Name + ',';
                                    FomulaExps += item.Expression.toString() + ',';
                                    FomulaValue += item.Value + ',';
                                });
                                // Hiển thị Barcodes
                                doc.Barcodes.forEach(item => {
                                    if (item.Name != null) {
                                        Barcode_name += item.Name + ',';
                                        Barcode_left += item.Left + ',';
                                        Barcode_top += item.Top + ',';
                                        Barcode_var += item.VariableName + ',';
                                        Barcode_bar += item.Symbology.replace("lppx", "").trim() + ',';
                                        Barcode_data += item.Value + ',';
                                        Barcode_data1 += item.Symbology.replace("lppx", "").trim() + ',';
                                        Barcode_printable += item.Printable + ',';
                                    }
                                })
                                // Hiển thị Texts
                                doc.Texts.forEach(item => {
                                    if (item.Name != null) {
                                        Text_name += item.Name + ',';
                                        Text_left += item.Left + ',';
                                        Text_top += item.Top + ',';
                                        Text_var += item.VariableName + ',';
                                        Text_data += item.Value + ',';
                                        Text_data1 += item.Data1 + ',';
                                    }
                                });
                                if (Text_data.includes('\n') || Text_data.includes('\r')) {
                                    label_manage_show_error("Error","Please check text_data in label file again");
                                    console.error('Error during POST request:', "Please check text_data in label file again");
                                    return;
                                }                                
                                data_input = {
                                    'IN_DB': label_manage_in_db,
                                    'IN_SP': label_manage_in_sp,
                                    'IN_EVENT': 'UPLOAD',
                                    'IN_DATA': "{'LABELNAME':'" + file.name + "'" +
                                        ",'LABELINDEX':'" + labelindex + "'" +
                                        ",'MD5':'" + crc322 + "'" +
                                        ",'VARNAME':'" + Varname.replace(/,,/g, ',null,') + "'" +
                                        ",'VARVALUE':'" + Varvalue.replace(/,,/g, ',null,') + "'" +
                                        ",'FOMULANAME':'" + FomulaName.replace(/,,/g, ',null,') + "'" +
                                        ",'FOMULAEXPS':'" + (FomulaExps.replace(/,,/g, ',null,')).replace(/\n/g, ' Chr (10) ' ) + "'" +
                                        ",'FOMULAVALUE':'" + (FomulaValue.replace(/,,/g, ',null,')).replace(/\n/g, ' Chr (10) ') + "'" +
                                        ",'BARCODE_NAME':'" + Barcode_name.replace(/,,/g, ',null,') + "'" +
                                        ",'BARCODE_LEFT':'" + Barcode_left.replace(/,,/g, ',null,') + "'" +
                                        ",'BARCODE_TOP':'" + Barcode_top.replace(/,,/g, ',null,') + "'" +
                                        ",'BARCODE_VAR':'" + Barcode_var.replace(/,,/g, ',null,') + "'" +
                                        ",'BARCODE_BAR':'" + Barcode_bar.replace(/,,/g, ',null,') + "'" +
                                        ",'BARCODE_DATA':'" + (Barcode_data.replace(/,,/g, ',null,')).replace(/\n/g,  ' Chr (10) ' ) + "'" +
                                        ",'BARCODE_DATA1':'" + Barcode_data1.replace(/,,/g, ',null,') + "'" +
                                        ",'BARCODE_PRINTTABLE':'" + Barcode_printable.replace(/,,/g, ',null,') + "'" +
                                        ",'TEXT_NAME':'" + Text_name.replace(/,,/g, ',null,') + "'" +
                                        ",'TEXT_LEFT':'" + Text_left.replace(/,,/g, ',null,') + "'" +
                                        ",'TEXT_TOP':'" + Text_top.replace(/,,/g, ',null,') + "'" +
                                        ",'TEXT_VAR':'" + Text_var.replace(/,,/g, ',null,') + "'" +
                                        ",'TEXT_DATA':'" + Text_data.replace(/,,/g, ',null,')+ "'" +
                                        ",'LASTEDITBY':'" + sessionStorage.getItem("EMP_NO") + "'" +
                                        ",'IP_CLIENT': '" + sessionStorage.getItem("IP_CLIENT").trim() + "'" +
                                        ",'ACTION_DESC':'UPLOAD=>" + urlAPI1 + "LABEL_MANAGE/" + typeLabel + "/" + file.name + "'" +
                                        ",'TEXT_DATA1':'" + Text_data1.replace(/,,/g, ',null,') + "'	}"
                                }
                                console.log(data_input);
                                await call_api(data_input)
                                    .then(response => {
                                        if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                                            label_manage_show_success('Message', "Add successful!");
                                            label_manage_sendMail(file.name, 'UPLOAD');
                                        } else {
                                            label_manage_show_error(" Call API Fail", response.Message);
                                            console.error('Error during POST request:', response.Message);
                                        }
                                    })
                                    .catch(error => {
                                        label_manage_show_error(" Call API Fail", error);
                                        console.error('Error during POST request:', error);
                                    });

                            } else {
                                label_manage_show_error(" Call API Fail", response.Message);
                                console.error('Error during POST request:', response.Message);
                            }
                        })
                        .catch(error => {
                            label_manage_show_error(" Call API Fail", error);
                            console.error('Error during POST request:', error);
                        });
                }
                else {
                    label_manage_show_success('Message', "Add successful!");
                    await label_manage_sendMail(file.name, 'UPLOAD');
                }

            } else {
                label_manage_show_error(" Call API Fail", response.Message);
                console.error('Error during POST request:', response.Message);
            }
        })
        .catch(error => {
            label_manage_show_error(" Call API Fail", error);
            console.error('Error during POST request:', error);

        });

      call_api_file( formData, urlAPI2)
          .then(response => {
              if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                
                 console.log("Add successful! api2" );
  
              } else {
                  label_manage_show_error(" Call API Fail", response.Message);
  
              }
          })
          .catch(error => {
              label_manage_show_error(" Call API Fail", error);
          });
    return false;
}

async function label_manage_onlineFile(filename, typeLabel) {
    label_manage_blockUI()
    if (!filename.includes("_WAIT_CONFIRM")) {
        label_manage_show_error(" Message", "Label " + filename + " is online");
        return;
    }

    const labelName = filename.replace('_WAIT_CONFIRM', '');
    data_input = {
        'IN_DB': label_manage_in_db,
        'IN_SP': label_manage_in_sp,
        'IN_EVENT': 'CHECK_LABEL_ONLINE',
        'IN_DATA': "{'LABELNAME':'" + labelName + "'" +
            ",'TYPECHECK':'" + typeCheck + "'" +
            ",'IN_EVENT':'CHECK'" +
            ",'LABELINDEX':'" + labelindex + "'" +
            ",'LASTEDITBY':'" + sessionStorage.getItem("EMP_NO") + "'" +
            ",'IP_CLIENT': '" + sessionStorage.getItem("IP_CLIENT").trim() + "'" +
            ",'ACTION_DESC':'ONLINE LABEL=> " + verifyLabel + "LABEL_MANAGE/" + typeLabel + "/" + filename.replace(/_WAIT_CONFIRM/g, '') + "'" +
            ",'LANGUAGE': '" + sessionStorage.getItem("LANGUAGE").trim() + "'}"
    }
    console.log(data_input);
    call_api(data_input)
        .then(async response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                console.log(response.Data);
                var labelConfig = RemoveNull(response.Data);
                if (typeCheck == 0) {
                    label_manage_renameFile(typeLabel, filename, labelName);
                    await label_manage_sendMail(labelName, 'ONLINE');
                    label_manage_show_success('Message', "Online successful!");
                }
                else {
                    const data_input_file = {
                        'IN_EVENT': 'CHECK_FILE',
                        'IN_PATH_FILE': 'LABEL_MANAGE/' + typeLabel + '/' + filename,
                    };
                    console.log(data_input_file);
                    call_api_file(data_input_file, urlAPI1)
                        .then(async response => {
                            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                                console.log(response.Data);
                                const labelReality = response.Data;
                                await labelConfig.forEach(element => {

                                    if (element.FLAG == 'TYPE' && element.VAR_NAME.substring(0, 2).toUpperCase() == 'BA') {
                                        var dem = 0;
                                        labelReality.Barcodes.forEach(item => {
                                            if (item.Name != null && item.Name == element.VAR_NAME && element.WEB == item.Symbology.replace("lppx", "").trim()) {
                                                dem++;
                                            }
                                        })
                                        if (dem == 0) {
                                            label_manage_show_error("Message", "Label file not have type Barcodes [" + element.VAR_NAME + "].Please check label !");
                                            return;
                                        }
                                    }
                                    if (element.FLAG == 'LENGHT' && element.VAR_NAME.substring(0, 2).toUpperCase() == 'BA') {
                                        var dem = 0;
                                        labelReality.Barcodes.forEach(item => {
                                            if (item.Name != null && item.Name == element.VAR_NAME && element.WEB == item.Value.Length) {
                                                dem++;
                                            }
                                        })
                                        if (dem == 0) {
                                            label_manage_show_error("Message", "Label file not have type Barcodes  [" + element.VAR_NAME + "].Please check label !");
                                            return;
                                        }
                                    }
                                    if (element.FLAG == 'FIXED' && element.VAR_NAME.substring(0, 1).toUpperCase() == 'T') {
                                        var dem = 0;
                                        labelReality.Texts.forEach(item => {
                                            if (item.Name != null && item.Name == element.VAR_NAME && element.WEB == item.Value) {
                                                dem++;
                                            }
                                        })
                                        if (dem == 0) {
                                            label_manage_show_error("Message", "Label file not have text  [" + element.VAR_NAME + "].Please check label !");
                                            return;
                                        }
                                    }
                                    if (element.FLAG == 'PREFIX' && element.VAR_NAME.substring(0, 1).toUpperCase() == 'T') {
                                        var dem = 0;
                                        labelReality.Texts.forEach(item => {
                                            if (item.Name != null && item.Name == element.VAR_NAME && element.WEB == item.Value) {
                                                dem++;
                                            }
                                        })
                                        labelReality.Barcodes.forEach(item => {
                                            if (item.Name != null && item.Name == element.VAR_NAME && element.WEB == item.Value) {
                                                dem++;
                                            }
                                        })
                                        if (dem == 0) {
                                            label_manage_show_error("Message", "Label file not have prefix  [" + element.VAR_NAME + "].Please check label !");
                                            return;
                                        }
                                    }
                                    if (element.FLAG == 'TYPE' && element.VAR_NAME.substring(0, 1).toUpperCase() == 'T') {
                                        var dem = 0;
                                        labelReality.Texts.forEach(item => {
                                            if (item.Name != null && item.Name == element.VAR_NAME && element.WEB == item.Data1) {
                                                dem++;
                                            }
                                        })
                                        if (dem == 0) {
                                            label_manage_show_error("Message", "Label file not have font text [" + element.VAR_NAME + ": " + element.WEB + "].Please check label !");
                                            return;
                                        }
                                    }
                                    const existsBar = labelReality.Barcodes.some(item => item.Name === element.VAR_NAME);
                                    const existsText = labelReality.Texts.some(item => item.Name === element.VAR_NAME);
                                    if (!existsText && !existsBar) {
                                        label_manage_show_error("Message", "PQE hasn't finished checking the label yet: " + element.VAR_NAME);
                                        return;
                                    }
                                });

                                data_input = {
                                    'IN_DB': label_manage_in_db,
                                    'IN_SP': label_manage_in_sp,
                                    'IN_EVENT': 'CHECK_LABEL_ONLINE',
                                    'IN_DATA': "{'LABELNAME':'" + labelName + "'" +
                                        ",'TYPECHECK':'" + typeCheck + "'" +
                                        ",'IN_EVENT':'ONLINE'" +
                                        ",'LABELINDEX':'" + labelindex + "'" +
                                        ",'LASTEDITBY':'" + sessionStorage.getItem("EMP_NO") + "'" +
                                        ",'IP_CLIENT': '" + sessionStorage.getItem("IP_CLIENT").trim() + "'" +
                                        ",'ACTION_DESC':'ONLINE LABEL=> " + verifyLabel + "LABEL_MANAGE/" + typeLabel + "/" + filename.replace(/_WAIT_CONFIRM/g, '') + "'}"
                                }
                                console.log(data_input);
                                call_api(data_input).then(async response => {
                                    if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                                        console.log(response.Message);
                                        label_manage_renameFile(typeLabel, filename, labelName);
                                        label_manage_sendMail(labelName, 'ONLINE');
                                        label_manage_show_success('Message', "Online successful!");
                                    }
                                    else {
                                        label_manage_show_error(" Call API Fail", response.Message);
                                        console.error('Error during POST request:', response.Message);
                                    }
                                }).catch(error => {
                                    label_manage_show_error(" Call API Fail", error);
                                    console.error('Error during POST request:', error);
                                });

                            } else {
                                label_manage_show_error(" Call API Fail", response.Message);
                                console.error('Error during POST request:', response.Message);
                            }
                        })
                        .catch(error => {
                            label_manage_show_error(" Call API Fail", error);
                            console.error('Error during POST request:', error);
                        });
                }
            }
            else {
                label_manage_show_error("MESSAGE", response.Message);
            }
        })
        .catch(error => {
            label_manage_show_error(" Call API Fail", error);
            console.error('Error during POST request:', error);
        });
}
async function label_manage_renameFile(typeLabel, filenameOLD, labelNameNEW) {
    const data_input_file = {
        'IN_EVENT': 'RENAME',  // hoặc 'DELETE'
        'IN_PATH_FILE': 'LABEL_MANAGE/' + typeLabel + '/' + filenameOLD,
        'FILE_NAME_NEW': labelNameNEW
    };

    call_api_file(data_input_file, urlAPI1)
        .then(async response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                console.log('Rename success!');
            } else {
                label_manage_show_error(" Call API Fail", response.Message);
                console.error('Error during POST request:', response.Message);
            }
        })
        .catch(error => {
            label_manage_show_error(" Call API Fail", error);
            console.error('Error during POST request:', error);
        });
    call_api_file( data_input_file, urlAPI2)
    .then(async response => {
        if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
            console.log('Rename success! api2');

        } else {
            label_manage_show_error(" Call API Fail", response.Message);
            console.error('Error during POST request:', response.Message);

        }
    })
    .catch(error => {
        label_manage_show_error(" Call API Fail", error);
        console.error('Error during POST request:', error);
    });
}
async function label_manage_deleteFile(filename, typeLabel, typedelete) {
    label_manage_blockUI()
    const data_input_file = {
        'IN_EVENT': 'DELETE',
        'IN_PATH_FILE': 'LABEL_MANAGE/' + typeLabel + '/' + filename
    };

    await call_api_file(data_input_file, urlAPI1)
        .then(async response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                if (typedelete == 'FILE') {          
                    return;
                }
                else {
                    var labelStatus = ""
                    if (filename.includes("_WAIT_CONFIRM")) {
                        labelStatus = 'WAIT_CONFIRM';
                    }
                    data_input = {
                        'IN_DB': label_manage_in_db,
                        'IN_SP': label_manage_in_sp,
                        'IN_EVENT': 'DELETE',
                        'IN_DATA': "{'LABELNAME':'" + filename.replace(/_WAIT_CONFIRM/g, '') + "'" +
                            ",'LABELINDEX':'" + labelindex + "'" +
                            ",'LASTEDITBY':'" + sessionStorage.getItem("EMP_NO") + "'" +
                            ",'IP_CLIENT': '" + sessionStorage.getItem("IP_CLIENT").trim() + "'" +
                            ",'ACTION_DESC':'DELETE=>" + urlAPI1 + "LABEL_MANAGE/" + typeLabel + "/" + filename.replace(/_WAIT_CONFIRM/g, '') + "'" +
                            ",'LABELSTATUS':'" + labelStatus + "'	}"
                    }
                    await call_api(data_input)
                        .then(response => {
                            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                                label_manage_show_success('Message', "DELETE successful!");
                            } else {
                                swal({
                                    title: "Call API Fail",
                                    text: response.Message,
                                    confirmButtonColor: "#EF5350",
                                    type: "error"
                                });
                                console.error('Error during POST request:', response.Message);
                            }
                        })
                        .catch(error => {
                            label_manage_show_error(" Call API Fail", error);
                            console.error('Error during POST request:', error);
                        });
                }
            } else {
                label_manage_show_error(" Call API Fail", response.Message);
                console.error('Error during POST request:', response.Message);
            }

        })
        .catch(error => {
            label_manage_show_error(" Call API Fail", error);
            console.error('Error during POST request:', error);
        });

    call_api_file(data_input_file,urlAPI2)
         .then(response => {
 
             if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                console.log("DELETE successful!");
 
             } else {
                 label_manage_show_error(" Call API Fail", response.Message);
                 console.error('Error during POST request:', response.Message);
             }
         })
         .catch(error => {
             label_manage_show_error(" Call API Fail", error);
             console.error('Error during POST request:', error);
         });

}

async function call_api_file(data, urlAPIFile) {
    if (data instanceof FormData) {
        const response = await fetch(urlAPIFile, {
            method: 'POST',
            body: data
        });
        return response.json();
    }
    else {
        const response = await fetch(urlAPIFile, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });
        return response.json();
    }
}

async function label_manage_calculateCRC32(file) {
    const crctab = new Uint32Array([
        0x00000000, 0x77073096, 0xee0e612c, 0x990951ba, 0x076dc419,
        0x706af48f, 0xe963a535, 0x9e6495a3, 0x0edb8832, 0x79dcb8a4,
        0xe0d5e91e, 0x97d2d988, 0x09b64c2b, 0x7eb17cbd, 0xe7b82d07,
        0x90bf1d91, 0x1db71064, 0x6ab020f2, 0xf3b97148, 0x84be41de,
        0x1adad47d, 0x6ddde4eb, 0xf4d4b551, 0x83d385c7, 0x136c9856,
        0x646ba8c0, 0xfd62f97a, 0x8a65c9ec, 0x14015c4f, 0x63066cd9,
        0xfa0f3d63, 0x8d080df5, 0x3b6e20c8, 0x4c69105e, 0xd56041e4,
        0xa2677172, 0x3c03e4d1, 0x4b04d447, 0xd20d85fd, 0xa50ab56b,
        0x35b5a8fa, 0x42b2986c, 0xdbbbc9d6, 0xacbcf940, 0x32d86ce3,
        0x45df5c75, 0xdcd60dcf, 0xabd13d59, 0x26d930ac, 0x51de003a,
        0xc8d75180, 0xbfd06116, 0x21b4f4b5, 0x56b3c423, 0xcfba9599,
        0xb8bda50f, 0x2802b89e, 0x5f058808, 0xc60cd9b2, 0xb10be924,
        0x2f6f7c87, 0x58684c11, 0xc1611dab, 0xb6662d3d, 0x76dc4190,
        0x01db7106, 0x98d220bc, 0xefd5102a, 0x71b18589, 0x06b6b51f,
        0x9fbfe4a5, 0xe8b8d433, 0x7807c9a2, 0x0f00f934, 0x9609a88e,
        0xe10e9818, 0x7f6a0dbb, 0x086d3d2d, 0x91646c97, 0xe6635c01,
        0x6b6b51f4, 0x1c6c6162, 0x856530d8, 0xf262004e, 0x6c0695ed,
        0x1b01a57b, 0x8208f4c1, 0xf50fc457, 0x65b0d9c6, 0x12b7e950,
        0x8bbeb8ea, 0xfcb9887c, 0x62dd1ddf, 0x15da2d49, 0x8cd37cf3,
        0xfbd44c65, 0x4db26158, 0x3ab551ce, 0xa3bc0074, 0xd4bb30e2,
        0x4adfa541, 0x3dd895d7, 0xa4d1c46d, 0xd3d6f4fb, 0x4369e96a,
        0x346ed9fc, 0xad678846, 0xda60b8d0, 0x44042d73, 0x33031de5,
        0xaa0a4c5f, 0xdd0d7cc9, 0x5005713c, 0x270241aa, 0xbe0b1010,
        0xc90c2086, 0x5768b525, 0x206f85b3, 0xb966d409, 0xce61e49f,
        0x5edef90e, 0x29d9c998, 0xb0d09822, 0xc7d7a8b4, 0x59b33d17,
        0x2eb40d81, 0xb7bd5c3b, 0xc0ba6cad, 0xedb88320, 0x9abfb3b6,
        0x03b6e20c, 0x74b1d29a, 0xead54739, 0x9dd277af, 0x04db2615,
        0x73dc1683, 0xe3630b12, 0x94643b84, 0x0d6d6a3e, 0x7a6a5aa8,
        0xe40ecf0b, 0x9309ff9d, 0x0a00ae27, 0x7d079eb1, 0xf00f9344,
        0x8708a3d2, 0x1e01f268, 0x6906c2fe, 0xf762575d, 0x806567cb,
        0x196c3671, 0x6e6b06e7, 0xfed41b76, 0x89d32be0, 0x10da7a5a,
        0x67dd4acc, 0xf9b9df6f, 0x8ebeeff9, 0x17b7be43, 0x60b08ed5,
        0xd6d6a3e8, 0xa1d1937e, 0x38d8c2c4, 0x4fdff252, 0xd1bb67f1,
        0xa6bc5767, 0x3fb506dd, 0x48b2364b, 0xd80d2bda, 0xaf0a1b4c,
        0x36034af6, 0x41047a60, 0xdf60efc3, 0xa867df55, 0x316e8eef,
        0x4669be79, 0xcb61b38c, 0xbc66831a, 0x256fd2a0, 0x5268e236,
        0xcc0c7795, 0xbb0b4703, 0x220216b9, 0x5505262f, 0xc5ba3bbe,
        0xb2bd0b28, 0x2bb45a92, 0x5cb36a04, 0xc2d7ffa7, 0xb5d0cf31,
        0x2cd99e8b, 0x5bdeae1d, 0x9b64c2b0, 0xec63f226, 0x756aa39c,
        0x026d930a, 0x9c0906a9, 0xeb0e363f, 0x72076785, 0x05005713,
        0x95bf4a82, 0xe2b87a14, 0x7bb12bae, 0x0cb61b38, 0x92d28e9b,
        0xe5d5be0d, 0x7cdcefb7, 0x0bdbdf21, 0x86d3d2d4, 0xf1d4e242,
        0x68ddb3f8, 0x1fda836e, 0x81be16cd, 0xf6b9265b, 0x6fb077e1,
        0x18b74777, 0x88085ae6, 0xff0f6a70, 0x66063bca, 0x11010b5c,
        0x8f659eff, 0xf862ae69, 0x616bffd3, 0x166ccf45, 0xa00ae278,
        0xd70dd2ee, 0x4e048354, 0x3903b3c2, 0xa7672661, 0xd06016f7,
        0x4969474d, 0x3e6e77db, 0xaed16a4a, 0xd9d65adc, 0x40df0b66,
        0x37d83bf0, 0xa9bcae53, 0xdebb9ec5, 0x47b2cf7f, 0x30b5ffe9,
        0xbdbdf21c, 0xcabac28a, 0x53b39330, 0x24b4a3a6, 0xbad03605,
        0xcdd70693, 0x54de5729, 0x23d967bf, 0xb3667a2e, 0xc4614ab8,
        0x5d681b02, 0x2a6f2b94, 0xb40bbe37, 0xc30c8ea1, 0x5a05df1b,
        0x2d02ef8d
    ]);

    const buffer = await file.arrayBuffer();
    const data = new Uint8Array(buffer);
    let crc = 0xffffffff;

    for (let i = 0; i < data.length; i++) {
        const byte = data[i];
        const tableIndex = (crc ^ byte) & 0xff;
        crc = (crc >>> 8) ^ crctab[tableIndex];
    }

    crc ^= 0xffffffff;
    const decimalValue = crc >>> 0; // convert to unsigned decimal
    return decimalValue;
}

async function label_manage_processFiles(files) {
    // Process files with _WAIT_CONFIRM
    let labelStatus = '';
    if (files.includes('_WAIT_CONFIRM')) {
        const labelName = files.replace('_WAIT_CONFIRM', '');
        var dem = 0;
        await dttracking.forEach(element => {
            if (element.LABEL_NAME.toString().toUpperCase() == labelName.toString().toUpperCase()) {
                dem++;
                if (element.STATUS1 === '2') {
                    labelStatus = 'REJECT';
                } else if (element.SFIS === '1' && element.IPQC === '1' && element.PD === '1' && element.DATA3 === '1') {
                    labelStatus = 'WAITTING ONLINE';
                } else {
                    labelStatus = 'CHECKING';
                }
            }
        });
        if (dem == 0) {
            labelStatus = 'UNTRACKING';
        }
    }
    else if (['LAB','XLS', 'XLSX'].includes(files.toUpperCase().split('.').pop())) {
        var dem = 0;
        await dttracking.forEach(element => {
            if (element.LABEL_NAME.toString().toUpperCase() == files.toString().toUpperCase()) {
                dem++;
                if (element.STATUS1 === '1') {
                    labelStatus = 'ONLINE';
                }
                else {
                    labelStatus = "UNTRACKING";
                }
            }
        });
        if (dem == 0) {
            labelStatus = 'UNTRACKING';
        }
    }
   
    return labelStatus;
}

function label_manage_sendMail(filename, typeMail) {
    data_input = {
        'IN_DB': label_manage_in_db,
        'IN_SP': label_manage_in_sp,
        'IN_EVENT': 'SEND_MAIL',
        'IN_DATA': "{'LABEL_NAME' : '" + filename + "'" +
            ",'TYPE_MAIL' : '" + typeMail + "'}"
    }
    //remove_old_add_new_table('whs_inventory_div_table','whs_inventory_show_data');
    console.log(data_input);
    call_api(data_input)
        .then(response => {
            console.log(response.Message);
            if (response.Message.substring(0, 2).toUpperCase() == 'OK') {
            }
        })
        .catch(error => {
            label_manage_show_error(" Call API Fail", error);
            console.error('Error during POST request:', error);
        });
}

async function label_manage_checkmd5(filename, crc322) {
    var status = '';
    data_input = {
        'IN_DB': label_manage_in_db,
        'IN_SP': label_manage_in_sp,
        'IN_EVENT': 'CHECK_MD5',
        'IN_DATA': "{'LABEL_NAME' : '" + filename + "'" +
            ",'MD5':'" + crc322 + "'}"
    }
    console.log(data_input);
    await call_api(data_input)
        .then(response => {
            console.log(response.Message);
            if (response.Message.substring(0, 2).toUpperCase() == 'OK') {
                status = true;
            }
            else {
                status = false;
            }
        })
        .catch(error => {
            label_manage_show_error(" Call API Fail", error);
            console.error('Error during POST request:', error);
        });
    return status;
}

function checkout()
{
    // URL của API
    const apiUrl = 'http://10.220.15.107:8088/MEsapi/api/MES/checkout';

    // Dữ liệu gửi đi (nếu cần)
    const data = {
        username: 'public',
        password: 'public',
        svnUrl: 'https://svn-cns.myfiinet.com:8443/svn/VNIT_1/2_ALLPARTS/0_SETUP/TEST'
    };

    // Gọi API
    fetch(apiUrl, {
        method: 'POST', // Hoặc 'GET' nếu bạn chỉ muốn lấy dữ liệu
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
    })
        .then(response => response.json())
        .then(data => {
            console.log('Success:', data);
        })
        .catch((error) => {
            console.error('Error:', error);
        });

}

function label_manage_show_error(titile, text) {
    swal({
        title: titile,
        text: text,
        confirmButtonColor: "#EF5350",
        type: "error",
    },
        function (willProceed) {
            if (willProceed) {
                label_manage_unblockUI();
                remove_old_add_new_table(typeLabel + 'label-manage-div_table', typeLabel + 'label-manage-show-data');
                label_manage_search_all(typeLabel);
            } else {
            }
        });

}

function label_manage_show_success(titile, text) {
    swal(
        {
            title: titile,
            text: text,
            confirmButtonColor: "#66BB6A",
            type: "success",
        },
        function (willProceed) {
            if (willProceed) {
                label_manage_unblockUI();
                remove_old_add_new_table(typeLabel + 'label-manage-div_table', typeLabel + 'label-manage-show-data');
                label_manage_search_all(typeLabel);
            }
        }
    );
}

function label_manage_show_warning(titile, text) {
    swal({
        title: titile,
        text: text,
        type: "warning",
        confirmButtonColor: "#2196F3",
    },
        function (willProceed) {
            if (willProceed) {
                label_manage_unblockUI();
                remove_old_add_new_table(typeLabel + 'label-manage-div_table', typeLabel + 'label-manage-show-data');
                label_manage_search_all(typeLabel);
            }
        });
}

function label_manage_get_rowid() {
    var radioInputs = document.querySelectorAll('#label-manage-show-data input[type="radio"]');
    let dem = 0;
    radioInputs.forEach(function (input) {
        if (input.checked) {
            rowid = input.getAttribute('data-val');

            dem += 1;
        }
    })
    if (dem == 0) {
        rowid = "";
    }
}


