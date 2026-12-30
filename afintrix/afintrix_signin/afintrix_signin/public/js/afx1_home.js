(function () {
	const HOME_CLASS = "afx-dhome";

	const DESCRIPTIONS = {
		users: __("Accounts, roles and permissions"),
		drive: __("Teams, files and storage as records"),
		files: __("Teams, files and storage as records"),
		flow: __("Steps, approvals and automatic actions"),
		website: __("Pages, menus, sign-in and footer"),
		integrations: __("Payments, sign-in providers and webhooks"),
		automation: __("Assignment rules and scheduled jobs"),
		printing: __("Print formats and letterheads"),
		system: __("System settings, dates and backups"),
		email: __("Outgoing accounts and templates"),
		build: __("Record types, reports and custom fields"),
		tools: __("Notes, to-dos and data import"),
	};

	const COUNTS = {
		users: [["User", { enabled: 1 }, __("users")]],
		drive: [
			["Drive Team", {}, __("teams")],
			["Drive File", {}, __("files")],
		],
		email: [["Email Account", {}, __("accounts")]],
		automation: [["Assignment Rule", {}, __("rules")]],
		printing: [["Print Format", { standard: "No" }, __("custom formats")]],
		website: [["Web Page", {}, __("pages")]],
	};

	const SHORTCUTS = [
		["shield", __("Role Permissions Manager"), "/desk/permission-manager"],
		["database", __("Backups"), "/desk/backups"],
		["mail", __("Email Queue"), "/desk/email-queue"],
		["list", __("Error Log"), "/desk/error-log"],
	];

	const esc = (text) => frappe.utils.escape_html(String(text ?? ""));

	function slug(name) {
		return frappe.router.slug(name);
	}

	function workspaces() {
		const seen = new Set();
		return (frappe.boot.allowed_workspaces || []).filter((ws) => {
			if (ws.parent_page || seen.has(ws.name)) return false;
			seen.add(ws.name);
			return true;
		});
	}

	function on_desktop() {
		const page = document.getElementById("page-desktop");
		return page && page.offsetParent !== null;
	}

	function relabel(name) {
		return (frappe.afx_relabel || ((t) => t))(name);
	}

	function tile(ws) {
		const key = slug(ws.name);
		const desc = DESCRIPTIONS[key] || "";
		return (
			`<a class="afx-dtile" href="/desk/${esc(key)}" data-key="${esc(key)}">` +
			`<span class="afx-dtile-icon">${frappe.utils.icon(ws.icon || "folder-normal", "md")}</span>` +
			`<b>${esc(relabel(__(ws.name)))}</b>` +
			(desc ? `<small>${esc(desc)}</small>` : "") +
			`<span class="afx-dtile-count"></span>` +
			`</a>`
		);
	}

	function fill_counts(root) {
		root.querySelectorAll(".afx-dtile").forEach((el) => {
			const specs = COUNTS[el.dataset.key];
			if (!specs) return;
			Promise.all(
				specs.map(([doctype, filters, label]) =>
					frappe
						.xcall("frappe.client.get_count", { doctype, filters })
						.then((count) => `${count} ${label}`)
						.catch(() => "")
				)
			).then((parts) => {
				const text = parts.filter(Boolean).join(" · ");
				el.querySelector(".afx-dtile-count").textContent = text;
			});
		});
	}

	function fill_recent(root) {
		const list = root.querySelector(".afx-dhome-recent");
		frappe
			.xcall("frappe.client.get_list", {
				doctype: "Version",
				fields: ["ref_doctype", "docname", "owner", "creation"],
				order_by: "creation desc",
				limit_page_length: 6,
			})
			.then((rows) => {
				if (!rows || !rows.length) {
					list.innerHTML = `<li class="afx-dhome-empty">${esc(__("No changes recorded yet."))}</li>`;
					return;
				}
				list.innerHTML = rows
					.map((row) => {
						const route = `/desk/${slug(row.ref_doctype)}/${encodeURIComponent(row.docname)}`;
						const who = frappe.user.full_name(row.owner);
						return (
							`<li><a href="${esc(route)}" data-doctype="${esc(row.ref_doctype)}" data-docname="${esc(row.docname)}">${esc(__(row.ref_doctype))}</a>` +
							`<small>${esc(who)} · ${esc(frappe.datetime.prettyDate(row.creation))}</small></li>`
						);
					})
					.join("");
				list.querySelectorAll("a[data-docname]").forEach((link) => {
					const kind = __(link.dataset.doctype);
					frappe.afx_ids.fetch_label(link.dataset.doctype, link.dataset.docname).then((text) => {
						if (text && text !== kind) link.textContent = text.startsWith(kind) ? text : `${kind} · ${text}`;
						delete link.dataset.docname;
					});
				});
			})
			.catch(() => {
				list.innerHTML = `<li class="afx-dhome-empty">${esc(__("Recent changes are not available."))}</li>`;
			});
	}

	function render_home() {
		if (!on_desktop()) return;
		const main = document.querySelector("#page-desktop .layout-main");
		if (!main || main.querySelector("." + HOME_CLASS)) return;

		const section = document.createElement("section");
		section.className = HOME_CLASS;
		section.innerHTML =
			`<div class="afx-dhome-hello">` +
			`<div><div class="afx-dkicker">${esc(__("Administration"))}</div>` +
			`<h1>${esc(__("Document Management Administration"))}</h1>` +
			`<p>${esc(__("Users, records, website, email and system settings. Files and documents live in"))} ` +
			`<a href="/drive">${esc(__("Document Management and File Collaboration"))}</a>.</p></div>` +
			`<div class="afx-dhome-actions">` +
			`<a class="btn btn-default" href="/drive">${esc(__("Open Workspace"))}</a>` +
			`<a class="btn btn-primary" href="/desk/user/new">${frappe.utils.icon("add", "sm")} ${esc(__("Add User"))}</a>` +
			`</div></div>` +
			`<div class="afx-dhome-head"><h2>${esc(__("Workspaces"))}</h2>` +
			`<p>${esc(__("The same areas as the sidebar, with what is inside each."))}</p></div>` +
			`<div class="afx-dtiles">${workspaces().map(tile).join("")}</div>` +
			`<div class="afx-dhome-two">` +
			`<section class="afx-dpanel"><h3>${esc(__("Recently Changed"))}</h3><ul class="afx-dhome-recent"><li class="afx-dhome-empty">${esc(__("Loading..."))}</li></ul></section>` +
			`<section class="afx-dpanel"><h3>${esc(__("Shortcuts"))}</h3>` +
			SHORTCUTS.map(
				([icon, label, href]) =>
					`<a class="afx-dshort" href="${esc(href)}"><span class="afx-dshort-icon">${frappe.utils.icon(icon, "sm")}</span><b>${esc(label)}</b><span class="afx-dshort-open">${esc(__("Open"))}</span></a>`
			).join("") +
			`</section></div>`;

		main.insertBefore(section, main.firstChild);
		document.getElementById("page-desktop").classList.add("afx-has-dhome");
		fill_counts(section);
		fill_recent(section);
	}

	const INTRO_CLASS = "afx-dintro";

	function list_doctype() {
		const route = frappe.get_route() || [];
		if (route[0] !== "List" || !route[1]) return null;
		return route[1];
	}

	function render_list_intro() {
		const doctype = list_doctype();
		if (!doctype) return;
		const page = [...document.querySelectorAll(".page-container")].find((el) => el.offsetParent !== null);
		const section = page && page.querySelector(".layout-main-section");
		if (!section) return;
		const existing = section.querySelector("." + INTRO_CLASS);
		if (existing && existing.dataset.doctype === doctype) return;
		if (existing) existing.remove();

		frappe.model.with_doctype(doctype, () => {
			const meta = frappe.get_meta(doctype) || {};
			const intro = document.createElement("div");
			intro.className = INTRO_CLASS;
			intro.dataset.doctype = doctype;
			const description = (meta.description || "").replace(/<[^>]*>/g, "").trim();
			intro.innerHTML =
				`<div class="afx-dkicker">${esc(__(meta.module || "Administration"))}</div>` +
				`<h1>${esc(__(doctype))}</h1>` +
				(description ? `<p>${esc(description)}</p>` : "") +
				`<div class="afx-dfacts"><span>${frappe.utils.icon("list", "sm")}<b class="afx-dcount">…</b> ${esc(__("records"))}</span></div>`;
			if (section.querySelector("." + INTRO_CLASS)) return;
			section.insertBefore(intro, section.firstChild);
			frappe
				.xcall("frappe.client.get_count", { doctype })
				.then((count) => {
					intro.querySelector(".afx-dcount").textContent = count;
				})
				.catch(() => {
					intro.querySelector(".afx-dfacts").remove();
				});
		});
	}

	const WORKSPACE_CLASS = "afx-dws";

	function sidebar_links() {
		const seen = new Set();
		return [...document.querySelectorAll(".body-sidebar a.item-anchor[href]")]
			.map((a) => ({
				href: a.getAttribute("href"),
				label: (a.querySelector(".sidebar-item-label") || a).textContent.trim(),
			}))
			.filter(({ href, label }) => {
				if (!label || !href.startsWith("/desk/") || seen.has(href)) return false;
				seen.add(href);
				return true;
			});
	}

	function render_workspace(tries) {
		const route = frappe.get_route() || [];
		if (route[0] !== "Workspaces" || !route[1]) return;
		const page = [...document.querySelectorAll(".page-container")].find((el) => el.offsetParent !== null);
		const section = page && page.querySelector(".layout-main-section");
		if (!section) return;
		const old = section.querySelector("." + WORKSPACE_CLASS);
		if (old && old.dataset.workspace === route[1]) return;
		if (old) old.remove();
		section.classList.remove("afx-has-dws");

		const loaded = section.querySelector(".codex-editor .ce-block");
		const links = sidebar_links();
		if (!loaded || !links.length) {
			if (tries > 0) setTimeout(() => render_workspace(tries - 1), 250);
			return;
		}
		if (section.querySelector(".widget:not(.ce-paragraph)")) return;

		const intro = document.createElement("div");
		intro.className = WORKSPACE_CLASS;
		intro.dataset.workspace = route[1];
		intro.innerHTML =
			`<div class="afx-dkicker">${esc(__("Administration"))}</div>` +
			`<h1>${esc(relabel(route[1]))}</h1>` +
			`<div class="afx-dws-links">` +
			links
				.map(({ href, label }) => `<a href="${esc(href)}"><span>${esc(label)}</span>${frappe.utils.icon("chevron-right", "sm")}</a>`)
				.join("") +
			`</div>`;
		section.insertBefore(intro, section.firstChild);
		section.classList.add("afx-has-dws");
	}

	function boot() {
		setTimeout(render_home, 200);
		setTimeout(render_list_intro, 250);
		setTimeout(() => render_workspace(12), 300);
	}

	$(document).ready(function () {
		boot();
		if (window.frappe && frappe.router) {
			frappe.router.on("change", boot);
		}
	});
})();
