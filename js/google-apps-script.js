/**
 * Optional Google Sheets companion for Hell, Yeah!
 *
 * In a Google Sheet: Extensions -> Apps Script -> replace the default code
 * with this file, then deploy it as a Web App that can be accessed by anyone.
 * Paste that deployment URL into the app's Settings page.
 *
 * Each sync replaces the saved snapshot in the `_HellYeahBackup` tab,
 * so re-syncing never creates duplicate rows.
 */
function doPost(e) {
  try {
    const payload = JSON.parse(e.postData.contents);
    if (!payload || !payload.operation) throw new Error('Invalid sync payload');

    const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
    const sheetName = '_HellYeahBackup';
    const sheet = spreadsheet.getSheetByName(sheetName) || spreadsheet.insertSheet(sheetName);
    if (payload.operation === 'replaceSnapshot') {
      sheet.clearContents();
      sheet.getRange(1, 1, 2, 2).setValues([
        ['syncedAt', payload.syncedAt || new Date().toISOString()],
        ['snapshot', JSON.stringify(payload.data || {})]
      ]);
    } else if (payload.operation === 'upsert') {
      const recordsName = '_HellYeahRecords';
      const records = spreadsheet.getSheetByName(recordsName) || spreadsheet.insertSheet(recordsName);
      const key = payload.tab + ':' + payload.record.id;
      const values = records.getDataRange().getValues();
      const row = values.findIndex(r => r[0] === key);
      const value = JSON.stringify({ syncedAt: payload.syncedAt, record: payload.record });
      if (row >= 0) records.getRange(row + 1, 2).setValue(value);
      else records.appendRow([key, value]);
    } else {
      throw new Error('Unsupported sync operation');
    }

    return ContentService.createTextOutput(JSON.stringify({ ok: true }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({ ok: false, error: String(error) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
