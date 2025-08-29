me_print_setup_sheet_in_db = sessionStorage.getItem("DB_NAME");
me_print_setup_sheet_in_sp = 'MES1.ME_PRINT_SETUP_SHEET';
let script_select = '<script type="text/javascript" src="assets/js/pages/form_select2.js"></script>';
var ArrMachine = [];
var ArrModel = [];
let SheetList = [];
var CUSTCODE = "PCH119";
var me_print_setup_sheet_function = "view";
const script = `
                    <script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>
                    <script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>
                    <script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>
                    <script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>
                    <script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>
                    <script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>
                `;

$(function () {
    $('#me_print_setup_sheet_function_name').html(function_name);
    me_print_setup_sheet_get_data_combobox();
    $('[data-popup=tooltip-custom]').tooltip({
        template: '<div class="tooltip"><div class="bg-teal"><div class="tooltip-arrow"></div><div class="tooltip-inner"></div></div></div>'
    });
    document.getElementById('me_print_setup_sheet_btn_cancel').disabled = 'disabled';

    $("#me_print_setup_sheet_btn_add").click(function () {

        $("#me_print_setup_sheet_panel").toggleClass("collapsed");
        document.getElementById('me_print_setup_sheet_btn_add').disabled = 'disabled';
        document.getElementById('me_print_setup_sheet_btn_delete').disabled = '';
        document.getElementById('me_print_setup_sheet_btn_reprint').disabled = '';
        document.getElementById('me_print_setup_sheet_btn_cancel').disabled = '';
        var selectElement = document.getElementById('me_print_setup_sheet_select_machine');
        var machine = selectElement.value;
        remove_old_add_new_table('me_print_setup_sheet_div_table', 'me-print-setup-sheet-show-data');
        remove_old_add_new_table('me_print_setup_sheet_feeder_div_table', 'me-print-setup-sheet-feeder-show-data');
        const inputwo = document.getElementById(`div_me_print_setup_sheet_wo`);
        inputwo.style.display = 'block';
        if (machine == '') {
            const program = document.getElementById(`div_print_setup_sheet_program`);
            program.style.display = 'none';
        }
        else {
            const program = document.getElementById(`div_print_setup_sheet_program`);
            program.style.display = 'block';
        }
        me_print_setup_sheet_function = 'add';
        $('#me_print_setup_sheet_function_name').html(function_name + ' - ' + me_print_setup_sheet_function);
    });

    $("#me_print_setup_sheet_btn_cancel").click(function () {
        if (me_print_setup_sheet_function == 'add') {
            $("#me_print_setup_sheet_panel").toggleClass("collapsed");
        }
        document.getElementById('me_print_setup_sheet_btn_cancel').disabled = 'disabled';
        document.getElementById('me_print_setup_sheet_btn_add').disabled = '';
        document.getElementById('me_print_setup_sheet_btn_delete').disabled = '';
        document.getElementById('me_print_setup_sheet_btn_reprint').disabled = '';
        const program = document.getElementById(`div_print_setup_sheet_program`);
        program.style.display = 'none';
        const inputwo = document.getElementById(`div_me_print_setup_sheet_wo`);
        inputwo.style.display = 'none';
        me_print_setup_sheet_function = 'view';

        $('#me_print_setup_sheet_function_name').html(function_name);
        remove_old_add_new_table('me_print_setup_sheet_div_table', 'me-print-setup-sheet-show-data');
        remove_old_add_new_table('me_print_setup_sheet_feeder_div_table', 'me-print-setup-sheet-feeder-show-data');
    });
    $("#me_print_setup_sheet_btn_delete").click(function () {
        if (me_print_setup_sheet_function == 'add') {
            $("#me_print_setup_sheet_panel").toggleClass("collapsed");
        }
        document.getElementById('me_print_setup_sheet_btn_add').disabled = '';
        document.getElementById('me_print_setup_sheet_btn_delete').disabled = 'disabled';
        document.getElementById('me_print_setup_sheet_btn_reprint').disabled = '';
        document.getElementById('me_print_setup_sheet_btn_cancel').disabled = '';
        remove_old_add_new_table('me_print_setup_sheet_div_table', 'me-print-setup-sheet-show-data');
        remove_old_add_new_table('me_print_setup_sheet_feeder_div_table', 'me-print-setup-sheet-feeder-show-data');
        const inputwo = document.getElementById(`div_me_print_setup_sheet_wo`);
        inputwo.style.display = 'block';
        me_print_setup_sheet_function = 'delete';

        $('#me_print_setup_sheet_function_name').html(function_name + ' - ' + me_print_setup_sheet_function);
        // const wo = document.getElementById('me_print_setup_sheet_wo');
        // wo.innerHTML = '';
        // for (var i = 0; i < ArrModel.length; i++) {
        //     const option1 = document.createElement('option');
        //     option1.value = ArrModel[i].WO;
        //     option1.text = ArrModel[i].WO;
        //     wo.add(option1);
        // }
        $("#me_print_setup_sheet_wo").val('').trigger('change');
    });
    $("#me_print_setup_sheet_btn_reprint").click(function () {
        if (me_print_setup_sheet_function == 'add') {
            $("#me_print_setup_sheet_panel").toggleClass("collapsed");
        }
        document.getElementById('me_print_setup_sheet_btn_add').disabled = '';
        document.getElementById('me_print_setup_sheet_btn_delete').disabled = '';
        document.getElementById('me_print_setup_sheet_btn_reprint').disabled = 'disabled';
        document.getElementById('me_print_setup_sheet_btn_cancel').disabled = '';
        remove_old_add_new_table('me_print_setup_sheet_div_table', 'me-print-setup-sheet-show-data');
        remove_old_add_new_table('me_print_setup_sheet_feeder_div_table', 'me-print-setup-sheet-feeder-show-data');
        const inputwo = document.getElementById(`div_me_print_setup_sheet_wo`);
        inputwo.style.display = 'block';
        me_print_setup_sheet_function = 'reprint';

        $('#me_print_setup_sheet_function_name').html(function_name + ' - ' + me_print_setup_sheet_function);
        // const wo = document.getElementById('me_print_setup_sheet_wo');
        // wo.innerHTML = '';
        // for (var i = 0; i < ArrModel.length; i++) {
        //     const option1 = document.createElement('option');
        //     option1.value = ArrModel[i].WO;
        //     option1.text = ArrModel[i].WO;
        //     wo.add(option1);
        // }
        $("#me_print_setup_sheet_wo").val('').trigger('change');
    });

    $("#me_print_setup_sheet_btn_print").click(function () {

        var p_no = document.getElementById('me_print_setup_sheet_product').value.trim();
        var version = document.getElementById('me_print_setup_sheet_version').value;
        var selectElement = document.getElementById('me_print_setup_sheet_select_line');
        var line = selectElement.value;
        var machine = $("#me_print_setup_sheet_select_machine option:selected").text();
        var p_no_desc = document.getElementById('me_print_setup_sheet_desc').value
        var program = document.getElementById('me_print_setup_sheet_program').value;
        var comment = document.getElementById('me_print_setup_sheet_select_comment').value;
        var smt_type = document.getElementById('me_print_setup_sheet_smt_type').value;
        var doc_version = document.getElementById('me_print_setup_sheet_doc_ver').value;
        var sheet = document.getElementById('me_print_setup_sheet_select_sheet').value;
        var wo = document.getElementById('me_print_setup_sheet_wo').value;
        var wo_qty = document.getElementById('me_print_setup_sheet_qty').value;
        var selectElement = document.getElementById('me_print_setup_sheet_process');
        var process = selectElement.value;
        if (line == "NSD_PTH") {
            var type = "STATION";
        }
        else {
            var type = "MACHINE";
        }

        me_print_setup_sheet_print_click(p_no, version, type, line, machine, program, comment, smt_type, doc_version, sheet, wo, wo_qty, process, p_no_desc);

    });
    $("#me_print_setup_sheet_select_line").change(function () {
        SheetList = [];
        var selectElement = document.getElementById('me_print_setup_sheet_select_line');
        var line = selectElement.value;
        const machine = document.getElementById('me_print_setup_sheet_select_machine');
        machine.innerHTML = '';
        $("#me_print_setup_sheet_select_machine").val('').trigger('change');
        $("#me_print_setup_sheet_product").val('').trigger('change');
        remove_old_add_new_table('me_print_setup_sheet_feeder_div_table', 'me-print-setup-sheet-feeder-show-data');
        for (var i = 0; i < ArrMachine.length; i++) {
            if (ArrMachine[i].LINE_NAME == line) {
                const option = document.createElement('option');
                option.value = ArrMachine[i].STATION_NAME;
                option.text = ArrMachine[i].STATION_NAME;
                machine.add(option);
            }
        }
    });
    $("#me_print_setup_sheet_product").change(function () {
        SheetList = [];

        var selectElement = document.getElementById('me_print_setup_sheet_product');
        var product = selectElement.value;
        const version = document.getElementById('me_print_setup_sheet_version');
        const wo = document.getElementById('me_print_setup_sheet_wo');
        version.innerHTML = '';
        const uniqueVersion = new Set();
        
        const uniqueWo = new Set();
        var selectElement = document.getElementById('me_print_setup_sheet_select_machine');
        var machine = selectElement.value;
        var selectElement = document.getElementById('me_print_setup_sheet_process');
        var process = selectElement.value;
        var selectElement_line = document.getElementById('me_print_setup_sheet_select_line');
        var line = selectElement_line.value;
        if (line !== '' && process !== '' && product != '' || line == "NSD_PTH" && process == "" && product != '' && machine != '') {
            wo.innerHTML = '';
            for (var i = 0; i < ArrModel.length; i++) {
                if (ArrModel[i].P_NO == product) {
                    if (!uniqueVersion.has(ArrModel[i].P_VERSION)) {
                        uniqueVersion.add(ArrModel[i].P_VERSION);
                        const option = document.createElement('option');
                        option.value = ArrModel[i].P_VERSION;
                        option.text = ArrModel[i].P_VERSION;
                        version.add(option);
                    }
                    if (!uniqueWo.has(ArrModel[i].WO)) {
                        uniqueWo.add(ArrModel[i].WO);
                    const option1 = document.createElement('option');
                    option1.value = ArrModel[i].WO;
                    option1.text = ArrModel[i].WO;
                    wo.add(option1);}
                }
            }
            $("#me_print_setup_sheet_wo").val("");
            $("#me_print_setup_sheet_version").val($("#me_print_setup_sheet_version").find("option:first").val()).trigger('change');
        }
        else if (product !== '') {
            $("#me_print_setup_sheet_product").val("").trigger('change');
            me_print_setup_sheet_show_warning("WARNING", "Please choose LINE or PROCESS!");
        }
    })
    $("#me_print_setup_sheet_wo").change(function () {
        SheetList = [];
        var selectElement = document.getElementById('me_print_setup_sheet_wo');
        var wo = selectElement.value;
        var selectElement = document.getElementById('me_print_setup_sheet_select_line');
        var line = selectElement.value;
        if (me_print_setup_sheet_function == 'delete' || me_print_setup_sheet_function == 'reprint') {
            me_print_setup_sheet_get_travel_sn(line, wo);
        }
        else {
            if (wo == '') {
                document.getElementById("me_print_setup_sheet_qty").value = '';
            }

            const wo_qty = document.getElementById('me_print_setup_sheet_qty');
            wo_qty.innerHTML = '';
            var dem=0;
            for (var i = 0; i < ArrModel.length; i++) {
                if (ArrModel[i].WO == wo) {
                    if(dem==0)
                    {
                    $("#me_print_setup_sheet_version").val(ArrModel[i].P_VERSION).trigger('change');
                    document.getElementById("me_print_setup_sheet_qty").value = ArrModel[i].WO_QTY;
                    dem++;
                    }
                    
                }
            }
        }
    })
    $("#me_print_setup_sheet_version").change(function () {
        SheetList = [];

        var selectElement = document.getElementById('me_print_setup_sheet_version');
        var version = selectElement.value;
        var selectElement = document.getElementById('me_print_setup_sheet_product');
        var product = selectElement.value;

        for (var i = 0; i < ArrModel.length; i++) {
            if (ArrModel[i].P_NO == product && ArrModel[i].P_VERSION == version) {
                CUSTCODE = ArrModel[i].CUST_CODE;
                document.getElementById("me_print_setup_sheet_desc").value = ArrModel[i].P_DESC;
            }
        } if (version == '') {
            document.getElementById("me_print_setup_sheet_desc").value = '';
        }
        var selectElement = document.getElementById('me_print_setup_sheet_product');
        var product = selectElement.value;
        var selectElement = document.getElementById('me_print_setup_sheet_select_machine');
        var machine = selectElement.value;
        var selectElement = document.getElementById('me_print_setup_sheet_process');
        var process = selectElement.value;
        var selectElement_line = document.getElementById('me_print_setup_sheet_select_line');
        var line = selectElement_line.value;
        if (line !== '' && process !== '' && product != '' || line == "NSD_PTH" && process == "" && product != '' && machine != '') {
            console.log('vào change version ');
        me_print_setup_sheet_get_program(line);
        }
    })
    $("#me_print_setup_sheet_select_machine").on("select2:select", function (e) {
        const selectedOption = e.params.data.id;
        $(this).val(selectedOption).trigger('change');
        if (selectedOption !== '')
            me_print_setup_sheet_get_data_line(selectedOption);
        if (me_print_setup_sheet_function == 'add') {
            var selectElement = document.getElementById('me_print_setup_sheet_select_line');
            var line = selectElement.value;
            if (line !== "NSD_PTH") {
                const program = document.getElementById(`div_print_setup_sheet_program`);
                program.style.display = 'block';
            }

        }
    });
    $("#me_print_setup_sheet_select_machine").change(function () {
        var selectElement = document.getElementById('me_print_setup_sheet_select_machine');
        var machine = selectElement.value;
        var selectElement_line = document.getElementById('me_print_setup_sheet_select_line');
        var line = selectElement_line.value;
        var selectElement_wo = document.getElementById('me_print_setup_sheet_wo');
        var wo = selectElement_wo.value;
        $("#me_print_setup_sheet_product").val('').trigger('change');
        $("#me_print_setup_sheet_process").val('').trigger('change');
        remove_old_add_new_table('me_print_setup_sheet_feeder_div_table', 'me-print-setup-sheet-feeder-show-data');
        if (machine == '') {
            if (line !== '') {
                me_print_setup_sheet_get_data_line(line);
            }
            const program = document.getElementById(`div_print_setup_sheet_program`);
            program.style.display = 'none';
        }else if(machine != '' && line !== '' && wo != '' && me_print_setup_sheet_function == 'reprint'){
            me_print_setup_sheet_get_travel_sn(machine, wo);
        }
        SheetList = [];
    })
    $('#me-print-setup-sheet-btnConfirmDelete').click(function () {
        me_print_setup_sheet_delete_rowid(rowid);
        $('#me-print-setup-sheet-delete_modal').modal('toggle');
    });
    $('#me-print-setup-sheet-btnConfirmReprint_setupSheet').click(function () {
        me_print_setup_sheet_reprint_rowid(rowid, 'SETUP_SHEET');
        $('#me-print-setup-sheet-reprint_setupSheet-modal').modal('toggle');
    });
    $('#me-print-setup-sheet-btnConfirmReprint_firstArticle').click(function () {
        me_print_setup_sheet_reprint_rowid(rowid, 'FIRST_ARTICLE');
        $('#me-print-setup-sheet-reprint_firstArticle-modal').modal('toggle');
    });
    $('#me-print-setup-sheet-btnCancelDelete').click(function () {
        $('#me-print-setup-sheet-delete_modal').modal('toggle');
    });
    $('#me-print-setup-sheet-btnCancelReprint_setupSheet').click(function () {
        $('#me-print-setup-sheet-reprint_setupSheet-modal').modal('toggle');
    });
    $('#me-print-setup-sheet-btnCancelReprint_firstArticle').click(function () {
        $('#me-print-setup-sheet-reprint_firstArticle-modal').modal('toggle');
    });
    $('#me-print-setup-sheet-show-data-delete-modal').on('show.bs.modal', function (event) {
        rowid = $(event.relatedTarget).data('val');
    });
    $('#me-print-setup-sheet-show-data-reprint_setupSheet-modal').on('show.bs.modal', function (event) {
        rowid = $(event.relatedTarget).data('val');
    });
    $('#me-print-setup-sheet-show-data-reprint_firstArticle-modal').on('show.bs.modal', function (event) {
        rowid = $(event.relatedTarget).data('val');
    });
});

