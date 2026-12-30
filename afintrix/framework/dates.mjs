// Dates read 12/28/26 and times 6:30pm on every page, in every email and in downloads. Display only: what is stored
// and what the pages send back to the server keep their own formats.

const DATA = 'frappe/frappe/utils/data.py';
const DESK_DATES = 'frappe/frappe/public/js/frappe/utils/datetime.js';

const COPYRIGHT = 'Copyright © 2026 Afintrix Advisory Analytics · Powered by Afintrix';

export default [
  // ── Public pages with the standard header and footer, such as the feedback form
  {
    file: 'frappe/frappe/templates/includes/navbar/navbar.html',
    pattern: /<a class="navbar-brand"[\s\S]*?<\/a>/,
    replace: `<a class="navbar-brand afx-nav-brand" href="{{ url_prefix }}{{ home_page or "/" }}"><img src="/assets/afintrix_signin/images/logo-full.png" alt="Afintrix"><span>Document Management and File Collaboration</span></a>`,
  },
  {
    file: 'frappe/frappe/templates/includes/footer/footer.html',
    pattern: /^[\s\S]+$/,
    replace: `<footer class="web-footer afx-foot">${COPYRIGHT}</footer>\n`,
  },
  // ── Web forms, such as the profile form: browser title and copyright line
  {
    file: 'frappe/frappe/templates/base.html',
    find: '{{ title | striptags }}{% endblock %}</title>',
    replace: '{{ title | striptags }}{% if "Afintrix" not in (title or "") %} - Afintrix{% endif %}{% endblock %}</title>',
  },
  {
    file: 'frappe/frappe/website/doctype/web_form/templates/web_form.html',
    find: '\t{% if not hide_footer %}\n\t\t{{ super() }}\n\t{% endif %}',
    replace: `\t{% if not hide_footer %}\n\t\t{{ super() }}\n\t{% else %}\n\t\t<footer class="afx-foot">${COPYRIGHT}</footer>\n\t{% endif %}`,
  },
  // ── Server: pages, emails, PDF, print
  {
    file: DATA,
    find: 'def format_date(string_date=None, format_string: str | None = None, parse_day_first: bool = False) -> str:\n',
    replace: `_WRITTEN_DATE = re.compile(r"\\b(?:d{1,2} MMMM?|MMMM? d{1,2})(?:,? (?:[yY]{4}|[yY]{2}))?\\b")
_WRITTEN_TIME = re.compile(r"\\b[hH]{1,2}:mm(?::ss)?\\s?a\\b")
_NAMED_DATES = {"short": "MM/dd/yy", "medium": "MM/dd/yy", "long": "MM/dd/yy", "full": "EEEE, MM/dd/yy"}
_US_TIME = "h:mma"


def us_date_pattern(pattern: str) -> str:
	pattern = _NAMED_DATES.get(pattern, pattern)
	return _WRITTEN_TIME.sub(_US_TIME, _WRITTEN_DATE.sub("MM/dd/yy", pattern))


def us_time_pattern(pattern: str) -> str:
	return _US_TIME if pattern in _NAMED_DATES else _WRITTEN_TIME.sub(_US_TIME, pattern)


def us_day_half(text: str, pattern: str) -> str:
	return re.sub(r"(?<=\\d)[AP]M\\b", lambda half: half.group().lower(), text) if pattern.endswith("a") else text


def format_date(string_date=None, format_string: str | None = None, parse_day_first: bool = False) -> str:
`,
  },
  {
    file: DATA,
    find: '\tformat_string = format_string.replace("mm", "MM").replace("Y", "y")\n',
    replace: '\tformat_string = us_date_pattern(format_string.replace("mm", "MM").replace("Y", "y"))\n',
  },
  {
    file: DATA,
    find: '\t\tformat_string = get_user_time_format()\n\ttry:\n\t\tformatted_time = babel.dates.format_time(\n\t\t\ttime_, format_string, locale=(frappe.local.lang or "").replace("-", "_")\n\t\t)\n',
    replace: '\t\tformat_string = get_user_time_format()\n\tformat_string = us_time_pattern(format_string)\n\ttry:\n\t\tformatted_time = babel.dates.format_time(\n\t\t\ttime_, format_string, locale=(frappe.local.lang or "").replace("-", "_")\n\t\t)\n\t\tformatted_time = us_day_half(formatted_time, format_string)\n',
  },
  {
    file: DATA,
    find: '\t\tformat_string = get_user_date_format().replace("mm", "MM") + " " + get_user_time_format()\n\n\ttry:\n\t\tformatted_datetime = babel.dates.format_datetime(\n\t\t\tdatetime, format_string, locale=(frappe.local.lang or "").replace("-", "_")\n\t\t)\n',
    replace: '\t\tformat_string = get_user_date_format().replace("mm", "MM") + " " + get_user_time_format()\n\tif format_string in _NAMED_DATES:\n\t\tformat_string = f"{_NAMED_DATES[format_string]} {_US_TIME}"\n\tformat_string = us_date_pattern(format_string)\n\n\ttry:\n\t\tformatted_datetime = babel.dates.format_datetime(\n\t\t\tdatetime, format_string, locale=(frappe.local.lang or "").replace("-", "_")\n\t\t)\n\t\tformatted_datetime = us_day_half(formatted_datetime, format_string)\n',
  },
  {
    file: DATA,
    find: '\tdate = getdate(date)\n\treturn babel.dates.format_date(date, locale=(frappe.local.lang or "en").replace("-", "_"), format=format)\n',
    replace: '\tdate = getdate(date)\n\treturn babel.dates.format_date(\n\t\tdate, locale=(frappe.local.lang or "en").replace("-", "_"), format=us_date_pattern(format)\n\t)\n',
  },
  {
    file: 'frappe/frappe/utils/dateutils.py',
    find: '\tfrom frappe.utils import formatdate\n\n\treturn formatdate(date_time.date()) + " " + date_time.strftime("%H:%M")\n',
    replace: '\tfrom frappe.utils import format_datetime\n\n\treturn format_datetime(date_time)\n',
  },
  {
    file: 'frappe/frappe/utils/backups.py',
    find: 'datetime_str.strftime("%d/%m/%Y %H:%M:%S") +',
    replace: 'datetime_str.strftime("%m/%d/%y %-I:%M%p").lower() +',
  },
  {
    file: 'frappe/frappe/desk/page/backups/backups.py',
    find: '.strftime("%a %b %d %H:%M %Y")',
    replace: '.strftime("%m/%d/%y %-I:%M%p").lower()',
  },
  {
    file: 'frappe/frappe/website/report/website_analytics/website_analytics.py',
    find: 'date.strftime("%b %d %Y")',
    replace: 'date.strftime("%m/%d/%y")',
  },
  {
    file: 'frappe/frappe/desk/form/grid_import.py',
    find: 'get_user_time_format().replace("HH", "%H")',
    replace: 'get_user_time_format().replace("h:mma", "%I:%M%p").replace("HH", "%H")',
  },
  // Excel has its own words for the half of the day.
  {
    file: 'frappe/frappe/utils/xlsxutils.py',
    find: '\t\treturn frappe.get_system_settings("time_format")\n',
    replace: '\t\treturn frappe.get_system_settings("time_format").replace("h:mma", "h:mm AM/PM")\n',
  },

  // ── Administration pages
  {
    file: DESK_DATES,
    find: '\t\tlet time_format = frappe?.boot?.sysdefaults?.time_format || frappe.defaultTimeFormat;\n\t\tlet datetime_format = frappe.defaultDateFormat + " " + time_format;\n\t\treturn moment(d).format(datetime_format);\n',
    replace: '\t\treturn moment(d).format(frappe.defaultDatetimeFormat);\n',
  },
  { file: DESK_DATES, find: 'm.format("Do MMMM YYYY, hh:mm A")', replace: 'm.format("MM/DD/YY h:mma")' },
  { file: DESK_DATES, find: 'm.format("Do MMMM YYYY")', replace: 'm.format("MM/DD/YY")' },
  { file: DESK_DATES, find: 'moment(timestamp).format("hh:mm A")', replace: 'moment(timestamp).format("h:mma")' },
  {
    file: ['frappe/frappe/public/js/frappe/form/controls/time.js', 'frappe/frappe/public/js/frappe/form/controls/datetime.js'],
    find: 'time_format.toLowerCase().replace("mm", "ii")',
    replace: 'time_format.toLowerCase().replace("mm", "ii").replace(/a$/, " aa")',
  },
  // Fields read 6:30pm while the picker is open too, without the space it writes.
  {
    file: ['frappe/frappe/public/js/frappe/form/controls/time.js', 'frappe/frappe/public/js/frappe/form/controls/datetime.js'],
    find: '\t\t\t// No seconds in time format\n',
    replace:
      '\t\t\tconst picker = this.datepicker;\n\t\t\tconst write_value = picker._setInputValue;\n\t\t\tpicker._setInputValue = () => {\n\t\t\t\twrite_value.call(picker);\n\t\t\t\tthis.$input.val(String(this.$input.val()).replace(/ (am|pm)$/i, (half) => half.trim()));\n\t\t\t};\n\t\t\t// No seconds in time format\n',
  },
  // Calendars read 6:30pm.
  {
    file: 'frappe/frappe/public/js/frappe/views/calendar/calendar.js',
    find: '\t\tconst time_format = {\n\t\t\thour: "numeric",\n\t\t\tminute: "2-digit",\n\t\t\thour12: !frappe.datetime.get_user_time_fmt().includes("H"),\n\t\t};\n',
    replace:
      '\t\tconst time_format = ({ date, end }) =>\n\t\t\t[date, end]\n\t\t\t\t.filter(Boolean)\n\t\t\t\t.map((time) => moment.utc(time.marker).format("h:mma"))\n\t\t\t\t.join(" - ");\n',
  },
  // The picker leaves a space before "pm" when it writes to the field.
  {
    file: 'frappe/frappe/public/js/frappe/form/controls/time.js',
    find: 'this.datepicker.selectDate(frappe.datetime.moment_to_date_obj(time));\n',
    replace:
      'this.datepicker.selectDate(frappe.datetime.moment_to_date_obj(time));\n\t\t\tthis.$input.val(this.format_for_input(value));\n',
  },
  {
    file: 'frappe/frappe/public/js/frappe/views/kanban/kanban_board.bundle.js',
    find: 'moment(card.creation).format("MMM DD, YYYY")',
    replace: 'moment(card.creation).format("MM/DD/YY")',
  },
  { file: 'frappe/frappe/public/js/frappe/views/gantt/gantt_view.js', find: '"MMM D"', replace: '"MM/DD/YY"', all: true },

  {
    file: 'frappe/frappe/templates/emails/security_txt_expiry_alert.html',
    find: "{{ expires.strftime('%B %-d, %Y %-I:%M %p') }}",
    replace: '{{ frappe.utils.format_datetime(expires) }}',
  },

  // The server's clock runs on UTC, so the time in this subject has to be turned into Eastern time.
  {
    file: 'frappe/frappe/utils/backups.py',
    find: 'datetime.fromtimestamp(os.stat(self.backup_path_db).st_ctime)\n',
    replace:
      'frappe.utils.convert_utc_to_system_timezone(\n\t\t\tdatetime.fromtimestamp(os.stat(self.backup_path_db).st_ctime, tz=frappe.utils.data.datetime.UTC)\n\t\t)\n',
  },

  // ── Downloads: brand fonts and colours in printouts, PDFs and spreadsheets; dates as shown on the pages in CSV
  {
    file: 'frappe/frappe/www/printview.py',
    find: '\tif style_css:\n\t\tcss = css + "\\n" + style_css\n',
    replace:
      '\tif style_css:\n\t\tcss = css + "\\n" + style_css\n\n\tfrom afintrix_signin.print_design import afintrix_print_css\n\n\tcss = afintrix_print_css(css)\n',
  },
  {
    file: 'frappe/frappe/utils/xlsxutils.py',
    find: 'options = {"constant_memory": True}\n',
    replace:
      'options = {"constant_memory": True, "default_format_properties": {"font_name": "Poppins", "font_size": 11}}\n',
  },
  // "Last Login" is a text field that holds a stored time.
  {
    file: 'frappe/frappe/utils/formatters.py',
    find: '\telif df.get("fieldtype") == "Datetime":\n\t\treturn format_datetime(value)\n',
    replace:
      '\telif df.get("fieldtype") == "Datetime" or (\n\t\tdf.get("fieldtype") == "Read Only" and re.fullmatch(r"\\d{4}-\\d\\d-\\d\\d \\d\\d:\\d\\d:\\d\\d(\\.\\d+)?", str(value))\n\t):\n\t\treturn format_datetime(value)\n',
  },
  // A date column of the usual width shows only ##### in Excel; the sheet carries the name shown on the page.
  {
    file: 'frappe/frappe/utils/xlsxutils.py',
    find: '\t\tws.set_column(col_idx, col_idx, cell_format=get_format(style_ids))\n',
    replace:
      '\t\twidth = column_widths[col_idx] if col_idx < len(column_widths) else None\n\t\tws.set_column(col_idx, col_idx, width or 20, get_format(style_ids))\n',
  },
  {
    file: 'frappe/frappe/desk/reportview.py',
    find: 'content = make_xlsx(data, doctype, styles=styles).getvalue()',
    replace: 'content = make_xlsx(data, _(doctype), styles=styles).getvalue()',
  },
  {
    file: 'frappe/frappe/desk/utils.py',
    find: '\t_data = [[escape_formula_injection(v) for v in row] for row in data]\n',
    replace: `\t_data = [[escape_formula_injection(shown_in_csv(v)) for v in row] for row in data]\n`,
  },
  {
    file: 'frappe/frappe/desk/utils.py',
    find: 'def get_csv_bytes(',
    replace: `def shown_in_csv(value):
	"""12/28/26, 6:30pm and 12/28/26 6:30pm, the way the pages show them."""
	import datetime

	if isinstance(value, datetime.datetime):
		return frappe.utils.format_datetime(value)
	if isinstance(value, datetime.date):
		return frappe.utils.format_date(value)
	if isinstance(value, datetime.time | datetime.timedelta):
		return frappe.utils.format_time(value)
	return value


def get_csv_bytes(`,
  },
  // The print page has no style sheet of its own for the two links on top.
  {
    file: 'frappe/frappe/public/scss/print.bundle.scss',
    find: '.action-banner {\n',
    replace: '.action-banner {\n\tfont-family: "Poppins", sans-serif;\n',
  },
  {
    file: 'frappe/frappe/www/desk.html',
    find: '<footer></footer>',
    replace: `<footer class="afx-foot">${COPYRIGHT}</footer>`,
  },
  {
    file: 'frappe/frappe/public/js/frappe/utils/utils.js',
    find: 'document.title = title;',
    replace: 'document.title = `${String(title || "Document Management and File Collaboration").replace(/ - Afintrix$/, "")} - Afintrix`;',
  },
  { file: 'frappe/frappe/www/desk.html', find: '<title>{{ app_name }}</title>', replace: '<title>{{ app_name }} - Afintrix</title>' },

  {
    file: 'frappe/frappe/public/js/frappe/list/list_view.js',
    find: '\t\t\t\ttitle="${__(label)}: ${title_value}">\n\t\t\t\t${html}\n',
    replace:
      '\t\t\t\ttitle="${__(label)}: ${value && ["Date", "Datetime", "Time"].includes(df.fieldtype) ? frappe.format(value, df, { for_print: true }) : title_value}">\n\t\t\t\t${html}\n',
  },

];
