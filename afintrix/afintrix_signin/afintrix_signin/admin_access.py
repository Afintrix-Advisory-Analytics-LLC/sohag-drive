import frappe
from frappe import _

APP_HOME = "/drive"

DESK_API_PREFIX = "frappe.desk."

DESK_API_USED_BY_THE_APP = {
	"frappe.desk.search.search_link",
	"frappe.desk.doctype.notification_log.notification_log.trigger_indicator_hide",
}


def is_owner():
	return frappe.session.user == "Administrator"


def redirect(target):
	frappe.flags.redirect_location = target
	raise frappe.Redirect(302)


def redirect_others(guest_target=None):
	if is_owner():
		if frappe.request.path.rstrip("/") == "/desk/home":
			redirect("/desk")
		return
	target = guest_target if guest_target and frappe.session.user == "Guest" else APP_HOME
	redirect(target)


def called_methods():
	path = (frappe.request.path or "").strip("/").split("/")
	if frappe.form_dict.get("cmd"):
		yield frappe.form_dict.cmd
	if path[0] != "api":
		return
	if "method" in path[1:3]:
		yield "/".join(path[path.index("method") + 1 :])


def protect_api():
	if is_owner():
		return
	if (frappe.request.path or "").startswith("/backups"):
		raise frappe.PermissionError(_("Not permitted"))
	for method in called_methods():
		if method.startswith(DESK_API_PREFIX) and method not in DESK_API_USED_BY_THE_APP:
			raise frappe.PermissionError(_("Not permitted"))
