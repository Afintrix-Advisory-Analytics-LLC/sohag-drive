import frappe
from frappe.www.login import get_context as get_login_context

from afintrix_signin.settings import get_settings

no_cache = True


def get_context(context):
	get_login_context(context)
	context.afx = get_settings()
	context.afx_assets = "/afx-signin"
	context.afx_csrf = frappe.session.data.csrf_token or ""
	context.afx_username = frappe.utils.cint(frappe.get_system_settings("allow_login_using_user_name"))
	return context
