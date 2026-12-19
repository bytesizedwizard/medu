/**
 * Receives RSVPs and appends them to the configured response sheet.
 */
var ALLOWED = {
  yes: "Yes,  we'll be there",
  maybe: 'No sure, but we will try!',
  no: "Sorry, can't make it"
};
var MAX_NOTE_LENGTH = 1100;

function doPost(e) {
  var lock = LockService.getScriptLock();
  var locked = false;
  try {
    var d = JSON.parse((e && e.postData && e.postData.contents) || '{}');

    // Honeypot: bots fill the hidden field. Pretend success, store nothing.
    if (d.website) return json_({ ok: true });

    var name = clean_(d.name, 100);
    if (!name || !Object.prototype.hasOwnProperty.call(ALLOWED, d.attending)) {
      return json_({ ok: false, error: 'invalid' });
    }
    var attending = ALLOWED[d.attending];

    var guests = '';
    if (d.attending !== 'no') {
      var g = Number(d.guests);
      if (!(g >= 1 && g <= 6) || g % 1 !== 0) return json_({ ok: false, error: 'invalid' });
      guests = g;
    }
    if (typeof d.note !== 'string' || d.note.length > MAX_NOTE_LENGTH) {
      return json_({ ok: false, error: 'invalid' });
    }
    var note = clean_(d.note, MAX_NOTE_LENGTH);

    lock.waitLock(10000);
    locked = true;
    var sheet = getSheet_();
    sheet.appendRow([new Date(), name, attending, guests, note]);
    return json_({ ok: true });
  } catch (err) {
    console.error('RSVP submission failed: ' + err.message);
    return json_({ ok: false, error: 'server' });
  } finally {
    if (locked) lock.releaseLock();
  }
}

function getSheet_() {
  var properties = PropertiesService.getScriptProperties();
  var spreadsheetId = properties.getProperty('SPREADSHEET_ID');
  var sheetName = properties.getProperty('SHEET_NAME');
  if (!spreadsheetId || !sheetName) {
    throw new Error('Set SPREADSHEET_ID and SHEET_NAME in script properties.');
  }
  var sheet = SpreadsheetApp.openById(spreadsheetId).getSheetByName(sheetName);
  if (!sheet) throw new Error('Configured response tab was not found.');
  var headers = sheet.getRange(1, 1, 1, 5).getValues()[0];
  if (headers[0] !== 'Timestamp' || headers[1] !== 'Your Name?' ||
      !headers[2] || !headers[3] || !headers[4]) {
    throw new Error('Response tab does not have the expected five-column layout.');
  }
  return sheet;
}

// Trim, cap length and neutralise spreadsheet formula injection (=, +, -, @).
function clean_(v, max) {
  var s = String(v == null ? '' : v).trim().slice(0, max);
  return /^[=+\-@\t\r]/.test(s) ? "'" + s : s;
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
