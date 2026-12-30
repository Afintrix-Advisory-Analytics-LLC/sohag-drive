(function () {
	if (!window.frappe) return;

	const RAW_AUTONAMES = ["", "hash", "random", "autoincrement", "uuid"];
	const RAW = [
		/^(?=.*\d)[a-z0-9]{10}$/,
		/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f-]{22}$/i,
		/^(?=.*\d)[0-9a-f]{12,}$/,
		/^\d+$/,
		/^\d{4,} \S/,
		/^[A-Z][A-Z-]*[-.]? ?(\d{4}-)?\d{4,}$/,
	];
	const TITLE_FIELDS = ["title", "subject", "full_name", "label", "member_name", "billing_name", "email"];
	const TEXT_TYPES = ["Data", "Link", "Dynamic Link", "Small Text", "Text", "Read Only"];

	function meta_of(doctype) {
		return (doctype && frappe.get_meta && frappe.get_meta(doctype)) || null;
	}

	function is_raw(name, doctype) {
		const text = String(name ?? "");
		if (RAW.some((rx) => rx.test(text))) return true;
		const meta = meta_of(doctype);
		if (!meta) return false;
		return RAW_AUTONAMES.includes((meta.autoname || "").toLowerCase()) && /^[a-z0-9]{10}$/.test(text);
	}

	function clean(value) {
		const text = String(value ?? "")
			.replace(/<[^>]*>/g, " ")
			.replace(/\s+/g, " ")
			.trim();
		return text.length > 120 ? text.slice(0, 117) + "..." : text;
	}

	function title_fields(meta) {
		if (!meta) return TITLE_FIELDS;
		const known = new Set((meta.fields || []).map((df) => df.fieldname));
		const listed = (meta.fields || [])
			.filter((df) => df.in_list_view && !df.hidden && TEXT_TYPES.includes(df.fieldtype))
			.map((df) => df.fieldname);
		return [...new Set([meta.title_field, ...TITLE_FIELDS, ...listed])].filter((f) => f && known.has(f));
	}

	function describe(doctype, doc) {
		const meta = meta_of(doctype);
		for (const fieldname of title_fields(meta)) {
			const df = meta && meta.fields.find((f) => f.fieldname === fieldname);
			let value = doc[fieldname];
			if (value && df && df.fieldtype === "Link") {
				value = frappe.utils.get_link_title(df.options, value) || value;
			}
			value = clean(value);
			if (value && !is_raw(value, df && df.fieldtype === "Link" ? df.options : null)) return value;
		}
		const when = doc.creation && frappe.datetime.str_to_user(doc.creation);
		return when ? `${__(doctype)} · ${when}` : __(doctype);
	}

	function label(doctype, doc) {
		const name = String(doc.name ?? "");
		return is_raw(name, doctype) ? describe(doctype, doc) : name;
	}

	function name_label(doctype, name) {
		if (!is_raw(name, doctype)) return String(name);
		const title = clean(frappe.utils.get_link_title(doctype, name));
		if (title && title !== String(name)) return title;
		const doc = frappe.model.get_doc && frappe.model.get_doc(doctype, name);
		return doc ? describe(doctype, doc) : __(doctype);
	}

	function fetch_label(doctype, name) {
		return new Promise((resolve) => {
			frappe.model.with_doctype(doctype, () => {
				if (!is_raw(name, doctype)) return resolve(String(name));
				const meta = meta_of(doctype);
				if (!meta || meta.istable) return resolve(__(doctype));
				frappe
					.xcall("frappe.client.get_list", {
						doctype,
						filters: { name },
						fields: ["name", "creation", ...title_fields(meta)],
						limit_page_length: 1,
					})
					.then((rows) => resolve(rows && rows[0] ? describe(doctype, rows[0]) : __(doctype)))
					.catch(() => resolve(__(doctype)));
			});
		});
	}

	function wrap_link_formatter() {
		const formatters = frappe.form && frappe.form.formatters;
		if (!formatters || !formatters.Link || formatters.Link.afx) return;
		const original = formatters.Link;
		formatters.Link = function (value, docfield, options, doc) {
			const html = original.call(this, value, docfield, options, doc);
			if (!value || !docfield || (options && (options.for_print || options.only_value))) return html;
			const doctype = docfield._options || docfield.options;
			if (typeof html !== "string" || !is_raw(value, doctype)) return html;
			const text = doc && doc.doctype === doctype && doc.name === value ? label(doctype, doc) : name_label(doctype, value);
			const shown = frappe.utils.escape_html(String(value));
			if (html === String(value)) return frappe.utils.escape_html(text);
			return html.split(`>${shown}<`).join(`>${frappe.utils.escape_html(text)}<`);
		};
		formatters.Link.afx = true;
	}

	frappe.afx_ids = { is_raw, label, name_label, fetch_label };
	wrap_link_formatter();
	$(document).ready(wrap_link_formatter);
})();
