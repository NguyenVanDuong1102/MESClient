let in_db = sessionStorage.getItem("DB_NAME");
let schema;
in_db.toUpperCase().includes('SFC') ? schema = 'AP' : schema = 'MES1';
(schema == 'AP' && !in_db.includes('F02') && !in_db.includes('SFCHU')) ? schema = 'SFIS1' : schema = schema;
let in_sp = schema + ".ACCOUNT_SETTINGS";

let empNo = sessionStorage.getItem("EMP_NO");
let arrNumberLogin = [0, 0, 0, 0, 0, 0, 0];
let arrActionDesc = [], dataUsageMonth;
let arrMonth = [], dataUsageYear;
let dataDept, statusRun = false;
let functionId;
let listID;
const month = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const year = new Date().getFullYear();
const script =
    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/datatables.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/buttons.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/forms/selects/select2.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/notifications/sweet_alert.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/plugins/tables/datatables/extensions/jszip/jszip.min.js"></script>' +
    '<script type="text/javascript" src="assets/js/pages/datatables_extension_buttons_init.js"></script>';

class AccountSettingsFunc {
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

    /**
     * todo: create an uuid
     * @returns an uuid
     */
    create_uuid() {
        let tempUrl = URL.createObjectURL(new Blob());
        let uuid = tempUrl.toString();
        URL.revokeObjectURL(tempUrl);
        return uuid.substr(uuid.lastIndexOf("/") + 1);
    }

    /**
     * todo: Add uuid to the postfix of element id 
     * @param {string} className specific name of function (menu_code)
     * @param {string} uuid 
     * @param {string} divID contains all element of function
     * @returns Object new ID
     */
    add_new_id(className, uuid, divID) {
        const divMother = document.getElementById(divID);
        let elements = divMother.getElementsByClassName(className);
        let list = {};
        for (let i = 0; i < elements.length; i++) {
            let oldId = elements[i].getAttribute('id');
            let e = divMother.querySelectorAll('#' + oldId);
            if (e.length > 1) {
                this.show_error('Error', 'ID: "' + oldId + '" is duplicated. Please call IT to check!');
                return 0;
            }
            else {
                elements[i].setAttribute('id', uuid + '-' + oldId);
                list[oldId] = uuid + '-' + oldId;
            }
        }
        return list;
    }

    validate_input = (input) => {      
        if (/[\\'"\t]/gi.test(input.value)) {
            input.value = input.value.replace(/[\\'"\t]/gi, '');
            this.show_warning("Warning", "Don't input special character");
        }
    }

    add_validate_input = (divID) => {
        const divMother = document.getElementById(divID);
        const inputElements = divMother.getElementsByTagName('input');
        for (let i = 0; i < inputElements.length; i++) {
            if (inputElements[i].id != '') {
                inputElements[i].addEventListener('input', () => {
                    this.validate_input(inputElements[i]);
                })
            }
            else {
                continue;
            }
        }
    }

    get_data_account() {
        const data_input = {
            "IN_DB": in_db,
            "IN_SP": in_sp,
            "IN_EVENT": "SEARCH",
            "IN_DATA": "{ 'ACTION': 'GET_DATA_ACCOUNT'" +
                ",'EMP_NO': '" + empNo + "'" +
                "}"
        };
        call_api(data_input)
            .then(response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                    const dataAccount = RemoveNull(response.Data);
                    if (dataAccount.length === 0) {
                        this.show_error('Error', 'Cannot get the data of ' + empNo);
                    }
                    else {
                        $("#" + listID.profile_emp).val(dataAccount[0].EMP_NO.trim());
                        $("#" + listID.profile_depart).val(dataAccount[0].DPT_NAME.trim());
                        $("#" + listID.profile_full_name).val(dataAccount[0].EMP_NAME.trim());
                        $("#" + listID.profile_email).val(dataAccount[0].EMAIL.trim());
                        $("#" + listID.profile_edit_by).val(dataAccount[0].EDIT_EMP.trim());
                        $("#" + listID.profile_edit_date).val(dataAccount[0].EDIT_TIME.trim());
                    }
                }
                else {
                    this.show_error("Error", response.Message);
                }
            })
            .catch(error => {
                this.show_error("Error", error);
                console.error(error);
            })
    }

    async set_thumbnail() {
        let h6Nickname = document.getElementById(listID.h6_nickname);
        h6Nickname.textContent = sessionStorage.getItem('EMP_NAME');
        let smallEmpNo = document.createElement('small');
        smallEmpNo.setAttribute('class', 'display-block');
        smallEmpNo.textContent = empNo;
        h6Nickname.appendChild(smallEmpNo);
    }

    //#region Latest connection
    async get_online_account() {
        const data_input = {
            "IN_DB": in_db,
            "IN_SP": in_sp,
            "IN_EVENT": "SEARCH",
            "IN_DATA": "{ 'ACTION': 'GET_ONLINE_ACCOUNT'" +
                ",'EMP_NO': '" + empNo + "'" +
                "}"
        };
        try {
            const response = await call_api(data_input);
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                let dataOnlineAccount = RemoveNull(response.Data);
                let accountQty = document.getElementById(listID.span_online_qty);
                accountQty.textContent = dataOnlineAccount.length;
                if (dataOnlineAccount.length > 0) {
                    this.create_list_connections(dataOnlineAccount);
                }
            }
            else {
                this.show_error("Error", response.Message);
            }
        } catch (error) {
            this.show_error("Error", error);
            console.error(error);
        }
    }

