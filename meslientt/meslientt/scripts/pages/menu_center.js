$(function() {
	try {
		menu_center_level_1();
	} catch (ex) {
		swal({
			title: "Menu_center Exception",
			text: ex,
			confirmButtonColor: "#EF5350",
			type: "error"
		});
	}

	$('#txtSearch').keyup(function () {
		if($('#txtSearch').val().trim() == '') {
			menu_center_level_1();
		} else {
			$("#icon-favorites").css("color", "white");
			html_menu_center = '';
			$.each(JSON.parse(sessionStorage.getItem("MENU_LIST")), function (i, menu_list) {
				if(menu_list.MENU_NAME.toUpperCase().indexOf($('#txtSearch').val().toUpperCase()) > -1) {
					if(menu_list.MENU_LEVEL == '1') {
						if(menu_list.FAVORITES == 'Y')
							html_menu_center += '<li class="col-lg-2 col-sm-4"><a class="btn_favorites_remove" data-menu_code="' + menu_list.MENU_CODE + '" title="Remove this menu from Favorites"><i class="icon-star-full2"></i></a><a class="btn_menu btn_menu_level1" data-menu_group="' + menu_list.MENU_GROUP + '" style="background-color: ' + menu_list.BACKGROUND_COLOR + ';"><i class="' + menu_list.ICON + '"></i><span class="menu-name">' + menu_list.MENU_NAME + '</span></a></li>';
						else
							html_menu_center += '<li class="col-lg-2 col-sm-4"><a class="btn_favorites_add" data-menu_code="' + menu_list.MENU_CODE + '" title="Add this menu to Favorites"><i class="icon-star-empty3"></i></a><a class="btn_menu btn_menu_level1" data-menu_group="' + menu_list.MENU_GROUP + '" style="background-color: ' + menu_list.BACKGROUND_COLOR + ';"><i class="' + menu_list.ICON + '"></i><span class="menu-name">' + menu_list.MENU_NAME + '</span></a></li>';
					} else if(menu_list.MENU_LEVEL == '2') {
						if(menu_list.FAVORITES == 'Y')
							html_menu_center += '<li class="col-lg-2 col-sm-4"><a class="btn_favorites_remove" data-menu_code="' + menu_list.MENU_CODE + '" title="Remove this menu from Favorites"><i class="icon-star-full2"></i></a><a class="btn_menu btn_menu_level2" data-id="' + menu_list.MENU_CODE + '" data-menu_name="' + menu_list.MENU_NAME + '" data-menu_path="' + menu_list.MENU_PATH + '" style="background-color: ' + menu_list.BACKGROUND_COLOR + ';"><i class="' + menu_list.ICON + '"></i><span class="menu-name">' + menu_list.MENU_NAME + '</span></a></li>';
						else
							html_menu_center += '<li class="col-lg-2 col-sm-4"><a class="btn_favorites_add" data-menu_code="' + menu_list.MENU_CODE + '" title="Add this menu to Favorites"><i class="icon-star-empty3"></i></a><a class="btn_menu btn_menu_level2" data-id="' + menu_list.MENU_CODE + '" data-menu_name="' + menu_list.MENU_NAME + '" data-menu_path="' + menu_list.MENU_PATH + '" style="background-color: ' + menu_list.BACKGROUND_COLOR + ';"><i class="' + menu_list.ICON + '"></i><span class="menu-name">' + menu_list.MENU_NAME + '</span></a></li>';
					}
				}
			});
			$('#main-content .menu_center').html(html_menu_center);
			$("#btn-back").css("display", "block");
		}
	});

	$(document).on('click', '#btn-back', function() {
		$('#txtSearch').val('');
		menu_center_level_1();
	});

	$(document).on('click', '#btn_favorites', function() {
		menu_favorites_load();
	});

	$(document).on('click', '.btn_favorites_remove', function() {
		menu_favorites_add_remove($(this).data('menu_code'), 'N');
	});

	$(document).on('click', '.btn_favorites_add', function() {
		menu_favorites_add_remove($(this).data('menu_code'), 'Y');
	});
});

