/* ==========================================================================
   metrics.js — Body Metrics (metrics.html)
   ========================================================================== */

const METRIC_FIELDS = [
  { key: 'weight', label: 'Weight (kg)' },
  { key: 'bodyFat', label: 'Body Fat %' },
  { key: 'chest', label: 'Chest (cm)' },
  { key: 'waist', label: 'Waist (cm)' },
  { key: 'shoulders', label: 'Shoulders (cm)' },
  { key: 'arms', label: 'Arms (cm)' },
  { key: 'thighs', label: 'Thighs (cm)' },
  { key: 'neck', label: 'Neck (cm)' }
];

async function loadMetricsPage(){
  const all = await DB.getAll('metrics');
  all.sort((a,b) => b.date.localeCompare(a.date));

  renderLatestCard(all);
  drawWeightTrend(all);
  renderHistoryTable(all);
}

function renderLatestCard(all){
  const latest = all[0];
  const previous = all[1];
  const host = document.getElementById('latest-metrics');

  if (!latest){
    host.innerHTML = `<div class="empty-state">${ICONS.ruler}<div>No entries yet. Tap + to log today's metrics.</div></div>`;
    return;
  }

  host.innerHTML = `
    <div class="grid-3">
      ${METRIC_FIELDS.map(f => {
        const val = latest[f.key];
        if (val == null || val === '') return '';
        const prevVal = previous ? previous[f.key] : null;
        const diff = (prevVal != null && val != null) ? +(val - prevVal).toFixed(1) : null;
        return `
          <div class="card stat-card">
            <div class="stat-label">${f.label}</div>
            <div class="stat-value">${val}</div>
            ${diff != null ? `<div class="row-sub">${diff === 0 ? 'No change' : (diff > 0 ? '▲ +' + diff : '▼ ' + diff)}</div>` : ''}
          </div>`;
      }).join('')}
    </div>
  `;
}

function drawWeightTrend(all){
  const sorted = [...all].sort((a,b) => a.date.localeCompare(b.date)).filter(m => m.weight != null);
  const last12 = sorted.slice(-12);
  drawLineChart(
    document.getElementById('weight-chart'),
    last12.map(m => Number(m.weight)),
    last12.map(m => m.date.slice(5)),
    'var(--green)'
  );
}

function renderHistoryTable(all){
  const host = document.getElementById('metrics-history');
  if (!all.length){ host.innerHTML = ''; return; }
  host.innerHTML = all.slice(0, 20).map(m => `
    <div class="row">
      <div>
        <div class="row-title">${m.date}</div>
        <div class="row-sub">${METRIC_FIELDS.filter(f => m[f.key] != null && m[f.key] !== '').map(f => `${f.label.split(' ')[0]}: ${m[f.key]}`).join(' · ')}</div>
      </div>
      <button class="task-del" data-del="${m.id}">${ICONS.trash}</button>
    </div>
  `).join('');

  host.querySelectorAll('[data-del]').forEach(btn => {
    btn.addEventListener('click', async () => {
      await DB.delete('metrics', btn.dataset.del);
      await loadMetricsPage();
    });
  });
}

/* ---------- Modal ---------- */
function openMetricsModal(){
  document.getElementById('metrics-date').value = todayKey();
  METRIC_FIELDS.forEach(f => { document.getElementById('m-' + f.key).value = ''; });
  document.getElementById('metrics-modal').classList.add('open');
}
function closeMetricsModal(){
  document.getElementById('metrics-modal').classList.remove('open');
}
async function saveMetricsEntry(){
  const date = document.getElementById('metrics-date').value || todayKey();
  const record = { id: date, date };
  let hasAny = false;
  METRIC_FIELDS.forEach(f => {
    const v = document.getElementById('m-' + f.key).value;
    if (v !== ''){ record[f.key] = Number(v); hasAny = true; }
  });
  if (!hasAny){ showToast('Enter at least one value'); return; }

  const existing = await DB.get('metrics', date);
  await DB.put('metrics', existing ? { ...existing, ...record } : record);
  closeMetricsModal();
  await loadMetricsPage();
}

document.addEventListener('DOMContentLoaded', async () => {
  renderShell('Body Metrics');
  document.getElementById('fab-add').innerHTML = ICONS.plus;
  document.getElementById('metrics-modal-close').innerHTML = ICONS.close;
  await loadMetricsPage();

  document.getElementById('fab-add').addEventListener('click', openMetricsModal);
  document.getElementById('metrics-modal-close').addEventListener('click', closeMetricsModal);
  document.getElementById('metrics-modal-overlay-bg').addEventListener('click', closeMetricsModal);
  document.getElementById('metrics-save-btn').addEventListener('click', saveMetricsEntry);
});
