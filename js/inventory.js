/* ==========================================================================
   inventory.js — Inventory Reminder (inventory.html)
   NOTE: This is a stock-level reminder only — no deduction logic.
   ========================================================================== */

let editingItemId = null;

async function loadInventory(){
  const items = await DB.getAll('inventory');
  items.sort((a,b) => (Number(a.qty) - Number(a.threshold)) - (Number(b.qty) - Number(b.threshold)));
  renderInventory(items);
}

function renderInventory(items){
  const host = document.getElementById('inventory-list');
  if (!items.length){
    host.innerHTML = `<div class="empty-state">${ICONS.box}<div>No items yet. Tap + to add something to watch.</div></div>`;
    return;
  }

  host.innerHTML = items.map(i => {
    const low = Number(i.qty) <= Number(i.threshold);
    return `
    <div class="card" data-id="${i.id}">
      <div class="flex items-center justify-between">
        <div>
          <div class="row-title">${escapeHtml4(i.name)}</div>
          <div class="row-sub">${i.qty} ${i.unit} · threshold ${i.threshold} ${i.unit}</div>
        </div>
        ${low ? `<span class="badge badge-red">⚠ Low</span>` : `<span class="badge badge-green">OK</span>`}
      </div>
      <div class="flex mt-14" style="gap:8px;">
        <button class="btn btn-secondary btn-sm" data-edit="${i.id}">Edit</button>
        <button class="btn btn-secondary btn-sm" data-dec="${i.id}">− Use One</button>
        <button class="task-del" data-del="${i.id}" style="margin-left:auto;">${ICONS.trash}</button>
      </div>
    </div>
  `; }).join('');

  host.querySelectorAll('[data-del]').forEach(btn => btn.addEventListener('click', async () => {
    if (!confirm('Delete this item?')) return;
    await DB.delete('inventory', btn.dataset.del);
    await loadInventory();
  }));
  host.querySelectorAll('[data-edit]').forEach(btn => btn.addEventListener('click', () => openItemModal(btn.dataset.edit)));
  host.querySelectorAll('[data-dec]').forEach(btn => btn.addEventListener('click', async () => {
    const item = await DB.get('inventory', btn.dataset.dec);
    if (item && Number(item.qty) > 0){
      item.qty = Number(item.qty) - 1;
      await DB.put('inventory', item);
      await loadInventory();
    }
  }));
}

function escapeHtml4(str){
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

function openItemModal(id = null){
  editingItemId = id;
  const title = document.getElementById('item-modal-title');
  if (id){
    title.textContent = 'Edit Item';
    DB.get('inventory', id).then(item => {
      if (!item) return;
      document.getElementById('i-name').value = item.name;
      document.getElementById('i-qty').value = item.qty;
      document.getElementById('i-unit').value = item.unit;
      document.getElementById('i-threshold').value = item.threshold;
    });
  } else {
    title.textContent = 'New Item';
    document.getElementById('i-name').value = '';
    document.getElementById('i-qty').value = '';
    document.getElementById('i-unit').value = 'pcs';
    document.getElementById('i-threshold').value = '';
  }
  document.getElementById('item-modal').classList.add('open');
}
function closeItemModal(){
  document.getElementById('item-modal').classList.remove('open');
  editingItemId = null;
}
async function saveItem(){
  const name = document.getElementById('i-name').value.trim();
  const qty = document.getElementById('i-qty').value;
  const unit = document.getElementById('i-unit').value.trim() || 'pcs';
  const threshold = document.getElementById('i-threshold').value;
  if (!name || qty === '' || threshold === ''){ showToast('Fill all fields'); return; }

  if (editingItemId){
    const item = await DB.get('inventory', editingItemId);
    if (item){ Object.assign(item, { name, qty: Number(qty), unit, threshold: Number(threshold) }); await DB.put('inventory', item); }
  } else {
    await DB.put('inventory', { id: uuid(), name, qty: Number(qty), unit, threshold: Number(threshold) });
  }
  closeItemModal();
  await loadInventory();
}

document.addEventListener('DOMContentLoaded', async () => {
  renderShell('Inventory Reminder');
  document.getElementById('fab-add').innerHTML = ICONS.plus;
  document.getElementById('item-modal-close').innerHTML = ICONS.close;
  await loadInventory();

  document.getElementById('fab-add').addEventListener('click', () => openItemModal());
  document.getElementById('item-modal-close').addEventListener('click', closeItemModal);
  document.getElementById('item-modal-overlay-bg').addEventListener('click', closeItemModal);
  document.getElementById('item-save-btn').addEventListener('click', saveItem);
});
