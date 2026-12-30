(function () {

	const ICON_MAP = {
		"frappe-framework-logo": "blocks",
		"frappe-hr-logo": "users",
		invoicing: "wallet",
		payments: "receipt-text",
		financial_reports: "sheet",
		accounting: "landmark",
		assets: "archive",
		buying: "shopping-cart",
		manufacturing: "building-2",
		projects: "folder-kanban",
		quality: "shield-check",
		selling: "store",
		stock: "package",
		subcontracting: "combine",
		erpnext_settings: "sliders-horizontal",
		crm: "handshake",
		support: "headset",
		website: "globe",
		users: "users",
		integrations: "plug",
		home: "house",
		build: "hammer",
		getting_started: "compass",
	};

	const TITLE_MAP = {
		accounting: "landmark",
		platform: "blocks",
		framework: "blocks",
		people: "users",
		"afintrix settings": "sliders-horizontal",
		tenure: "user",
		leaves: "tree-palm",
		payroll: "wallet",
		recruitment: "users",
	};

	function lucide_for(container) {
		const img = container.querySelector("img.app-icon");
		if (img) {
			const key = (img.getAttribute("src") || "")
				.split("/")
				.pop()
				.replace(/\.svg$/, "")
				.toLowerCase();
			if (ICON_MAP[key]) return ICON_MAP[key];
		}
		const title = (
			container.closest(".desktop-icon")?.querySelector(".icon-title")?.textContent || ""
		)
			.trim()
			.toLowerCase();
		return TITLE_MAP[title] || ICON_MAP[title] || "layout-grid";
	}

	function retheme() {
		if (!window.frappe || !frappe.utils || !frappe.utils.icon) return;

		document.querySelectorAll(".desktop-icon .icon-container").forEach((ic) => {
			if (ic.dataset.afxIcon) return;

			if (ic.classList.contains("folder-icon")) {
				ic.dataset.afxIcon = "folder";
				return;
			}
			if (!ic.querySelector("img.app-icon")) return;

			const name = lucide_for(ic);
			ic.innerHTML = frappe.utils.icon(name, "lg");
			ic.dataset.afxIcon = name;
		});
	}

	function boot() {
		if (!document.querySelector(".desktop-wrapper, .desktop-modal")) {

		}
		retheme();

		const wrap = document.body;
		let queued = false;
		new MutationObserver(() => {
			if (queued) return;
			queued = true;
			requestAnimationFrame(() => {
				queued = false;
				retheme();
			});
		}).observe(wrap, { childList: true, subtree: true });
	}

	$(document).ready(function () {
		setTimeout(boot, 120);
		if (window.frappe && frappe.router) {
			frappe.router.on("change", () => setTimeout(boot, 150));
		}
	});
})();