function menu_favorites_add_remove(menu_code, status) {
	call_api_new (sessionStorage.getItem("DB_NAME"), sessionStorage.getItem("SP_CORE"), 'MENU_FAVORITES', sessionStorage.getItem("IP_CLIENT").padEnd(20, ' ') + sessionStorage.getItem("EMP_NO").padEnd(20, ' ') + status.padEnd(20, ' ') + menu_code)
	.then(response => {
		if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
			var menu_list = JSON.parse(sessionStorage.getItem("MENU_LIST"));
			for (var i = 0; i < menu_list.length; i++) {
				if(menu_list[i].MENU_CODE == menu_code) {
					menu_list[i].FAVORITES = status;
					sessionStorage.setItem("MENU_LIST", JSON.stringify(menu_list));
					break;
				}
			};
			var menu_level_1 = [];
			var menu_level_2 = [];
			var menu_favorites = [];
			$.each(JSON.parse(sessionStorage.getItem("MENU_LIST")), function (i, menu) {
				if(menu.MENU_LEVEL == '1') {
					menu_level_1.push(menu);

				} else if(menu.MENU_LEVEL == '2') {
					menu_level_2.push(menu);
				}

				if(menu.FAVORITES == 'Y') {
					menu_favorites.push(menu);
				}
			});
			sessionStorage.setItem("MENU_LEVEL_1", JSON.stringify(menu_level_1));
			sessionStorage.setItem("MENU_LEVEL_2", JSON.stringify(menu_level_2));
			sessionStorage.setItem("MENU_FAVORITES", JSON.stringify(menu_favorites));
			if(status == 'Y') {
				swal({
					title: "Message",
					text: "Added favorites!",
					confirmButtonColor: "#66BB6A",
					type: "success"
				},
				function(isConfirm){
					if (isConfirm) {
						menu_favorites_load();
					}
				});
			} else {
				swal({
					title: "Message",
					text: "Removed favorites!",
					confirmButtonColor: "#EF5350",
					type: "error"
				},
				function(isConfirm){
					if (isConfirm) {
						menu_favorites_load();
					}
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

function menu_favorites_load() {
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
	$("#icon-favorites").css("color", "yellow");
	html_menu_center = '';
	if(JSON.parse(sessionStorage.getItem("MENU_FAVORITES")).length > 0) {
		$.each(JSON.parse(sessionStorage.getItem("MENU_FAVORITES")), function (i, favorites) {
			if(favorites.MENU_LEVEL == '1'){
				if(favorites.FAVORITES == 'Y')
					html_menu_center += '<li class="col-lg-2 col-sm-4"><a class="btn_favorites_remove" data-menu_code="' + favorites.MENU_CODE + '" title="Remove this menu from Favorites"><i class="icon-star-full2"></i></a><a class="btn_menu btn_menu_level1" data-menu_group="' + favorites.MENU_GROUP + '" style="background-color: ' + favorites.BACKGROUND_COLOR + ';"><i class="' + favorites.ICON + '"></i><span class="menu-name">' + favorites.MENU_NAME + '</span></a></li>';
				else
					html_menu_center += '<li class="col-lg-2 col-sm-4"><a class="btn_favorites_add" data-menu_code="' + favorites.MENU_CODE + '" title="Add this menu to Favorites"><i class="icon-star-empty3"></i></a><a class="btn_menu btn_menu_level1" data-menu_group="' + favorites.MENU_GROUP + '" style="background-color: ' + favorites.BACKGROUND_COLOR + ';"><i class="' + favorites.ICON + '"></i><span class="menu-name">' + favorites.MENU_NAME + '</span></a></li>';
			}
			else if(favorites.MENU_LEVEL == '2'){
				if(favorites.FAVORITES == 'Y')
					html_menu_center += '<li class="col-lg-2 col-sm-4"><a class="btn_favorites_remove" data-menu_code="' + favorites.MENU_CODE + '" title="Remove this menu from Favorites"><i class="icon-star-full2"></i></a><a class="btn_menu btn_menu_level2" data-id="' + favorites.MENU_CODE + '" data-menu_name="' + favorites.MENU_NAME + '" data-menu_path="' + favorites.MENU_PATH + '" style="background-color: ' + favorites.BACKGROUND_COLOR + ';"><i class="' + favorites.ICON + '"></i><span class="menu-name">' + favorites.MENU_NAME + '</span></a></li>';
				else
					html_menu_center += '<li class="col-lg-2 col-sm-4"><a class="btn_favorites_add" data-menu_code="' + favorites.MENU_CODE + '" title="Add this menu to Favorites"><i class="icon-star-empty3"></i></a><a class="btn_menu btn_menu_level2" data-id="' + favorites.MENU_CODE + '" data-menu_name="' + favorites.MENU_NAME + '" data-menu_path="' + favorites.MENU_PATH + '" style="background-color: ' + favorites.BACKGROUND_COLOR + ';"><i class="' + favorites.ICON + '"></i><span class="menu-name">' + favorites.MENU_NAME + '</span></a></li>';
			}
		});
	}
	$('#main-content .menu_center').html(html_menu_center);
	$('#favorites-qty').html(JSON.parse(sessionStorage.getItem("MENU_FAVORITES")).length);
	$("#btn-back").css("display", "block");
}

function menu_center_level_1() {
	try {
		$("#icon-favorites").css("color", "white");
		html_menu_center = '';
		$.each(JSON.parse(sessionStorage.getItem("MENU_LEVEL_1")), function (i, level_1) {
			if(level_1.FAVORITES == 'Y')
				html_menu_center += '<li class="col-lg-2 col-sm-4"><a class="btn_favorites_remove" data-menu_code="' + level_1.MENU_CODE + '" title="Remove this menu from Favorites"><i class="icon-star-full2"></i></a><a class="btn_menu btn_menu_level1" data-menu_group="' + level_1.MENU_GROUP + '" style="background-color: ' + level_1.BACKGROUND_COLOR + ';"><i class="' + level_1.ICON + '"></i><span class="menu-name">' + level_1.MENU_NAME + '</span></a></li>';
			else
				html_menu_center += '<li class="col-lg-2 col-sm-4"><a class="btn_favorites_add" data-menu_code="' + level_1.MENU_CODE + '" title="Add this menu to Favorites"><i class="icon-star-empty3"></i></a><a class="btn_menu btn_menu_level1" data-menu_group="' + level_1.MENU_GROUP + '" style="background-color: ' + level_1.BACKGROUND_COLOR + ';"><i class="' + level_1.ICON + '"></i><span class="menu-name">' + level_1.MENU_NAME + '</span></a></li>';
		});
		$('#main-content .menu_center').html(html_menu_center);
		$("#btn-back").css("display", "none");
	} catch (ex) {
		swal({
			title: "Menu_center_level_1 Exception",
			text: ex,
			confirmButtonColor: "#EF5350",
			type: "error"
		});
	}
}

function menu_center_level_2(menu_group) {
	try {
		$("#icon-favorites").css("color", "white");
		html_menu_center = '';
		$.each(JSON.parse(sessionStorage.getItem("MENU_LEVEL_2")), function (i, level_2) {
			if(level_2.MENU_GROUP == menu_group) {
				if(level_2.FAVORITES == 'Y')
					html_menu_center += '<li class="col-lg-2 col-sm-4"><a class="btn_favorites_remove" data-menu_code="' + level_2.MENU_CODE + '" title="Remove this menu from Favorites"><i class="icon-star-full2"></i></a><a class="btn_menu btn_menu_level2" data-id="' + level_2.MENU_CODE + '" data-menu_name="' + level_2.MENU_NAME + '" data-menu_path="' + level_2.MENU_PATH + '" style="background-color: ' + level_2.BACKGROUND_COLOR + ';"><i class="' + level_2.ICON + '"></i><span class="menu-name">' + level_2.MENU_NAME + '</span></a></li>';
				else
					html_menu_center += '<li class="col-lg-2 col-sm-4"><a class="btn_favorites_add" data-menu_code="' + level_2.MENU_CODE + '" title="Add this menu to Favorites"><i class="icon-star-empty3"></i></a><a class="btn_menu btn_menu_level2" data-id="' + level_2.MENU_CODE + '" data-menu_name="' + level_2.MENU_NAME + '" data-menu_path="' + level_2.MENU_PATH + '" style="background-color: ' + level_2.BACKGROUND_COLOR + ';"><i class="' + level_2.ICON + '"></i><span class="menu-name">' + level_2.MENU_NAME + '</span></a></li>';
				sessionStorage.setItem("MENU_GROUP", level_2.MENU_GROUP);
			}
		});
		if(html_menu_center != '')
			$('#main-content .menu_center').html(html_menu_center);
		else
			swal({
				title: "Message",
				text: "Don't have menu level 2",
				confirmButtonColor: "#EF5350",
				type: "error"
			});
		$("#btn-back").css("display", "block");
	} catch (ex) {
		swal({
			title: "Menu_center_level_2 Exception",
			text: ex,
			confirmButtonColor: "#EF5350",
			type: "error"
		});
	}
}