$(function () {
	//startWorkerDetection();

	// Create CAPTCHA when load page
	generateCaptcha();
	//Refresh Captcha
	$('#captchaCanvas').click(function () {
		generateCaptcha();
	});
	$('#captchaInput').on('input', function () {
		var upperInput = $('#captchaInput').val();
		upperInput = upperInput.toUpperCase();
		$('#captchaInput').val(upperInput);
		validateCaptcha();
	});
	$('#captchaInput').keydown(function (event) {
		if (event.key === "Enter") {
			event.preventDefault();
			$('#btnLogin').click();
		}
	});

	if (sessionStorage.getItem("EMP_NO") != null) {
		window.location.href = "./";
	}

	// if (localStorage.getItem("username") != null) {
	// 	$('#chkRememberme').prop('checked', true);
	// 	//$('#chkRememberme')[0].checked = true;
	// 	//$('#chkRememberme').attr('checked', true);
	// 	$('#txtUsername').val(localStorage.getItem("username"));
	// 	//$('#txtPassword').val(localStorage.getItem("password"));
	// }
	// else {
	// 	$('#chkRememberme').prop('checked', false);
	// }

	$('#btnLogin').click(function () {
		login();
	});

	//Check system before open regiter form
	$('#btn_register').click(function () {
		if ($('#cbbDB').val() == '') {
			swal({
				title: "Warning",
				text: "Please choose system to register!",
				type: "warning",
				confirmButtonColor: "#2196F3"
			});
		}
		else {
			sessionStorage.setItem('DB_NAME', $('#cbbDB').val());
			window.location.href = `login_registration.html`;
		}
	});

	$('#btn_forgot_password').click(function () {
		if ($('#cbbDB').val() == '') {
			swal({
				title: "Warning",
				text: "Please choose system to reset password!",
				type: "warning",
				confirmButtonColor: "#2196F3"
			});
		}
		else {
			sessionStorage.setItem('DB_NAME', $('#cbbDB').val());
			window.location.href = `reset_password.html`;
		}
	})

	//Check system before download
	$('#btn_download').click(function (e) {
		e.preventDefault();
		if ($('#cbbDB').val() == '') {
			swal({
				title: "Warning",
				text: "Please choose system to download!",
				type: "warning",
				confirmButtonColor: "#2196F3"
			});
		}
		else {
			sessionStorage.setItem('DB_NAME', $('#cbbDB').val());
			let dbname = $('#cbbDB').val();

			if (dbname.substring(0, 3).toUpperCase() == 'SFC') {
				sessionStorage.setItem("SP_CORE", "SFIS1.MES_CORE");
			}
			else {
				sessionStorage.setItem("SP_CORE", "MES1.MES_CORE");
			}
			call_api_new(sessionStorage.getItem("DB_NAME"), sessionStorage.getItem("SP_CORE"), 'GET_LINK_DOWNLOAD', "NO_NEED")
			.then(response => {
				if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
					var dt = RemoveNull(response.Data);
					if (dt.length > 0) {
						/*-----Begin Download -----*/
						let link = document.createElement('a');
						link.href = dt[0].URL_DOWNLOAD;
						link.download = ''; // nếu file có sẵn header thì browser sẽ xử lý tên
						document.body.appendChild(link);
						link.click();
						document.body.removeChild(link);
						/*-----End Download-------*/
					}
					else {
						swal({
							title: "Message",
							text: "RES_TABLE GET_LINK_DOWNLOAD no data return.",
							confirmButtonColor: "#EF5350",
							type: "error"
						});
					}
				} else {
					swal({
						title: "GET_LINK_DOWNLOAD API response Fail",
						text: response.Message,
						confirmButtonColor: "#EF5350",
						type: "error"
					});
				}
			})
			.catch(error => {
				swal({
					title: "GET_LINK_DOWNLOAD Call API Fail",
					text: error,
					confirmButtonColor: "#EF5350",
					type: "error"
				});
				console.error('Error during POST request:', error);
			});
		}
	});
});

