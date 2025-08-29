me_setup_sheet_in_db = sessionStorage.getItem("DB_NAME");
me_setup_sheet_in_sp = 'MES1.ME_SETUP_SHEET';
let script_select = '<script type="text/javascript" src="assets/js/pages/form_select2.js"></script>';
var ArrMachine = [];
var ArrModel = [];
let SheetList = [];
const script = `
                    <script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>
                    <script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>
                    <script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>
                    <script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>
                    <script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>
                    <script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>
                `;

class MachineSheet {
    constructor() {
        this.Machine_SN = "";
        this.SheetName = "";
        this.ModelName = "";
        this.ProgramName = "";
        this.Document = "";
        this.Machine_Type = "";
        this.Comment = "";
        this.Date = "";
        this.P_NO = "";
        this.P_Version = "";
        this.SetupSheet = [];
        this.SupportPin = "";
        this.Remarks = "";
        this.ECN_NO = "";
    }
}

class FeederSheet {
    constructor() {
        this.MACHINE_SN = "";
        this.SLOT_NO = "";
        this.FEEDER = "";
        this.MATERIAL_NO = "";
        this.AVL = "";
        this.QTY = "";
        this.PROCESS_FLAG = "";
        this.REPLACE_FLAG = "";
        this.LOCATION = "";
        this.NOZZLE_TYPE = "";
        this.NOZZLE_VALUE = "";
        this.PARTS_SPEC = "";
        this.PITCH = "";
    }
}
$(function () {
    $('#me_setup_sheet_function_name').html(function_name);
    // me_setup_sheet_search_all();
    me_setup_sheet_get_data();
    document.getElementById('btn_save').disabled = 'disabled';

    $("#me_setup_sheet_select_line").change(function () {
        SheetList = [];
        var selectElement = document.getElementById('me_setup_sheet_select_line');
        var line = selectElement.value;
        const machine = document.getElementById('me_setup_sheet_select_machine');
        machine.innerHTML = '';
        document.getElementById('btn_save').disabled = 'disabled';
        $("#me_setup_sheet_select_machine").select2({
            closeOnSelect: false, // Giữ dropdown mở khi chọn
            placeholder: "-----Select Machine-----",
            width: '100%'
        });
        $("#me_setup_sheet_select_machine").val('').trigger('change');
        for (var i = 0; i < ArrMachine.length; i++) {
            if (ArrMachine[i].LINE_NAME == line) {
                const option = document.createElement('option');
                option.value = ArrMachine[i].STATION_NAME; // Gia tr? c?a option
                option.text = ArrMachine[i].STATION_NAME; // Text hi?n th? c?a option
                machine.add(option);
            }
        }
        $("#me_setup_sheet_select_machine").on("select2:select", function (e) {
            // Không làm gì cả, để dropdown không đóng lại
            e.stopPropagation();
        });
    })
    $("#me_setup_sheet_product").change(function () {
        SheetList = [];
        document.getElementById('btn_save').disabled = 'disabled';
        var selectElement = document.getElementById('me_setup_sheet_product');
        var product = selectElement.value;
        const version = document.getElementById('me_setup_sheet_version');
        // Xoa t?t c? cac options hi?n co (n?u co)
        version.innerHTML = '';
        for (var i = 0; i < ArrModel.length; i++) {
            if (ArrModel[i].P_NO == product) {
                const option = document.createElement('option');
                option.value = ArrModel[i].P_VERSION; // Gia tr? c?a option
                option.text = ArrModel[i].P_VERSION;
                version.add(option);
            }
        }
        $("#me_setup_sheet_version").val($("#me_setup_sheet_version").find("option:first").val()).trigger('change');
    })
    $("#me_setup_sheet_version").change(function () {
        SheetList = [];
        document.getElementById('btn_save').disabled = 'disabled';
        var selectElement = document.getElementById('me_setup_sheet_version');
        var version = selectElement.value;
        var selectElement = document.getElementById('me_setup_sheet_product');
        var product = selectElement.value;
        for (var i = 0; i < ArrModel.length; i++) {
            if (ArrModel[i].P_NO == product && ArrModel[i].P_VERSION == version) {
                document.getElementById("me_setup_sheet_desc").value = ArrModel[i].P_DESC;
            }
        }
    })
    $("#me_setup_sheet_select_machine").change(function () {
        SheetList = [];
        document.getElementById('btn_save').disabled = 'disabled';
    })
    $("#me_setup_sheet_fileInput").change(function () {
        SheetList = [];
        document.getElementById('btn_save').disabled = 'disabled';
    })

});

async function me_setup_sheet_upload_submit() {
    try {
        var machines = "";
        $('#me_setup_sheet_select_machine option:selected').each(function () {
            machines += $(this).val() + ",";
        });
        machines = machines.slice(0, -1);
        if (machines == "") {
            me_setup_sheet_show_warning("Warning", "Please select a machine!");
            return false;
        }
        const me_setup_sheet_fileInput = document.getElementById('me_setup_sheet_fileInput');
        if (me_setup_sheet_fileInput.files.length === 0) {
            me_setup_sheet_show_warning("Warning", "Please choose a file!");
            return;
        }

        const file = me_setup_sheet_fileInput.files[0];
        const filename = file.name;

        // Kiểm tra định dạng file .xls
        if (!filename.toLowerCase().endsWith(".xls") && !filename.toLowerCase().endsWith(".xlsx")) {
            me_setup_sheet_show_warning("Warning", "Only support (.xls) or (.xlsx) file type!");
            return;
        }

        document.getElementById('btn_import').disabled = 'disabled';
        document.getElementById('btn_import').className = 'btn icon-spinner9';
        document.getElementById('btn_save').disabled = 'disabled';
        await me_setup_sheet_readExcel(
            machines,
            $("#me_setup_sheet_product option:selected").text(),
            $("#me_setup_sheet_version option:selected").text(),
            file
        );
        const waitUntilSheetListUpdated = () => {
            return new Promise((resolve) => {
                const interval = setInterval(() => {
                    if (SheetList.length > 0) {
                        clearInterval(interval); // Dừng kiểm tra khi SheetList có dữ liệu
                        resolve();
                    }
                }, 100); // Kiểm tra mỗi 100ms
            });
        };

        // Đợi SheetList có dữ liệu
        await waitUntilSheetListUpdated();
        console.log(SheetList);
        remove_old_add_new_table('me_setup_sheet_div_table', 'me-setup-sheet-show-data');
        remove_old_add_new_table('me_setup_sheet_feeder_div_table', 'me-setup-sheet-feeder-show-data');
        me_setup_sheet_show_datagrid(SheetList, '#me-setup-sheet-show-data', '#me_setup_sheet_div_table');

    } catch (error) {
        document.getElementById('btn_save').disabled = 'disabled';
        me_setup_sheet_show_warning("Upload failed: ", error);
    }
}

