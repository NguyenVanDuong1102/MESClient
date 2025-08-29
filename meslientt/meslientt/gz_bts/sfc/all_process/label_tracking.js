let in_db = sessionStorage.getItem("DB_NAME");
let in_sp = "AP.LABEL_TRACKING";
let type = "insert", dataRow, rowid;
let role = '';
let check = false;
let countSellect = 0;
var listUnlockSN = new Array();
const tables = {};
let label_tracking_statusRun = true;
let label_name, label_type, var_name, var_type_code, var_md5, checkconfig;
const urlAPI2 = 'https://bts-cloud-mes-cns.myfiinet.com/MESAPI/api/MES/ManageFile';
var sopFolderPath = 'https://bts-cloud-mes-cns.myfiinet.com/MESAPI/UPLOAD_FILES/LABEL_DOCUMENT/';//10.220.7.104
let script_select = '<script type="text/javascript" src="assets/js/pages/form_select2.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/forms/selects/bootstrap_select.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/pages/form_bootstrap_select.js"></script>';

let script_input = '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';
$(function () {
    $('#label_tracking_function_name').html(function_name);

    $('#label_tracking_table_input_pdf').fileinput({
        browseLabel: 'Choose file',
        browseIcon: '<i class="icon-file-plus"></i>',
        uploadIcon: '<i class="icon-file-upload2"></i>',
        removeIcon: '<i class="icon-cross3"></i>',
        layoutTemplates: {
            icon: '<i class="icon-file-check"></i>'
        },
        initialCaption: "No file selected",
        allowedFileExtensions: ["pdf"]
    });

    $("#label_tracking_table_btn_upload_pdf").click(function () {
        var inputFile = document.getElementById("label_tracking_table_input_pdf");
        var file = inputFile.files[0];
        label_tracking_upload_ducument(file);
    });

    console.log("abc");
    search_all_label_online();
    $("#label_tracking_btn_label_history").click(function () {
        label_tracking_hide_sign();
        search_label_history();
    });

    $('#label_tracking_btn_label_online').click(function () {
        label_tracking_hide_sign();
        search_all_label_online();
    })

    $('#label_tracking_btn_document').click(function () {
        label_tracking_hide_sign();
        //search_label_document();
        label_tracking_search_document();
    })

    $('#label_tracking_btn_back').click(function () {
        label_tracking_show_label_back();
    })

    $('#label_tracking_btn_detail_back').click(function () {
        label_tracking_detail_label_back();
    })

    $("#label_tracking_refresh").click(function () {
        remove_old_add_new_table('label_tracking_div_table', 'label_tracking_show_data');
        search_all_label_tracking();
    })
    $("#label_tracking_btn_save").click(function () {
        label_tracking_save_config();
    })

    $("#label_tracking_btn_pass").click(function () {
        label_tracking_sign("PASS");
    })

    $("#label_tracking_btn_fail").click(function () {
        label_tracking_sign("FAIL");
    })
});

function label_tracking_sign(status) {
    data_input = {
        'IN_DB': in_db,
        'IN_SP': in_sp,
        'IN_EVENT': 'SIGN',
        'IN_DATA': "{'EMP_NO':'" + sessionStorage.getItem("EMP_NO") + "', 'MD5':'" + var_md5 + "' , 'STATUS':'" + status + "', 'ROLE': '" + role + "'}"
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    $('#label_track_table_sign').html("");
                    $('#label_tracking_btn_pass_fail').hide();
                    show_datagrid_label_tracking_sign(dt, '#label_track_table_sign', script_input);
                }
            } else {
                show_error("Error", response.Message);
                return;
            }
        })
        .catch(error => {
            show_error("Error", error);
            console.error('Error during POST request:', error);
        });
}

function label_tracking_hide_sign() {
    $('#label_tracking_div_table').show();
    $('#label_tracking_div_sign').hide();
    $('#label_tracking_btn_pass_fail').hide();
}

function label_tracking_detail_label_back() {
    $('#label_tracking_div_label_config').hide();
    $('#label_tracking_div_label_infor').show();
    $('#label_tracking_header_config_label').hide();
    $('#label_tracking_div_detail_back').hide();
    $('#label_tracking_div_show_back').show();
    $('#label_track_table_show_label').show();
    label_tracking_show_label(var_md5);
}

