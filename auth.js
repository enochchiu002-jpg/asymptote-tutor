const STORAGE_KEY = 'asy_khan_accounts_v1';const ACTIVE_USER_KEY = 'asy_khan_active_v1';const GUEST_ID = 'guest:anonymous';
let accountsStore = {};let currentAccountId = GUEST_ID;let currentLessonIdx = 0;let masteryMap = {};let answeredState = {};let totalEP = 0;let streak = 0;let savedCodeMap = {};let pendingResetAccountId = null;let authMode = 'signin';
function escapeHtml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
function getSkillState(id) {
  if (!answeredState[id]) {
    answeredState[id] = { locked: false, selectedIdx: null, hintsUsed: 0, attempts: 0 };
  }
  return answeredState[id];
}
function setAuthMode(mode) {
  authMode = mode;
  clearAccountError();
  document.getElementById('forgot-pass-drawer').classList.add('hidden');
  const isSignIn = mode === 'signin';
  document.getElementById('mode-signin-btn').className = isSignIn ? 'py-2 px-3 rounded-lg bg-slate-900 text-white shadow-sm' : 'py-2 px-3 rounded-lg text-slate-600';
  document.getElementById('mode-signup-btn').className = !isSignIn ? 'py-2 px-3 rounded-lg bg-blue-600 text-white shadow-sm' : 'py-2 px-3 rounded-lg text-slate-600';
  document.getElementById('modal-auth-heading').textContent = isSignIn ? 'Sign In to Your Account' : 'Create a New Student Account';
  document.querySelectorAll('.signin-only-field').forEach(el => el.classList.toggle('hidden', !isSignIn));
  document.querySelectorAll('.signup-only-field').forEach(el => el.classList.toggle('hidden', isSignIn));
  document.getElementById('submit-username-btn').textContent = isSignIn ? 'Sign In with Username' : 'Create Username Account';
  document.getElementById('submit-email-btn').textContent = isSignIn ? 'Sign In with Email' : 'Create Email Account';
  document.getElementById('submit-phone-btn').textContent = isSignIn ? 'Sign In with Phone' : 'Create Phone Account';
  document.getElementById('switch-mode-prompt').textContent = isSignIn ? "Don't have an account yet?" : 'Already have an account?';
  document.getElementById('switch-mode-link').textContent = isSignIn ? 'Sign Up' : 'Sign In';
}
function loadStorage() {
  try { accountsStore = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'); } catch (e) { accountsStore = {}; }
  if (!accountsStore[GUEST_ID]) {
    accountsStore[GUEST_ID] = {
      id: GUEST_ID, displayName: 'Guest (Anonymous)', provider: 'Anonymous',
      mastery: {}, answered: {}, ep: 0, streak: 0, codes: {}, lastLesson: 0
    };
  }
  const saved = localStorage.getItem(ACTIVE_USER_KEY);
  syncStateFromAccount(saved && accountsStore[saved] ? saved : GUEST_ID);
}
function saveStorage() {
  accountsStore[currentAccountId] = {
    ...(accountsStore[currentAccountId] || {}),
    id: currentAccountId,
    mastery: masteryMap,
    answered: answeredState,
    ep: totalEP,
    streak,
    codes: savedCodeMap,
    lastLesson: currentLessonIdx
  };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(accountsStore));
    localStorage.setItem(ACTIVE_USER_KEY, currentAccountId);
  } catch (e) {}
}
function syncStateFromAccount(id) {
  currentAccountId = id;
  const d = accountsStore[id] || { displayName: 'Guest', mastery: {}, answered: {}, ep: 0, streak: 0, codes: {}, lastLesson: 0 };
  masteryMap = d.mastery || {};
  answeredState = d.answered || {};
  totalEP = d.ep || 0;
  streak = d.streak || 0;
  savedCodeMap = d.codes || {};
  currentLessonIdx = typeof d.lastLesson === 'number' ? d.lastLesson : 0;
  const name = id === GUEST_ID ? 'Guest' : (d.displayName || id);
  document.getElementById('account-name-display').textContent = name;
  document.getElementById('account-avatar').textContent = name.charAt(0).toUpperCase();
}
function showAccountError(m) {
  const el = document.getElementById('account-msg');
  el.textContent = m;
  el.classList.remove('hidden');
}function clearAccountError() { document.getElementById('account-msg').classList.add('hidden'); }
function signInExistingAccount({ id, password }) {
  saveStorage();
  const ex = accountsStore[id];
  if (!ex) { showAccountError('Account not found. Switch to Sign Up to create one.'); return; }
  if (ex.password && ex.password !== password) { showAccountError('Incorrect password.'); return; }
  syncStateFromAccount(id);
  saveStorage();
  loadLesson(currentLessonIdx);
  document.getElementById('account-modal').classList.add('hidden');
}
function signUpNewAccount({ id, displayName, provider, password, securityWord }) {
  saveStorage();
  if (accountsStore[id]) { showAccountError('Account already exists. Switch to Sign In.'); return; }
  accountsStore[id] = { id, displayName, provider, password, securityWord, mastery: {}, answered: {}, ep: 0, streak: 0, codes: {}, lastLesson: 0 };
  syncStateFromAccount(id);
  saveStorage();
  loadLesson(currentLessonIdx);
  document.getElementById('account-modal').classList.add('hidden');
}
function renderAccountList() {
  const el = document.getElementById('saved-accounts-list');
  el.innerHTML = '';
  const gradedTotal = curriculum.filter(c => c.type !== 'sandbox').length;
  Object.values(accountsStore).forEach(a => {
    const masteredCount = Object.values(a.mastery || {}).filter(v => v === 'mastered' || v === 'proficient').length;
    const row = document.createElement('div');
    row.className = `p-2.5 rounded-lg border flex justify-between items-center text-xs ${a.id === currentAccountId ? 'bg-blue-50 border-blue-300' : 'bg-slate-50'}`;
    row.innerHTML = `<span class="cursor-pointer font-semibold flex-1">${escapeHtml(a.displayName)} (${masteredCount}/${gradedTotal} Skills • ${a.ep || 0} EP)</span>`;
    row.firstChild.onclick = () => {
      saveStorage();
      syncStateFromAccount(a.id);
      saveStorage();
      loadLesson(currentLessonIdx);
      document.getElementById('account-modal').classList.add('hidden');
    };
    el.appendChild(row);
  });
}