function me_setup_sheet_readExcel(machines, product, version, file) {
    return new Promise((resolve, reject) => {
        try {
            let machine_slide = null;
            machines = machines.trim().replace(/,$/, '');
            let station_list = machines.split(',');
            let machine_list = [...station_list]; // Sao chép station_list thành mảng machine_list
            const filename = file.name;

            setTimeout(() => {
                SheetList = [];
                const reader = new FileReader();
                reader.onerror = function (error) {

                    reject(new Error("Failed to read file." + error));
                    return;
                };
                reader.onload = function (e) {
                    const data = new Uint8Array(e.target.result);
                    const workbook = XLSX.read(data, { type: 'array' });

                    if (machine_list.length > workbook.SheetNames.length) {
                        SheetList = [];

                        reject(new Error("Select machines number are more than sheets number!"));
                        return;
                    }
                    let Machine_name = machine_list[0];
                    machine_slide = Machine_name;
                    let lineFlag = false;
                    workbook.SheetNames.forEach(sheetName => {
                        const worksheet = workbook.Sheets[sheetName];

                        if (sheetName.toUpperCase().startsWith("SHEET")) {
                            return;
                        }
                        //khác F07
                        let p_no = (worksheet['B3'] ? worksheet['B3'].v : "");
                        //khác F07
                        let StrYinYang_Flag = "N";
                        if (p_no.trim().toUpperCase() !== product.trim().toUpperCase()) {
                            SheetList = [];
                            reject(new Error("Sheet ModelName is different from the product you selected.!"));
                            console.log(p_no.trim().toUpperCase() + "<>" + product.trim().toUpperCase());
                            return;
                        }
                        let temp = filename.split('_');
                        //f07 có let xl_ver =(worksheet['C4'] ? worksheet['C4'].v : "");
                        let machine_sheet = new MachineSheet(); // Tạo đối tượng MachineSheet với Machine_SN là item
                        machine_sheet = machine_sheet || {};
                        machine_sheet.SheetName = sheetName.toUpperCase(); //製表名 TOP(HSP1)A2S505
                        machine_sheet.ModelName = p_no.trim().toUpperCase(); //機種料號 573146-008-00
                        machine_sheet.ProgramName = (worksheet['E3'] ? worksheet['E3'].v : "");
                        machine_sheet.Document = (worksheet['B4'] ? worksheet['B4'].v : ""); //khác F07
                        machine_sheet.Machine_Type = (worksheet['E4'] ? worksheet['E4'].v : ""); //機台類型 F209
                        machine_sheet.Comment = (worksheet['B5'] ? worksheet['B5'].v : ""); //khác F07
                        machine_sheet.Date = (worksheet['E5'] ? worksheet['E5'].v : "");
                        machine_sheet.P_NO = product.trim().toUpperCase();
                        machine_sheet.P_Version = version.trim().toUpperCase();
                        //f07 có machine_sheet.ECN_NO = xl_ver;
                        let topname = machine_sheet.SheetName.trim();
                        if (Machine_name != null && lineFlag == false) {
                            let lineName;
                            const parts = topname.split(")");
                            lineName = parts[1].substring(3);

                            if (Machine_name.substring(0, 3) !== "FH3") {
                                lineName = lineName.toUpperCase().replace(/H|G/g, "");
                            } else {
                                lineName = lineName.substring(0, 2);
                            }

                            // Kiểm tra điều kiện strBU và giá trị đầu tiên của lineName
                            if (lineName.substring(0, 1) === "A") {
                                const dictionary = {
                                    "A1": "A1", "A2": "A2", "A3": "A3", "A4": "A4", "A5": "A5", "A6": "A6", "A7": "A7", "A8": "A8", "A9": "A9", "AA": "AA",
                                    "B1": "B1", "B2": "B2", "B3": "B3", "B4": "B4", "B5": "B5", "B6": "B6", "B7": "B7", "B8": "B8", "B9": "B9", "BA": "BA",
                                    "BB": "BB", "BC": "BC", "BD": "BD", "BE": "BE", "BF": "BF", "BG": "BG"
                                };

                                // Kiểm tra lineName trong dictionary và so sánh với giá trị trong machine_list
                                if (dictionary[lineName] && dictionary[lineName] === Machine_name.substring(3, 5)) {
                                    lineFlag = true;
                                }

                                // Nếu lineFlag vẫn là false và machine_list có phần tử
                                if (!lineFlag && machine_list.length > 0) {
                                    let err = CheckLine2(strprogramName, machine_list);
                                    if (err) {
                                        SheetList = [];
                                        reject(new Error(err));
                                        return;
                                    }
                                }
                            }
                        }
                        const idx_m = machine_sheet.SheetName.indexOf("(");
                        const idx_n = machine_sheet.SheetName.indexOf(")");

                        if ((idx_n - idx_m - 1) < 1) {
                            SheetList = [];

                            console.log(m_type);
                            reject(new Error("Error Machine Type in SheetName:" + machine_sheet.SheetName));
                            return;
                        }

                        const m_type = machine_sheet.SheetName.substring(idx_m + 1, idx_n); // lấy phần 'HSP1' từ 'TOP(HSP1)A2S505'
                        let section_machine;
                        if (machine_slide.length == 9) {
                            section_machine = machine_slide.substring(6, 7); // F71
                        }
                        else {
                            section_machine = machine_slide.substring(5, 6);
                        }


                        if (m_type.startsWith("HSP") || m_type.startsWith("S")) {
                            let tmp_type = `${section_machine}H${m_type.replace("HSP", "")}`;

                            if (m_type.startsWith("S")) {
                                tmp_type = `${section_machine}G${m_type.replace("SONY-", "")}`;
                            }

                            for (let i = 0; i < machine_list.length; i++) {
                                const item = machine_list[i].toUpperCase();
                                if (item.endsWith(tmp_type)) {
                                    machine_sheet.Machine_SN = item;
                                    machine_list.splice(i, 1); // Xóa mục sau khi tìm thấy
                                    break;
                                }
                            }
                        } //F02 lấy tên line
                        else if (m_type.startsWith("GSM")) {
                            let tmp_type = `${section_machine}G${m_type.replace("GSM", "")}`;
                            for (let i = 0; i < machine_list.length; i++) {
                                const item = machine_list[i].toUpperCase();
                                if (item.endsWith(tmp_type)) {
                                    machine_sheet.Machine_SN = item;
                                    machine_list.splice(i, 1); // Xóa mục sau khi tìm thấy
                                    break;
                                }
                            }
                        } //end F02 lấy tên line
                        else if (m_type.startsWith("NPM")) {
                            let tmp_type = `${section_machine}H${m_type.replace("NPM-TTNPM-", "")}`;

                            if (m_type.startsWith("NPM-D3")) {
                                tmp_type = `${section_machine}H${m_type.replace("NPM-D3H", "")}`;
                            }
                            if (m_type.startsWith("NPM-TTG")) {
                                tmp_type = `${section_machine}G${m_type.replace("NPM-TTG", "")}`;
                            }

                            for (let i = 0; i < machine_list.length; i++) {
                                const item = machine_list[i].toUpperCase();
                                if (item.endsWith(tmp_type)) {
                                    machine_sheet.Machine_SN = item;
                                    machine_list.splice(i, 1); // Xóa mục sau khi tìm thấy
                                    break;
                                }
                            }
                        } else {
                            SheetList = [];
                            console.log(m_type);
                            reject(new Error("Error Machine Type in SheetName:" + machine_sheet.SheetName));
                            return;
                        }
                        const ListFeeder = [];
                        let idx = 7;

                        while (worksheet[`A${idx}`]?.v !== "~THE  END~") {
                            if (idx >= 307) { // Giới hạn 300 dòng
                                SheetList = [];
                                reject(new Error("Setup Sheet have not flag of the end!"));
                                return;
                            }
                            const slotNo = worksheet[`A${idx}`]?.v?.toString().trim().toUpperCase() || '';
                            const intTemp = slotNo.indexOf("~");
                            if (intTemp > 0) {
                                const slotnoS = slotNo.substring(0, 3);
                                const slotnoE = slotNo.substring(intTemp + 1, intTemp + 4);

                                console.log(worksheet['E4']?.v?.toString().trim().toUpperCase() || '');
                                if (
                                    (worksheet['E4']?.v?.toString().trim().toUpperCase() || '') !== "PANASONIC" &&
                                    (
                                        (parseInt(slotnoS, 10) % 2 !== 0 && parseInt(slotnoE, 10) % 2 === 0) ||
                                        (parseInt(slotnoS, 10) % 2 === 0 && parseInt(slotnoE, 10) % 2 !== 0)
                                    )
                                ) {
                                    SheetList = [];
                                    reject(new Error("SLOT NO is error!(" + slotnoS + "-" + slotnoE + ")This Sheet[" + machine_sheet.SheetName + "] The " + idx + "Row"));
                                    return;
                                }
                                const nextIx = (worksheet['E4']?.v?.toString().trim().toUpperCase() || '') !== "PANASONIC" ? 2 : 1;
                                let replaceFlag = !worksheet[`A${idx + 1}`] && worksheet[`C${idx + 1}`];
                                for (let ix = parseInt(slotnoS); ix <= parseInt(slotnoE); ix += nextIx) {
                                    const feedern = {};
                                    feedern.MACHINE_SN = machine_sheet.Machine_SN;
                                    feedern.SLOT_NO = ix.toString();
                                    const feederTypen = worksheet[`B${idx}`]?.v?.toString().trim().toUpperCase() || ''; // Nếu không có giá trị thì trả về chuỗi rỗng
                                    if (feederTypen === "TRAY") {
                                        feedern.PITCH = "";
                                        feedern.FEEDER = feederTypen;
                                    } else if (machine_sheet.Machine_SN) {
                                        feedern.FEEDER = convertFeeder(machine_sheet.Machine_SN, feederTypen);
                                        feedern.PITCH = "";
                                    } else {
                                        feedern.FEEDER = ""; feedern.PITCH = "";
                                    }
                                    feedern.MATERIAL_NO = worksheet[`C${idx}`]?.v?.toString().trim().toUpperCase() || "";
                                    feedern.AVL = worksheet[`D${idx}`]?.v?.toString().trim().toUpperCase() || "";;
                                    feedern.QTY = ix === parseInt(slotnoS) ? parseInt(worksheet[`F${idx}`]?.v?.toString().trim() || "0").toString() : "0";
                                    feedern.NOZZLE_VALUE = worksheet[`J${idx}`]?.v?.toString().trim().toUpperCase() || "N/A";
                                    feedern.NOZZLE_TYPE = worksheet[`H${idx}`]?.v?.toString().trim().toUpperCase() || "N/A";
                                    feedern.PARTS_SPEC = worksheet[`I${idx}`]?.v?.toString().trim().toUpperCase() || "";
                                    feedern.LOCATION = worksheet[`G${idx}`]?.v?.toString().trim().toUpperCase() || "";
                                    let programName = machine_sheet.ProgramName;
                                    if (StrYinYang_Flag === "Y") {
                                        feedern.PROCESS_FLAG = worksheet[`G${idx}`]?.v?.toString().trim().toUpperCase() || "";
                                    } else {
                                        const pronam = programName.split('-').slice(-2)[0];
                                        feedern.PROCESS_FLAG = pronam.charAt(pronam.length - 2);
                                    }
                                    if (!["B", "T", "D"].includes(feedern.PROCESS_FLAG) && feedern.SLOT_NO) {
                                        SheetList = [];
                                        reject(new Error("Can't get data from bot or top"));
                                        return;
                                    }
                                    if ((feedern.SLOT_NO && !feedern.FEEDER) || (!feedern.SLOT_NO && feedern.FEEDER)) {
                                        SheetList = [];
                                        reject(new Error(" This Sheet[" + machine_sheet.SheetName + "] The " + idx + " Row Have Error,Pls Check ImportFile!"));
                                        return;
                                    }
                                    feedern.REPLACE_FLAG = replaceFlag ? "1" : "0";
                                    ListFeeder.push(feedern);
                                }
                            } else {
                                const feeder = {};
                                feeder.MACHINE_SN = machine_sheet.Machine_SN;
                                feeder.SLOT_NO = worksheet[`A${idx}`]?.v?.toString().trim().toUpperCase() || "";
                                const feederType = worksheet[`B${idx}`]?.v?.toString().trim().toUpperCase() || ''; // Nếu không có giá trị thì trả về chuỗi rỗng
                                if (feederType === "TRAY") {
                                    feeder.PITCH = '';
                                    feeder.FEEDER = feederType;
                                } else if (feederType) {
                                    const strP = feederType.substring(0, 5);
                                    const strlist = strP.split('/');
                                    if (strlist.length > 1 && strlist[1]) {
                                        feeder.PITCH = strlist[1].substring(0, 2).replace("M", "");
                                    } else {
                                        const pitchMapping = { "8M": "8", "16M": "1", "12M": "1", "24M": "2" };
                                        feeder.PITCH = pitchMapping[feederType] || "0";
                                    }
                                    if (machine_sheet.Machine_SN) {
                                        feeder.FEEDER = convertFeeder(machine_sheet.Machine_SN, feederType);
                                    }
                                    else {
                                        feeder.FEEDER = feederType;
                                    }
                                } else {
                                    feeder.FEEDER = "";
                                    feeder.PITCH = "";
                                }
                                feeder.MATERIAL_NO = worksheet[`C${idx}`]?.v?.toString().trim().toUpperCase() || "";
                                feeder.AVL = worksheet[`D${idx}`]?.v?.toString().trim().toUpperCase() || "";
                                feeder.QTY = parseInt(worksheet[`F${idx}`]?.v?.toString().trim() || "0");
                                feeder.NOZZLE_VALUE = worksheet[`J${idx}`]?.v?.toString().trim().toUpperCase() || "N/A";
                                feeder.NOZZLE_TYPE = worksheet[`H${idx}`]?.v?.toString().trim().toUpperCase() || "N/A";
                                feeder.PARTS_SPEC = worksheet[`I${idx}`]?.v?.toString().trim().toUpperCase() || "";
                                feeder.LOCATION = worksheet[`G${idx}`]?.v?.toString().trim().toUpperCase() || "";

                                let programName = machine_sheet.ProgramName;
                                if (StrYinYang_Flag === "Y") {
                                    feeder.PROCESS_FLAG = worksheet[`G${idx}`]?.v?.toString().trim().toUpperCase() || "";
                                } else {

                                    feeder.PROCESS_FLAG = programName.charAt(programName.length - 2);
                                }

                                if (!["B", "T", "D"].includes(feeder.PROCESS_FLAG) && feeder.SLOT_NO) {
                                    SheetList = [];
                                    reject(new Error("Can't get data from bot or top"));
                                    return;
                                }
                                if ((feeder.SLOT_NO === "" && feeder.FEEDER !== "") ||
                                    (feeder.SLOT_NO !== "" && feeder.FEEDER === "")) {
                                    SheetList = [];
                                    reject(new Error("This Sheet[" + machine_sheet.SheetName + "] The " + idx + " Row Have Error,Pls Check ImportFile!"));
                                    return;

                                }

                                feeder.REPLACE_FLAG = (!feeder.SLOT_NO || !worksheet[`A${idx + 1}`]) ? "1" : "0";
                                ListFeeder.push(feeder);
                            }
                            idx++;
                        }

                        idx = idx + 2;
                        machine_sheet.SupportPin = (worksheet[`B${idx}`] ? worksheet[`B${idx}`].v : "");
                        idx++;
                        machine_sheet.Remarks = (worksheet[`B${idx}`] ? worksheet[`B${idx}`].v : "");
                        machine_sheet.SetupSheet = ListFeeder;

                        if (machine_sheet) {
                            SheetList.push({ ...machine_sheet });
                        } else {
                            SheetList = [];
                            reject(new Error("Machine_sheet is not initialized!"));
                            return;
                        }

                    });
                    machine_list.forEach(item => {
                        let machine_sheet = new MachineSheet(item); // Tạo đối tượng MachineSheet với Machine_SN là item
                        if (machine_sheet) {
                            // Sử dụng spread operator để sao chép đối tượng
                            SheetList.push({ ...machine_sheet });
                        } else {
                            SheetList = [];
                            reject(new Error("Machine_sheet is not initialized!"));
                            return;
                        }
                    });
                    document.getElementById('btn_save').disabled = '';
                    resolve(SheetList);
                };
                reader.readAsArrayBuffer(file);
                document.getElementById('btn_import').disabled = '';
                document.getElementById('btn_import').className = 'btn icon-joystick_add';

            }, 500);

        }
        catch (error) {
            reject(error); // Báo lỗi nếu có
        }
    });

}
async function me_setup_sheet_CheckSetupSheet(SheetList) {
    for (const msheet of SheetList) {
        if (!msheet.Machine_SN || !msheet.SheetName) continue;
        const data_input =
        {
            IN_DB: me_setup_sheet_in_db,
            IN_SP: me_setup_sheet_in_sp,
            IN_EVENT: "CHECK_SETUP_SHEET",
            IN_DATA: `${msheet.ProgramName.toString().padEnd(30, ' ')}${msheet.SheetName.toString().padEnd(30, ' ')}${msheet.P_NO.toString().padEnd(30, ' ')}${msheet.P_Version.toString().padEnd(30, ' ')}${msheet.Machine_SN.toString().padEnd(30, ' ')}${msheet.Machine_Type.toString().padEnd(30, ' ')}${msheet.Document.toString().padEnd(30, ' ')}${msheet.SupportPin.toString().padEnd(30, ' ')}${msheet.Comment.toString().padEnd(30, ' ')}`
        };
        try {
            const response = await call_api(data_input);
            if (response.Message.substring(0, 2).toUpperCase() === 'OK') {
                runFlag = true;
                pNo = msheet.P_NO;
                pVersion = msheet.P_Version;
                console.log('check setup sheet', msheet.SheetName);
            }
            else {

                me_setup_sheet_show_warning("Warning", response.Message);
                console.log("loi khi check" + response.Message);
                return false;
            }
        }
        catch (error) {
            me_setup_sheet_show_warning("Warning", error);
            return false;
        }

    }
    return true;
}
async function me_setup_sheet_SaveClick() {

    if (SheetList.length === 0) {
        me_setup_sheet_show_warning("Warning", "NO DATA");
        return false;
    }

    let runFlag = false;
    let pNo = "";
    let pVersion = "";
    document.getElementById('btn_save').disabled = 'disabled';
    $('#me_setup_sheet_div_manin').block();
    const success = await me_setup_sheet_CheckSetupSheet(SheetList);
    if (!success) {
        $('#me_setup_sheet_div_manin').unblock();
        return false;
    }
    // const apiPromises = SheetList.map(async (msheet) => {
    //     // Kiểm tra các thuộc tính cần thiết
    //     if (!msheet.Machine_SN || !msheet.SheetName) return;

    //     const data_input = {
    //         IN_DB: me_setup_sheet_in_db,
    //         IN_SP: me_setup_sheet_in_sp,
    //         IN_EVENT: "CHECK_SETUP_SHEET",
    //         IN_DATA: `${msheet.ProgramName.padEnd(30, ' ')}${msheet.SheetName.padEnd(30, ' ')}${msheet.P_NO.padEnd(30, ' ')}${msheet.P_Version.padEnd(30, ' ')}${msheet.Machine_SN.padEnd(30, ' ')}${msheet.Machine_Type.padEnd(30, ' ')}${msheet.Document.padEnd(30, ' ')}${msheet.SupportPin.padEnd(30, ' ')}${msheet.Comment.padEnd(30, ' ')}`
    //     };
    //     // Gọi API và xử lý kết quả
    //     try {
    //         const response = await call_api(data_input);
    //         if (response.Message.substring(0, 2).toUpperCase() === 'OK') {
    //             runFlag = true;
    //             pNo = msheet.P_NO;
    //             pVersion = msheet.P_Version;
    //         } else {
    //             throw new Error(response.Message);
    //         }
    //     } catch (error) {
    //         me_setup_sheet_show_warning("Warning", error);
    //         throw error;
    //     }
    // });
    // await Promise.all(apiPromises);

    console.log("✅ Đã xử lý xong tất cả setup sheet, tiếp tục bước kế tiếp...");
    let smt_code_list = "";
    let smt_code = "";
    for (const msheet of SheetList) {
        try {   // Kiểm tra các thuộc tính cần thiết
            if (!msheet.Machine_SN || !msheet.SheetName) continue;

            const data_input = {
                IN_DB: me_setup_sheet_in_db,
                IN_SP: me_setup_sheet_in_sp,
                IN_EVENT: "SAVE_SETUP_SHEET",
                IN_DATA: `${msheet.ProgramName.toString().padEnd(30, ' ')}${msheet.SheetName.toString().padEnd(30, ' ')}${msheet.P_NO.toString().padEnd(30, ' ')}${msheet.P_Version.toString().padEnd(30, ' ')}${msheet.Machine_SN.toString().padEnd(30, ' ')}${msheet.Machine_Type.toString().padEnd(30, ' ')}${msheet.Document.toString().padEnd(30, ' ')}${msheet.SupportPin.toString().padEnd(30, ' ')}${msheet.Comment.toString().padEnd(30, ' ')}${msheet.Remarks.toString().padEnd(30, ' ')}${sessionStorage.getItem("IP_CLIENT").trim().padEnd(30, ' ')}${sessionStorage.getItem("EMP_NO").padEnd(30, ' ')}`
            };

            // Gọi API chính
            const response = await call_api(data_input);
            if (response.Message.substring(0, 2).toUpperCase() === "OK") {
                smt_code_list += response.Message.substring(3, 9).trim().toUpperCase() + "','";
                smt_code = response.Message.substring(3, 9).toUpperCase();
                console.log('da luu setupshet', smt_code);
                let seq = 0;
                let parent_feeder = new FeederSheet();
                let slotReplaces = [];
                let parentMaterial = "";
                let ReplaceQty = "0";

                for (const feeder of msheet.SetupSheet) {
                    seq++;

                    if (feeder.SLOT_NO && feeder.SLOT_NO.trim() !== "") {


                        const feeder_input = {
                            IN_DB: me_setup_sheet_in_db,
                            IN_SP: me_setup_sheet_in_sp,
                            IN_EVENT: "SAVE_FEEDER",
                            IN_DATA: `${smt_code.toString().padEnd(30, ' ')}${feeder.SLOT_NO.toString().padEnd(30, ' ')}${feeder.FEEDER.toString().padEnd(30, ' ')}${feeder.MATERIAL_NO.toString().padEnd(30, ' ')}${String(feeder.QTY).toString().padEnd(30, ' ')}${String(seq).toString().padEnd(30, ' ')}${feeder.PROCESS_FLAG.toString().padEnd(30, ' ')}${feeder.REPLACE_FLAG.toString().padEnd(30, ' ')}${feeder.NOZZLE_TYPE.toString().padEnd(30, ' ')}${feeder.NOZZLE_VALUE.toString().padEnd(30, ' ')}${feeder.PITCH.toString().padEnd(30, ' ')}${sessionStorage.getItem("EMP_NO").toString().padEnd(30, ' ')}${feeder.AVL.toString().padEnd(30, ' ')}`
                        };

                        const feeder_response = await call_api(feeder_input);
                        if (feeder_response.Message.substring(0, 2).toUpperCase() !== "OK") {
                            console.log("Lỗi lưu feeder:", feeder_input, feeder_response.Message);
                            await me_setup_sheet_RollBack(smt_code_list, feeder_response.Message);
                            $('#me_setup_sheet_div_manin').unblock();
                            return false;
                        }
                        else {
                            console.log('da luu SAVE_FEEDER');
                        }

                        // Lưu location
                        const locations = feeder.LOCATION.trim().toUpperCase().split(",");
                        for (const location of locations) {
                            if (location.trim() !== "") {
                                const location_input = {
                                    IN_DB: me_setup_sheet_in_db,
                                    IN_SP: me_setup_sheet_in_sp,
                                    IN_EVENT: "SAVE_LOCATION",
                                    IN_DATA: `${smt_code.toString().padEnd(30, ' ')}${feeder.SLOT_NO.toString().padEnd(30, ' ')}${feeder.MATERIAL_NO.toString().padEnd(30, ' ')}${location.toString().padEnd(30, ' ')}`
                                };

                                const location_response = await call_api(location_input);
                                if (location_response.Message.substring(0, 2).toUpperCase() !== "OK") {
                                    console.log("Lỗi lưu location:", location_input, location_response.Message);
                                    await me_setup_sheet_RollBack(smt_code_list, location_response.Message);
                                    $('#me_setup_sheet_div_manin').unblock();
                                    return false;
                                } else {
                                    console.log('da luu SAVE_LOCATION');
                                }
                            }
                        }
                        if (parent_feeder !== null) {
                            if (parent_feeder.SLOT_NO === "" && feeder.SLOT_NO !== null) {
                                slotReplaces = []; // Clear slotReplaces
                                parentMaterial = ""; // Reset parentMaterial
                                ReplaceQty = "0"; // Reset ReplaceQty
                            }
                        }
                        // Handle replacement logic
                        if (feeder.REPLACE_FLAG === "1") {
                            parentMaterial = feeder.MATERIAL_NO;
                            ReplaceQty = feeder.QTY !== "0" ? feeder.QTY : ReplaceQty;
                            slotReplaces.push(feeder.SLOT_NO.trim().toUpperCase());
                        }
                    }
                    else {
                        console.log(parentMaterial + ',' + ReplaceQty + ',' + slotReplaces)
                        if (parent_feeder !== null) {
                            for (const slotReplace of slotReplaces) {
                                const feeder_slot_replace_input = {
                                    IN_DB: me_setup_sheet_in_db,
                                    IN_SP: me_setup_sheet_in_sp,
                                    IN_EVENT: "SAVE_FEEDER_SLOT_REPLACE",
                                    IN_DATA: `${smt_code.toString().padEnd(30, ' ')}${slotReplace.toString().padEnd(30, ' ')}${msheet.P_NO.toString().padEnd(30, ' ')}${msheet.P_Version.toString().padEnd(30, ' ')}${parentMaterial.toString().padEnd(30, ' ')}${feeder.MATERIAL_NO.toString().padEnd(30, ' ')}${ReplaceQty.toString().toString().padEnd(30, ' ')}${sessionStorage.getItem("EMP_NO").toString().padEnd(30, ' ')} ${feeder.LOCATION.toString().padEnd(200, ' ')}`
                                };

                                const feeder_slotreplace = await call_api(feeder_slot_replace_input);
                                if (feeder_slotreplace.Message.substring(0, 2).toUpperCase() !== "OK") {
                                    console.log("Lỗi lưu slotReplace:", feeder_slot_replace_input, feeder_slotreplace.Message);
                                    await me_setup_sheet_RollBack(smt_code_list, feeder_slotreplace.Message);
                                    $('#me_setup_sheet_div_manin').unblock();
                                    return false;
                                }
                                else {
                                    console.log('da luu SAVE_FEEDER_NO_SLOT');
                                }

                            };
                            console.log("da luu parent_feeder null");
                        }

                    }

                    parent_feeder = feeder;
                }
            } else {
                console.log("Lỗi lưu setup sheet:", data_input, response.Message);
                await me_setup_sheet_RollBack(smt_code_list, response.Message);
                $('#me_setup_sheet_div_manin').unblock();
                return false;
            }
        } catch (error) {
            console.log("Lỗi xảy ra:", error);
            await me_setup_sheet_RollBack(smt_code_list, error);
            $('#me_setup_sheet_div_manin').unblock();
            return false;
        }
    }
    console.log("Tất cả API đã hoàn thành thành công.");
    me_setup_sheet_show_success('OK', 'Add Success');
    $('#me_setup_sheet_div_manin').unblock();
    return true;
}

