const colorMap = {
  red: '#ef4444', blue: '#2563eb', green: '#16a34a', heavygreen: '#15803d',
  yellow: '#fef08a', lightblue: '#bfdbfe', lightred: '#fecaca', lightgreen: '#bbf7d0',
  gray: '#64748b', grey: '#64748b', black: '#0f172a', white: '#ffffff', orange: '#f97316', purple: '#9333ea'
};const dirMap = { N: [0, 1], S: [0, -1], E: [1, 0], W: [-1, 0], NE: [0.75, 0.75], NW: [-0.75, 0.75], SE: [0.75, -0.75], SW: [-0.75, -0.75] };
function splitTopLevel(s, d) {
  const res = [];
  let dep = 0, q = false, cur = '';
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === '"' && s[i - 1] !== '\\') q = !q;
    if (!q) { if (c === '(' || c === '[') dep++; else if (c === ')' || c === ']') dep--; }
    if (c === d && dep === 0 && !q) { res.push(cur.trim()); cur = ''; } else cur += c;
  }
  if (cur.trim()) res.push(cur.trim());
  return res;
}
function project3D(x, y, z) {
  return { x: (y - x) * 0.866, y: z - (x + y) * 0.5 };
}
function parseAsymptote(code) {
  const st = { is3D: false, vars: {}, paths: [], circles: [], arcs: [], dots: [], labels: [], errors: [] };
  const clean = code.replace(/\/\/.*$/gm, '').trim();
  if (!cleanedCheck(clean, st)) return st;

  for (const l of code.split('\n').map(x => x.replace(/\/\/.*$/, '').trim()).filter(Boolean)) {
    if (!l.endsWith(';') && !l.endsWith('{') && !l.endsWith('}')) {
      st.errors.push(`Syntax Error: Missing semicolon <code>;</code> at the end of: <code>${escapeHtml(l)}</code>`);
      return st;
    }
  }

  const evalNum = (e) => {
    let s = e.trim();
    for (const [k, v] of Object.entries(st.vars)) {
      if (v.type === 'real') s = s.replace(new RegExp(`\\b${k}\\b`, 'g'), `(${v.val})`);
    }
    if (/^[0-9+\-*/().\s]+$/.test(s)) {
      try { return Function('"use strict"; return (' + s + ')')(); } catch { return NaN; }
    }
    return NaN;
  };

  const evalPoint = (e) => {
    const s = e.trim();
    if (st.vars[s]) {
      if (st.vars[s].type === 'pair') return { ...st.vars[s].val };
      if (st.vars[s].type === 'triple') return project3D(st.vars[s].val.x, st.vars[s].val.y, st.vars[s].val.z);
    }
    const mid = s.match(/^\(\s*([A-Za-z_]\w*)\s*\+\s*([A-Za-z_]\w*)\s*\)\s*\/\s*([0-9.]+)$/);
    if (mid && st.vars[mid[1]] && st.vars[mid[2]]) {
      const p1 = evalPoint(mid[1]), p2 = evalPoint(mid[2]), d = parseFloat(mid[3]);
      if (p1 && p2) return { x: (p1.x + p2.x) / d, y: (p1.y + p2.y) / d };
    }
    if (s.startsWith('intersectionpoint(') && s.endsWith(')')) {
      const args = splitTopLevel(s.slice(18, -1), ',');
      if (args.length === 2) {
        const seg1 = args[0].split('--').map(n => evalPoint(n.trim()));
        const seg2 = args[1].split('--').map(n => evalPoint(n.trim()));
        if (seg1.length === 2 && seg2.length === 2 && seg1[0] && seg1[1] && seg2[0] && seg2[1]) {
          const x1 = seg1[0].x, y1 = seg1[0].y, x2 = seg1[1].x, y2 = seg1[1].y;
          const x3 = seg2[0].x, y3 = seg2[0].y, x4 = seg2[1].x, y4 = seg2[1].y;
          const den = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4);
          if (Math.abs(den) > 1e-9) {
            const px = ((x1 * y2 - y1 * x2) * (x3 - x4) - (x1 - x2) * (x3 * y4 - y3 * x4)) / den;
            const py = ((x1 * y2 - y1 * x2) * (y3 - y4) - (y1 - y2) * (x3 * y4 - y3 * x4)) / den;
            return { x: px, y: py };
          }
        }
      }
      return null;
    }
    if (s.startsWith('(') && s.endsWith(')')) {
      const c = splitTopLevel(s.slice(1, -1), ',');
      if (c.length === 2) {
        const x = evalNum(c[0]), y = evalNum(c[1]);
        if (!isNaN(x) && !isNaN(y)) return { x, y };
      } else if (c.length === 3) {
        const x = evalNum(c[0]), y = evalNum(c[1]), z = evalNum(c[2]);
        if (!isNaN(x) && !isNaN(y) && !isNaN(z)) { st.is3D = true; return project3D(x, y, z); }
      }
    }
    return null;
  };

  const parsePen = (p) => {
    const r = { strokeColor: '#0f172a', dashed: false, dotted: false, lineWidth: 1.6 };
    if (!p) return r;
    for (const tok of p.split('+').map(x => x.trim())) {
      if (colorMap[tok]) r.strokeColor = colorMap[tok];
      else if (tok === 'dashed') r.dashed = true;
      else if (tok === 'dotted') r.dotted = true;
      else if (tok.startsWith('linewidth(')) {
        const w = parseFloat(tok.slice(10, -1));
        if (!isNaN(w)) r.lineWidth = Math.max(0.8, Math.min(6, w * 1.4));
      }
    }
    return r;
  };

  const getTriangleCircles = (A, B, C) => {
    const d = 2 * (A.x * (B.y - C.y) + B.x * (C.y - A.y) + C.x * (A.y - B.y));
    if (Math.abs(d) < 1e-9) return null;
    const ux = ((A.x * A.x + A.y * A.y) * (B.y - C.y) + (B.x * B.x + B.y * B.y) * (C.y - A.y) + (C.x * C.x + C.y * C.y) * (A.y - B.y)) / d;
    const uy = ((A.x * A.x + A.y * A.y) * (C.x - B.x) + (B.x * B.x + B.y * B.y) * (A.x - C.x) + (C.x * C.x + C.y * C.y) * (B.x - A.x)) / d;
    const R = Math.hypot(A.x - ux, A.y - uy);
    const a = Math.hypot(B.x - C.x, B.y - C.y), b = Math.hypot(A.x - C.x, A.y - C.y), c = Math.hypot(A.x - B.x, A.y - B.y);
    const s = (a + b + c) / 2;
    const ix = (a * A.x + b * B.x + c * C.x) / (a + b + c);
    const iy = (a * A.y + b * B.y + c * C.y) / (a + b + c);
    const ir = Math.sqrt(Math.max(0, (s - a) * (s - b) * (s - c) / s));
    return { circum: { cx: ux, cy: uy, r: R }, incirc: { cx: ix, cy: iy, r: ir } };
  };

  for (const stmt of splitTopLevel(clean, ';')) {
    if (stmt.startsWith('size(') || stmt.startsWith('unitsize(') || stmt.startsWith('import ') || stmt.startsWith('currentprojection')) {
      if (stmt.includes('three')) st.is3D = true;
      continue;
    }
    if (stmt.startsWith('real ')) {
      for (const d of splitTopLevel(stmt.slice(5), ',')) {
        const eq = d.indexOf('=');
        if (eq !== -1) { const k = d.slice(0, eq).trim(), val = evalNum(d.slice(eq + 1)); if (!isNaN(val)) st.vars[k] = { type: 'real', val }; }
      }
      continue;
    }
    if (stmt.startsWith('pair ')) {
      for (const d of splitTopLevel(stmt.slice(5), ',')) {
        const eq = d.indexOf('=');
        if (eq === -1) { st.errors.push(`Invalid pair declaration: <code>${escapeHtml(d)}</code>`); return st; }
        const k = d.slice(0, eq).trim(), pt = evalPoint(d.slice(eq + 1));
        if (!pt) { st.errors.push(`Could not evaluate point: <code>${escapeHtml(d)}</code>`); return st; }
        st.vars[k] = { type: 'pair', val: pt };
      }
      continue;
    }
    if (stmt.startsWith('triple ')) {
      st.is3D = true;
      for (const d of splitTopLevel(stmt.slice(7), ',')) {
        const eq = d.indexOf('=');
        if (eq === -1) { st.errors.push(`Invalid triple declaration: <code>${escapeHtml(d)}</code>`); return st; }
        const k = d.slice(0, eq).trim(), raw = d.slice(eq + 1).trim();
        if (raw.startsWith('(') && raw.endsWith(')')) {
          const c = splitTopLevel(raw.slice(1, -1), ',');
          if (c.length === 3) {
            const x = evalNum(c[0]), y = evalNum(c[1]), z = evalNum(c[2]);
            if (!isNaN(x) && !isNaN(y) && !isNaN(z)) { st.vars[k] = { type: 'triple', val: { x, y, z } }; continue; }
          }
        }
        st.errors.push(`Invalid 3D coordinates: <code>${escapeHtml(d)}</code>`); return st;
      }
      continue;
    }
    if (stmt.startsWith('draw(') || stmt.startsWith('filldraw(') || stmt.startsWith('fill(')) {
      const fn = stmt.slice(0, stmt.indexOf('('));
      const args = splitTopLevel(stmt.slice(stmt.indexOf('(') + 1, -1), ',');
      const g = args[0];
      const p1 = parsePen(args[1]), p2 = parsePen(args[2]);

      if (g === 'unitcube') {
        st.is3D = true;
        const O = project3D(0,0,0), X = project3D(1,0,0), Y = project3D(0,1,0), Z = project3D(0,0,1);
        const XY = project3D(1,1,0), XZ = project3D(1,0,1), YZ = project3D(0,1,1), XYZ = project3D(1,1,1);
        [[O,X,true],[O,Y,true],[O,Z,true],[Z,XZ,false],[XZ,XYZ,false],[XYZ,YZ,false],[YZ,Z,false],[X,XY,false],[XY,Y,false],[X,XZ,false],[Y,YZ,false],[XY,XYZ,false]].forEach(([a,b,dash]) => {
          st.paths.push({ points: [a,b], closed: false, strokeColor: p1.strokeColor, fillColor: null, dashed: dash, lineWidth: p1.lineWidth });
        });
        continue;
      }
      if (g.startsWith('circle(') && g.endsWith(')')) {
        const ca = splitTopLevel(g.slice(7, -1), ','), cen = evalPoint(ca[0] || ''), rad = evalNum(ca[1] || '');
        if (!cen || isNaN(rad)) { st.errors.push(`Invalid circle arguments: <code>${escapeHtml(g)}</code>`); return st; }
        st.circles.push({ cx: cen.x, cy: cen.y, r: rad, strokeColor: fn === 'filldraw' ? p2.strokeColor : p1.strokeColor, fillColor: (fn === 'fill' || fn === 'filldraw') ? p1.strokeColor : null, dashed: p1.dashed, dotted: p1.dotted, lineWidth: p1.lineWidth });
        continue;
      }
      if (g.startsWith('arc(') && g.endsWith(')')) {
        const aa = splitTopLevel(g.slice(4, -1), ',');
        if (aa.length !== 4) { st.errors.push('<code>arc(center, r, angle1, angle2)</code> requires 4 arguments.'); return st; }
        const cen = evalPoint(aa[0]), rad = evalNum(aa[1]), a1 = evalNum(aa[2]), a2 = evalNum(aa[3]);
        if (!cen || isNaN(rad) || isNaN(a1) || isNaN(a2)) { st.errors.push(`Invalid arc arguments: <code>${escapeHtml(g)}</code>`); return st; }
        st.arcs.push({ cx: cen.x, cy: cen.y, r: rad, a1, a2, strokeColor: p1.strokeColor, dashed: p1.dashed, dotted: p1.dotted, lineWidth: p1.lineWidth });
        continue;
      }
      if ((g.startsWith('circumcircle(') || g.startsWith('incircle(')) && g.endsWith(')')) {
        const isCircum = g.startsWith('circumcircle(');
        const ta = splitTopLevel(g.slice(isCircum ? 13 : 9, -1), ',');
        const A = evalPoint(ta[0] || ''), B = evalPoint(ta[1] || ''), C = evalPoint(ta[2] || '');
        if (!A || !B || !C) { st.errors.push(`Invalid triangle vertices in <code>${escapeHtml(g)}</code>`); return st; }
        const res = getTriangleCircles(A, B, C);
        if (!res) { st.errors.push('Triangle vertices cannot be collinear.'); return st; }
        const circ = isCircum ? res.circum : res.incirc;
        st.circles.push({ ...circ, strokeColor: p1.strokeColor, fillColor: null, dashed: p1.dashed, dotted: p1.dotted, lineWidth: p1.lineWidth });
        continue;
      }
      const nodes = g.split(/--|\.\./).map(x => x.trim());
      let closed = false;
      if (nodes.at(-1) === 'cycle') { closed = true; nodes.pop(); }
      const pts = [];
      for (const n of nodes) {
        const pt = evalPoint(n);
        if (!pt) { st.errors.push(`Unknown point or syntax in path: <code>${escapeHtml(n)}</code>`); return st; }
        pts.push(pt);
      }
      st.paths.push({ points: pts, closed, strokeColor: fn === 'fill' ? null : (fn === 'filldraw' ? p2.strokeColor : p1.strokeColor), fillColor: (fn === 'fill' || fn === 'filldraw') ? p1.strokeColor : null, dashed: p1.dashed || p2.dashed, dotted: p1.dotted || p2.dotted, lineWidth: p1.lineWidth });
      continue;
    }
    if (stmt.startsWith('dot(') || stmt.startsWith('label(')) {
      const isDot = stmt.startsWith('dot(');
      const args = splitTopLevel(stmt.slice(stmt.indexOf('(') + 1, -1), ',');
      if (args[0].startsWith('"')) {
        const pt = evalPoint(args[1] || '');
        if (!pt) { st.errors.push(`Invalid point in ${isDot ? 'dot' : 'label'}: <code>${escapeHtml(args[1] || '')}</code>`); return st; }
        if (isDot) st.dots.push(pt);
        st.labels.push({ text: args[0].replace(/^"|"$/g, '').replace(/\$/g, ''), x: pt.x, y: pt.y, dir: dirMap[args[2]?.trim()] || [0.5, 0.5] });
      } else {
        const pt = evalPoint(args[0]);
        if (!pt) { st.errors.push(`Invalid point in dot(): <code>${escapeHtml(args[0])}</code>`); return st; }
        st.dots.push(pt);
      }
      continue;
    }
    st.errors.push(`Unrecognized statement: <code>${escapeHtml(stmt)}</code>`);
    return st;
  }
  return st;
}
function cleanedCheck(clean, st) {
  if (!clean) { st.errors.push('Editor is empty! Write Asymptote statements ending with semicolons (;).'); return false; }
  return true;
}
function renderAsymptote(p) {
  const c = document.getElementById('asy-canvas'), w = document.getElementById('canvas-wrapper');
  const sz = Math.min(w.clientWidth - 24, 300);
  c.width = sz; c.height = sz;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, sz, sz);

  let maxE = p.is3D ? 1.8 : 6;
  p.circles.forEach(x => maxE = Math.max(maxE, Math.abs(x.cx) + x.r + 1.2, Math.abs(x.cy) + x.r + 1.2));
  p.arcs.forEach(x => maxE = Math.max(maxE, Math.abs(x.cx) + x.r + 1.2, Math.abs(x.cy) + x.r + 1.2));
  p.paths.forEach(x => x.points.forEach(pt => maxE = Math.max(maxE, Math.abs(pt.x) + 1.2, Math.abs(pt.y) + 1.2)));
  p.dots.forEach(d => maxE = Math.max(maxE, Math.abs(d.x) + 1.2, Math.abs(d.y) + 1.2));

  const cx = sz / 2, cy = sz / 2, sc = (sz / 2) / maxE;
  const toS = (x, y) => ({ sx: cx + x * sc, sy: cy - y * sc });

  if (document.getElementById('toggle-grid').checked && !p.is3D) {
    ctx.save(); ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 1; ctx.beginPath();
    ctx.moveTo(0, cy); ctx.lineTo(sz, cy); ctx.moveTo(cx, 0); ctx.lineTo(cx, sz); ctx.stroke();
    ctx.fillStyle = '#94a3b8'; ctx.font = '10px Inter, sans-serif';
    const step = maxE > 10 ? 2 : 1;
    for (let i = -Math.floor(maxE); i <= Math.floor(maxE); i += step) {
      if (i === 0) continue;
      const tx = cx + i * scaleOr(sc), ty = cy - i * sc;
      ctx.beginPath(); ctx.moveTo(tx, cy - 3); ctx.lineTo(tx, cy + 3); ctx.moveTo(cx - 3, ty); ctx.lineTo(cx + 3, ty); ctx.stroke();
      ctx.fillText(i.toString(), tx - 3, cy + 12);
    }
    ctx.restore();
  }

  p.paths.forEach(x => {
    if (!x.points.length) return;
    ctx.save(); ctx.beginPath();
    const s = toS(x.points[0].x, x.points[0].y); ctx.moveTo(s.sx, s.sy);
    x.points.slice(1).forEach(pt => { const q = toS(pt.x, pt.y); ctx.lineTo(q.sx, q.sy); });
    if (x.closed) ctx.closePath();
    if (x.fillColor) { ctx.fillStyle = x.fillColor; ctx.fill(); }
    if (x.strokeColor) {
      ctx.strokeStyle = x.strokeColor; ctx.lineWidth = x.lineWidth;
      if (x.dashed) ctx.setLineDash([6, 4]); else if (x.dotted) ctx.setLineDash([2, 3]);
      ctx.stroke();
    }
    ctx.restore();
  });

  p.circles.forEach(x => {
    ctx.save(); const q = toS(x.cx, x.cy); ctx.beginPath(); ctx.arc(q.sx, q.sy, x.r * sc, 0, Math.PI * 2);
    if (x.fillColor) { ctx.fillStyle = x.fillColor; ctx.fill(); }
    if (x.strokeColor) {
      ctx.strokeStyle = x.strokeColor; ctx.lineWidth = x.lineWidth;
      if (x.dashed) ctx.setLineDash([6, 4]); else if (x.dotted) ctx.setLineDash([2, 3]);
      ctx.stroke();
    }
    ctx.restore();
  });

  p.arcs.forEach(x => {
    ctx.save(); const q = toS(x.cx, x.cy); ctx.beginPath();
    const startRad = -x.a1 * Math.PI / 180, endRad = -x.a2 * Math.PI / 180;
    ctx.arc(q.sx, q.sy, x.r * sc, startRad, endRad, x.a2 > x.a1);
    ctx.strokeStyle = x.strokeColor; ctx.lineWidth = x.lineWidth;
    if (x.dashed) ctx.setLineDash([6, 4]);
    ctx.stroke(); ctx.restore();
  });

  p.dots.forEach(d => { const q = toS(d.x, d.y); ctx.save(); ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(q.sx, q.sy, 3.5, 0, Math.PI * 2); ctx.fill(); ctx.restore(); });
  p.labels.forEach(l => {
    const q = toS(l.x, l.y); ctx.save(); ctx.fillStyle = '#0f172a'; ctx.font = 'italic 600 14px Georgia, serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(l.text, q.sx + l.dir[0] * 14, q.sy - l.dir[1] * 14); ctx.restore();
  });
}
function scaleOr(s) { return s; }
function getMasteryMeta(level) {
  if (level === 'mastered') return { label: 'Mastered', badgeClass: 'bg-purple-100 text-purple-800', boxClass: 'bg-purple-600 text-white' };
  if (level === 'proficient') return { label: 'Proficient', badgeClass: 'bg-blue-100 text-blue-800', boxClass: 'bg-blue-500 text-white' };
  if (level === 'attempted') return { label: 'Practiced', badgeClass: 'bg-amber-100 text-amber-800', boxClass: 'bg-amber-400 text-slate-900' };
  return { label: 'Not Started', badgeClass: 'bg-slate-100 text-slate-600', boxClass: 'bg-slate-200 text-slate-600' };
}
function renderNav() {
  const nav = document.getElementById('lesson-nav');
  nav.innerHTML = '';
  let lastUnit = '';
  curriculum.forEach((it, i) => {
    if (it.unit !== lastUnit) {
      lastUnit = it.unit;
      const uHeader = document.createElement('div');
      uHeader.className = 'px-3.5 py-2 bg-slate-100/80 text-[11px] font-extrabold uppercase tracking-wider text-slate-600';
      uHeader.textContent = it.unit;
      nav.appendChild(uHeader);
    }
    const level = masteryMap[it.id] || 'none';
    const meta = getMasteryMeta(level);
    const b = document.createElement('button');
    b.className = `w-full text-left px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs transition ${i === currentLessonIdx ? 'bg-blue-50/90 border-l-4 border-blue-600 font-bold text-slate-900' : 'hover:bg-slate-50 text-slate-700'}`;
    const icon = it.type === 'sandbox' ? '🎨' : (level === 'mastered' ? '👑' : (level === 'proficient' ? '✓' : (i + 1)));
    b.innerHTML = `<div class="min-w-0 flex-1"><div class="text-[10px] text-slate-400 font-semibold">${it.badge}</div><div class="truncate mt-0.5">${it.title}</div></div><span class="w-5 h-5 rounded-sm ${it.type === 'sandbox' ? 'bg-emerald-100 text-emerald-700' : meta.boxClass} flex items-center justify-center text-[10px] font-bold flex-shrink-0">${icon}</span>`;
    b.onclick = () => loadLesson(i);
    nav.appendChild(b);
  });

  const graded = curriculum.filter(c => c.type !== 'sandbox');
  let points = 0;
  let masteredOrProf = 0;
  graded.forEach(g => {
    const lv = masteryMap[g.id];
    if (lv === 'mastered') { points += 1; masteredOrProf += 1; }
    else if (lv === 'proficient') { points += 0.75; masteredOrProf += 1; }
    else if (lv === 'attempted') { points += 0.25; }
  });
  const pct = Math.round((points / graded.length) * 100);
  document.getElementById('progress-bar').style.width = `${pct}%`;
  document.getElementById('progress-text').textContent = `${pct}% (${masteredOrProf} / ${graded.length} Skills)`;
  document.getElementById('energy-points').textContent = `${totalEP} EP`;
  document.getElementById('streak-count').textContent = `${streak}`;
}
function renderHints(lesson, skState) {
  const container = document.getElementById('hints-container');
  const btn = document.getElementById('hint-btn');
  const hints = lesson.hints || [];
  container.innerHTML = '';
  btn.textContent = `💡 Get a Step-by-Step Hint (${skState.hintsUsed}/${hints.length})`;
  btn.disabled = skState.hintsUsed >= hints.length;
  btn.classList.toggle('opacity-50', skState.hintsUsed >= hints.length);
  for (let i = 0; i < skState.hintsUsed; i++) {
    const box = document.createElement('div');
    box.className = 'p-3 bg-blue-50 border border-blue-200 rounded-lg text-xs text-blue-950 leading-relaxed';
    box.innerHTML = `<strong>Hint ${i + 1} of ${hints.length}:</strong> ${hints[i]}`;
    container.appendChild(box);
  }
}
function renderQuizChoices(lesson, skState) {
  const qo = document.getElementById('quiz-options');
  const expBox = document.getElementById('quiz-explanation-box');
  const lockBadge = document.getElementById('attempt-lock-badge');
  qo.innerHTML = '';

  if (skState.locked) {
    lockBadge.classList.remove('hidden');
    const chosenOpt = lesson.options[skState.selectedIdx];
    expBox.className = chosenOpt && chosenOpt.correct
      ? 'mt-3 p-3.5 rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-950 text-xs sm:text-sm leading-relaxed'
      : 'mt-3 p-3.5 rounded-xl border border-amber-200 bg-amber-50 text-amber-950 text-xs sm:text-sm leading-relaxed';
    expBox.innerHTML = chosenOpt && chosenOpt.correct
      ? `<strong>✓ Recorded Answer: Choice ${String.fromCharCode(65 + skState.selectedIdx)} (Correct!)</strong><p class="mt-1">${chosenOpt.explanation}</p>`
      : `<strong>✕ Recorded Answer: Choice ${String.fromCharCode(65 + skState.selectedIdx)}</strong><p class="mt-1">${chosenOpt ? chosenOpt.explanation : ''}</p><p class="mt-1.5 font-semibold">Review the per-choice explanations below to see why the correct option works.</p>`;
    expBox.classList.remove('hidden');
  } else {
    lockBadge.classList.add('hidden');
    expBox.classList.add('hidden');
  }

  lesson.options.forEach((o, idx) => {
    const wrapper = document.createElement('div');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.disabled = skState.locked;

    let style = 'border-slate-300 bg-white hover:border-blue-500 hover:bg-blue-50/40 text-slate-800';
    if (skState.locked) {
      if (o.correct) style = 'border-2 border-emerald-500 bg-emerald-50 text-emerald-950 font-semibold';
      else if (idx === skState.selectedIdx) style = 'border-2 border-rose-400 bg-rose-50 text-rose-950';
      else style = 'border-slate-200 bg-slate-50 text-slate-500';
    }
    btn.className = `w-full text-left p-3.5 rounded-xl border text-xs sm:text-sm transition flex items-start space-x-3 ${style}`;
    btn.innerHTML = `<span class="w-6 h-6 rounded-full border border-current flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">${String.fromCharCode(65 + idx)}</span><span class="leading-relaxed flex-1">${o.text}</span>`;

    if (!skState.locked) {
      btn.onclick = () => {
        skState.locked = true;
        skState.selectedIdx = idx;
        skState.attempts += 1;
        if (o.correct) {
          streak += 1;
          const earnedEP = skState.hintsUsed === 0 ? lesson.ep : Math.round(lesson.ep * 0.7);
          totalEP += earnedEP;
          masteryMap[lesson.id] = skState.hintsUsed === 0 ? 'mastered' : 'proficient';
        } else {
          streak = 0;
          if (!masteryMap[lesson.id]) masteryMap[lesson.id] = 'attempted';
        }
        saveStorage();
        loadLesson(currentLessonIdx);
      };
    }
    wrapper.appendChild(btn);

    if (skState.locked) {
      const detail = document.createElement('div');
      detail.className = `mt-1.5 ml-3 pl-3 border-l-2 text-xs leading-relaxed ${o.correct ? 'border-emerald-500 text-emerald-900' : 'border-slate-300 text-slate-600'}`;
      detail.innerHTML = `<strong>Choice ${String.fromCharCode(65 + idx)} Explanation:</strong> ${o.explanation}`;
      wrapper.appendChild(detail);
    }
    qo.appendChild(wrapper);
  });
}
function loadLesson(i) {
  currentLessonIdx = i;
  saveStorage();
  const l = curriculum[i];
  const skState = getSkillState(l.id);

  document.getElementById('lesson-unit').textContent = l.unit;
  document.getElementById('lesson-badge').textContent = l.badge;
  const pill = document.getElementById('skill-mastery-pill');
  if (l.type === 'sandbox') {
    pill.textContent = 'Free-Draw Studio';
    pill.className = 'px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800';
  } else {
    const meta = getMasteryMeta(masteryMap[l.id] || 'none');
    pill.textContent = meta.label;
    pill.className = `px-2.5 py-0.5 rounded-full text-xs font-bold ${meta.badgeClass}`;
  }

  document.getElementById('lesson-title').textContent = l.title;
  document.getElementById('lesson-body').innerHTML = l.content;
  document.getElementById('challenge-heading').textContent = l.challengeHeading;
  document.getElementById('challenge-prompt').innerHTML = l.challengePrompt;
  document.getElementById('prev-btn').disabled = i === 0;
  document.getElementById('next-btn').disabled = i === curriculum.length - 1;

  renderHints(l, skState);
  const sb = document.getElementById('sandbox-container');
  const qo = document.getElementById('quiz-options');
  const expBox = document.getElementById('quiz-explanation-box');
  const lockBadge = document.getElementById('attempt-lock-badge');
  const presetBtn = document.getElementById('load-preset-btn');
  const runBtn = document.getElementById('run-btn');

  if (l.type === 'code' || l.type === 'sandbox') {
    sb.classList.remove('hidden');
    qo.classList.add('hidden');
    expBox.classList.add('hidden');
    lockBadge.classList.add('hidden');
    presetBtn.classList.toggle('hidden', l.type !== 'sandbox');
    runBtn.textContent = l.type === 'sandbox' ? 'Compile & Render Diagram' : 'Compile & Check Answer';
    const ed = document.getElementById('code-editor');
    ed.value = savedCodeMap[l.id] ?? l.starterCode;
    document.getElementById('feedback-panel').innerHTML = l.type === 'sandbox'
      ? 'Free-Draw mode active: write any Asymptote diagram and click <strong>Compile & Render Diagram</strong>.'
      : 'Click <strong>Compile & Check Answer</strong> to render your Asymptote diagram and verify your solution.';
    renderAsymptote(parseAsymptote(ed.value));
  } else {
    sb.classList.add('hidden');
    qo.classList.remove('hidden');
    renderQuizChoices(l, skState);
  }
  renderNav();
}
// Event Listeners
document.getElementById('account-btn').onclick = () => {
  setAuthMode('signin');
  renderAccountList();
  document.getElementById('account-modal').classList.remove('hidden');
};
document.getElementById('mode-signin-btn').onclick = () => setAuthMode('signin');
document.getElementById('mode-signup-btn').onclick = () => setAuthMode('signup');
document.getElementById('switch-mode-link').onclick = () => setAuthMode(authMode === 'signin' ? 'signup' : 'signin');
document.getElementById('close-account-modal').onclick = () => document.getElementById('account-modal').classList.add('hidden');

