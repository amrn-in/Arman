/* ==========================================================================
   workout.js — Workout Tracker (workout.html)
   ========================================================================== */

let currentSessionDate = todayKey();
let draftExercises = [];

function exerciseVolume(ex){
  return (Number(ex.sets) || 0) * (Number(ex.reps) || 0) * (Number(ex.weight) || 0);
}

async function loadWorkoutPage(){
  document.getElementById('session-date').value = currentSessionDate;
  await loadSession(currentSessionDate);
  await renderTrends();
}

async function loadSession(date){
  const session = await DB.get('workout', date);
  draftExercises = session ? [...session.exercises] : [];
  renderExerciseList();
  renderSessionSummary();
}

function renderExerciseList(){
  const host = document.getElementById('exercise-list');
  if (!draftExercises.length){
    host.innerHTML = `<div class="empty-state">${ICONS.dumbbell}<div>No exercises logged for this date.</div></div>`;
    return;
  }
  host.innerHTML = draftExercises.map((ex, i) => `
    <div class="row" data-idx="${i}">
      <div>
        <div class="row-title">${escapeHtml2(ex.name)}</div>
        <div class="row-sub">${ex.sets} sets × ${ex.reps} reps × ${ex.weight} kg — Vol: ${exerciseVolume(ex)}</div>
      </div>
      <button class="task-del" data-del="${i}">${ICONS.trash}</button>
    </div>
  `).join('');

  host.querySelectorAll('[data-del]').forEach(btn => {
    btn.addEventListener('click', async () => {
      draftExercises.splice(Number(btn.dataset.del), 1);
      await persistSession();
      renderExerciseList();
      renderSessionSummary();
      await renderTrends();
    });
  });
}

function renderSessionSummary(){
  const totalSets = draftExercises.reduce((s,e) => s + (Number(e.sets)||0), 0);
  const totalVolume = draftExercises.reduce((s,e) => s + exerciseVolume(e), 0);
  document.getElementById('summary-exercises').textContent = draftExercises.length;
  document.getElementById('summary-sets').textContent = totalSets;
  document.getElementById('summary-volume').textContent = totalVolume.toLocaleString();
}

async function persistSession(){
  if (draftExercises.length){
    await DB.put('workout', { id: currentSessionDate, date: currentSessionDate, exercises: draftExercises });
  } else {
    await DB.delete('workout', currentSessionDate);
  }
}

function escapeHtml2(str){
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

/* ---------- Add exercise modal ---------- */
function openExerciseModal(){
  document.getElementById('ex-name').value = '';
  document.getElementById('ex-sets').value = '';
  document.getElementById('ex-reps').value = '';
  document.getElementById('ex-weight').value = '';
  document.getElementById('exercise-modal').classList.add('open');
}
function closeExerciseModal(){
  document.getElementById('exercise-modal').classList.remove('open');
}
async function saveExercise(){
  const name = document.getElementById('ex-name').value.trim();
  const sets = document.getElementById('ex-sets').value;
  const reps = document.getElementById('ex-reps').value;
  const weight = document.getElementById('ex-weight').value;
  if (!name || !sets || !reps || !weight){ showToast('Fill all fields'); return; }

  draftExercises.push({ name, sets: Number(sets), reps: Number(reps), weight: Number(weight) });
  await persistSession();
  closeExerciseModal();
  renderExerciseList();
  renderSessionSummary();
  await renderTrends();
}

/* ---------- Trends ---------- */
async function renderTrends(){
  const all = await DB.getAll('workout');
  all.sort((a,b) => a.date.localeCompare(b.date));

  const withVolume = all.map(s => ({
    date: s.date,
    volume: s.exercises.reduce((sum, e) => sum + exerciseVolume(e), 0)
  }));

  const last7 = withVolume.slice(-7);
  drawLineChart(
    document.getElementById('weekly-chart'),
    last7.map(d => d.volume),
    last7.map(d => d.date.slice(5)),
    'var(--accent)'
  );

  // Monthly: group by month, sum volume
  const byMonth = {};
  withVolume.forEach(d => {
    const m = d.date.slice(0,7);
    byMonth[m] = (byMonth[m] || 0) + d.volume;
  });
  const months = Object.keys(byMonth).sort().slice(-6);
  drawLineChart(
    document.getElementById('monthly-chart'),
    months.map(m => byMonth[m]),
    months,
    'var(--blue)'
  );
}

document.addEventListener('DOMContentLoaded', async () => {
  renderShell('Workout Tracker');
  document.getElementById('fab-add').innerHTML = ICONS.plus;
  document.getElementById('exercise-modal-close').innerHTML = ICONS.close;
  await loadWorkoutPage();

  document.getElementById('session-date').addEventListener('change', async (e) => {
    currentSessionDate = e.target.value;
    await loadSession(currentSessionDate);
  });

  document.getElementById('fab-add').addEventListener('click', openExerciseModal);
  document.getElementById('exercise-modal-close').addEventListener('click', closeExerciseModal);
  document.getElementById('exercise-modal-overlay-bg').addEventListener('click', closeExerciseModal);
  document.getElementById('exercise-save-btn').addEventListener('click', saveExercise);
});
