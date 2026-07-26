/* ==========================================================================
   goals.js — Goals (goals.html)
   ========================================================================== */

function computeGoalPct(g){
  const start = Number(g.startValue != null ? g.startValue : g.current);
  const current = Number(g.current);
  const target = Number(g.target);
  const distance = target - start;

  // A signed calculation is important here: moving away from the target
  // must not look like progress (the old absolute-value calculation did).
  if (distance === 0) return current === target ? 100 : 0;
  return Math.max(0, Math.min(100, Math.round(((current - start) / distance) * 100)));
}

function goalStatus(g, pct){
  if (pct >= 100) return { text: 'Completed', cls: 'badge-green' };
  const deadline = g.deadline ? new Date(g.deadline) : null;
  if (deadline && deadline < new Date()) return { text: 'Overdue', cls: 'badge-red' };
  return { text: 'In Progress', cls: 'badge-yellow' };
}

async function loadGoals(){
  const goals = await DB.getAll('goals');
  goals.sort((a,b) => (a.deadline || '9999').localeCompare(b.deadline || '9999'));
  renderGoals(goals);
}

function renderGoals(goals){
  const host = document.getElementById('goals-list');
  if (!goals.length){
    host.innerHTML = `<div class="empty-state">${ICONS.target}<div>No goals yet. Tap + to set your first goal.</div></div>`;
    return;
  }

  host.innerHTML = goals.map(g => {
    const pct = computeGoalPct(g);
    const status = goalStatus(g, pct);
    return `
    <div class="card" data-id="${g.id}">
      <div class="flex items-center justify-between">
        <div class="row-title">${escapeHtml3(g.name)}</div>
        <span class="badge ${status.cls}">${status.text}</span>
      </div>
      <div class="row-sub mt-8">${g.current} → ${g.target} ${g.deadline ? '· by ' + g.deadline : ''}</div>
      <div style="background:var(--card-alt); border-radius:20px; height:10px; margin-top:12px; overflow:hidden;">
        <div style="background:var(--purple); height:100%; width:${pct}%; transition:width .4s;"></div>
      </div>
      <div class="flex items-center justify-between mt-8">
        <div class="row-sub">${pct}% complete</div>
        <div class="flex" style="gap:8px;">
          <button class="btn btn-secondary btn-sm" data-update="${g.id}">Update</button>
          <button class="task-del" data-del="${g.id}">${ICONS.trash}</button>
        </div>
      </div>
    </div>
  `; }).join('');

  host.querySelectorAll('[data-del]').forEach(btn => btn.addEventListener('click', async () => {
    if (!confirm('Delete this goal?')) return;
    await DB.delete('goals', btn.dataset.del);
    await loadGoals();
  }));
  host.querySelectorAll('[data-update]').forEach(btn => btn.addEventListener('click', () => {
    openUpdateModal(btn.dataset.update, goals);
  }));
}

function escapeHtml3(str){
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

/* ---------- Create modal ---------- */
function openGoalModal(){
  document.getElementById('g-name').value = '';
  document.getElementById('g-current').value = '';
  document.getElementById('g-target').value = '';
  document.getElementById('g-deadline').value = '';
  document.getElementById('goal-modal').classList.add('open');
}
function closeGoalModal(){
  document.getElementById('goal-modal').classList.remove('open');
}
async function saveGoal(){
  const name = document.getElementById('g-name').value.trim();
  const current = document.getElementById('g-current').value;
  const target = document.getElementById('g-target').value;
  const deadline = document.getElementById('g-deadline').value;
  if (!name || current === '' || target === ''){ showToast('Fill required fields'); return; }

  await DB.put('goals', {
    id: uuid(), name, current: Number(current), startValue: Number(current),
    target: Number(target), deadline: deadline || null
  });
  closeGoalModal();
  await loadGoals();
}

/* ---------- Update progress modal ---------- */
let updatingGoalId = null;
function openUpdateModal(id, goals){
  updatingGoalId = id;
  const g = goals.find(x => x.id === id);
  document.getElementById('u-current').value = g ? g.current : '';
  document.getElementById('update-modal').classList.add('open');
}
function closeUpdateModal(){
  document.getElementById('update-modal').classList.remove('open');
  updatingGoalId = null;
}
async function saveUpdate(){
  const val = document.getElementById('u-current').value;
  if (val === ''){ showToast('Enter a value'); return; }
  const g = await DB.get('goals', updatingGoalId);
  if (g){ g.current = Number(val); await DB.put('goals', g); }
  closeUpdateModal();
  await loadGoals();
}

document.addEventListener('DOMContentLoaded', async () => {
  renderShell('Goals');
  document.getElementById('fab-add').innerHTML = ICONS.plus;
  document.getElementById('goal-modal-close').innerHTML = ICONS.close;
  document.getElementById('update-modal-close').innerHTML = ICONS.close;
  await loadGoals();

  document.getElementById('fab-add').addEventListener('click', openGoalModal);
  document.getElementById('goal-modal-close').addEventListener('click', closeGoalModal);
  document.getElementById('goal-modal-overlay-bg').addEventListener('click', closeGoalModal);
  document.getElementById('goal-save-btn').addEventListener('click', saveGoal);

  document.getElementById('update-modal-close').addEventListener('click', closeUpdateModal);
  document.getElementById('update-modal-overlay-bg').addEventListener('click', closeUpdateModal);
  document.getElementById('update-save-btn').addEventListener('click', saveUpdate);
});
