$(function () {
    getIsCheckSecurity(sessionStorage.getItem("IP_CLIENT"));


    if (sessionStorage.getItem('LANGUAGE') == null) {
        //alert(sessionStorage.getItem("LANGUAGE"));
        sessionStorage.setItem('LANGUAGE', 'vi');
    }

    // Set login timestamp in sessionStorage
    var now_session = new Date().getTime();
    sessionStorage.setItem('TIME_SESSION', now_session);

    // Function to check if session has expired
    function checkSession() {
        var loginTime = sessionStorage.getItem('TIME_SESSION');
        if (loginTime) {
            var now = new Date().getTime();
            var timeDiff = now - loginTime;
            var minutesElapsed = Math.floor(timeDiff / 60000);

            // Check if 10 minutes have passed
            if (minutesElapsed >= 10) {
                sessionStorage.clear();
                window.location.href = "login.html";
                console.log('Session has expired. Logging out...');
            } else {
                console.log(minutesElapsed + ' minutes elapsed. Session still active.');
            }
        } else {
            console.log('User not logged in.');
        }
    }

    // Check session periodically (e.g., every minute)
    setInterval(checkSession, 60000); // Check every 1 minute

    if (sessionStorage.getItem("EMP_NO") == null) {
        sessionStorage.setItem('DIRECT', getUrlParameter("DIRECT"));
        window.location.href = "login.html";
    } else {
        checkSession();
        $('#txtHi').html('Hi ' + sessionStorage.getItem("EMP_NAME").trim());
        $('#txtEmp_no').html(sessionStorage.getItem("EMP_NO").trim());
        $('#txtEmp_name').html(sessionStorage.getItem("EMP_NAME").trim());
        //$('#txtExt').html(sessionStorage.getItem("EXT").trim() == '' ? 'EXT null' : sessionStorage.getItem("EXT").trim());
        $('#txtEmail').html(sessionStorage.getItem("EMAIL").trim() == '' ? 'EMAIL null' : sessionStorage.getItem("EMAIL").trim());

        /*-------Load page-----*/
        //$("#main-content").load('menu_center.html');
        $("#main-content").html('<div class="tab-panel active" id="home-page"></div>');
        $.get('menu_center.html', '', function (data) {
            $("#home-page").html(data);
        });
        /*-------/Load page-----*/

        /*--------Load menu left------*/
        get_menu_left();
        /*-------/Load menu left------*/

        /*--------Load menu Favorites------*/
        $('#favorites-qty').html(JSON.parse(sessionStorage.getItem("MENU_FAVORITES")).length);
        /*--------/Load menu Favorites------*/

        try {
			const directVal = sessionStorage.getItem("DIRECT") === undefined || sessionStorage.getItem("DIRECT") === null ? '' : sessionStorage.getItem("DIRECT");
            const path = `${directVal}.html`;
			if (directVal != '')
			{
				// Check if file exists before loading the page
				$.ajax({
					url: path,
					type: 'HEAD',
					async: false, // Make synchronous to ensure check completes before loading
					success: function() {
						load_page(directVal, path, directVal.replace('_', ' '));
					},
					error: function() {
						console.error(`Page ${path} not found`);
					}
				});
			}
        } catch (error) {
            console.error(error);
        }
    }

    $('#btnLogout').click(function () {
        /*if(confirm("Are you sure you want to logout?"))
        {
            logout();
        }
        return false;*/
        swal({
                title: "Logout",
                text: "Are you sure you want to logout?",
                type: "warning",
                showCancelButton: true,
                confirmButtonColor: "#2196F3",
                confirmButtonText: "Yes",
                cancelButtonText: "No"
            },
            function (isConfirm) {
                if (isConfirm) {
                    logout();
                }
            });
    });

    $("#btnAccountSettings").click(function () {
        load_page('account_settings', "account_settings.html", "Account Settings");
    });

    $("#btnChangePass").click(function () {
        load_page('change_password', "change_password.html", "Change Password");
    });

    $("#btnAccountManagement").click(function () {
        load_page('account_management', "account_management.html", "Account Management");
    });

    $(document).on("mousemove", function (event) {
        var now = new Date().getTime();
        sessionStorage.setItem('TIME_SESSION', now);
        //console.log('TIME_SESSION: ' + sessionStorage.getItem('TIME_SESSION'));
    });

    $(document).on('click', '.btn_menu_level1', function () {
        menu_center_level_2($(this).data('menu_group'));
    });

    $(document).on('click', '.btn_menu_level2', function () {
        load_page($(this).data('id').replaceAll(' ', '_').trim(), $(this).data('menu_path').trim(), $(this).data('menu_name'));
    });

    $(document).on('click', '.menu-left-level-2', function () {
        $(".menu-left-level-2").removeClass("active");
        $(this).addClass("active");
        //$("#menu-left-home").removeClass("active");
    });

    $(document).on('click', '.menu_tab', function () {
        if (sessionStorage.getItem("CLICK_REMOVE") != "YES")
            sessionStorage.setItem("CURRENT_TAB_MENU", $(this).data('id'));
        else
            sessionStorage.setItem("CLICK_REMOVE", "NO");
        $("#icon-favorites").css("color", "white");
    });

    $(document).on('click', '#menu-left-home', function () {
        //alert(sessionStorage.getItem("CURRENT_TAB_MENU"));
        var tabs = document.getElementsByClassName('tab-panel');
        for (var i = 0; i < tabs.length; i++) {
            tabs[i].classList.remove('active');
        }
        var tabs_menu = document.getElementsByClassName('tab-menu');
        for (var i = 0; i < tabs_menu.length; i++) {
            tabs_menu[i].classList.remove('active');
        }
        //$("#menu-left-home").addClass("active");
        $("#menu-home").addClass("active");
        $("#home-page").addClass("active");
        $("#icon-favorites").css("color", "white");
    });

    $(document).on('click', '.remove-menu', function () {
        //alert($(this).data('id') + " => " + sessionStorage.getItem("CURRENT_TAB_MENU"));
        sessionStorage.setItem("CLICK_REMOVE", "YES");
        if ($(this).data('id') == sessionStorage.getItem("CURRENT_TAB_MENU")) {
            var tabs = document.getElementsByClassName('tab-panel');
            for (var i = 0; i < tabs.length; i++) {
                tabs[i].classList.remove('active');
            }
            var tabs_menu = document.getElementsByClassName('tab-menu');
            for (var i = 0; i < tabs_menu.length; i++) {
                tabs_menu[i].classList.remove('active');
            }
            $("#menu-home").addClass("active");
            $("#home-page").addClass("active");
        }
        $("#" + $(this).data('id')).remove();
        $("#menu-" + $(this).data('id')).remove();
    });

    /*--------------Add for multil language. Simba 2024/08/29------------*/
    $('#choose_language a.language-option').on('click', function (e) {
        e.preventDefault();
        var key = $(this).data('key');
        sessionStorage.setItem('LANGUAGE', key);
        loadLanguage(sessionStorage.getItem('LANGUAGE'));
    });

    async function loadLanguage(lang) {
        try {
            $('#language-flag').attr('src', 'assets/images/flags/' + lang + ".png");
            if (lang == 'vi') {
                $('#language-text').text("Vietnamese");
            } else if (lang == 'en') {
                $('#language-text').text("English");
            } else if (lang == 'ch') {
                $('#language-text').text("Chinese");
            } else {
                $('#language-text').text("Vietnamese");
            }

            const response = await fetch(`assets/lang/${lang}.json`);
            const translations = await response.json();
            applyTranslations(translations);
        } catch (error) {
            console.error('Error loading language file:', error);
        }
    }

    function applyTranslations(translations) {
        document.getElementById('chatbot_start').innerText = translations.chatbot.start;
        document.getElementById('chatbot_title').innerText = translations.chatbot.title;
        document.getElementById('chatbot_input_message').placeholder = translations.chatbot.input_message;
    }

    loadLanguage(sessionStorage.getItem('LANGUAGE') == null ? 'vi' : sessionStorage.getItem('LANGUAGE'));
    /*-------------/Add for multil language. Simba 2024/08/29------------*/
});