async function getIsCheckSecurity(ip_client) {
	const response = await call_api_new(sessionStorage.getItem("DB_NAME"), sessionStorage.getItem("SP_CORE"), 'CHECK_SECURITY', "WEB".padEnd(20, ' ') + ip_client);
	if (response.Code == '1' && response.Message.substring(0, 2).toUpperCase() == "OK") {
		//CHECK WPK
		let data_input = {
			'IN_JSON': {
				'IN_DB': 'APTEST',
				'IN_SP': 'MES1.CHECK_SECURITY',
				'IN_EVENT': 'CHECK_WOODPECKER',
				'IN_DATA': ip_client.padEnd(20, ' ')
			},
			'IN_URL': 'https://bts-efox-cns.myfiinet.com//MESAPI/api/MES/CallAPI'
		}
		const response_wpk = await fetch(apiUrl.replace('CallAPI', 'APICallAPI'), {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json'
			},
			body: JSON.stringify(data_input)
		});
		let result = await response_wpk.json();
		//API CALL API RESPONSE OK
		if (result.Code == '1' && result.Message.substring(0, 2).toUpperCase() == "OK") {
			var dataTable = RemoveNull(result.Data);
			if (dataTable.Code == '1' && dataTable.Message.substring(0, 2).toUpperCase() != "OK") {
				swal({
					title: "WARNING",
					text: dataTable.Message,
					confirmButtonColor: "#EF5350",
					type: "warning"
				});
				return false;
			}
		} else {
			swal({
				title: "ERROR",
				text: result.Message,
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			return false;
		}
	}
	return true;
}

function save_menu() {
	call_api_new(sessionStorage.getItem("DB_NAME"), sessionStorage.getItem("SP_CORE"), 'GET_MENU', username.padEnd(20, ' ') + "WEB")
		.then(response => {
			if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
				var dt_menu = RemoveNull(response.Data);
				if (dt_menu.length > 0) {
					/*-----Begin Get list menu-----*/
					sessionStorage.setItem("MENU_LIST", JSON.stringify(dt_menu));
					var menu_level_1 = [];
					var menu_level_2 = [];
					var menu_favorites = [];
					$.each(JSON.parse(sessionStorage.getItem("MENU_LIST")), function (i, menu_list) {
						if (menu_list.MENU_LEVEL == '1') {
							menu_level_1.push(menu_list);
						}
						else if (menu_list.MENU_LEVEL == '2') {
							menu_level_2.push(menu_list);
						}

						if (menu_list.FAVORITES == 'Y') {
							menu_favorites.push(menu_list);
						}
					});
					sessionStorage.setItem("MENU_LEVEL_1", JSON.stringify(menu_level_1));
					sessionStorage.setItem("MENU_LEVEL_2", JSON.stringify(menu_level_2));
					sessionStorage.setItem("MENU_FAVORITES", JSON.stringify(menu_favorites));
					window.location.href = "./";
					/*-----End Get list menu-------*/
				}
				else {
					swal({
						title: "Message",
						text: "RES_TABLE MENU_LIST no data return.",
						confirmButtonColor: "#EF5350",
						type: "error"
					});
				}
			} else {
				swal({
					title: "MENU_LIST Call API Fail",
					text: response.Message,
					confirmButtonColor: "#EF5350",
					type: "error"
				});
			}
		})
		.catch(error => {
			swal({
				title: "MENU_LIST Call API Fail",
				text: error,
				confirmButtonColor: "#EF5350",
				type: "error"
			});
			console.error('Error during POST request:', error);
		});
}

// Create random CAPTCHA
function generateCaptcha() {
	const canvas = document.getElementById("captchaCanvas");
	const ctx = canvas.getContext("2d");

	// Delete canvas
	ctx.clearRect(0, 0, canvas.width, canvas.height);

	// Create background noise
	ctx.fillStyle = "#f0f0f0";
	ctx.fillRect(0, 0, canvas.width, canvas.height);
	for (let i = 0; i < 50; i++) {
		ctx.fillStyle = `rgba(${Math.random() * 255}, ${Math.random() * 255}, ${Math.random() * 255}, 0.5)`;
		ctx.beginPath();
		ctx.arc(Math.random() * canvas.width, Math.random() * canvas.height, Math.random() * 5, 0, Math.PI * 2);
		ctx.fill();
	}

	// Create CAPTCHA
	const characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
	const captchaLength = 4;
	generatedCaptcha = "";
	for (let i = 0; i < captchaLength; i++) {
		generatedCaptcha += characters.charAt(Math.floor(Math.random() * characters.length));
	}

	// Calculate space between character
	const totalWidth = captchaLength * 60; // totalWidth each character (50px/char)
	const startX = (canvas.width - totalWidth) / 2; // Starting point for horizontal centering

	// Draw CAPTCHA code on canvas
	for (let i = 0; i < generatedCaptcha.length; i++) {
		const fontSize = Math.random() * 10 + 80; // font size
		const fontStyle = Math.random() > 0.5 ? "italic" : "normal"; // be italicized? 
		const fontWeight = Math.random() > 0.5 ? "bold" : "normal"; // be bolded?
		ctx.font = `${fontWeight} ${fontStyle} ${fontSize}px Arial`;

		// random foreground color
		ctx.fillStyle = `rgb(${Math.random() * 200}, ${Math.random() * 200}, ${Math.random() * 200})`;

		// random position x and y
		const x = startX + i * 60; // Center characters horizontally
		const y = canvas.height / 2 + fontSize / 2; // Center characters vertically
		const angle = (Math.random() - 0.5) * 0.5; // Random text rotation angle
		ctx.save();
		ctx.translate(x, y);
		ctx.rotate(angle);
		ctx.fillText(generatedCaptcha[i], 0, 0);
		ctx.restore();
	}
}

