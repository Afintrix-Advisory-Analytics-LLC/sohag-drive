const EASTERN = "America/New_York"

const readAs = (zone) => (at) => at - new Date(at.toLocaleString("en-US", { timeZone: zone }) + " UTC")

// The same moment, with Eastern time in its local fields.
export function siteClock(value = new Date()) {
  return new Date(siteTime(value).toLocaleString("en-US", { timeZone: EASTERN }))
}

// A stored "2026-12-28 18:30:00.000000" is on the clock of the server. Anything else says its own time zone.
export function siteTime(value) {
  const stored = typeof value === "string" && value.match(/^(\d{4}-\d\d-\d\d)[ T](\d\d:\d\d(?::\d\d)?)(?:\.\d+)?$/)
  if (!stored) return new Date(value)
  const utc = new Date(`${stored[1]}T${stored[2]}Z`)
  const offset = readAs(window.time_zone || EASTERN)
  return new Date(+utc + offset(new Date(+utc + offset(utc))))
}
export function formatSize(size, nDigits = 1) {
  if (size === 0) return "0 KB"
  var i = -1
  var byteUnits = ["KB", "MB", "GB", "TB", "PB", "EB", "ZB", "YB"]
  do {
    size /= 1000
    i++
  } while (size > 1000)
  return Math.max(size, 0.1).toFixed(nDigits) + " " + byteUnits[i]
}

export function base2BlockSize(bytes) {
  if (bytes === 0) return "0 bytes"
  const k = 1024
  const sizes = ["bytes", "KB", "MB", "GB", "TB", "PB", "EB", "ZB", "YB"]
  const i = Math.floor(Math.log(Math.abs(bytes)) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i]
}

export function formatDate(date) {
  if (!date) return ""
  const part = (options) => siteTime(date).toLocaleString("en-US", { timeZone: EASTERN, ...options })
  const day = part({ month: "2-digit", day: "2-digit", year: "2-digit" })
  const time = part({ hour: "numeric", minute: "2-digit" }).replace(/\s/g, "").toLowerCase()
  return `${day} ${time}`
}

export function getDateDiffInDays(date1, date2) {
  const msPerDay = 1000 * 60 * 60 * 24
  const date1UTC = Date.UTC(
    date1.getFullYear(),
    date1.getMonth(),
    date1.getDate()
  )
  const date2UTC = Date.UTC(
    date2.getFullYear(),
    date2.getMonth(),
    date2.getDate()
  )
  return Math.floor((date1UTC - date2UTC) / msPerDay)
}

export const formatPercent = (num) => {
  return new Intl.NumberFormat("default", {
    style: "percent",
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(num / 100)
}

export const COLOR_MAP = {
  Archive: "#B78023",
  Application: "#8FA0EC",
  Image: "#8FA0EC",
  Video: "#D5AA55",
  Audio: "#B78023",
  Document: "#1E39D6",
  Spreadsheet: "#15803D",
  Presentation: "#D5AA55",
  Text: "#70788F",
  PDF: "#C0392B",
  Book: "#70788F",
  Unknown: "#0E1340",
}
