let functionID = [];
class WHS_GT_FUNCTION {
    show_error = function (titile, text) {
        swal({
            title: titile,
            text: text,
            confirmButtonColor: "#EF5350",
            type: "error"
        });
    }
    show_success = function (titile, text, reload = false) {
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
    show_warning = function (titile, text) {
        swal({
            title: titile,
            text: text,
            type: "warning",
            confirmButtonColor: "#2196F3"
        });
    }
    create_uuid = function () {
        var tempUrl = URL.createObjectURL(new Blob());
        var uuid = tempUrl.toString();
        URL.revokeObjectURL(tempUrl);
        return uuid.slice(uuid.lastIndexOf("/") + 1);
    }
    set_uuid = function(className){
        let elements = document.getElementsByClassName(className);
        for (let i = 0; i < elements.length; i++) {
            let oldId = elements[i].getAttribute('id');
            elements[i].setAttribute('id', functionID + '-' + oldId);
        }
        $('#' + functionID + '-function_name').html(function_name);
    }
    block_page = function (_id) {
        $('#' + _id).block({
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
    remove_old_add_new_table = function (divID, tableID) {
        try {
            // Remove old table
            let divChild = document.getElementById(tableID + '_wrapper');
            let divTable = document.getElementById(divID);
            divTable.removeChild(divChild);

            // ADD NEW TABLE
            var newTable = document.createElement("table");
            newTable.setAttribute('id', tableID);
            newTable.classList.add("table", "table-bordered", "WHS-GT");
            divTable.appendChild(newTable);
        }
        catch (error) {
        }
    }
}

class WHS_GT extends WHS_GT_FUNCTION{
    constructor() {
        super();
        this.db = sessionStorage.getItem("DB_NAME");
        this.sp = "MES1.WHS_GT";
        this.url_api_sap = "";
    }
    call_api_SAP = function(data_input){

    }
    getSapStatus = function(){
        let data_input = {
            "IN_DB": this.db,
            "IN_SP": this.sp,
            "IN_EVENT": "SEARCH",
            "IN_DATA": "{'ACTION': 'GET_SAP_STATUS'" +
                "}",
        };
        call_api(data_input)
            .then(response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                    if(response.Message.toUpperCase() == "OK SAP OFF" ){
                        $('#' + functionID + '-btnSapStatus').html('<i class="icon-close2"></i> SAP OFF').addClass('btn-danger').prop('disabled', false);
                    }else if(response.Message.toUpperCase() == "OK SAP ON"){
                        $('#' + functionID + '-btnSapStatus').html('<i class="icon-folder-open2"></i> SAP ON').addClass('btn-success').prop('disabled', false);
                    }else{
                        $('#' + functionID + '-btnSapStatus').prop('disabled', true);
                    }
                    let dataStock = RemoveNull(response.Data);
                    let slStockFrom = document.getElementById(functionID + '-cbbFROM');
                    for (let i = 0; i < dataStock.length; i++) {
                        let option = document.createElement('option');
                        option.value = dataStock[i].STOCK_FROM;
                        option.text = dataStock[i].STOCK_FROM;
                        slStockFrom.appendChild(option);
                    }
                    $('#' + functionID + '-cbbFROM').select2();
                    $('#' + functionID + '-txtTO').val(dataStock[0].STOCK_TO);
                }
                else {
                    this.show_error("Call API Fail", response.Message);
                }
            })
            .catch(error => {
                this.show_error("Call API Fail", error);
                console.error('Error during POST request:', error);
            });
    }
    setSapStatus = function(status){
        let data_input = {
            "IN_DB": this.db,
            "IN_SP": this.sp,
            "IN_EVENT": "SET_SAP_STATUS",
            "IN_DATA": "{'STATUS': '"+status.trim()+"','EMP_NO':'"+sessionStorage.getItem("EMP_NO")+"','IP_CLIENT':'"+sessionStorage.getItem("IP_CLIENT")+"'" +
                "}",
        };
        call_api(data_input)
            .then(response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                    if(response.Message.toUpperCase() == "OK CHANGE TO SAP OFF" ){
                        $('#' + functionID + '-btnSapStatus').html('<i class="icon-close2"></i> SAP OFF').removeClass('btn-success').addClass('btn-danger').prop('disabled', false);
                    }else if(response.Message.toUpperCase() == "OK CHANGE TO SAP ON"){
                        $('#' + functionID + '-btnSapStatus').html('<i class="icon-folder-open2"></i> SAP ON').removeClass('btn-danger').addClass('btn-success').prop('disabled', false);
                    }else{
                        $('#' + functionID + '-btnSapStatus').prop('disabled', true);
                    }
                    this.show_success("ACTION SUCCESSFUL", response.Message);
                }
                else {
                    this.show_error("Call API Fail", response.Message);
                }
            })
            .catch(error => {
                this.show_error("Call API Fail", error);
                console.error('Error during POST request:', error);
            });
    }
    manualSAP = function(){
        let data_input = {
            "IN_DB": this.db,
            "IN_EVENT": "MANUAL_SAP",
            "IN_SP":this.sp,
            "IN_DATA": "{'EMP_NO':'"+sessionStorage.getItem("EMP_NO")+"','IP_CLIENT':'"+sessionStorage.getItem("IP_CLIENT")+"'}" 
        };
        call_api(data_input)
            .then(async response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                    var dataTable = RemoveNull(response.Data);
                    if(dataTable.length > 0){
                        data_input = {
                            "IN_DB": "TEST",
                            "IN_EVENT": "UPLOAD",
                            "IN_RFC":"ZCMM_NSBG_0051",
                            "IN_TABLE": "ZSFC23C",
                            "IN_DATA_TABLE": dataTable,
                            "IN_DATA": {
                                "PLANT":"VNEB","I_LOCATION":"BR0L","O_LOCATION":"BR1K"
                            }  
                        };
                        const response_sap = await fetch(apiUrl.replace('api/MES/CallAPI', 'api/SAP/CallAPI'), {
                            method: 'POST',
                            headers: {
                                'Content-Type': 'application/json'
                            },
                            body: JSON.stringify(data_input)
                        });
                        let result = await response_sap.json();
                        if (result.Code == '1' && result.Message.substring(0, 2).toUpperCase() == "OK") {
                            var dataTableSap = RemoveNull(result.Data);
                            this.show_success("ACTION SUCCESSFUL", response.Message);
                        }else{
                            this.show_success("Manual SAP FAILED", response.Message);
                        }
                    }
                }
                else {
                    this.show_error("Call API Fail", response.Message);
                }
            })
            .catch(error => {
                this.show_error("Call API Fail", error);
                console.error('Error during POST request:', error);
            });
    }

}

$(function () {
    const obj_whs_gt = new WHS_GT();
    functionID = obj_whs_gt.create_uuid();
    obj_whs_gt.set_uuid('WHS-GT');
    obj_whs_gt.getSapStatus();

    $('#'+functionID+'-btnSapStatus').on('click',function(){
        let buttonCaption = $('#' + functionID + '-btnSapStatus').text();
        obj_whs_gt.setSapStatus(buttonCaption);
    });
    $('#'+functionID+'-btnManualSap').on('click',function(){
        obj_whs_gt.manualSAP();
    });
});
