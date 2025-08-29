$(function() {
	$('#btnSubmit').click(function () {
		//alert("Get Enter your name => " + $("#txtYourName").val());
		//alert("Get Basic single date picker => " + $("#txtDatePicker").val());
		//alert("Get Password => " + $("#txtPassword").val());
		
		//alert("Get Tags => " + $("#selectTags").val());
		//alert("Get Tags disabled => " + $("#selectTagsDisabled").val());
		
		alert("Get State => " + $("#selectState").val());
		var options = [
			{text: "Option 1", value: "1"},
			{text: "Option 2", value: "2"},
			{text: "Option 3", value: "3"}
		];

		// Select the select element by its id and iterate through the options
		var select = $('#mySelect');
		$.each(options, function(index, option) {
			select.append($('<option></option>').attr('value', option.value).text(option.text));
		});
    });
});