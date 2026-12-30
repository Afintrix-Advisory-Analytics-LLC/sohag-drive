import frappe
from frappe.utils import cint

from afintrix_signin.settings import get_settings

SUPPORT = "support@afintrix.com"

MESSAGES = {
	401: ("Session Expired", "Your session has expired. Sign in again to continue."),
	403: ("Not Permitted", "Your account does not have access to this page."),
	404: ("Page Not Found", "The page you are looking for does not exist or has moved."),
	429: ("Too Many Requests", "Too many requests were sent in a short time. Wait a moment and try again."),
	503: ("Updating", "The site is being updated. Try again in a few minutes."),
	508: ("Server Busy", "The server is busy. Try again in a moment."),
}

SERVER_ERROR = ("Server Error", f"The page could not be opened. Try again, or contact {SUPPORT}.")


def afx_page():
	return get_settings()


def error_context(context, status):
	status = cint(status) or 500
	context.http_status_code = status
	context.title, context.message = MESSAGES.get(status, SERVER_ERROR)
	context.show_sign_in = status in (401, 403) and frappe.session.user in (None, "", "Guest")
	return context
