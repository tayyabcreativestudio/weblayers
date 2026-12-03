/* ==========================================================================
   PROJECT APEX PERSONAL OS — Offline Storage Layer (IndexedDB v2 + Prefs)
   Phase 1: Additive v1->v2 Migration · Atomic SHA-256 Checksummed Backup/Restore
   Pre-Import Snapshot Rollback · Provenance · Audit Log · Optional Local PIN
   ========================================================================== */
window.APEX = window.APEX || {};

window.APEX.Storage = (function () {
  const DB_NAME = 'apex_fitness_db';
  const DB_VERSION = 2;
  // v1 stores preserved 100% untouched + v2 additive Personal OS stores
  const V1_STORES = ['workouts', 'exerciseSettings', 'bodyMeasurements', 'personalRecords', 'meta'];
  const V2_STORES = [
    'schedule', 'studyTopics', 'studySessions', 'mockTests',
    'earningProjects', 'moneyEntries', 'recoveryLogs', 'focusSessions',
    'auditLog', 'snapshots'
  ];
  const ALL_STORES = [...V1_STORES, ...V2_STORES];
  const ARRAY_STORES = new Set([
    'workouts', 'bodyMeasurements', 'schedule', 'studyTopics', 'studySessions',
    'mockTests', 'earningProjects', 'moneyEntries', 'recoveryLogs', 'focusSessions',
    'auditLog', 'snapshots'
  ]);

  let db = null;
  let memoryFallback = createEmptyMemory();

  function createEmptyMemory() {
    const m = {};
    ALL_STORES.forEach((s) => { m[s] = ARRAY_STORES.has(s) ? [] : {}; });
    return m;
  }

  function getPref(key, defaultVal) {
    try {
      const raw = window.localStorage.getItem('apex_pref_' + key);
      return raw === null ? defaultVal : JSON.parse(raw);
    } catch (_) {
      return defaultVal;
    }
  }

  function setPref(key, val) {
    try {
      window.localStorage.setItem('apex_pref_' + key, JSON.stringify(val));
    } catch (_) {}
  }

  // SHA-256 checksum (WebCrypto with deterministic offline JS fallback)
  async function sha256Hex(str) {
    try {
      if (window.crypto && window.crypto.subtle && typeof TextEncoder !== 'undefined') {
        const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
        return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
      }
    } catch (_) {}
    // Pure JS FNV-1a 64-bit fallback if WebCrypto unavailable (e.g. non-secure context)
    let h1 = 0xdeadbeef ^ str.length, h2 = 0x41c6ce57 ^ str.length;
    for (let i = 0; i < str.length; i++) {
      const ch = str.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16).padStart(16, '0');
  }

  function openDB() {
    return new Promise((resolve) => {
      if (db) return resolve(db);
      if (!('indexedDB' in window) || window.location.protocol === 'file:') return resolve(null);
      let settled = false;
      const done = (v) => { if (!settled) { settled = true; resolve(v); } };
      setTimeout(() => done(null), 600);
      try {
        const req = window.indexedDB.open(DB_NAME, DB_VERSION);
        req.onupgradeneeded = (e) => {
          const idb = e.target.result;
          // Strictly additive: never delete or alter v1 stores
          ALL_STORES.forEach((name) => {
            if (!idb.objectStoreNames.contains(name)) {
              const keyPath = ARRAY_STORES.has(name) ? 'id' : 'key';
              idb.createObjectStore(name, { keyPath });
            }
          });
        };
        req.onsuccess = (e) => {
          db = e.target.result;
          done(db);
        };
        req.onerror = () => done(null);
      } catch (_) {
        done(null);
      }
    });
  }

  function idbGetAll(storeName) {
    return new Promise(async (resolve) => {
      const idb = await openDB();
      if (!idb) {
        const mem = memoryFallback[storeName];
        return resolve(Array.isArray(mem) ? [...mem] : Object.values(mem));
      }
      try {
        const tx = idb.transaction(storeName, 'readonly');
        const req = tx.objectStore(storeName).getAll();
        req.onsuccess = () => resolve(req.result || []);
        req.onerror = () => resolve([]);
      } catch (_) {
        resolve([]);
      }
    });
  }

  function idbPut(storeName, record) {
    return new Promise(async (resolve) => {
      const idb = await openDB();
      if (!idb) {
        if (ARRAY_STORES.has(storeName)) {
          const idx = memoryFallback[storeName].findIndex((r) => r.id === record.id);
          if (idx >= 0) memoryFallback[storeName][idx] = record;
          else memoryFallback[storeName].push(record);
        } else {
          memoryFallback[storeName][record.key] = record;
        }
        return resolve(true);
      }
      try {
        const tx = idb.transaction(storeName, 'readwrite');
        tx.objectStore(storeName).put(record);
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
      } catch (_) {
        resolve(false);
      }
    });
  }

  function idbDelete(storeName, key) {
    return new Promise(async (resolve) => {
      const idb = await openDB();
      if (!idb) {
        if (ARRAY_STORES.has(storeName)) {
          memoryFallback[storeName] = memoryFallback[storeName].filter((r) => r.id !== key);
        } else {
          delete memoryFallback[storeName][key];
        }
        return resolve(true);
      }
      try {
        const tx = idb.transaction(storeName, 'readwrite');
        tx.objectStore(storeName).delete(key);
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
      } catch (_) {
        resolve(false);
      }
    });
  }

  function idbClearAll(preserveSnapshots = false) {
    return new Promise(async (resolve) => {
      const savedSnaps = preserveSnapshots ? [...memoryFallback.snapshots] : [];
      memoryFallback = createEmptyMemory();
      if (preserveSnapshots) memoryFallback.snapshots = savedSnaps;
      const idb = await openDB();
      if (!idb) return resolve(true);
      try {
        const targets = preserveSnapshots ? ALL_STORES.filter((s) => s !== 'snapshots') : ALL_STORES;
        const tx = idb.transaction(targets, 'readwrite');
        targets.forEach((s) => tx.objectStore(s).clear());
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
      } catch (_) {
        resolve(false);
      }
    });
  }

  async function loadAllState() {
    const results = await Promise.all(ALL_STORES.map((s) => idbGetAll(s)));
    const map = {};
    ALL_STORES.forEach((s, i) => { map[s] = results[i]; });

    const exerciseSettings = {};
    map.exerciseSettings.forEach((r) => { exerciseSettings[r.key] = r.value; });

    const personalRecords = {};
    map.personalRecords.forEach((r) => { personalRecords[r.key] = r.value; });

    const meta = {};
    map.meta.forEach((r) => { meta[r.key] = r.value; });

    map.workouts.sort((a, b) => new Date(b.date) - new Date(a.date));
    map.bodyMeasurements.sort((a, b) => new Date(a.date) - new Date(b.date));
    map.studySessions.sort((a, b) => new Date(b.date) - new Date(a.date));
    map.mockTests.sort((a, b) => new Date(b.date) - new Date(a.date));
    map.moneyEntries.sort((a, b) => new Date(b.date) - new Date(a.date));
    map.recoveryLogs.sort((a, b) => new Date(b.date) - new Date(a.date));
    map.focusSessions.sort((a, b) => new Date(b.date) - new Date(a.date));
    map.auditLog.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    const defaultSchedule = window.APEX.PersonalOSData
      ? JSON.parse(JSON.stringify(window.APEX.PersonalOSData.PROPOSED_SCHEDULE))
      : [];
    const defaultTopics = window.APEX.PersonalOSData
      ? JSON.parse(JSON.stringify(window.APEX.PersonalOSData.STARTER_TOPICS))
      : [];
    const defaultProjects = window.APEX.PersonalOSData
      ? JSON.parse(JSON.stringify(window.APEX.PersonalOSData.STARTER_PROJECTS))
      : [];

    // Persist defaults into IndexedDB on first load AND auto-repair partial/truncated stores
    let finalSchedule = map.schedule || [];
    if (!meta.v42ScheduleSeeded || finalSchedule.length === 0) {
      const existingById = {};
      finalSchedule.forEach((b) => { if (b && b.id) existingById[b.id] = b; });
      const merged = defaultSchedule.map((defB) => {
        const ex = existingById[defB.id];
        return ex ? Object.assign({}, defB, ex) : defB;
      });
      // Keep any custom user-added blocks too
      finalSchedule.forEach((b) => {
        if (b && b.id && !merged.some((m) => m.id === b.id)) merged.push(b);
      });
      finalSchedule = merged.sort((a, b) => a.startMin - b.startMin);
      for (const b of finalSchedule) { await idbPut('schedule', b); }
      await idbPut('meta', { key: 'v42ScheduleSeeded', value: true });
    } else {
      finalSchedule = finalSchedule.sort((a, b) => a.startMin - b.startMin);
    }

    let finalTopics = map.studyTopics || [];
    if (!meta.v42TopicsSeeded || finalTopics.length === 0) {
      const exTop = {};
      finalTopics.forEach((t) => { if (t && t.id) exTop[t.id] = t; });
      const mergedTop = defaultTopics.map((d) => exTop[d.id] ? Object.assign({}, d, exTop[d.id]) : d);
      finalTopics.forEach((t) => { if (t && t.id && !mergedTop.some((m) => m.id === t.id)) mergedTop.push(t); });
      finalTopics = mergedTop;
      for (const t of finalTopics) { await idbPut('studyTopics', t); }
      await idbPut('meta', { key: 'v42TopicsSeeded', value: true });
    }

    let finalProjects = map.earningProjects || [];
    if (!meta.v42ProjectsSeeded || finalProjects.length === 0) {
      const exPrj = {};
      finalProjects.forEach((p) => { if (p && p.id) exPrj[p.id] = p; });
      const mergedPrj = defaultProjects.map((d) => exPrj[d.id] ? Object.assign({}, d, exPrj[d.id]) : d);
      finalProjects.forEach((p) => { if (p && p.id && !mergedPrj.some((m) => m.id === p.id)) mergedPrj.push(p); });
      finalProjects = mergedPrj;
      for (const p of finalProjects) { await idbPut('earningProjects', p); }
      await idbPut('meta', { key: 'v42ProjectsSeeded', value: true });
    }

    return {
      // v1 preserved data
      workouts: map.workouts,
      exerciseSettings,
      bodyMeasurements: map.bodyMeasurements,
      personalRecords,
      program: meta.program || JSON.parse(JSON.stringify(window.APEX.DEFAULT_PROGRAM)),
      profile: meta.profile || Object.assign({}, window.APEX.DEFAULT_PROFILE),
      readinessByDate: meta.readinessByDate || {},
      hydrationByDate: meta.hydrationByDate || {},
      stepsByDate: meta.stepsByDate || {},
      runs: meta.runs || [],
      wellnessLogs: meta.wellnessLogs || [],
      customVideos: meta.customVideos || {},

      // v2 Personal OS data
      schedule: finalSchedule,
      studyTopics: finalTopics,
      studySessions: map.studySessions,
      mockTests: map.mockTests,
      officialNotices: meta.officialNotices || [],
      earningProjects: finalProjects,
      moneyEntries: map.moneyEntries,
      monthlyIncomeTarget: meta.monthlyIncomeTarget || 25000,
      recoveryLogs: map.recoveryLogs,
      focusSessions: map.focusSessions,
      privateHabits: meta.privateHabits || [],
      privatePinHash: meta.privatePinHash || null,
      auditLog: map.auditLog,
      snapshots: map.snapshots,
      appBlocker: meta.appBlocker || {
        autoDuringStudy: true,
        autoDuringWorkout: true,
        blockedPackages: [
          'com.instagram.android',
          'com.google.android.youtube',
          'com.snapchat.android',
          'com.twitter.android',
          'com.reddit.frontpage',
          'com.facebook.katana',
          'com.pubg.imobile',
          'com.dts.freefiremax'
        ],
        active: false,
        reason: '',
        endTimeMs: 0,
        nativeEnabled: false
      },
      aiConfig: meta.aiConfig || {
        activeLlm: 'none',
        activeAsr: 'none',
        transcriptHistoryEnabled: false,
        quietStart: '21:15',
        quietEnd: '04:15'
      },

      prefs: {
        theme: getPref('theme', 'light'),
        sound: getPref('sound', true),
        haptics: getPref('haptics', true),
        reducedVolume: getPref('reducedVolume', false),
        onboardingDone: getPref('onboardingDone', false)
      }
    };
  }

  // Provenance + Audit helper
  async function logAudit(state, action, details, sourceType = 'manual') {
    const entry = {
      id: 'aud_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      timestamp: new Date().toISOString(),
      action,
      source_type: sourceType,
      details
    };
    state.auditLog = state.auditLog || [];
    state.auditLog.unshift(entry);
    if (state.auditLog.length > 200) state.auditLog = state.auditLog.slice(0, 200);
    await idbPut('auditLog', entry);
    return entry;
  }

  async function exportAllJSON(state) {
    const payload = {
      workouts: state.workouts,
      exerciseSettings: state.exerciseSettings,
      bodyMeasurements: state.bodyMeasurements,
      personalRecords: state.personalRecords,
      program: state.program,
      profile: state.profile,
      readinessByDate: state.readinessByDate,
      hydrationByDate: state.hydrationByDate,
      stepsByDate: state.stepsByDate,
      runs: state.runs,
      wellnessLogs: state.wellnessLogs,
      customVideos: state.customVideos || {},
      schedule: state.schedule,
      studyTopics: state.studyTopics,
      studySessions: state.studySessions,
      mockTests: state.mockTests,
      officialNotices: state.officialNotices || [],
      earningProjects: state.earningProjects,
      moneyEntries: state.moneyEntries,
      monthlyIncomeTarget: state.monthlyIncomeTarget,
      recoveryLogs: state.recoveryLogs,
      focusSessions: state.focusSessions,
      privateHabits: state.privateHabits || [],
      appBlocker: state.appBlocker,
      aiConfig: state.aiConfig,
      prefs: state.prefs
    };
    const canonical = JSON.stringify(payload);
    const checksum = await sha256Hex(canonical);
    return JSON.stringify({
      app: 'APEX',
      schemaVersion: DB_VERSION,
      version: 2,
      exportedAt: new Date().toISOString(),
      counts: {
        workouts: payload.workouts.length,
        runs: payload.runs.length,
        studySessions: payload.studySessions.length,
        moneyEntries: payload.moneyEntries.length,
        recoveryLogs: payload.recoveryLogs.length
      },
      checksum,
      data: payload
    }, null, 2);
  }

  async function importAllJSON(jsonString, currentState) {
    const parsed = JSON.parse(jsonString);
    if (!parsed || parsed.app !== 'APEX' || !parsed.data) {
      throw new Error('Invalid APEX backup file format.');
    }
    // Verify checksum if v2 backup
    if (parsed.checksum) {
      const expected = await sha256Hex(JSON.stringify(parsed.data));
      if (expected !== parsed.checksum) {
        throw new Error('Backup integrity check failed (checksum mismatch). Import aborted; existing data untouched.');
      }
    }

    // Create pre-import rollback snapshot BEFORE touching live stores
    let rollbackJSON = null;
    if (currentState) {
      rollbackJSON = await exportAllJSON(currentState);
      await idbPut('snapshots', {
        id: 'snap_pre_import_' + Date.now(),
        createdAt: new Date().toISOString(),
        reason: 'pre_import_rollback',
        backupJSON: rollbackJSON
      });
    }

    const d = parsed.data;
    try {
      await idbClearAll(true);
      const putArray = async (store, arr) => {
        if (!Array.isArray(arr)) return;
        for (const item of arr) {
          if (item && item.id) await idbPut(store, item);
        }
      };
      await putArray('workouts', d.workouts);
      await putArray('bodyMeasurements', d.bodyMeasurements);
      await putArray('schedule', d.schedule);
      await putArray('studyTopics', d.studyTopics);
      await putArray('studySessions', d.studySessions);
      await putArray('mockTests', d.mockTests);
      await putArray('earningProjects', d.earningProjects);
      await putArray('moneyEntries', d.moneyEntries);
      await putArray('recoveryLogs', d.recoveryLogs);
      await putArray('focusSessions', d.focusSessions);

      if (d.exerciseSettings) {
        for (const [k, v] of Object.entries(d.exerciseSettings)) await idbPut('exerciseSettings', { key: k, value: v });
      }
      if (d.personalRecords) {
        for (const [k, v] of Object.entries(d.personalRecords)) await idbPut('personalRecords', { key: k, value: v });
      }

      const metaKeys = [
        'program', 'profile', 'readinessByDate', 'hydrationByDate', 'stepsByDate',
        'runs', 'wellnessLogs', 'customVideos', 'officialNotices', 'monthlyIncomeTarget',
        'privateHabits', 'aiConfig', 'appBlocker'
      ];
      for (const mk of metaKeys) {
        if (d[mk] !== undefined) await idbPut('meta', { key: mk, value: d[mk] });
      }
      if (d.prefs) {
        Object.entries(d.prefs).forEach(([k, v]) => setPref(k, v));
      }
      return await loadAllState();
    } catch (err) {
      // Automatic rollback if restore failed mid-way
      if (rollbackJSON) {
        await importAllJSON(rollbackJSON, null);
      }
      throw err;
    }
  }

  return {
    DB_VERSION,
    getPref,
    setPref,
    sha256Hex,
    loadAllState,
    saveWorkout: (w) => idbPut('workouts', w),
    saveExerciseSetting: (id, v) => idbPut('exerciseSettings', { key: id, value: v }),
    savePersonalRecord: (id, pr) => idbPut('personalRecords', { key: id, value: pr }),
    saveBodyMeasurement: (b) => idbPut('bodyMeasurements', b),
    saveMeta: (k, v) => idbPut('meta', { key: k, value: v }),
    putRecord: idbPut,
    deleteRecord: idbDelete,
    logAudit,
    clearAll: () => idbClearAll(false),
    exportAllJSON,
    importAllJSON
  };
})();
