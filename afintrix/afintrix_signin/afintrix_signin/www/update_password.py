import frappe

no_cache = 1


def get_context(context):
	context.afx_csrf = frappe.session.data.csrf_token or ""
	return context
