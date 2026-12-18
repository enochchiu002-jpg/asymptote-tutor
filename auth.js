# auth.js (File 3 of 4)

const STORAGE_KEY = 'asy_mastery_accounts_v2';const ACTIVE_USER_KEY = 'asy_mastery_active_user_v2';const GSI_CLIENT_ID_KEY = 'asy_mastery_gsi_client_id_v1';const GUEST_ID = 'guest:anonymous';const DEFAULT_GOOGLE_CLIENT_ID = '';
let accountsStore = {};let currentAccountId = GUEST_ID;let currentLessonIdx = 0;let completedLessons = new Set();let totalXP = 0;let savedCodeMap = {};let pendingResetAccountId = null;let authMode = 'signin';
function escapeHtml(str) {
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
function setAuthMode(mode) {
  authMode = mode;
  clearAccountError();
  document.getElementById('forgot-pass-drawer').classList.add('hidden');
  const isSignIn = mode === 'signin';

  document.getElementById('mode-signin-btn').className = isSignIn
    ? 'py-2 px-3 rounded-lg bg-slate-900 text-white shadow-sm transition'
    : 'py-2 px-3 rounded-lg text-slate-600 hover:text-slate-900 transition';
  document.getElementById('mode-signup-btn').className = !isSignIn
    ? 'py-2 px-3 rounded-lg bg-emerald-600 text-white shadow-sm transition'
    : 'py-2 px-3 rounded-lg text-slate-600 hover:text-slate-900 transition';

  document.getElementById('modal-auth-heading').textContent = isSignIn ? 'Sign In to Your Account' : 'Create a New Student Account';
  document.getElementById('modal-auth-subheading').textContent = isSignIn
    ? 'Access your existing progress or switch saved profiles'
    : 'Register to save your Asymptote progress, XP & code';
  document.getElementById('google-btn-label').textContent = isSignIn ? 'Sign in with Google' : 'Sign up with Google';

  document.querySelectorAll('.signin-only-field').forEach(el => el.classList.toggle('hidden', !isSignIn));
  document.querySelectorAll('.signup-only-field').forEach(el => el.classList.toggle('hidden', isSignIn));

  document.getElementById('submit-username-btn').textContent = isSignIn ? 'Sign In with Username' : 'Create Username Account';
  document.getElementById('submit-email-btn').textContent = isSignIn ? 'Sign In with Email' : 'Create Email Account';
  document.getElementById('submit-phone-btn').textContent = isSignIn ? 'Sign In with Phone' : 'Create Phone Account';

  document.getElementById('switch-mode-prompt').textContent = isSignIn ? "Don't have an account yet?" : 'Already have an account?';
  document.getElementById('switch-mode-link').textContent = isSignIn ? 'Sign Up' : 'Sign In';
}
function getGoogleClientId() {
  return localStorage.getItem(GSI_CLIENT_ID_KEY) || DEFAULT_GOOGLE_CLIENT_ID;
}
function decodeJwtPayload(token) {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch (e) {
    return null;
  }
}
function handleGoogleCredentialResponse(response) {
  if (!response || !response.credential) return;
  const payload = decodeJwtPayload(response.credential);
  if (!payload || !payload.email) {
    showAccountError('Could not read Google account profile.');
    return;
  }
  authenticateOAuthAccount({
    id: `google:${payload.email.toLowerCase()}`,
    displayName: payload.name || payload.email.split('@')[0],
    email: payload.email.toLowerCase(),
    avatarUrl: payload.picture || '',
    provider: 'Google'
  });
}
function initGoogleIdentityServices() {
  const clientId = getGoogleClientId();
  const gsiWrapper = document.getElementById('gsi-button-wrapper');
  const fallbackBtn = document.getElementById('google-signin-btn');

  if (clientId && window.google && window.google.accounts && window.google.accounts.id) {
    try {
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: handleGoogleCredentialResponse,
        auto_select: false
      });
      gsiWrapper.innerHTML = '';
      window.google.accounts.id.renderButton(gsiWrapper, {
        theme: 'outline',
        size: 'large',
        width: 280,
        text: authMode === 'signup' ? 'signup_with' : 'signin_with',
        shape: 'pill'
      });
      gsiWrapper.classList.remove('hidden');
      fallbackBtn.classList.add('hidden');
      window.google.accounts.id.prompt();
      return true;
    } catch (e) {}
  }
  gsiWrapper.classList.add('hidden');
  fallbackBtn.classList.remove('hidden');
  return false;
}
function renderGoogleDeviceChooser() {
  const container = document.getElementById('google-device-accounts');
  container.innerHTML = '';

  const googleAccounts = Object.values(accountsStore).filter(a => a.provider === 'Google');
  if (googleAccounts.length === 0) {
    document.getElementById('google-new-account-fields').classList.remove('hidden');
    return;
  }

  googleAccounts.forEach(acct => {
    const isCurrent = acct.id === currentAccountId;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `w-full flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-lg border text-left transition ${
      isCurrent ? 'bg-blue-50 border-blue-300' : 'bg-white border-slate-200 hover:bg-slate-100'
    }`;
    const emailText = acct.email || acct.id.replace(/^google:/, '');
    const avatarHtml = acct.avatarUrl
      ? `<img src="${escapeHtml(acct.avatarUrl)}" alt="" class="w-7 h-7 rounded-full object-cover flex-shrink-0" />`
      : `<span class="w-7 h-7 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold flex-shrink-0">${escapeHtml((acct.displayName || 'G').charAt(0).toUpperCase())}</span>`;

    btn.innerHTML = `
      <div class="flex items-center space-x-2.5 min-w-0 flex-1">
        ${avatarHtml}
        <div class="min-w-0 flex-1">
          <div class="text-xs font-bold text-slate-900 break-words">${escapeHtml(acct.displayName || emailText)}</div>
          <div class="text-[11px] text-slate-500 break-all">${escapeHtml(emailText)}</div>
        </div>
      </div>
      <span class="text-[11px] font-semibold ${isCurrent ? 'text-emerald-600' : 'text-blue-600'} flex-shrink-0">
        ${isCurrent ? 'Signed in' : 'Select →'}
      </span>
    `;
    btn.onclick = () => {
      authenticateOAuthAccount({
        id: acct.id,
        displayName: acct.displayName,
        email: emailText,
        avatarUrl: acct.avatarUrl || '',
        provider: 'Google'
      });
    };
    container.appendChild(btn);
  });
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
      completed: [],
      xp: 0,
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
    completed: Array.from(completedLessons),
    xp: totalXP,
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
  const data = accountsStore[accountId] || { displayName: 'Guest', completed: [], xp: 0, codes: {}, lastLesson: 0 };
  completedLessons = new Set(data.completed || []);
  totalXP = data.xp || 0;
  savedCodeMap = data.codes || {};
  currentLessonIdx = typeof data.lastLesson === 'number' ? data.lastLesson : 0;

  const shortDisplay = accountId === GUEST_ID ? 'Guest' : (data.displayName || accountId);
  document.getElementById('account-name-display').textContent = shortDisplay;
  const avatarEl = document.getElementById('account-avatar');
  if (data.avatarUrl) {
    avatarEl.innerHTML = `<img src="${escapeHtml(data.avatarUrl)}" alt="" class="w-5 h-5 rounded-full object-cover" />`;
  } else {
    avatarEl.textContent = shortDisplay.charAt(0).toUpperCase();
  }
}
function showAccountError(msg) {
  const msgEl = document.getElementById('account-msg');
  msgEl.className = 'p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium leading-relaxed';
  msgEl.textContent = msg;
  msgEl.classList.remove('hidden');
}
function clearAccountError() {
  document.getElementById('account-msg').classList.add('hidden');
}
function signInExistingAccount({ id, password }) {
  saveStorage();
  const existing = accountsStore[id];
  if (!existing) {
    showAccountError('Account not found on this device. Switch to "Sign Up (New)" to create one.');
    return false;
  }
  if (existing.password && existing.password !== password) {
    showAccountError('Incorrect password. Click "Forgot my password?" above to reset it.');
    return false;
  }
  syncStateFromAccount(id);
  saveStorage();
  loadLesson(currentLessonIdx);
  renderAccountList();
  document.getElementById('forgot-pass-drawer').classList.add('hidden');
  document.getElementById('account-modal').classList.add('hidden');
  return true;
}
function signUpNewAccount({ id, displayName, provider, password, securityWord = '' }) {
  saveStorage();
  if (accountsStore[id]) {
    showAccountError('An account with this credential already exists. Please switch to "Sign In" instead.');
    return false;
  }
  accountsStore[id] = {
    id,
    displayName,
    email: provider === 'Email' ? displayName : '',
    avatarUrl: '',
    provider,
    password,
    securityWord,
    completed: [],
    xp: 0,
    codes: {},
    lastLesson: 0,
    isGuest: false
  };
  syncStateFromAccount(id);
  saveStorage();
  loadLesson(currentLessonIdx);
  renderAccountList();
  document.getElementById('forgot-pass-drawer').classList.add('hidden');
  document.getElementById('account-modal').classList.add('hidden');
  return true;
}
function authenticateOAuthAccount({ id, displayName, provider, email = '', avatarUrl = '' }) {
  saveStorage();
  const existing = accountsStore[id];
  if (existing) {
    if (displayName) existing.displayName = displayName;
    if (email) existing.email = email;
    if (avatarUrl) existing.avatarUrl = avatarUrl;
  } else {
    accountsStore[id] = {
      id,
      displayName,
      email,
      avatarUrl,
      provider,
      password: null,
      securityWord: '',
      completed: [],
      xp: 0,
      codes: {},
      lastLesson: 0,
      isGuest: false
    };
  }
  syncStateFromAccount(id);
  saveStorage();
  loadLesson(currentLessonIdx);
  renderAccountList();
  document.getElementById('forgot-pass-drawer').classList.add('hidden');
  document.getElementById('account-modal').classList.add('hidden');
  return true;
}
function deleteAccount(accountId) {
  if (accountId === GUEST_ID) return;
  delete accountsStore[accountId];
  if (currentAccountId === accountId) {
    syncStateFromAccount(GUEST_ID);
  }
  saveStorage();
  loadLesson(currentLessonIdx);
  renderAccountList();
  renderGoogleDeviceChooser();
}
function renderAccountList() {
  const listEl = document.getElementById('saved-accounts-list');
  listEl.innerHTML = '';

  Object.keys(accountsStore).forEach(id => {
    const acct = accountsStore[id];
    const isCurrent = id === currentAccountId;
    const doneCount = (acct.completed || []).length;
    const displayName = acct.displayName || id;
    const providerBadge = acct.provider || (id === GUEST_ID ? 'Anonymous' : 'Local');

    const row = document.createElement('div');
    row.className = `p-2.5 rounded-xl border flex flex-wrap items-center justify-between gap-2 transition ${
      isCurrent ? 'bg-emerald-50/80 border-emerald-300' : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
    }`;

    const infoDiv = document.createElement('div');
    infoDiv.className = 'flex items-center space-x-2.5 cursor-pointer flex-1 min-w-0';
    const avatarInner = acct.avatarUrl
      ? `<img src="${escapeHtml(acct.avatarUrl)}" alt="" class="w-8 h-8 rounded-full object-cover flex-shrink-0" />`
      : `<div class="w-8 h-8 rounded-full ${isCurrent ? 'bg-emerald-600 text-white' : 'bg-slate-300 text-slate-700'} flex items-center justify-center text-xs font-bold flex-shrink-0">${escapeHtml(displayName.charAt(0).toUpperCase())}</div>`;

    infoDiv.innerHTML = `
      ${avatarInner}
      <div class="min-w-0 flex-1">
        <div class="text-xs font-bold text-slate-900 flex flex-wrap items-center gap-1.5">
          <span class="break-words">${escapeHtml(displayName)}</span>
          <span class="text-[10px] bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded font-medium">${escapeHtml(providerBadge)}</span>
          ${isCurrent ? '<span class="text-[10px] bg-emerald-600 text-white px-1.5 py-0.5 rounded-full">Active</span>' : ''}
        </div>
        <div class="text-[11px] text-slate-500 mt-0.5">${doneCount}/${curriculum.length} lessons • ${acct.xp || 0} XP</div>
      </div>
    `;
    infoDiv.onclick = () => {
      saveStorage();
      syncStateFromAccount(id);
      saveStorage();
      loadLesson(currentLessonIdx);
      document.getElementById('account-modal').classList.add('hidden');
    };
    row.appendChild(infoDiv);

    if (id !== GUEST_ID) {
      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.title = 'Delete profile';
      delBtn.className = 'text-xs text-slate-400 hover:text-rose-600 px-2 py-1 rounded transition flex-shrink-0';
      delBtn.textContent = 'Delete';
      delBtn.onclick = (e) => {
        e.stopPropagation();
        deleteAccount(id);
      };
      row.appendChild(delBtn);
    }

    listEl.appendChild(row);
  });
}


