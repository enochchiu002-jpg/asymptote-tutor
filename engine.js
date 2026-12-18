# engine.js (File 4 of 4)

const colorMap = {
  red: '#ef4444',
  blue: '#2563eb',
  green: '#16a34a',
  heavygreen: '#15803d',
  yellow: '#fef08a',
  lightblue: '#bfdbfe',
  lightred: '#fecaca',
  lightgreen: '#bbf7d0',
  gray: '#64748b',
  grey: '#64748b',
  lightgray: '#cbd5e1',
  black: '#0f172a',
  white: '#ffffff',
  orange: '#f97316',
  purple: '#9333ea'
};
const dirMap = {
  N: [0, 1],
  S: [0, -1],
  E: [1, 0],
  W: [-1, 0],
  NE: [0.75, 0.75],
  NW: [-0.75, 0.75],
  SE: [0.75, -0.75],
  SW: [-0.75, -0.75]
};
function splitTopLevel(str, delimiter) {
  const parts = [];
  let depth = 0, inStr = false, current = '';
  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    if (ch === '"' && str[i - 1] !== '\\') inStr = !inStr;
    if (!inStr) {
      if (ch === '(' || ch === '[') depth++;
      else if (ch === ')' || ch === ']') depth--;
    }
    if (ch === delimiter && depth === 0 && !inStr) {
      parts.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  if (current.trim()) parts.push(current.trim());
  return parts;
}
function parseAsymptote(code) {
  const state = { size: 150, vars: {}, paths: [], circles: [], dots: [], labels: [], errors: [] };
  const cleaned = code.replace(/\/\/.*$/gm, '').trim();
  if (!cleaned) {
    state.errors.push('Editor is empty! Write some Asymptote statements ending with semicolons (;).');
    return state;
  }

  const rawLines = code.split('\n').map(l => l.replace(/\/\/.*$/, '').trim()).filter(Boolean);
  for (let line of rawLines) {
    if (!line.endsWith(';') && !line.endsWith('{') && !line.endsWith('}')) {
      state.errors.push(`Syntax Error: Missing semicolon <code>;</code> at the end of: <code>${escapeHtml(line)}</code>`);
      return state;
    }
  }

  const statements = splitTopLevel(cleaned, ';');

  function evalNum(expr) {
    let s = expr.trim();
    for (const [k, v] of Object.entries(state.vars)) {
      if (v.type === 'real') s = s.replace(new RegExp(`\\b${k}\\b`, 'g'), `(${v.val})`);
    }
    if (/^[0-9+\-*/().\s]+$/.test(s)) {
      try {
        return Function('"use strict"; return (' + s + ')')();
      } catch (e) {
        return NaN;
      }
    }
    return NaN;
  }

  function evalPair(expr) {
    let s = expr.trim();
    if (state.vars[s] && state.vars[s].type === 'pair') return { ...state.vars[s].val };
    const midMatch = s.match(/^\(\s*([A-Za-z_]\w*)\s*\+\s*([A-Za-z_]\w*)\s*\)\s*\/\s*([0-9.]+)$/);
    if (midMatch && state.vars[midMatch[1]] && state.vars[midMatch[2]]) {
      const p1 = state.vars[midMatch[1]].val, p2 = state.vars[midMatch[2]].val, d = parseFloat(midMatch[3]);
      return { x: (p1.x + p2.x) / d, y: (p1.y + p2.y) / d };
    }
    if (s.startsWith('(') && s.endsWith(')')) {
      const coords = splitTopLevel(s.slice(1, -1), ',');
      if (coords.length === 2) {
        const x = evalNum(coords[0]), y = evalNum(coords[1]);
        if (!isNaN(x) && !isNaN(y)) return { x, y };
      }
    }
    return null;
  }

  function parsePen(penStr) {
    const res = { strokeColor: '#0f172a', fillColor: null, dashed: false, dotted: false, lineWidth: 1.5 };
    if (!penStr) return res;
    const tokens = penStr.split('+').map(t => t.trim());
    for (const tok of tokens) {
      if (colorMap[tok]) res.strokeColor = colorMap[tok];
      else if (tok === 'dashed') res.dashed = true;
      else if (tok === 'dotted') res.dotted = true;
      else if (tok.startsWith('linewidth(')) {
        const w = parseFloat(tok.slice(10, -1));
        if (!isNaN(w)) res.lineWidth = Math.max(0.8, Math.min(6, w * 1.4));
      }
    }
    return res;
  }

  for (const stmt of statements) {
    if (stmt.startsWith('size(') || stmt.startsWith('unitsize(')) {
      const val = parseFloat(stmt.slice(stmt.indexOf('(') + 1, -1));
      if (!isNaN(val)) state.size = val;
      continue;
    }
    if (stmt.startsWith('pair ')) {
      const decls = splitTopLevel(stmt.slice(5), ',');
      for (const d of decls) {
        const eqIdx = d.indexOf('=');
        if (eqIdx === -1) {
          state.errors.push(`Invalid pair declaration: <code>${escapeHtml(d)}</code>`);
          return state;
        }
        const name = d.slice(0, eqIdx).trim();
        const valExpr = d.slice(eqIdx + 1).trim();
        const pt = evalPair(valExpr);
        if (!pt) {
          state.errors.push(`Could not evaluate pair <code>${escapeHtml(name)} = ${escapeHtml(valExpr)}</code>`);
          return state;
        }
        state.vars[name] = { type: 'pair', val: pt };
      }
      continue;
    }
    if (stmt.startsWith('real ')) {
      const decls = splitTopLevel(stmt.slice(5), ',');
      for (const d of decls) {
        const eqIdx = d.indexOf('=');
        if (eqIdx !== -1) {
          const name = d.slice(0, eqIdx).trim();
          const num = evalNum(d.slice(eqIdx + 1));
          if (!isNaN(num)) state.vars[name] = { type: 'real', val: num };
        }
      }
      continue;
    }
    if (stmt.startsWith('draw(') || stmt.startsWith('filldraw(') || stmt.startsWith('fill(')) {
      const fnName = stmt.slice(0, stmt.indexOf('('));
      const args = splitTopLevel(stmt.slice(stmt.indexOf('(') + 1, -1), ',');
      const geom = args[0];

      if (geom.startsWith('circle(') && geom.endsWith(')')) {
        const cArgs = splitTopLevel(geom.slice(7, -1), ',');
        if (cArgs.length !== 2) {
          state.errors.push('<code>circle(center, radius)</code> requires 2 arguments.');
          return state;
        }
        const center = evalPair(cArgs[0]);
        const r = evalNum(cArgs[1]);
        if (!center || isNaN(r)) {
          state.errors.push(`Invalid circle arguments in <code>${escapeHtml(geom)}</code>`);
          return state;
        }
        const pen1 = parsePen(args[1]);
        const pen2 = parsePen(args[2]);
        state.circles.push({
          cx: center.x,
          cy: center.y,
          r,
          strokeColor: fnName === 'fill' ? null : (fnName === 'filldraw' ? pen2.strokeColor : pen1.strokeColor),
          fillColor: (fnName === 'fill' || fnName === 'filldraw') ? pen1.strokeColor : null,
          dashed: pen1.dashed || pen2.dashed,
          dotted: pen1.dotted || pen2.dotted,
          lineWidth: pen1.lineWidth
        });
        continue;
      }

      const rawNodes = geom.split(/--|\.\./).map(n => n.trim());
      let closed = false;
      if (rawNodes[rawNodes.length - 1] === 'cycle') {
        closed = true;
        rawNodes.pop();
      }
      const pts = [];
      for (const node of rawNodes) {
        const pt = evalPair(node);
        if (!pt) {
          state.errors.push(`Unknown point or syntax in path: <code>${escapeHtml(node)}</code>`);
          return state;
        }
        pts.push(pt);
      }
      const pen1 = parsePen(args[1]);
      const pen2 = parsePen(args[2]);
      state.paths.push({
        points: pts,
        closed,
        strokeColor: fnName === 'fill' ? null : (fnName === 'filldraw' ? pen2.strokeColor : pen1.strokeColor),
        fillColor: (fnName === 'fill' || fnName === 'filldraw') ? pen1.strokeColor : null,
        dashed: pen1.dashed || pen2.dashed,
        dotted: pen1.dotted || pen2.dotted,
        lineWidth: pen1.lineWidth
      });
      continue;
    }
    if (stmt.startsWith('dot(') || stmt.startsWith('label(')) {
      const isDot = stmt.startsWith('dot(');
      const args = splitTopLevel(stmt.slice(stmt.indexOf('(') + 1, -1), ',');
      if (args[0].startsWith('"')) {
        const text = args[0].replace(/^"|"$/g, '').replace(/\$/g, '');
        const pt = evalPair(args[1]);
        if (!pt) {
          state.errors.push(`Invalid point in ${isDot ? 'dot' : 'label'}: <code>${escapeHtml(args[1] || '')}</code>`);
          return state;
        }
        const dir = args[2] && dirMap[args[2].trim()] ? dirMap[args[2].trim()] : [0.5, 0.5];
        if (isDot) state.dots.push(pt);
        state.labels.push({ text, x: pt.x, y: pt.y, dir });
      } else {
        const pt = evalPair(args[0]);
        if (!pt) {
          state.errors.push(`Invalid point in dot(): <code>${escapeHtml(args[0])}</code>`);
          return state;
        }
        state.dots.push(pt);
      }
      continue;
    }
    state.errors.push(`Unrecognized statement: <code>${escapeHtml(stmt)}</code>`);
    return state;
  }

  return state;
}
function renderAsymptote(parsed) {
  const canvas = document.getElementById('asy-canvas');
  const wrapper = document.getElementById('canvas-wrapper');
  const showGrid = document.getElementById('toggle-grid').checked;

  const sizePx = Math.min(wrapper.clientWidth - 24, 300);
  canvas.width = sizePx;
  canvas.height = sizePx;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, sizePx, sizePx);

  let maxExtent = 6;
  parsed.paths.forEach(p => p.points.forEach(pt => {
    maxExtent = Math.max(maxExtent, Math.abs(pt.x) + 1.5, Math.abs(pt.y) + 1.5);
  }));
  parsed.circles.forEach(c => {
    maxExtent = Math.max(maxExtent, Math.abs(c.cx) + c.r + 1.5, Math.abs(c.cy) + c.r + 1.5);
  });
  parsed.dots.forEach(d => {
    maxExtent = Math.max(maxExtent, Math.abs(d.x) + 1.5, Math.abs(d.y) + 1.5);
  });

  const cx = sizePx / 2, cy = sizePx / 2;
  const scale = (sizePx / 2) / maxExtent;
  const toScreen = (x, y) => ({ sx: cx + x * scale, sy: cy - y * scale });

  if (showGrid) {
    ctx.save();
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, cy); ctx.lineTo(sizePx, cy);
    ctx.moveTo(cx, 0); ctx.lineTo(cx, sizePx);
    ctx.stroke();

    ctx.fillStyle = '#94a3b8';
    ctx.font = '10px Inter, sans-serif';
    const step = maxExtent > 10 ? 2 : 1;
    for (let i = -Math.floor(maxExtent); i <= Math.floor(maxExtent); i += step) {
      if (i === 0) continue;
      const tx = cx + i * scale;
      const ty = cy - i * scale;
      ctx.beginPath();
      ctx.moveTo(tx, cy - 3); ctx.lineTo(tx, cy + 3);
      ctx.moveTo(cx - 3, ty); ctx.lineTo(cx + 3, ty);
      ctx.stroke();
      ctx.fillText(i.toString(), tx - 3, cy + 12);
    }
    ctx.restore();
  }

  for (const path of parsed.paths) {
    if (path.points.length === 0) continue;
    ctx.save();
    ctx.beginPath();
    const start = toScreen(path.points[0].x, path.points[0].y);
    ctx.moveTo(start.sx, start.sy);
    for (let i = 1; i < path.points.length; i++) {
      const pt = toScreen(path.points[i].x, path.points[i].y);
      ctx.lineTo(pt.sx, pt.sy);
    }
    if (path.closed) ctx.closePath();

    if (path.fillColor) {
      ctx.fillStyle = path.fillColor;
      ctx.fill();
    }
    if (path.strokeColor) {
      ctx.strokeStyle = path.strokeColor;
      ctx.lineWidth = path.lineWidth;
      if (path.dashed) ctx.setLineDash([6, 4]);
      else if (path.dotted) ctx.setLineDash([2, 3]);
      ctx.stroke();
    }
    ctx.restore();
  }

  for (const c of parsed.circles) {
    ctx.save();
    const center = toScreen(c.cx, c.cy);
    ctx.beginPath();
    ctx.arc(center.sx, center.sy, c.r * scale, 0, Math.PI * 2);
    if (c.fillColor) {
      ctx.fillStyle = c.fillColor;
      ctx.fill();
    }
    if (c.strokeColor) {
      ctx.strokeStyle = c.strokeColor;
      ctx.lineWidth = c.lineWidth;
      if (c.dashed) ctx.setLineDash([6, 4]);
      else if (c.dotted) ctx.setLineDash([2, 3]);
      ctx.stroke();
    }
    ctx.restore();
  }

  for (const d of parsed.dots) {
    const pt = toScreen(d.x, d.y);
    ctx.save();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(pt.sx, pt.sy, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  for (const lbl of parsed.labels) {
    const pt = toScreen(lbl.x, lbl.y);
    ctx.save();
    ctx.fillStyle = '#0f172a';
    ctx.font = 'italic 600 14px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const offsetX = lbl.dir[0] * 14;
    const offsetY = -lbl.dir[1] * 14;
    ctx.fillText(lbl.text, pt.sx + offsetX, pt.sy + offsetY);
    ctx.restore();
  }
}
function renderNav() {
  const nav = document.getElementById('lesson-nav');
  nav.innerHTML = '';
  curriculum.forEach((item, idx) => {
    const isDone = completedLessons.has(item.id);
    const isActive = idx === currentLessonIdx;
    const btn = document.createElement('button');
    btn.className = `w-full text-left px-3.5 sm:px-4 py-3 flex items-center justify-between gap-2.5 transition ${
      isActive ? 'bg-emerald-50/80 border-l-4 border-emerald-600' : 'hover:bg-slate-50'
    }`;
    btn.innerHTML = `
      <div class="flex-1 min-w-0">
        <div class="text-[11px] font-semibold ${isActive ? 'text-emerald-700' : 'text-slate-400'}">${item.badge}</div>
        <div class="text-xs font-semibold ${isActive ? 'text-slate-900' : 'text-slate-700'} mt-0.5 leading-snug break-words">${item.title}</div>
      </div>
      <div class="flex-shrink-0">
        ${isDone
          ? '<span class="w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center text-xs font-bold">✓</span>'
          : `<span class="w-5 h-5 rounded-full border ${isActive ? 'border-emerald-600 text-emerald-600' : 'border-slate-300 text-slate-400'} flex items-center justify-center text-[10px] font-bold">${idx + 1}</span>`
        }
      </div>
    `;
    btn.onclick = () => loadLesson(idx);
    nav.appendChild(btn);
  });

  const pct = Math.round((completedLessons.size / curriculum.length) * 100);
  document.getElementById('progress-bar').style.width = `${pct}%`;
  document.getElementById('progress-text').textContent = `${completedLessons.size} / ${curriculum.length} Completed`;
  document.getElementById('energy-points').textContent = `${totalXP} XP`;
}
function loadLesson(idx) {
  currentLessonIdx = idx;
  saveStorage();

  const lesson = curriculum[idx];
  document.getElementById('lesson-badge').textContent = lesson.badge;
  document.getElementById('lesson-title').textContent = lesson.title;
  document.getElementById('lesson-body').innerHTML = lesson.content;
  document.getElementById('challenge-heading').textContent = lesson.challengeHeading;
  document.getElementById('challenge-prompt').innerHTML = lesson.challengePrompt;

  const hintText = document.getElementById('hint-text');
  hintText.classList.add('hidden');
  hintText.innerHTML = `<strong>Hint:</strong> ${lesson.hint}`;

  document.getElementById('prev-btn').disabled = idx === 0;
  document.getElementById('next-btn').disabled = idx === curriculum.length - 1;

  const sandbox = document.getElementById('sandbox-container');
  const quizOptions = document.getElementById('quiz-options');

  if (lesson.type === 'code') {
    sandbox.classList.remove('hidden');
    quizOptions.classList.add('hidden');
    const editor = document.getElementById('code-editor');
    const initialCode = savedCodeMap[lesson.id] !== undefined ? savedCodeMap[lesson.id] : lesson.starterCode;
    editor.value = initialCode;
    document.getElementById('feedback-panel').innerHTML = `<p class="text-slate-500 text-xs leading-relaxed">Click <strong>Compile & Check Answer</strong> to render your Asymptote diagram and verify your solution.</p>`;
    renderAsymptote(parseAsymptote(initialCode));
  } else {
    sandbox.classList.add('hidden');
    quizOptions.classList.remove('hidden');
    quizOptions.innerHTML = '';
    lesson.options.forEach((opt, oIdx) => {
      const optBtn = document.createElement('button');
      optBtn.className = 'w-full text-left p-3.5 rounded-lg border border-slate-300 bg-white hover:border-blue-500 hover:bg-blue-50/40 text-xs sm:text-sm text-slate-800 transition flex items-start space-x-3';
      optBtn.innerHTML = `<span class="w-6 h-6 rounded-full border border-slate-300 flex items-center justify-center text-xs font-bold text-slate-600 flex-shrink-0 mt-0.5">${String.fromCharCode(65 + oIdx)}</span><span class="leading-relaxed break-words">${opt.text}</span>`;
      optBtn.onclick = () => {
        Array.from(quizOptions.children).forEach(c => {
          c.className = 'w-full text-left p-3.5 rounded-lg border border-slate-300 bg-white text-xs sm:text-sm text-slate-800 transition flex items-start space-x-3';
        });
        if (opt.correct) {
          optBtn.className = 'w-full text-left p-3.5 rounded-lg border-2 border-emerald-500 bg-emerald-50 text-xs sm:text-sm text-emerald-950 font-medium flex items-start space-x-3';
          markLessonComplete(lesson);
        } else {
          optBtn.className = 'w-full text-left p-3.5 rounded-lg border-2 border-rose-400 bg-rose-50 text-xs sm:text-sm text-rose-950 flex items-start space-x-3';
        }
      };
      quizOptions.appendChild(optBtn);
    });
  }

  renderNav();
}
function markLessonComplete(lesson) {
  if (!completedLessons.has(lesson.id)) {
    completedLessons.add(lesson.id);
    totalXP += lesson.xp;
    saveStorage();
    renderNav();
  }
}

document.getElementById('account-btn').onclick = () => {
  setAuthMode('signin');
  document.getElementById('google-picker-box').classList.add('hidden');
  document.getElementById('gsi-client-id-input').value = getGoogleClientId();
  initGoogleIdentityServices();
  renderGoogleDeviceChooser();
  renderAccountList();
  document.getElementById('account-modal').classList.remove('hidden');
};
document.getElementById('mode-signin-btn').onclick = () => { setAuthMode('signin'); initGoogleIdentityServices(); };
document.getElementById('mode-signup-btn').onclick = () => { setAuthMode('signup'); initGoogleIdentityServices(); };
document.getElementById('switch-mode-link').onclick = () => { setAuthMode(authMode === 'signin' ? 'signup' : 'signin'); initGoogleIdentityServices(); };
document.getElementById('close-account-modal').onclick = () => document.getElementById('account-modal').classList.add('hidden');
document.getElementById('account-modal').onclick = (e) => { if (e.target.id === 'account-modal') document.getElementById('account-modal').classList.add('hidden'); };

document.getElementById('google-signin-btn').onclick = () => {
  clearAccountError();
  document.getElementById('forgot-pass-drawer').classList.add('hidden');
  const box = document.getElementById('google-picker-box');
  box.classList.toggle('hidden');
  if (!box.classList.contains('hidden')) renderGoogleDeviceChooser();
};
document.getElementById('google-use-another-btn').onclick = () => {
  document.getElementById('google-new-account-fields').classList.toggle('hidden');
  document.getElementById('google-name-input').focus();
};
document.getElementById('toggle-gsi-config').onclick = () => document.getElementById('gsi-config-panel').classList.toggle('hidden');
document.getElementById('save-gsi-client-id-btn').onclick = () => {
  const cid = document.getElementById('gsi-client-id-input').value.trim();
  if (cid) localStorage.setItem(GSI_CLIENT_ID_KEY, cid);
  else localStorage.removeItem(GSI_CLIENT_ID_KEY);
  initGoogleIdentityServices();
  document.getElementById('gsi-config-panel').classList.add('hidden');
};
document.getElementById('google-confirm-btn').onclick = () => {
  const fullName = document.getElementById('google-name-input').value.trim();
  const email = document.getElementById('google-email-input').value.trim().toLowerCase();
  if (!email || !email.includes('@')) {
    showAccountError('Please select or enter a valid Google account.');
    return;
  }
  clearAccountError();
  authenticateOAuthAccount({ id: `google:${email}`, displayName: fullName || email.split('@')[0], email, provider: 'Google' });
};

document.querySelectorAll('.auth-tab-btn').forEach(btn => {
  btn.onclick = () => {
    clearAccountError();
    document.getElementById('forgot-pass-drawer').classList.add('hidden');
    const target = btn.getAttribute('data-auth-tab');
    document.querySelectorAll('.auth-tab-btn').forEach(b => {
      b.className = 'auth-tab-btn py-1.5 rounded-lg text-slate-600';
    });
    btn.className = 'auth-tab-btn py-1.5 rounded-lg bg-white text-slate-900 shadow-sm';
    document.querySelectorAll('.auth-tab-panel').forEach(p => p.classList.add('hidden'));
    document.getElementById(`auth-form-${target}`).classList.remove('hidden');
  };
});

document.getElementById('auth-form-username').onsubmit = (e) => {
  e.preventDefault();
  clearAccountError();
  const username = document.getElementById('input-username').value.trim();
  const password = document.getElementById('input-username-pass').value;
  if (!username) { showAccountError('Please enter a username.'); return; }
  if (!password || password.length < 4) { showAccountError('Please enter a password (at least 4 characters).'); return; }
  const id = `user:${username.toLowerCase()}`;
  if (authMode === 'signin') signInExistingAccount({ id, password });
  else {
    if (password !== document.getElementById('input-username-pass-confirm').value) { showAccountError('Passwords do not match.'); return; }
    signUpNewAccount({ id, displayName: username, provider: 'Username', password, securityWord: document.getElementById('input-username-hint').value.trim() });
  }
};

document.getElementById('auth-form-email').onsubmit = (e) => {
  e.preventDefault();
  clearAccountError();
  const email = document.getElementById('input-email').value.trim().toLowerCase();
  const password = document.getElementById('input-email-pass').value;
  if (!email || !email.includes('@')) { showAccountError('Please enter a valid email address.'); return; }
  if (!password || password.length < 4) { showAccountError('Please enter a password (at least 4 characters).'); return; }
  const id = `email:${email}`;
  if (authMode === 'signin') signInExistingAccount({ id, password });
  else {
    if (password !== document.getElementById('input-email-pass-confirm').value) { showAccountError('Passwords do not match.'); return; }
    signUpNewAccount({ id, displayName: email, provider: 'Email', password, securityWord: document.getElementById('input-email-hint').value.trim() });
  }
};

document.getElementById('auth-form-phone').onsubmit = (e) => {
  e.preventDefault();
  clearAccountError();
  const dial = document.getElementById('input-phone-code').value;
  const rawNum = document.getElementById('input-phone').value.replace(/[^\d]/g, '');
  const password = document.getElementById('input-phone-pass').value;
  if (rawNum.length < 6) { showAccountError('Please enter a valid phone number.'); return; }
  if (!password || password.length < 4) { showAccountError('Please enter a password (at least 4 characters).'); return; }
  const fullPhone = `${dial} ${rawNum}`;
  const id = `phone:${fullPhone}`;
  if (authMode === 'signin') signInExistingAccount({ id, password });
  else {
    if (password !== document.getElementById('input-phone-pass-confirm').value) { showAccountError('Passwords do not match.'); return; }
    signUpNewAccount({ id, displayName: fullPhone, provider: 'Phone', password, securityWord: document.getElementById('input-phone-hint').value.trim() });
  }
};

document.querySelectorAll('.forgot-pass-trigger').forEach(btn => {
  btn.onclick = () => {
    clearAccountError();
    const provider = btn.getAttribute('data-provider');
    let targetId = '', label = '';
    if (provider === 'username') {
      const u = document.getElementById('input-username').value.trim();
      if (!u) { showAccountError('Enter your username first.'); return; }
      targetId = `user:${u.toLowerCase()}`; label = u;
    } else if (provider === 'email') {
      const em = document.getElementById('input-email').value.trim().toLowerCase();
      if (!em || !em.includes('@')) { showAccountError('Enter your email first.'); return; }
      targetId = `email:${em}`; label = em;
    } else if (provider === 'phone') {
      const dial = document.getElementById('input-phone-code').value;
      const rawNum = document.getElementById('input-phone').value.replace(/[^\d]/g, '');
      if (rawNum.length < 6) { showAccountError('Enter your phone number first.'); return; }
      const fullPhone = `${dial} ${rawNum}`;
      targetId = `phone:${fullPhone}`; label = fullPhone;
    }
    const acct = accountsStore[targetId];
    if (!acct) { showAccountError(`No saved profile found for "${label}" on this browser yet.`); return; }
    pendingResetAccountId = targetId;
    document.getElementById('forgot-account-label').textContent = `Resetting password for: ${acct.displayName}`;
    document.getElementById('forgot-new-pass').value = '';
    document.getElementById('forgot-security-input').value = '';
    document.getElementById('forgot-security-group').classList.toggle('hidden', !acct.securityWord);
    document.getElementById('forgot-pass-drawer').classList.remove('hidden');
  };
});

document.getElementById('close-forgot-drawer').onclick = () => {
  pendingResetAccountId = null;
  document.getElementById('forgot-pass-drawer').classList.add('hidden');
};

document.getElementById('confirm-reset-pass-btn').onclick = () => {
  clearAccountError();
  if (!pendingResetAccountId || !accountsStore[pendingResetAccountId]) { showAccountError('Account not found.'); return; }
  const acct = accountsStore[pendingResetAccountId];
  if (acct.securityWord) {
    const entered = document.getElementById('forgot-security-input').value.trim().toLowerCase();
    if (entered !== acct.securityWord.toLowerCase()) { showAccountError('Security word does not match.'); return; }
  }
  const newPass = document.getElementById('forgot-new-pass').value;
  if (!newPass || newPass.length < 4) { showAccountError('New password must be at least 4 characters.'); return; }
  acct.password = newPass;
  pendingResetAccountId = null;
  document.getElementById('forgot-pass-drawer').classList.add('hidden');
  signInExistingAccount({ id: acct.id, password: newPass });
};

document.getElementById('code-editor').addEventListener('input', (e) => {
  const lesson = curriculum[currentLessonIdx];
  if (lesson && lesson.type === 'code') {
    savedCodeMap[lesson.id] = e.target.value;
    saveStorage();
  }
});

document.getElementById('hint-btn').onclick = () => document.getElementById('hint-text').classList.toggle('hidden');
document.getElementById('prev-btn').onclick = () => { if (currentLessonIdx > 0) loadLesson(currentLessonIdx - 1); };
document.getElementById('next-btn').onclick = () => { if (currentLessonIdx < curriculum.length - 1) loadLesson(currentLessonIdx + 1); };

document.getElementById('reset-code-btn').onclick = () => {
  const lesson = curriculum[currentLessonIdx];
  if (lesson.type === 'code') {
    document.getElementById('code-editor').value = lesson.starterCode;
    delete savedCodeMap[lesson.id];
    saveStorage();
    renderAsymptote(parseAsymptote(lesson.starterCode));
  }
};

document.getElementById('toggle-grid').onchange = () => renderAsymptote(parseAsymptote(document.getElementById('code-editor').value));

document.getElementById('run-btn').onclick = () => {
  const lesson = curriculum[currentLessonIdx];
  const code = document.getElementById('code-editor').value;
  savedCodeMap[lesson.id] = code;
  saveStorage();

  const parsed = parseAsymptote(code);
  renderAsymptote(parsed);

  const feedback = document.getElementById('feedback-panel');
  const result = lesson.validate(parsed);

  if (result.pass) {
    markLessonComplete(lesson);
    feedback.innerHTML = `
      <div class="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 flex items-start space-x-2.5">
        <span class="text-emerald-600 font-bold text-base">✓</span>
        <div>
          <div class="font-bold text-xs uppercase tracking-wide text-emerald-700">Challenge Passed (+${lesson.xp} XP)</div>
          <p class="text-xs mt-0.5 leading-relaxed">${result.msg}</p>
        </div>
      </div>
    `;
  } else {
    feedback.innerHTML = `
      <div class="p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 flex items-start space-x-2.5">
        <span class="text-amber-600 font-bold text-base">!</span>
        <div>
          <div class="font-bold text-xs uppercase tracking-wide text-amber-700">Keep Trying</div>
          <p class="text-xs mt-0.5 leading-relaxed">${result.msg}</p>
        </div>
      </div>
    `;
  }
};

window.addEventListener('resize', () => {
  const lesson = curriculum[currentLessonIdx];
  if (lesson && lesson.type === 'code') renderAsymptote(parseAsymptote(document.getElementById('code-editor').value));
});

loadStorage();
loadLesson(currentLessonIdx);