function label_tracking_show_label(md5) {
    $('#label_tracking_header_show_label').show();
    $('#label_tracking_div_label_infor').show();
    $('#label_tracking_header_label_online').hide();
    $('#label_tracking_div_table').hide();

    data_input = {
        'IN_DB': in_db,
        'IN_SP': in_sp,
        'IN_EVENT': 'SEARCH_LABEL_BY_MD5',
        'IN_DATA': md5
    }
    label_tracking_statusRun = false;
    label_tracking_blockUI();
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    $('#label_tracking_title_md5').text(md5);
                    label_name = dt[0].LABEL_NAME;
                    label_type = dt[0].PATH_INDEX;
                    $('#label_tracking_title_label_name').text(label_name);
                    $('#label_tracking_title_type').text(dt[0].TYPE);
                    data_input = {
                        'IN_DB': in_db,
                        'IN_SP': in_sp,
                        'IN_EVENT': 'SEARCH_INFO_BY_MD5',
                        'IN_DATA': md5
                    }
                    $('#label_track_table_show_label').html("");
                    $('#label_tracking_chart').html("");

                    call_api(data_input)
                        .then(response => {
                            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                                var dt = RemoveNull(response.Data);
                                if (dt.length > 0) {
                                    label_code = document.getElementById("label_tracking_chart");
                                    for (var i = 0; i < dt.length; i++) {
                                        let DATA = dt[i].DATA;
                                        let NAME = dt[i].NAME;
                                        let TYPE = dt[i].TYPE;
                                        let TYPECODE = dt[i].TYPECODE;
                                        let LEFT = dt[i].LEFT / 5.7;
                                        let TOP = dt[i].TOP / 5.7;
                                        let COVERAGE = dt[i].COVERAGE;
                                        if (TYPE == "Barcode") {
                                            var create_a = document.createElement("a");
                                            if (role == "PE" || role == "PE_LEADER" || role == "IPQC" || role == "PQE") {
                                                create_a.onclick = function () {
                                                    label_tracking_detail_label(label_name, label_type, DATA, NAME, md5, TYPECODE);
                                                };
                                            }
                                            label_code.appendChild(create_a);

                                            var create_div = document.createElement("img");
                                            create_div.style.left = LEFT + "px";
                                            create_div.style.top = TOP + "px";
                                            create_div.style.background = 'white';
                                            create_div.style.position = 'absolute';
                                            if (COVERAGE == "0") {
                                                create_div.style.border = '2px solid red';
                                            }
                                            create_div.style.height = '28px';
                                            create_div.className = "draggable";
                                            var leng = DATA.length;
                                            if (leng < 10) {
                                                create_div.style.width = '110px';
                                            } else if (leng == 12) {
                                                create_div.style.width = '175px';
                                            } else if (leng == 13) {
                                                create_div.style.width = '185px';
                                            } else if (leng > 13) {
                                                create_div.style.width = '390px';
                                            }
                                            create_div.id = NAME;
                                            create_div.src = "gz_bts/sfc/icon/barcode.png";
                                            create_a.appendChild(create_div);
                                        }
                                        else if (TYPE == "Qrcode") {
                                            var create_a = document.createElement("a");
                                            if (role == "PE" || role == "PE_LEADER" || role == "IPQC" || role == "PQE") {
                                                create_a.onclick = function () {
                                                    label_tracking_detail_label(label_name, label_type, DATA, NAME, md5, TYPECODE);
                                                };
                                            }

                                            label_code.appendChild(create_a);
                                            var create_div = document.createElement("div");
                                            create_div.style.position = 'absolute';
                                            create_div.style.background = 'white';
                                            if (COVERAGE == "0") {
                                                create_div.style.border = '2px solid red';
                                            }
                                            create_div.style.position = 'absolute';
                                            create_div.style.width = '104px';
                                            create_div.style.height = '104px';
                                            create_div.style.left = LEFT + "px";
                                            create_div.style.top = TOP + "px";
                                            create_div.id = NAME;
                                            create_div.className = "draggable";
                                            create_a.appendChild(create_div);

                                            let qrCode = new QRCode(document.getElementById(NAME),
                                                {
                                                    width: 100,
                                                    height: 100
                                                });
                                            qrCode.makeCode(DATA);
                                        }
                                        else {
                                            var create_a = document.createElement("a");
                                            if (role == "PE" || role == "PE_LEADER" || role == "IPQC" || role == "PQE") {
                                                create_a.onclick = function () {
                                                    label_tracking_detail_label(label_name, label_type, DATA, NAME, md5, TYPECODE);
                                                };
                                            }
                                            create_a.style.color = 'black';
                                            label_code.appendChild(create_a);
                                            var create_div = document.createElement("div");
                                            var leng = DATA.length;
                                            if (leng > 190) {
                                                create_div.style.zIndex = '998';
                                                create_div.style.width = '250px';
                                                var xdatax = DATA.replace("&#233;", "é");
                                                var create_text = document.createTextNode(xdatax);
                                            } else {
                                                create_div.style.zIndex = '999';
                                                var xdatax = DATA.replace("&#233;", "é");
                                                var create_text = document.createTextNode(xdatax);
                                            }
                                            create_div.style.left = LEFT + "px";
                                            create_div.style.top = TOP + "px";
                                            create_div.style.position = 'absolute';
                                            create_div.style.fontSize = '13px';
                                            create_div.style.whiteSpace = "nowrap";
                                            create_div.style.background = 'white';
                                            if (COVERAGE == "0") {
                                                create_div.style.border = '2px solid red';
                                            }
                                            create_div.id = NAME;
                                            create_div.className = "draggable";
                                            create_div.appendChild(create_text);
                                            create_a.appendChild(create_div);
                                        }
                                    }
                                    show_datagrid_label_tracking(dt, '#label_track_table_show_label', script_input);
                                    $(".draggable").draggable({
                                        containment: "#label_tracking_chart",
                                        scroll: true
                                    });
                                }
                            }
                        })
                        .catch(error => {
                            show_error("Error", error);
                            console.error('Error during POST request:', error);
                        });
                }
            }
        })
        .catch(error => {
            show_error("Error", error);
            console.error('Error during POST request:', error);
        });
    label_tracking_statusRun = true;
    label_tracking_UnblockUI()
}

