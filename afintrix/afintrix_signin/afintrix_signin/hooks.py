app_name = "afintrix_signin"
app_title = "Afintrix"
app_publisher = "Afintrix Advisory Analytics"
app_description = "Afintrix sign-in page"
app_email = "support@afintrix.com"
app_license = "GNU Affero General Public License v3.0"

after_install = "afintrix_signin.install.after_install"
after_migrate = "afintrix_signin.install.refresh"
setup_wizard_complete = "afintrix_signin.install.after_setup_wizard"

auth_hooks = ["afintrix_signin.admin_access.protect_api"]

override_whitelisted_methods = {
	"frappe.core.doctype.user.user.sign_up": "afintrix_signin.guard.sign_up",
}

web_include_css = "/assets/afintrix_signin/css/afx_web.css"
app_include_css = ["afintrix_signin.bundle.css"]
app_include_js = ["afintrix_signin.bundle.js"]

app_logo_url = "/assets/afintrix_signin/images/afintrix-symbol.png"

jinja = {
	"methods": [
		"afintrix_signin.error_pages.afx_page",
		"afintrix_signin.email_design.afx_email",
		"afintrix_signin.email_design.afx_needs_legal",
	]
}