    create_list_connections(obj) {
        let ulListOnline = document.getElementById(listID.ul_list_online);
        for (let i = 0; i < obj.length; i++) {
            let liElement = document.createElement('li');
            liElement.setAttribute('class', 'media');
            ulListOnline.appendChild(liElement);

            let aElement = document.createElement('a');
            aElement.setAttribute('href', '#');
            aElement.setAttribute('class', 'media-link');
            liElement.appendChild(aElement);

            let div1 = document.createElement('div');
            div1.setAttribute('class', 'media-left');
            let imageElement = document.createElement('img');
            imageElement.setAttribute('class', 'img-circle');
            imageElement.setAttribute('src', 'assets/images/placeholder.jpg');
            aElement.appendChild(div1);
            div1.appendChild(imageElement);

            let div2 = document.createElement('div');
            div2.setAttribute('class', 'media-body');
            let span1 = document.createElement('span');
            span1.classList.add('media-heading', 'text-semibold');
            span1.textContent = obj[i].NICKNAME;
            let span2 = document.createElement('span');
            span2.setAttribute('class', 'media-annotation');
            span2.textContent = obj[i].EMP_NO;
            aElement.appendChild(div2);
            div2.appendChild(span1);
            div2.appendChild(span2);

            let div3 = document.createElement('div');
            div3.classList.add('media-right', 'media-middle');
            let span3 = document.createElement('span');
            span3.classList.add('status-mark', 'bg-success');
            aElement.appendChild(div3);
            div3.appendChild(span3);
        }
    }
    //#endregion ----Latest connection

    //#region  Statistics
    get_last_day() {
        let lastSevenDays = [];
        let currentDate = new Date();
        const options = { day: '2-digit', month: '2-digit' };
        for (let i = 6; i >= 0; i--) {
            let date = new Date(currentDate.getTime());
            date.setDate(date.getDate() - i);
            lastSevenDays.push(date.toLocaleString('vi-VN', options));
        }
        return lastSevenDays;
    }