// Check CAPTCHA valid or not
function validateCaptcha() {
	const userInput = document.getElementById("captchaInput").value;
	const resultMessage = document.getElementById("resultMessage");

	if (userInput === generatedCaptcha) {
		resultMessage.textContent = "CAPTCHA verified!";
		resultMessage.className = "text-success";
		return true;
	} else {
		resultMessage.textContent = "Incorrect CAPTCHA. Please try again!";
		resultMessage.className = "text-danger";
		return false;
	}
}

function startWorkerDetection() {
	devtoolsDetector.addListener(function (isOpen) {
		if (isOpen) {
			localStorage.clear();
			sessionStorage.clear();
			window.location.replace('detect_devtools.html');
		}
	});
	devtoolsDetector.launch();
}

function login() {
	dbname = $("#cbbDB").val().trim();
	username = $("#txtUsername").val().trim();
	pwd = $("#txtPassword").val().trim();

	if (username == "'" || username == '') {
		//alert('Please input Username!');
		swal({
			title: "Login Fail",
			text: "Please input Username!",
			confirmButtonColor: "#EF5350",
			type: "error"
		});
		$("#txtUserName").focus();
		return false;
	}

	if (pwd == "'" || pwd == '') {
		swal({
			title: "Login Fail",
			text: "Please input Password!",
			confirmButtonColor: "#EF5350",
			type: "error"
		});
		$("#txtPassword").focus();
		return false;
	}

	if (dbname == "'" || dbname == '') {
		swal({
			title: "Login Fail",
			text: "Please choose system!",
			confirmButtonColor: "#EF5350",
			type: "error"
		});
		$("#cbbDB").focus();
		return false;
	}

	sessionStorage.setItem("DB_NAME", dbname);

	if (dbname.substring(0, 3).toUpperCase() == 'SFC') {
		sessionStorage.setItem("SP_CORE", "SFIS1.MES_CORE");
	}
	else {
		sessionStorage.setItem("SP_CORE", "MES1.MES_CORE");
	}

	if (!validateCaptcha()) {
		swal({
			title: "Login Fail",
			text: "Incorrect CAPTCHA. Please try again!",
			confirmButtonColor: "#EF5350",
			type: "error"
		});
		$("#captchaInput").focus();
		return false;
	}

	call_api_new('', '', 'GET_IP', '')
		.then(response => {
			//console.log('Post request successful. Response:', response.Message);
			if (response.Code == '1') {
				ip_client = response.Message;
				call_api_new(sessionStorage.getItem("DB_NAME"), sessionStorage.getItem("SP_CORE"), 'LOGIN', ip_client.padEnd(20, ' ') + username.padEnd(20, ' ') + pwd)
					.then(async response => {
						if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
							const result = await getIsCheckSecurity(ip_client);
							if (result === false) {
								// Dừng logic hoặc trả về
								return;
							}
							var dt = RemoveNull(response.Data);
							if (dt.length > 0) {
								sessionStorage.setItem("EMP_NO", dt[0].EMP_NO);
								sessionStorage.setItem("EMP_NAME", dt[0].EMP_NAME);
								//sessionStorage.setItem("PWD", dt[0].PWD);
								sessionStorage.setItem("EXT", dt[0].EXT);
								sessionStorage.setItem("EMAIL", dt[0].EMAIL);
								sessionStorage.setItem("IP_CLIENT", ip_client);
								sessionStorage.setItem("FIRST_TIME", "OK");
								time_session = new Date().getTime();
								sessionStorage.setItem("TIME_SESSION", time_session);
								localStorage.removeItem("username");
								localStorage.removeItem("password");
								// if ($('#chkRememberme').is(':checked')) {
								// 	localStorage.setItem("username", dt[0].EMP_NO);
								// 	//localStorage.setItem("password", dt[0].PWD);
								// }
								// else {
								// 	localStorage.removeItem("username");
								// 	//localStorage.removeItem("password");
								// }
								if (sessionStorage.getItem("DIRECT") === "MES_AMS") {
									window.location.href = "mes_ams";
								}
								else {
									save_menu();
								}

							}
							else {
								swal({
									title: "Message",
									text: "RES_TABLE no data return.",
									confirmButtonColor: "#EF5350",
									type: "error"
								});
							}
						} else if (response.Message.substring(0, 7).toUpperCase() == 'OVERDUE') {
							swal({
								title: "Call API Fail",
								text: response.Message,
								confirmButtonColor: "#EF5350",
								type: "error"
							}, function () {
								loadScript("scripts/pages/reset_password.js", function () {
									if (typeof reset_password === "function") {
										reset_password(username);
									} else {
										console.error("reset_password function not found");
									}
								});
							});
						}
						else {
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
function loadScript(url, callback) {
	const script = document.createElement("script");
	script.type = "text/javascript";
	script.src = url;

	script.onload = function () {
		if (callback) callback();
	};
	document.head.appendChild(script);
}