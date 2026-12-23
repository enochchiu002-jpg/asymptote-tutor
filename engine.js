const colorMap = {
  red: '#ef4444', blue: '#2563eb', green: '#16a34a', heavygreen: '#15803d',
  yellow: '#fef08a', lightblue: '#bfdbfe', lightred: '#fecaca', lightgreen: '#bbf7d0',
  gray: '#64748b', grey: '#64748b', lightgray: '#cbd5e1', black: '#0f172a',
  white: '#ffffff', orange: '#f97316', purple: '#9333ea'
};
const dirMap = {
  N: [0, 1], S: [0, -1], E: [1, 0], W: [-1, 0],
  NE: [0.75, 0.75], NW: [-0.75, 0.75], SE: [0.75, -0.75], SW: [-0.75, -0.75]
};
const commonTemplates = [
  {
    id: 'coord-plane',
    name: 'Coordinate Plane & Grid Axes',
    desc: 'Standard x-y coordinate axes with arrows and labels for algebra/geometry.',
    code: 'size(180);\ndraw((-5,0)--(5,0), Arrow);\ndraw((0,-5)--(0,5), Arrow);\nlabel("$x$", (5,0), E);\nlabel("$y$", (0,5), N);\ndot("$O$", (0,0), SW);\n'
  },
  {
    id: 'func-graph',
    name: 'Function Graph (import graph;)',
    desc: 'Plots y = 0.5x^2 - 2 with labeled axes.',
    code: 'size(180);\nimport graph;\nreal f(real x) { return 0.5*x^2 - 2; }\ndraw(graph(f, -3.5, 3.5), blue + linewidth(1.3));\nxaxis("$x$");\nyaxis("$y$");\n'
  },
  {
    id: 'triangle-centers',
    name: 'Triangle Circumcircle & Incircle (import geometry;)',
    desc: 'Shaded triangle with circumcircle, incircle, and labeled vertices.',
    code: 'size(180);\nimport geometry;\npair A=(-4,0), B=(4,0), C=(1,4);\nfilldraw(A--B--C--cycle, lightblue, blue);\ndraw(circumcircle(A,B,C), heavygreen + dashed);\ndraw(incircle(A,B,C), red);\ndot("$A$", A, SW); dot("$B$", B, SE); dot("$C$", C, N);\n'
  },
  {
    id: 'right-triangle-mark',
    name: 'Right Triangle with Box Mark (import olympiad;)',
    desc: '3-4-5 right triangle with rightanglemark and side labels.',
    code: 'size(160);\nimport olympiad;\npair A=(0,0), B=(4,0), C=(0,3);\ndraw(A--B--C--cycle, linewidth(1.2));\ndraw(rightanglemark(B, A, C, 8), red);\ndot("$A$", A, SW); dot("$B$", B, SE); dot("$C$", C, NW);\n'
  },
  {
    id: 'number-line',
    name: 'Number Line (-4 to 4)',
    desc: 'Horizontal number line with tick marks and highlighted points.',
    code: 'size(200);\ndraw((-4.5,0)--(4.5,0), Arrows);\ndraw((-2,-0.2)--(-2,0.2)); label("$-2$", (-2,-0.2), S);\ndraw((0,-0.2)--(0,0.2)); label("$0$", (0,-0.2), S);\ndraw((3,-0.2)--(3,0.2)); label("$3$", (3,-0.2), S);\ndot((3,0), red);\n'
  },
  {
    id: 'cube-3d',
    name: '3D Unit Cube (import three;)',
    desc: 'Isometric 3D cube with dashed hidden edges and space diagonal.',
    code: 'size(160);\nimport three;\ndraw(unitcube);\ndraw((0,0,0)--(1,1,1), red + dashed);\n'
  }
];
function setEl(id, fn) {
  const el = document.getElementById(id);
  if (el) fn(el);
}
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
function project3D(x, y, z) {
  return { x: y - 0.55 * x, y: z - 0.35 * x };
}
function parseAsymptote(code) {
  const state = { size: 150, is3D: false, vars: {}, funcs: {}, paths: [], circles: [], arcs: [], dots: [], labels: [], errors: [], imports: [], hasExplicitSize: false };
  const cleaned = code.replace(/\/\/.*$/gm, '').trim();
  if (!cleaned) {
    state.errors.push('Editor is empty! Write Asymptote statements ending with semicolons (;).');
    return state;
  }

  const rawLines = code.split('\n').map(l => l.replace(/\/\/.*$/, '').trim()).filter(Boolean);
  for (let line of rawLines) {
    if (!line.endsWith(';') && !line.endsWith('{') && !line.endsWith('}') && !line.startsWith('real ') && !line.startsWith('for')) {
      state.errors.push('Syntax Error: Missing semicolon <code>;</code> at the end of: <code>' + escapeHtml(line) + '</code>');
      return state;
    }
  }

  function evalNum(expr) {
    let s = expr.trim().replace(/\^/g, '**').replace(/\bpi\b/g, '(' + Math.PI + ')');
    for (const [k, v] of Object.entries(state.vars)) {
      if (v.type === 'real') s = s.replace(new RegExp('\\b' + k + '\\b', 'g'), '(' + v.val + ')');
    }
    if (/^[0-9+\-*/().\sMathsincoqrtabp]+$/.test(s)) {
      try {
        const fn = Function('sin', 'cos', 'tan', 'sqrt', 'abs', '"use strict"; return (' + s + ');');
        return fn(Math.sin, Math.cos, Math.tan, Math.sqrt, Math.abs);
      } catch (e) { return NaN; }
    }
    return NaN;
  }

  function evalPair(expr) {
    let s = expr.trim();
    if (state.vars[s]) {
      if (state.vars[s].type === 'pair') return { ...state.vars[s].val };
      if (state.vars[s].type === 'triple') return project3D(state.vars[s].val.x, state.vars[s].val.y, state.vars[s].val.z);
    }
    const dirMatch = s.match(/^([0-9.*+\-/()\s]+)?\s*dir\(\s*([^)]+)\s*\)$/);
    if (dirMatch) {
      const r = dirMatch[1] ? evalNum(dirMatch[1].replace(/\*\s*$/, '')) : 1;
      const deg = evalNum(dirMatch[2]);
      if (!isNaN(r) && !isNaN(deg)) {
        const rad = deg * Math.PI / 180;
        return { x: r * Math.cos(rad), y: r * Math.sin(rad) };
      }
    }
    const interMatch = s.match(/^intersectionpoint\(\s*(.+)\s*,\s*(.+)\s*\)$/);
    if (interMatch) {
      const p1 = interMatch[1].split('--').map(n => evalPair(n.trim()));
      const p2 = interMatch[2].split('--').map(n => evalPair(n.trim()));
      if (p1.length === 2 && p2.length === 2 && p1[0] && p1[1] && p2[0] && p2[1]) {
        const x1 = p1[0].x, y1 = p1[0].y, x2 = p1[1].x, y2 = p1[1].y;
        const x3 = p2[0].x, y3 = p2[0].y, x4 = p2[1].x, y4 = p2[1].y;
        const denom = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4);
        if (Math.abs(denom) > 1e-9) {
          const t = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / denom;
          return { x: x1 + t * (x2 - x1), y: y1 + t * (y2 - y1) };
        }
      }
    }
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
      } else if (coords.length === 3) {
        const x = evalNum(coords[0]), y = evalNum(coords[1]), z = evalNum(coords[2]);
        if (!isNaN(x) && !isNaN(y) && !isNaN(z)) return project3D(x, y, z);
      }
    }
    return null;
  }

  function parsePen(penStr) {
    const res = { strokeColor: '#0f172a', fillColor: null, dashed: false, dotted: false, lineWidth: 1.5, arrow: false };
    if (!penStr) return res;
    for (const tok of penStr.split('+').map(t => t.trim())) {
      if (colorMap[tok]) res.strokeColor = colorMap[tok];
      else if (tok === 'dashed') res.dashed = true;
      else if (tok === 'dotted') res.dotted = true;
      else if (tok === 'Arrow' || tok === 'Arrows') res.arrow = true;
      else if (tok.startsWith('linewidth(')) {
        const w = parseFloat(tok.slice(10, -1));
        if (!isNaN(w)) res.lineWidth = Math.max(0.8, Math.min(6, w * 1.4));
      }
    }
    return res;
  }

  const funcRegex = /real\s+([A-Za-z_]\w*)\s*\(\s*real\s+([A-Za-z_]\w*)\s*\)\s*\{\s*return\s+([^;]+);\s*\}/g;
  let cleanedNoFuncs = cleaned.replace(funcRegex, (_, fname, argName, body) => {
    state.funcs[fname] = { argName, body };
    return '';
  });

  const statements = splitTopLevel(cleanedNoFuncs, ';');
  for (const stmt of statements) {
    if (!stmt) continue;
    if (stmt.startsWith('import ')) {
      const mod = stmt.slice(7).trim();
      state.imports.push(mod);
      if (mod === 'three') state.is3D = true;
      continue;
    }
    if (stmt.startsWith('size(') || stmt.startsWith('unitsize(')) {
      const val = parseFloat(stmt.slice(stmt.indexOf('(') + 1, -1));
      if (!isNaN(val)) { state.size = val; state.hasExplicitSize = true; }
      continue;
    }
    if (stmt.startsWith('pair ')) {
      for (const d of splitTopLevel(stmt.slice(5), ',')) {
        const eqIdx = d.indexOf('=');
        if (eqIdx === -1) { state.errors.push('Invalid pair declaration: <code>' + escapeHtml(d) + '</code>'); return state; }
        const name = d.slice(0, eqIdx).trim(), pt = evalPair(d.slice(eqIdx + 1).trim());
        if (!pt) { state.errors.push('Could not evaluate pair <code>' + escapeHtml(name) + '</code>'); return state; }
        state.vars[name] = { type: 'pair', val: pt };
      }
      continue;
    }
    if (stmt.startsWith('triple ')) {
      for (const d of splitTopLevel(stmt.slice(7), ',')) {
        const eqIdx = d.indexOf('=');
        if (eqIdx !== -1) {
          const name = d.slice(0, eqIdx).trim(), raw = d.slice(eqIdx + 1).trim();
          const coords = splitTopLevel(raw.slice(1, -1), ',');
          if (coords.length === 3) {
            state.vars[name] = { type: 'triple', val: { x: evalNum(coords[0]), y: evalNum(coords[1]), z: evalNum(coords[2]) } };
          }
        }
      }
      continue;
    }
    if (stmt.startsWith('real ')) {
      for (const d of splitTopLevel(stmt.slice(5), ',')) {
        const eqIdx = d.indexOf('=');
        if (eqIdx !== -1) {
          const num = evalNum(d.slice(eqIdx + 1));
          if (!isNaN(num)) state.vars[d.slice(0, eqIdx).trim()] = { type: 'real', val: num };
        }
      }
      continue;
    }
    if (stmt.startsWith('xaxis(') || stmt.startsWith('yaxis(')) {
      const isX = stmt.startsWith('xaxis(');
      const args = splitTopLevel(stmt.slice(6, -1), ',');
      state.paths.push({ points: isX ? [{ x: -4.5, y: 0 }, { x: 4.5, y: 0 }] : [{ x: 0, y: -4.5 }, { x: 0, y: 4.5 }], closed: false, strokeColor: '#475569', lineWidth: 1.2, arrow: true });
      if (args[0] && args[0].startsWith('"')) {
        state.labels.push({ text: args[0].replace(/^"|"$/g, '').replace(/\$/g, ''), x: isX ? 4.5 : 0, y: isX ? 0 : 4.5, dir: isX ? [0.8, 0] : [0, 0.8] });
      }
      continue;
    }
    if (stmt.startsWith('draw(') || stmt.startsWith('filldraw(') || stmt.startsWith('fill(')) {
      const fnName = stmt.slice(0, stmt.indexOf('('));
      const args = splitTopLevel(stmt.slice(stmt.indexOf('(') + 1, -1), ',');
      const geom = args[0];
      const pen1 = parsePen(args[1]), pen2 = parsePen(args[2]);

      if (geom === 'unitcube') {
        const pts = [[0,0,0],[1,0,0],[1,1,0],[0,1,0],[0,0,1],[1,0,1],[1,1,1],[0,1,1]].map(c => project3D(c[0], c[1], c[2]));
        [[1,2],[2,3],[5,6],[6,7],[7,8],[8,5],[2,6],[3,7],[4,8]].forEach(([a,b]) => state.paths.push({ points: [pts[a-1], pts[b-1]], closed: false, strokeColor: pen1.strokeColor, lineWidth: 1.4 }));
        [[1,4],[1,5]].forEach(([a,b]) => state.paths.push({ points: [pts[a-1], pts[b-1]], closed: false, strokeColor: pen1.strokeColor, dashed: true, lineWidth: 1.2 }));
        continue;
      }

      if (geom.startsWith('graph(') && geom.endsWith(')')) {
        const gArgs = splitTopLevel(geom.slice(6, -1), ',');
        const fnObj = state.funcs[gArgs[0]];
        const xMin = evalNum(gArgs[1]), xMax = evalNum(gArgs[2]);
        if (fnObj && !isNaN(xMin) && !isNaN(xMax)) {
          const pts = [];
          for (let k = 0; k <= 50; k++) {
            const xv = xMin + (xMax - xMin) * (k / 50);
            const expr = fnObj.body.replace(new RegExp('\\b' + fnObj.argName + '\\b', 'g'), '(' + xv + ')').replace(/\^/g, '**');
            try {
              const yv = Function('sin', 'cos', 'tan', 'sqrt', 'abs', '"use strict"; return (' + expr + ');')(Math.sin, Math.cos, Math.tan, Math.sqrt, Math.abs);
              if (!isNaN(yv) && isFinite(yv)) pts.push({ x: xv, y: yv });
            } catch (e) {}
          }
          state.paths.push({ points: pts, closed: false, strokeColor: pen1.strokeColor, lineWidth: pen1.lineWidth });
        }
        continue;
      }

      if (geom.startsWith('rightanglemark(') || geom.startsWith('anglemark(')) {
        const isRight = geom.startsWith('rightanglemark(');
        const mArgs = splitTopLevel(geom.slice(geom.indexOf('(') + 1, -1), ',');
        const A = evalPair(mArgs[0]), B = evalPair(mArgs[1]), C = evalPair(mArgs[2]);
        if (A && B && C) {
          const u1 = Math.atan2(A.y - B.y, A.x - B.x), u2 = Math.atan2(C.y - B.y, C.x - B.x);
          const r = 0.45;
          if (isRight) {
            const p1 = { x: B.x + r * Math.cos(u1), y: B.y + r * Math.sin(u1) };
            const p3 = { x: B.x + r * Math.cos(u2), y: B.y + r * Math.sin(u2) };
            const p2 = { x: p1.x + r * Math.cos(u2), y: p1.y + r * Math.sin(u2) };
            state.paths.push({ points: [p1, p2, p3], closed: false, strokeColor: pen1.strokeColor, lineWidth: 1.2 });
          } else {
            state.arcs.push({ cx: B.x, cy: B.y, r, a1: u1 * 180 / Math.PI, a2: u2 * 180 / Math.PI, strokeColor: pen1.strokeColor, lineWidth: 1.2 });
          }
        }
        continue;
      }

      if ((geom.startsWith('circumcircle(') || geom.startsWith('incircle(')) && geom.endsWith(')')) {
        const isCircum = geom.startsWith('circumcircle(');
        const tArgs = splitTopLevel(geom.slice(geom.indexOf('(') + 1, -1), ',');
        const A = evalPair(tArgs[0]), B = evalPair(tArgs[1]), C = evalPair(tArgs[2]);
        if (A && B && C) {
          if (isCircum) {
            const D = 2 * (A.x * (B.y - C.y) + B.x * (C.y - A.y) + C.x * (A.y - B.y));
            if (Math.abs(D) > 1e-6) {
              const ux = ((A.x*A.x + A.y*A.y)*(B.y - C.y) + (B.x*B.x + B.y*B.y)*(C.y - A.y) + (C.x*C.x + C.y*C.y)*(A.y - B.y)) / D;
              const uy = ((A.x*A.x + A.y*A.y)*(C.x - B.x) + (B.x*B.x + B.y*B.y)*(A.x - C.x) + (C.x*C.x + C.y*C.y)*(B.x - A.x)) / D;
              state.circles.push({ cx: ux, cy: uy, r: Math.hypot(A.x - ux, A.y - uy), strokeColor: pen1.strokeColor, dashed: pen1.dashed, lineWidth: pen1.lineWidth });
            }
          } else {
            const a = Math.hypot(B.x - C.x, B.y - C.y), b = Math.hypot(A.x - C.x, A.y - C.y), c = Math.hypot(A.x - B.x, A.y - B.y);
            const perim = a + b + c, s = perim / 2;
            const ix = (a*A.x + b*B.x + c*C.x) / perim, iy = (a*A.y + b*B.y + c*C.y) / perim;
            const ir = Math.sqrt(Math.max(0, (s - a)*(s - b)*(s - c) / s));
            state.circles.push({ cx: ix, cy: iy, r: ir, strokeColor: pen1.strokeColor, dashed: pen1.dashed, lineWidth: pen1.lineWidth });
          }
        }
        continue;
      }

      if (geom.startsWith('circle(') && geom.endsWith(')')) {
        const cArgs = splitTopLevel(geom.slice(7, -1), ',');
        const center = evalPair(cArgs[0]), r = evalNum(cArgs[1]);
        if (!center || isNaN(r)) { state.errors.push('Invalid circle arguments: <code>' + escapeHtml(geom) + '</code>'); return state; }
        state.circles.push({
          cx: center.x, cy: center.y, r,
          strokeColor: fnName === 'fill' ? null : (fnName === 'filldraw' ? pen2.strokeColor : pen1.strokeColor),
          fillColor: (fnName === 'fill' || fnName === 'filldraw') ? pen1.strokeColor : null,
          dashed: pen1.dashed || pen2.dashed, dotted: pen1.dotted || pen2.dotted, lineWidth: pen1.lineWidth
        });
        continue;
      }

      if (geom.startsWith('arc(') && geom.endsWith(')')) {
        const aArgs = splitTopLevel(geom.slice(4, -1), ',');
        const center = evalPair(aArgs[0]), r = evalNum(aArgs[1]), a1 = evalNum(aArgs[2]), a2 = evalNum(aArgs[3]);
        if (center && !isNaN(r) && !isNaN(a1) && !isNaN(a2)) {
          state.arcs.push({ cx: center.x, cy: center.y, r, a1, a2, strokeColor: pen1.strokeColor, dashed: pen1.dashed, lineWidth: pen1.lineWidth });
        }
        continue;
      }

      const rawNodes = geom.split(/--|\.\./).map(n => n.trim());
      let closed = false;
      if (rawNodes[rawNodes.length - 1] === 'cycle') { closed = true; rawNodes.pop(); }
      const pts = [];
      for (const node of rawNodes) {
        if (node.startsWith('arc(') && node.endsWith(')')) {
          const aArgs = splitTopLevel(node.slice(4, -1), ',');
          const c = evalPair(aArgs[0]), r = evalNum(aArgs[1]), a1 = evalNum(aArgs[2]), a2 = evalNum(aArgs[3]);
          if (c && !isNaN(r)) {
            for (let k = 0; k <= 24; k++) {
              const rad = (a1 + (a2 - a1) * (k / 24)) * Math.PI / 180;
              pts.push({ x: c.x + r * Math.cos(rad), y: c.y + r * Math.sin(rad) });
            }
          }
          continue;
        }
        const pt = evalPair(node);
        if (!pt) { state.errors.push('Unknown point or syntax in path: <code>' + escapeHtml(node) + '</code>'); return state; }
        pts.push(pt);
      }
      state.paths.push({
        points: pts, closed,
        strokeColor: fnName === 'fill' ? null : (fnName === 'filldraw' ? pen2.strokeColor : pen1.strokeColor),
        fillColor: (fnName === 'fill' || fnName === 'filldraw') ? pen1.strokeColor : null,
        dashed: pen1.dashed || pen2.dashed, dotted: pen1.dotted || pen2.dotted, lineWidth: pen1.lineWidth, arrow: pen1.arrow
      });
      continue;
    }
    if (stmt.startsWith('dot(') || stmt.startsWith('label(')) {
      const isDot = stmt.startsWith('dot(');
      const args = splitTopLevel(stmt.slice(stmt.indexOf('(') + 1, -1), ',');
      if (args[0].startsWith('"')) {
        const text = args[0].replace(/^"|"$/g, '').replace(/\$/g, '');
        const pt = evalPair(args[1]);
        if (!pt) { state.errors.push('Invalid point in ' + (isDot ? 'dot' : 'label')); return state; }
        const dir = args[2] && dirMap[args[2].trim()] ? dirMap[args[2].trim()] : [0.5, 0.5];
        if (isDot) state.dots.push(pt);
        state.labels.push({ text, x: pt.x, y: pt.y, dir });
      } else {
        const pt = evalPair(args[0]);
        if (pt) state.dots.push(pt);
      }
      continue;
    }
  }
  return state;
}
function renderAsymptote(parsed) {
  const canvas = document.getElementById('asy-canvas');
  const wrapper = document.getElementById('canvas-wrapper');
  if (!canvas || !wrapper) return;
  const gridToggle = document.getElementById('toggle-grid');
  const showGrid = gridToggle ? gridToggle.checked : true;
  const sizePx = Math.min(Math.max(wrapper.clientWidth - 24, 220), 300);
  canvas.width = sizePx;
  canvas.height = sizePx;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, sizePx, sizePx);

  let maxExtent = parsed.is3D ? 1.8 : 6;
  parsed.paths.forEach(p => p.points.forEach(pt => { maxExtent = Math.max(maxExtent, Math.abs(pt.x) + 1.2, Math.abs(pt.y) + 1.2); }));
  parsed.circles.forEach(c => { maxExtent = Math.max(maxExtent, Math.abs(c.cx) + c.r + 1.2, Math.abs(c.cy) + c.r + 1.2); });
  parsed.arcs.forEach(a => { maxExtent = Math.max(maxExtent, Math.abs(a.cx) + a.r + 1.2, Math.abs(a.cy) + a.r + 1.2); });
  parsed.dots.forEach(d => { maxExtent = Math.max(maxExtent, Math.abs(d.x) + 1.2, Math.abs(d.y) + 1.2); });

  const cx = sizePx / 2, cy = sizePx / 2, scale = (sizePx / 2) / maxExtent;
  const toScreen = (x, y) => ({ sx: cx + x * scale, sy: cy - y * scale });

  if (showGrid && !parsed.is3D) {
    ctx.save();
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, cy); ctx.lineTo(sizePx, cy);
    ctx.moveTo(cx, 0); ctx.lineTo(cx, sizePx);
    ctx.stroke();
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
    if (path.fillColor) { ctx.fillStyle = path.fillColor; ctx.fill(); }
    if (path.strokeColor) {
      ctx.strokeStyle = path.strokeColor;
      ctx.lineWidth = path.lineWidth;
      if (path.dashed) ctx.setLineDash([6, 4]);
      else if (path.dotted) ctx.setLineDash([2, 3]);
      ctx.stroke();
      if (path.arrow && path.points.length >= 2) {
        const p2 = toScreen(path.points.at(-1).x, path.points.at(-1).y);
        const p1 = toScreen(path.points.at(-2).x, path.points.at(-2).y);
        const ang = Math.atan2(p2.sy - p1.sy, p2.sx - p1.sx);
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.moveTo(p2.sx, p2.sy);
        ctx.lineTo(p2.sx - 8 * Math.cos(ang - 0.4), p2.sy - 8 * Math.sin(ang - 0.4));
        ctx.lineTo(p2.sx - 8 * Math.cos(ang + 0.4), p2.sy - 8 * Math.sin(ang + 0.4));
        ctx.closePath();
        ctx.fillStyle = path.strokeColor;
        ctx.fill();
      }
    }
    ctx.restore();
  }

  for (const c of parsed.circles) {
    ctx.save();
    const center = toScreen(c.cx, c.cy);
    ctx.beginPath();
    ctx.arc(center.sx, center.sy, c.r * scale, 0, Math.PI * 2);
    if (c.fillColor) { ctx.fillStyle = c.fillColor; ctx.fill(); }
    if (c.strokeColor) {
      ctx.strokeStyle = c.strokeColor;
      ctx.lineWidth = c.lineWidth;
      if (c.dashed) ctx.setLineDash([6, 4]);
      ctx.stroke();
    }
    ctx.restore();
  }

  for (const a of parsed.arcs) {
    ctx.save();
    const center = toScreen(a.cx, a.cy);
    ctx.beginPath();
    ctx.arc(center.sx, center.sy, a.r * scale, -a.a1 * Math.PI / 180, -a.a2 * Math.PI / 180, true);
    ctx.strokeStyle = a.strokeColor;
    ctx.lineWidth = a.lineWidth;
    if (a.dashed) ctx.setLineDash([6, 4]);
    ctx.stroke();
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
    ctx.fillText(lbl.text, pt.sx + lbl.dir[0] * 14, pt.sy - lbl.dir[1] * 14);
    ctx.restore();
  }
}
function getMasteryIcon(level) {
  if (level === 'mastered') return '<span class="w-5 h-5 rounded bg-purple-600 text-white flex items-center justify-center text-[10px] font-bold" title="Mastered">👑</span>';
  if (level === 'proficient') return '<span class="w-5 h-5 rounded bg-blue-600 text-white flex items-center justify-center text-[10px] font-bold" title="Proficient">★★</span>';
  if (level === 'practiced') return '<span class="w-5 h-5 rounded bg-sky-100 text-sky-700 border border-sky-300 flex items-center justify-center text-[10px] font-bold" title="Practiced">★</span>';
  return '<span class="w-5 h-5 rounded border border-slate-300 text-slate-400 flex items-center justify-center text-[10px] font-bold">○</span>';
}
function getCurriculumList() {
  return window.curriculum || (typeof curriculum !== 'undefined' ? curriculum : []);
}
function getLessonHints(lesson) {
  if (!lesson) return [];
  if (Array.isArray(lesson.hints)) return lesson.hints;
  if (typeof lesson.hint === 'string' && lesson.hint.trim()) return [lesson.hint];
  return ['Start with size(150); and verify that every statement ends with a semicolon (;).'];
}
function updateMasteryHeader() {
  const list = getCurriculumList();
  const gradable = list.filter(c => c.type !== 'sandbox');
  if (gradable.length === 0) return;
  let pts = 0;
  let completedSkills = 0;
  gradable.forEach(c => {
    const lvl = skillMastery[c.id];
    if (lvl === 'mastered') { pts += 1; completedSkills += 1; }
    else if (lvl === 'proficient') { pts += 0.75; completedSkills += 1; }
    else if (lvl === 'practiced') { pts += 0.4; }
  });
  const pct = Math.round((pts / gradable.length) * 100);
  setEl('mastery-pct-text', el => { el.textContent = pct + '% (' + completedSkills + ' / ' + gradable.length + ' Skills)'; });
  setEl('mastery-bar', el => { el.style.width = pct + '%'; });
  setEl('energy-points', el => { el.textContent = totalEP.toLocaleString() + ' EP'; });
  setEl('streak-count', el => { el.textContent = String(currentStreak); });
  setEl('lesson-counter-badge', el => { el.textContent = (currentLessonIdx + 1) + ' / ' + list.length; });
}
function renderNav(filterText = '') {
  const nav = document.getElementById('lesson-nav');
  const list = getCurriculumList();
  if (!nav || list.length === 0) return;
  nav.innerHTML = '';
  const q = filterText.trim().toLowerCase();
  let lastUnit = '';
  list.forEach((item, idx) => {
    if (q && !item.title.toLowerCase().includes(q) && !item.unit.toLowerCase().includes(q) && !item.badge.toLowerCase().includes(q)) return;
    if (item.unit !== lastUnit) {
      lastUnit = item.unit;
      const uh = document.createElement('div');
      uh.className = 'px-3.5 py-2 bg-slate-100/90 text-[10px] font-extrabold uppercase tracking-wider text-slate-600 sticky top-0';
      uh.textContent = item.unit;
      nav.appendChild(uh);
    }
    const isActive = idx === currentLessonIdx;
    const lvl = skillMastery[item.id] || 'none';
    const btn = document.createElement('button');
    btn.className = 'w-full text-left px-3.5 py-2.5 flex items-center justify-between gap-2 transition ' + (isActive ? 'bg-blue-50/90 border-l-4 border-blue-600' : 'hover:bg-slate-50');
    btn.innerHTML = '<div class="flex-1 min-w-0"><div class="text-[10px] font-bold ' + (isActive ? 'text-blue-700' : 'text-slate-400') + '">' + item.badge + '</div><div class="text-xs font-semibold ' + (isActive ? 'text-slate-900' : 'text-slate-700') + ' mt-0.5 leading-snug break-words">' + item.title + '</div></div><div class="flex-shrink-0">' + (item.type === 'sandbox' ? '🎨' : getMasteryIcon(lvl)) + '</div>';
    btn.onclick = () => loadLesson(idx);
    nav.appendChild(btn);
  });
  updateMasteryHeader();
}
let hintStep = 0;let pendingQuizSelection = null;let isRetryMode = false;
function showNextHint() {
  const lesson = getCurriculumList()[currentLessonIdx];
  const hints = getLessonHints(lesson);
  if (hints.length === 0) return;

  let hintBox = document.getElementById('hint-text');
  const hintBtn = document.getElementById('hint-btn');
  if (!hintBox && hintBtn && hintBtn.parentElement) {
    hintBox = document.createElement('div');
    hintBox.id = 'hint-text';
    hintBox.className = 'mt-2.5 p-3 bg-blue-50 border border-blue-200 rounded-lg text-xs text-blue-900 space-y-1.5 leading-relaxed';
    hintBtn.parentElement.appendChild(hintBox);
  }
  if (!hintBox) return;

  hintBox.classList.remove('hidden');
  hintBox.style.display = 'block';
  hintStep = Math.min(hintStep + 1, hints.length);
  hintBox.innerHTML = hints
    .slice(0, hintStep)
    .map((h, i) => '<div><strong>Hint ' + (i + 1) + ':</strong> ' + h + '</div>')
    .join('');

  if (hintBtn) {
    hintBtn.textContent = hintStep < hints.length
      ? '💡 Get Next Hint (' + hintStep + '/' + hints.length + ')'
      : '💡 All Hints Shown (' + hints.length + '/' + hints.length + ')';
  }
}
function renderAttemptHistory(lessonId) {
  const container = document.getElementById('attempt-history-container');
  const listEl = document.getElementById('attempt-history-list');
  if (!container || !listEl) return;
  const records = attemptHistory[lessonId] || [];
  setEl('history-count', el => { el.textContent = records.length; });
  if (records.length === 0) {
    container.classList.add('hidden');
    return;
  }
  container.classList.remove('hidden');
  listEl.innerHTML = '';
  records.slice().reverse().forEach((rec, i) => {
    const attemptNum = records.length - i;
    const item = document.createElement('div');
    item.className = 'p-2.5 rounded-lg border text-xs ' + (rec.pass ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950' : 'bg-rose-50/70 border-rose-200 text-rose-950');
    item.innerHTML = '<div class="flex justify-between font-bold"><span>Attempt #' + attemptNum + ' • ' + (rec.pass ? '✓ Passed' : '✕ Incorrect') + '</span><span class="text-[10px] opacity-75">' + escapeHtml(rec.time || '') + '</span></div>' +
      '<div class="mt-1 font-mono text-[11px] bg-white/80 p-1.5 rounded border border-slate-200/70 overflow-x-auto whitespace-pre-wrap">' + escapeHtml(rec.submission || '') + '</div>';
    listEl.appendChild(item);
  });
}
function loadLesson(idx) {
  const list = getCurriculumList();
  if (list.length === 0) {
    setEl('lesson-title', el => { el.textContent = 'Check lessons.js: curriculum array not loaded yet.'; });
    return;
  }
  if (idx < 0 || idx >= list.length) idx = 0;
  currentLessonIdx = idx;
  hintStep = 0;
  pendingQuizSelection = null;
  saveStorage();

  const lesson = list[idx];
  const hints = getLessonHints(lesson);
  setEl('lesson-unit-tag', el => { el.textContent = lesson.unit; });
  setEl('lesson-badge', el => { el.textContent = lesson.badge; });
  setEl('lesson-title', el => { el.textContent = lesson.title; });
  setEl('lesson-body', el => { el.innerHTML = lesson.content; });
  setEl('challenge-heading', el => { el.textContent = lesson.challengeHeading; });
  setEl('challenge-prompt', el => { el.innerHTML = lesson.challengePrompt; });

  const lvl = skillMastery[lesson.id];
  setEl('skill-mastery-badge', badgeEl => {
    if (lesson.type === 'sandbox') {
      badgeEl.textContent = 'Free-Draw Mode';
      badgeEl.className = 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800';
    } else if (lvl === 'mastered') {
      badgeEl.textContent = '👑 Mastered';
      badgeEl.className = 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-100 text-purple-800';
    } else if (lvl === 'proficient') {
      badgeEl.textContent = '★★ Proficient';
      badgeEl.className = 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-800';
    } else if (lvl === 'practiced') {
      badgeEl.textContent = '★ Practiced';
      badgeEl.className = 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-sky-100 text-sky-800';
    } else {
      badgeEl.textContent = 'Not Started';
      badgeEl.className = 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-600';
    }
  });

  setEl('hint-text', el => {
    el.classList.add('hidden');
    el.style.display = 'none';
    el.innerHTML = '';
  });
  setEl('hint-btn', el => { el.textContent = '💡 Get a Step-by-Step Hint (0/' + hints.length + ')'; });
  setEl('prev-btn', el => { el.disabled = idx === 0; });
  setEl('next-btn', el => { el.disabled = idx === list.length - 1; });

  const records = attemptHistory[lesson.id] || [];
  setEl('retry-btn', el => el.classList.toggle('hidden', records.length === 0));
  setEl('confirmed-status-bar', el => el.classList.toggle('hidden', records.length === 0 || isRetryMode));
  renderAttemptHistory(lesson.id);

  if (lesson.type === 'code' || lesson.type === 'sandbox') {
    setEl('sandbox-container', el => el.classList.remove('hidden'));
    setEl('quiz-options', el => el.classList.add('hidden'));
    setEl('quiz-confirm-bar', el => el.classList.add('hidden'));
    setEl('quiz-feedback', el => el.classList.add('hidden'));
    setEl('load-preset-btn', el => el.classList.toggle('hidden', lesson.type !== 'sandbox'));
    const editor = document.getElementById('code-editor');
    const initialCode = savedCodeMap[lesson.id] !== undefined ? savedCodeMap[lesson.id] : lesson.starterCode;
    if (editor) editor.value = initialCode;
    setEl('feedback-panel', el => {
      el.innerHTML = '<p class="text-slate-600 text-xs">Click <strong>▶ Test / Preview Code</strong> (or press <strong>Ctrl+Enter</strong>) to preview, then click <strong>✓ Confirm Answer</strong> (or press <strong>Shift+Enter</strong>) to submit.</p>';
    });
    renderAsymptote(parseAsymptote(initialCode));
  } else {
    setEl('sandbox-container', el => el.classList.add('hidden'));
    setEl('quiz-options', el => el.classList.remove('hidden'));
    setEl('quiz-confirm-bar', el => el.classList.remove('hidden'));
    setEl('confirm-quiz-btn', el => { el.disabled = true; });
    const quizOptions = document.getElementById('quiz-options');
    if (quizOptions) {
      quizOptions.innerHTML = '';
      const lastRec = records.length > 0 ? records[records.length - 1] : null;
      const isLocked = lastRec !== null && !isRetryMode;

      lesson.options.forEach((opt, oIdx) => {
        const optBtn = document.createElement('button');
        const isChosen = lastRec && lastRec.selectedIdx === oIdx;
        let cls = 'w-full text-left p-3.5 rounded-lg border text-xs sm:text-sm transition flex flex-col space-y-1.5 ';
        if (isLocked) {
          if (opt.correct) cls += 'border-2 border-emerald-500 bg-emerald-50/90 text-emerald-950 font-medium';
          else if (isChosen) cls += 'border-2 border-rose-400 bg-rose-50/90 text-rose-950';
          else cls += 'border-slate-200 bg-white/80 text-slate-600';
        } else {
          cls += 'border-slate-300 bg-white hover:border-blue-500 hover:bg-blue-50/40 text-slate-800';
        }
        optBtn.className = cls;

        let html = '<div class="flex items-start space-x-3 w-full"><span class="w-6 h-6 rounded-full border border-slate-300 flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">' + String.fromCharCode(65 + oIdx) + '</span><span class="leading-relaxed break-words flex-1">' + opt.text + '</span></div>';
        if (isLocked) {
          const tag = opt.correct ? '✓ Correct Answer' : (isChosen ? '✕ Your Confirmed Choice' : 'Why this is incorrect');
          html += '<div class="ml-9 p-2.5 rounded-md text-xs leading-relaxed ' + (opt.correct ? 'bg-emerald-100/80 text-emerald-950' : 'bg-slate-100 text-slate-700') + '"><strong>' + tag + ':</strong> ' + opt.explanation + '</div>';
        }
        optBtn.innerHTML = html;

        if (!isLocked) {
          optBtn.onclick = () => {
            pendingQuizSelection = oIdx;
            setEl('confirm-quiz-btn', el => { el.disabled = false; });
            Array.from(quizOptions.children).forEach((el, i) => {
              el.className = i === oIdx
                ? 'w-full text-left p-3.5 rounded-lg border-2 border-blue-600 bg-blue-50/70 text-xs sm:text-sm text-slate-900 font-medium flex flex-col space-y-1.5'
                : 'w-full text-left p-3.5 rounded-lg border border-slate-300 bg-white hover:border-blue-500 text-xs sm:text-sm text-slate-800 flex flex-col space-y-1.5';
            });
          };
        }
        quizOptions.appendChild(optBtn);
      });

      if (isLocked) {
        setEl('quiz-confirm-bar', el => el.classList.add('hidden'));
        setEl('quiz-feedback', el => {
          el.classList.remove('hidden');
          el.className = lastRec.pass
            ? 'mt-3 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-900'
            : 'mt-3 p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900';
          el.innerHTML = lastRec.pass
            ? '<strong>✓ Confirmed Correct!</strong> All choice explanations are unlocked above. Click <strong>↻ Retry Question</strong> if you want to practice again.'
            : '<strong>✕ Answer Confirmed.</strong> Review the explanation for every option above, then click <strong>↻ Retry Question</strong> to try again!';
        });
      } else {
        setEl('quiz-feedback', el => el.classList.add('hidden'));
      }
    }
  }
  isRetryMode = false;
  const searchInp = document.getElementById('curriculum-search');
  renderNav(searchInp ? searchInp.value : '');
}
function recordAttempt(lesson, pass, submissionText, selectedIdx = null) {
  if (!attemptHistory[lesson.id]) attemptHistory[lesson.id] = [];
  const isFirstAttempt = attemptHistory[lesson.id].length === 0;
  attemptHistory[lesson.id].push({
    pass,
    submission: submissionText,
    selectedIdx,
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  });

  if (pass) {
    currentStreak += 1;
    const prev = skillMastery[lesson.id];
    if (!prev) {
      if (isFirstAttempt && hintStep === 0) {
        skillMastery[lesson.id] = 'mastered';
        totalEP += lesson.ep + 50;
      } else {
        skillMastery[lesson.id] = 'proficient';
        totalEP += lesson.ep;
      }
    } else if (prev === 'practiced') {
      skillMastery[lesson.id] = 'proficient';
      totalEP += Math.round(lesson.ep * 0.6);
    } else if (prev === 'proficient' && hintStep === 0) {
      skillMastery[lesson.id] = 'mastered';
      totalEP += 50;
    }
  } else {
    currentStreak = 0;
    const prev = skillMastery[lesson.id];
    if (!prev) {
      skillMastery[lesson.id] = 'practiced';
    } else if (prev === 'mastered') {
      skillMastery[lesson.id] = 'proficient';
    } else if (prev === 'proficient') {
      skillMastery[lesson.id] = 'practiced';
    }
  }
  saveStorage();
}
function formatAIToHtml(rawText) {
  let html = escapeHtml(rawText);
  html = html.replace(/```(?:asy|asymptote)?\n([\s\S]*?)```/g, function(_, code) {
    return '<pre class="my-2 p-2.5 rounded-lg bg-slate-900 text-emerald-300 font-mono text-[11px] overflow-x-auto border border-slate-700">' + code.trim() + '</pre>';
  });
  html = html.replace(/`([^`]+)`/g, '<code class="px-1.5 py-0.5 rounded bg-slate-100 text-indigo-700 font-mono text-[11px] border border-slate-200">$1</code>');
  html = html.replace(/\*\*([^*]+)\*\*/g, '<strong class="font-bold text-slate-900">$1</strong>');
  html = html.replace(/^•\s+(.+)$/gm, '<div class="flex items-start space-x-1.5 my-0.5"><span class="text-purple-600 font-bold">•</span><span class="flex-1">$1</span></div>');
  return html;
}
function generateAIResponse(userQuestion) {
  const list = getCurriculumList();
  const lesson = list[currentLessonIdx];
  if (!lesson) return 'Loading lesson context...';
  const hints = getLessonHints(lesson);
  const editor = document.getElementById('code-editor');
  const code = editor ? editor.value : '';
  const parsed = parseAsymptote(code);
  const masteredSkills = list.filter(c => skillMastery[c.id] === 'mastered' || skillMastery[c.id] === 'proficient');
  const q = (userQuestion || '').toLowerCase();

  let sections = [];
  sections.push('**Context:** Working on **' + lesson.badge + ' — ' + lesson.title + '** (' + masteredSkills.length + '/100 skills completed so far).');

  if (q && !q.includes('debug my current code') && !q.includes('explain my mistake') && !q.includes('guide using my learned')) {
    if (q.includes('circle') || q.includes('circumcircle') || q.includes('incircle')) {
      sections.push('**How Circles Work in Asymptote:**\n• Basic circle: `draw(circle((cx, cy), r), blue);`\n• Triangle circumcircle (needs `import geometry;`): `draw(circumcircle(A, B, C), blue);`\n• Triangle incircle (needs `import geometry;`): `draw(incircle(A, B, C), red);`\n```asy\nsize(150);\nimport geometry;\npair A=(0,0), B=(4,0), C=(0,3);\ndraw(A--B--C--cycle);\ndraw(circumcircle(A,B,C), blue);\n```');
    } else if (q.includes('angle') || q.includes('rightangle') || q.includes('olympiad')) {
      sections.push('**Marking Angles & Right Angles:**\n• Add `import olympiad;` at the top of your file.\n• For a 90° box at vertex `A`, put `A` as the **middle** argument: `draw(rightanglemark(B, A, C, 8), red);`\n• For a general angle arc at `A`: `draw(anglemark(B, A, C, 8), blue);`');
    } else if (q.includes('graph') || q.includes('plot') || q.includes('function') || q.includes('axis')) {
      sections.push('**Plotting Functions with `import graph;`:**\n• Define a real function `real f(real x) { return x^2 - 2; }` (use `^` for exponents).\n• Plot over `[a, b]`: `draw(graph(f, -2, 2), blue);`\n• Add coordinate axes: `xaxis("$x$"); yaxis("$y$");`');
    } else if (q.includes('3d') || q.includes('cube') || q.includes('triple')) {
      sections.push('**3D Solid Geometry with `import three;`:**\n• Use `triple` instead of `pair` for 3D points: `triple P = (1, 1, 1);`\n• Draw a unit cube: `draw(unitcube);`\n• Draw internal space diagonals dashed: `draw((0,0,0)--(1,1,1), red + dashed);`');
    } else if (q.includes('label') || q.includes('dot') || q.includes('direction')) {
      sections.push('**Dots & Compass Label Offsets:**\n• Use `dot("$A$", A, SW);` where the 3rd argument pushes the label away from lines (`N, S, E, W, NE, NW, SE, SW`).\n• Always wrap math symbols in `"$...$"` so AoPS renders them in LaTeX italics.');
    } else if (q.includes('fill') || q.includes('shade') || q.includes('color')) {
      sections.push('**Shading Regions Cleanly:**\n• Always close your path with `--cycle` before shading.\n• Use `filldraw(path, fill_color, border_color);` (for example: `filldraw(A--B--C--cycle, lightblue, blue);`).\n• Put `filldraw` **before** drawing interior lines or dots so the fill doesn\'t cover them.');
    } else {
      sections.push('**Answer to "' + userQuestion + '":**\n• For **' + lesson.title + '**, break your code into 4 clean lines:\n• **1. Scale & Imports:** Start with `size(150);` (plus `import geometry;` / `import olympiad;` if needed).\n• **2. Vertices:** Store coordinates in `pair` variables like `pair A = (0,0);`.\n• **3. Shading & Curves:** Use `filldraw(...)` before `draw(...)`.\n• **4. Labels:** Finish with `dot("$A$", A, SW);`.');
    }
    return sections.join('\n\n');
  }

  if (lesson.type === 'code' || lesson.type === 'sandbox') {
    const diagnostics = [];
    if (!parsed.hasExplicitSize) {
      diagnostics.push('• **Missing Scale:** Add `size(150);` on line 1 so AoPS scales your diagram cleanly.');
    }
    if (parsed.errors.length > 0) {
      diagnostics.push('• **Syntax Error:** ' + parsed.errors[0].replace(/<[^>]+>/g, ''));
    }
    if ((code.includes('circumcircle') || code.includes('incircle')) && !parsed.imports.includes('geometry')) {
      diagnostics.push('• **Missing Import:** You used `circumcircle` or `incircle` without `import geometry;` at the top.');
    }
    if ((code.includes('rightanglemark') || code.includes('anglemark')) && !parsed.imports.includes('olympiad')) {
      diagnostics.push('• **Missing Import:** Add `import olympiad;` at the top to use `rightanglemark` or `anglemark`.');
    }
    if ((code.includes('graph(') || code.includes('xaxis(')) && !parsed.imports.includes('graph')) {
      diagnostics.push('• **Missing Import:** Add `import graph;` at the top to plot functions and axes.');
    }
    if (code.includes('unitcube') && !parsed.imports.includes('three')) {
      diagnostics.push('• **Missing Import:** Add `import three;` at the top for 3D solids like `unitcube`.');
    }

    if (diagnostics.length > 0) {
      sections.push('**🐞 Code Diagnostics Found:**\n' + diagnostics.join('\n'));
    } else if (lesson.type === 'code') {
      const check = lesson.validate(parsed);
      if (!check.pass) {
        sections.push('**📐 Geometry Check (Almost There!):**\n• **What\'s missing:** ' + check.msg.replace(/<[^>]+>/g, '') + '\n• **Next Step:** ' + hints[0].replace(/<[^>]+>/g, ''));
      } else {
        sections.push('**✅ Code Verified & Ready!**\n• ' + check.msg.replace(/<[^>]+>/g, '') + '\n• Press **Shift+Enter** or click **✓ Confirm Answer** to record your Mastery tier!');
      }
    } else {
      sections.push('**🎨 Free-Draw Sandbox Analysis:**\n• Rendered **' + parsed.paths.length + '** path(s), **' + parsed.circles.length + '** circle(s), and **' + parsed.labels.length + '** label(s) cleanly with zero syntax errors!');
    }
  } else if (lesson.type === 'quiz') {
    const records = attemptHistory[lesson.id] || [];
    if (records.length > 0) {
      const last = records[records.length - 1];
      const chosenOpt = lesson.options[last.selectedIdx];
      const rightOpt = lesson.options.find(o => o.correct);
      sections.push('**📝 Checkpoint Analysis:**\n• **Your Choice:** ' + (chosenOpt ? chosenOpt.text : '') + '\n• **Why:** ' + (chosenOpt ? chosenOpt.explanation.replace(/<[^>]+>/g, '') : '') + '\n• **Correct Rule:** ' + (rightOpt ? rightOpt.explanation.replace(/<[^>]+>/g, '') : ''));
    } else {
      sections.push('**🧭 Strategy Before Confirming:**\n• ' + hints[0].replace(/<[^>]+>/g, '') + '\n• Check every option for missing semicolons `;` or mismatched 2D `pair` vs 3D `triple` types.');
    }
  }

  return sections.join('\n\n');
}
// --- Natural-Language Text Description to Asymptote Converter ---function convertDescriptionToAsy(desc) {
  const t = desc.toLowerCase();
  const lines = ['size(180);'];
  const needsGeometry = t.includes('circumcircle') || t.includes('incircle') || t.includes('orthocenter') || t.includes('centroid');
  const needsOlympiad = t.includes('right angle') || t.includes('right-angle') || t.includes('angle mark') || t.includes('tick');
  const needsGraph = t.includes('graph') || t.includes('parabola') || t.includes('function') || t.includes('axes') || t.includes('axis');
  const needsThree = t.includes('3d') || t.includes('cube') || t.includes('tetrahedron') || t.includes('pyramid') || t.includes('sphere');

  if (needsGeometry) lines.push('import geometry;');
  if (needsOlympiad) lines.push('import olympiad;');
  if (needsGraph) lines.push('import graph;');
  if (needsThree) lines.push('import three;');

  const rMatch = t.match(/radius\s*(?:of\s*)?(\d+(?:\.\d+)?)/);
  const r = rMatch ? parseFloat(rMatch[1]) : 4;

  if (needsThree) {
    if (t.includes('pyramid')) {
      lines.push('triple A=(0,0,0), B=(1,0,0), C=(1,1,0), D=(0,1,0), S=(0.5,0.5,1.2);');
      lines.push('draw(B--C--D); draw(D--A--B, dashed);');
      lines.push('draw(S--B); draw(S--C); draw(S--D); draw(S--A, dashed);');
    } else {
      lines.push('draw(unitcube);');
      if (t.includes('diagonal')) lines.push('draw((0,0,0)--(1,1,1), red + dashed);');
    }
    return lines.join('\n') + '\n';
  }

  if (needsGraph) {
    if (t.includes('cubic') || t.includes('x^3')) {
      lines.push('real f(real x) { return 0.25*x^3 - x; }');
      lines.push('draw(graph(f, -2.5, 2.5), blue + linewidth(1.2));');
    } else if (t.includes('line') || t.includes('linear')) {
      lines.push('real f(real x) { return 1.5*x + 1; }');
      lines.push('draw(graph(f, -3, 3), blue + linewidth(1.2));');
    } else {
      lines.push('real f(real x) { return 0.5*x^2 - 2; }');
      lines.push('draw(graph(f, -3.5, 3.5), blue + linewidth(1.2));');
    }
    lines.push('xaxis("$x$");\nyaxis("$y$");');
    return lines.join('\n') + '\n';
  }

  if (t.includes('circle') || t.includes('semicircle')) {
    if (t.includes('semicircle')) {
      lines.push('draw(arc((0,0), ' + r + ', 0, 180));');
      lines.push('draw((-' + r + ',0)--(' + r + ',0));');
    } else {
      lines.push('draw(circle((0,0), ' + r + '));');
    }
    if (t.includes('concentric')) {
      lines.push('draw(circle((0,0), ' + (r / 2) + '), blue + dashed);');
    }
  }

  if (t.includes('triangle')) {
    if (t.includes('right')) {
      lines.push('pair A=(0,0), B=(4,0), C=(0,3);');
      lines.push(t.includes('shade') || t.includes('fill') ? 'filldraw(A--B--C--cycle, lightblue, blue);' : 'draw(A--B--C--cycle);');
      if (needsOlympiad) lines.push('draw(rightanglemark(B, A, C, 8), red);');
      lines.push('dot("$A$", A, SW); dot("$B$", B, SE); dot("$C$", C, NW);');
    } else if (t.includes('inscribed') || t.includes('circle')) {
      const k = r / 5;
      lines.push('pair A=(-' + r + ',0), B=(' + r + ',0), C=(' + (3 * k) + ',' + (4 * k) + ');');
      lines.push(t.includes('shade') || t.includes('fill') ? 'filldraw(A--B--C--cycle, lightblue, blue);' : 'draw(A--B--C--cycle);');
      if (t.includes('altitude')) lines.push('draw(C--(' + (3 * k) + ',0), red + dashed);');
      if (t.includes('median') || t.includes('radius')) lines.push('draw((0,0)--C, red + dashed);');
      lines.push('dot("$A$", A, W); dot("$B$", B, E); dot("$C$", C, NE);');
    } else {
      lines.push('pair A=(-3,0), B=(3,0), C=(1,4);');
      lines.push(t.includes('shade') || t.includes('fill') ? 'filldraw(A--B--C--cycle, lightblue, blue);' : 'draw(A--B--C--cycle);');
      if (needsGeometry && t.includes('circumcircle')) lines.push('draw(circumcircle(A,B,C), heavygreen + dashed);');
      if (needsGeometry && t.includes('incircle')) lines.push('draw(incircle(A,B,C), red);');
      if (t.includes('altitude')) lines.push('draw(C--(1,0), dashed);');
      lines.push('dot("$A$", A, SW); dot("$B$", B, SE); dot("$C$", C, N);');
    }
  } else if (t.includes('square') || t.includes('rectangle')) {
    const s = t.includes('rectangle') ? 5 : 4;
    lines.push(t.includes('shade') || t.includes('fill') ? 'filldraw((0,0)--(' + s + ',0)--(' + s + ',4)--(0,4)--cycle, yellow, black);' : 'draw((0,0)--(' + s + ',0)--(' + s + ',4)--(0,4)--cycle);');
    if (t.includes('diagonal')) lines.push('draw((0,0)--(' + s + ',4), red + dashed);');
  } else if (t.includes('hexagon')) {
    lines.push('draw(3*dir(0)--3*dir(60)--3*dir(120)--3*dir(180)--3*dir(240)--3*dir(300)--cycle, blue);');
  } else if (lines.length === 1) {
    lines.push('pair A=(-3,0), B=(3,0), C=(0,4);');
    lines.push('filldraw(A--B--C--cycle, lightblue, blue);');
    lines.push('dot("$A$", A, SW); dot("$B$", B, SE); dot("$C$", C, N);');
  }

  return lines.join('\n') + '\n';
}
// --- Image Upload Edge/Circle/Segment Tracer to Asymptote ---function traceUploadedImageToAsy(img) {
  const off = document.createElement('canvas');
  const S = 120;
  off.width = S;
  off.height = S;
  const ctx = off.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, S, S);
  ctx.drawImage(img, 0, 0, S, S);
  const data = ctx.getImageData(0, 0, S, S).data;

  // Detect dark ink pixels
  const darkPts = [];
  let minX = S, maxX = 0, minY = S, maxY = 0;
  for (let y = 4; y < S - 4; y += 2) {
    for (let x = 4; x < S - 4; x += 2) {
      const idx = (y * S + x) * 4;
      const lum = 0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];
      if (lum < 140) {
        darkPts.push({ x, y });
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (darkPts.length < 10) {
    return 'size(180);\n// Uploaded image appears mostly blank — try a higher-contrast diagram!\ndraw(circle((0,0), 4));\n';
  }

  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  const span = Math.max(maxX - minX, maxY - minY, 20);
  const toAsy = (px, py) => ({
    x: Math.round(((px - cx) / (span / 2)) * 40) / 10,
    y: Math.round(((cy - py) / (span / 2)) * 40) / 10
  });

  // Sample extreme boundary vertices in 8 angular sectors around bounding-box center
  const sectorPts = new Array(8).fill(null);
  const sectorDist = new Array(8).fill(0);
  darkPts.forEach(pt => {
    const dx = pt.x - cx;
    const dy = cy - pt.y;
    const d = Math.hypot(dx, dy);
    if (d < span * 0.15) return;
    let ang = Math.atan2(dy, dx);
    if (ang < 0) ang += Math.PI * 2;
    const sec = Math.floor((ang / (Math.PI * 2)) * 8) % 8;
    if (d > sectorDist[sec]) {
      sectorDist[sec] = d;
      sectorPts[sec] = pt;
    }
  });

  const validExtreme = sectorPts.filter(Boolean);
  const avgR = validExtreme.reduce((acc, p) => acc + Math.hypot(p.x - cx, cy - p.y), 0) / Math.max(1, validExtreme.length);
  const varianceR = validExtreme.reduce((acc, p) => acc + Math.pow(Math.hypot(p.x - cx, cy - p.y) - avgR, 2), 0) / Math.max(1, validExtreme.length);
  const isCircular = validExtreme.length >= 6 && Math.sqrt(varianceR) / Math.max(1, avgR) < 0.14;

  const out = ['size(180);', '// Auto-traced from uploaded diagram image'];
  if (isCircular) {
    out.push('draw(circle((0,0), 4), blue + linewidth(1.2));');
    // Check if there are interior ink lines (e.g. inscribed triangle or diameter)
    const interiorCount = darkPts.filter(p => Math.hypot(p.x - cx, cy - p.y) < avgR * 0.65).length;
    if (interiorCount > 15) {
      out.push('pair A=(-4,0), B=(4,0), C=(0,4);');
      out.push('draw(A--B--C--cycle, red);');
      out.push('dot("$A$", A, W); dot("$B$", B, E); dot("$C$", C, N);');
    }
  } else {
    // Pick up to 4 sharpest hull vertices
    const hull = validExtreme.slice(0, 4).map(p => toAsy(p.x, p.y));
    if (hull.length >= 3) {
      const pathStr = hull.map(v => '(' + v.x + ',' + v.y + ')').join('--') + '--cycle';
      out.push('draw(' + pathStr + ', blue + linewidth(1.2));');
      hull.forEach((v, i) => {
        const lbl = String.fromCharCode(65 + i);
        out.push('dot("$' + lbl + '$", (' + v.x + ',' + v.y + '), NE);');
      });
    } else {
      out.push('draw((-4,0)--(4,0)--(0,4)--cycle, blue);');
    }
  }
  return out.join('\n') + '\n';
}
// --- Interactive Diagram-to-Asymptote Visual Builder (Grid + Image Upload + Text Description) ---let builderMode = 'segment';let builderPoints = [];let builderCodeLines = ['size(180);'];let uploadedBgImage = null;
function openDiagramBuilder() {
  let modal = document.getElementById('diagram-builder-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'diagram-builder-modal';
    modal.className = 'fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4';
    modal.innerHTML =
      '<div class="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-2xl w-full overflow-hidden flex flex-col max-h-[90vh]">' +
        '<div class="px-5 py-3.5 bg-emerald-50 border-b border-emerald-200 flex items-center justify-between">' +
          '<div>' +
            '<h3 class="text-base font-bold text-emerald-950">🎨 Diagram → Asymptote [asy] Converter</h3>' +
            '<p class="text-xs text-emerald-800">Convert an uploaded picture, a text description, or grid clicks into Asymptote code</p>' +
          '</div>' +
          '<button type="button" id="close-builder-modal" class="text-slate-500 hover:text-slate-800 font-bold text-lg px-2">✕</button>' +
        '</div>' +
        '<div class="px-5 pt-3 bg-slate-50 border-b border-slate-200 flex gap-2 text-xs font-bold">' +
          '<button type="button" data-btab="image" class="btab-btn px-3 py-2 rounded-t-lg bg-white border border-b-0 border-slate-200 text-emerald-700">📷 Upload Picture → [asy]</button>' +
          '<button type="button" data-btab="text" class="btab-btn px-3 py-2 rounded-t-lg text-slate-600 hover:text-slate-900">✍️ Describe Diagram → [asy]</button>' +
          '<button type="button" data-btab="grid" class="btab-btn px-3 py-2 rounded-t-lg text-slate-600 hover:text-slate-900">📐 Interactive Grid</button>' +
        '</div>' +
        '<div class="p-4 grid grid-cols-1 md:grid-cols-2 gap-4 overflow-y-auto">' +
          '<div class="space-y-3">' +
            '<div id="btab-panel-image" class="btab-panel space-y-2.5">' +
              '<label class="block p-4 border-2 border-dashed border-emerald-300 rounded-xl bg-emerald-50/50 hover:bg-emerald-50 text-center cursor-pointer transition">' +
                '<div class="text-xs font-bold text-emerald-900">Click to Upload a Geometry Diagram Image</div>' +
                '<div class="text-[11px] text-emerald-700 mt-0.5">PNG, JPG, or screenshot — auto-traces shapes & overlays on grid</div>' +
                '<input type="file" id="builder-image-input" accept="image/*" class="hidden" />' +
              '</label>' +
              '<div id="builder-img-preview-wrap" class="hidden flex flex-col items-center space-y-1.5">' +
                '<img id="builder-img-thumb" class="max-h-36 rounded-lg border border-slate-200 shadow-sm" alt="Uploaded diagram" />' +
                '<span class="text-[11px] text-emerald-700 font-semibold">✓ Image analyzed! Edit or refine the generated [asy] on the right.</span>' +
              '</div>' +
            '</div>' +
            '<div id="btab-panel-text" class="btab-panel hidden space-y-2.5">' +
              '<label class="block text-xs font-bold text-slate-800">Describe the diagram you want:</label>' +
              '<textarea id="builder-desc-input" rows="4" placeholder="e.g., A circle of radius 5 with an inscribed right triangle, shaded in lightblue, with a dashed altitude and labeled vertices" class="w-full rounded-xl border border-slate-300 p-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"></textarea>' +
              '<button type="button" id="builder-desc-convert-btn" class="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs py-2 rounded-lg">✨ Convert Description to [asy]</button>' +
            '</div>' +
            '<div id="btab-panel-grid" class="btab-panel hidden space-y-2">' +
              '<div class="flex flex-wrap gap-1.5 text-[11px] font-semibold">' +
                '<button type="button" data-btool="point" class="btool-btn px-2 py-1 rounded border border-slate-300 bg-white">📍 Point</button>' +
                '<button type="button" data-btool="segment" class="btool-btn px-2 py-1 rounded border border-emerald-600 bg-emerald-600 text-white">📏 Segment</button>' +
                '<button type="button" data-btool="triangle" class="btool-btn px-2 py-1 rounded border border-slate-300 bg-white">📐 Triangle</button>' +
                '<button type="button" data-btool="circle" class="btool-btn px-2 py-1 rounded border border-slate-300 bg-white">⭕ Circle</button>' +
              '</div>' +
              '<div class="border border-slate-300 rounded-xl bg-slate-50 p-2 flex flex-col items-center">' +
                '<canvas id="builder-grid-canvas" width="240" height="240" class="cursor-crosshair bg-white rounded-lg border border-slate-200"></canvas>' +
                '<div id="builder-status" class="mt-1 text-[11px] text-slate-600">Click grid intersections (-5 to 5)</div>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div class="flex flex-col space-y-2.5">' +
            '<div class="flex items-center justify-between">' +
              '<span class="text-xs font-bold uppercase text-slate-600">Generated [asy] Code</span>' +
              '<button type="button" id="builder-clear-btn" class="text-xs text-rose-600 hover:underline font-semibold">Reset</button>' +
            '</div>' +
            '<textarea id="builder-code-output" rows="10" class="w-full flex-1 rounded-xl bg-slate-900 text-emerald-300 font-mono text-xs p-3 focus:outline-none"></textarea>' +
            '<button type="button" id="builder-insert-btn" class="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs py-2.5 rounded-xl shadow">✓ Insert Code into Main Editor & Preview</button>' +
          '</div>' +
        '</div>' +
      '</div>';
    document.body.appendChild(modal);

    modal.querySelector('#close-builder-modal').onclick = () => modal.classList.add('hidden');

    modal.querySelectorAll('.btab-btn').forEach(tabBtn => {
      tabBtn.onclick = () => {
        const target = tabBtn.dataset.btab;
        modal.querySelectorAll('.btab-btn').forEach(b => {
          b.className = b === tabBtn
            ? 'btab-btn px-3 py-2 rounded-t-lg bg-white border border-b-0 border-slate-200 text-emerald-700'
            : 'btab-btn px-3 py-2 rounded-t-lg text-slate-600 hover:text-slate-900';
        });
        modal.querySelectorAll('.btab-panel').forEach(p => p.classList.add('hidden'));
        const panel = modal.querySelector('#btab-panel-' + target);
        if (panel) panel.classList.remove('hidden');
        if (target === 'grid') drawBuilderCanvas();
      };
    });

    modal.querySelector('#builder-image-input').onchange = (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        const img = new Image();
        img.onload = () => {
          uploadedBgImage = img;
          const thumb = modal.querySelector('#builder-img-thumb');
          if (thumb) thumb.src = ev.target.result;
          const wrap = modal.querySelector('#builder-img-preview-wrap');
          if (wrap) wrap.classList.remove('hidden');
          const generated = traceUploadedImageToAsy(img);
          builderCodeLines = generated.trim().split('\n');
          syncBuilderOutput();
          drawBuilderCanvas();
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    };

    modal.querySelector('#builder-desc-convert-btn').onclick = () => {
      const desc = modal.querySelector('#builder-desc-input').value.trim();
      if (!desc) return;
      const generated = convertDescriptionToAsy(desc);
      builderCodeLines = generated.trim().split('\n');
      syncBuilderOutput();
    };

    modal.querySelectorAll('.btool-btn').forEach(btn => {
      btn.onclick = () => {
        builderMode = btn.dataset.btool;
        builderPoints = [];
        modal.querySelectorAll('.btool-btn').forEach(b => {
          b.className = b === btn
            ? 'btool-btn px-2 py-1 rounded border border-emerald-600 bg-emerald-600 text-white'
            : 'btool-btn px-2 py-1 rounded border border-slate-300 bg-white';
        });
        updateBuilderStatus();
      };
    });

    modal.querySelector('#builder-clear-btn').onclick = () => {
      builderPoints = [];
      uploadedBgImage = null;
      builderCodeLines = ['size(180);'];
      syncBuilderOutput();
      drawBuilderCanvas();
    };

    modal.querySelector('#builder-insert-btn').onclick = () => {
      const code = modal.querySelector('#builder-code-output').value;
      setEl('code-editor', ed => { ed.value = code; });
      const lesson = getCurriculumList()[currentLessonIdx];
      if (lesson) savedCodeMap[lesson.id] = code;
      saveStorage();
      renderAsymptote(parseAsymptote(code));
      modal.classList.add('hidden');
    };

    const bCanvas = modal.querySelector('#builder-grid-canvas');
    bCanvas.onclick = (e) => {
      const rect = bCanvas.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      const gx = Math.round((px - 120) / 20);
      const gy = Math.round((120 - py) / 20);
      const pt = { x: Math.max(-5, Math.min(5, gx)), y: Math.max(-5, Math.min(5, gy)) };

      if (builderMode === 'point') {
        const labelChar = String.fromCharCode(65 + (builderCodeLines.length % 26));
        builderCodeLines.push('dot("$' + labelChar + '$", (' + pt.x + ',' + pt.y + '), NE);');
        builderPoints = [];
      } else if (builderMode === 'segment') {
        builderPoints.push(pt);
        if (builderPoints.length === 2) {
          builderCodeLines.push('draw((' + builderPoints[0].x + ',' + builderPoints[0].y + ')--(' + builderPoints[1].x + ',' + builderPoints[1].y + '));');
          builderPoints = [];
        }
      } else if (builderMode === 'triangle') {
        builderPoints.push(pt);
        if (builderPoints.length === 3) {
          builderCodeLines.push('filldraw((' + builderPoints[0].x + ',' + builderPoints[0].y + ')--(' + builderPoints[1].x + ',' + builderPoints[1].y + ')--(' + builderPoints[2].x + ',' + builderPoints[2].y + ')--cycle, lightblue, blue);');
          builderPoints = [];
        }
      } else if (builderMode === 'circle') {
        builderPoints.push(pt);
        if (builderPoints.length === 2) {
          const r = Math.round(Math.hypot(builderPoints[1].x - builderPoints[0].x, builderPoints[1].y - builderPoints[0].y) * 10) / 10 || 1;
          builderCodeLines.push('draw(circle((' + builderPoints[0].x + ',' + builderPoints[0].y + '), ' + r + '), blue);');
          builderPoints = [];
        }
      }
      updateBuilderStatus();
      syncBuilderOutput();
      drawBuilderCanvas();
    };
  }
  modal.classList.remove('hidden');
  updateBuilderStatus();
  syncBuilderOutput();
  drawBuilderCanvas();
}
function updateBuilderStatus() {
  const st = document.getElementById('builder-status');
  if (!st) return;
  if (builderMode === 'point') st.textContent = 'Mode: Point — Click grid to place labeled dot';
  else if (builderMode === 'segment') st.textContent = 'Mode: Segment — Click ' + (2 - builderPoints.length) + ' more point(s)';
  else if (builderMode === 'triangle') st.textContent = 'Mode: Triangle — Click ' + (3 - builderPoints.length) + ' more vertex(es)';
  else if (builderMode === 'circle') st.textContent = builderPoints.length === 0 ? 'Mode: Circle — Click center' : 'Mode: Circle — Click edge point';
}
function syncBuilderOutput() {
  setEl('builder-code-output', out => { out.value = builderCodeLines.join('\n') + '\n'; });
}
function drawBuilderCanvas() {
  const c = document.getElementById('builder-grid-canvas');
  if (!c) return;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 240, 240);
  if (uploadedBgImage) {
    ctx.save();
    ctx.globalAlpha = 0.25;
    ctx.drawImage(uploadedBgImage, 20, 20, 200, 200);
    ctx.restore();
  }
  for (let i = -5; i <= 5; i++) {
    const pos = 120 + i * 20;
    ctx.strokeStyle = i === 0 ? '#64748b' : '#e2e8f0';
    ctx.lineWidth = i === 0 ? 1.5 : 1;
    ctx.beginPath(); ctx.moveTo(pos, 10); ctx.lineTo(pos, 230); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(10, pos); ctx.lineTo(230, pos); ctx.stroke();
  }
  const parsed = parseAsymptote(builderCodeLines.join('\n'));
  const toS = (x, y) => ({ sx: 120 + x * 20, sy: 120 - y * 20 });
  parsed.paths.forEach(p => {
    if (!p.points.length) return;
    ctx.beginPath();
    const s = toS(p.points[0].x, p.points[0].y);
    ctx.moveTo(s.sx, s.sy);
    p.points.slice(1).forEach(pt => { const q = toS(pt.x, pt.y); ctx.lineTo(q.sx, q.sy); });
    if (p.closed) ctx.closePath();
    if (p.fillColor) { ctx.fillStyle = p.fillColor; ctx.fill(); }
    ctx.strokeStyle = p.strokeColor || '#0f172a'; ctx.lineWidth = 1.5; ctx.stroke();
  });
  parsed.circles.forEach(ci => {
    const q = toS(ci.cx, ci.cy);
    ctx.beginPath(); ctx.arc(q.sx, q.sy, ci.r * 20, 0, Math.PI * 2);
    ctx.strokeStyle = ci.strokeColor || '#2563eb'; ctx.lineWidth = 1.5; ctx.stroke();
  });
  parsed.dots.forEach(d => {
    const q = toS(d.x, d.y);
    ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(q.sx, q.sy, 3.5, 0, Math.PI * 2); ctx.fill();
  });
  builderPoints.forEach(bp => {
    const q = toS(bp.x, bp.y);
    ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(q.sx, q.sy, 4.5, 0, Math.PI * 2); ctx.fill();
  });
}
function ensureAIModalExists() {
  let modal = document.getElementById('ai-modal');
  let chatBox = document.getElementById('ai-chat-messages');
  if (modal && chatBox) return { modal, chatBox };

  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'ai-modal';
    modal.className = 'fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4';
    modal.innerHTML =
      '<div class="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-xl w-full overflow-hidden flex flex-col max-h-[85vh]">' +
        '<div class="px-5 py-3.5 bg-purple-50 border-b border-purple-200 flex items-center justify-between">' +
          '<div>' +
            '<h3 class="text-base font-bold text-purple-950">✨ AI Asymptote Tutor & Diagram Converter</h3>' +
            '<p class="text-xs text-purple-800">Context-aware code analysis, Q&A, image & text-to-[asy] tools</p>' +
          '</div>' +
          '<button type="button" id="close-ai-modal" class="text-slate-500 hover:text-slate-800 font-bold text-lg px-2">✕</button>' +
        '</div>' +
        '<div class="p-3 bg-slate-50 border-b border-slate-200 flex flex-wrap gap-2">' +
          '<button type="button" class="ai-quick-prompt bg-white border border-slate-300 hover:bg-purple-50 text-xs font-semibold px-3 py-1.5 rounded-lg">🐞 Debug My Current Code</button>' +
          '<button type="button" class="ai-quick-prompt bg-white border border-slate-300 hover:bg-purple-50 text-xs font-semibold px-3 py-1.5 rounded-lg">🔍 Explain My Mistake / Answer</button>' +
          '<button type="button" id="open-builder-from-ai" class="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold px-3 py-1.5 rounded-lg">🎨 Image / Text → [asy]</button>' +
        '</div>' +
        '<div id="ai-chat-messages" class="p-4 space-y-3 overflow-y-auto flex-1 bg-slate-50/50 min-h-[220px]"></div>' +
        '<form id="ai-chat-form" class="p-3 bg-white border-t border-slate-200 flex gap-2">' +
          '<input id="ai-chat-input" type="text" placeholder="Ask about circles, imports, angles, or your code..." class="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-purple-500" />' +
          '<button type="submit" class="bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs px-4 py-2 rounded-lg">Ask AI</button>' +
        '</form>' +
      '</div>';
    document.body.appendChild(modal);
    modal.querySelector('#close-ai-modal').onclick = () => modal.classList.add('hidden');
    const bBtn = modal.querySelector('#open-builder-from-ai');
    if (bBtn) bBtn.onclick = () => { modal.classList.add('hidden'); openDiagramBuilder(); };
    modal.querySelectorAll('.ai-quick-prompt').forEach(btn => {
      btn.onclick = () => {
        const q = btn.textContent.trim();
        appendAIMessage('user', q);
        appendAIMessage('ai', generateAIResponse(q));
      };
    });
    modal.querySelector('#ai-chat-form').onsubmit = (e) => {
      e.preventDefault();
      const inp = modal.querySelector('#ai-chat-input');
      const q = inp.value.trim();
      if (!q) return;
      inp.value = '';
      appendAIMessage('user', q);
      appendAIMessage('ai', generateAIResponse(q));
    };
  }
  chatBox = document.getElementById('ai-chat-messages');
  return { modal, chatBox };
}
function appendAIMessage(role, text) {
  const { chatBox } = ensureAIModalExists();
  if (!chatBox) return;
  const div = document.createElement('div');
  if (role === 'user') {
    div.className = 'ml-8 p-3 rounded-xl bg-indigo-600 text-white text-xs leading-relaxed';
    div.textContent = text;
  } else {
    div.className = 'mr-4 p-3.5 rounded-xl bg-white border border-slate-200 text-slate-800 text-xs leading-relaxed shadow-sm space-y-1.5';
    div.innerHTML = formatAIToHtml(text);
  }
  chatBox.appendChild(div);
  chatBox.scrollTop = chatBox.scrollHeight;
}
function openAITutor(autoPrompt = '') {
  const { modal, chatBox } = ensureAIModalExists();
  modal.classList.remove('hidden');
  if (chatBox && chatBox.children.length === 0) {
    appendAIMessage('ai', 'Hi! I\'m your **AoPS Asymptote AI Tutor**. I inspect your `[asy]` code line-by-line, explain quiz choices, and include **🎨 Image / Text → [asy]** to convert uploaded pictures or text descriptions into Asymptote code!');
  }
  if (autoPrompt) {
    appendAIMessage('user', autoPrompt);
    appendAIMessage('ai', generateAIResponse(autoPrompt));
  }
}
function renderTemplatesList() {
  const list = document.getElementById('templates-list');
  if (!list) return;
  list.innerHTML = '';
  commonTemplates.forEach(tpl => {
    const card = document.createElement('div');
    card.className = 'p-3.5 rounded-xl border border-slate-200 bg-slate-50 space-y-2';
    card.innerHTML = '<div class="flex flex-wrap items-center justify-between gap-2">' +
        '<div><div class="text-xs font-bold text-slate-900">' + escapeHtml(tpl.name) + '</div><div class="text-[11px] text-slate-500">' + escapeHtml(tpl.desc) + '</div></div>' +
        '<button type="button" class="insert-tpl-btn bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs px-3 py-1.5 rounded-lg">Insert into Editor</button>' +
      '</div>' +
      '<pre class="bg-slate-900 text-slate-100 p-2.5 rounded-lg text-[11px] font-mono overflow-x-auto">' + escapeHtml(tpl.code) + '</pre>';
    card.querySelector('.insert-tpl-btn').onclick = () => {
      const cList = getCurriculumList();
      setEl('code-editor', ed => { ed.value = tpl.code; });
      if (cList[currentLessonIdx]) savedCodeMap[cList[currentLessonIdx].id] = tpl.code;
      saveStorage();
      renderAsymptote(parseAsymptote(tpl.code));
      setEl('templates-modal', el => el.classList.add('hidden'));
    };
    list.appendChild(card);
  });
}
function runTestPreview() {
  const lesson = getCurriculumList()[currentLessonIdx];
  if (!lesson) return;
  const editor = document.getElementById('code-editor');
  const code = editor ? editor.value : '';
  savedCodeMap[lesson.id] = code;
  saveStorage();
  const parsed = parseAsymptote(code);
  renderAsymptote(parsed);
  setEl('feedback-panel', fb => {
    if (parsed.errors.length > 0) {
      fb.innerHTML = '<div class="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-900 text-xs"><strong>Preview Syntax Error:</strong> ' + parsed.errors[0] + '</div>';
    } else {
      fb.innerHTML = '<div class="p-2.5 rounded-lg bg-sky-50 border border-sky-200 text-sky-900 text-xs"><strong>▶ Preview Rendered!</strong> No points locked yet. Click <strong>✓ Confirm Answer</strong> (or press <strong>Shift+Enter</strong>) when ready.</div>';
    }
  });
}
function runConfirmCode() {
  const lesson = getCurriculumList()[currentLessonIdx];
  if (!lesson) return;
  const editor = document.getElementById('code-editor');
  const code = editor ? editor.value : '';
  savedCodeMap[lesson.id] = code;
  const parsed = parseAsymptote(code);
  renderAsymptote(parsed);

  if (lesson.type === 'sandbox') {
    recordAttempt(lesson, true, code);
    renderAttemptHistory(lesson.id);
    setEl('retry-btn', el => el.classList.remove('hidden'));
    setEl('feedback-panel', fb => {
      fb.innerHTML = '<div class="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs"><strong>✓ Snapshot Saved!</strong> Your custom Asymptote diagram has been saved to Attempt History.</div>';
    });
    return;
  }

  const res = lesson.validate(parsed);
  recordAttempt(lesson, res.pass, code);
  isRetryMode = false;
  loadLesson(currentLessonIdx);
  setEl('feedback-panel', fbAfter => {
    if (res.pass) {
      fbAfter.innerHTML = '<div class="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs"><strong>✓ Confirmed & Passed!</strong> ' + res.msg + '</div>';
    } else {
      fbAfter.innerHTML = '<div class="p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-xs"><strong>✕ Confirmed — Not Quite Yet:</strong> ' + res.msg + ' (Click <strong>✨ Ask AI to Explain</strong> or <strong>↻ Retry Question</strong>!)</div>';
    }
  });
}
function runConfirmQuiz() {
  const lesson = getCurriculumList()[currentLessonIdx];
  if (!lesson || pendingQuizSelection === null) return;
  const opt = lesson.options[pendingQuizSelection];
  recordAttempt(lesson, opt.correct, 'Choice ' + String.fromCharCode(65 + pendingQuizSelection) + ': ' + opt.text, pendingQuizSelection);
  isRetryMode = false;
  loadLesson(currentLessonIdx);
}
function injectDiagramBuilderButton() {
  const tplBtn = document.getElementById('templates-btn');
  if (tplBtn && !document.getElementById('diagram-builder-btn')) {
    const bBtn = document.createElement('button');
    bBtn.id = 'diagram-builder-btn';
    bBtn.type = 'button';
    bBtn.className = 'bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition';
    bBtn.textContent = '🎨 Diagram → [asy]';
    bBtn.onclick = openDiagramBuilder;
    tplBtn.parentElement.insertBefore(bBtn, tplBtn.nextSibling);
  }
}
function bindAllUIEvents() {
  injectDiagramBuilderButton();
  setEl('test-btn', btn => { btn.onclick = runTestPreview; });
  setEl('run-btn', btn => { btn.onclick = runConfirmCode; });
  setEl('confirm-quiz-btn', btn => { btn.onclick = runConfirmQuiz; });

  setEl('retry-btn', btn => {
    btn.onclick = () => {
      isRetryMode = true;
      loadLesson(currentLessonIdx);
    };
  });

  setEl('toggle-history-btn', btn => {
    btn.onclick = () => setEl('attempt-history-list', el => el.classList.toggle('hidden'));
  });

  setEl('prev-btn', btn => { btn.onclick = () => currentLessonIdx > 0 && loadLesson(currentLessonIdx - 1); });
  setEl('next-btn', btn => { btn.onclick = () => currentLessonIdx < getCurriculumList().length - 1 && loadLesson(currentLessonIdx + 1); });
  setEl('curriculum-search', inp => { inp.oninput = (e) => renderNav(e.target.value); });

  setEl('reset-code-btn', btn => {
    btn.onclick = () => {
      const l = getCurriculumList()[currentLessonIdx];
      if (!l) return;
      setEl('code-editor', ed => { ed.value = l.starterCode; });
      delete savedCodeMap[l.id];
      saveStorage();
      renderAsymptote(parseAsymptote(l.starterCode));
    };
  });

  setEl('load-preset-btn', btn => {
    btn.onclick = () => {
      const l = getCurriculumList()[currentLessonIdx];
      if (l && l.presetCode) {
        setEl('code-editor', ed => { ed.value = l.presetCode; });
        renderAsymptote(parseAsymptote(l.presetCode));
      }
    };
  });

  setEl('toggle-grid', inp => {
    inp.onchange = () => {
      const ed = document.getElementById('code-editor');
      renderAsymptote(parseAsymptote(ed ? ed.value : ''));
    };
  });

  setEl('templates-btn', btn => { btn.onclick = () => { renderTemplatesList(); setEl('templates-modal', el => el.classList.remove('hidden')); }; });
  setEl('open-templates-side-btn', btn => { btn.onclick = () => { renderTemplatesList(); setEl('templates-modal', el => el.classList.remove('hidden')); }; });
  setEl('close-templates-modal', btn => { btn.onclick = () => setEl('templates-modal', el => el.classList.add('hidden')); });

  document.querySelectorAll('.quick-tpl-btn').forEach(btn => {
    btn.onclick = () => {
      const tpl = commonTemplates.find(t => t.id === btn.dataset.tpl);
      if (tpl) {
        setEl('code-editor', ed => { ed.value = tpl.code; });
        renderAsymptote(parseAsymptote(tpl.code));
      }
    };
  });

  setEl('ai-tutor-btn', btn => { btn.onclick = () => openAITutor(''); });
  setEl('explain-answer-ai-btn', btn => { btn.onclick = () => openAITutor('Explain my current answer or any mistakes I made on this question.'); });
  setEl('debug-code-ai-btn', btn => { btn.onclick = () => openAITutor('Debug my Asymptote code and check for syntax or geometry errors.'); });
  setEl('close-ai-modal', btn => { btn.onclick = () => setEl('ai-modal', el => el.classList.add('hidden')); });

  document.querySelectorAll('.ai-quick-prompt').forEach(btn => {
    btn.onclick = () => {
      const q = btn.textContent.trim();
      appendAIMessage('user', q);
      appendAIMessage('ai', generateAIResponse(q));
    };
  });

  setEl('ai-chat-form', form => {
    form.onsubmit = (e) => {
      e.preventDefault();
      const inp = document.getElementById('ai-chat-input');
      const q = inp ? inp.value.trim() : '';
      if (!q) return;
      inp.value = '';
      appendAIMessage('user', q);
      appendAIMessage('ai', generateAIResponse(q));
    };
  });

  setEl('account-btn', btn => { btn.onclick = () => { setAuthMode('signin'); renderAccountList(); setEl('account-modal', el => el.classList.remove('hidden')); }; });
  setEl('mode-signin-btn', btn => { btn.onclick = () => setAuthMode('signin'); });
  setEl('mode-signup-btn', btn => { btn.onclick = () => setAuthMode('signup'); });
  setEl('switch-mode-link', btn => { btn.onclick = () => setAuthMode(authMode === 'signin' ? 'signup' : 'signin'); });
  setEl('close-account-modal', btn => { btn.onclick = () => setEl('account-modal', el => el.classList.add('hidden')); });

  document.querySelectorAll('.auth-tab-btn').forEach(b => {
    b.onclick = () => {
      document.querySelectorAll('.auth-tab-btn').forEach(x => { x.className = 'auth-tab-btn py-1.5 rounded-lg text-slate-600'; });
      b.className = 'auth-tab-btn py-1.5 rounded-lg bg-white text-slate-900 shadow-sm';
      document.querySelectorAll('.auth-tab-panel').forEach(p => p.classList.add('hidden'));
      setEl('auth-form-' + b.dataset.authTab, p => p.classList.remove('hidden'));
    };
  });

  setEl('auth-form-username', form => {
    form.onsubmit = (e) => {
      e.preventDefault();
      const u = document.getElementById('input-username').value.trim(), p = document.getElementById('input-username-pass').value;
      if (!u || p.length < 4) return showAccountError('Enter username and password (min 4 chars).');
      const id = 'user:' + u.toLowerCase();
      if (authMode === 'signin') signInExistingAccount({ id, password: p });
      else {
        if (p !== document.getElementById('input-username-pass-confirm').value) return showAccountError('Passwords do not match.');
        signUpNewAccount({ id, displayName: u, provider: 'Username', password: p, securityWord: document.getElementById('input-username-hint').value.trim() });
      }
    };
  });

  setEl('auth-form-email', form => {
    form.onsubmit = (e) => {
      e.preventDefault();
      const em = document.getElementById('input-email').value.trim().toLowerCase(), p = document.getElementById('input-email-pass').value;
      if (!em.includes('@') || p.length < 4) return showAccountError('Enter email and password (min 4 chars).');
      const id = 'email:' + em;
      if (authMode === 'signin') signInExistingAccount({ id, password: p });
      else {
        if (p !== document.getElementById('input-email-pass-confirm').value) return showAccountError('Passwords do not match.');
        signUpNewAccount({ id, displayName: em, provider: 'Email', password: p, securityWord: document.getElementById('input-email-hint').value.trim() });
      }
    };
  });

  setEl('auth-form-phone', form => {
    form.onsubmit = (e) => {
      e.preventDefault();
      const ph = document.getElementById('input-phone-code').value + ' ' + document.getElementById('input-phone').value.replace(/[^\d]/g, ''), p = document.getElementById('input-phone-pass').value;
      if (ph.length < 8 || p.length < 4) return showAccountError('Enter phone and password (min 4 chars).');
      const id = 'phone:' + ph;
      if (authMode === 'signin') signInExistingAccount({ id, password: p });
      else {
        if (p !== document.getElementById('input-phone-pass-confirm').value) return showAccountError('Passwords do not match.');
        signUpNewAccount({ id, displayName: ph, provider: 'Phone', password: p, securityWord: document.getElementById('input-phone-hint').value.trim() });
      }
    };
  });

  document.querySelectorAll('.forgot-pass-trigger').forEach(b => {
    b.onclick = () => {
      const pr = b.dataset.provider;
      const id = pr === 'username' ? 'user:' + document.getElementById('input-username').value.trim().toLowerCase() : pr === 'email' ? 'email:' + document.getElementById('input-email').value.trim().toLowerCase() : 'phone:' + document.getElementById('input-phone-code').value + ' ' + document.getElementById('input-phone').value.replace(/[^\d]/g, '');
      if (!accountsStore[id]) return showAccountError('Enter your registered account first.');
      pendingResetAccountId = id;
      setEl('forgot-account-label', el => { el.textContent = 'Resetting: ' + accountsStore[id].displayName; });
      setEl('forgot-security-group', el => el.classList.toggle('hidden', !accountsStore[id].securityWord));
      setEl('forgot-pass-drawer', el => el.classList.remove('hidden'));
    };
  });

  setEl('close-forgot-drawer', btn => { btn.onclick = () => setEl('forgot-pass-drawer', el => el.classList.add('hidden')); });
  setEl('confirm-reset-pass-btn', btn => {
    btn.onclick = () => {
      const a = accountsStore[pendingResetAccountId], np = document.getElementById('forgot-new-pass').value;
      if (!a || np.length < 4) return showAccountError('New password must be at least 4 chars.');
      if (a.securityWord && document.getElementById('forgot-security-input').value.trim().toLowerCase() !== a.securityWord.toLowerCase()) return showAccountError('Security word does not match.');
      a.password = np;
      signInExistingAccount({ id: a.id, password: np });
    };
  });
}

document.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
    const lesson = getCurriculumList()[currentLessonIdx];
    if (lesson && (lesson.type === 'code' || lesson.type === 'sandbox')) {
      e.preventDefault();
      runTestPreview();
    }
  } else if (e.shiftKey && e.key === 'Enter') {
    const lesson = getCurriculumList()[currentLessonIdx];
    if (!lesson) return;
    if (lesson.type === 'code' || lesson.type === 'sandbox') {
      e.preventDefault();
      runConfirmCode();
    } else if (lesson.type === 'quiz' && pendingQuizSelection !== null) {
      e.preventDefault();
      runConfirmQuiz();
    }
  }
});

document.addEventListener('click', (e) => {
  const btn = e.target.closest('button');
  if (!btn) return;
  const txt = btn.textContent.trim();
  if (btn.id === 'hint-btn' || txt.includes('Get a Step-by-Step Hint') || txt.includes('Get Next Hint')) {
    e.stopImmediatePropagation();
    showNextHint();
  } else if (btn.id === 'diagram-builder-btn' || btn.id === 'open-builder-from-ai') {
    openDiagramBuilder();
  } else if (btn.id === 'test-btn') {
    runTestPreview();
  } else if (btn.id === 'run-btn') {
    runConfirmCode();
  } else if (btn.id === 'ai-tutor-btn') {
    openAITutor('');
  } else if (btn.id === 'explain-answer-ai-btn') {
    openAITutor('Explain my current answer or any mistakes I made on this question.');
  } else if (btn.id === 'debug-code-ai-btn') {
    openAITutor('Debug my Asymptote code and check for syntax or geometry errors.');
  } else if (btn.classList.contains('ai-quick-prompt') || txt.includes('Debug My Current Code') || txt.includes('Explain My Mistake') || txt.includes('Guide Using My Learned')) {
    appendAIMessage('user', txt);
    appendAIMessage('ai', generateAIResponse(txt));
  } else if (txt === 'Ask AI' && btn.type === 'submit') {
    e.preventDefault();
    const inp = document.getElementById('ai-chat-input') || btn.closest('form')?.querySelector('input');
    const q = inp ? inp.value.trim() : '';
    if (q) {
      inp.value = '';
      appendAIMessage('user', q);
      appendAIMessage('ai', generateAIResponse(q));
    }
  } else if (btn.id === 'templates-btn' || btn.id === 'open-templates-side-btn') {
    renderTemplatesList();
    setEl('templates-modal', el => el.classList.remove('hidden'));
  }
});
function initApp() {
  bindAllUIEvents();
  loadStorage();
  loadLesson(currentLessonIdx);
}
if (document.readyState === 'loading') {
  window.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}


