# Hell, Yeah! — Fitness & Habit Tracker

An offline-first, browser-based tracker for daily habits, workouts, body
metrics, goals, water intake, and household inventory. Data stays in the
browser's IndexedDB database unless optional Google Sheets backup is enabled.

## Run locally

Serve this folder over HTTP; do not open `index.html` directly, because service
workers only work from a secure context or localhost. For example, with Python:

```powershell
python -m http.server 8080
```

Then open `http://localhost:8080/`.

## Backup and restore

Use **Settings → Export** to download a complete JSON backup. **Import** is a
full restore: it replaces all current app data after confirmation.

## Optional Google Sheets backup

1. Create a Google Sheet and open **Extensions → Apps Script**.
2. Replace the default code with [google-apps-script.js](js/google-apps-script.js).
3. Deploy it as a Web App with access granted to the people/devices that will
   use the tracker.
4. Paste the deployment URL into **Settings → Google Sheets Sync**, save it,
   and select **Sync Now**.

The sheet stores one replacement snapshot, so syncing again does not duplicate
your data.