function label_tracking_show_label_back() {
    $('#label_tracking_header_show_label').hide();
    $('#label_tracking_div_label_infor').hide();
    $('#label_tracking_header_label_online').show();
    $('#label_tracking_div_table').show();
    search_all_label_online();
}

function search_all_label_online() {
    data_input = {
        'IN_DB': in_db,
        'IN_SP': in_sp,
        'IN_EVENT': 'SEARCH_LABEL_ONLINE',
        'IN_DATA': sessionStorage.getItem("EMP_NO")
    }
    label_tracking_statusRun = false;
    label_tracking_blockUI();
    remove_old_add_new_table('label_tracking_div_table', 'label_tracking_show_data');
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    $('#label_tracking_chart').html("");
                    show_datagrid_label_tracking(dt, '#label_tracking_show_data', script_input);
                    var result = response.Message.split('#');
                    role = result[1];
                    //swal(role);            
                }
            } else {
                show_error("Error", response.Message);
            }
            label_tracking_statusRun = true;
            label_tracking_UnblockUI();
        })
        .catch(error => {
            show_error("Error", error);
            console.error('Error during POST request:', error);
            label_tracking_statusRun = true;
            label_tracking_UnblockUI()
        });
}

function label_tracking_reset_label_config() {
    $('#label_tracking_input_fix_content').val("");
    $('#label_tracking_input_content_lenght').val("");
    $('#label_tracking_input_prefix').val("");
    $('#label_tracking_input_suffix').val("");
    $('#label_tracking_input_fixed_characters').val("");
    $('#label_tracking_input_special_characters').val("");
    $('#label_tracking_input_font_type').val("");
    $('#label_tracking_select_link_barcode').val("");
}

