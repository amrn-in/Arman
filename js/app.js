/* ==========================================================================
   app.js — shared shell: theme, header, nav drawer, tab bar, utilities
   Loaded on every page BEFORE the page-specific script.
   ========================================================================== */

const ICONS = {
  menu: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/></svg>`,
  close: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/></svg>`,
  check: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
  trash: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>`,
  plus: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
  home: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9.5 12 3l9 6.5V21a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/></svg>`,
  grid: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>`,
  dumbbell: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6.5 6.5 11 11M21 21l-1.5-1.5M3 3l1.5 1.5M18.5 2.5l3 3-2 2-3-3zM2.5 18.5l3 3 2-2-3-3zM8.5 8.5l7 7"/></svg>`,
  ruler: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21.3 8.7 15.3 2.7a1 1 0 0 0-1.4 0L2.7 13.9a1 1 0 0 0 0 1.4l6 6a1 1 0 0 0 1.4 0L21.3 10.1a1 1 0 0 0 0-1.4Z"/><path d="m7.5 10.5 2 2M10.5 7.5l2 2M13.5 4.5l2 2"/></svg>`,
  target: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/></svg>`,
  calendar: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>`,
  box: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21 8-9-5-9 5 9 5 9-5Z"/><path d="M3 8v8l9 5 9-5V8"/><path d="M12 13v8"/></svg>`,
  settings: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.6 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.6a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"/></svg>`,
  chevronLeft: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>`,
  chevronRight: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>`,
  download: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`,
  upload: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>`
};

const NAV_ITEMS = [
  { href: 'dashboard.html', label: 'Dashboard', icon: 'grid' },
  { href: 'index.html', label: 'Checklist', icon: 'home' },
  { href: 'workout.html', label: 'Workout Tracker', icon: 'dumbbell' },
  { href: 'metrics.html', label: 'Body Metrics', icon: 'ruler' },
  { href: 'goals.html', label: 'Goals', icon: 'target' },
  { href: 'calendar.html', label: 'Calendar History', icon: 'calendar' },
  { href: 'inventory.html', label: 'Inventory Reminder', icon: 'box' },
  { href: 'settings.html', label: 'Settings', icon: 'settings' }
];

const TAB_ITEMS = ['index.html', 'dashboard.html', 'workout.html', 'metrics.html', 'goals.html'];
const TAB_LABELS = { 'index.html': 'Today', 'dashboard.html': 'Dashboard', 'workout.html': 'Workout', 'metrics.html': 'Metrics', 'goals.html': 'Goals' };
const TAB_ICONS = { 'index.html': 'home', 'dashboard.html': 'grid', 'workout.html': 'dumbbell', 'metrics.html': 'ruler', 'goals.html': 'target' };

function currentPage(){
  const p = location.pathname.split('/').pop();
  return p === '' ? 'index.html' : p;
}

/* ---------- Theme ---------- */
function initTheme(){
  const saved = localStorage.getItem('hy-theme');
  const theme = saved || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  document.documentElement.setAttribute('data-theme', theme);
}
function setTheme(theme){
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('hy-theme', theme);
}
function toggleTheme(){
  const cur = document.documentElement.getAttribute('data-theme');
  setTheme(cur === 'dark' ? 'light' : 'dark');
}

/* ---------- Shell rendering ---------- */
function renderShell(pageTitle){
  const page = currentPage();

  // Header
  const header = document.getElementById('app-header');
  if (header){
    header.innerHTML = `
      <div class="app-brand">
        <img class="app-logo" src="image/logo.png" alt="">
        <span class="app-name">Hell, Yeah!</span>
      </div>
      <button class="icon-btn" id="menu-btn" aria-label="Menu">${ICONS.menu}</button>
    `;
  }

  // Nav drawer
  const drawerHost = document.getElementById('nav-host');
  if (drawerHost){
    drawerHost.innerHTML = `
      <div class="nav-overlay" id="nav-overlay"></div>
      <nav class="nav-drawer" id="nav-drawer">
        <div class="flex items-center justify-between" style="padding:0 8px 8px;">
          <div class="app-title" style="font-size:19px;">Menu</div>
          <button class="icon-btn" id="nav-close">${ICONS.close}</button>
        </div>
        <h2>Navigate</h2>
        <ul class="nav-list">
          ${NAV_ITEMS.map(i => `<li><a href="${i.href}" class="${page === i.href ? 'active' : ''}">${ICONS[i.icon]}<span>${i.label}</span></a></li>`).join('')}
        </ul>
      </nav>
    `;
    const overlay = document.getElementById('nav-overlay');
    const drawer = document.getElementById('nav-drawer');
    const open = () => { overlay.classList.add('open'); drawer.classList.add('open'); };
    const close = () => { overlay.classList.remove('open'); drawer.classList.remove('open'); };
    document.getElementById('menu-btn')?.addEventListener('click', open);
    document.getElementById('nav-close')?.addEventListener('click', close);
    overlay.addEventListener('click', close);
  }

  // Tab bar
  const tabHost = document.getElementById('tab-host');
  if (tabHost){
    tabHost.innerHTML = `
      <nav class="tabbar">
        ${TAB_ITEMS.map(href => `
          <a class="tab-item ${page === href ? 'active' : ''}" href="${href}">
            ${ICONS[TAB_ICONS[href]]}
            <span>${TAB_LABELS[href]}</span>
          </a>`).join('')}
      </nav>
    `;
  }
}