async function getIsCheckSecurity(ip_client) {
    sessionStorage.setItem("ISCHECK_SECURITY", "N");
    const response = await call_api_new(sessionStorage.getItem("DB_NAME"), sessionStorage.getItem("SP_CORE"), 'CHECK_SECURITY', "WEB".padEnd(20, ' ') + ip_client);
    if (response.Code == '1' && response.Message.substring(0, 2).toUpperCase() == "OK") {
        sessionStorage.setItem("ISCHECK_SECURITY", "Y");
    }
   // startWorkerDetection();
}

function startWorkerDetection() {
    if (sessionStorage.getItem("ISCHECK_SECURITY") == "Y") {
        devtoolsDetector.addListener(function (isOpen) {
            if (isOpen) {
                localStorage.clear();
                sessionStorage.clear();
                window.location.replace('detect_devtools.html');
            }
        });
        devtoolsDetector.launch();
    } else {
        devtoolsDetector.setDetectDelay(0);
    }
}

function get_menu_left() {
    page_split = page.split("@");
    if (page != 'menu_center_level1' && page != 'menu_center_level2' && page_split.length == 4) {
        menu_active_level_1 = page_split[2];
        menu_active_level_2 = page_split[3];
    }

    /*-----Begin Add menu level 1-----*/
    html = '';
    $.each(JSON.parse(sessionStorage.getItem("MENU_LEVEL_1")), function (i, level_1) {
        if (menu_active_level_1.toUpperCase() == level_1.MENU_GROUP.replaceAll(' ', '').toUpperCase())
            html += '<li id="' + level_1.MENU_GROUP.replaceAll(' ', '') + '" class="active"><a class="amenuparent"><i class="' + level_1.ICON + '"></i><span>' + level_1.MENU_NAME + '</span></a></li>';
        else
            html += '<li id="' + level_1.MENU_GROUP.replaceAll(' ', '') + '"><a class="amenuparent"><i class="' + level_1.ICON + '"></i><span>' + level_1.MENU_NAME + '</span></a></li>';
    });
    $('#menu_left').append(html);
    /*-----End Add menu level 1-----*/

    /*---------------------------------------------------------------------------------*/

    /*-----Begin Add menu level 2-----*/
    menu_group = '';
    html = '';
    $.each(JSON.parse(sessionStorage.getItem("MENU_LEVEL_2")), function (i, level_2) {
        html_temp = '';
        if (level_2.MENU_GROUP != menu_group || i == 0) {
            html_temp += '<ul>';
        }
        if (menu_active_level_2.toUpperCase() == level_2.MENU_NAME.replaceAll(' ', '_').toUpperCase())
            html_temp += '<li class="menu-left-level-2 active"><a class="addTabs btn_menu_level2" data-id="' + level_2.MENU_CODE + '" data-menu_name="' + level_2.MENU_NAME + '" data-menu_path="' + level_2.MENU_PATH + '"><i class="' + level_2.ICON + '"></i>' + level_2.MENU_NAME + '</a></li>';
        else
            html_temp += '<li class="menu-left-level-2"><a class="addTabs btn_menu_level2" data-id="' + level_2.MENU_CODE + '" data-menu_name="' + level_2.MENU_NAME + '" data-menu_path="' + level_2.MENU_PATH + '"><i class="' + level_2.ICON + '"></i>' + level_2.MENU_NAME + '</a></li>';
        if (level_2.MENU_GROUP != menu_group && i > 0) {
            html += '</ul>';
            $('#menu_left li#' + menu_group.replaceAll(' ', '')).append(html);
            html = '';
        }
        html += html_temp
        if (i == JSON.parse(sessionStorage.getItem("MENU_LEVEL_2")).length - 1) {
            html += '</ul>';
            $('#menu_left li#' + level_2.MENU_GROUP.replaceAll(' ', '')).append(html);
        }
        menu_group = level_2.MENU_GROUP;
    });
    /*-----End Add menu level 2-----*/
}