function label_tracking_detail_label(label_name, label_type, DATA, NAME, md5, TYPECODE) {
    //swal(label_name + "," + label_type + "," + DATA + "," + NAME);
    var_md5 = md5;
    var_name = NAME;
    var_type_code = TYPECODE;
    if (role == 'PE') {
        $('#label_tracking_btn_save').prop('disabled', false);
    }

    data_input = {
        'IN_DB': in_db,
        'IN_SP': in_sp,
        'IN_EVENT': 'DETAIL_LABEL',
        'IN_DATA': "{ 'EMP_NO':'" + sessionStorage.getItem("EMP_NO") + "', 'LABEL_NAME':'" + label_name + "' , 'PATH_NAME':'" + label_type + "', 'VAR_NAME': '" + NAME + "'}"
    }
    label_tracking_statusRun = false;
    label_tracking_blockUI();
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                $('#label_track_table_label_config').html("");
                $("#label_track_table_show_label").hide();
                $('#label_tracking_div_label_config').show();
                $('#label_tracking_div_label_infor').hide();
                $('#label_tracking_header_config_label').show();
                $('#label_tracking_div_detail_back').show();
                $('#label_tracking_div_show_back').hide();
                $('#label_tracking_area_content').val(DATA);
                label_tracking_reset_label_config();
                if (dt.length > 0) {
                    for (var i = 0; i < dt.length; i++) {
                        if (dt[i].FLAG == "FIXED") {
                            $('#label_tracking_input_fix_content').val(dt[i].WEB);
                        }
                        else if (dt[i].FLAG == "LENGTH") {
                            $('#label_tracking_input_content_lenght').val(dt[i].WEB);
                        }
                        else if (dt[i].FLAG == "PREFIX") {
                            $('#label_tracking_input_prefix').val(dt[i].WEB);
                        }
                        else if (dt[i].FLAG == "PROFIX") {
                            $('#label_tracking_input_suffix').val(dt[i].WEB);
                        }
                        else if (dt[i].FLAG == "STRING") {
                            $('#label_tracking_input_fixed_characters').val(dt[i].WEB);
                        }
                        else if (dt[i].FLAG == "NOSTRING") {
                            $('#label_tracking_input_special_characters').val(dt[i].WEB);
                        }
                        else if (dt[i].FLAG == "TYPE") {
                            $('#label_tracking_input_font_type').val(dt[i].WEB);
                        }
                        // else if (dt[i].FLAG == "FIX POSITION")
                        // {
                        //     ViewBag._fixedposition = lb_config.WEB;
                        // }
                        else if (dt[i].FLAG == "LINKBARCODE") {
                            $('#label_tracking_select_link_barcode').val(dt[i].WEB);
                        }
                    }
                    show_datagrid_label_tracking(dt, '#label_track_table_label_config', script_input);
                }
                data_input = {
                    'IN_DB': in_db,
                    'IN_SP': in_sp,
                    'IN_EVENT': 'SEARCH_BARCODE_NAME',
                    'IN_DATA': "{ 'EMP_NO':'" + sessionStorage.getItem("EMP_NO") + "', 'MD5':'" + md5 + "'}"
                }
                call_api(data_input)
                    .then(response => {
                        if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                            var dt = RemoveNull(response.Data);
                            if (dt.length > 0) {
                                $('#label_tracking_div_select_barcode_name').html("<select class='select border-primary' data-placeholder='Link text to barcode content' id='label_tracking_select_link_barcode' data-width='100%'></select>");

                                var stringHtml = '';
                                stringHtml += '<option></option>'
                                stringHtml += '<option value="none"></option>'
                                for (var i = 0; i < dt.length; i++) {
                                    stringHtml += '<option value="' + dt[i].NAME + '">' + dt[i].NAME + '</option>'
                                }
                                stringHtml += script_select;
                                $('#label_tracking_select_link_barcode').html(stringHtml);
                                $('.select2-selection--single:not([class*=bg-]):not([class*=border-])').css('border-color', '#2196f3');
                            }
                        } else {
                            show_error("Error", response.Message);
                            return;
                        }
                    })
                    .catch(error => {
                        show_error("Error", error);
                        console.error('Error during POST request:', error);
                    });
            } else {
                show_error("Error", response.Message);
            }
            label_tracking_statusRun = true;
            label_tracking_UnblockUI();
            $('.select2-selection--single:not([class*=bg-]):not([class*=border-])').css('border-color', '#2196f3');
        })
        .catch(error => {
            show_error("Error", error);
            console.error('Error during POST request:', error);
            label_tracking_statusRun = true;
            label_tracking_UnblockUI()
        });
}

function search_label_history() {
    data_input = {
        'IN_DB': in_db,
        'IN_SP': in_sp,
        'IN_EVENT': 'SEARCH_LABEL_HISTORY',
        'IN_DATA': 'NO NEED'
    }
    label_tracking_statusRun = false;
    label_tracking_blockUI();
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                remove_old_add_new_table('label_tracking_div_table', 'label_tracking_show_data');
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    show_datagrid_label_tracking(dt, '#label_tracking_show_data', script_input);
                }
            } else {
                show_error("Error", response.Message);
            }
            label_tracking_statusRun = true;
            label_tracking_UnblockUI();
        })
        .catch(error => {
            show_error("Error", error);
            console.error('Error during POST request:', error);
            label_tracking_statusRun = true;
            label_tracking_UnblockUI()
        });
}

function search_label_document() {
    data_input = {
        'IN_DB': in_db,
        'IN_SP': in_sp,
        'IN_EVENT': 'SEARCH_DOCUMENT',
        'IN_DATA': 'NO NEED'
    }
    label_tracking_statusRun = false;
    label_tracking_blockUI();
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                remove_old_add_new_table('label_tracking_div_table', 'label_tracking_show_data');
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    show_datagrid_label_tracking(dt, '#label_tracking_show_data', script_input);
                } else {
                    show_error("Error", "No data!");
                }
            } else {
                show_error("Error", response.Message);
            }
            label_tracking_statusRun = true;
            label_tracking_UnblockUI();
        })
        .catch(error => {
            show_error("Error", error);
            console.error('Error during POST request:', error);
            label_tracking_statusRun = true;
            label_tracking_UnblockUI()
        });
}

async function label_tracking_check_complete_config(md5) {
    data_input = {
        'IN_DB': in_db,
        'IN_SP': in_sp,
        'IN_EVENT': 'SEARCH_INFO_BY_MD5',
        'IN_DATA': md5
    }
    await call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    let count = 0;
                    for (let x = 0; x < dt.length; x++) {
                        if (dt[x]["COVERAGE"] == "0") {
                            count++;
                        }
                    }
                    if (count > 0) {
                        checkconfig = "0";
                    } else {
                        checkconfig = "ok";
                    }
                }
            } else {
                show_error("Error", response.Message);
            }
        })
        .catch(error => {
            show_error("Error", error);
            console.error('Error during POST request:', error);
        });
}