document.querySelectorAll('.auth-tab-btn').forEach(b => b.onclick = () => {
  document.querySelectorAll('.auth-tab-btn').forEach(x => x.className = 'auth-tab-btn py-1.5 rounded-lg text-slate-600');
  b.className = 'auth-tab-btn py-1.5 rounded-lg bg-white text-slate-900 shadow-sm';
  document.querySelectorAll('.auth-tab-panel').forEach(p => p.classList.add('hidden'));
  document.getElementById(`auth-form-${b.dataset.authTab}`).classList.remove('hidden');
});

document.getElementById('auth-form-username').onsubmit = (e) => {
  e.preventDefault();
  const u = document.getElementById('input-username').value.trim(), p = document.getElementById('input-username-pass').value;
  if (!u || p.length < 4) return showAccountError('Enter username and password (min 4 chars).');
  const id = `user:${u.toLowerCase()}`;
  if (authMode === 'signin') signInExistingAccount({ id, password: p });
  else {
    if (p !== document.getElementById('input-username-pass-confirm').value) return showAccountError('Passwords do not match.');
    signUpNewAccount({ id, displayName: u, provider: 'Username', password: p, securityWord: document.getElementById('input-username-hint').value.trim() });
  }
};

document.getElementById('auth-form-email').onsubmit = (e) => {
  e.preventDefault();
  const em = document.getElementById('input-email').value.trim().toLowerCase(), p = document.getElementById('input-email-pass').value;
  if (!em.includes('@') || p.length < 4) return showAccountError('Enter email and password (min 4 chars).');
  const id = `email:${em}`;
  if (authMode === 'signin') signInExistingAccount({ id, password: p });
  else {
    if (p !== document.getElementById('input-email-pass-confirm').value) return showAccountError('Passwords do not match.');
    signUpNewAccount({ id, displayName: em, provider: 'Email', password: p, securityWord: document.getElementById('input-email-hint').value.trim() });
  }
};

