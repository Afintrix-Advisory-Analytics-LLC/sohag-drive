(function () {
	function suppress() {
		if (!window.frappe) return;
		try {
			if (frappe.boot) frappe.boot.onboarding_tours = [];
		} catch (e) {}
		try {
			frappe.ui = frappe.ui || {};
			frappe.ui.init_onboarding_tour = function () {};
		} catch (e) {}
	}

	suppress();
	$(document).ready(suppress);
	[0, 300, 900, 1500, 2500].forEach(function (t) {
		setTimeout(suppress, t);
	});
})();
