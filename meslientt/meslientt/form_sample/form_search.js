$(function() {
	//$('#dropdown-user').prop('class', "open");
	//$('#dropdown-user').addClass('open');
	$('#dropdown-hi').click(function () {
		//alert($("#dropdown-user").attr("class"));
		if ($("#dropdown-user").attr("class") == 'dropdown dropdown-user open')
			$('#dropdown-user').removeClass('open');
		else
			$('#dropdown-user').addClass('open');
	});
});