function remove_old_add_new_table(divID, tableID) {
    try {
        let divChild = document.getElementById(tableID + '_wrapper');
        let divTable = document.getElementById(divID);
        divTable.removeChild(divChild);

        var newTable = document.createElement("table");
        newTable.setAttribute('id', tableID);
        divTable.appendChild(newTable);

    }
    catch (error) {
    }
}
async function me_print_setup_sheet_get_data_combobox() {
    try {
        data_input = {
            'IN_DB': me_print_setup_sheet_in_db,
            'IN_SP': me_print_setup_sheet_in_sp,
            'IN_EVENT': 'GET_DATA_CBB',
            'IN_DATA': "{'INPUT' : 'NO NEED'}"
        }
        await call_api(data_input)
            .then(response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK') {
                    var dt = RemoveNull(response.Data);
                    if (dt.length > 0) {
                        const selectElement1 = document.getElementById('me_print_setup_sheet_select_line');
                        selectElement1.innerHTML = '';
                        const selectElement2 = document.getElementById('me_print_setup_sheet_product');
                        selectElement2.innerHTML = '';
                        const uniqueLineNames = new Set();
                        const uniqueProduct = new Set();
                        for (let i = 1; i <= 10; i++) {
                            ArrMachine.push({
                                LINE_NAME: "NSD_PTH",
                                STATION_NAME: `PTH${i}`
                            });
                        }

                        const option = document.createElement('option');
                        option.value = "NSD_PTH";
                        option.text = "NSD_PTH";
                        selectElement1.add(option);
                        for (var i = 0; i < dt.length; i++) {
                            const lineName = dt[i].LINE_NAME.trim();
                            const Product = dt[i].P_NO.trim();
                            if (dt[i].STATION_NAME != "" & dt[i].LINE_NAME != "") {
                                if (!uniqueLineNames.has(lineName)) {
                                    uniqueLineNames.add(lineName);
                                    const option = document.createElement('option');
                                    option.value = dt[i].LINE_NAME;
                                    option.text = dt[i].LINE_NAME;
                                    selectElement1.add(option);
                                }
                                ArrMachine.push({
                                    LINE_NAME: dt[i].LINE_NAME,
                                    STATION_NAME: dt[i].STATION_NAME
                                });
                            }

                            if (dt[i].P_NO != "" & dt[i].P_VERSION != "" & dt[i].P_DESC != "") {
                                if (!uniqueProduct.has(Product)) {
                                    uniqueProduct.add(Product);
                                    const option = document.createElement('option');
                                    option.value = dt[i].P_NO;
                                    option.text = dt[i].P_NO;
                                    selectElement2.add(option);
                                }
                                ArrModel.push({
                                    WO: dt[i].WO,
                                    WO_QTY: dt[i].WO_QTY,
                                    P_NO: dt[i].P_NO,
                                    P_VERSION: dt[i].P_VERSION,
                                    P_DESC: dt[i].P_DESC,
                                    CUST_CODE: dt[i].CUST_CODE
                                });
                            }
                        }
                        const wo = document.getElementById('me_print_setup_sheet_wo');
                        wo.innerHTML = '';
                        for (var i = 0; i < ArrModel.length; i++) {
                            const option1 = document.createElement('option');
                            option1.value = ArrModel[i].WO;
                            option1.text = ArrModel[i].WO;
                            wo.add(option1);
                        }
                        $("#me_print_setup_sheet_select_line").val("").trigger('change');
                        $("#me_print_setup_sheet_product").val("").trigger('change');

                    }
                }
                else {
                    me_print_setup_sheet_show_error("Call API Fail", "NO data LINE!");
                }
            })
            .catch(error => {
                me_print_setup_sheet_show_error("Call API Fail", error);
            });
    }
    catch (error) {
        me_print_setup_sheet_show_error("Call API Fail", error);
    }
}