function CheckLine2(strprogramName, machine_list) {
    let lineNameTrenFile;
    const programNameArray = strprogramName.split('-');
    if (programNameArray.length > 2) {
        lineNameTrenFile = programNameArray[2].substring(0, 2);
    } else {
        lineNameTrenFile = programNameArray[1].substring(0, 2);
    }

    // Xử lý lineNameTrenFile: đổi thành chữ hoa và xóa các ký tự "H", "G"
    lineNameTrenFile = lineNameTrenFile.toUpperCase().replace(/H|G/g, "");

    // Lấy LineTrenWeb từ phần tử đầu tiên trong machine_list
    const LineTrenWeb = machine_list[0].substring(3, 5);
    let ToCoso10;

    // Trường hợp LineTrenWeb kết thúc bằng "G"
    if (LineTrenWeb.substring(1) === "G") {
        ToCoso10 = 16;
    } else {
        ToCoso10 = parseInt(LineTrenWeb.substring(1), 16);
    }

    let LineWebToSo10;

    // Xử lý LineWebToSo10 dựa trên các điều kiện
    if (machine_list[0].startsWith("A21")) {
        LineWebToSo10 = "A" + ToCoso10;
    } else if (machine_list[0].startsWith("B12") == 0) {
        LineWebToSo10 = ToCoso10.toString().padStart(2, "0");
    } else {
        LineWebToSo10 = LineTrenWeb[0] + ToCoso10.toString().padStart(2, "0");
    }

    // So sánh lineNameTrenFile với LineWebToSo10 và trả về thông báo lỗi nếu không khớp
    if (lineNameTrenFile !== LineWebToSo10) {
        return `Line name different File: File:${lineNameTrenFile} | Web:${LineWebToSo10}`;

    }
    return null;
}
function convertFeeder(machineSN, feederType) {
    if (!feederType || feederType.trim() === "") {
        return feederType;
    }
    let cFeederType = "";
    try {

        let machineTemp = (ArrMachine.find(machine => machine.STATION_NAME === machineSN) || { MACHINE_SN: "" }).MACHINE_SN;
        if (machineTemp === "") {
            cFeederType = feederType;
        } else {
            if (machineTemp === "DIEN") {
                feederType = feederType.trim();
                let feederTemp = feederType.substring(0, 2);

                if (feederTemp === "8/") {
                    cFeederType = "GIC-0808";
                } else if (feederTemp === "12" || feederTemp === "16") {
                    cFeederType = "GIC-1216";
                } else if (feederTemp === "24" || feederTemp === "32") {
                    cFeederType = "GIC-2432";
                } else if (feederTemp === "44" || feederTemp === "56") {
                    cFeederType = "GIC-4456";
                } else if (feederTemp === "72" || feederTemp === "36") {
                    cFeederType = "GIC-7236";
                } else if (feederType.toUpperCase() === "TRAY") {
                    cFeederType = "TRAY";
                } else if (["GIC-0808", "GIC-1216", "GIC-2432", "GIC-4456"].includes(feederType.toUpperCase())) {
                    cFeederType = feederType;
                }
            } else {
                cFeederType = feederType;
            }
        }

        return cFeederType;
    } catch (ex) {
        return ex.message;
    }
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
        // newTable.classList.add("table", "datatable-basic", "datatable-button-init-basic", "table-bordered", "table-striped", "table-hover");
        divTable.appendChild(newTable);

    }
    catch (error) {
    }
}


