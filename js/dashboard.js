/* ==========================================================================
   dashboard.js — Dashboard (dashboard.html)
   ========================================================================== */

async function loadDashboard(){
  await runDailyRollover();

  const [tasks, metrics, waterToday, stepsToday, goals, inventory] = await Promise.all([
    DB.getAll('checklist'),
    DB.getAll('metrics'),
    DB.get('water', todayKey()),
    DB.get('steps', todayKey()),
    DB.getAll('goals'),
    DB.getAll('inventory')
  ]);

  renderChecklistCard(tasks);
  renderGoalCard(goals);
  renderWaterCard(waterToday);
  renderDailyStepsCard(stepsToday);
  renderWeightCard(metrics);
  renderInventoryCard(inventory);
}

function renderChecklistCard(tasks){
  const done = tasks.filter(t => t.doneToday).length;
  const pct = tasks.length ? Math.round((done / tasks.length) * 100) : 0;
  document.getElementById('card-checklist').innerHTML = `
    ${ringSVG(pct, 64, 7)}
    <div class="stat-label">Today's Tasks</div>
    <div class="stat-value">${done}/${tasks.length}</div>
  `;
}

function renderWeightCard(metrics){
  const sorted = metrics.filter(m => m.weight != null).sort((a,b) => b.date.localeCompare(a.date));
  const latest = sorted[0];
  document.getElementById('card-weight').innerHTML = `
    <div class="stat-label">Current Weight</div>
    <div class="stat-value">${latest ? latest.weight + ' kg' : '—'}</div>
    ${sorted[1] ? `<div class="row-sub">${trendText(latest.weight, sorted[1].weight)}</div>` : ''}
  `;
}

function trendText(cur, prev){
  const diff = +(cur - prev).toFixed(1);
  if (diff === 0) return 'No change';
  return diff > 0 ? `▲ +${diff} kg` : `▼ ${diff} kg`;
}

function renderWaterCard(waterToday){
  const litres = waterToday ? waterToday.litres : 0;
  const goal = waterToday ? waterToday.goal : 3;
  const pct = goal ? Math.round((litres / goal) * 100) : 0;
  document.getElementById('card-water').innerHTML = `
    ${ringSVG(pct, 64, 7, 'var(--blue)')}
    <div class="stat-label">Water Intake</div>
    <div class="stat-value">${litres}L / ${goal}L</div>
  `;
}

function renderDailyStepsCard(stepsToday){
  const steps = Number(stepsToday?.count) || 0;
  const goal = Number(stepsToday?.goal) || 10000;
  const pct = Math.min(100, Math.round((steps / goal) * 100));
  document.getElementById('card-steps').innerHTML = `
    ${ringSVG(pct, 64, 7, 'var(--green)')}
    <div class="stat-label">Daily Steps</div>
    <div class="stat-value">${steps.toLocaleString()}</div>
  `;
}

function renderGoalCard(goals){
  if (!goals.length){
    document.getElementById('card-goals').innerHTML = `
      <div class="stat-label">Goal Progress</div>
      <div class="stat-value">—</div>
      <div class="row-sub">No goals set</div>
    `;
    return;
  }
  const avg = Math.round(goals.reduce((s,g) => s + goalPct(g), 0) / goals.length);
  document.getElementById('card-goals').innerHTML = `
    ${ringSVG(avg, 64, 7, 'var(--purple)')}
    <div class="stat-label">Goal Progress</div>
    <div class="stat-value">${avg}% avg</div>
  `;
}

function goalPct(g){
  const start = Number(g.startValue != null ? g.startValue : g.current);
  const current = Number(g.current);
  const target = Number(g.target);
  const distance = target - start;
  if (distance === 0) return current === target ? 100 : 0;
  return Math.max(0, Math.min(100, Math.round(((current - start) / distance) * 100)));
}

function renderInventoryCard(inventory){
  const low = inventory.filter(i => Number(i.qty) <= Number(i.threshold));
  document.getElementById('card-inventory').innerHTML = `
    <div class="stat-label">Inventory Alerts</div>
    <div class="stat-value">
      <span class="badge ${low.length ? 'badge-red' : 'badge-green'}">${low.length ? low.length + ' low' : 'All stocked'}</span>
    </div>
    <div class="row-sub">${low.length ? low.map(i => i.name).slice(0,3).join(', ') : 'Nothing to reorder'}</div>
  `;
}

/* ---------- Quick water log modal ---------- */
async function openWaterModal(){
  const today = await DB.get('water', todayKey());
  const defaultGoal = await DB.get('settings', 'defaultWaterGoal');
  document.getElementById('w-litres').value = today ? today.litres : '';
  document.getElementById('w-goal').value = today ? today.goal : (defaultGoal ? defaultGoal.value : 3);
  document.getElementById('water-modal').classList.add('open');
}
function closeWaterModal(){
  document.getElementById('water-modal').classList.remove('open');
}
async function saveWater(){
  const litres = Number(document.getElementById('w-litres').value) || 0;
  const goal = Number(document.getElementById('w-goal').value) || 3;
  await DB.put('water', { date: todayKey(), litres, goal });
  closeWaterModal();
  await loadDashboard();
}

async function openStepsModal(){
  const today = await DB.get('steps', todayKey());
  document.getElementById('steps-count').value = today ? today.count : '';
  document.getElementById('steps-goal').value = today ? today.goal : 10000;
  document.getElementById('steps-modal').classList.add('open');
}
function closeStepsModal(){
  document.getElementById('steps-modal').classList.remove('open');
}
async function saveDailySteps(){
  const count = Math.max(0, Number(document.getElementById('steps-count').value) || 0);
  const goal = Math.max(1, Number(document.getElementById('steps-goal').value) || 10000);
  await DB.put('steps', { date: todayKey(), count, goal });
  closeStepsModal();
  await loadDashboard();
}

document.addEventListener('DOMContentLoaded', async () => {
  renderShell('Dashboard');
  document.getElementById('water-modal-close').innerHTML = ICONS.close;
  document.getElementById('steps-modal-close').innerHTML = ICONS.close;
  await loadDashboard();

  document.getElementById('card-water').addEventListener('click', openWaterModal);
  document.getElementById('card-steps').addEventListener('click', openStepsModal);
  document.getElementById('water-modal-close').addEventListener('click', closeWaterModal);
  document.getElementById('water-modal-overlay-bg').addEventListener('click', closeWaterModal);
  document.getElementById('water-save-btn').addEventListener('click', saveWater);
  document.getElementById('steps-modal-close').addEventListener('click', closeStepsModal);
  document.getElementById('steps-modal-overlay-bg').addEventListener('click', closeStepsModal);
  document.getElementById('steps-save-btn').addEventListener('click', saveDailySteps);
});
