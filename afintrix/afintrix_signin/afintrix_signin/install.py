import json
import os

import frappe
from frappe.custom.doctype.property_setter.property_setter import make_property_setter

ASSETS = "/assets/afintrix_signin/images"
PRODUCT = "Document Management and File Collaboration"
ADMIN_EMAIL = "support@afintrix.com"
ADMIN_FIRST_NAME = "Afintrix"
ADMIN_LAST_NAME = "Administrator"
PLACEHOLDER_ADMIN_EMAIL = "admin@example.com"
DATE_FORMAT = "mm/dd/yy"
TIME_FORMAT = "h:mma"
HIDDEN_REPORTS = ("Audit System Hooks",)

WEBSITE_SETTINGS = {
	"app_name": PRODUCT,
	"home_page": "drive",
	"app_logo": f"{ASSETS}/afintrix-symbol.png",
	"favicon": f"{ASSETS}/favicon.png",
	"splash_image": f"{ASSETS}/afintrix-symbol.png",
	"banner_image": f"{ASSETS}/logo-full.png",
	"footer_powered": '<a href="https://afintrix.com" target="_blank" rel="noopener" class="text-muted">Afintrix Advisory Analytics</a>',
	"copyright": "Afintrix Advisory Analytics",
}

SYSTEM_SETTINGS = {
	"app_name": PRODUCT,
	"enable_onboarding": 0,
	"enable_telemetry": 0,
	"disable_system_update_notification": 1,
	"disable_standard_email_footer": 1,
	"otp_issuer_name": "Afintrix",
}

PRODUCT_LINK_HOSTS = (
	"frappe.io",
	"frappeframework.com",
	"frappecloud.com",
	"frappe.school",
	"discuss.frappe",
	"github.com/frappe",
	"erpnext.com",
)

HIDDEN_FIELDS = (
	("Email Queue", "unsubscribe_method"),
	("User", "time_zone"),
	("User", "social_logins"),
	("System Settings", "frappectl_section"),
	("System Settings", "frappectl_help"),
	("Email Account", "frappe_mail_site"),
	("Email Account", "validate_frappe_mail_settings"),
)

REMOVED_OPTIONS = (
	("Email Account", "service", "Frappe Mail"),
	("Social Login Key", "social_login_provider", "Frappe"),
)

TITLES_IN_LINKS = ("Drive File", "Drive Team")

UPSTREAM_DESKTOP_ICON = "Drive"

DOCUMENTATION_FIELDS = (
	("DocType", "documentation"),
	("DocField", "documentation_url"),
	("Report", "documentation_url"),
)


def set_single_values(doctype, values):
	meta = frappe.get_meta(doctype)
	for field, value in values.items():
		if not meta.has_field(field):
			continue
		if frappe.db.get_single_value(doctype, field) != value:
			frappe.db.set_single_value(doctype, field, value)


def hide_product_links():
	navbar = frappe.get_single("Navbar Settings")
	kept = [
		item
		for item in navbar.help_dropdown
		if not any(host in (item.route or "") + (item.action or "") for host in PRODUCT_LINK_HOSTS)
	]
	if len(kept) != len(navbar.help_dropdown):
		navbar.help_dropdown = kept
		navbar.flags.ignore_permissions = True
		navbar.save()


def clear_documentation_links():
	for doctype, field in DOCUMENTATION_FIELDS:
		if not frappe.db.has_column(doctype, field):
			continue
		for host in PRODUCT_LINK_HOSTS:
			frappe.db.sql(
				f"update `tab{doctype}` set `{field}` = '' where `{field}` like %s",
				(f"%{host}%",),
			)


