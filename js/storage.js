/* ==========================================================================
   storage.js — reusable IndexedDB helper
   All modules (checklist, workout, metrics, goals, water, inventory,
   settings, history) read/write through this single API.
   ========================================================================== */

const DB_NAME = 'hellyeah-db';
const DB_VERSION = 2;

// Object stores: name -> keyPath
const STORES = {
  checklist:        { keyPath: 'id' },   // active daily task templates {id, name, createdAt}
  checklistHistory:  { keyPath: 'date' }, // {date, tasks:[{id,name,done}], pct}
  workout:          { keyPath: 'id' },   // {id, date, exercises:[{name,sets,reps,weight}]}
  metrics:          { keyPath: 'id' },   // {id, date, weight, bodyFat, chest, waist, shoulders, arms, thighs, neck}
  goals:            { keyPath: 'id' },   // {id, name, type, current, target, deadline}
  water:            { keyPath: 'date' }, // {date, litres, goal}
  steps:            { keyPath: 'date' },
  inventory:        { keyPath: 'id' },   // {id, name, qty, unit, threshold}
  settings:         { keyPath: 'key' },  // {key, value}
};

let _dbPromise = null;

function openDB(){
  if (_dbPromise) return _dbPromise;
  _dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = (e) => {
      const db = e.target.result;
      Object.entries(STORES).forEach(([name, cfg]) => {
        if (!db.objectStoreNames.contains(name)){
          db.createObjectStore(name, { keyPath: cfg.keyPath });
        }
      });
    };
    req.onsuccess = (e) => resolve(e.target.result);
    req.onerror = (e) => reject(e.target.error);
  });
  return _dbPromise;
}

const DB = {
  /** Get single record by key */
  async get(store, key){
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(store, 'readonly');
      const req = tx.objectStore(store).get(key);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
  },

  /** Get all records in a store */
  async getAll(store){
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(store, 'readonly');
      const req = tx.objectStore(store).getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
  },

  /** Insert or update a record (record must contain the store's keyPath field) */
  async put(store, record){
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(store, 'readwrite');
      tx.objectStore(store).put(record);
      tx.oncomplete = () => resolve(record);
      tx.onerror = () => reject(tx.error);
    });
  },

  /** Delete a record by key */
  async delete(store, key){
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(store, 'readwrite');
      tx.objectStore(store).delete(key);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    });
  },

  /** Clear all records in one store */
  async clear(store){
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(store, 'readwrite');
      tx.objectStore(store).clear();
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    });
  },

  /** Clear every store — full reset */
  async clearAll(){
    for (const name of Object.keys(STORES)) await this.clear(name);
    return true;
  },

  /** Export the entire DB as a single JSON object */
  async exportAll(){
    const out = {};
    for (const name of Object.keys(STORES)) out[name] = await this.getAll(name);
    out.__exportedAt = new Date().toISOString();
    out.__version = DB_VERSION;
    return out;
  },

  /** Restore a previously exported JSON object, replacing all app data. */
  async importAll(data){
    if (!data || typeof data !== 'object') throw new Error('Invalid backup');
    const storeNames = Object.keys(STORES);
    for (const name of storeNames){
      if (data[name] !== undefined && !Array.isArray(data[name])){
        throw new Error(`Invalid ${name} data`);
      }
    }

    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeNames, 'readwrite');
      storeNames.forEach(name => {
        const store = tx.objectStore(name);
        store.clear();
        (data[name] || []).forEach(record => store.put(record));
      });
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error || new Error('Import failed'));
      tx.onabort = () => reject(tx.error || new Error('Import failed'));
    });
  }
};

/* ---------- Daily rollover: reset checklist + snapshot yesterday ---------- */
async function runDailyRollover(){
  const key = 'lastRolloverDate';
  const last = await DB.get('settings', key);
  const today = todayKey();

  if (last && last.value === today) return; // already rolled over today

  // Snapshot previous day's checklist completion into history if we have a
  // record of what "yesterday" was and tasks exist.
  const tasks = await DB.getAll('checklist');
  if (last && last.value && tasks.length){
    const doneCount = tasks.filter(t => t.doneToday).length;
    const pct = tasks.length ? Math.round((doneCount / tasks.length) * 100) : 0;
    await DB.put('checklistHistory', {
      date: last.value,
      tasks: tasks.map(t => ({ id: t.id, name: t.name, done: !!t.doneToday })),
      pct
    });
  }

  // Reset all checkboxes for the new day
  for (const t of tasks){
    t.doneToday = false;
    await DB.put('checklist', t);
  }

  await DB.put('settings', { key, value: today });
}
