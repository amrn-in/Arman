/* ==========================================================================
   settings.js — Settings (settings.html)
   ========================================================================== */

async function initSettingsPage(){
  const theme = document.documentElement.getAttribute('data-theme');
  document.getElementById('theme-switch').checked = theme === 'dark';

  const water = await DB.get('settings', 'defaultWaterGoal');
  document.getElementById('water-goal-input').value = water ? water.value : 3;

  const sheetsUrl = await Sync.getEndpoint();
  document.getElementById('sheets-url-input').value = sheetsUrl || '';
}

document.addEventListener('DOMContentLoaded', async () => {
  renderShell('Settings');
  document.getElementById('export-icon').innerHTML = ICONS.download;
  document.getElementById('import-icon').innerHTML = ICONS.upload;
  await initSettingsPage();

  document.getElementById('theme-switch').addEventListener('change', (e) => {
    setTheme(e.target.checked ? 'dark' : 'light');
  });

  document.getElementById('water-goal-input').addEventListener('change', async (e) => {
    await DB.put('settings', { key: 'defaultWaterGoal', value: Number(e.target.value) || 3 });
    showToast('Default water goal saved');
  });

  document.getElementById('sheets-save-btn').addEventListener('click', async () => {
    const url = document.getElementById('sheets-url-input').value.trim();
    await Sync.setEndpoint(url);
    showToast(url ? 'Web App URL saved' : 'Sync URL cleared');
  });

  document.getElementById('sheets-sync-now-btn').addEventListener('click', async () => {
    const result = await Sync.pushAll();
    if (result.ok) showToast('Backup synced to Google Sheets');
    else if (result.reason === 'no-endpoint') showToast('Add a Web App URL first');
    else showToast('Sync failed — check the URL and deployment access');
  });

  document.getElementById('export-btn').addEventListener('click', async () => {
    const data = await DB.exportAll();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hellyeah-backup-${todayKey()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('Data exported');
  });

  document.getElementById('import-input').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const text = await file.text();
      const data = JSON.parse(text);
      if (!confirm('Restore this backup? This will replace all current app data.')) {
        e.target.value = '';
        return;
      }
      await DB.importAll(data);
      showToast('Data imported successfully');
    } catch (err){
      showToast('Import failed — invalid file');
    }
    e.target.value = '';
  });

  document.getElementById('reset-btn').addEventListener('click', async () => {
    if (!confirm('This will permanently delete all app data. Continue?')) return;
    if (!confirm('Are you absolutely sure? This cannot be undone.')) return;
    await DB.clearAll();
    showToast('All data reset');
  });
});