async function me_setup_sheet_get_data() {
    try {
        data_input = {
            'IN_DB': me_setup_sheet_in_db,
            'IN_SP': me_setup_sheet_in_sp,
            'IN_EVENT': 'GET_DATA',
            'IN_DATA': "{'INPUT' : 'NO NEED'}"
        }
        await call_api(data_input)
            .then(response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK') {
                    var dt = RemoveNull(response.Data);
                    if (dt.length > 0) {
                        const selectElement1 = document.getElementById('me_setup_sheet_select_line');
                        selectElement1.innerHTML = '';
                        const selectElement2 = document.getElementById('me_setup_sheet_product');
                        selectElement2.innerHTML = '';
                        const uniqueLineNames = new Set();
                        const uniqueProduct = new Set();
                        for (var i = 0; i < dt.length; i++) {
                            const lineName = dt[i].LINE_NAME.trim();
                            const Product = dt[i].P_NO.trim();
                            if (dt[i].STATION_NAME != "" & dt[i].LINE_NAME != "") {
                                if (!uniqueLineNames.has(lineName)) {
                                    // Kiểm tra xem lineName đã tồn tại trong Set chưa
                                    uniqueLineNames.add(lineName); // Thêm lineName vào Set nếu chưa có
                                    const option = document.createElement('option');
                                    option.value = dt[i].LINE_NAME; // Gia tr? c?a option
                                    option.text = dt[i].LINE_NAME; // Text hi?n th? c?a option
                                    selectElement1.add(option);
                                }
                                ArrMachine.push({
                                    LINE_NAME: dt[i].LINE_NAME,
                                    STATION_NAME: dt[i].STATION_NAME,
                                    MACHINE_SN: dt[i].MACHINE_SN
                                });
                            }

                            if (dt[i].P_NO != "" & dt[i].P_VERSION != "" & dt[i].P_DESC != "") {
                                if (!uniqueProduct.has(Product)) {
                                    // Kiểm tra xem lineName đã tồn tại trong Set chưa
                                    uniqueProduct.add(Product); // Thêm lineName vào Set nếu chưa có
                                    const option = document.createElement('option');
                                    option.value = dt[i].P_NO; // Gia tr? c?a option
                                    option.text = dt[i].P_NO; // Text hi?n th? c?a option
                                    selectElement2.add(option);
                                }
                                ArrModel.push({
                                    P_NO: dt[i].P_NO,
                                    P_VERSION: dt[i].P_VERSION,
                                    P_DESC: dt[i].P_DESC
                                });
                            }
                        }
                        $("#me_setup_sheet_select_line").val("").trigger('change');
                        $("#me_setup_sheet_product").val("").trigger('change');

                    }
                }
                else {
                    me_setup_sheet_show_error("Call API Fail", "NO data LINE!");
                    console.log(response.Data);
                }
            })
            .catch(error => {
                me_setup_sheet_show_error("Call API Fail", error);
            });
    }
    catch (error) {

    }
}