function logout() {
    username = sessionStorage.getItem("EMP_NO");
    ip_client = sessionStorage.getItem("IP_CLIENT");

    call_api_new(sessionStorage.getItem("DB_NAME"), sessionStorage.getItem("SP_CORE"), 'LOGOUT', ip_client.padEnd(20, ' ') + username)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                //sessionStorage.removeItem("EMP_NO");
                sessionStorage.clear();
                window.location.href = "login.html";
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

function load_page(id, path, menu_name) {
    function_name = menu_name;
    $('.table').removeClass("datatable-button-init-basic");
    var tabs = document.getElementsByClassName('tab-panel');
    for (var i = 0; i < tabs.length; i++) {
        tabs[i].classList.remove('active');
    }
    var tabs_menu = document.getElementsByClassName('tab-menu');
    for (var i = 0; i < tabs_menu.length; i++) {
        tabs_menu[i].classList.remove('active');
    }
    sessionStorage.setItem("CURRENT_TAB_MENU", id);
    if ($("#" + id).length > 0) {
        $("#menu-" + id).addClass("active");
        $("#" + id).addClass("active");
    } else {
        $("#menu-breadcrumb").append('<li id="menu-' + id + '" class="tab-menu active"><a class="menu_tab" data-id="' + id + '" href="#' + id + '" data-toggle="tab">' + menu_name + ' <i class="icon-cross3 remove-menu" data-id="' + id + '"></i></a></li>');
        $("#main-content").append('<div class="tab-panel active" id="' + id + '"></div>');
        $.get(path, '', function (data) {
            $("#" + id).append(data);
        });
        usage_statistics(menu_name);
    }
    //$('.table').addClass("datatable-button-init-basic");
}

function usage_statistics(menu_name) {
    username = sessionStorage.getItem("EMP_NO");
    ip_client = sessionStorage.getItem("IP_CLIENT");

    call_api_new(sessionStorage.getItem("DB_NAME"), sessionStorage.getItem("SP_CORE"), 'USAGE_STATISTICS', ip_client.padEnd(20, ' ') + username.padEnd(20, ' ') + "CLOUD_MES_WEB".padEnd(20, ' ') + menu_name)
        .then(response => {
            if (response.Message.substring(0, 2).toUpperCase() != 'OK' || response.Code != '1') {
                swal({
                    title: "USAGE_STATISTICS Call API Fail",
                    text: response.Message,
                    confirmButtonColor: "#EF5350",
                    type: "error"
                });
            }
        })
        .catch(error => {
            swal({
                title: "USAGE_STATISTICS Call API Fail",
                text: error,
                confirmButtonColor: "#EF5350",
                type: "error"
            });
            console.error('Error during POST request:', error);
        });
}