document.getElementById('auth-form-phone').onsubmit = (e) => {
  e.preventDefault();
  const ph = `${document.getElementById('input-phone-code').value} ${document.getElementById('input-phone').value.replace(/[^\d]/g, '')}`;
  const p = document.getElementById('input-phone-pass').value;
  if (ph.length < 8 || p.length < 4) return showAccountError('Enter phone and password (min 4 chars).');
  const id = `phone:${ph}`;
  if (authMode === 'signin') signInExistingAccount({ id, password: p });
  else {
    if (p !== document.getElementById('input-phone-pass-confirm').value) return showAccountError('Passwords do not match.');
    signUpNewAccount({ id, displayName: ph, provider: 'Phone', password: p, securityWord: document.getElementById('input-phone-hint').value.trim() });
  }
};

document.querySelectorAll('.forgot-pass-trigger').forEach(b => b.onclick = () => {
  const pr = b.dataset.provider;
  const id = pr === 'username' ? `user:${document.getElementById('input-username').value.trim().toLowerCase()}`
    : pr === 'email' ? `email:${document.getElementById('input-email').value.trim().toLowerCase()}`
    : `phone:${document.getElementById('input-phone-code').value} ${document.getElementById('input-phone').value.replace(/[^\d]/g, '')}`;
  if (!accountsStore[id]) return showAccountError('Enter your registered account first.');
  pendingResetAccountId = id;
  document.getElementById('forgot-account-label').textContent = `Resetting: ${accountsStore[id].displayName}`;
  document.getElementById('forgot-security-group').classList.toggle('hidden', !accountsStore[id].securityWord);
  document.getElementById('forgot-pass-drawer').classList.remove('hidden');
});
document.getElementById('close-forgot-drawer').onclick = () => document.getElementById('forgot-pass-drawer').classList.add('hidden');
document.getElementById('confirm-reset-pass-btn').onclick = () => {
  const a = accountsStore[pendingResetAccountId], np = document.getElementById('forgot-new-pass').value;
  if (!a || np.length < 4) return showAccountError('New password must be at least 4 chars.');
  if (a.securityWord && document.getElementById('forgot-security-input').value.trim().toLowerCase() !== a.securityWord.toLowerCase()) return showAccountError('Security word does not match.');
  a.password = np;
  signInExistingAccount({ id: a.id, password: np });
};