function me_setup_sheet_show_datagrid(dt, id_table, div_table) {

    /*-----Begin Add thead-----*/
    let thead = ' <table id="' + id_table.substring(1) + '"    class="table datatable-basic datatable-button-init-basic table-bordered table-striped table-hover"><thead><tr class="bg-primary">';
    thead += '<th>NO</th>';
    // Tạo header từ các cột của đối tượng đầu tiên
    $.each(dt[0], function (i, dt_thead) {
        if (i.trim().toUpperCase() == 'RADIO' || i.trim().toUpperCase() == 'CHECKBOX')
            thead += '<th></th>';
        else
            thead += '<th>' + i.toUpperCase() + '</th>';
    });
    thead += '</tr></thead>';
    /*-----End Add thead------*/

    /*-----Begin Add tbody-----*/
    let tbody = '<tbody>';
    // Tạo các hàng dữ liệu
    let count = 0;
    $.each(dt, function (i, dt_tbody) {
        let rowClass = ''; // Biến lưu class của dòng (nếu cần đổi màu)
        let isSheetNameEmpty = false; // Biến xác định nếu SHEETNAME trống
        count++;
        tbody += '<tr>'; // Bắt đầu dòng
        tbody += '<td>' + (count || '') + '</td>';
        $.each(dt_tbody, function (key, val_data) {
            if (key.trim().toUpperCase() === 'SETUPSHEET') {
                tbody += '<td class="text-center">' + val_data.length + '</td>'; // Đếm số lượng phần tử trong SetupSheet
            } else if (key.trim().toUpperCase() === 'SHEETNAME') {
                if (!val_data) { // Nếu SHEETNAME rỗng
                    isSheetNameEmpty = true; // Đánh dấu là rỗng
                }
                tbody += '<td class="text-center">' +
                    (val_data
                        ? '<a href="#" data-val="' + val_data + '" id="' + val_data + '" onclick="me_setup_sheet_ClickFeederList(\'' + val_data + '\')"><u>' + val_data + '</u></a>'
                        : '') +
                    '</td>';
            }
            else if (key.trim().toUpperCase() === 'MACHINE_SN') {
                if (!val_data) { // Nếu SHEETNAME rỗng
                    isSheetNameEmpty = true; // Đánh dấu là rỗng
                } tbody += '<td class="text-center">' + (val_data || '') + '</td>';
            } else {
                tbody += '<td class="text-center">' + (val_data || '') + '</td>'; // Thêm giá trị hoặc chuỗi rỗng nếu không có dữ liệu
            }
        });

        // Nếu SHEETNAME rỗng, thêm class màu vàng cho dòng
        if (isSheetNameEmpty) {
            rowClass = 'style="background-color: yellow;"';
        }

        tbody = tbody.replace('<tr>', `<tr ${rowClass}>`); // Gán class cho dòng
        tbody += '</tr>'; // Kết thúc dòng
    });
    if (tbody == '<tbody>') {
        tbody += '<tr><td>NO DATA</td></tr>';;
    }
    else {

        tbody += '</tbody>' + script + ' </table>';
    }
    $(div_table).html(thead + tbody);
    $('.table').removeClass("datatable-button-init-basic");
}
function me_setup_sheet_ClickFeederList(feederName) {
    remove_old_add_new_table('me_setup_sheet_feeder_div_table', 'me-setup-sheet-feeder-show-data');

    me_setup_sheet_ShowFeederList(SheetList, feederName, '#me-setup-sheet-feeder-show-data', '#me_setup_sheet_feeder_div_table');
}
function me_setup_sheet_ShowFeederList(dt, feederName, id_table, div_table) {

    /*-----Begin Add thead-----*/

    let tbody = '';
    $.each(dt, function (i, dt_tbody) {
        // Để tạo phần header nếu tìm thấy giá trị
        $.each(dt_tbody, function (key, val_data) {
            // Kiểm tra nếu key là SHEETNAME và giá trị của nó bằng feederName
            if (key.trim().toUpperCase() === 'SHEETNAME' && val_data === feederName) {
                // Duyệt lại để tìm SETUPSHEET trong cùng dt_tbody
                $.each(dt_tbody, function (innerKey, innerValData) {
                    if (innerKey.trim().toUpperCase() === 'SETUPSHEET') {
                        console.log(feederName, innerValData.length, "-", innerValData);

                        thead = ' <table id="' + id_table.substring(1) + '"    class="table datatable-basic datatable-button-init-basic table-bordered table-striped table-hover"><thead><tr class="bg-primary">';
                        thead += '<th>NO</th>';
                        // Tạo header từ các cột của đối tượng đầu tiên trong SETUPSHEET
                        if (innerValData.length > 0) {
                            $.each(innerValData[0], function (a, columnKey) {
                                if (a.trim().toUpperCase() === 'RADIO' || a.trim().toUpperCase() === 'CHECKBOX') {
                                    thead += '<th></th>';
                                } else {
                                    thead += '<th>' + a.toUpperCase() + '</th>';
                                }
                            });
                        }
                        thead += '</tr></thead>';

                        tbody = '<tbody>';
                        // Tạo các hàng dữ liệu
                        let count = 0;
                        $.each(innerValData, function (b, dt_feefder) {
                            count++;
                            tbody += '<tr>'; // Bắt đầu dòng
                            tbody += '<td>' + (count || '') + '</td>';
                            $.each(dt_feefder, function (c, val_feeder) {
                                if (c.trim().toUpperCase() === 'LOCATION') {
                                    if (!val_data) { // Nếu SHEETNAME rỗng
                                        isSheetNameEmpty = true; // Đánh dấu là rỗng
                                    } tbody += '<td class="text-center"></td>';
                                } else {
                                    tbody += '<td class="text-center">' + (val_feeder || '') + '</td>'; // Thêm giá trị hoặc chuỗi rỗng nếu không có dữ liệu
                                }

                            });

                            tbody += '</tr>'; // Kết thúc dòng
                        });
                        tbody += '</tbody>';
                    }
                });
            }
        });

    });

    if (tbody == '<tbody>') {
        tbody += '<tr><td>NO DATA</td></tr>';;
    }
    else {
        tbody += '</tbody>' + script + ' </table>';
        /*-----End Add tbody-----*/
    }
    /*-----End Add tbody-----*/

    // Chèn phần thead và tbody vào bảng
    $(div_table).html(thead + tbody);
}
async function me_setup_sheet_RollBack(smt_code_list, error) {
    const data_input = {
        IN_DB: me_setup_sheet_in_db,
        IN_SP: me_setup_sheet_in_sp,
        IN_EVENT: "ROLL_BACK",
        IN_DATA: `${("'" + smt_code_list + "'").padEnd(150, ' ')}`
    }
    console.log(data_input);
    await call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK') {

                me_setup_sheet_show_error("Call API Fail", error);
            }
            else {
                me_setup_sheet_show_error("Call API Fail", response.Message);
                $('#me_setup_sheet_div_manin').unblock();
                return false;
            }
        }).catch(error1 => {
            me_setup_sheet_show_error("Call API Fail", error1);
            $('#me_setup_sheet_div_manin').unblock();
            return false;
        });
}

