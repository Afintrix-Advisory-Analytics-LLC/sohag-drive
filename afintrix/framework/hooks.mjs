// Changes to the Frappe framework that Drive runs on: names, dates, print, downloads and emails.
import dates from './dates.mjs';

export default [
  ...dates,

  {
    file: "frappe/frappe/templates/base.html",
    find: "<!-- Built on Frappe. https://frappeframework.com/ -->\n",
    replace: "",
  },
  {
    file: "frappe/frappe/templates/base.html",
    find: "\t<meta name=\"generator\" content=\"frappe\">\n",
    replace: "",
  },
  {
    file: "frappe/frappe/www/printview.html",
    find: "\t<meta name=\"generator\" content=\"frappe\">\n",
    replace: "",
  },
  {
    file: "frappe/frappe/public/js/frappe/desk.js",
    pattern: /(Updated To A New Version) \u{1F389}/u,
    replace: "$1",
  },
  {
    file: "frappe/frappe/hooks.py",
    find: "app_title = \"Frappe Framework\"",
    replace: "app_title = \"Platform\"",
  },
  {
    file: "frappe/frappe/hooks.py",
    find: "/assets/frappe/images/frappe-framework-logo.svg",
    replace: "/assets/afintrix_signin/images/afintrix-symbol.png",
  },
  {
    file: "frappe/frappe/hooks.py",
    pattern: /\t\{\n\t\t"item_label": "Frappe Support",\n[\s\S]*?\n\t\},\n/,
    replace: "",
  },
  {
    file: "frappe/frappe/desk/page/desktop/desktop.js",
    pattern: /\t\t\t\{\n\t\t\t\ticon: "life-buoy",\n\t\t\t\tlabel: "Frappe Support",[\s\S]*?\n\t\t\t\},\n/,
    replace: "",
  },
  {
    file: "frappe/frappe/public/js/frappe/desk.js",
    find: "\t\t\t\t\tthis.show_change_log();\n\t\t\t\t\tthis.show_update_available();\n",
    replace: "",
  },
  {
    file: "frappe/frappe/public/js/frappe/form/form.js",
    find: "\t\tthis.show_report_bug_link();\n",
    replace: "",
  },
  {
    file: "frappe/frappe/public/js/frappe/ui/naming_series.js",
    pattern: /[^\n]*Fiscal Year \(requires ERPNext to be installed\)[^\n]*\n[^\n]*Company Abbreviation \(requires ERPNext to be installed\)[^\n]*\n/,
    replace: "",
  },
  {
    file: ["frappe/frappe/www/desk.html","frappe/frappe/templates/base.html","frappe/frappe/website/doctype/website_settings/website_settings.py"],
    find: "/assets/frappe/images/frappe-favicon.svg",
    replace: "/assets/afintrix_signin/images/favicon.png",
    all: true,
  },
  {
    file: ["frappe/frappe/templates/includes/splash_screen.html","frappe/frappe/templates/emails/standard.html","frappe/frappe/desktop_icon/framework.json"],
    find: "/assets/frappe/images/frappe-framework-logo.svg",
    replace: "/assets/afintrix_signin/images/afintrix-symbol.png",
  },
  {
    file: "frappe/frappe/templates/emails/auth_email.html",
    find: "/assets/frappe/images/frappe-wordmark.png\" alt=\"Frappe\"",
    replace: "/assets/afintrix_signin/images/logo-full.png\" alt=\"Afintrix Advisory Analytics\"",
  },
  {
    file: "frappe/frappe/templates/emails/auth_email.html",
    find: "'https://frappe.io'",
    replace: "'https://afintrix.com'",
  },
  {
    file: "frappe/frappe/templates/emails/auth_email.html",
    find: "brand_name or 'Frappe'",
    replace: "brand_name or 'Document Management and File Collaboration'",
  },
  {
    file: "frappe/frappe/templates/includes/footer/footer_powered.html",
    pattern: /^[\s\S]+$/,
    replace: "<a href=\"https://afintrix.com\" target=\"_blank\" rel=\"noopener\" class=\"text-muted\">Afintrix Advisory Analytics</a>\n",
  },
  {
    file: "frappe/frappe/www/login.py",
    find: "or _(\"Frappe\")",
    replace: "or \"Document Management and File Collaboration\"",
    all: true,
  },
  {
    file: "frappe/frappe/www/desk.py",
    find: "or \"Frappe\"",
    replace: "or \"Document Management and File Collaboration\"",
  },
  {
    file: "frappe/frappe/public/js/frappe/list/list_view.js",
    find: "\t\tif (!value) {\n\t\t\tvalue = doc.name;\n\t\t}\n",
    replace: "\t\tif (!value) {\n\t\t\tvalue = doc.name;\n\t\t}\n\t\tif (value === doc.name && frappe.afx_ids) {\n\t\t\tvalue = frappe.afx_ids.label(this.doctype, doc);\n\t\t}\n",
  },
  {
    file: "frappe/frappe/public/js/frappe/list/list_view.js",
    find: "\t\t\tif (\n\t\t\t\t!this.settings.hide_name_column &&\n",
    replace: "\t\t\tif (\n\t\t\t\t!frappe.afx_ids &&\n\t\t\t\t!this.settings.hide_name_column &&\n",
  },
  {
    file: "frappe/frappe/public/js/frappe/model/model.js",
    find: "\t\t} else {\n\t\t\treturn String(doc.name);\n\t\t}\n",
    replace: "\t\t} else {\n\t\t\treturn frappe.afx_ids ? frappe.afx_ids.label(doc.doctype, doc) : String(doc.name);\n\t\t}\n",
  },
  {
    file: "frappe/frappe/public/js/frappe/form/toolbar.js",
    find: "title = strip_html(title_field || this.frm.docname);",
    replace: "title = strip_html(title_field || frappe.model.get_doc_title(this.frm.doc));",
  },
  {
    file: "frappe/frappe/public/js/frappe/form/toolbar.js",
    pattern: /\t\t\tif \(\n\t\t\t\tthis\.frm\.doc\.__islocal \|\|\n[\s\S]*?\n\t\t\t\}\n(?=\t\t\} else \{\n\t\t\ttitle = this\.frm\.docname;)/,
    replace: "\t\t\tthis.page.set_title_sub(\"\");\n",
  },
  {
    file: "frappe/frappe/public/js/frappe/form/toolbar.js",
    find: "\t\t\ttitle = this.frm.docname;\n\t\t}\n\n\t\tvar me = this;",
    replace: "\t\t\ttitle = frappe.model.get_doc_title(this.frm.doc);\n\t\t}\n\n\t\tvar me = this;",
  },
  {
    file: "frappe/frappe/public/js/frappe/form/toolbar.js",
    find: "frappe.utils.set_title(title + \" - \" + this.frm.docname);",
    replace: "frappe.utils.set_title(title);",
  },
  {
    file: "frappe/frappe/public/js/frappe/form/linked_with.js",
    find: ")}\">${frappe.utils.escape_html(doc.name)}</a>",
    replace: ")}\">${frappe.utils.escape_html(frappe.afx_ids ? frappe.afx_ids.label(doctype, doc) : doc.name)}</a>",
  },
  {
    file: "frappe/frappe/public/js/frappe/ui/toolbar/search_utils.js",
    find: "\t\t\t\t\tconst docname = route[2];\n",
    replace: "\t\t\t\t\tconst docname = frappe.afx_ids ? frappe.afx_ids.name_label(doctype, route[2]) : route[2];\n",
  },
  {
    file: "frappe/frappe/public/js/frappe/list/list_view.js",
    find: "label: __(\"ID\"),",
    replace: "label: __(\"Record\"),",
    all: true,
  },
  {
    file: "frappe/frappe/public/js/frappe/list/list_view.js",
    find: "label: __(col.df?.label || \"ID\"),",
    replace: "label: __(col.df?.label || \"Record\"),",
  },
  {
    file: "frappe/frappe/public/js/frappe/views/reports/report_view.js",
    find: "label: __(\"ID\", null, \"Label of name column in report\"),",
    replace: "label: __(\"Record\"),",
  },
  {
    file: "frappe/frappe/public/js/frappe/utils/help_links.js",
    pattern: /\n\nfrappe\.help\.help_links\["[\s\S]*$/,
    replace: "\n",
  },
  {
    file: "frappe/frappe/core/doctype/security_settings/security_settings.py",
    find: "https://frappe.io/security",
    replace: "https://afintrix.com",
  },
  {
    file: "frappe/frappe/core/doctype/security_settings/security_settings.py",
    find: "https://security.frappe.io",
    replace: "mailto:support@afintrix.com",
  },
  {
    file: "frappe/frappe/core/doctype/server_script/server_script.js",
    find: "https://frappeframework.com/docs/user/en/desk/scripting/server-script",
    replace: "https://afintrix.com",
  },
  {
    file: "frappe/frappe/utils/safe_exec.py",
    find: "https://frappeframework.com/docs/user/en/desk/scripting/server-script",
    replace: "https://afintrix.com",
  },
  {
    file: "frappe/frappe/integrations/doctype/google_settings/google_settings.js",
    find: "https://erpnext.com/docs/user/manual/en/google_settings",
    replace: "https://afintrix.com",
  },
  {
    file: "frappe/frappe/model/delete_doc.py",
    find: "\"<a href='https://docs.frappe.io/erpnext/user/manual/en/delete-submitted-document' target='_blank'>\",\n\t\t\t\t\"</a>\",",
    replace: "\"\",\n\t\t\t\t\"\",",
  },
  {
    file: "frappe/frappe/custom/doctype/customize_form/customize_form.py",
    pattern: /"<a href='https:\/\/docs\.erpnext\.com[^\n]*\n\t+"Maximum Number of Fields in a Form<\/a>"/,
    replace: "self.doc_type",
  },
  {
    file: "frappe/frappe/public/js/frappe/new_navigation_nudge.js",
    pattern: /\n\t+<p><a href="https:\/\/docs\.frappe\.io[\s\S]*?\)\}<\/a><\/p>/,
    replace: "",
  },
  {
    file: "frappe/frappe/integrations/doctype/oauth_settings/oauth_settings.json",
    find: "\"default\": \"Frappe Framework Application\"",
    replace: "\"default\": \"Document Management and File Collaboration\"",
  },
  {
    file: "frappe/frappe/integrations/doctype/oauth_settings/oauth_settings.json",
    find: "\"default\": \"https://docs.frappe.io/framework\"",
    replace: "\"default\": \"https://afintrix.com\"",
  },
  {
    file: "frappe/frappe/integrations/oauth2.py",
    find: "https://docs.frappe.io/framework/user/en/guides/integration/how_to_set_up_oauth#add-a-client-app",
    replace: "https://afintrix.com",
  },
  {
    file: "frappe/frappe/core/doctype/system_settings/system_settings.json",
    find: "\"default\": \"Frappe Framework\"",
    replace: "\"default\": \"Document Management and File Collaboration\"",
  },
  {
    file: "frappe/frappe/twofactor.py",
    find: "or \"Frappe Framework\"",
    replace: "or \"Afintrix\"",
  },
  {
    file: "frappe/frappe/templates/emails/standard.html",
    find: "'https://frappeframework.com'",
    replace: "'https://afintrix.com'",
  },
  {
    file: "frappe/frappe/website/doctype/website_settings/website_settings.json",
    find: "Sub-domain provided by erpnext.com",
    replace: "Sub-domain of this site",
  },
  {
    file: "frappe/frappe/www/desk.py",
    find: "def get_context(context):\n\tif frappe.session.user == \"Guest\":\n\t\tfrappe.response[\"status_code\"] = 403\n\t\tfrappe.msgprint(_(\"Log in to access this page.\"))\n\t\tfrappe.redirect(f\"/login?{urlencode({'redirect-to': frappe.request.path})}\")\n\n\telif frappe.session.data.user_type == \"Website User\":\n\t\tfrappe.throw(_(\"You are not permitted to access this page.\"), frappe.PermissionError)\n",
    replace: "def get_context(context):\n\tfrom afintrix_signin.admin_access import redirect_others\n\n\tredirect_others(guest_target=f\"/login?{urlencode({'redirect-to': frappe.request.path})}\")\n",
  },
  {
    file: "frappe/frappe/www/attribution.py",
    find: "def get_context(context):\n",
    replace: "no_cache = 1\n\n\ndef get_context(context):\n\tfrom afintrix_signin.admin_access import redirect_others\n\n\tredirect_others()\n",
  },
  {
    file: "frappe/frappe/www/third_party_apps.py",
    find: "def get_context(context):\n",
    replace: "def get_context(context):\n\tfrom afintrix_signin.admin_access import redirect_others\n\n\tredirect_others()\n",
  },
  {
    file: "frappe/frappe/website/js/website.js",
    find: "if (frappe.get_cookie(\"system_user\") === \"yes\" && logged_in) {",
    replace: "if (frappe.get_cookie(\"user_id\") === \"Administrator\" && logged_in) {",
  },
  {
    file: "frappe/frappe/app.py",
    find: "\t\tresponse = e.get_response(request.environ) if isinstance(e, HTTPException) else handle_exception(e)\n",
    replace: "\t\tif isinstance(e, HTTPException) and (e.response or request.path.startswith(\"/api/\")):\n\t\t\tresponse = e.get_response(request.environ)\n\t\telif isinstance(e, HTTPException):\n\t\t\tresponse = ErrorPage(http_status_code=e.code).render()\n\t\telse:\n\t\t\tresponse = handle_exception(e)\n",
  },
  {
    file: "frappe/frappe/app.py",
    find: "\t\thttp_status_code = 508\n",
    replace: "\t\thttp_status_code = 508\n\t\tresponse = ErrorPage(http_status_code=http_status_code).render()\n",
  },
  {
    file: "frappe/frappe/app.py",
    find: "\t\tresponse = frappe.rate_limiter.respond()\n",
    replace: "\t\tresponse = ErrorPage(http_status_code=http_status_code).render()\n",
  },
  {
    file: "frappe/frappe/public/js/frappe/form/templates/form_sidebar.html",
    find: "{% if (title && title !== frm.doc.name) { %}",
    replace: "{% if (title && title !== frm.doc.name && !(frappe.afx_ids && frappe.afx_ids.is_raw(frm.doc.name, frm.doctype))) { %}",
  },
  {
    file: "frappe/frappe/templates/doc.html",
    find: "On this page",
    replace: "On This Page",
  },
  {
    file: "frappe/frappe/public/js/frappe/model/model.js",
    find: "return this.get_title_from_title_field(doc, meta) || String(doc.name);",
    replace: "return (\n\t\t\t\tthis.get_title_from_title_field(doc, meta) ||\n\t\t\t\t(frappe.afx_ids ? frappe.afx_ids.label(doc.doctype, doc) : String(doc.name))\n\t\t\t);",
  },
  {
    file: "frappe/frappe/public/js/frappe/ui/sidebar/sidebar.js",
    find: "\t\tthis.setup_promotional_banners();\n",
    replace: "",
  },

];
