/**
 * Lead CRM webhook for RailLaw Arena (Google Sheets + Apps Script, free).
 * 1. Create a Google Sheet → Extensions → Apps Script → paste this file.
 * 2. Set ADMIN_KEY below to a long random string (same as "Sheet read key" in Admin → Payment/VIP).
 * 3. Deploy → New deployment → Web app → Execute as: Me, Who has access: Anyone → copy the /exec URL.
 * 4. Paste the URL in Admin → Payment/VIP → Lead Webhook URL, Save, then Publish.
 */
const ADMIN_KEY = 'CHANGE-ME-to-a-long-random-string';
const HEAD = ['mobile','name','email','city','regDate','xp','rank','attempted','paymentClicked','waJoined','status','amount','expiry','lastEvent','updated'];

function sheet_() {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Leads') || SpreadsheetApp.getActiveSpreadsheet().insertSheet('Leads');
  if (sh.getLastRow() === 0) sh.appendRow(HEAD);
  return sh;
}

function doPost(e) {
  const d = JSON.parse(e.postData.contents);
  if (!/^[6-9]\d{9}$/.test(String(d.mobile || ''))) return ContentService.createTextOutput('bad');
  const lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    const sh = sheet_();
    const mobiles = sh.getRange(1, 1, sh.getLastRow(), 1).getValues().map(r => String(r[0]));
    const row = HEAD.map(h => h === 'lastEvent' ? d.event : h === 'updated' ? new Date().toISOString() : (d[h] ?? ''));
    const i = mobiles.indexOf(String(d.mobile));
    if (i > 0) sh.getRange(i + 1, 1, 1, HEAD.length).setValues([row]); else sh.appendRow(row);
  } finally { lock.releaseLock(); }
  return ContentService.createTextOutput('ok');
}

function doGet(e) {
  if (e.parameter.key !== ADMIN_KEY) return ContentService.createTextOutput('[]').setMimeType(ContentService.MimeType.JSON);
  const v = sheet_().getDataRange().getValues(); const h = v.shift();
  const rows = v.map(r => Object.fromEntries(h.map((k, i) => [k, r[i]])));
  return ContentService.createTextOutput(JSON.stringify(rows)).setMimeType(ContentService.MimeType.JSON);
}
