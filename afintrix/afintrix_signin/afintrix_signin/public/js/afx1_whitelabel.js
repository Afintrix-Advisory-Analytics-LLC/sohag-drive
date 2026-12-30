(function () {
	const APP_TITLES = {
		frappe: "Platform",
		afintrix_signin: "Afintrix",
		drive: "Document Management and File Collaboration",
	};

	const TEXT_REPLACEMENTS = [
		[/\bFrappe Drive\b/g, "Document Management and File Collaboration"],
		[/\bFrappe Framework\b/g, "Platform"],
		[/\bERPNext\b/g, "Platform"],
		[/\bFrappe Technologies Pvt\.? ?Ltd\.?/g, "Afintrix Advisory Analytics"],
		[/\bFrappe\b/g, "Platform"],
	];

	function relabel(text) {
		return TEXT_REPLACEMENTS.reduce((out, [rx, to]) => out.replace(rx, to), text);
	}

	if (window.frappe) frappe.afx_relabel = relabel;

	// "Last Login" is a text field that holds a stored time
	if (window.frappe && frappe.form && frappe.form.formatters) {
		const formatters = frappe.form.formatters;
		formatters.ReadOnly = (value, ...rest) =>
			/^\d{4}-\d\d-\d\d \d\d:\d\d:\d\d/.test(value || "")
				? formatters.Datetime(value, ...rest)
				: formatters.Data(value, ...rest);
	}

	function relabel_boot() {
		(frappe.boot.app_data || []).forEach((app) => {
			const named = APP_TITLES[app.app_name];
			app.app_title = named || relabel(app.app_title || "");
		});

		(frappe.boot.allowed_workspaces || []).forEach((ws) => {

			if (ws.title) ws.title = relabel(ws.title);
			if (ws.label) ws.label = relabel(ws.label);
		});
	}

	function install_about_dialog() {
		if (!frappe.ui || !frappe.ui.toolbar) return;

		frappe.ui.toolbar.show_about = function () {
			const version = (frappe.boot.versions || {}).afintrix_signin || "";
			const dialog = new frappe.ui.Dialog({
				title: __("About"),
				fields: [
					{
						fieldtype: "HTML",
						fieldname: "about",
						options: `
							<div class="afx-about">
								<img class="afx-about-logo"
									src="/assets/afintrix_signin/images/logo-full.png"
									alt="Afintrix Advisory Analytics">
								<p class="afx-about-line">${__("Document Management and File Collaboration")}</p>
								${version ? `<p class="afx-about-meta">Version ${frappe.utils.escape_html(version)}</p>` : ""}
								<p class="afx-about-meta">
									<a href="https://afintrix.com" target="_blank" rel="noopener">afintrix.com</a>
								</p>
								<p class="afx-about-meta">
									&copy; ${new Date().getFullYear()} Afintrix Advisory Analytics
								</p>
							</div>`,
					},
				],
			});
			dialog.show();
		};
	}

	const SKIP = new Set(["INPUT", "TEXTAREA", "SCRIPT", "STYLE", "CODE", "PRE"]);

	const PRODUCT_LINK = /(^|\.|\/\/)(erpnext\.com|frappe\.io|frappeframework\.com|frappecloud\.com|frappe\.school|discuss\.frappe\.io)\b|github\.com\/frappe\b/i;

	function unlink_products(root) {
		const links = root.matches && root.matches("a[href]") ? [root] : [];
		root.querySelectorAll("a[href]").forEach((a) => links.push(a));
		links.forEach((a) => {
			if (!PRODUCT_LINK.test(a.getAttribute("href") || "")) return;
			const span = document.createElement("span");
			span.textContent = a.textContent;
			a.replaceWith(span);
		});
	}
	const NAMES = /ERPNext|Frappe/;
	const ATTRS = ["title", "aria-label", "placeholder"];

	function sweep(root) {
		if (!root || root.nodeType !== Node.ELEMENT_NODE) return;
		unlink_products(root);

		const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
			acceptNode(node) {
				if (!NAMES.test(node.nodeValue)) return NodeFilter.FILTER_REJECT;
				if (SKIP.has(node.parentElement && node.parentElement.tagName))
					return NodeFilter.FILTER_REJECT;
				return NodeFilter.FILTER_ACCEPT;
			},
		});

		const pending = [];
		let node;
		while ((node = walker.nextNode())) pending.push(node);
		pending.forEach((n) => {
			const next = relabel(n.nodeValue);
			if (next !== n.nodeValue) n.nodeValue = next;
		});

		const scope = [root, ...root.querySelectorAll("[title],[aria-label],[placeholder]")];
		scope.forEach((el) => {
			if (!el.getAttribute) return;
			ATTRS.forEach((attr) => {
				const value = el.getAttribute(attr);
				if (value && NAMES.test(value)) {
					const next = relabel(value);
					if (next !== value) el.setAttribute(attr, next);
				}
			});
		});
	}

	function watch_dom() {
		let queued = null;
		new MutationObserver((records) => {
			if (!queued) queued = new Set();
			records.forEach((r) => r.addedNodes.forEach((n) => queued.add(n)));
			if (queued.scheduled) return;
			queued.scheduled = true;
			requestAnimationFrame(() => {
				const batch = queued;
				queued = null;
				batch.forEach(sweep);
			});
		}).observe(document.documentElement, { childList: true, subtree: true });
	}

	function boot() {

		if (!window.frappe || !frappe.boot || !document.body) {
			return setTimeout(boot, 40);
		}
		frappe.afx_relabel = relabel;
		relabel_boot();
		install_about_dialog();
		sweep(document.body);
		watch_dom();
	}

	boot();
})();
