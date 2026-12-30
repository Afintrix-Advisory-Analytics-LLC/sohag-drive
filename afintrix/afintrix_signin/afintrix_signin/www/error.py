from afintrix_signin.error_pages import error_context

no_cache = 1


def get_context(context):
	return error_context(context, context.http_status_code)