    async get_number_login() {
        const days = this.get_last_day();
        const data_input = {
            "IN_DB": in_db,
            "IN_SP": in_sp,
            "IN_EVENT": "SEARCH",
            "IN_DATA": "{ 'ACTION': 'GET_NUMBER_LOGIN'" +
                ",'EMP_NO': '" + empNo + "'" +
                "}"
        };
        try {
            const response = await call_api(data_input);
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                let dataNumberLogin = RemoveNull(response.Data);
                if (dataNumberLogin.length > 0) {
                    for (let i = 0; i < days.length; i++) {
                        for (let j = 0; j < dataNumberLogin.length; j++) {
                            if (days[i] == dataNumberLogin[j].DAY) {
                                arrNumberLogin[i] = dataNumberLogin[j].LOGIN_TIMES;
                            }
                        }
                    }
                }
                else {
                    console.error("NO TABLE RETURN FROM SEARCH->GET_NUMBER_LOGIN");
                }
            }
            else {
                this.show_error("Error", response.Message);
            }
        } catch (error) {
            this.show_error("Error", error);
            console.error(error);
        }
    }

    async get_usage_month() {
        const data_input = {
            "IN_DB": in_db,
            "IN_SP": in_sp,
            "IN_EVENT": "SEARCH",
            "IN_DATA": "{ 'ACTION': 'GET_USAGE_MONTH'" +
                ",'EMP_NO': '" + empNo + "'" +
                "}"
        };
        try {
            const response = await call_api(data_input);
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                dataUsageMonth = RemoveNull(response.Data);
                if (dataUsageMonth.length > 0) {
                    arrActionDesc = this.get_name_of_object(dataUsageMonth);
                    // Change key of object to call in pie series
                    for (let i = 0; i < dataUsageMonth.length; i++) {
                        Object.defineProperty(dataUsageMonth[i], 'value', Object.getOwnPropertyDescriptor(dataUsageMonth[i], 'VALUE'));
                        delete dataUsageMonth[i].VALUE
                        Object.defineProperty(dataUsageMonth[i], 'name', Object.getOwnPropertyDescriptor(dataUsageMonth[i], 'NAME'));
                        delete dataUsageMonth[i].NAME;
                    }
                }
                else {
                    console.error("NO TABLE RETURN FROM SEARCH->GET_USAGE_MONTH");
                }
            }
            else {
                this.show_error("Error", response.Message);
            }
        } catch (error) {
            this.show_error("Error", error);
            console.error(error);
        }
    }

    async get_usage_year() {
        const data_input = {
            "IN_DB": in_db,
            "IN_SP": in_sp,
            "IN_EVENT": "SEARCH",
            "IN_DATA": "{ 'ACTION': 'GET_USAGE_YEAR'" +
                ",'EMP_NO': '" + empNo + "'" +
                "}"
        };
        try {
            const response = await call_api(data_input);
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                dataUsageYear = RemoveNull(response.Data);
                if (dataUsageYear.length > 0) {
                    arrMonth = this.get_name_of_object(dataUsageYear);
                    const temp = this.get_name_of_object(dataUsageYear);
                    for (let i = 0; i < arrMonth.length; i++) {
                        arrMonth[i] = month[temp[i] - 1];
                    }
                    // Change key of object to call in pie series
                    for (let i = 0; i < dataUsageYear.length; i++) {
                        dataUsageYear[i].NAME = month[(temp[i]) - 1];
                        Object.defineProperty(dataUsageYear[i], 'value', Object.getOwnPropertyDescriptor(dataUsageYear[i], 'VALUE'));
                        delete dataUsageYear[i].VALUE
                        Object.defineProperty(dataUsageYear[i], 'name', Object.getOwnPropertyDescriptor(dataUsageYear[i], 'NAME'));
                        delete dataUsageYear[i].NAME;
                    }
                }
                else {
                    console.error("NO TABLE RETURN FROM SEARCH->GET_USAGE_YEAR");
                }
            }
            else {
                this.show_error("Error", response.Message);
            }
        } catch (error) {
            this.show_error("Error", error);
            console.error(error);
        }
        finally {
            statusRun = true;
        }
    }

    get_name_of_object(obj) {
        let arrName = [];
        for (let i = 0; i < obj.length; i++) {
            if (obj[i].NAME != undefined) {
                arrName.push(obj[i].NAME);
            }
            else {
                arrName.push("");
            }
        }
        return arrName;
    }
    //#endregion -----Statistics

    check_input_data(divID) {
        const divMother = document.getElementById(divID);
        const inputTag = divMother.getElementsByTagName('input');
        const listInputId = [listID.profile_full_name, listID.profile_nickname, listID.profile_email];
        for (let i = 0; i < inputTag.length; i++) {
            if (listInputId.includes(inputTag[i].id)) {
                let errorTag = document.getElementById(inputTag[i].id + '-error');
                if ($("#" + listInputId[0]).val() == '' || $("#" + listInputId[1]).val() == '' || $("#" + listInputId[2]).val() == '' || (errorTag !== null && errorTag.color == "#F44336")) {
                    return false;
                }
            }
            else
                continue;
        }
        return true;
    }

    update_profile() {
        const data_input = {
            "IN_DB": in_db,
            "IN_SP": in_sp,
            "IN_EVENT": "UPDATE_PROFILE_INFOR",
            "IN_DATA": "{ 'ACTION': 'GET_DATA_ACCOUNT'" +
                ",'EMP_NO': '" + empNo + "'" +
                ",'IP_CLIENT': '" + sessionStorage.getItem("IP_CLIENT") + "'" +
                ",'EMP_NAME': '" + $("#" + listID.profile_full_name).val().trim() + "'" +
                ",'EMAIL': '" + $("#" + listID.profile_email).val().trim() + "'" +
                "}"
        };
        call_api(data_input)
            .then(response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                    this.show_success("Message", "Save profile information successfully!", false);
                    this.get_data_account();
                }
                else {
                    this.show_error("Error", response.Message);
                }
            })
            .catch(error => {
                this.show_error("Error", error);
                console.error(error);
            })
    }

    async get_dept() {
        if (dataDept === null || dataDept === undefined) {
            const data_input = {
                "IN_DB": in_db,
                "IN_SP": in_sp,
                "IN_EVENT": "SEARCH",
                "IN_DATA": "{ 'ACTION': 'GET_DEPT'" +
                    ",'EMP_NO': '" + empNo + "'" +
                    "}"
            };
            try {
                const response = await call_api(data_input);
                if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                    dataDept = RemoveNull(response.Data);
                    if (dataDept.length > 0) {
                        this.remove_old_add_new_table(listID.div_table_dept, listID.table_dept);
                        show_datagrid(dataDept, '#' + listID.table_dept, script);
                    }
                    else {
                        console.error("NO TABLE RETURN FROM SEARCH->GET_DEPT");
                    }
                }
                else {
                    this.show_error("Error", response.Message);
                }
            } catch (error) {
                this.show_error("Error", error);
                console.error(error);
            }
        }
    }

    remove_old_add_new_table(divID, tableID) {
        try {
            // Remove old table
            let divChild = document.getElementById(tableID + '_wrapper');
            let divTable = document.getElementById(divID);
            divTable.removeChild(divChild);

            // ADD NEW TABLE
            let newTable = document.createElement("table");
            newTable.setAttribute('id', tableID);
            newTable.classList.add("table", "datatable-basic", "datatable-button-init-basic", "table-bordered", "table-striped", "table-hover");
            divTable.appendChild(newTable);
        }
        catch (error) {
        }
    }

    load_page(id, path, menu_name) {
        function_name = menu_name;
        $('.table').removeClass("datatable-button-init-basic");
        let tabs = document.getElementsByClassName('tab-panel');
        for (let i = 0; i < tabs.length; i++) {
            tabs[i].classList.remove('active');
        }
        let tabs_menu = document.getElementsByClassName('tab-menu');
        for (let i = 0; i < tabs_menu.length; i++) {
            tabs_menu[i].classList.remove('active');
        }
        sessionStorage.setItem("CURRENT_TAB_MENU", id);
        if ($("#" + id).length > 0) {
            $("#menu-" + id).addClass("active");
            $("#" + id).addClass("active");
        } else {
            $("#menu-breadcrumb").append('<li id="menu-' + id + '" class="tab-menu active"><a class="menu_tab" data-id="' + id + '" href="#' + id + '" data-toggle="tab">' + menu_name + ' <i class="icon-cross3 remove-menu" data-id="' + id + '"></i></a></li>');
            $("#main-content").append('<div class="tab-panel active" id="' + id + '"></div>');
            $.get(path, '', function (data) { $("#" + id).append(data); });
            usage_statistics(menu_name);
        }
    }
}
$(function () {
    const asf = new AccountSettingsFunc();
    const functionID = 'i' + asf.create_uuid();
    listID = asf.add_new_id('account-settings', functionID, 'account_settings_div');
    if (listID === 0) {
        return;
    }

    asf.add_validate_input('account_settings_div');

    // Validate input
    $("#" + listID.profile_validate_form).validate({
        ignore: 'input[type=hidden], .select2-search__field', // ignore hidden fields
        errorClass: 'validation-error-label',
        successClass: 'validation-valid-label',
        highlight: function (element, errorClass) {
            $(element).removeClass(errorClass);
        },
        unhighlight: function (element, errorClass) {
            $(element).removeClass(errorClass);
        },

        // Different components require proper error label placement
        errorPlacement: function (error, element) {

            // Styled checkboxes, radios, bootstrap switch
            if (element.parents('div').hasClass("checker") || element.parents('div').hasClass("choice") || element.parent().hasClass('bootstrap-switch-container')) {
                if (element.parents('label').hasClass('checkbox-inline') || element.parents('label').hasClass('radio-inline')) {
                    error.appendTo(element.parent().parent().parent().parent());
                }
                else {
                    error.appendTo(element.parent().parent().parent().parent().parent());
                }
            }

            // Unstyled checkboxes, radios
            else if (element.parents('div').hasClass('checkbox') || element.parents('div').hasClass('radio')) {
                error.appendTo(element.parent().parent().parent());
            }

            // Input with icons and Select2
            else if (element.parents('div').hasClass('has-feedback') || element.hasClass('select2-hidden-accessible')) {
                error.appendTo(element.parent());
            }

            // Inline checkboxes, radios
            else if (element.parents('label').hasClass('checkbox-inline') || element.parents('label').hasClass('radio-inline')) {
                error.appendTo(element.parent().parent());
            }

            // Input group, styled file input
            else if (element.parent().hasClass('uploader') || element.parents().hasClass('input-group')) {
                error.appendTo(element.parent().parent());
            }

            else {
                error.insertAfter(element);
            }
        },
        validClass: "validation-valid-label",
        success: function (label) {
            label.addClass("validation-valid-label").text("Successfully")
        },
        rules: {
            "name": {
                maxlength: 35
            },
            "email": {
                validateEmail: true,
                maxlength: 60
            },
        }
    });
    $.validator.addMethod("validateEmail", function () {
        let mailAddress = document.getElementById(listID.profile_email).value;
        const postfixMail = mailAddress.substr(mailAddress.lastIndexOf("@"));
        if ((postfixMail.toUpperCase() === '@FOXCONN.COM' || postfixMail.toUpperCase() === '@FII-FOXCONN.COM' || postfixMail.toUpperCase() === '@MAIL.FOXCONN.COM') && mailAddress.length > postfixMail.length) {
            return true;
        }
        else {
            return false;
        }
    }, "Your email address is not allowed");

    let loader = document.getElementById('account_settings_div');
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
    asf.get_data_account();
    window.setTimeout(async () => {
        await asf.set_thumbnail();
        await asf.get_online_account();
        await asf.get_dept();
        await asf.get_number_login();
        await asf.get_usage_month();
        await asf.get_usage_year();
    }, 200);

    let interval = setInterval(function () {
        if (statusRun === true) {
            clearInterval(interval);
            $(loader).unblock();
        }
    }, 200);


    //#region Handle events
    $("#" + listID.profile_save).click(function () {
        if (asf.check_input_data(listID.profile_validate_form)) {
            asf.update_profile();
        }
        else {
            asf.show_warning("Warning", "Please input correct data in required fields!");
            return;
        }
    });

    // On show tab, setup new chart
    $('#' + listID.a_statistics).on('shown.bs.tab', function (e) {
        require.config({
            paths: {
                echarts: 'assets/js/plugins/visualization/echarts'
            }
        });
        // add js model to draw chart
        require(
            [
                'echarts',
                'echarts/theme/limitless',
                'echarts/chart/bar',
                'echarts/chart/pie',
                'echarts/chart/line',
                'echarts/chart/funnel'
            ],


            // Charts setup
            function (ec, limitless) {
                var chart = ec.init(document.getElementById(listID.plans), limitless);
                var roseDiagram = ec.init(document.getElementById(listID.rose_diagram), limitless);
                var usageDiagram = ec.init(document.getElementById(listID.usage_diagram), limitless);

                var chartOption = {
                    grid: {
                        x: 20,
                        x2: 10,
                        y: 40,
                        y2: 20
                    },
                    tooltip: {
                        trigger: 'axis',
                        axisPointer: {
                            type: 'shadow'
                        }
                    },
                    // Enable drag recalculate
                    calculable: true,

                    // Add legend
                    legend: {
                        data: ['Access times']
                    },
                    xAxis: [{
                        type: 'category',
                        data: asf.get_last_day()
                    }],
                    yAxis: [{
                        type: 'value'
                    }],
                    // Add series
                    series: [
                        {
                            name: 'Access times',
                            type: 'bar',
                            data: arrNumberLogin,
                            itemStyle: {
                                normal: {
                                    color: '#29B6F6',
                                    label: {
                                        show: true,
                                        textStyle: {
                                            fontWeight: 200
                                        }
                                    }
                                }
                            }
                        }
                    ]
                }
                chart.setOption(chartOption);

                roseDiagramOptions = {

                    // Add title
                    title: {
                        text: 'Usage statistics for the month',
                        subtext: 'web and program',
                        x: 'center'
                    },

                    // Add tooltip
                    tooltip: {
                        trigger: 'item',
                        formatter: "{a} <br/>{b}: {c} ({d}%)"
                    },

                    // Add legend
                    legend: {
                        x: 'left',
                        y: 'top',
                        orient: 'vertical',
                        data: arrActionDesc
                    },

                    // Display toolbox
                    toolbox: {
                        show: true,
                        orient: 'vertical',
                        feature: {
                            mark: {
                                show: true,
                                title: {
                                    mark: 'Markline switch',
                                    markUndo: 'Undo markline',
                                    markClear: 'Clear markline'
                                }
                            },
                            dataView: {
                                show: true,
                                readOnly: false,
                                title: 'View data',
                                lang: ['View chart data', 'Close', 'Update']
                            },
                            magicType: {
                                show: true,
                                title: {
                                    pie: 'Switch to pies',
                                    funnel: 'Switch to funnel',
                                },
                                type: ['pie', 'funnel']
                            },
                            restore: {
                                show: true,
                                title: 'Restore'
                            },
                            saveAsImage: {
                                show: true,
                                title: 'Same as image',
                                lang: ['Save']
                            }
                        }
                    },

                    // Enable drag recalculate
                    calculable: true,

                    // Add series
                    series: [
                        {
                            name: 'Function usage',
                            type: 'pie',
                            radius: ['15%', '73%'],
                            center: ['50%', '57%'],
                            roseType: 'radius',

                            // Funnel
                            width: '40%',
                            height: '78%',
                            x: '30%',
                            y: '17.5%',
                            max: 450,

                            itemStyle: {
                                normal: {
                                    label: {
                                        show: false
                                    },
                                    labelLine: {
                                        show: false
                                    }
                                },
                                emphasis: {
                                    label: {
                                        show: true
                                    },
                                    labelLine: {
                                        show: true
                                    }
                                }
                            },
                            data: dataUsageMonth
                        }
                    ]
                };
                roseDiagram.setOption(roseDiagramOptions);

                usageDiagramOptions = {

                    // Add title
                    title: {
                        text: 'Usage statistics in ' + year,
                        subtext: 'web and program',
                        x: 'center'
                    },

                    // Add tooltip
                    tooltip: {
                        trigger: 'item',
                        formatter: "{a} <br/>{b}: {c} ({d}%)"
                    },

                    // Add legend
                    legend: {
                        x: 'left',
                        y: 'top',
                        orient: 'vertical',
                        data: arrMonth
                    },

                    // Display toolbox
                    toolbox: {
                        show: true,
                        orient: 'vertical',
                        feature: {
                            mark: {
                                show: true,
                                title: {
                                    mark: 'Markline switch',
                                    markUndo: 'Undo markline',
                                    markClear: 'Clear markline'
                                }
                            },
                            dataView: {
                                show: true,
                                readOnly: false,
                                title: 'View data',
                                lang: ['View chart data', 'Close', 'Update']
                            },
                            magicType: {
                                show: true,
                                title: {
                                    pie: 'Switch to pies',
                                    funnel: 'Switch to funnel',
                                },
                                type: ['pie', 'funnel']
                            },
                            restore: {
                                show: true,
                                title: 'Restore'
                            },
                            saveAsImage: {
                                show: true,
                                title: 'Same as image',
                                lang: ['Save']
                            }
                        }
                    },

                    // Enable drag recalculate
                    calculable: true,

                    // Add series
                    series: [
                        {
                            name: 'Access times',
                            type: 'pie',
                            radius: ['15%', '73%'],
                            center: ['50%', '57%'],
                            roseType: 'radius',

                            // Funnel
                            width: '40%',
                            height: '78%',
                            x: '30%',
                            y: '17.5%',
                            max: 450,

                            itemStyle: {
                                normal: {
                                    label: {
                                        show: false
                                    },
                                    labelLine: {
                                        show: false
                                    }
                                },
                                emphasis: {
                                    label: {
                                        show: true
                                    },
                                    labelLine: {
                                        show: true
                                    }
                                }
                            },
                            data: dataUsageYear
                        }
                    ]
                };
                usageDiagram.setOption(usageDiagramOptions);
            }
        )

    });    

    // On click icon change pass in thumbnail
    $('#' + listID.to_change_password).click(function () {
        asf.load_page('change_password', "gz_bts/sfc/user_tools/change_password.html", "Change Password");
    })
    //#endregion -- Handle events
});