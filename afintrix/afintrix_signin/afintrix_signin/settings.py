import json

import frappe


def get_settings():
	with open(frappe.get_app_path("afintrix_signin", "signin.json"), encoding="utf-8") as f:
		return json.load(f)