document.getElementById('hint-btn').onclick = () => {
  const l = curriculum[currentLessonIdx];
  const skState = getSkillState(l.id);
  if (skState.hintsUsed < (l.hints || []).length) {
    skState.hintsUsed += 1;
    saveStorage();
    renderHints(l, skState);
  }
};

document.getElementById('prev-btn').onclick = () => currentLessonIdx > 0 && loadLesson(currentLessonIdx - 1);
document.getElementById('next-btn').onclick = () => currentLessonIdx < curriculum.length - 1 && loadLesson(currentLessonIdx + 1);
document.getElementById('reset-code-btn').onclick = () => {
  const l = curriculum[currentLessonIdx];
  document.getElementById('code-editor').value = l.starterCode;
  delete savedCodeMap[l.id];
  saveStorage();
  renderAsymptote(parseAsymptote(l.starterCode));
};
document.getElementById('load-preset-btn').onclick = () => {
  const l = curriculum[currentLessonIdx];
  if (l.presetCode) {
    document.getElementById('code-editor').value = l.presetCode;
    savedCodeMap[l.id] = l.presetCode;
    saveStorage();
    renderAsymptote(parseAsymptote(l.presetCode));
  }
};
document.getElementById('toggle-grid').onchange = () => renderAsymptote(parseAsymptote(document.getElementById('code-editor').value));