async function label_tracking_sign_infor(md5, dept) {
    data_input = {
        'IN_DB': in_db,
        'IN_SP': in_sp,
        'IN_EVENT': 'SEARCH_SIGN_STATUS',
        'IN_DATA': md5
    }
    var_md5 = md5;
    label_tracking_statusRun = false;
    label_tracking_blockUI();
    $('#label_tracking_div_table').hide();
    $('#label_tracking_div_sign').show();
    $('#label_track_table_sign').html("");
    await call_api(data_input)
        .then(async response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    show_datagrid_label_tracking_sign(dt, '#label_track_table_sign', script_input);
                    await label_tracking_check_complete_config(md5);
                    if (dept == role && checkconfig == "ok" && dt[0][role] == "") {
                        $('#label_tracking_btn_pass_fail').show();
                    }
                } else {
                    show_error("Error", "No data!");
                }
            } else {
                show_error("Error", response.Message);
            }
            label_tracking_statusRun = true;
            label_tracking_UnblockUI();
        })
        .catch(error => {
            show_error("Error", error);
            console.error('Error during POST request:', error);
            label_tracking_statusRun = true;
            label_tracking_UnblockUI()
        });
}

async function label_tracking_search_document() {
    console.log("Đường dẫn tới thư mục LABEL_MANAGE trên IIS: " + sopFolderPath);
    try {
        const response = await fetch(sopFolderPath);
        const html = await response.text();
        const parser = new DOMParser();
        const doc = parser.parseFromString(html, 'text/html');
        const pre = doc.querySelector('pre');
        const tableName = 'table_label_document';
        tables[tableName] = [];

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
                    if (!isDirectory && ['LAB', 'XLS', 'XLSX', 'PDF'].includes(linkMatch[2].trim().toUpperCase().split('.').pop())) {
                        tables[tableName].push({
                            DOCUMENT: linkMatch[2].trim(),
                            SIZE:size,
                            TYPE: 'File',
                            MODIFIED: time
                        });
                    }  
                }
            }

            if (tables[tableName].length > 0) {
                remove_old_add_new_table('label_tracking_div_table', 'label_tracking_show_data');
                show_datagrid_label_tracking(tables[tableName], '#label_tracking_show_data', script_input);
            }
        }
    } catch (error) {
        show_error(" Call API Fail", error);
        console.error('Error during POST request:', error);
    }
}

function label_tracking_upload_ducument(file) {
    const data_input_file = {
        'IN_EVENT': 'UPLOAD',
        'IN_PATH_FILE': 'LABEL_DOCUMENT/' + file.name
    };
    const formData = new FormData();
    formData.append('file', file);
    formData.append('DATA_INPUT', JSON.stringify(data_input_file));
    label_tracking_call_api_file(formData, urlAPI2)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                show_success("Message", "Upload document successful!")
                label_tracking_search_document();
            } else {
                show_error(" Call API Fail", response.Message);
            }
        })
        .catch(error => {
            show_error(" Call API Fail", error);
        });
}

async function label_tracking_call_api_file(data, urlAPIFile) {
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

function show_success(titile, text, reload) {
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


async function label_tracking_count_label_config(var_flag, var_reg, var_web) {
    data_input = {
        'IN_DB': in_db,
        'IN_SP': in_sp,
        'IN_EVENT': 'CONFIG_LABEL',
        'IN_DATA': "{ 'EMP_NO':'" + sessionStorage.getItem("EMP_NO") + "', 'LABEL_NAME':'" + label_name + "', 'PATH_NAME':'" + label_type + "', 'VAR_NAME': '" + var_name + "', 'VAR_FLAG' : '" + var_flag + "', 'VAR_REG' : '" + var_reg + "', 'VAR_WEB': '" + var_web + "'}"
    }
    await call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                textarea_show_message("success", "OK: " + $('#label_tracking_input_fix_content').val())
            } else {
                show_error("Error", response.Message);
            }
        })
        .catch(error => {
            show_error("Error", error);
        });
}

