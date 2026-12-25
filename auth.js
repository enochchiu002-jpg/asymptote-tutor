const STORAGE_KEY = 'asy_mastery_accounts_v3';const LEGACY_KEYS = ['asy_mastery_accounts_v2', 'asy_mastery_accounts_v1'];const ACTIVE_USER_KEY = 'asy_mastery_active_user_v3';const LEGACY_ACTIVE_KEYS = ['asy_mastery_active_user_v2', 'asy_mastery_active_user_v1'];const DEFAULT_NPOINT_BIN_URL = 'https://api.npoint.io/c56be7ef5714f8675766';const GUEST_ID = 'guest:anonymous';
let accountsStore = {};let currentAccountId = GUEST_ID;let currentLessonIdx = 0;let skillMastery = {};let attemptHistory = {};let totalEP = 0;let currentStreak = 0;let savedCodeMap = {};let pendingResetAccountId = null;let authMode = 'signin';let cloudSyncTimer = null;
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}
function getNpointUrl() {
  return (DEFAULT_NPOINT_BIN_URL || '').trim();
}
function updateCloudStatusBadge(text, colorClass) {
  const badge = document.getElementById('npoint-status-badge');
  if (!badge) return;
  badge.textContent = text;
  badge.className = 'text-[11px] font-semibold px-2 py-0.5 rounded-full ' + (colorClass || 'bg-emerald-50 text-emerald-700');
}
function mergeRemoteAccounts(remoteAccounts) {
  if (!remoteAccounts || typeof remoteAccounts !== 'object') return false;
  let changed = false;
  for (const [id, remoteAcct] of Object.entries(remoteAccounts)) {
    if (!remoteAcct || id === GUEST_ID) continue;
    const localAcct = accountsStore[id];
    const remoteTime = remoteAcct.updatedAt || 0;
    const localTime = (localAcct && localAcct.updatedAt) || 0;
    if (!localAcct || remoteTime >= localTime) {
      accountsStore[id] = {
        ...localAcct,
        ...remoteAcct,
        id: id,
        isGuest: false
      };
      changed = true;
    }
  }
  return changed;
}
async function pullFromNpoint() {
  const url = getNpointUrl();
  if (!url) return false;
  updateCloudStatusBadge('☁️ Syncing...', 'bg-blue-50 text-blue-700');
  try {
    const res = await fetch(url, { method: 'GET', cache: 'no-store' });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const data = await res.json();
    const remoteAccounts = (data && data.accounts) ? data.accounts : data;
    const didChange = mergeRemoteAccounts(remoteAccounts);
    if (didChange) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(accountsStore));
      } catch (e) {}
      if (currentAccountId !== GUEST_ID && accountsStore[currentAccountId]) {
        syncStateFromAccount(currentAccountId);
        if (typeof loadLesson === 'function') loadLesson(currentLessonIdx);
      }
      renderAccountList();
    }
    updateCloudStatusBadge('☁️ Auto-Synced', 'bg-emerald-50 text-emerald-700');
    return true;
  } catch (err) {
    updateCloudStatusBadge('⚠️ Offline Mode', 'bg-amber-50 text-amber-700');
    return false;
  }
}
function schedulePushToNpoint() {
  const url = getNpointUrl();
  if (!url) return;
  if (cloudSyncTimer) clearTimeout(cloudSyncTimer);
  cloudSyncTimer = setTimeout(async () => {
    try {
      const payloadAccounts = {};
      for (const [id, acct] of Object.entries(accountsStore)) {
        if (id !== GUEST_ID && acct && !acct.isGuest) {
          payloadAccounts[id] = acct;
        }
      }
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ accounts: payloadAccounts, lastSynced: Date.now() })
      });
      if (res.ok) {
        updateCloudStatusBadge('☁️ Auto-Saved', 'bg-emerald-50 text-emerald-700');
      } else {
        updateCloudStatusBadge('⚠️ Sync Retry Pending', 'bg-amber-50 text-amber-700');
      }
    } catch (e) {
      updateCloudStatusBadge('⚠️ Offline Mode', 'bg-amber-50 text-amber-700');
    }
  }, 600);
}
function configureBrowserPasswordAutofill() {
  const formConfigs = [
    { formId: 'auth-form-username', userId: 'input-username', userType: 'username', passId: 'input-username-pass', confirmId: 'input-username-pass-confirm' },
    { formId: 'auth-form-email', userId: 'input-email', userType: 'email', passId: 'input-email-pass', confirmId: 'input-email-pass-confirm' },
    { formId: 'auth-form-phone', userId: 'input-phone', userType: 'tel', passId: 'input-phone-pass', confirmId: 'input-phone-pass-confirm' }
  ];
  const passAutocomplete = authMode === 'signup' ? 'new-password' : 'current-password';
  for (const cfg of formConfigs) {
    const formEl = document.getElementById(cfg.formId);
    if (formEl) {
      formEl.setAttribute('method', 'post');
      formEl.setAttribute('action', '#');
      formEl.setAttribute('autocomplete', 'on');
    }
    const userEl = document.getElementById(cfg.userId);
    if (userEl) {
      userEl.setAttribute('name', cfg.userType);
      userEl.setAttribute('autocomplete', cfg.userType);
    }
    const passEl = document.getElementById(cfg.passId);
    if (passEl) {
      passEl.setAttribute('name', 'password');
      passEl.setAttribute('autocomplete', passAutocomplete);
    }
    const confirmEl = document.getElementById(cfg.confirmId);
    if (confirmEl) {
      confirmEl.setAttribute('name', 'confirm-password');
      confirmEl.setAttribute('autocomplete', 'new-password');
    }
  }
}
async function promptBrowserSavePassword(credentialId, displayName, password) {
  if (!password) return;
  try {
    if (window.PasswordCredential && navigator.credentials && navigator.credentials.store) {
      const cred = new window.PasswordCredential({
        id: credentialId,
        name: displayName || credentialId,
        password: password
      });
      await navigator.credentials.store(cred);
    }
  } catch (e) {}
}
function ensureCloudSyncBadge() {
  const header = document.querySelector('#saved-accounts-list');
  if (!header || !header.parentElement || document.getElementById('npoint-status-badge')) return;
  const labelRow = header.parentElement.querySelector('div');
  if (labelRow) {
    labelRow.classList.add('flex', 'items-center', 'justify-between');
    const badge = document.createElement('span');
    badge.id = 'npoint-status-badge';
    badge.className = 'text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700';
    badge.textContent = '☁️ Cloud Auto-Sync';
    labelRow.appendChild(badge);
  }
}
function setAuthMode(mode) {
  authMode = mode;
  clearAccountError();
  const drawer = document.getElementById('forgot-pass-drawer');
  if (drawer) drawer.classList.add('hidden');
  const isSignIn = mode === 'signin';
  const sIn = document.getElementById('mode-signin-btn');
  const sUp = document.getElementById('mode-signup-btn');
  if (sIn) sIn.className = isSignIn ? 'py-2 px-3 rounded-lg bg-slate-900 text-white shadow-sm' : 'py-2 px-3 rounded-lg text-slate-600';
  if (sUp) sUp.className = !isSignIn ? 'py-2 px-3 rounded-lg bg-emerald-600 text-white shadow-sm' : 'py-2 px-3 rounded-lg text-slate-600';
  document.querySelectorAll('.signin-only-field').forEach(el => el.classList.toggle('hidden', !isSignIn));
  document.querySelectorAll('.signup-only-field').forEach(el => el.classList.toggle('hidden', isSignIn));
  configureBrowserPasswordAutofill();
}
function migrateLegacyAccounts() {
  let migrated = false;
  for (const oldKey of LEGACY_KEYS) {
    try {
      const rawOld = localStorage.getItem(oldKey);
      if (!rawOld) continue;
      const oldStore = JSON.parse(rawOld);
      for (const [oldId, oldAcct] of Object.entries(oldStore)) {
        if (!oldAcct || oldId === GUEST_ID) continue;
        if (!accountsStore[oldId]) {
          const convertedMastery = oldAcct.mastery || {};
          if (Array.isArray(oldAcct.completed)) {
            oldAcct.completed.forEach(lessonId => {
              if (!convertedMastery[lessonId]) convertedMastery[lessonId] = 'proficient';
            });
          }
          accountsStore[oldId] = {
            id: oldId,
            displayName: oldAcct.displayName || oldId.split(':').slice(1).join(':'),
            provider: oldAcct.provider || 'Username',
            password: oldAcct.password || null,
            securityWord: oldAcct.securityWord || '',
            mastery: convertedMastery,
            history: oldAcct.history || {},
            ep: typeof oldAcct.ep === 'number' ? oldAcct.ep : (oldAcct.xp || 0),
            streak: oldAcct.streak || 0,
            codes: oldAcct.codes || {},
            lastLesson: typeof oldAcct.lastLesson === 'number' ? oldAcct.lastLesson : 0,
            updatedAt: Date.now(),
            isGuest: false
          };
          migrated = true;
        }
      }
    } catch (e) {}
  }
  return migrated;
}
function loadStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    accountsStore = raw ? JSON.parse(raw) : {};
  } catch (e) {
    accountsStore = {};
  }

  const didMigrate = migrateLegacyAccounts();

  if (!accountsStore[GUEST_ID]) {
    accountsStore[GUEST_ID] = {
      id: GUEST_ID,
      displayName: 'Guest (Anonymous)',
      provider: 'Anonymous',
      password: null,
      securityWord: '',
      mastery: {},
      history: {},
      ep: 0,
      streak: 0,
      codes: {},
      lastLesson: 0,
      isGuest: true
    };
  }

  let savedActive = localStorage.getItem(ACTIVE_USER_KEY);
  if (!savedActive) {
    for (const oldActiveKey of LEGACY_ACTIVE_KEYS) {
      const candidate = localStorage.getItem(oldActiveKey);
      if (candidate && accountsStore[candidate]) {
        savedActive = candidate;
        break;
      }
    }
  }

  currentAccountId = (savedActive && accountsStore[savedActive]) ? savedActive : GUEST_ID;
  syncStateFromAccount(currentAccountId);
  configureBrowserPasswordAutofill();
  ensureCloudSyncBadge();
  if (didMigrate) saveStorage();
  if (getNpointUrl()) {
    pullFromNpoint();
  }
}
function saveStorage() {
  const existing = accountsStore[currentAccountId] || {};
  accountsStore[currentAccountId] = {
    ...existing,
    id: currentAccountId,
    mastery: skillMastery,
    history: attemptHistory,
    ep: totalEP,
    streak: currentStreak,
    codes: savedCodeMap,
    lastLesson: currentLessonIdx,
    updatedAt: Date.now(),
    isGuest: currentAccountId === GUEST_ID
  };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(accountsStore));
    localStorage.setItem(ACTIVE_USER_KEY, currentAccountId);
  } catch (e) {}
  if (currentAccountId !== GUEST_ID) {
    schedulePushToNpoint();
  }
}
function syncStateFromAccount(accountId) {
  currentAccountId = accountId;
  const data = accountsStore[accountId] || { displayName: 'Guest', mastery: {}, history: {}, ep: 0, streak: 0, codes: {}, lastLesson: 0 };
  skillMastery = data.mastery || {};
  attemptHistory = data.history || {};
  totalEP = data.ep || 0;
  currentStreak = data.streak || 0;
  savedCodeMap = data.codes || {};
  currentLessonIdx = typeof data.lastLesson === 'number' ? data.lastLesson : 0;
  const shortDisplay = accountId === GUEST_ID ? 'Guest' : (data.displayName || accountId);
  const nameEl = document.getElementById('account-name-display');
  const avEl = document.getElementById('account-avatar');
  if (nameEl) nameEl.textContent = shortDisplay;
  if (avEl) avEl.textContent = shortDisplay.charAt(0).toUpperCase();
}
function showAccountError(msg) {
  const el = document.getElementById('account-msg');
  if (!el) return;
  el.textContent = msg;
  el.classList.remove('hidden');
}
function clearAccountError() {
  const el = document.getElementById('account-msg');
  if (el) el.classList.add('hidden');
}
function findMatchingAccount(rawId) {
  if (accountsStore[rawId]) return accountsStore[rawId];
  const val = rawId.split(':').slice(1).join(':').trim().toLowerCase();
  const digitsOnly = val.replace(/[^\d]/g, '');
  for (const acct of Object.values(accountsStore)) {
    if (!acct || acct.isGuest) continue;
    const storedVal = String(acct.id || '').split(':').slice(1).join(':').trim().toLowerCase();
    const storedName = String(acct.displayName || '').trim().toLowerCase();
    if (storedVal === val || storedName === val) return acct;
    if (digitsOnly.length >= 7 && storedVal.replace(/[^\d]/g, '').endsWith(digitsOnly)) return acct;
  }
  return null;
}
async function signInExistingAccount({ id, password }) {
  saveStorage();
  let existing = findMatchingAccount(id);
  if (!existing && getNpointUrl()) {
    await pullFromNpoint();
    existing = findMatchingAccount(id);
  }
  if (!existing) {
    showAccountError('Account not found yet. Click "Sign Up (New)" to create your cloud-synced account!');
    return false;
  }
  if (existing.password && existing.password !== password) {
    showAccountError('Incorrect password. Click "Forgot my password?" to reset it.');
    return false;
  }
  syncStateFromAccount(existing.id);
  saveStorage();
  if (typeof loadLesson === 'function') loadLesson(currentLessonIdx);
  renderAccountList();
  document.getElementById('account-modal').classList.add('hidden');
  const rawLoginHandle = existing.displayName || existing.id.split(':').slice(1).join(':');
  await promptBrowserSavePassword(rawLoginHandle, existing.displayName, password);
  return true;
}
async function signUpNewAccount({ id, displayName, provider, password, securityWord = '' }) {
  saveStorage();
  if (getNpointUrl()) {
    await pullFromNpoint();
  }
  const existing = findMatchingAccount(id);
  if (existing) {
    showAccountError('An account with this credential already exists. Please Sign In instead.');
    return false;
  }
  accountsStore[id] = {
    id, displayName, provider, password, securityWord,
    mastery: {}, history: {}, ep: 0, streak: 0, codes: {}, lastLesson: 0, updatedAt: Date.now(), isGuest: false
  };
  syncStateFromAccount(id);
  saveStorage();
  if (typeof loadLesson === 'function') loadLesson(currentLessonIdx);
  renderAccountList();
  document.getElementById('account-modal').classList.add('hidden');
  const rawLoginHandle = displayName || id.split(':').slice(1).join(':');
  await promptBrowserSavePassword(rawLoginHandle, displayName, password);
  return true;
}
function renderAccountList() {
  ensureCloudSyncBadge();
  const listEl = document.getElementById('saved-accounts-list');
  if (!listEl) return;
  listEl.innerHTML = '';
  Object.keys(accountsStore).forEach(id => {
    const acct = accountsStore[id];
    const isCurrent = id === currentAccountId;
    const masteredCount = Object.values(acct.mastery || {}).filter(v => v === 'mastered' || v === 'proficient').length;
    const row = document.createElement('div');
    row.className = 'p-2.5 rounded-xl border flex justify-between items-center text-xs ' + (isCurrent ? 'bg-emerald-50 border-emerald-300' : 'bg-slate-50 border-slate-200');
    row.innerHTML = '<span class="cursor-pointer font-semibold flex-1">' + escapeHtml(acct.displayName || id) + ' (' + masteredCount + '/100 skills • ' + (acct.ep || 0) + ' EP)</span>';
    row.firstChild.onclick = () => {
      saveStorage();
      syncStateFromAccount(id);
      saveStorage();
      if (typeof loadLesson === 'function') loadLesson(currentLessonIdx);
      document.getElementById('account-modal').classList.add('hidden');
    };
    listEl.appendChild(row);
  });
}


