/**
 * MotoRent DVO — Google Sheets + Google Drive "database" API.
 *
 * Paste this into Extensions → Apps Script of the MotoRent DVO spreadsheet, set the SECRET script property,
 * then Deploy → New deployment → Web app (Execute as: Me, Who has access: Anyone). See README.md.
 * After changing this code: Deploy → Manage deployments → Edit (pencil) → Version: New version → Deploy.
 *
 * The website POSTs JSON: { secret, action, ...params }.
 * A script lock serializes writes so two people can't book the same bike for overlapping dates.
 * Uploaded files are saved privately in Google Drive under "MotoRent DVO/Driver licenses" and "MotoRent DVO/Contracts".
 */

var BOOKING_COLS = ['id', 'bike_id', 'start_date', 'end_date', 'customer_name', 'customer_email', 'customer_phone',
  'pickup_location', 'pickup_time', 'addons', 'total', 'status', 'created_at',
  'license_number', 'license_country', 'license_expiry', 'license_front_url', 'license_back_url', 'contract_urls'];
var LEAD_COLS = ['id', 'created_at', 'name', 'contact', 'bike_id', 'start_date', 'end_date', 'message', 'status'];

var ROOT_FOLDER = 'MotoRent DVO';
var LICENSE_FOLDER = 'Driver licenses';
var CONTRACT_FOLDER = 'Contracts';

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
        // Files are saved only after the dates are confirmed free, so no orphan uploads.
        var files = req.files || {};
        if (files.licenseFront) b.license_front_url = saveFile_(LICENSE_FOLDER, b.id + ' license front', files.licenseFront);
        if (files.licenseBack) b.license_back_url = saveFile_(LICENSE_FOLDER, b.id + ' license back', files.licenseBack);
        append_('Bookings', BOOKING_COLS, b);
        return { ok: true, row: b };
      });
    case 'cancelBooking':
      return withLock_(function () {
        return { ok: true, changed: updateRow_('Bookings', BOOKING_COLS, req.id, function (r) {
          if (r.status !== 'confirmed') return null;
          return { status: 'cancelled' };
        }) };
      });
    case 'addContractFiles':
      return withLock_(function () {
        var urls = (req.files || []).map(function (f, i) {
          return saveFile_(CONTRACT_FOLDER, req.id + ' contract - ' + (f.name || ('file ' + (i + 1))), f);
        });
        var changed = updateRow_('Bookings', BOOKING_COLS, req.id, function (r) {
          var existing = r.contract_urls ? r.contract_urls.split('\n') : [];
          return { contract_urls: existing.concat(urls).join('\n') };
        });
        return { ok: true, changed: changed, urls: urls };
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
        return { ok: true, changed: updateRow_('Leads', LEAD_COLS, req.id, function () { return { status: req.status }; }) };
      });
    default:
      throw new Error('unknown action');
  }
}

function withLock_(fn) {
  var lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try { return fn(); } finally { lock.releaseLock(); }
}

// ---------- Drive ----------

function folder_(name) {
  var props = PropertiesService.getScriptProperties();
  var key = 'FOLDER_' + name;
  var id = props.getProperty(key);
  if (id) {
    try { return DriveApp.getFolderById(id); } catch (e) { /* deleted: recreate below */ }
  }
  var roots = DriveApp.getFoldersByName(ROOT_FOLDER);
  var root = roots.hasNext() ? roots.next() : DriveApp.createFolder(ROOT_FOLDER);
  var subs = root.getFoldersByName(name);
  var folder = subs.hasNext() ? subs.next() : root.createFolder(name);
  props.setProperty(key, folder.getId());
  return folder;
}

/** f = { name, type, base64 }. Returns the file's Drive link (private to the sheet owner). */
function saveFile_(folderName, baseName, f) {
  var ext = (f.name && f.name.indexOf('.') > -1) ? f.name.slice(f.name.lastIndexOf('.')) : '';
  var title = baseName.indexOf(ext) > -1 ? baseName : baseName + ext;
  var blob = Utilities.newBlob(Utilities.base64Decode(f.base64), f.type || 'application/octet-stream', title);
  return folder_(folderName).createFile(blob).getUrl();
}

// ---------- Sheets (columns are matched by header name, so you can reorder or add columns) ----------

function sheet_(name, cols) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(name) || ss.insertSheet(name);
  if (sh.getLastRow() === 0) {
    sh.appendRow(cols);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, cols.length).setFontWeight('bold');
    sh.getRange('A:Z').setNumberFormat('@'); // keep dates as plain text
  } else {
    var header = headers_(sh);
    var missing = cols.filter(function (c) { return header.indexOf(c) === -1; });
    if (missing.length) {
      var start = header.length + 1;
      sh.getRange(1, start, 1, missing.length).setValues([missing]).setFontWeight('bold');
      sh.getRange(1, start, sh.getMaxRows(), missing.length).setNumberFormat('@');
    }
  }
  return sh;
}

function headers_(sh) {
  var n = sh.getLastColumn();
  if (n === 0) return [];
  return sh.getRange(1, 1, 1, n).getValues()[0].map(String);
}

function fmt_(v) {
  if (Object.prototype.toString.call(v) === '[object Date]') {
    return Utilities.formatDate(v, 'Asia/Manila', 'yyyy-MM-dd');
  }
  return v === null || v === undefined ? '' : String(v);
}

function read_(name, cols) {
  var sh = sheet_(name, cols);
  var header = headers_(sh);
  var n = sh.getLastRow() - 1;
  if (n <= 0) return [];
  return sh.getRange(2, 1, n, header.length).getValues().map(function (row) {
    var o = {};
    cols.forEach(function (c) { var i = header.indexOf(c); o[c] = i > -1 ? fmt_(row[i]) : ''; });
    return o;
  });
}

function append_(name, cols, obj) {
  var sh = sheet_(name, cols);
  var header = headers_(sh);
  sh.appendRow(header.map(function (c) { return obj[c] === undefined ? '' : String(obj[c]); }));
}

/** Finds the row whose id matches and applies the changes fn returns (or nothing if fn returns null). */
function updateRow_(name, cols, id, fn) {
  var sh = sheet_(name, cols);
  var header = headers_(sh);
  var n = sh.getLastRow() - 1;
  if (n <= 0) return false;
  var values = sh.getRange(2, 1, n, header.length).getValues();
  var idCol = header.indexOf('id');
  for (var i = 0; i < n; i++) {
    if (String(values[i][idCol]) !== id) continue;
    var current = {};
    header.forEach(function (c, j) { current[c] = fmt_(values[i][j]); });
    var changes = fn(current);
    if (!changes) return false;
    Object.keys(changes).forEach(function (k) {
      var j = header.indexOf(k);
      if (j > -1) sh.getRange(i + 2, j + 1).setValue(changes[k]);
    });
    return true;
  }
  return false;
}

/** Run once from the editor: creates tabs, headers and Drive folders, and asks for Drive permission. */
function setup() {
  sheet_('Bookings', BOOKING_COLS);
  sheet_('Leads', LEAD_COLS);
  folder_(LICENSE_FOLDER);
  folder_(CONTRACT_FOLDER);
}
