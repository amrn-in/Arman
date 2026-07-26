/* ==========================================================================
   sync.js — optional Google Sheets backup sync
   Configure a deployed companion script from js/google-apps-script.js in Settings.
   ========================================================================== */

const GOOGLE_SHEETS_WEB_APP_URL = '';

const Sync = {
  async getEndpoint(){
    const saved = await DB.get('settings', 'sheetsWebAppUrl');
    return (saved && saved.value) || GOOGLE_SHEETS_WEB_APP_URL || null;
  },

  async setEndpoint(url){
    await DB.put('settings', { key: 'sheetsWebAppUrl', value: url });
  },

  async send(payload){
    const url = await this.getEndpoint();
    if (!url) return { ok: false, reason: 'no-endpoint' };

    try{
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload)
      });
      if (!response.ok) return { ok: false, reason: `http-${response.status}` };
      return { ok: true };
    } catch (err){
      console.error('[sync.js] Sync failed:', err);
      return { ok: false, reason: 'network-error', error: String(err) };
    }
  },

  /** Send one record using an upsert operation; it is safe to retry. */
  async pushRecord(sheetTab, record){
    return this.send({ operation: 'upsert', tab: sheetTab, record, syncedAt: new Date().toISOString() });
  },

  /** Save one complete, replaceable backup snapshot to Google Sheets. */
  async pushAll(){
    const data = await DB.exportAll();
    return this.send({ operation: 'replaceSnapshot', data, syncedAt: new Date().toISOString() });
  }
};
