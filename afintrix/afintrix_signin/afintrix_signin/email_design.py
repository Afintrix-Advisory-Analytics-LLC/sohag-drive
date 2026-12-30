import re
from functools import lru_cache
from html import escape

import frappe
from bs4 import BeautifulSoup

# Emails with their own Afintrix layout carry this logo and are sent as they are.
MARK = "afintrix-logo-signature.png"
LEGAL_MARK = "Official Afintrix email addresses"
CONTACT = "info@afintrix.com"
ACCOUNT_CONTACT = "support@afintrix.com"
ACCOUNT_EMAIL = re.compile(r"email-code|verification code|administrator account|account has been deleted|download your data", re.I)

FONT = "font-family:Poppins,Arial,Helvetica,sans-serif;"
TEXT = f"{FONT}font-size:16px;line-height:25px;color:#1B1E2B;"
SUBHEADING = "margin:24px 0 12px 0;font-family:Montserrat,Arial,Helvetica,sans-serif;font-size:20px;line-height:26px;font-weight:700;color:#1E39D6;"
STYLES = {
	"p": f"margin:0 0 16px 0;{TEXT}",
	"a": "color:#1E39D6;text-decoration:underline;word-break:break-word;",
	"h1": SUBHEADING,
	"h2": SUBHEADING,
	"h3": SUBHEADING,
	"h4": SUBHEADING,
	"blockquote": f"margin:0 0 16px 0;padding:4px 0 4px 16px;border-left:3px solid #D5AA55;{TEXT}",
}
BUTTON = (
	'<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:12px 0 24px 0;"><tr>'
	'<td bgcolor="#1E39D6" style="background-color:#1E39D6;border-radius:4px;"><a href="{href}" target="_blank" '
	'style="display:inline-block;padding:14px 28px;font-family:Montserrat,Arial,Helvetica,sans-serif;font-size:15px;'
	'line-height:18px;font-weight:700;color:#FFFFFF;text-decoration:none;">{label}</a></td></tr></table>'
)
CODE = (
	"margin:0 0 24px 0;font-family:Montserrat,Arial,Helvetica,sans-serif;font-size:30px;line-height:38px;"
	"font-weight:700;letter-spacing:6px;color:#1E39D6;"
)
DROPPED_CLASSES = {"btn", "btn-primary", "more-info", "with-container"}
SMALL_WORDS = {"a", "an", "and", "as", "at", "but", "by", "for", "from", "in", "into", "of", "on", "or", "the", "to", "via", "with"}
EMOJI = re.compile("[\U0001f000-\U0001faff\u2600-\u27bf\u2b50\u2b55\ufe0f\u200d]+\\s*")


def heading_case(text):
	"""'Reset your password' becomes 'Reset Your Password'. Sentences are left alone."""
	text = " ".join((text or "").split())
	if re.search(r"[.!?] |\.$", text):
		return text
	words = text.split(" ")
	for i, word in enumerate(words):
		if re.fullmatch(r"[a-z][a-z'’/-]*[,:;?!]?", word) and (i in (0, len(words) - 1) or word not in SMALL_WORDS):
			words[i] = word[0].upper() + word[1:]
	return " ".join(words)


@lru_cache(maxsize=1)
def get_frame():
	return frappe.read_file(frappe.get_app_path("afintrix_signin", "emails", "frame.html"))


def is_button(link):
	style = (link.get("style") or "").replace(" ", "").lower()
	classes = link.get("class") or []
	parent = link.parent
	return (
		"btn-primary" in classes
		or "email-btn-primary" in classes
		or "background-color:#171717" in style
		or bool(EMOJI.match(link.get_text().strip()))
		or bool(parent and "more-info" in (parent.get("class") or []))
		or bool(parent and parent.name == "button")
		# A link on a line of its own.
		or bool(parent and parent.name == "[document]" and not link.get_text().strip().startswith("http"))
	)


def restyle(content):
	"""Gives the text of a built-in email the look of the Afintrix templates. Returns its own title, if any, and the text."""
	soup = BeautifulSoup(content, "html.parser")

	title = soup.find("h1", class_="email-title")
	heading = title.get_text(" ", strip=True) if title else ""
	if title:
		title.decompose()

	for link in soup.find_all("a"):
		if is_button(link):
			label = EMOJI.sub("", link.get_text(" ", strip=True)).strip()
			button = BeautifulSoup(
				BUTTON.format(href=escape(link.get("href") or "", quote=True), label=escape(heading_case(label))), "html.parser"
			)
			parent = link.parent
			alone = parent and parent.name in ("p", "button") and parent.get_text(strip=True) == link.get_text(strip=True)
			(parent if alone else link).replace_with(button)

	# A stray character in one of the built-in emails.
	for text in soup.find_all(string=lambda value: value and value.strip() == "`"):
		text.extract()
	for text in soup.find_all(string=EMOJI):
		text.replace_with(EMOJI.sub("", text))
	# The logo is in the frame already.
	for image in soup.find_all("img"):
		if "afintrix-symbol" in (image.get("src") or ""):
			image.decompose()
	for br in soup.find_all("br"):
		if any(near is not None and near.name in ("p", "table", "div") for near in (br.find_previous_sibling(), br.find_next_sibling())) and (
			br.parent.name != "p"
		):
			br.decompose()

	for tag in soup.find_all(True):
		classes = tag.get("class") or []
		if "email-code" in classes:
			tag["style"] = CODE
		if classes:
			kept = [name for name in classes if name not in DROPPED_CLASSES and not name.startswith("email-")]
			if kept:
				tag["class"] = kept
			else:
				del tag["class"]
		if "email-copy" in classes:
			tag["style"] = "margin:0 0 16px 0;"
		style = tag.get("style")
		if style:
			style = re.sub(r"width:\s*70%;\s*margin:\s*0 auto;?", "", style)
			tag["style"] = re.sub(r"#(?:F8F8F8|F3F5F8)", "#EDF0FC", re.sub(r"#e5e9ee", "#C8D1F5", style, flags=re.I), flags=re.I)
			if tag.name in ("p", "h1", "h2", "h3", "h4") and "font-size" not in style:
				tag["style"] = f"{STYLES[tag.name]}{tag['style']}"
		elif tag.name in STYLES and not (tag.name == "p" and tag.find_parent("blockquote")):
			tag["style"] = STYLES[tag.name]
	return heading, str(soup)


def afx_email(content, subject=None, header=None, account=False):
	"""The Afintrix layout for one email. Used by templates/emails/standard.html and auth_email.html."""
	content = str(content or "")
	if MARK in content:
		return content
	heading, body = restyle(content)
	if not heading and header:
		heading = BeautifulSoup(str(header), "html.parser").get_text(" ", strip=True)
	heading = re.sub(r"^(?:(?:re|fwd?):\s*)+", "", heading or subject or "", flags=re.I)
	heading = escape(heading_case(EMOJI.sub("", heading or subject or "Document Management and File Collaboration")))
	values = {
		"PREHEADER": heading,
		"HEADING": heading,
		"BODY": f'<div style="{TEXT}">{body}</div>',
		"CONTACT": ACCOUNT_CONTACT if account or ACCOUNT_EMAIL.search(f"{content} {heading}") else CONTACT,
	}
	return re.sub(r"\[\[(\w+)\]\]", lambda match: values[match[1]], get_frame())


def afx_needs_legal(footer):
	return LEGAL_MARK not in str(footer or "")