async function me_print_setup_sheet_get_program(line) {

    let machine = $("#me_print_setup_sheet_select_machine option:selected").text() ? $("#me_print_setup_sheet_select_machine option:selected").text() : line;
    let product = $("#me_print_setup_sheet_product option:selected").text();
    let process = $("#me_print_setup_sheet_process option:selected").text();
    let version = $("#me_print_setup_sheet_version option:selected").text();
    data_input = {
        'IN_DB': me_print_setup_sheet_in_db,
        'IN_SP': me_print_setup_sheet_in_sp,
        'IN_EVENT': 'GET_PROGRAM',
        'IN_DATA': `${machine.padEnd(30, ' ')}${product.padEnd(30, ' ')}${version.padEnd(30, ' ')}${process.padEnd(30, ' ')}`
    }
    await call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK') {
                var dt = RemoveNull(response.Data);
                console.log(dt);
                if ($("#me_print_setup_sheet_select_machine option:selected").text() && line !== 'NSD_PTH' && dt.length > 0) {
                    const selectElement = document.getElementById('me_print_setup_sheet_program');
                    selectElement.innerHTML = '';
                    const selectElement1 = document.getElementById('me_print_setup_sheet_select_comment');
                    selectElement1.innerHTML = '';
                    const selectElement2 = document.getElementById('me_print_setup_sheet_doc_ver');
                    selectElement2.innerHTML = '';
                    const selectElement3 = document.getElementById('me_print_setup_sheet_smt_type');
                    selectElement3.innerHTML = '';
                    const selectElement4 = document.getElementById('me_print_setup_sheet_select_sheet');
                    selectElement4.innerHTML = '';

                    const option = document.createElement('option');
                    option.value = dt[0].PROGRAM_NAME;
                    option.text = dt[0].PROGRAM_NAME;
                    selectElement.add(option);
                    const option1 = document.createElement('option');
                    option1.value = dt[0].PROGRAM_COMMENT;
                    option1.text = dt[0].PROGRAM_COMMENT;
                    selectElement1.add(option1);
                    const option2 = document.createElement('option');
                    option2.value = dt[0].DOC_VERSION;
                    option2.text = dt[0].DOC_VERSION;
                    selectElement2.add(option2);
                    const option3 = document.createElement('option');
                    option3.value = dt[0].SMT_TYPE;
                    option3.text = dt[0].SMT_TYPE;
                    selectElement3.add(option3);
                    const option4 = document.createElement('option');
                    option4.value = dt[0].SHEETNAME;
                    option4.text = dt[0].SHEETNAME;
                    selectElement4.add(option4);

                    $("#me_print_setup_sheet_program").val($("#me_print_setup_sheet_program").find("option:first").val()).trigger('change');
                    $("#me_print_setup_sheet_select_comment").val($("#me_print_setup_sheet_select_comment").find("option:first").val()).trigger('change');
                    $("#me_print_setup_sheet_doc_ver").val($("#me_print_setup_sheet_doc_ver").find("option:first").val()).trigger('change');
                    $("#me_print_setup_sheet_select_sheet").val($("#me_print_setup_sheet_select_sheet").find("option:first").val()).trigger('change');
                    $("#me_print_setup_sheet_smt_type").val($("#me_print_setup_sheet_smt_type").find("option:first").val()).trigger('change');
                    document.getElementById('me_print_setup_sheet_program').disabled = 'disabled';
                    document.getElementById('me_print_setup_sheet_select_comment').disabled = 'disabled';
                    document.getElementById('me_print_setup_sheet_doc_ver').disabled = 'disabled';
                    document.getElementById('me_print_setup_sheet_select_sheet').disabled = 'disabled';
                    document.getElementById('me_print_setup_sheet_smt_type').disabled = 'disabled';
                    me_print_setup_sheet_get_data_feeder_add(dt[0].SMT_CODE);

                }
                else if (dt.length > 0) {
                    console.log('vao day' + dt);
                    if (line == 'NSD_PTH') {
                        me_print_setup_sheet_show_success("OK", response.Message);
                    }
                    me_print_setup_sheet_show_datagrid(dt, '#me-print-setup-sheet-show-data', '#me_print_setup_sheet_div_table');
                }
                else {
                    $("#me_print_setup_sheet_program").val('').trigger('change');
                    $("#me_print_setup_sheet_select_comment").val('').trigger('change');
                    $("#me_print_setup_sheet_doc_ver").val('').trigger('change');
                    $("#me_print_setup_sheet_select_sheet").val('').trigger('change');
                    $("#me_print_setup_sheet_smt_type").val('').trigger('change');
                    document.getElementById('me_print_setup_sheet_program').disabled = 'disabled';
                    document.getElementById('me_print_setup_sheet_select_comment').disabled = 'disabled';
                    document.getElementById('me_print_setup_sheet_doc_ver').disabled = 'disabled';
                    document.getElementById('me_print_setup_sheet_select_sheet').disabled = 'disabled';
                    document.getElementById('me_print_setup_sheet_smt_type').disabled = 'disabled';
                    remove_old_add_new_table('me_print_setup_sheet_feeder_div_table', 'me-print-setup-sheet-feeder-show-data');
                    me_print_setup_sheet_show_warning("Warning", "NO data program!");
                }

            }
            else {
                me_print_setup_sheet_show_error("Call API Fail", "NO data LINE!");
            }
        })
        .catch(error => {
            me_print_setup_sheet_show_error("Call API Fail", error);
        });



}
async function me_print_setup_sheet_get_data_feeder_add(smt_code) {

    data_input_feeder = {
        'IN_DB': me_print_setup_sheet_in_db,
        'IN_SP': me_print_setup_sheet_in_sp,
        'IN_EVENT': 'GET_FEEDER_ADD',
        'IN_DATA': `${smt_code.padEnd(30, ' ')}`
    }
    await call_api(data_input_feeder)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    remove_old_add_new_table('me_print_setup_sheet_div_table', 'me-print-setup-sheet-show-data');
                    me_print_setup_sheet_show_datagrid(dt, '#me-print-setup-sheet-show-data', '#me_print_setup_sheet_div_table');
                }
                else {
                    remove_old_add_new_table('me_print_setup_sheet_feeder_div_table', 'me-print-setup-sheet-feeder-show-data');
                    me_print_setup_sheet_show_warning("Warning", "NO data program!");
                }



            }
        })

}
async function me_print_setup_sheet_get_travel_sn(line, wo) {
    try {
        let machine = $("#me_print_setup_sheet_select_machine option:selected").text() ? $("#me_print_setup_sheet_select_machine option:selected").text() : line;
        data_input = {
            'IN_DB': me_print_setup_sheet_in_db,
            'IN_SP': me_print_setup_sheet_in_sp,
            'IN_EVENT': 'GET_TRAVEL_SN',
            'IN_DATA': `${machine.padEnd(30, ' ')}${wo.padEnd(30, ' ')}`
        }
        await call_api(data_input)
            .then(response => {

                if (response.Message.substring(0, 2).toUpperCase() == 'OK') {
                    var dt = RemoveNull(response.Data);
                    remove_old_add_new_table('me_print_setup_sheet_div_table', 'me-print-setup-sheet-show-data');
                    me_print_setup_sheet_show_datagrid(dt, '#me-print-setup-sheet-show-data', '#me_print_setup_sheet_div_table');
                }
            })




    } catch (error) {
        me_print_setup_sheet_show_error("Call API Fail", error);
    }
}
function me_print_setup_sheet_delete_rowid(rowid) {
    data_input = {
        'IN_DB': me_print_setup_sheet_in_db,
        'IN_SP': me_print_setup_sheet_in_sp,
        'IN_EVENT': 'DELETE',
        'IN_DATA': `${rowid.padEnd(30, ' ')}${sessionStorage.getItem("EMP_NO").padEnd(30, ' ')}${sessionStorage.getItem("IP_CLIENT").padEnd(30, ' ')}`
    }
    call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                swal({
                    title: "Message",
                    text: "Delete successful!",
                    confirmButtonColor: "#EF5350",
                    type: "success"
                }, function (willProceed) {
                    if (willProceed) {
                        remove_old_add_new_table('me_print_setup_sheet_div_table', 'me-print-setup-sheet-show-data');
                    } else {

                    }
                });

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
async function me_print_setup_sheet_get_data_line(line) {
    try {
        if (me_print_setup_sheet_function == 'view') {
            data_input_machine = {
                'IN_DB': me_print_setup_sheet_in_db,
                'IN_SP': me_print_setup_sheet_in_sp,
                'IN_EVENT': 'GET_MACHINE',
                'IN_DATA': `${line.padEnd(30, ' ')}`
            }
            await call_api(data_input_machine)
                .then(response => {
                    if (response.Message.substring(0, 2).toUpperCase() == 'OK') {
                        var dt = RemoveNull(response.Data);
                        remove_old_add_new_table('me_print_setup_sheet_div_table', 'me-print-setup-sheet-show-data');
                        me_print_setup_sheet_show_datagrid(dt, '#me-print-setup-sheet-show-data', '#me_print_setup_sheet_div_table');
                    }
                })

            data_input_feeder = {
                'IN_DB': me_print_setup_sheet_in_db,
                'IN_SP': me_print_setup_sheet_in_sp,
                'IN_EVENT': 'GET_FEEDER',
                'IN_DATA': `${line.padEnd(30, ' ')}`
            }
            await call_api(data_input_feeder)
                .then(response => {
                    if (response.Message.substring(0, 2).toUpperCase() == 'OK') {

                        var dt = RemoveNull(response.Data);
                        remove_old_add_new_table('me_print_setup_sheet_feeder_div_table', 'me-print-setup-sheet-feeder-show-data');
                        me_print_setup_sheet_show_datagrid(dt, '#me-print-setup-sheet-feeder-show-data', '#me_print_setup_sheet_feeder_div_table');

                    }
                })
        }

    } catch (error) {
        me_print_setup_sheet_show_error("Call API Fail", error);
    }
}
function me_print_setup_sheet_show_datagrid(dt, id_table, div_table) {
    console.log(dt);
    let thead = ' <table id="' + id_table.substring(1) + '"    class="table datatable-basic datatable-button-init-basic table-bordered table-striped table-hover"><thead><tr class="bg-primary">';
    thead += '<th>NO</th>';
    $.each(dt[0], function (i, dt_thead) {
        if (i.trim().toUpperCase() == 'RADIO' || i.trim().toUpperCase() == 'CHECKBOX')
            thead += '<th></th>';
        else
            thead += '<th>' + i.toUpperCase() + '</th>';
    });
    thead += '</tr></thead>';
    let tbody = '<tbody>';
    let count = 0;
    $.each(dt, function (i, dt_tbody) {
        count++;
        tbody += '<tr>';
        tbody += '<td>' + (count || '') + '</td>';
        $.each(dt_tbody, function (key, val_data) {
            if (me_print_setup_sheet_function != 'view') {
                if (key.trim().toUpperCase() == 'TRAVEL_SN') {
                    tbody += '<td class="text-center" style="background-color: #16b430;">' + (val_data || '') + '</td>';
                }
                else if (key.trim().toUpperCase() === 'SHEETNAME') {
                    tbody += '<td class="text-center">' +
                        (val_data
                            ? '<a href="#" data-val="' + val_data + '" id="' + val_data + '" onclick="me_print_setup_sheet_ClickFeederList(\'' + val_data + '\')"><u>' + val_data + '</u></a>'
                            : '') +
                        '</td>';


                }
                else if (key.trim().toUpperCase() == 'ACTION' && me_print_setup_sheet_function === 'delete') {
                    tbody += '<td>' +
                        '<ul class="icons-list" style="text-align: center;">' +
                        '<li class="text-danger-600"><a href="#" data-val="' + val_data + '" data-toggle="modal" data-target="' + id_table + '-delete-modal"><i class="icon-trash"></i></a></li>' +
                        '</ul>' +
                        '</td>';
                }
                else if (key.trim().toUpperCase() === 'ACTION' && me_print_setup_sheet_function === 'reprint') {
                    tbody += '<td>' +
                        '<ul class="icons-list" style="text-align: center;">' +
                        '<li class="text-primary-600" title data-original-title="Reprint Setup Sheet" data-placement="bottom" data-popup="tooltip-custom"><a href="#" data-val="' + val_data + '" data-toggle="modal" data-target="' + id_table + '-reprint_setupSheet-modal"><i class="icon-printer2"></i></a></li>' +
                        '<li class="text-success-600" style="margin-left:50px" title data-original-title="Reprint First Article" data-placement="bottom" data-popup="tooltip-custom"><a href="#" data-val="' + val_data + '" data-toggle="modal" data-target="' + id_table + '-reprint_firstArticle-modal"><i class="icon-printer4"></i></a></li>' +
                        `<script>
                            $('[data-popup=tooltip-custom]').tooltip({
                                template: '<div class="tooltip"><div class="bg-teal"><div class="tooltip-arrow"></div><div class="tooltip-inner"></div></div></div>'
                            });					
                        </script>` +
                        '</ul>' +
                        '</td>';
                }
                else {
                    tbody += '<td class="text-center">' + (val_data || '') + '</td>';
                }
            }
            else {
                tbody += '<td class="text-center">' + (val_data || '') + '</td>';
            }
        });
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
function me_print_setup_sheet_ClickFeederList(feederName) {
    console.log(feederName);
    remove_old_add_new_table('me_print_setup_sheet_feeder_div_table', 'me-print-setup-sheet-feeder-show-data');
    me_print_setup_sheet_ShowFeederList(SheetList, feederName, '#me-print-setup-sheet-feeder-show-data', '#me_print_setup_sheet_feeder_div_table');
}
function me_print_setup_sheet_ShowFeederList(dt, feederName, id_table, div_table) {

    let tbody = '';
    $.each(dt, function (i, dt_tbody) {
        // Để tạo phần header nếu tìm thấy giá trị
        $.each(dt_tbody, function (key, val_data) {
            // Kiểm tra nếu key là SHEETNAME và giá trị của nó bằng feederName
            if (key.trim().toUpperCase() === 'SHEETNAME' && val_data === feederName) {
                // Duyệt lại để tìm SETUPSHEET trong cùng dt_tbody
                $.each(dt_tbody, function (innerKey, innerValData) {
                    if (innerKey.trim().toUpperCase() === 'SETUPSHEET') {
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

function me_print_setup_sheet_print_click(p_no, version, type, line, machine, program, comment, smt_type, doc_version, sheet, wo, wo_qty, process, p_no_desc) {

    if (!p_no || p_no.trim() === "") {
        me_print_setup_sheet_show_warning("WARING", "Please input P_NO!");
    }
    if (!wo || wo.trim() === "") {
        me_print_setup_sheet_show_warning("WARING", "Please select a WO!");
    }

    if (line !== "NSD_PTH" && (!version || version.trim() === "")) {
        me_print_setup_sheet_show_warning("Warning", "Vui lòng nhập Version!");
    }
    if (line !== "NSD_PTH" && (!process || process.trim() === "")) {
        me_print_setup_sheet_show_warning("Warning", "Vui lòng nhập Process!");
    }
    if (machine) {
        if (line !== "NSD_PTH") {
            //in bảng biểu cho 1 máy 
            me_print_setup_sheet_CreateTravelCardByMachine(p_no, version, type, line, machine, program, comment, smt_type, doc_version, sheet, wo, wo_qty, process, p_no_desc);
        } else {
            me_print_setup_sheet_CreateTravelCardByStation(p_no, version, machine, wo, wo_qty, doc_version);

        }
    } else {
        if (line !== "NSD_PTH") {
            me_print_setup_sheet_show_warning("Warning", "Only machine can use the line mode to print travelcard");
            // me_print_setup_sheet_CreateTravelCardByLine(p_no, version, type, line, machine, program, comment, smt_type, doc_version, sheet, wo, wo_qty, process);
        } else {
            me_print_setup_sheet_show_warning("Warning", "Only machine can use the line mode to print travelcard");
        }
    }
}
//in bảng biểu cho 1 máy 
function me_print_setup_sheet_CreateTravelCardByMachine(p_no, version, type, line, machine, program, comment, smt_type, doc_version, sheet, wo, wo_qty, process, p_no_desc) {
    var datesetup = '';
    var TRAVEL_SN = '';
    const date = new Date();
    const y = date.getFullYear() % 10;
    const M = date.getMonth() + 1;
    const D = date.getDate();

    const MM = M > 9 ? String.fromCharCode(65 + (M - 10)) : M.toString(); // 65 là ASCII cho 'A'
    const DD = D > 9 ? String.fromCharCode(65 + (D - 10)) : D.toString(); // 65 là ASCII cho 'A'
    prefix = y.toString() + MM + DD;
    try {
        data_input = {
            'IN_DB': me_print_setup_sheet_in_db,
            'IN_SP': me_print_setup_sheet_in_sp,
            'IN_EVENT': 'CREATE_TRAVEL_CARD_BY_MACHINE',
            'IN_DATA': `${machine.padEnd(30, ' ')}${p_no.padEnd(30, ' ')}${version.padEnd(30, ' ')}${wo.padEnd(30, ' ')}${program.padEnd(30, ' ')}${comment.padEnd(30, ' ')}${smt_type.padEnd(30, ' ')}${doc_version.padEnd(30, ' ')}${sheet.padEnd(30, ' ')}${prefix.padEnd(30, ' ')}${line.padEnd(30, ' ')}${wo_qty.padEnd(30, ' ')}${process.padEnd(30, ' ')}${sessionStorage.getItem("EMP_NO").padEnd(30, ' ')}${sessionStorage.getItem("IP_CLIENT").padEnd(30, ' ')}`
        }
        call_api(data_input)
            .then(response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK') {

                    var dt = RemoveNull(response.Data)
                    if (dt.length > 0) {
                        let errormessage = "";

                        dt.forEach(i => {
                            if (i["CUST_KP_NO"] != '') {
                                errormessage += i["CUST_KP_NO"] + ",";
                            }
                            if (i["TRAVEL_SN"] != '') {
                                TRAVEL_SN = i["TRAVEL_SN"];
                                datesetup = i["EDIT_TIME"];
                            }
                        });
                        errormessage += " Có trong bảng liệu nhưng không có trong BOM ";
                    }
                    exportExcelForMachine(TRAVEL_SN, p_no, version, machine, program, comment, doc_version, wo, wo_qty, datesetup, p_no_desc);
                }
                else {
                    me_print_setup_sheet_show_warning("WARNING!", response.Message);
                    return false;
                }
            })
    }
    catch (error) {
        me_print_setup_sheet_show_error("Call API Fail", error);
    }

}

function me_print_setup_sheet_CreateTravelCardByStation(p_no, version, machine, wo, wo_qty, doc_version) {
    var datesetup = '';
    var TRAVEL_SN = '';
    const date = new Date();
    const y = date.getFullYear() % 10;
    const M = date.getMonth() + 1;
    const D = date.getDate();

    const MM = M > 9 ? String.fromCharCode(65 + (M - 10)) : M.toString(); // 65 là ASCII cho 'A'
    const DD = D > 9 ? String.fromCharCode(65 + (D - 10)) : D.toString(); // 65 là ASCII cho 'A'
    prefix = y.toString() + MM + DD;
    try {
        data_input = {
            'IN_DB': me_print_setup_sheet_in_db,
            'IN_SP': me_print_setup_sheet_in_sp,
            'IN_EVENT': 'CREATE_TRAVEL_CARD_BY_STATION',
            'IN_DATA': `${machine.padEnd(30, ' ')}${p_no.padEnd(30, ' ')}${version.padEnd(30, ' ')}${wo.padEnd(30, ' ')}${prefix.padEnd(30, ' ')}${wo_qty.padEnd(30, ' ')}${sessionStorage.getItem("EMP_NO").padEnd(30, ' ')}${sessionStorage.getItem("IP_CLIENT").padEnd(30, ' ')}`
        }
        call_api(data_input)
            .then(response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK') {

                    var dt = RemoveNull(response.Data)

                    let errormessage = "";

                    dt.forEach(i => {
                        if (i["CUST_KP_NO"] != '') {
                            errormessage += i["CUST_KP_NO"] + ",";
                        }
                        if (i["TRAVEL_SN"] != '') {
                            TRAVEL_SN = i["TRAVEL_SN"];
                            datesetup = i["WORK_TIME"];
                        }
                    });
                    errormessage += " Có trong bảng liệu nhưng không có trong BOM ";
                    exportExcelForStation(TRAVEL_SN, p_no, version, machine, wo, wo_qty, datesetup);

                }
                else {
                    me_print_setup_sheet_show_warning("WARNING!", response.Message);
                    return false;
                }
            })
    }
    catch (error) {
        me_print_setup_sheet_show_error("Call API Fail", error);
    }

}

function me_print_setup_sheet_CreateTravelCardByLine(p_no, version, type, line, machine, program, comment, smt_type, doc_version, sheet, wo, wo_qty, process) {

}
async function me_print_setup_sheet_reprint_rowid(rowid, TYPE) {
    data_input = {
        'IN_DB': me_print_setup_sheet_in_db,
        'IN_SP': me_print_setup_sheet_in_sp,
        'IN_EVENT': 'GET_DATA_TRAVEL',
        'IN_DATA': `${rowid.padEnd(30, ' ')}`
    }
    console.log(data_input);
    await call_api(data_input)
        .then(response => {
            console.log(response.Message);
            if (response.Message.substring(0, 2).toUpperCase() == 'OK') {
                var dt = RemoveNull(response.Data);
                if (dt.length > 0) {
                    if (TYPE == 'SETUP_SHEET') {

                        if (dt[0].TRAVEL_SN.startsWith("PTH")) {
                            exportExcelForStation(dt[0].TRAVEL_SN, dt[0].P_NO, dt[0].P_VERSION, dt[0].STATION, dt[0].WO, dt[0].WO_QTY, dt[0].WORK_TIME)
                        }
                        else {
                            exportExcelForMachine(dt[0].TRAVEL_SN, dt[0].P_NO, dt[0].P_VERSION, dt[0].STATION, dt[0].PROGRAM_NAME, dt[0].PROGRAM_COMMENT, dt[0].DOC_VERSION, dt[0].WO, dt[0].WO_QTY, dt[0].WORK_TIME, dt[0].P_DESC);
                        }
                    } else {

                        exportExcelForFirstArticle(dt[0].P_NO, dt[0].PROGRAM_NAME, dt[0].STATION, dt[0].PROGRAM_COMMENT, dt[0].DOC_VERSION, dt[0].TRAVEL_SN);
                    }
                }
                else {
                    me_print_setup_sheet_show_warning("WARNING!", "NO DATA!");
                    return false;
                }
            }
            else {
                me_print_setup_sheet_show_warning("WARNING!", response.Message);
                return false;
            }
        })
}
//in bảng biểu cho 1 máy 
async function exportExcelForMachine(travelSn, p_no, version, machine, program, comment, doc_version, wo, wo_qty, datesetup, p_no_desc) {
    let dtTravel = [];
    let dtList = [];
    let dtReplace = [];
    let strSupportPin = "";
    let strRemarks = "";

    var templateUrl = window.location.href + "/gz_bts/allparts/me_config/samplefile/new_setupsheet.xlsx"
    data_input = {
        'IN_DB': me_print_setup_sheet_in_db,
        'IN_SP': me_print_setup_sheet_in_sp,
        'IN_EVENT': 'GET_DATA_TRAVEL',
        'IN_DATA': `${travelSn.padEnd(30, ' ')}`
    }
    await call_api(data_input)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK') {
                var dt = RemoveNull(response.Data)
                if (dt.length > 0) {
                    dtTravel = dt;
                    strSupportPin = dt[0].SUPPORT_PIN ?? "";
                    strRemarks = dt[0].REMARKS ?? "";
                }
            }
            else {
                me_print_setup_sheet_show_warning("WARNING!", response.Message);
                return false;
            }
        })


    try {
        data_input = {
            'IN_DB': me_print_setup_sheet_in_db,
            'IN_SP': me_print_setup_sheet_in_sp,
            'IN_EVENT': 'GET_DATA_LIST',
            'IN_DATA': `${travelSn.padEnd(30, ' ')}`
        }
        await call_api(data_input)
            .then(response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK') {

                    var dt = RemoveNull(response.Data)
                    if (dt.length > 0) {
                        dtList = dt;
                    }
                }
                else {
                    me_print_setup_sheet_show_warning("WARNING!", response.Message);
                    return false;
                }
            })
    }
    catch (error) {
        me_print_setup_sheet_show_error("Call API Fail", error);
    }
    try {
        data_input = {
            'IN_DB': me_print_setup_sheet_in_db,
            'IN_SP': me_print_setup_sheet_in_sp,
            'IN_EVENT': 'GET_DATA_REPLACE',
            'IN_DATA': `${travelSn.padEnd(30, ' ')}`
        }
        await call_api(data_input)
            .then(response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK') {
                    var dt = RemoveNull(response.Data)
                    if (dt.length > 0) {
                        dtReplace = dt;
                    }
                }
                else {
                    me_print_setup_sheet_show_warning("WARNING!", response.Message);
                    return false;
                }
            })
    }
    catch (error) {
        me_print_setup_sheet_show_error("Call API Fail", error);
    }

    const templateResponse = await fetch(templateUrl);
    const templateArrayBuffer = await templateResponse.arrayBuffer();
    const xlsxWorkbook = new ExcelJS.Workbook();
    await xlsxWorkbook.xlsx.load(templateArrayBuffer);
    const xlsxWorksheet = xlsxWorkbook.worksheets[0];

    xlsxWorksheet.getCell('E1').value = travelSn
    xlsxWorksheet.getCell('E2').value = `${travelSn}(${p_no}_${version})`
    xlsxWorksheet.getCell('B3').value = p_no_desc;
    xlsxWorksheet.getCell('E3').value = program;
    xlsxWorksheet.getCell('B4').value = doc_version;
    xlsxWorksheet.getCell('E4').value = machine;
    xlsxWorksheet.getCell('B5').value = comment;
    xlsxWorksheet.getCell('E5').value = datesetup;
    xlsxWorksheet.getCell('B6').value = wo;
    xlsxWorksheet.getCell('E6').value = wo_qty;
    let idx = 7;
    let smuQty = 0;

    for (const dr of dtList) {
        idx++;
        xlsxWorksheet.getCell(`A${idx}`).value = dr.SLOT_NO;
        xlsxWorksheet.getCell(`B${idx}`).value = dr.FEEDER_TYPE;
        xlsxWorksheet.getCell(`C${idx}`).value = dr.KP_NO;
        xlsxWorksheet.getCell(`D${idx}`).value = dr.LOCATION;
        xlsxWorksheet.getCell(`E${idx}`).value = dr.CUST_KP_DESC;
        xlsxWorksheet.getCell(`F${idx}`).value = dr.STANDARD_QTY === "0" ? "" : dr.STANDARD_QTY;


        if (dr.REPLACEKP_FLAG === "1") {
            const drsReplace = dtReplace.filter(r =>
                r.SMT_CODE === dr.SMT_CODE &&
                r.SLOT_NO === dr.SLOT_NO &&
                r.KP_NO === dr.KP_NO
            );

            for (const item of drsReplace) {
                idx++;
                xlsxWorksheet.getCell(`C${idx}`).value = item.REPLACE_KP_NO;
                xlsxWorksheet.getCell(`E${idx}`).value = item.CUST_KP_DESC ?? "";
            }
        }


        smuQty += parseInt(dr.STANDARD_QTY || 0);
    }
    for (let row = 8; row <= idx; row++) {
        const cellA = xlsxWorksheet.getCell(`A${row}`).value;
        if (!cellA) break; // Dừng nếu ô A trống

        const cellF = xlsxWorksheet.getCell(`F${row}`).value;
        if (cellF === 0 || cellF === "0") {
            const mergeStart = row - 1;
            const valueToKeep = xlsxWorksheet.getCell(`F${mergeStart}`).value;

            for (let current = row; current <= endRow + 1; current++) {
                const nextF = xlsxWorksheet.getCell(`F${current + 1}`)?.value;

                if (nextF !== 0 && nextF !== "0") {
                    const mergeRange = `F${mergeStart}:F${current}`;
                    xlsxWorksheet.mergeCells(mergeRange);
                    const mergedCell = xlsxWorksheet.getCell(`F${mergeStart}`);
                    mergedCell.value = valueToKeep;
                    mergedCell.alignment = { vertical: 'middle', horizontal: 'center' };
                    row = current - 1; // Cập nhật `row` để bỏ qua đoạn đã merge
                    break;
                }
            }
        }
    }

    idx++;
    xlsxWorksheet.getCell(`A${idx}`).value = "~THE END~";
    xlsxWorksheet.mergeCells(`A${idx}:F${idx}`);
    xlsxWorksheet.getCell(`A${idx}`).alignment = { horizontal: 'center', vertical: 'middle' };
    xlsxWorksheet.getCell(`A${idx}`).font = { bold: true };

    idx++;
    xlsxWorksheet.getCell(`A${idx}`).value = "TOTAL:";
    xlsxWorksheet.getCell(`F${idx}`).value = smuQty;

    if (strSupportPin !== "") {
        idx++;
        const row = idx;
        xlsxWorksheet.getCell(`A${row}`).value = "Support Pin:";
        xlsxWorksheet.mergeCells(`B${row}:F${row}`);
        xlsxWorksheet.getCell(`B${row}`).value = strSupportPin;
        xlsxWorksheet.getCell(`B${row}`).alignment = { horizontal: 'left', vertical: 'middle' };
        for (let col of ['A', 'B', 'C', 'D', 'E', 'F']) {
            const cell = xlsxWorksheet.getCell(`${col}${row}`);
            cell.font = { bold: true };
        }
    }

    if (strRemarks !== "") {
        idx++;
        xlsxWorksheet.getCell(`A${row}`).value = "Remarks:";
        xlsxWorksheet.mergeCells(`B${row}:F${row}`);
        xlsxWorksheet.getCell(`B${row}`).value = strRemarks;
        xlsxWorksheet.getCell(`B${row}`).alignment = { horizontal: 'left', vertical: 'middle' };
        for (let col of ['A', 'B', 'C', 'D', 'E', 'F']) {
            const cell = xlsxWorksheet.getCell(`${col}${row}`);
            cell.font = { bold: true };
        }
        xlsxWorksheet.getRow(row).height = 45;
    }

    for (let row = 7; row <= idx; row++) {
        for (let col = 1; col <= 6; col++) {
            const cell = xlsxWorksheet.getCell(row, col);
            const isTop = row === 7;
            const isBottom = row === idx;
            const isLeft = col === 1;
            const isRight = col === 6;

            cell.border = {
                top: isTop ? { style: 'double' } : { style: 'thin' },
                bottom: isBottom ? { style: 'double' } : { style: 'thin' },
                left: isLeft ? { style: 'double' } : { style: 'thin' },
                right: isRight ? { style: 'double' } : { style: 'thin' }
            };
        }
    }

    xlsxWorksheet.pageSetup.printArea = `A1:F${idx}`;

    const buffer = await xlsxWorkbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${travelSn}(${p_no}_${version})` + '.xlsx';
    a.click();
    const html = await convertExcelToHtmlWithStyle(buffer);
    const printWindow = window.open('', '_blank');
    if (printWindow) {
        printWindow.document.write(`
            <html>
            <head>
                <style>
                @media print {
                    @page {
                        size: A4 portrait;
                        margin: 9mm; /* bạn có thể chỉnh: top right bottom left */
                    }

                    body {
                        width: auto;
                        margin: 0;
                        font-family: Arial, sans-serif;
                        text-align: justify;
                    }

                    table {
                        margin-left: auto;
                        margin-right: auto;
                        width: 100%;
                        border-collapse: collapse;
                        page-break-inside: avoid;
                    }
                }

            </style>

            </head>
            <body>
                ${html}
        
                <script src="assets/js/plugins/barcode/JsBarcode.all.min.js"></script>
                <script>
                    window.onload = function () {
                        document.querySelectorAll('svg.barcode').forEach(svg => {
                            JsBarcode(svg, svg.getAttribute('data-value'), {
                                format: "CODE128",
                                displayValue: false,
                                fontSize: 20,
                                height: 25,
                                width: 1
                            });
                        });
                        window.print();
                    };
                </script>
            </body>
            </html>
        `);

        printWindow.document.close();
    } else {
        alert("Không thể mở cửa sổ in. Trình duyệt có thể đang chặn pop-up.");
    }
}
//in bảng biểu cho line PTH
async function exportExcelForStation(travelSn, p_no, version, machine, wo, wo_qty, datesetup) {

    let dtList = [];

    var templateUrl = window.location.href + "/gz_bts/allparts/me_config/samplefile/New_Stationsheet.xlsx"

    try {
        data_input = {
            'IN_DB': me_print_setup_sheet_in_db,
            'IN_SP': me_print_setup_sheet_in_sp,
            'IN_EVENT': 'GET_DATA_LIST',
            'IN_DATA': `${travelSn.padEnd(30, ' ')}`
        }
        await call_api(data_input)
            .then(response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK') {

                    var dt = RemoveNull(response.Data)
                    if (dt.length > 0) {
                        dtList = dt;
                    }
                }
                else {
                    me_print_setup_sheet_show_warning("WARNING!", response.Message);
                    return false;
                }
            })
    }
    catch (error) {
        me_print_setup_sheet_show_error("Call API Fail", error);
    }

    const templateResponse = await fetch(templateUrl);
    const templateArrayBuffer = await templateResponse.arrayBuffer();
    const xlsxWorkbook = new ExcelJS.Workbook();
    await xlsxWorkbook.xlsx.load(templateArrayBuffer);
    const xlsxWorksheet = xlsxWorkbook.worksheets[0];

    xlsxWorksheet.getCell('E1').value = travelSn
    xlsxWorksheet.getCell('E2').value = `${travelSn}(${p_no}_${version})`
    xlsxWorksheet.getCell('B3').value = p_no;
    xlsxWorksheet.getCell('E3').value = machine;
    xlsxWorksheet.getCell('B4').value = version;
    xlsxWorksheet.getCell('E4').value = datesetup;
    xlsxWorksheet.getCell('B5').value = wo;
    xlsxWorksheet.getCell('E5').value = wo_qty;
    let idx = 7;
    let smuQty = 0;

    for (const dr of dtList) {
        idx++;
        xlsxWorksheet.getCell(`A${idx}`).value = dr.KP_NO;
        xlsxWorksheet.getCell(`B${idx}`).value = dr.CUST_KP_DESC;
        xlsxWorksheet.getCell(`C${idx}`).value = dr.LOCATION;
        xlsxWorksheet.getCell(`D${idx}`).value = dr.STANDARD_QTY;
        xlsxWorksheet.getCell(`E${idx}`).value = dr.CHECK_FLAG;


        smuQty += parseInt(dr.STANDARD_QTY || 0);
    }
    for (let row = 8; row <= idx; row++) {
        const cellA = xlsxWorksheet.getCell(`A${row}`).value;
        if (!cellA) break; // Dừng nếu ô A trống

        const cellF = xlsxWorksheet.getCell(`F${row}`).value;
        if (cellF === 0 || cellF === "0") {
            const mergeStart = row - 1;
            const valueToKeep = xlsxWorksheet.getCell(`F${mergeStart}`).value;
            for (let current = row; current <= endRow + 1; current++) {
                const nextF = xlsxWorksheet.getCell(`F${current + 1}`)?.value;

                if (nextF !== 0 && nextF !== "0") {
                    const mergeRange = `F${mergeStart}:F${current}`;
                    xlsxWorksheet.mergeCells(mergeRange);
                    const mergedCell = xlsxWorksheet.getCell(`F${mergeStart}`);
                    mergedCell.value = valueToKeep;
                    mergedCell.alignment = { vertical: 'middle', horizontal: 'center' };
                    row = current - 1; // Cập nhật `row` để bỏ qua đoạn đã merge
                    break;
                }
            }
        }
    }

    idx++;
    xlsxWorksheet.getCell(`A${idx}`).value = "~THE END~";
    xlsxWorksheet.mergeCells(`A${idx}:E${idx}`);
    xlsxWorksheet.getCell(`A${idx}`).alignment = { horizontal: 'center', vertical: 'middle' };
    xlsxWorksheet.getCell(`A${idx}`).font = { bold: true };

    idx++;
    xlsxWorksheet.getCell(`A${idx}`).value = "TOTAL:";
    xlsxWorksheet.getCell(`D${idx}`).value = smuQty;



    for (let row = 7; row <= idx; row++) {
        for (let col = 1; col <= 6; col++) {
            const cell = xlsxWorksheet.getCell(row, col);
            const isTop = row === 7;
            const isBottom = row === idx;
            const isLeft = col === 1;
            const isRight = col === 6;

            cell.border = {
                top: isTop ? { style: 'double' } : { style: 'thin' },
                bottom: isBottom ? { style: 'double' } : { style: 'thin' },
                left: isLeft ? { style: 'double' } : { style: 'thin' },
                right: isRight ? { style: 'double' } : { style: 'thin' }
            };
        }
    }

    xlsxWorksheet.pageSetup.printArea = `A1:E${idx}`;

    const buffer = await xlsxWorkbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${travelSn}(${p_no}_${version})` + '.xlsx';
    a.click();
    const html = await convertExcelToHtmlWithStyle(buffer);
    const printWindow = window.open('', '_blank');
    if (printWindow) {
        printWindow.document.write(`
            <html>
            <head>
                <style>
                @media print {
                    @page {
                        size: A4 portrait;
                        margin: 9mm; /* bạn có thể chỉnh: top right bottom left */
                    }

                    body {
                        width: auto;
                        margin: 0;
                        font-family: Arial, sans-serif;
                        text-align: justify;
                    }

                    table {
                        margin-left: auto;
                        margin-right: auto;
                        width: 100%;
                        border-collapse: collapse;
                        page-break-inside: avoid;
                    }
                }

            </style>

            </head>
            <body>
                ${html}
        
                <script src="assets/js/plugins/barcode/JsBarcode.all.min.js"></script>
                <script>
                    window.onload = function () {
                        document.querySelectorAll('svg.barcode').forEach(svg => {
                            JsBarcode(svg, svg.getAttribute('data-value'), {
                                format: "CODE128",
                                displayValue: false,
                                fontSize: 20,
                                height: 25,
                                width: 1
                            });
                        });
                        window.print();
                    };
                </script>
            </body>
            </html>
        `);

        printWindow.document.close();
    } else {
        alert("Không thể mở cửa sổ in. Trình duyệt có thể đang chặn pop-up.");
    }
}
async function exportExcelForFirstArticle(P_NO, PROGRAM_NAME, STATION, PROGRAM_COMMENT, DOC_VERSION, TRAVEL_SN) {
    var templateFile = window.location.href + "/gz_bts/allparts/me_config/samplefile/First_Article.xlsx";
    data_input = {
        'IN_DB': me_print_setup_sheet_in_db,
        'IN_SP': me_print_setup_sheet_in_sp,
        'IN_EVENT': 'PRINT_FIRST_ARTICLE',
        'IN_DATA': `${TRAVEL_SN.padEnd(30, ' ')}`
    }
    await call_api(data_input)
        .then(async response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK') {
                var dt = RemoveNull(response.Data)
                if (dt.length > 0) {
                    const templateResponse = await fetch(templateFile);
                    const templateArrayBuffer = await templateResponse.arrayBuffer();
                    const xlsxWorkbook = new ExcelJS.Workbook();
                    await xlsxWorkbook.xlsx.load(templateArrayBuffer);
                    const xlsxWorksheet = xlsxWorkbook.worksheets[0];

                    xlsxWorksheet.getCell('D1').value = P_NO
                    xlsxWorksheet.getCell('D2').value = DOC_VERSION
                    xlsxWorksheet.getCell('D3').value = PROGRAM_COMMENT;
                    xlsxWorksheet.getCell('G1').value = PROGRAM_NAME;
                    xlsxWorksheet.getCell('G2').value = STATION;
                    var j = 0;
                    for (var i = 0; i < dt.length; i++) {
                        if (dt[i].SLOT_NO.substring(0, 2) == "HP") {
                            me_print_setup_sheet_show_warning("ERROR!", "EC BTSAPS00327:THERE ARE HAND-ADHESIVE MATERIALS, PLEASE FIND ME MODIFY!!");
                            return false;
                        }
                        j = i + 1;
                        if (j <= 59) {
                            xlsxWorksheet.getCell(`A${j + 5}`).value = dt[i].SLOT_NO;
                            xlsxWorksheet.getCell(`B${j + 5}`).value = dt[i].KP_NO;
                            if (dt[i].CUST_KP_DESC != '' && dt[i].CUST_KP_DESC != undefined) {
                                xlsxWorksheet.getCell(`D${j + 5}`).value = dt[i].CUST_KP_DESC;
                            }
                            if (dt[i].STANDARD_QTY != '0') {
                                xlsxWorksheet.getCell(`E${j + 5}`).value = dt[i].STANDARD_QTY;
                            }
                        } else if (j <= 118 && j > 59) {
                            xlsxWorksheet.getCell(`F${j + 5 - 59}`).value = dt[i].SLOT_NO;
                            xlsxWorksheet.getCell(`G${j + 5 - 59}`).value = dt[i].KP_NO;
                            if (dt[i].CUST_KP_DESC != '' && dt[i].CUST_KP_DESC != undefined) {
                                xlsxWorksheet.getCell(`I${j + 5 - 59}`).value = dt[i].CUST_KP_DESC;
                            }
                            if (dt[i].STANDARD_QTY != '0') {
                                xlsxWorksheet.getCell(`J${j + 5 - 59}`).value = dt[i].STANDARD_QTY;
                            }
                        } else {
                            xlsxWorksheet.getCell(`A${j - 51}`).value = dt[i].SLOT_NO;
                            xlsxWorksheet.getCell(`B${j - 51}`).value = dt[i].KP_NO;
                            if (dt[i].CUST_KP_DESC != '' && dt[i].CUST_KP_DESC != undefined) {
                                xlsxWorksheet.getCell(`D${j - 51}`).value = dt[i].CUST_KP_DESC;
                            }
                            if (dt[i].STANDARD_QTY != '0') {
                                xlsxWorksheet.getCell(`E${j - 51}`).value = dt[i].STANDARD_QTY;
                            }
                        }
                    }
                    xlsxWorksheet.pageSetup.printArea = `A1:J${j + 5}`;
                    const buffer = await xlsxWorkbook.xlsx.writeBuffer();
                    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `${TRAVEL_SN}` + '_FirstArticle.xlsx';
                    a.click();
                    const html = await convertExcelToHtmlWithStyle_FirstArticle(buffer, j + 5);
                    const printWindow = window.open('', '_blank');
                    if (printWindow) {
                        printWindow.document.write(`
                                    ${html}
                                    <script src="assets/js/plugins/barcode/JsBarcode.all.min.js"></script>
                                    <script>
                                        window.onload = function () {
                                            window.print();
                                        };
                                    </script>
                        `);
                        printWindow.document.close();
                    } else {
                        alert("Không thể mở cửa sổ in. Trình duyệt có thể đang chặn pop-up.");
                    }
                }
            }
            else {
                me_print_setup_sheet_show_warning("WARNING!", response.Message);
                return false;
            }
        })
}
async function convertExcelToHtmlWithStyle_FirstArticle(arrayBuffer, maxRow) {
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(arrayBuffer);
    const worksheet = workbook.worksheets[0];


    const mergedCells = new Set();
    if (worksheet.model && Array.isArray(worksheet.model.merges)) {
        worksheet.model.merges.forEach(range => mergedCells.add(range));
    }

    const getMergedRange = (row, col) => {
        for (const range of mergedCells) {
            const [start, end] = range.split(':');
            const startCell = worksheet.getCell(start);
            const endCell = worksheet.getCell(end);
            if (row >= startCell.row && row <= endCell.row && col >= startCell.col && col <= endCell.col
            ) {
                return {
                    startRow: startCell.row,
                    endRow: endCell.row,
                    startCol: startCell.col,
                    endCol: endCell.col
                };
            }
        }
        return null;
    };

    const printed = new Set();
    let html = '<table border="0" cellspacing="0" cellpadding="1.5" style="border-collapse: collapse; font-family: Arial;">';

    worksheet.eachRow({ includeEmpty: true }, (row, rowNumber) => {
        if (rowNumber <= maxRow) {
            html += '<tr >';
            row.eachCell({ includeEmpty: true }, (cell, colNumber) => {
                if (colNumber < 11) {
                    const key = `${rowNumber}_${colNumber}`;
                    if (printed.has(key)) return;

                    const merge = getMergedRange(rowNumber, colNumber);
                    if (merge && (merge.startRow !== rowNumber || merge.startCol !== colNumber)) return;

                    let rowspan = 1, colspan = 1;
                    if (merge) {
                        rowspan = merge.endRow - merge.startRow + 1;
                        colspan = merge.endCol - merge.startCol + 1;
                        for (let r = merge.startRow; r <= merge.endRow; r++) {
                            for (let c = merge.startCol; c <= merge.endCol; c++) {
                                printed.add(`${r}_${c}`);
                            }
                        }
                    }

                    let value = cell.value ?? '';
                    if (typeof value === 'object') {
                        if (value.richText) value = value.richText.map(rt => rt.text).join('');
                        else if (value.formula) value = value.result ?? '';
                        else value = '';
                    }

                    let style = '';

                    if (cell.font) {
                        if (cell.font.bold) style += 'font-weight:bold;';
                        if (cell.font.italic) style += 'font-style:italic;';
                        if (cell.font.size) style += `font-size:${cell.font.size + 1}px;`;
                        if (cell.font.color?.argb) style += `color:#${cell.font.color.argb.slice(2)};`;
                    }

                    if (cell.alignment) {
                        if (cell.alignment.horizontal) style += `text-align:${cell.alignment.horizontal};`;
                        if (cell.alignment.vertical) style += `vertical-align:${cell.alignment.vertical};`;
                    }

                    if (cell.fill?.fgColor?.argb) {
                        style += `background-color:#${cell.fill.fgColor.argb.slice(2)};`;
                    }

                    if (cell.border) {
                        if (rowNumber > 4) {
                            if (cell.border.top) style += 'border-top:1px solid black;';
                            if (cell.border.bottom) style += 'border-bottom:1px solid black;';
                            if (cell.border.left) style += 'border-left:1px solid black;';
                            if (cell.border.right) style += 'border-right:1px solid black;';

                            if (colNumber === 1) {
                                style += 'border-left:2px solid  black;';
                            }
                            if (colNumber === 10) {
                                style += 'border-right:2px solid  black;';
                            }
                            if (rowNumber === 5) {
                                style += 'border-top:2px solid  black;';
                            }
                            if (rowNumber === maxRow) {
                                style += 'border-bottom:2px solid  black;';
                            }
                        }
                    }
                    html += `<td style="${style} padding-top: 1.5px; padding-bottom: 1.5; padding-left: 4; padding-right: 4;"${rowspan > 1 ? ` rowspan="${rowspan}"` : ''}${colspan > 1 ? ` colspan="${colspan}"` : ''}>${value}</td>`;
                }
            });
            html += '</tr>';
        }
    });

    const images = worksheet.getImages();

    images.forEach(image => {
        const imgId = image.imageId;
        const range = image.range; // { tl: { col, row }, br: { col, row } }
        const media = workbook.getImage(imgId);

        // Chuyển buffer ảnh sang base64
        const base64 = media.buffer.toString('base64');
        const src = `data:image/${media.extension};base64,${base64}`;

        // Tính toán vị trí theo pixel
        let left = 0, top = 0;

        // Tính tổng chiều rộng từ cột 1 đến cột ảnh bắt đầu
        for (let i = 1; i < range.tl.col; i++) {
            const col = worksheet.getColumn(i);
            left += col.width ? col.width * 7.5 : 64; // 1 đơn vị Excel col.width ≈ 7.5px (default)
        }

        // Tính tổng chiều cao từ dòng 1 đến dòng ảnh bắt đầu
        for (let i = 1; i < range.tl.row; i++) {
            const row = worksheet.getRow(i);
            top += row.height ? row.height * (4 / 3) : 20; // 1 đơn vị Excel row.height ≈ 1.33px (default)
        }
        if (top == 0) {
            top = 11;
        }

        if (left == 0) {
            left = 40;
        }
        html += `<img src="${src}" style="
            position: absolute;
            top: ${top}px;
            left: ${left}px;
            width: ${10}px;
            height: ${10}px;
            pointer-events: none;
        "/>`;
    });
    html += '</table>';
    return html;
}
//convert file excel to html
async function convertExcelToHtmlWithStyle(arrayBuffer) {
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(arrayBuffer);
    const worksheet = workbook.worksheets[0];

    const mergedCells = new Set();
    if (worksheet.model && Array.isArray(worksheet.model.merges)) {
        worksheet.model.merges.forEach(range => mergedCells.add(range));
    }

    const getMergedRange = (row, col) => {
        for (const range of mergedCells) {
            const [start, end] = range.split(':');
            const startCell = worksheet.getCell(start);
            const endCell = worksheet.getCell(end);
            if (row >= startCell.row && row <= endCell.row && col >= startCell.col && col <= endCell.col) {
                return {
                    startRow: startCell.row,
                    endRow: endCell.row,
                    startCol: startCell.col,
                    endCol: endCell.col
                };
            }
        }
        return null;
    };

    const renderRow = (rowNumber, printed) => {
        let html = '<tr>';
        const row = worksheet.getRow(rowNumber);
        row.eachCell({ includeEmpty: true }, (cell, colNumber) => {
            if (colNumber > 6) return;
            const key = `${rowNumber}_${colNumber}`;
            if (printed.has(key)) return;

            const merge = getMergedRange(rowNumber, colNumber);
            if (merge && (merge.startRow !== rowNumber || merge.startCol !== colNumber)) return;

            let rowspan = 1, colspan = 1;
            if (merge) {
                rowspan = merge.endRow - merge.startRow + 1;
                colspan = merge.endCol - merge.startCol + 1;
                for (let r = merge.startRow; r <= merge.endRow; r++) {
                    for (let c = merge.startCol; c <= merge.endCol; c++) {
                        printed.add(`${r}_${c}`);
                    }
                }
            }

            let value = cell.value ?? '';
            if (typeof value === 'object') {
                if (value.richText) value = value.richText.map(rt => rt.text).join('');
                else if (value.formula) value = value.result ?? '';
                else value = '';
            }

            let style = '';
            if (rowNumber === 1 && colNumber === 5) {
                value = `<div style="text-align: right;"><svg class="barcode" data-value="${value}"></svg></div>`;
            } else {
                if (cell.font) {
                    if (cell.font.bold) style += 'font-weight:bold;';
                    if (cell.font.italic) style += 'font-style:italic;';
                    if (cell.font.size) {
                        if (colNumber == 5 && rowNumber > 6)
                            style += `font-size:${cell.font.size - 1}px;`;
                        else
                            style += `font-size:${cell.font.size * 1}px;`;
                    }
                    if (cell.font.color?.argb) style += `color:#${cell.font.color.argb.slice(2)};`;
                }

                if (cell.alignment) {
                    if (cell.alignment.horizontal) style += `text-align:${cell.alignment.horizontal};`;
                    if (cell.alignment.vertical) style += `vertical-align:${cell.alignment.vertical};`;
                }

                if (cell.fill?.fgColor?.argb) {
                    style += `background-color:#${cell.fill.fgColor.argb.slice(2)};`;
                }

                if (cell.border) {
                    if (rowNumber > 6) {
                        if (cell.border.top) style += 'border-top:1px solid black;';
                        if (cell.border.bottom) style += 'border-bottom:1px solid black;';
                        if (cell.border.left) style += 'border-left:1px solid black;';
                        if (cell.border.right) style += 'border-right:1px solid black;';

                        if (colNumber === 1) style += 'border-left:3px double black;';
                        if (colNumber === 6) style += 'border-right:3px double black;';
                        if (rowNumber === 7) style += 'border-top:3px double black;';
                        if (rowNumber === worksheet.rowCount) style += 'border-bottom:3px double black;';
                    }
                }
            }

            html += `<td style="${style}"${rowspan > 1 ? ` rowspan="${rowspan}"` : ''}${colspan > 1 ? ` colspan="${colspan}"` : ''}>${value}</td>`;
        });
        html += '</tr>';
        return html;
    };

    // Render header (rows 1 to 5)
    const renderHeaderRows = () => {
        let printed = new Set();
        let html = '';
        for (let rowNum = 1; rowNum <= 7; rowNum++) {
            html += renderRow(rowNum, printed);
        }
        return html;
    };

    const maxRow = worksheet.rowCount;
    const pageSize = 60; // số dòng mỗi trang (tùy chỉnh)

    let htmlPages = [];
    let pagePrinted = new Set();
    let bodyRows = '';

    for (let rowNum = 8; rowNum <= maxRow; rowNum++) {
        bodyRows += renderRow(rowNum, pagePrinted);

        if ((rowNum - 5) % pageSize === 0 || rowNum === maxRow) {
            const tableHtml = `
                <table border="0" cellspacing="0" cellpadding="1"
                       style="border-collapse: collapse; font-family: Arial; width:100%; page-break-before: always;">
                    ${renderHeaderRows()}
                    ${bodyRows}
                </table>`;
            htmlPages.push(tableHtml);
            bodyRows = '';
            pagePrinted = new Set();
        }
    }

    return htmlPages.join('');
}

function me_print_setup_sheet_show_error(titile, text) {
    swal({
        title: titile,
        text: text,
        confirmButtonColor: "#EF5350",
        type: "error",
    });
}
function me_print_setup_sheet_show_success(titile, text) {
    swal(
        {
            title: titile,
            text: text,
            confirmButtonColor: "#66BB6A",
            type: "success",
        },
        function (willProceed) {
            if (willProceed) {

            } else {
            }
        }
    );
}
function me_print_setup_sheet_show_warning(titile, text) {
    remove_old_add_new_table('me_print_setup_sheet_div_table', 'me-print-setup-sheet-show-data');
    remove_old_add_new_table('me_print_setup_sheet_feeder_div_table', 'me-print-setup-sheet-feeder-show-data');
    swal({
        title: titile,
        text: text,
        type: "warning",
        confirmButtonColor: "#2196F3",
    });
}
function me_print_setup_sheet_get_rowid() {
    var radioInputs = document.querySelectorAll('#me-print-setup-sheet-show-data input[type="radio"]');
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