/* ---------- Toast ---------- */
let toastTimer;
function showToast(msg){
  let el = document.getElementById('toast');
  if (!el){
    el = document.createElement('div');
    el.id = 'toast';
    el.className = 'toast';
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
}

/* ---------- Date helpers ---------- */
function todayKey(d = new Date()){
  const y = d.getFullYear(), m = String(d.getMonth()+1).padStart(2,'0'), day = String(d.getDate()).padStart(2,'0');
  return `${y}-${m}-${day}`;
}
function formatFriendlyDate(d = new Date()){
  return d.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
}
function uuid(){
  return 'id-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2,9);
}

/* ---------- Progress ring SVG ---------- */
function ringSVG(pct, size = 110, stroke = 12, color = 'var(--accent)'){
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c - (Math.min(Math.max(pct,0),100) / 100) * c;
  return `
    <div class="ring-wrap" style="width:${size}px;height:${size}px;">
      <svg width="${size}" height="${size}">
        <circle class="ring-bg" cx="${size/2}" cy="${size/2}" r="${r}" stroke-width="${stroke}"></circle>
        <circle class="ring-fg" cx="${size/2}" cy="${size/2}" r="${r}" stroke-width="${stroke}" stroke="${color}"
          stroke-dasharray="${c}" stroke-dashoffset="${offset}"></circle>
      </svg>
      <div class="ring-label">
        <span class="num">${Math.round(pct)}%</span>
      </div>
    </div>
  `;
}

/* ---------- Lightweight canvas line chart (no external libs) ---------- */
function drawLineChart(canvas, values, labels = [], color = 'var(--accent)'){
  if (!canvas) return;
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  const w = Math.max(rect.width, 260);
  const h = Math.max(rect.height, 140);
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, w, h);

  if (!values.length){
    ctx.fillStyle = getCSSVar('--text-tertiary');
    ctx.font = '13px -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('No data yet', w / 2, h / 2);
    return;
  }

  const padding = { top: 16, right: 12, bottom: 22, left: 12 };
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = (max - min) || 1;
  const stepX = (w - padding.left - padding.right) / Math.max(values.length - 1, 1);

  const pointAt = (i, v) => {
    const x = padding.left + i * stepX;
    const y = padding.top + (1 - (v - min) / range) * (h - padding.top - padding.bottom);
    return [x, y];
  };

  // Gradient fill under line
  const resolvedColor = resolveColor(color);
  const grad = ctx.createLinearGradient(0, padding.top, 0, h - padding.bottom);
  grad.addColorStop(0, hexToRgba(resolvedColor, 0.25));
  grad.addColorStop(1, hexToRgba(resolvedColor, 0.02));

  ctx.beginPath();
  values.forEach((v, i) => {
    const [x, y] = pointAt(i, v);
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  });
  ctx.lineTo(padding.left + (values.length - 1) * stepX, h - padding.bottom);
  ctx.lineTo(padding.left, h - padding.bottom);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();

  // Line
  ctx.beginPath();
  values.forEach((v, i) => {
    const [x, y] = pointAt(i, v);
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  });
  ctx.strokeStyle = resolvedColor;
  ctx.lineWidth = 2.5;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.stroke();

  // Dots
  values.forEach((v, i) => {
    const [x, y] = pointAt(i, v);
    ctx.beginPath();
    ctx.arc(x, y, 3, 0, Math.PI * 2);
    ctx.fillStyle = resolvedColor;
    ctx.fill();
  });

  // Labels (sparse — first, middle, last)
  if (labels.length){
    ctx.fillStyle = getCSSVar('--text-tertiary');
    ctx.font = '10px -apple-system, sans-serif';
    ctx.textAlign = 'center';
    const idxs = [0, Math.floor(labels.length / 2), labels.length - 1];
    [...new Set(idxs)].forEach(i => {
      const [x] = pointAt(i, values[i]);
      ctx.fillText(labels[i], x, h - 6);
    });
  }
}

function getCSSVar(name){
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || '#999';
}
function resolveColor(c){
  if (c.startsWith('var(')){
    return getCSSVar(c.slice(4, -1));
  }
  return c;
}
function hexToRgba(hex, alpha){
  hex = hex.replace('#','');
  if (hex.length === 3) hex = hex.split('').map(c => c+c).join('');
  const r = parseInt(hex.substring(0,2),16), g = parseInt(hex.substring(2,4),16), b = parseInt(hex.substring(4,6),16);
  if (isNaN(r)) return `rgba(255,159,10,${alpha})`;
  return `rgba(${r},${g},${b},${alpha})`;
}

/* ---------- Register service worker ---------- */
function registerSW(){
  if ('serviceWorker' in navigator){
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('service-worker.js').catch(() => {});
    });
  }
}

/* ---------- Boot ---------- */
initTheme();
document.addEventListener('DOMContentLoaded', registerSW);
