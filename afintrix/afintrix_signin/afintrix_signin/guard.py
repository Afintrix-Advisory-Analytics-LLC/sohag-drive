import frappe
from frappe import _


@frappe.whitelist(allow_guest=True)
def sign_up(**kwargs):
	frappe.throw(_("Sign Up is disabled"), frappe.PermissionError)