def us_dates_and_times():
	"""12/28/26 and 6:30pm for everyone. The other formats are not offered, neither here nor per language."""
	for fieldname, value in (("date_format", DATE_FORMAT), ("time_format", TIME_FORMAT)):
		for doctype in ("System Settings", "Language"):
			field = frappe.get_meta(doctype).get_field(fieldname)
			if field and (field.options or "").strip() != value:
				make_property_setter(
					doctype,
					fieldname,
					"options",
					value if doctype == "System Settings" else f"\n{value}",
					"Text",
					validate_fields_for_doctype=False,
				)
				frappe.clear_cache(doctype=doctype)
		if frappe.db.get_single_value("System Settings", fieldname) != value:
			frappe.db.set_single_value("System Settings", fieldname, value)
		if frappe.db.get_default(fieldname) != value:
			frappe.db.set_default(fieldname, value)
		for language in frappe.get_all("Language", filters={fieldname: ["not in", ("", value)]}, pluck="name"):
			frappe.db.set_value("Language", language, fieldname, "")
		# The first-time setup copies the formats of the chosen country.
		frappe.db.sql(f"update `tabCountry` set `{fieldname}` = %s", (value,))


def hide_fields():
	for doctype, fieldname in HIDDEN_FIELDS:
		if not frappe.db.exists("DocType", doctype):
			continue
		field = frappe.get_meta(doctype).get_field(fieldname)
		if not field:
			continue
		for name in ("hidden", "print_hide", "report_hide"):
			if not field.get(name):
				make_property_setter(
					doctype, fieldname, name, 1, "Check", validate_fields_for_doctype=False
				)


def remove_options():
	for doctype, fieldname, option in REMOVED_OPTIONS:
		field = frappe.get_meta(doctype).get_field(fieldname)
		options = (field.options or "").split("\n") if field else []
		if option not in options or frappe.db.exists(doctype, {fieldname: option}):
			continue
		make_property_setter(
			doctype,
			fieldname,
			"options",
			"\n".join(value for value in options if value != option),
			"Text",
			validate_fields_for_doctype=False,
		)


def show_titles_in_links():
	for doctype in TITLES_IN_LINKS:
		if not frappe.db.exists("DocType", doctype):
			continue
		if not frappe.get_meta(doctype).show_title_field_in_link:
			make_property_setter(
				doctype,
				None,
				"show_title_field_in_link",
				1,
				"Check",
				for_doctype=True,
				validate_fields_for_doctype=False,
			)


def clean_workspaces():
	for name, content in frappe.get_all("Workspace", fields=["name", "content"], as_list=True):
		if not content or not any(host in content for host in PRODUCT_LINK_HOSTS):
			continue
		blocks = json.loads(content)
		kept = [block for block in blocks if not any(host in json.dumps(block) for host in PRODUCT_LINK_HOSTS)]
		frappe.db.set_value("Workspace", name, "content", json.dumps(kept), update_modified=False)


def rename_files_workspace():
	"""A site from before the new wording keeps the old workspace text: migrate skips a workspace whose date did not change."""
	if not frappe.db.exists("Workspace", "Drive"):
		return
	workspace = frappe.db.get_value("Workspace", "Drive", ["title", "label", "content"], as_dict=True)
	content = (workspace.content or "").replace("Manage Drive", "Manage Files").replace("Go to Drive", "Go to Files")
	values = {"title": "Files", "content": content}
	if any(workspace.get(field) != value for field, value in values.items()):
		frappe.db.set_value("Workspace", "Drive", values, update_modified=False)
	for name in frappe.get_all("Drive File", {"title": ["like", "Drive - %"], "parent_entity": ["is", "not set"], "is_group": 1}, pluck="name"):
		title = frappe.db.get_value("Drive File", name, "title")
		frappe.db.set_value("Drive File", name, "title", title.replace("Drive - ", "Files - ", 1), update_modified=False)
	for doctype in ("Workspace Shortcut", "Workspace Link"):
		for row in frappe.get_all(doctype, {"parent": "Drive", "label": "Go to Drive"}, pluck="name"):
			frappe.db.set_value(doctype, row, "label", "Go to Files", update_modified=False)


def remove_upstream_desktop_icon():
	if frappe.db.exists("Desktop Icon", PRODUCT) and frappe.db.exists("Desktop Icon", UPSTREAM_DESKTOP_ICON):
		frappe.db.delete("Desktop Icon", {"name": UPSTREAM_DESKTOP_ICON})


