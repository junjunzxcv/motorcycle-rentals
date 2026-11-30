/**
 * MotoRent DVO — Google Sheets "database" API.
 *
 * Paste this into Extensions → Apps Script of the MotoRent DVO spreadsheet, set the SECRET script property,
 * then Deploy → New deployment → Web app (Execute as: Me, Who has access: Anyone). See README.md.
 *
 * The website POSTs JSON: { secret, action, ...params }.
 * A script lock serializes writes so two people can't book the same bike for overlapping dates.
 */

var BOOKING_COLS = ['id', 'bike_id', 'start_date', 'end_date', 'customer_name', 'customer_email', 'customer_phone',
  'pickup_location', 'pickup_time', 'addons', 'total', 'status', 'created_at'];
var LEAD_COLS = ['id', 'created_at', 'name', 'contact', 'bike_id', 'start_date', 'end_date', 'message', 'status'];

function doPost(e) {
  var out;
  try {
    var req = JSON.parse(e.postData.contents);
    var secret = PropertiesService.getScriptProperties().getProperty('SECRET');
    if (!secret || req.secret !== secret) throw new Error('unauthorized');
    out = handle_(req);
  } catch (err) {
    out = { ok: false, error: String(err && err.message || err) };
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

function handle_(req) {
  switch (req.action) {
    case 'listBookings':
      return { ok: true, rows: read_('Bookings', BOOKING_COLS) };
    case 'createBooking':
      return withLock_(function () {
        var b = req.booking;
        var clash = read_('Bookings', BOOKING_COLS).some(function (r) {
          return r.bike_id === b.bike_id && r.status === 'confirmed' && r.start_date <= b.end_date && b.start_date <= r.end_date;
        });
        if (clash) return { ok: false, error: 'overlap' };
        append_('Bookings', BOOKING_COLS, b);
        return { ok: true, row: b };
      });
    case 'cancelBooking':
      return withLock_(function () {
        return { ok: true, changed: setStatus_('Bookings', BOOKING_COLS, req.id, 'confirmed', 'cancelled') };
      });
    case 'createLead':
      return withLock_(function () {
        append_('Leads', LEAD_COLS, req.lead);
        return { ok: true };
      });
    case 'listLeads':
      return { ok: true, rows: read_('Leads', LEAD_COLS) };
    case 'updateLead':
      return withLock_(function () {
        return { ok: true, changed: setStatus_('Leads', LEAD_COLS, req.id, null, req.status) };
      });
    default:
      throw new Error('unknown action');
  }
}

function withLock_(fn) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try { return fn(); } finally { lock.releaseLock(); }
}

function sheet_(name, cols) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(name);
  if (!sh) sh = ss.insertSheet(name);
  if (sh.getLastRow() === 0) {
    sh.appendRow(cols);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, cols.length).setFontWeight('bold');
    sh.getRange('A:Z').setNumberFormat('@'); // keep dates as plain text
  }
  return sh;
}

function fmt_(v) {
  if (Object.prototype.toString.call(v) === '[object Date]') {
    return Utilities.formatDate(v, 'Asia/Manila', 'yyyy-MM-dd');
  }
  return v === null || v === undefined ? '' : String(v);
}

function read_(name, cols) {
  var sh = sheet_(name, cols);
  var n = sh.getLastRow() - 1;
  if (n <= 0) return [];
  return sh.getRange(2, 1, n, cols.length).getValues().map(function (row) {
    var o = {};
    cols.forEach(function (c, i) { o[c] = fmt_(row[i]); });
    return o;
  });
}

function append_(name, cols, obj) {
  var sh = sheet_(name, cols);
  sh.appendRow(cols.map(function (c) { return obj[c] === undefined ? '' : String(obj[c]); }));
}

function setStatus_(name, cols, id, fromStatus, toStatus) {
  var sh = sheet_(name, cols);
  var n = sh.getLastRow() - 1;
  if (n <= 0) return false;
  var ids = sh.getRange(2, 1, n, 1).getValues();
  var statusCol = cols.indexOf('status') + 1;
  for (var i = 0; i < n; i++) {
    if (String(ids[i][0]) === id) {
      var cell = sh.getRange(i + 2, statusCol);
      if (fromStatus && String(cell.getValue()) !== fromStatus) return false;
      cell.setValue(toStatus);
      return true;
    }
  }
  return false;
}

/** Run once from the editor to create the tabs and headers. */
function setup() {
  sheet_('Bookings', BOOKING_COLS);
  sheet_('Leads', LEAD_COLS);
}