function me_setup_sheet_show_error(titile, text) {
    swal({
        title: titile,
        text: text,
        confirmButtonColor: "#EF5350",
        type: "error",
    });
}

function me_setup_sheet_show_success(titile, text) {
    swal(
        {
            title: titile,
            text: text,
            confirmButtonColor: "#66BB6A",
            type: "success",
        },
        function (willProceed) {
            if (willProceed) {
                // remove_old_add_new_table('me-setup-sheet-div_table', 'me-setup-sheet-show-data');
                //me_setup_sheet_search_all();
            } else {
            }
        }
    );
}

function me_setup_sheet_show_warning(titile, text) {
    remove_old_add_new_table('me_setup_sheet_div_table', 'me-setup-sheet-show-data');
    remove_old_add_new_table('me_setup_sheet_feeder_div_table', 'me-setup-sheet-feeder-show-data');
    me_setup_sheet_show_datagrid(SheetList, '#me-setup-sheet-show-data', '#me_setup_sheet_div_table');
    swal({
        title: titile,
        text: text,
        type: "warning",
        confirmButtonColor: "#2196F3",
    });
}

function me_setup_sheet_get_rowid() {
    var radioInputs = document.querySelectorAll('#me-setup-sheet-show-data input[type="radio"]');
    let dem = 0;
    radioInputs.forEach(function (input) {
        if (input.checked) {
            rowid = input.getAttribute('data-val');
            console.log(rowid);
            dem += 1;
        }
    })
    if (dem == 0) {
        rowid = "";
    }
}
