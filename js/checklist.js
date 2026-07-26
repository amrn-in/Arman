/* ==========================================================================
   checklist.js — Daily Checklist (index.html)
   ========================================================================== */

const DEFAULT_TASKS = ['Wake Up', 'Morning Walk', 'Gym Session', 'Drink Water', 'Stretching', 'Sleep On Time'];

let editingTaskId = null;

async function seedDefaultTasksIfEmpty(){
  const existing = await DB.getAll('checklist');
  if (existing.length) return;
  for (const name of DEFAULT_TASKS){
    await DB.put('checklist', { id: uuid(), name, doneToday: false, createdAt: Date.now() });
  }
}

async function loadChecklist(){
  await runDailyRollover();
  await seedDefaultTasksIfEmpty();

  const tasks = await DB.getAll('checklist');
  tasks.sort((a, b) => a.createdAt - b.createdAt);

  renderHero(tasks);
  renderTaskList(tasks);
}

function renderHero(tasks){
  const doneCount = tasks.filter(t => t.doneToday).length;
  const pct = tasks.length ? Math.round((doneCount / tasks.length) * 100) : 0;

  document.getElementById('hero-date').textContent = formatFriendlyDate();
  document.getElementById('ring-host').innerHTML = ringSVG(pct, 96, 10);
  document.getElementById('completion-text').textContent =
    tasks.length ? `${doneCount} of ${tasks.length} tasks done` : 'Add your first task';
}

function renderTaskList(tasks){
  const list = document.getElementById('task-list');

  if (!tasks.length){
    list.innerHTML = `
      <li class="empty-state" style="list-style:none;">
        ${ICONS.check}
        <div>No tasks yet. Tap + to add your first daily task.</div>
      </li>`;
    return;
  }

  list.innerHTML = tasks.map(t => `
    <li class="task-item ${t.doneToday ? 'done' : ''}" data-id="${t.id}">
      <div class="task-check ${t.doneToday ? 'checked' : ''}" data-action="toggle">${ICONS.check}</div>
      <div class="task-name" data-action="edit">${escapeHtml(t.name)}</div>
      <button class="task-del" data-action="delete" aria-label="Delete">${ICONS.trash}</button>
    </li>
  `).join('');

  list.querySelectorAll('.task-item').forEach(item => {
    const id = item.dataset.id;
    item.querySelector('[data-action="toggle"]').addEventListener('click', () => toggleTask(id));
    item.querySelector('[data-action="edit"]').addEventListener('click', () => openTaskModal(id));
    item.querySelector('[data-action="delete"]').addEventListener('click', () => deleteTask(id));
  });
}

async function toggleTask(id){
  const task = await DB.get('checklist', id);
  if (!task) return;
  task.doneToday = !task.doneToday;
  await DB.put('checklist', task);
  await loadChecklist();
}

async function deleteTask(id){
  if (!confirm('Delete this task?')) return;
  await DB.delete('checklist', id);
  await loadChecklist();
}

function escapeHtml(str){
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

/* ---------- Add / Edit modal ---------- */
function openTaskModal(id = null){
  editingTaskId = id;
  const overlay = document.getElementById('task-modal');
  const input = document.getElementById('task-name-input');
  const title = document.getElementById('task-modal-title');

  if (id){
    title.textContent = 'Edit Task';
    DB.get('checklist', id).then(t => { input.value = t ? t.name : ''; });
  } else {
    title.textContent = 'New Task';
    input.value = '';
  }
  overlay.classList.add('open');
  setTimeout(() => input.focus(), 250);
}

function closeTaskModal(){
  document.getElementById('task-modal').classList.remove('open');
  editingTaskId = null;
}

async function saveTaskModal(){
  const input = document.getElementById('task-name-input');
  const name = input.value.trim();
  if (!name) { showToast('Enter a task name'); return; }

  if (editingTaskId){
    const task = await DB.get('checklist', editingTaskId);
    if (task){ task.name = name; await DB.put('checklist', task); }
  } else {
    await DB.put('checklist', { id: uuid(), name, doneToday: false, createdAt: Date.now() });
  }
  closeTaskModal();
  await loadChecklist();
}

/* ---------- Init ---------- */
document.addEventListener('DOMContentLoaded', async () => {
  renderShell('Hell, Yeah!');
  document.getElementById('fab-add').innerHTML = ICONS.plus;
  document.getElementById('task-modal-close').innerHTML = ICONS.close;
  await loadChecklist();

  document.getElementById('fab-add').addEventListener('click', () => openTaskModal());
  document.getElementById('task-modal-close').addEventListener('click', closeTaskModal);
  document.getElementById('task-modal-overlay-bg').addEventListener('click', closeTaskModal);
  document.getElementById('task-save-btn').addEventListener('click', saveTaskModal);
  document.getElementById('theme-toggle-quick')?.addEventListener('click', toggleTheme);
});
