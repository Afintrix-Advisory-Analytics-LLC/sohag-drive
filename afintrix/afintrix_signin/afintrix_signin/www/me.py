import frappe

no_cache = 1


def get_context(context):
	if frappe.session.user == "Guest":
		frappe.flags.redirect_location = "/login?redirect-to=/me"
		raise frappe.Redirect(302)

	context.account = frappe.db.get_value(
		"User", frappe.session.user, ["full_name", "username", "email"], as_dict=True
	)
	context.is_owner = frappe.session.user == "Administrator"
	return context
