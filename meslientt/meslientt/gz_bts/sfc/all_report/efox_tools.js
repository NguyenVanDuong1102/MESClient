var efox_tools_in_db = sessionStorage.getItem("DB_NAME");
var efox_tools_in_sp = 'AP.EFOX_TOOLS_QUERY_SFC_NEW';
var efox_tools_statusRun = true;
var textArea = document.getElementById('efox_tools_input_data');
let chunkSize = 100; // Số lượng điều kiện trong IN
let originalSQL = '';
let sqlQueries = '';
let dataTable = [];
$(function () {
    textArea.textContent = "Select * from mfworkstatus where rownum=1";
    //Click button search
    $('#efox_tools_btnSearch').click(function () {
        var sql = textArea.value;
        var isCheck_sql = efox_tools_isValidSQL(sql.trim());
        if (isCheck_sql == 'OK') {
            efox_tools_search_one(sql);
        } else {
            alert(isCheck_sql);
        }
    });
    //
    $("#efox_tools_input_data").on("input", function () {
        // Lấy độ dài của nội dung trong textarea
        var length = countInElements($(this).val().trim());
        // Hiển thị số ký tự đã nhập
        $("#efox_tools_charCount").text(length + "/999");

        // Kiểm tra xem có vượt quá giới hạn 300 ký tự không
        if (length > 999) {
            // Nếu vượt quá, cắt ngắn nội dung và cập nhật lại textarea
            swal({
                title: "Invalid input",
                text: 'Confition too long!',
                confirmButtonColor: "#EF5350",
                type: "error"
            });
            $(this).val('');
            $("#efox_tools_charCount").text("0/999");
        }
    });




});
function efox_tools_blockUI() {
    efox_tools_statusRun = false;
    var loader = document.getElementById('efox_tools_mainForm');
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

function efox_tools_UnblockUI() {
    efox_tools_statusRun = true;
    var loader = document.getElementById('efox_tools_mainForm');
    var interval = setInterval(function () {
        if (efox_tools_statusRun === true) {
            clearInterval(interval);
            $(loader).unblock();
        }
    }, 100);
}

async function efox_tools_search_one(sql_input) {
    efox_tools_blockUI();
    sql_input = sql_input.replaceAll(/[\r\n\t]+/g, " ");
    sql_input = normalizeINClause(sql_input);
    const count_Conditions = get_Conditions_Qty();
    dataTable = [];
    if (count_Conditions > 530) {
        sql_input = processSQL(sql_input, chunkSize);
    } else {
        sql_input = [sql_input.trim().replaceAll("'", "$$")];
    }
    for(let i = 0 ; i < sql_input.length;i++){
        data_input = {
            'IN_DB': efox_tools_in_db,
            'IN_SP': efox_tools_in_sp,
            'IN_EVENT': 'SEARCH',
            'IN_DATA':  sql_input[i] 
        }
        await call_api(data_input)
            .then((response) => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                    let dt_temp = RemoveNull(response.Data);
                    if (dt_temp.length > 0) {
                        dt_temp.forEach(item => {
                            dataTable.push(item);  // Thêm từng object vào dataTable
                        });
                    }
                } else {
                    swal({
                        title: "API response Fail",
                        text: response.Message,
                        confirmButtonColor: "#EF5350",
                        type: "error"
                    });
                    efox_tools_UnblockUI();
                }
            })
            .catch((error) => {
                swal({
                    title: "Call API Fail",
                    text: error,
                    confirmButtonColor: "#EF5350",
                    type: "error"
                });
                console.error('Error during POST request:', error);
                efox_tools_UnblockUI();
            });
    };
    try {
        if (dataTable.length <= 0) {
            dataTable = [{
                'MESSAGE': 'Khong tim thay du lieu!'
            }]
        }
        var checkbox_toExcel = document.getElementById('efox_tools_ToExcel');
        // Kiểm tra trạng thái của checkbox
        if (checkbox_toExcel.checked) {
            //export to excel
            var date = getFormattedDate();
            var filename = 'efox_tool_' + date + '.xlsx';

            // Convert JSON array to worksheet
            var ws = XLSX.utils.json_to_sheet(dataTable);

            // Create a new workbook and append the worksheet
            var wb = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');

            // Write the workbook to a file
            XLSX.writeFile(wb, filename);
        } else {
            efox_tools_removeOldTable('efox_tools_div_table', 'efox_tools_show_data');
            show_datagrid(dataTable, '#efox_tools_show_data', '');
            $('#efox_tools_show_data')
                .on('init.dt', function () {
                    $('#efox_tools_show_data').unblock();
                })
                .DataTable({
                    autoWidth: false,
                    dom: '<"datatable-header"fBl><"datatable-scroll-wrap"t><"datatable-footer"ip>',
                    language: {
                        search: '<span>Filter:</span> _INPUT_',
                        lengthMenu: '<span>Show:</span> _MENU_',
                        paginate: { 'first': 'First', 'last': 'Last', 'next': '&rarr;', 'previous': '&larr;' }
                    },
                    scrollCollapse: true,
                    "bDestroy": true,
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
            // Add placeholder to the datatable filter option
            $('input[type=search]').attr('placeholder', 'Type to filter...');
            // Enable Select2 select for the length option
            $('.dataTables_length select').select2({
                minimumResultsForSearch: Infinity,
                width: 'auto'
            });
        }
    } catch (error) {
        // Đoạn mã xử lý lỗi
        swal({
            title: "Call API Fail",
            text: error.message,
            confirmButtonColor: "#EF5350",
            type: "error"
        });
        console.error('Error during POST request:', error.message);
    } finally {
        efox_tools_UnblockUI();
    }

}

function getFormattedDate() {
    var today = new Date();
    var year = today.getFullYear();
    var month = ("0" + (today.getMonth() + 1)).slice(-2);
    var day = ("0" + today.getDate()).slice(-2);
    return year + month + day;
}

function efox_tools_isValidSQL(query) {
    // Phát hiện từ khóa SQL chính
    var sql = query.toUpperCase();

    if (sql.includes("SELECT") && sql.includes("WHERE") && !(sql.includes("INSERT") || sql.includes("UPDATE") || sql.includes("DELETE"))) {
        return 'OK';
    } else {
        return 'NG-Query does not appear to be a valid SQL query (INSERT|UPDATE|DELETE)';
    }
}

function countInElements(sql) {
    // Tìm vị trí của 'IN' trong chuỗi SQL
    let inIndex = sql.indexOf('IN');
    if (sql.indexOf('IN') === -1 && sql.indexOf('In') === -1 && sql.indexOf('in') === -1
        && sql.indexOf('iN') === -1) {
        return 0; // Không tìm thấy 'IN'
    }

    // Tìm dấu ngoặc mở '(' và dấu ngoặc đóng ')'
    let openParen = sql.indexOf('(', inIndex);
    let closeParen = sql.indexOf(')', openParen);
    if (openParen === -1 || closeParen === -1) {
        return 0; // Không tìm thấy dấu ngoặc
    }

    // Lấy chuỗi giữa dấu ngoặc
    let inCondition = sql.substring(openParen + 1, closeParen);


    // Tách chuỗi theo dấu phẩy và đếm số phần tử
    let elements = inCondition.split(',');
    return elements.length;
}

function efox_tools_removeOldTable(divID, tableID) {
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

// Hàm tách mảng thành các nhóm nhỏ hơn với kích thước tối đa
function chunkArray(array, chunkSize) {
    const result = [];
    for (let i = 0; i < array.length; i += chunkSize) {
        result.push(array.slice(i, i + chunkSize));
    }
    return result;
}

// Hàm tạo câu SQL từ các giá trị
function generateSQL(baseSQL, values) {
    // Đảm bảo rằng mỗi giá trị được bao quanh bởi ký tự $
    const formattedValues = values.map(v => `$${v}$`).join(', ');
    return `${baseSQL} (${formattedValues})`;
}

// Hàm xử lý câu SQL gốc và tách thành các câu SQL nhỏ hơn
function processSQL(originalSQL, chunkSize = 100) {
    // Tìm vị trí của phần `IN(...)` không phân biệt chữ hoa chữ thường
    const inRegex = /IN\s*\(/i; // Biểu thức chính quy không phân biệt chữ hoa chữ thường
    const inMatch = originalSQL.match(inRegex);
    if (!inMatch) {
        return [originalSQL]; // Không có điều kiện `IN`
    }

    // Tìm vị trí của `IN(` và phần trước điều kiện `IN(...)`
    const inIndex = inMatch.index;
    const beforeIN = originalSQL.substring(0, inIndex + 2); // Bao gồm "IN("

    // Phần sau điều kiện `IN(...)`
    const afterIN = originalSQL.substring(inIndex + 3).trim();
    const valuesString = afterIN.substring(0, afterIN.indexOf(')')).trim();
    const values = valuesString.split(',').map(v => v.trim().replace(/^'|'$/g, ''));

    // Tách danh sách giá trị thành các nhóm nhỏ hơn
    const valueChunks = chunkArray(values, chunkSize);
    // Tạo các câu SQL nhỏ hơn
    const sqlQueries = valueChunks.map(chunk => {
        // Tạo câu SQL với các giá trị nhỏ hơn
        const chunkSQL = beforeIN + generateSQL('', chunk);
        return chunkSQL;
        //return originalSQL.replace(valuesString, chunk.join(', '));
    });

    return sqlQueries;
}

function get_Conditions_Qty() {
    // Lấy nội dung văn bản từ phần tử
    let charCountText = document.getElementById("efox_tools_charCount").innerText;

    // Tách chuỗi trước dấu '/'
    let charCountBeforeSlash = charCountText.split('/')[0].trim();

    // Chuyển giá trị thành số để thực hiện tính toán
    let charCount = parseInt(charCountBeforeSlash);

    return charCount;
}

function normalizeINClause(sqlString) {
    // Biểu thức chính quy tìm kiếm chuỗi "IN(" hoặc "in(" không phân biệt số khoảng trắng và chữ hoa, chữ thường
    const regex = /\bin\s*\(/gi;

    // Thay thế tất cả các chuỗi phù hợp với "IN("
    return sqlString.replace(regex, 'IN(');
}