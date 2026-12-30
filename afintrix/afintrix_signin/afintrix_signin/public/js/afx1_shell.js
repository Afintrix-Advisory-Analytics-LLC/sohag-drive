(function () {
	const RAIL_CLASS = "afx-rail";
	const BAR_CLASS = "afx-topbar";

	const BRAND_LOGO =
		`<img src="/assets/afintrix_signin/images/logo-full.png" alt="Afintrix Advisory Analytics">`;

	const BRAND_STRAPLINE = "Advisory Analytics";

	function brand_sidebar_header() {
		const subtitle = document.querySelector(".body-sidebar .sidebar-header .header-subtitle");
		if (subtitle && subtitle.textContent.trim() !== BRAND_STRAPLINE) {
			subtitle.textContent = BRAND_STRAPLINE;
		}
	}

	function slug(name) {
		return frappe.router.slug(name);
	}

	function top_level_workspaces() {
		const seen = new Set();
		return (frappe.boot.allowed_workspaces || []).filter((ws) => {
			if (ws.parent_page) return false;
			if (seen.has(ws.name)) return false;
			seen.add(ws.name);
			return true;
		});
	}

	function build_rail() {
		if (document.querySelector("." + RAIL_CLASS)) return;

		const rail = document.createElement("div");
		rail.className = RAIL_CLASS;

		const brand = document.createElement("a");
		brand.className = "afx-rail-brand";
		brand.href = "/desk";
		brand.setAttribute("aria-label", "Afintrix");
		brand.innerHTML =
			`<span class="afx-rail-brand-row">${BRAND_LOGO}` +
			`<span class="afx-rail-brand-name">${frappe.utils.escape_html(__("Administration"))}</span></span>` +
			`<span class="afx-rail-brand-rule"></span>`;
		rail.appendChild(brand);

		const items = document.createElement("div");
		items.className = "afx-rail-items";
		rail.appendChild(items);

		const group = document.createElement("div");
		group.className = "afx-rail-group";
		group.textContent = __("Administration");
		items.appendChild(group);

		top_level_workspaces().forEach((ws) => {
			const a = document.createElement("a");
			a.className = "afx-rail-item";
			a.href = "/desk/" + slug(ws.name);
			a.dataset.workspace = slug(ws.name);

			const label = (frappe.afx_relabel || ((t) => t))(__(ws.name));
			a.setAttribute("aria-label", label);
			a.innerHTML =
				frappe.utils.icon(ws.icon || "folder-normal", "md") +
				`<span class="afx-rail-label">${frappe.utils.escape_html(label)}</span>`;
			a.addEventListener("click", () => {

				open_flyout_across_route(a);
			});

			items.appendChild(a);
		});

		document.body.insertBefore(rail, document.body.firstChild);
	}

	function mark_active_rail_item() {
		const rail = document.querySelector("." + RAIL_CLASS);
		if (!rail) return;

		const route = frappe.get_route() || [];
		let current = "";
		if (route[0] === "Workspaces" && route[1]) {
			current = slug(route[1]);
		} else {

			const title = frappe.app.sidebar && frappe.app.sidebar.sidebar_title;
			if (title) current = slug(title);
		}

		const items = [...rail.querySelectorAll(".afx-rail-item")];
		if (!items.some((el) => el.dataset.workspace === current)) {
			current = window.location.pathname.split("/")[2] || "";
		}

		items.forEach((el) => {
			el.classList.toggle("active", el.dataset.workspace === current);
		});
	}

	const OPEN_CLASS = "afx-flyout-open";
	let anchor_el = null;
	let keep_open_once = false;

	function position_flyout(el) {
		const rail_item = el || anchor_el;
		if (!rail_item) return;

		const box = rail_item.getBoundingClientRect();

		const top = Math.max(8, Math.min(box.top, window.innerHeight - 180));
		document.documentElement.style.setProperty("--afx-flyout-top", `${Math.round(top)}px`);
	}

	function flyout_open() {
		return document.documentElement.classList.contains(OPEN_CLASS);
	}

	function open_flyout(el) {
		if (el) anchor_el = el;
		position_flyout(anchor_el);
		document.documentElement.classList.add(OPEN_CLASS);
	}

	function open_flyout_across_route(el) {
		keep_open_once = true;
		open_flyout(el);
	}

	function close_flyout() {
		document.documentElement.classList.remove(OPEN_CLASS);
	}

	function toggle_flyout(el) {
		if (flyout_open() && (!el || el === anchor_el)) {
			close_flyout();
		} else {
			open_flyout(el);
		}
	}

	function active_rail_item() {
		return document.querySelector(`.${RAIL_CLASS} .afx-rail-item.active`);
	}

	function wire_flyout_dismissal() {
		document.addEventListener("click", (e) => {
			if (e.target.closest(".body-sidebar")) return;
			if (e.target.closest(`.${RAIL_CLASS}, .afx-sidebar-toggle`)) return;
			if (flyout_open()) close_flyout();
		});

		document.addEventListener("keydown", (e) => {
			if (e.key === "Escape" && flyout_open()) close_flyout();
		});

		window.addEventListener("resize", () => {
			if (flyout_open()) position_flyout();
		});
	}

	function build_topbar() {
		const main = document.querySelector(".main-section");
		if (!main || main.querySelector("." + BAR_CLASS)) return;

		const bar = document.createElement("div");
		bar.className = BAR_CLASS;
		bar.innerHTML = `
			<div class="afx-topbar-left">
				<button class="afx-topbar-btn afx-sidebar-toggle" aria-label="${__("Toggle Sidebar")}">
					${frappe.utils.icon("menu", "sm")}
				</button>
				<button class="afx-topbar-search" type="button">
					${frappe.utils.icon("search", "sm")}
					<span>${__("Search")}</span>
				</button>
			</div>
			<div class="afx-topbar-right">
				<button class="afx-topbar-btn afx-topbar-bell sidebar-notification" aria-label="${__("Notifications")}">
					${frappe.utils.icon("bell", "sm")}
					${frappe.boot.notification_unread_count ? '<span class="afx-bell-dot"></span>' : ""}
				</button>
				<button class="afx-topbar-btn afx-theme-toggle" aria-label="${__("Switch Theme")}">
					${frappe.utils.icon("moon", "sm")}
				</button>
			</div>`;

		main.insertBefore(bar, main.firstChild);

		bar.querySelector(".afx-sidebar-toggle").addEventListener("click", () => {
			toggle_flyout(anchor_el || active_rail_item());
		});

		bar.querySelector(".afx-topbar-search").addEventListener("click", () => {
			const button = document.querySelector("#desk-dock .navbar-modal-search-mobile");
			if (button) button.click();
		});

		bar.querySelector(".afx-topbar-bell").addEventListener("click", (e) => {
			e.currentTarget.querySelector(".afx-bell-dot")?.remove();
			frappe.ui.sidebar_panels.toggle("notifications");
		});

		bar.querySelector(".afx-theme-toggle").addEventListener("click", () => {
			new frappe.ui.ThemeSwitcher().show();
		});
	}

	function relocate_into_topbar() {
		const bar = document.querySelector("." + BAR_CLASS);
		if (!bar) return;

		const right = bar.querySelector(".afx-topbar-right");

		const sections = document.querySelector(".body-sidebar .standard-items-sections");
		if (sections) {
			bar.insertBefore(sections, right);
		}

		const user = document.querySelector(".body-sidebar .dropdown-navbar-user");
		if (user) {
			right.appendChild(user);
		}
	}

	function refresh() {
		build_rail();
		build_topbar();
		relocate_into_topbar();
		mark_active_rail_item();
		brand_sidebar_header();
		if (flyout_open()) position_flyout();
	}

	function watch_sidebar() {
		const container = document.querySelector(".body-sidebar-container");
		if (!container) return;

		let queued = false;
		new MutationObserver(() => {
			if (queued) return;
			queued = true;
			requestAnimationFrame(() => {
				queued = false;
				relocate_into_topbar();
				mark_active_rail_item();
				brand_sidebar_header();
			});
		}).observe(container, { childList: true, subtree: true });
	}

	function mark_ready() {
		requestAnimationFrame(() => {
			document.documentElement.classList.add("afx-ready");
		});
	}

	function boot() {
		if (!window.frappe || !frappe.router || !document.querySelector(".body-sidebar")) {
			return setTimeout(boot, 60);
		}
		refresh();
		mark_ready();
		watch_sidebar();
		wire_flyout_dismissal();
		frappe.router.on("change", () => {
			if (keep_open_once) {
				keep_open_once = false;
			} else if (flyout_open()) {
				close_flyout();
			}
			setTimeout(refresh, 0);
		});
	}

	setTimeout(mark_ready, 2500);

	$(document).ready(boot);
})();
