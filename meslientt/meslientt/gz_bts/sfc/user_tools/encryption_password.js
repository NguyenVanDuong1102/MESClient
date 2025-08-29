let in_sp = "AP.ENCRYPTION_PASSWORD";
let in_db = sessionStorage.getItem("DB_NAME");
$(function () {
	$('#function-name').html(function_name);

    $("#encryption_download_qr").on("click", function (event) {
        event.preventDefault();
        let canvas = document.querySelector("#encryption_qr_code canvas");
        let link = document.createElement("a");
        link.href = canvas.toDataURL("image/png");
        link.download = "qr_code.png";
        link.click();
    });

    $("#encryption_download_barcode").on("click", function (event) {
        event.preventDefault();
        const svg = document.getElementById("encryption_barcode");
        const svgData = new XMLSerializer().serializeToString(svg);
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        const img = new Image();

        img.onload = function() {
            canvas.width = img.width;
            canvas.height = img.height;
            ctx.drawImage(img, 0, 0);
            const pngFile = canvas.toDataURL('image/png');

            const link = document.createElement('a');
            link.href = pngFile;
            link.download = 'barcode.png';
            link.click();
        };

        img.src = 'data:image/svg+xml;base64,' + btoa(svgData);
    });

    $('#encryption_print_qr').on('click',function(){
        printQRCode();
    });

    $('#encryption_print_barcode').on('click',function(){
        printBarcode();
    });
    
});

$("#actual_password").on('input',function (){
    $("#txt_encryption_password").val('');
    $('#encryption_qr_code').html('');
    document.getElementById("encryption_barcode").style.display = 'none';
    document.getElementById('encryption_download_qr').disabled = true;
    document.getElementById('encryption_download_barcode').disabled = true;
    document.getElementById('encryption_download_qr').style.display = 'none';
    document.getElementById('encryption_download_barcode').style.display = 'none';
    document.getElementById('encryption_print_barcode').disabled = false;
    document.getElementById('encryption_print_barcode').style.display = 'none';
    document.getElementById('encryption_print_qr').disabled = false;
    document.getElementById('encryption_print_qr').style.display = 'none';
});
$("#encryption-btn_create").click( function (event) {
    if($('#actual_password').val().trim() == ""){
        swal({
            title: "Message",
            text: "Password is null, please input Password!",
            confirmButtonColor: "#EF5350",
            type: "warning"	
        });
        return;
    }
    else{
        create_barcode();
    }
});

$("#actual_password").keypress( function(e){
	if(e.keyCode == 13){
        //e.preventDefault();
		if($('#actual_password').val().trim() == ""){
			swal({
				title: "Message",
				text: "Password is null, please input Password!",
				confirmButtonColor: "#EF5350",
				type: "warning"	
			});
			return;
		}
		else{
            create_barcode();
		}
	}
})