async function label_tracking_save_config() {
    let _fixed = $('#label_tracking_input_fix_content').val().trim();
    let _length = $('#label_tracking_input_content_lenght').val().trim();
    let _prefix = $('#label_tracking_input_prefix').val().trim();
    let _profix = $('#label_tracking_input_suffix').val().trim();
    let _string = $('#label_tracking_input_fixed_characters').val().trim();
    let _nostring = $('#label_tracking_input_special_characters').val().trim();
    let _type = $('#label_tracking_input_font_type').val().trim();
    let _linkbarcode = $('#label_tracking_select_link_barcode').val().trim();
    let _areacontent = $('#label_tracking_area_content').val().trim();

    let var_fixed = _fixed.replace("\\", "\\\\").replace("+", "\\+").replace(".", "\\.").replace("*", "\\*").replace("(", "\\(").replace(")", "\\)").replace("'", "''").replace("-", "\-").replace("[", "\\[").replace("]", "\\]");
    let var_length = ".{" + _length + "}";
    let var_prefix = _prefix.replace("\\", "\\\\").replace("+", "\\+").replace(".", "\\.").replace("*", "\\*").replace("(", "\\(").replace(")", "\\)").replace("'", "''").replace("-", "\-").replace("[", "\\[").replace("]", "\\]") + ".*";
    let var_profix = ".*" + _profix.replace("\\", "\\\\").replace("+", "\\+").replace(".", "\\.").replace("*", "\\*").replace("(", "\\(").replace(")", "\\)").replace("'", "''").replace("-", "\-").replace("[", "\\[").replace("]", "\\]");
    let var_string = "[" + _string.replace("\\", "\\\\").replace("+", "\\+").replace(".", "\\.").replace("*", "\\*").replace("(", "\\(").replace(")", "\\)").replace("'", "''").replace("-", "\-").replace("[", "\\[").replace("]", "\\]") + "]{1,}";
    let var_nostring = "[^" + _nostring.replace("\\", "\\\\").replace("+", "\\+").replace(".", "\\.").replace("*", "\\*").replace("(", "\\(").replace(")", "\\)").replace("'", "''").replace("-", "\-").replace("[", "\\[").replace("]", "\\]") + "]{1,}";
    let var_type = "=" + _type;
    if (_fixed !== null && _fixed !== undefined && _fixed !== '') {
        if (_fixed != _areacontent) {
            textarea_show_message("error", "Fixed content does not match:  " + _areacontent);
            $('#label_tracking_input_fix_content').focus();
            $('#label_tracking_input_fix_content').select();
            return;
        } else {
            await label_tracking_count_label_config("FIXED", var_fixed.replace(/\\/g, '#'), _fixed);
        }
    }

    if (_length !== null && _length !== undefined && _length !== '') {
        if (_length != _fixed.trim().length) {
            textarea_show_message("error", "Content length does not match:  " + _fixed.length, _length);
            $('#label_tracking_input_content_lenght').focus();
            $('#label_tracking_input_content_lenght').select();
            return;
        } else {
            await label_tracking_count_label_config("LENGTH", var_length, _length);
        }
    }

    if (_prefix !== null && _prefix !== undefined && _prefix !== '') {
        let leng = _prefix.length;
        let data_prefix = "";
        if (leng > _fixed.length) {
            data_prefix = _prefix;
        }
        else {
            data_prefix = _fixed.substring(0, leng);
        }

        if (_prefix != data_prefix) {
            textarea_show_message("error", "Prefix does not match!" + _prefix + '<>' + data_prefix);
            $('#label_tracking_input_prefix').focus();
            $('#label_tracking_input_prefix').select();
            return;
        }
        else {
            await label_tracking_count_label_config("PREFIX", var_prefix.replace(/\\/g, '#'), _prefix);
        }
    }
    if (_profix !== null && _profix !== undefined && _profix !== '') {
        let leng = _profix.length;
        let leng_data = _fixed.length;
        let data_profix = "";
        if (leng > leng_data) {
            data_profix = _fixed.Trim();
        }
        else {
            data_profix = _fixed.substring(leng_data - leng, leng_data);
        }

        if (_profix != data_profix) {
            textarea_show_message("error", "Suffix does not match! " + _profix + " <> " + data_profix);
            $('#label_tracking_input_suffix').focus();
            $('#label_tracking_input_suffix').select();
            return;
        }
        else {
            await label_tracking_count_label_config("PROFIX", var_profix.replace(/\\/g, '#'), _profix);
        }
    }

    if (_string !== null && _string !== undefined && _string !== '') {
        let string_leng = _string.length;
        let Arr_string = new Array();
        for (let i = 0; i < string_leng; i++) {
            Arr_string[i] = _string.substring(i, i + 1);
        }
        let temp = 0;
        for (let j = 0; j < string_leng; j++) {
            if (!_fixed.trim().includes(Arr_string[j])) {
                temp++;
            }
        }
        if (temp > 0) {
            textarea_show_message("error", "Content includes inappropriate fixed characters!");
            $('#label_tracking_input_fixed_characters').focus();
            $('#label_tracking_input_fixed_characters').select();
            return;
        }
        else {
            await label_tracking_count_label_config("STRING", var_string.replace(/\\/g, '#'), _string);
        }
    }

    //NOSTRING
    if (_nostring !== null && _nostring !== undefined && _nostring !== '') {
        let string_leng = _nostring.length;
        let Arr_string = new Array();
        for (let i = 0; i < string_leng; i++) {
            Arr_string[i] = _nostring.substring(i, i + 1);
        }
        let temp = 0;
        for (let j = 0; j < string_leng; j++) {
            if (_fixed.trim().includes(Arr_string[j])) {
                temp++;
            }
        }
        if (temp > 0) {
            textarea_show_message("error", "Content does not contain inappropriate special characters!");
            $('#label_tracking_input_special_characters').focus();
            $('#label_tracking_input_special_characters').select();
            return;
        }
        else {
            await label_tracking_count_label_config("NOSTRING", var_nostring.replace(/\\/g, '#'), _nostring);
        }
    }

    //TYPE
    if (_type !== null && _type !== undefined && _type !== '') {
        if (_type != var_type_code) {
            textarea_show_message("error", "Font type or barcode type does not match:  " + var_type_code);
            $('#label_tracking_input_font_type').focus();
            $('#label_tracking_input_font_type').select();
            return;
        }
        else {
            await label_tracking_count_label_config("TYPE", var_type, _type);
        }
    }

    //LINKBARCODE
    if (_linkbarcode !== null && _linkbarcode !== undefined && _linkbarcode !== '') {
        await label_tracking_count_label_config("LINKBARCODE", _linkbarcode, _linkbarcode);
    }

    data_input = {
        'IN_DB': in_db,
        'IN_SP': in_sp,
        'IN_EVENT': 'DETAIL_LABEL',
        'IN_DATA': "{ 'EMP_NO':'" + sessionStorage.getItem("EMP_NO") + "', 'LABEL_NAME':'" + label_name + "' , 'PATH_NAME':'" + label_type + "', 'VAR_NAME': '" + var_name + "'}"
    }
    label_tracking_statusRun = false;
    label_tracking_blockUI();
    await call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                $('#label_track_table_label_config').html("");
                var dt = RemoveNull(response.Data);
                show_datagrid_label_tracking(dt, '#label_track_table_label_config', script_input);
            } else {
                show_error("Error", response.Message);
            }
            label_tracking_statusRun = true;
            label_tracking_UnblockUI();
        })
        .catch(error => {
            show_error("Error", error);
            label_tracking_statusRun = true;
            label_tracking_UnblockUI();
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

function show_warning(titile, text) {
    swal({
        title: titile,
        text: text,
        type: "warning",
        confirmButtonColor: "#2196F3",
    });
}

function textarea_show_message(type, text) {
    label_tracking_area_message = document.getElementById('label_tracking_area_message');
    if (type == "error") {
        label_tracking_area_message.style.color = "red";
    } else {
        label_tracking_area_message.style.color = "green";
    }

    label_tracking_area_message.textContent = text;
}

function show_datagrid_label_tracking_sign(dt, id_table, script) {
    /*-----Begin Add thead-----*/
    thead = '<thead><tr class="bg-primary">';
    $.each(dt[0], function (i, dt_thead) {
        if (i.toUpperCase() == "CHECKBOX") {
            thead += '<th><input type="checkbox" id = "sellect-all" name="action-checkbox"> </th>';
        } else {
            thead += '<th>' + i.toUpperCase() + '</th>';
        }
        //thead += '<th>' + i.toUpperCase() + '</th>';
    });
    thead += '</tr></thead>';
    /*-----End Add thead------*/

    /*-----Begin Add tbody-----*/
    tbody = '<tbody>';
    $.each(dt, function (i, dt_tbody) {
        tbody += '<tr>';
        $.each(dt_tbody, function (key, val_data) {
            if (key == 'ACTION') {
                tbody += '<td>' +
                    '<ul class="icons-list" style="text-align: center;">' +
                    '<li class="text-primary-600"><a href="#" data-val="' + val_data + '" data-toggle="modal" data-target="#pe_confirm_mpff_update_modal"><i class="icon-pencil7"></i></a></li>' +
                    '<li class="text-danger-600"><a href="#" data-val="' + val_data + '" data-toggle="modal" data-target="#pe_confirm_mpff_delete_modal"><i class="icon-trash"></i></a></li>' +
                    '</ul>' +
                    '</td>';
            }
            else if (key.trim().toUpperCase() == 'PE' || key.trim().toUpperCase() == 'PE_LEADER' || key.trim().toUpperCase() == 'IPQC' || key.trim().toUpperCase() == 'PQE') {
                if (val_data == '1') {
                    tbody += '<td style="color:#00cf2d;font-style:italic;">Pass</td>';
                }
                else if (val_data == '2') {
                    tbody += '<td class = "text-danger"  style="font-style:italic;">Fail</td>';
                }
                else {
                    tbody += '<td style = "color: #ffc107; font-style:italic;">Waiting</td>';
                }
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

function show_datagrid_label_tracking(dt, id_table, script) {
    /*-----Begin Add thead-----*/
    thead = '<thead><tr class="bg-primary">';
    $.each(dt[0], function (i, dt_thead) {
        if (i.toUpperCase() == "CHECKBOX") {
            thead += '<th><input type="checkbox" id = "sellect-all" name="action-checkbox"> </th>';
        } else {
            thead += '<th>' + i.toUpperCase() + '</th>';
        }
        //thead += '<th>' + i.toUpperCase() + '</th>';
    });
    thead += '</tr></thead>';
    /*-----End Add thead------*/

    /*-----Begin Add tbody-----*/
    tbody = '<tbody>';
    $.each(dt, function (i, dt_tbody) {
        tbody += '<tr>';
        $.each(dt_tbody, function (key, val_data) {
            if (key == 'ACTION') {
                tbody += '<td>' +
                    '<ul class="icons-list" style="text-align: center;">' +
                    '<li class="text-primary-600"><a href="#" data-val="' + val_data + '" data-toggle="modal" data-target="#pe_confirm_mpff_update_modal"><i class="icon-pencil7"></i></a></li>' +
                    '<li class="text-danger-600"><a href="#" data-val="' + val_data + '" data-toggle="modal" data-target="#pe_confirm_mpff_delete_modal"><i class="icon-trash"></i></a></li>' +
                    '</ul>' +
                    '</td>';
            }
            else if (key == 'RADIO') {
                tbody += '<td class="text-center">' +
                    '<input type="radio" data-val="' + val_data + '"   data-target="#pe_confirm_mpff_insert_modal" name="pe_confirm_mpff_action_radio" class="styled">' +
                    '</td>';
            }
            else if (key.trim().toUpperCase() == 'CHECKBOX') {
                tbody += '<td class="text-center">' +
                    '<input type="checkbox" class="checkbox" data-val="' + val_data + '" name="label_tracking_checkbox">' +
                    '</td>';
            }
            else if (key.trim().toUpperCase() == 'MD5') {
                var_md5 = val_data;
                tbody += '<td style="text-align: center;">' +
                    '<a href="javascript:void(0)" onclick="label_tracking_show_label(\'' + val_data + '\')"  data-val="' + val_data + '" id="md5_' + val_data + '"><u>' + val_data + '</u></a>'
                    + '</td>';
            }
            else if (key.trim().toUpperCase() == 'DOCUMENT') {
                var url_document_file = sopFolderPath + val_data;
                tbody += '<td>' +
                    '<a href="' + url_document_file + '" target="_blank" data-val="' + val_data + '" ><u>' + val_data + '</u></a>'
                    + '</td>';
            }
            else if (key.trim().toUpperCase() == 'DOWNLOAD') {
                var url_document_file = "gz_bts/sfc/all_process/label_tracking_document/" + val_data;
                tbody += '<td>' +
                    '<a href="' + url_document_file + '" download="' + val_data + '" target="_blank" data-val="' + val_data + '"><u>Download</u></a>'
                    + '</td>';
            }
            else if (key.trim().toUpperCase() == 'STATUS') {
                if (val_data == 'Online') {
                    tbody += '<td style="color:#00cf2d;font-style:italic;">' + val_data + '</td>';
                }
                else if (val_data == 'Reject') {
                    tbody += '<td class = "text-danger"  style="font-style:italic;">' + val_data + '</td>';
                }
                else {
                    tbody += '<td style = "color: #ffc107; font-style:italic;">' + val_data + '</td>';
                }
            }
            else if (key.trim().toUpperCase() == 'PE' || key.trim().toUpperCase() == 'PE_LEADER' || key.trim().toUpperCase() == 'PQE' || key.trim().toUpperCase() == 'IPQC') {
                if (val_data == "1") {
                    var src_img = "gz_bts/sfc/icon/pass.png";
                }
                else if (val_data == "2") {
                    var src_img = "gz_bts/sfc/icon/fail.png";
                }
                else {
                    var src_img = "gz_bts/sfc/icon/reset.png";
                }

                tbody += '<td style="text-align: center;">' +
                    '<a href="javascript:void(0)"  onclick="label_tracking_sign_infor(\'' + var_md5 + '\', \'' + key + '\')" data-val="' + val_data + '" ><img src="' + src_img + '" style="cursor:pointer; height:16px;width:16px;"></a>'
                    + '</td>';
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

function show_error(titile, text) {
    swal({
        title: titile,
        text: text,
        confirmButtonColor: "#EF5350",
        type: "error",
    });
}

function label_tracking_blockUI() {
    var loader = document.getElementById('label_tracking_main_form');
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

function label_tracking_UnblockUI() {
    var loader = document.getElementById('label_tracking_main_form');
    var interval = setInterval(function () {
        if (label_tracking_statusRun === true) {
            clearInterval(interval);
            $(loader).unblock();
        }
    }, 100);
}