def set_administrator():
	user = frappe.db.get_value(
		"User", "Administrator", ["email", "first_name", "last_name", "full_name"], as_dict=True
	)
	if not user:
		return

	values = {}
	email = (os.environ.get("ADMIN_EMAIL") or ADMIN_EMAIL).strip().lower()
	taken = frappe.db.get_value("User", {"email": email, "name": ["!=", "Administrator"]}, "name")
	if taken:
		print(f"[afintrix-signin] {email} already belongs to another user; the Administrator email was not changed")
	else:
		values["email"] = email

	first_name = (os.environ.get("ADMIN_FIRST_NAME") or "").strip()
	last_name = (os.environ.get("ADMIN_LAST_NAME") or "").strip()
	if not first_name:
		first_name, last_name = ADMIN_FIRST_NAME, ADMIN_LAST_NAME
	values["first_name"] = first_name
	values["last_name"] = last_name
	values["full_name"] = " ".join(part for part in (first_name, last_name) if part)

	changed = {field: value for field, value in values.items() if (user.get(field) or "") != value}
	if changed:
		frappe.db.set_value("User", "Administrator", changed)

	if "email" in values:
		frappe.db.set_value("Contact Email", {"email_id": PLACEHOLDER_ADMIN_EMAIL}, "email_id", email)
		frappe.db.set_value("Contact", {"email_id": PLACEHOLDER_ADMIN_EMAIL}, "email_id", email)
		frappe.db.set_value(
			"Communication",
			{"sender": PLACEHOLDER_ADMIN_EMAIL},
			{"sender": email, "sender_full_name": values["full_name"]},
		)
	frappe.clear_cache(user="Administrator")


def match_time_zone():
	"""The built-in accounts keep the time zone from before the first-time setup in their defaults."""
	for name in ("Administrator", "Guest"):
		time_zone = frappe.db.get_value("User", name, "time_zone")
		if time_zone and frappe.defaults.get_user_default("time_zone", name) != time_zone:
			frappe.defaults.set_user_default("time_zone", time_zone, name)


def hide_form_time_zone():
	"""Every date is in Eastern time, so the profile form has no time zone to choose."""
	field = {"parent": "edit-profile", "fieldname": "time_zone"}
	if frappe.db.exists("Web Form Field", field):
		frappe.db.set_value("Web Form Field", field, "hidden", 1)
		frappe.clear_document_cache("Web Form", "edit-profile")


def setup():
	set_single_values("Website Settings", WEBSITE_SETTINGS)
	set_single_values("System Settings", SYSTEM_SETTINGS)
	us_dates_and_times()
	hide_product_links()
	clear_documentation_links()
	hide_fields()
	remove_options()
	show_titles_in_links()
	clean_workspaces()
	rename_files_workspace()
	remove_upstream_desktop_icon()
	set_administrator()
	match_time_zone()
	hide_form_time_zone()
	disable_reports()
	frappe.clear_cache()


def reopen_unfinished_setup():
	if frappe.db.get_default("desktop:home_page") != "setup-wizard":
		return
	if frappe.db.get_single_value("System Settings", "country"):
		return
	frappe.db.set_value("Installed Application", {"is_setup_complete": 1}, "is_setup_complete", 0)
	us_dates_and_times()
	frappe.db.commit()
	frappe.clear_cache()


def disable_reports():
	for report in HIDDEN_REPORTS:
		if frappe.db.exists("Report", report) and not frappe.db.get_value("Report", report, "disabled"):
			frappe.db.set_value("Report", report, "disabled", 1)


def disable_signup():
	set_single_values("Website Settings", {"disable_signup": 1})
	frappe.clear_cache()


def refresh():
	setup()
	disable_signup()


def after_install():
	setup()
	disable_signup()


def after_migrate():
	setup()
	disable_signup()


def after_setup_wizard(args=None):
	"""Runs once, on a new site. The time zone of a site with records stays: its times are stored in it."""
	set_single_values("System Settings", {**SYSTEM_SETTINGS, "time_zone": "America/New_York"})
	us_dates_and_times()
	frappe.clear_cache(doctype="System Settings")