function create_barcode()
{
    data_input = {
        'IN_DB': in_db,
        'IN_SP': in_sp,
        'IN_EVENT': 'CHECK_PASSWORD',
        'IN_DATA': "{ 'EMP_NO':'"+sessionStorage.getItem("EMP_NO")+"', 'PASSWORD':'"+$("#actual_password").val()+"'}"
    }
    call_api(data_input)
    .then(response => {
        if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
            var dt = RemoveNull(response.Data);
            if (dt.length > 0) { 
                $("#txt_encryption_password").val(dt[0].PWD);
                $('#encryption_qr_code').html('');
                let qrCode = new QRCode(document.getElementById('encryption_qr_code'),
                {
                    width: 150,
                    height: 150
                });
                //format: emp_no~encryption_password

                //create QR code
                var encryption_password = sessionStorage.getItem("EMP_NO")+'~'+dt[0].PWD;
                qrCode.makeCode(encryption_password);
                document.getElementById('encryption_download_qr').disabled = false;
                document.getElementById('encryption_download_qr').style.display = 'block';
                document.getElementById('encryption_print_qr').disabled = false;
                document.getElementById('encryption_print_qr').style.display = 'block';
                
                //craete barcode
                document.getElementById("encryption_barcode").style.display = 'block';
                JsBarcode("#encryption_barcode", encryption_password, {
                    format: "CODE128", // Định dạng mã barcode
                    width: 2,
                    height: 80,
                    displayValue: false, // Hiển thị giá trị dưới mã barcode
                    fontOptions: "bold",
                    textMargin: 5,
                    fontSize: 16,
                });
                document.getElementById('encryption_download_barcode').disabled = false;
                document.getElementById('encryption_download_barcode').style.display = 'block';
                document.getElementById('encryption_print_barcode').disabled = false;
                document.getElementById('encryption_print_barcode').style.display = 'block';
            }
        } else {
            swal({
                title: "Call API Fail",
                text: response.Message,
                confirmButtonColor: "#EF5350",
                type: "error"
            });
            $('#encryption_qr_code').html('');
            document.getElementById("encryption_barcode").style.display = 'none';
            document.getElementById('encryption_download_qr').disabled = true;
            document.getElementById('encryption_download_barcode').disabled = true;
            document.getElementById('encryption_download_qr').style.display = 'none';
            document.getElementById('encryption_download_barcode').style.display = 'none';
            document.getElementById('encryption_print_barcode').disabled = false;
            document.getElementById('encryption_print_barcode').style.display = 'none';
            document.getElementById('encryption_print_qr').disabled = false;
            document.getElementById('encryption_print_qr').style.display = 'none';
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
        $('#encryption_qr_code').html('');
            document.getElementById("encryption_barcode").style.display = 'none';
            document.getElementById('encryption_download_qr').disabled = true;
            document.getElementById('encryption_download_barcode').disabled = true;
            document.getElementById('encryption_download_qr').style.display = 'none';
            document.getElementById('encryption_download_barcode').style.display = 'none';
            document.getElementById('encryption_print_barcode').disabled = false;
            document.getElementById('encryption_print_barcode').style.display = 'block';
            document.getElementById('encryption_print_qr').disabled = false;
            document.getElementById('encryption_print_qr').style.display = 'block';
    });
}

// Print QR Code
function printQRCode() {
    var printFrame = document.getElementById('print_frame');
    var qrCodeContent = document.getElementById('qr_code_section').innerHTML;

    // Đặt nội dung cần in vào iframe
    printFrame.contentWindow.document.open();
    printFrame.contentWindow.document.write('<html><head><title>Print QR Code</title>');
    printFrame.contentWindow.document.write('</head><body>');
    printFrame.contentWindow.document.write(qrCodeContent);
    printFrame.contentWindow.document.write('</body></html>');
    printFrame.contentWindow.document.close();

    // Chạy lệnh in trong iframe
    printFrame.contentWindow.focus();
    printFrame.contentWindow.print();
}

// Print Barcode
function printBarcode() {
    var printFrame = document.getElementById('print_frame');
    var barcodeContent = document.getElementById('barcode_section').innerHTML;

    // Đặt nội dung cần in vào iframe
    printFrame.contentWindow.document.open();
    printFrame.contentWindow.document.write('<html><head><title>Print Barcode</title>');
    printFrame.contentWindow.document.write('</head><body>');
    printFrame.contentWindow.document.write(barcodeContent);
    printFrame.contentWindow.document.write('</body></html>');
    printFrame.contentWindow.document.close();

    // Chạy lệnh in trong iframe
    printFrame.contentWindow.focus();
    printFrame.contentWindow.print();
}

function show_success(titile, text) {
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

function show_warning(titile, text) {
    swal({
        title: titile,
        text: text,
        type: "warning",
        confirmButtonColor: "#2196F3",
    });
}

function show_error(titile, text) {
    swal({
        title: titile,
        text: text,
        confirmButtonColor: "#EF5350",
        type: "error",
    });
}