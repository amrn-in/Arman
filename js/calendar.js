/* ==========================================================================
   calendar.js — Calendar History (calendar.html)
   ========================================================================== */

let viewYear, viewMonth; // 0-indexed month

function currentStreak(historyMap){
  // Today's checklist is still in progress. Count consecutive fully-complete
  // *finished* days, regardless of the month currently displayed.
  const cursor = new Date();
  cursor.setHours(12, 0, 0, 0);
  cursor.setDate(cursor.getDate() - 1);

  let streak = 0;
  while (historyMap[todayKey(cursor)]?.pct === 100){
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

async function loadCalendar(){
  const now = new Date();
  viewYear = now.getFullYear();
  viewMonth = now.getMonth();
  await renderCalendar();
}

async function renderCalendar(){
  document.getElementById('cal-month-label').textContent =
    new Date(viewYear, viewMonth, 1).toLocaleDateString(undefined, { month: 'long', year: 'numeric' });

  const [history, workouts, metrics, water] = await Promise.all([
    DB.getAll('checklistHistory'),
    DB.getAll('workout'),
    DB.getAll('metrics'),
    DB.getAll('water')
  ]);
  const historyMap = Object.fromEntries(history.map(h => [h.date, h]));

  const firstDay = new Date(viewYear, viewMonth, 1);
  const startOffset = firstDay.getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  const dowRow = ['S','M','T','W','T','F','S'].map(d => `<div class="cal-dow">${d}</div>`).join('');

  let cells = '';
  for (let i = 0; i < startOffset; i++) cells += `<div class="cal-day empty"></div>`;

  const todayStr = todayKey();

  for (let d = 1; d <= daysInMonth; d++){
    const dateStr = `${viewYear}-${String(viewMonth+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
    const h = historyMap[dateStr];
    let cls = '';
    if (dateStr === todayStr) cls += ' today';
    if (h){
      if (h.pct === 100) cls += ' complete';
      else if (h.pct > 0) cls += ' partial';
    }
    cells += `<div class="cal-day${cls}" data-date="${dateStr}">${d}</div>`;
  }

  document.getElementById('cal-grid').innerHTML = dowRow + cells;
  document.getElementById('streak-count').textContent = currentStreak(historyMap);

  document.querySelectorAll('.cal-day[data-date]').forEach(el => {
    el.addEventListener('click', () => showDayDetail(el.dataset.date, historyMap, workouts, metrics, water));
  });
}

function showDayDetail(dateStr, historyMap, workouts, metrics, water){
  const h = historyMap[dateStr];
  const w = workouts.find(x => x.date === dateStr);
  const m = metrics.find(x => x.date === dateStr);
  const wt = water.find(x => x.date === dateStr);

  const host = document.getElementById('day-detail');
  host.innerHTML = `
    <div class="card mt-14">
      <div class="row-title">${dateStr}</div>
      <div class="row-sub mt-8">Checklist: ${h ? h.pct + '% (' + h.tasks.filter(t=>t.done).length + '/' + h.tasks.length + ')' : 'No data'}</div>
      <div class="row-sub">Workout: ${w ? w.exercises.length + ' exercises logged' : 'No entry'}</div>
      <div class="row-sub">Weight: ${m && m.weight != null ? m.weight + ' kg' : 'No entry'}</div>
      <div class="row-sub">Water: ${wt ? wt.litres + 'L / ' + wt.goal + 'L' : 'No entry'}</div>
    </div>
  `;
  host.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

document.addEventListener('DOMContentLoaded', async () => {
  renderShell('Calendar History');
  document.getElementById('cal-prev').innerHTML = ICONS.chevronLeft;
  document.getElementById('cal-next').innerHTML = ICONS.chevronRight;
  await loadCalendar();

  document.getElementById('cal-prev').addEventListener('click', async () => {
    viewMonth--; if (viewMonth < 0){ viewMonth = 11; viewYear--; }
    document.getElementById('day-detail').innerHTML = '';
    await renderCalendar();
  });
  document.getElementById('cal-next').addEventListener('click', async () => {
    viewMonth++; if (viewMonth > 11){ viewMonth = 0; viewYear++; }
    document.getElementById('day-detail').innerHTML = '';
    await renderCalendar();
  });
});