document.getElementById('run-btn').onclick = () => {
  const l = curriculum[currentLessonIdx];
  const code = document.getElementById('code-editor').value;
  savedCodeMap[l.id] = code;
  const p = parseAsymptote(code);
  renderAsymptote(p);
  const fb = document.getElementById('feedback-panel');

  if (l.type === 'sandbox') {
    saveStorage();
    fb.innerHTML = p.errors.length
      ? `<span class="text-rose-700 font-bold">Syntax Error:</span> ${p.errors[0]}`
      : `<span class="text-emerald-700 font-bold">✓ Compiled Successfully!</span> Rendered ${p.paths.length} path(s), ${p.circles.length} circle(s), and ${p.arcs.length} arc(s).`;
    return;
  }

  const skState = getSkillState(l.id);
  skState.attempts += 1;
  const res = l.validate(p);
  if (res.pass) {
    const alreadyDone = masteryMap[l.id] === 'mastered' || masteryMap[l.id] === 'proficient';
    if (!alreadyDone) {
      streak += 1;
      const firstTryNoHints = skState.attempts === 1 && skState.hintsUsed === 0;
      const earnedEP = firstTryNoHints ? l.ep : Math.round(l.ep * 0.75);
      totalEP += earnedEP;
      masteryMap[l.id] = firstTryNoHints ? 'mastered' : 'proficient';
      fb.innerHTML = `<div class="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-950"><strong>✓ Skill ${firstTryNoHints ? 'Mastered' : 'Proficient'} (+${earnedEP} EP):</strong> ${res.msg}</div>`;
    } else {
      fb.innerHTML = `<div class="p-2.5 rounded-lg bg-blue-50 border border-blue-200 text-blue-950"><strong>✓ Verified Again:</strong> ${res.msg}</div>`;
    }
  } else {
    streak = 0;
    if (!masteryMap[l.id]) masteryMap[l.id] = 'attempted';
    fb.innerHTML = `<div class="p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-950"><strong>! Not Quite Yet:</strong> ${res.msg}</div>`;
  }
  saveStorage();
  loadLesson(currentLessonIdx);
  // Restore feedback panel after loadLesson resets it
  if (res.pass) {
    const firstTryNoHints = skState.attempts === 1 && skState.hintsUsed === 0;
    fb.innerHTML = `<div class="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-950"><strong>✓ Skill ${firstTryNoHints ? 'Mastered' : 'Proficient'}:</strong> ${res.msg}</div>`;
  } else {
    fb.innerHTML = `<div class="p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-950"><strong>! Not Quite Yet:</strong> ${res.msg}</div>`;
  }
};

loadStorage();
loadLesson(currentLessonIdx);


