const STORAGE_KEY = 'asy_mastery_accounts_v3';
const ACTIVE_USER_KEY = 'asy_mastery_active_user_v3';
const GUEST_ID = 'guest:anonymous';

let accountsStore = {};
let currentAccountId = GUEST_ID;
let currentLessonIdx = 0;
let skillMastery = {};
let attemptHistory = {};
let totalEP = 0;
let currentStreak = 0;
let savedCodeMap = {};
let pendingResetAccountId = null;
let authMode = 'signin';

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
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
}

function loadStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    accountsStore = raw ? JSON.parse(raw) : {};
  } catch (e) {
    accountsStore = {};
  }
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
  const savedActive = localStorage.getItem(ACTIVE_USER_KEY);
  currentAccountId = (savedActive && accountsStore[savedActive]) ? savedActive : GUEST_ID;
  syncStateFromAccount(currentAccountId);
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
    isGuest: currentAccountId === GUEST_ID
  };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(accountsStore));
    localStorage.setItem(ACTIVE_USER_KEY, currentAccountId);
  } catch (e) {}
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

function signInExistingAccount({ id, password }) {
  saveStorage();
  const existing = accountsStore[id];
  if (!existing) {
    showAccountError('Account not found on this device. Switch to Sign Up to create one.');
    return false;
  }
  if (existing.password && existing.password !== password) {
    showAccountError('Incorrect password. Click "Forgot my password?" to reset it.');
    return false;
  }
  syncStateFromAccount(id);
  saveStorage();
  loadLesson(currentLessonIdx);
  renderAccountList();
  document.getElementById('account-modal').classList.add('hidden');
  return true;
}

function signUpNewAccount({ id, displayName, provider, password, securityWord = '' }) {
  saveStorage();
  if (accountsStore[id]) {
    showAccountError('An account with this credential already exists. Please Sign In instead.');
    return false;
  }
  accountsStore[id] = {
    id, displayName, provider, password, securityWord,
    mastery: {}, history: {}, ep: 0, streak: 0, codes: {}, lastLesson: 0, isGuest: false
  };
  syncStateFromAccount(id);
  saveStorage();
  loadLesson(currentLessonIdx);
  renderAccountList();
  document.getElementById('account-modal').classList.add('hidden');
  return true;
}

function renderAccountList() {
  const listEl = document.getElementById('saved-accounts-list');
  if (!listEl) return;
  listEl.innerHTML = '';
  Object.keys(accountsStore).forEach(id => {
    const acct = accountsStore[id];
    const isCurrent = id === currentAccountId;
    const masteredCount = Object.values(acct.mastery || {}).filter(v => v === 'mastered' || v === 'proficient').length;
    const row = document.createElement('div');
    row.className = `p-2.5 rounded-xl border flex justify-between items-center text-xs ${isCurrent ? 'bg-emerald-50 border-emerald-300' : 'bg-slate-50 border-slate-200'}`;
    row.innerHTML = `<span class="cursor-pointer font-semibold flex-1">${escapeHtml(acct.displayName || id)} (${masteredCount}/100 skills • ${acct.ep || 0} EP)</span>`;
    row.firstChild.onclick = () => {
      saveStorage();
      syncStateFromAccount(id);
      saveStorage();
      loadLesson(currentLessonIdx);
      document.getElementById('account-modal').classList.add('hidden');
    };
    listEl.appendChild(row);
  });
}
