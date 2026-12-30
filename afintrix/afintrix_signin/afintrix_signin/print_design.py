"""Printed pages and PDFs in the Afintrix fonts and palette."""

import re

import frappe

FONTS = (
	("Montserrat", 700, "Montserrat-700"),
	("Poppins", 400, "Poppins-400"),
	("Poppins", 500, "Poppins-500"),
	("Poppins", 600, "Poppins-600"),
	("Poppins", 700, "Poppins-600"),
)

# The built-in print styles are drawn in greys. Each grey becomes the palette colour of the same lightness.
GREYS = ((0.92, "#F6F7FB"), (0.8, "#E4E7F0"), (0.6, "#C9CEDF"), (0.3, "#70788F"), (0, "#393A56"))

BASE = """
.print-format { font-family: "Poppins", sans-serif; color: #393A56; }
.print-heading h2, .print-heading h2 div { font-family: "Montserrat", sans-serif; color: #121CA4; }
@media print { .print-heading { padding-top: 10mm; } }
"""


def _palette_grey(match) -> str:
	digits = match[0][1:]
	if len(digits) == 3:
		digits = "".join(d * 2 for d in digits)
	rgb = [int(digits[i : i + 2], 16) / 255 for i in (0, 2, 4)]
	lightness = sum(rgb) / 3
	if max(rgb) - min(rgb) > 0.12 or lightness == 1:
		return match[0]
	return next(colour for floor, colour in GREYS if lightness >= floor)


def afintrix_print_css(css: str) -> str:
	assets = f"{frappe.utils.get_url()}/assets/afintrix_signin/fonts/print"
	faces = "\n".join(
		f'@font-face {{ font-family: "{family}"; font-weight: {weight}; src: url("{assets}/{name}.ttf") format("truetype"); }}'
		for family, weight, name in FONTS
	)
	css = re.sub(r"#(?:[0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b", _palette_grey, css)
	css = re.sub(r"font-family:\s*Georgia, serif", 'font-family: "Poppins", sans-serif', css)
	return f"{faces}\n{css}\n{BASE}"
