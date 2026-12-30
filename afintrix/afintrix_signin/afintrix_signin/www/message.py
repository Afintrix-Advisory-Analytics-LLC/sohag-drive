from frappe.www.message import get_context as get_message_context

no_cache = 1


def get_context(context):
	return get_message_context(context)
