/* app.js - UI: sign-in screen, per-student home/day picker, worksheet player (auto-grade + inline reteach + retry),
   and the unified Parent Dashboard (#/parent) covering every student.
   Storage/auth is in sync.js (Supabase when configured, otherwise this browser only). */
(function () {
  const WW = window.WW; const Store = WW.Store; const qs = new URLSearchParams(location.search);
  let CFG, GATE, SB;            // app config, parent PIN hash (local mode), supabase config
  const S = {};                 // per student: { student, WGT, STD, ENG, DB }
  let USER = null;              // { username, role, student, label }
  let SK = null, ENG, STD, DB;  // the student currently shown (student role, or parent preview)
  const $app = document.getElementById('app');

  // ---------- helpers ----------
  const pad = (n) => String(n).padStart(2, '0');
  function today() {
    const o = qs.get('today'); if (o && /^\d{4}-\d{2}-\d{2}$/.test(o)) return o;
    const d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }
  const isUnlocked = () => true;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function fmt(s) {
    let h = esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
    // simple "| a | b |" tables (one row per line)
    h = h.replace(/(?:^|\n)((?:\|[^\n]*\|(?:\n|$))+)/g, (m, block) => {
      const rows = block.trim().split('\n').map((r) => r.replace(/^\||\|$/g, '').split('|').map((c) => c.trim()));
      return '\n<table class="mini">' + rows.map((r, i) => '<tr>' + r.map((c) => (i ? '<td>' : '<th>') + c + (i ? '</td>' : '</th>')).join('') + '</tr>').join('') + '</table>';
    });
    h = h.replace(/(^|[^\d\/.])(\d+)\/(\d+)(?![\d\/])/g, (m, p, a, b) => p + '<span class="frac"><span>' + a + '</span><span>' + b + '</span></span>');
    return h.replace(/([\w)])\^(\d+|\?)/g, '$1<sup>$2</sup>');
  }
  const dlabel = (date, opts) => new Date(date + 'T12:00:00').toLocaleDateString(undefined, opts || { weekday: 'short', month: 'short', day: 'numeric' });
  const subj = (id) => ENG.subjectById(id);
  const wsKey = (date, s) => date + '|' + s;
  function answerText(it) {
    if (it.type === 'num') return typeof it.answer === 'object' ? WW.fstr(it.answer) : String(it.answer);
    if (it.type === 'pair') return '(' + it.answer.join(', ') + ')';
    if (it.type === 'numlist') return it.answer.join(', ');
    return it.answer;
  }

  function formulaBoxHtml(it) {
    if (!it || !it.formula) return '';
    const lines = Array.isArray(it.formula) ? it.formula.filter(Boolean) : [String(it.formula)];
    if (!lines.length) return '';
    const joined = lines.join(' ');
    const isConv = /\b1\s+[a-zA-Z]+\s*(?:\([a-zA-Z]+\)\s*)?[=≈]/.test(joined) && !/\b(A|P|V|C|SA|LA|I|k|IQR)\s*=/.test(joined);
    const lbl = isConv ? '📐 Conversions:' : (lines.length > 1 || joined.includes('·') ? '📐 Formulas:' : '📐 Formula:');
    return `<div class="formula-box" role="note"><span class="flbl">${lbl}</span><span class="fvals">${lines.map((l) => '<span>' + fmt(l) + '</span>').join('')}</span></div>`;
  }
  const promptSvgHtml = (it) => (it && it.promptSvg ? `<div class="psvg-wrap">${it.promptSvg}</div>` : '');
  function formulaSheetHtml(grade) {
    if (Number(grade) >= 7) {
      return `<details class="formula-sheet"><summary>📐 Grade 7 Math Formula Sheet (Florida FAST Reference)</summary><div class="fs-grid">
        <div class="fs-group"><h4>2D Area &amp; Circles</h4><ul>
          <li>Rectangle: <b>A = l × w</b> · <b>P = 2l + 2w</b></li>
          <li>Parallelogram: <b>A = b × h</b></li>
          <li>Triangle: <b>A = ½ × b × h</b></li>
          <li>Trapezoid: <b>A = ½ × (b₁ + b₂) × h</b></li>
          <li>Rhombus: <b>A = ½ × d₁ × d₂</b></li>
          <li>Circle area: <b>A = πr²</b> (r = d ÷ 2, π ≈ 3.14)</li>
          <li>Circumference: <b>C = πd = 2πr</b></li>
        </ul></div>
        <div class="fs-group"><h4>3D Cylinders</h4><ul>
          <li>Volume: <b>V = πr²h</b> (or <b>V = B × h</b>)</li>
          <li>Lateral area: <b>LA = 2πrh = πdh</b></li>
          <li>Surface area: <b>SA = 2πr² + 2πrh</b></li>
        </ul></div>
        <div class="fs-group"><h4>Percents, Rates &amp; Algebra</h4><ul>
          <li>Simple interest: <b>I = p × r × t</b></li>
          <li>Percent change: <b>|new − old| ÷ old × 100%</b></li>
          <li>Percent error: <b>|est − actual| ÷ actual × 100%</b></li>
          <li>Proportional: <b>y = kx</b> · <b>k = y ÷ x</b></li>
          <li>Exponents: <b>a<sup>m</sup>×a<sup>n</sup> = a<sup>m+n</sup></b> · <b>(a<sup>m</sup>)<sup>n</sup> = a<sup>mn</sup></b> · <b>a<sup>m</sup>÷a<sup>n</sup> = a<sup>m−n</sup></b></li>
        </ul></div>
        <div class="fs-group"><h4>Conversions, Stats &amp; Probability</h4><ul>
          <li>1 in ≈ 2.54 cm · 1 mi ≈ 1.61 km · 1 ft ≈ 0.305 m</li>
          <li>1 kg ≈ 2.2 lb · 1 gal ≈ 3.79 L · 1 hr = 60 min</li>
          <li>Mean = sum ÷ count · <b>IQR = Q₃ − Q₁</b></li>
          <li>Circle graph angle = (part ÷ whole) × 360°</li>
          <li><b>P(event) = favorable ÷ total</b> · <b>P(A and B) = P(A)×P(B)</b></li>
        </ul></div>
      </div></details>`;
    }
    return `<details class="formula-sheet"><summary>📐 Grade 5 Math Formula Sheet (Florida FAST Reference)</summary><div class="fs-grid">
      <div class="fs-group"><h4>Area, Perimeter &amp; Volume</h4><ul>
        <li>Rectangle area: <b>A = l × w</b></li>
        <li>Rectangle perimeter: <b>P = 2l + 2w</b> (or l + w + l + w)</li>
        <li>Rectangular prism volume: <b>V = l × w × h</b> (or <b>V = B × h</b>)</li>
      </ul></div>
      <div class="fs-group"><h4>Customary Conversions</h4><ul>
        <li>1 foot (ft) = 12 inches (in) · 1 yard (yd) = 3 feet (ft)</li>
        <li>1 pound (lb) = 16 ounces (oz)</li>
        <li>1 gallon = 4 quarts · 1 quart = 2 pints</li>
        <li>1 pint = 2 cups · 1 cup = 8 fluid ounces (fl oz)</li>
      </ul></div>
      <div class="fs-group"><h4>Metric Conversions &amp; Time</h4><ul>
        <li>1 km = 1,000 m · 1 m = 100 cm · 1 cm = 10 mm</li>
        <li>1 kg = 1,000 g · 1 L = 1,000 mL</li>
        <li>1 day = 24 hours · 1 hour = 60 min · 1 min = 60 sec</li>
      </ul></div>
      <div class="fs-group"><h4>Data &amp; Statistics</h4><ul>
        <li><b>Mean (average)</b> = sum of values ÷ number of values</li>
        <li><b>Median</b> = middle value (in order least to greatest)</li>
        <li><b>Mode</b> = value that appears most often</li>
        <li><b>Range</b> = greatest value − least value</li>
      </ul></div>
    </div></details>`;
  }

  function useStudent(key) { SK = key; const x = S[key]; ENG = x.ENG; STD = x.STD; DB = x.DB; window.WW_ENGINE = ENG; }
  function saveCur() { if (CUR) Store.touch(SK, CUR.ws, CUR.P, DB); else Store.saveLocal(SK, DB); }
  const isParent = () => USER && USER.role === 'parent';
  const clearHandlers = () => { $app.onclick = null; $app.oninput = null; $app.onkeydown = null; $app.onchange = null; clearFocusGuard(); };

  // ---------- progress model ----------
  function getProgress(ws, create) {
    let P = DB.progress[ws.key];
    if ((P && !P.slots.every((s, i) => ws.items[i] && s.id === ws.items[i].id)) || (P && P.slots.length !== ws.items.length)) {
      if (!P.completedAt) { delete DB.progress[ws.key]; P = null; } else P.stale = true; // worksheet changed (weights edited) after completion
    }
    if (!P && create) {
      P = DB.progress[ws.key] = { startedAt: Date.now(), slots: ws.items.map((it) => ({ id: it.id, code: it.code, attempts: 0, wrong: 0, status: 'open', firstTry: null, answer: '', variant: 0 })) };
      Store.touch(SK, ws, P, DB);
    }
    return P || null;
  }
  const summaryOf = (P) => {
    const done = P.slots.filter((s) => s.status !== 'open');
    return { total: P.slots.length, answered: done.length, firstTry: P.slots.filter((s) => s.firstTry === true).length, recovered: P.slots.filter((s) => s.status === 'correct' && s.firstTry === false).length, reviewed: P.slots.filter((s) => s.status === 'reviewed').length };
  };
  const sheetStatusIn = (db, ws) => { const P = db.progress[ws.key]; if (!P) return 'new'; if (P.completedAt) return 'done'; return P.slots.some((s) => s.status !== 'open' || s.answer) ? 'prog' : 'new'; };
  const sheetStatus = (ws) => sheetStatusIn(DB, ws);

  // ---------- chrome ----------
  const STATUS_TEXT = { local: '💾 Demo mode: saved on this device', idle: '☁️ Sync ready', saving: '☁️ Saving…', synced: '☁️ Synced', offline: '⚠️ Offline: saved here, will sync later' };
  function paintHeader() {
    const nav = document.getElementById('nav');
    if (!USER) { nav.innerHTML = ''; return; }
    const home = isParent() ? `<a href="#/parent" id="navHome">Dashboard</a>` : `<a href="#/" id="navHome">Home</a>`;
    nav.innerHTML = `${home}<span class="who" id="who">${esc(USER.label)}${isParent() ? '' : ' · ' + esc(S[USER.student] ? 'grade ' + S[USER.student].student.grade : '')}</span><button class="signout" id="signOut">Sign out</button>`;
    document.getElementById('signOut').onclick = async () => { await Store.signOut(); USER = null; SK = null; paintHeader(); location.hash = '#/login'; route(); };
  }
  function paintFoot() {
    document.getElementById('footNote').textContent = (Store.mode === 'supabase' ? 'Progress syncs to your family account and is cached on this device. ' : 'Demo mode: progress is saved on this device only. ') + CFG.breakNote;
  }

  // ---------- sign-in ----------
  function viewLogin(username) {
    CUR = null; clearHandlers();
    const local = Store.mode === 'local';
    if (!username) {
      let h = `<div class="login"><h1>Who's practicing today?</h1><p class="muted">Tap your name to sign in.</p>`;
      if (local) h += `<div class="banner small">Demo mode: Supabase is not connected yet, so progress stays on this device. Students sign in with a tap; the parent uses the parent PIN.${Store.initError ? ' ' + esc(Store.initError) : ''}</div>`;
      h += `<div class="tiles">` + CFG.users.map((u) => {
        const st = u.student && S[u.student]; const icon = u.role === 'parent' ? '🧑‍🏫' : st && st.student.grade >= 7 ? '🎧' : '🚀';
        return `<a class="tile ${u.role}" href="#/login/${esc(u.username)}" data-user="${esc(u.username)}"><span class="av">${icon}</span><b>${esc(u.label)}</b><span class="small muted">${esc(u.sub || u.role)}</span></a>`;
      }).join('') + `</div></div>`;
      $app.innerHTML = h; return;
    }
    const u = Store.userFor(username); if (!u) { location.hash = '#/login'; return; }
    const needSecret = !local || u.role === 'parent';
    const label = u.role === 'parent' ? (local ? 'Parent PIN' : 'Parent password') : 'Passcode';
    $app.innerHTML = `<form class="card login-form" id="loginForm" autocomplete="on">
      <a class="small" href="#/login">← Not ${esc(u.label)}?</a>
      <h1>${u.role === 'parent' ? 'Parent sign-in' : 'Hi ' + esc(u.label) + '!'}</h1>
      ${Store.mode === 'supabase' ? `<input type="hidden" name="username" autocomplete="username" value="${esc(Store.emailFor(u.username))}">` : ''}
      ${needSecret ? `<label class="lbl" for="secret">${label}</label><input class="pin-input wide" id="secret" name="password" type="password" autocomplete="current-password" ${u.role === 'parent' && local ? 'inputmode="numeric"' : ''} required>`
        : `<p class="muted">Demo mode: no passcode needed on this device.</p>`}
      <button class="btn big" id="signInBtn" type="submit">${needSecret ? 'Sign in' : 'Start practicing'}</button>
      <p class="gate-msg" id="loginMsg" role="status"></p></form>`;
    const form = document.getElementById('loginForm'), msg = document.getElementById('loginMsg'), btn = document.getElementById('signInBtn');
    const inp = document.getElementById('secret'); if (inp) setTimeout(() => inp.focus(), 0);
    form.onsubmit = async (e) => {
      e.preventDefault(); btn.disabled = true; msg.className = 'gate-msg'; msg.textContent = 'Signing in…';
      try {
        USER = await Store.signIn(u.username, inp ? inp.value : '');
        msg.textContent = 'Loading progress…'; await afterSignIn();
        location.hash = isParent() ? '#/parent' : '#/';
      } catch (err) { msg.className = 'gate-msg no'; msg.textContent = err.message; if (inp) { inp.value = ''; inp.focus(); } }
      btn.disabled = false;
    };
  }
  async function afterSignIn() {
    const keys = isParent() ? Object.keys(S) : [USER.student];
    for (const k of keys) { if (!S[k]) throw new Error('This account is linked to an unknown student.'); S[k].DB = await Store.pull(k); }
    if (!isParent()) useStudent(USER.student);
    paintHeader();
  }

  // ---------- student home ----------
  function defaultDay() { const t = today(); const d = ENG.days; if (t < d[0]) return d[0]; if (t > d[d.length - 1]) return d[d.length - 1]; return t; }
  function viewHome(selDate) {
    const days = ENG.days; const t = today(); const sel = days.includes(selDate) ? selDate : defaultDay();
    const st = S[SK].student;
    const doneCount = Object.values(DB.progress).filter((p) => p.completedAt).length;
    const catchUp = []; days.forEach((d) => { if (isUnlocked(d) && d < t) ENG.subjects.forEach((s) => { if (sheetStatus(ENG.worksheets[wsKey(d, s.id)]) !== 'done') catchUp.push(d + '|' + s.id); }); });
    const names = ENG.subjects.map((s) => s.name.replace(' / ELA', '')).join(', ').replace(/, ([^,]*)$/, ' and $1');
    let h = `<h1>Hi ${esc(st.name)}! 👋</h1><p class="muted">Four short worksheets a day: ${esc(names)} (grade ${st.grade}). Check each answer as you go. If you miss one, you will see how to solve it, then you can try again.</p>`;
    h += `<div class="days" role="list">` + days.map((d) => {
      const dots = ENG.subjects.map((s) => `<i class="dot ${sheetStatus(ENG.worksheets[wsKey(d, s.id)]) === 'done' ? 'done' : ''}" style="--c:${s.color}" title="${esc(s.name)}"></i>`).join('');
      const dd = new Date(d + 'T12:00:00');
      return `<a role="listitem" class="day ${d === sel ? 'sel' : ''} ${d === t ? 'today' : ''}" href="#/day/${d}">${dd.toLocaleDateString(undefined, { weekday: 'short' })}<b>${dd.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</b><span class="dots">${dots}</span></a>`;
    }).join('') + `</div><p class="small muted">Dots show which subjects are finished for that day. All days are open — pick any day to work on.${catchUp.length ? ' <b>Catch up: ' + catchUp.length + ' worksheet' + (catchUp.length > 1 ? 's' : '') + ' from earlier days still open.</b>' : ''}</p>`;
    h += `<h2>${dlabel(sel, { weekday: 'long', month: 'long', day: 'numeric' })} <span class="muted small">Day ${days.indexOf(sel) + 1} of ${days.length}</span></h2><div class="subjects">`;
    ENG.subjects.forEach((s) => {
      const ws = ENG.worksheets[wsKey(sel, s.id)]; const stt = sheetStatus(ws); const P = DB.progress[ws.key];
      let pill = '<span class="pill">Not started</span>';
      if (stt === 'prog') { const sm = summaryOf(P); pill = `<span class="pill prog">In progress ${sm.answered}/${sm.total}</span>`; }
      if (stt === 'done') { const sm = summaryOf(P); pill = `<span class="pill done">✓ Done: ${sm.firstTry}/${sm.total} first try</span>`; }
      const inner = `<div class="ic">${s.icon}</div><h3>${esc(s.name)}</h3><div class="muted small">${ws.items.length} questions</div><div style="margin-top:8px">${pill}</div>`;
      h += `<a class="card subj" style="--c:${s.color}" href="#/ws/${sel}/${s.id}">${inner}</a>`;
    });
    h += `</div><p class="muted small" style="margin-top:18px">✅ ${doneCount} of ${Object.keys(ENG.worksheets).length} worksheets finished so far.</p>`;
    $app.innerHTML = h;
  }

  // ---------- worksheet player ----------
  let CUR = null; // { ws, P, s, preview }
  function viewWorksheet(date, sid) {
    const ws = ENG.worksheets[wsKey(date, sid)];
    if (!ws) return viewHome();
    const s = subj(sid); CUR = null; const P = getProgress(ws, true);
    CUR = { ws, P, s };
    let h = `<div class="wshead" style="--c:${s.color}"><div><div class="muted small"><a href="#/day/${date}">← ${dlabel(date)}</a></div><h1>${s.icon} ${esc(s.name)}</h1></div><div class="muted small" id="progText"></div></div><div class="bar" style="--c:${s.color}"><i id="barFill"></i></div><div id="focusBanner"></div>`;
    if (P.stale) h += `<div class="banner">This worksheet was changed after it was finished (the question weights were updated). Your saved score is kept below. <button class="btn alt" id="restart">Start over with the new version</button></div>`;
    if (sid === 'math') h += formulaSheetHtml(S[SK].student.grade);
    if (ws.passage) h += passageHtml(ws.passage);
    h += ws.items.map((_, i) => `<div id="qwrap${i}">${qCardHtml(i)}</div>`).join('');
    h += `<div id="finishArea"></div>`;
    $app.innerHTML = h; updateProgress();
    const rs = document.getElementById('restart'); if (rs) rs.onclick = () => { delete DB.progress[ws.key]; CUR = null; viewWorksheet(date, sid); };
    if (P.completedAt) renderResult(); else updateFinish();
    $app.onclick = onClick; $app.oninput = onInput; $app.onkeydown = onKey;
    attachFocusGuard();
  }
  function resolveItem(eng, base, slot) {
    if (!slot) return base;
    if (slot.variant && isMathItem(base)) return eng.regenMath(base, slot.variant);
    if (slot.swapId && base.subject !== 'math') return (eng.bankItemById && eng.bankItemById(base.subject, slot.swapId)) || base;
    return base;
  }
  const itemFor = (i) => { const { ws, P } = CUR; return resolveItem(ENG, ws.items[i], P.slots[i]); };

  // ---------- focus guard (anti-tab-switch / window-blur question refresh) ----------
  const FOCUS_DEBOUNCE_MS = 800;
  let lastFocusLeaveAt = 0;
  let focusGuardOn = false;
  function onVisChange() { if (document.hidden) onFocusLeave(); }
  function onWinBlur() { onFocusLeave(); }
  function attachFocusGuard() {
    clearFocusGuard();
    if (!USER || isParent() || !CUR) return;
    document.addEventListener('visibilitychange', onVisChange);
    window.addEventListener('blur', onWinBlur);
    focusGuardOn = true;
  }
  function clearFocusGuard() {
    if (!focusGuardOn) return;
    document.removeEventListener('visibilitychange', onVisChange);
    window.removeEventListener('blur', onWinBlur);
    focusGuardOn = false;
  }
  function onFocusLeave() {
    if (!USER || isParent() || !CUR || !CUR.ws || !CUR.P) return;
    const { P } = CUR;
    if (P.completedAt || !P.slots.some((s) => s.status === 'open')) return;
    const now = Date.now();
    if (now - lastFocusLeaveAt < FOCUS_DEBOUNCE_MS) return;
    lastFocusLeaveAt = now;
    handleFocusLeave();
  }
  function handleFocusLeave() {
    const { ws, P } = CUR;
    clearTimeout(typeTimer);
    P.focusLeaves = (P.focusLeaves || 0) + 1;
    const excludeIds = new Set();
    ws.items.forEach((base, idx) => {
      excludeIds.add(base.id);
      const cur = itemFor(idx);
      if (cur && cur.id) excludeIds.add(cur.id);
    });
    const refreshed = [];
    P.slots.forEach((slot, i) => {
      if (slot.status !== 'open') return; // leave already-done questions completely untouched
      const base = ws.items[i];
      const curIt = itemFor(i);
      slot.answer = '';
      slot.showReteach = false;
      slot.hint = '';
      slot.swaps = (slot.swaps || 0) + 1;
      if (isMathItem(base)) {
        const prevPrompt = curIt.prompt;
        for (let tries = 0; tries < 5; tries++) {
          slot.variant = (slot.variant || 0) + 1;
          if (itemFor(i).prompt !== prevPrompt) break;
        }
        delete slot.order;
      } else if (!base.passageId && ENG.swapBankItem) {
        const nextIt = ENG.swapBankItem(ws.subject, curIt, excludeIds, slot.swaps);
        if (nextIt && nextIt.id !== curIt.id) {
          slot.swapId = nextIt.id;
          slot.code = nextIt.code;
          excludeIds.add(nextIt.id);
          delete slot.order;
          if (nextIt.type === 'mc') reshuffleChoices(i);
        } else if (curIt.type === 'mc') {
          reshuffleChoices(i);
        }
      } else {
        // ELA passage question tied to the day's reading passage: reshuffle choices & clear input
        if (curIt.type === 'mc') reshuffleChoices(i);
      }
      refreshed.push(i);
    });
    saveCur();
    const fb = document.getElementById('focusBanner');
    if (fb) fb.innerHTML = '<div class="banner focus-warn" role="alert">👀 Left the worksheet — unanswered questions were refreshed so you can solve them on your own.</div>';
    refreshed.forEach((i) => { const w = document.getElementById('qwrap' + i); if (w) w.innerHTML = qCardHtml(i); });
    updateProgress();
    updateFinish();
  }
  // Multiple-choice order shown for slot i. Non-math MC questions get a new order on every "Try again"
  // (slot.order = list of indexes into item.choices). Grading compares the chosen TEXT with item.answer, so order never affects correctness.
  function choicesFor(i) {
    const it = itemFor(i); if (it.type !== 'mc') return null;
    const o = CUR.P.slots[i].order;
    return Array.isArray(o) && o.length === it.choices.length && new Set(o).size === o.length && o.every((k) => k >= 0 && k < it.choices.length) ? o.map((k) => it.choices[k]) : it.choices;
  }
  function reshuffleChoices(i) {
    const it = itemFor(i); if (it.type !== 'mc' || it.genIdx != null) return;
    const slot = CUR.P.slots[i]; const cur = choicesFor(i);
    slot.retries = (slot.retries || 0) + 1;
    const idx = cur.map((c) => it.choices.indexOf(c));
    let next = idx;
    for (let k = 0; k < 20; k++) {
      next = WW.rng(`${SK}|retry-order|${CUR.ws.key}|${it.id}|${slot.retries}|${k}`).shuffle(idx);
      if (next.some((v, j) => it.choices[v] !== cur[j])) break;
    }
    if (next.every((v, j) => it.choices[v] === cur[j])) next = idx.slice().reverse(); // extremely unlikely fallback
    slot.order = next;
  }

  function qCardHtml(i) {
    const { P } = CUR; const slot = P.slots[i]; const it = itemFor(i);
    const done = slot.status !== 'open'; const wrongNow = !done && slot.showReteach;
    const cls = slot.status === 'correct' ? 'correct' : wrongNow ? 'wrong' : '';
    const std = STD[it.code] || { title: '' };
    let h = `<section class="card q ${cls}" id="q${i}" data-i="${i}"><div class="qtop"><span class="qnum">Question ${i + 1}${slot.variant ? ' · a new one like it' : slot.swapId ? ' · refreshed' : ''}</span><span class="std" title="${esc(std.title)}">${esc(it.code)}</span></div>`;
    if (it.stim) h += `<div class="stim">${fmt(it.stim)}</div>`;
    if (it.svg) h += it.svg;
    h += `<div class="prompt" ${/Input \(x\)/.test(it.prompt) ? 'style="font-family:ui-monospace,Menlo,monospace"' : ''}>${fmt(it.prompt)}</div>`;
    h += formulaBoxHtml(it) + promptSvgHtml(it);
    const dis = done || wrongNow ? 'disabled' : '';
    if (it.type === 'mc') {
      h += `<div class="choices">` + choicesFor(i).map((c, ci) => {
        let k = ''; if (slot.answer === c && !done) k = wrongNow ? 'miss' : 'picked'; if (done && c === it.answer) k = 'right'; if (done && slot.answer === c && c !== it.answer) k = 'miss';
        return `<button class="choice ${k}" data-choice="${ci}" ${dis}><span class="l">${'ABCD'[ci]}</span><span>${fmt(c)}</span></button>`;
      }).join('') + `</div>`;
    } else {
      const ph = it.type === 'pair' ? '(x, y)' : it.type === 'numlist' ? 'smallest, …, largest' : it.type === 'short' ? 'type your answer' : 'your answer';
      h += `<input class="ans" id="in${i}" data-i="${i}" value="${esc(slot.answer || '')}" placeholder="${ph}" autocomplete="off" autocapitalize="off" spellcheck="false" ${dis}>`;
      if (it.type === 'num') h += `<div class="fmt">${it.unit ? 'Just type the number. ' : ''}You can type fractions like 3/4, mixed numbers like 2 1/3, or negatives like -5.</div>`;
    }
    if (done) {
      h += slot.status === 'correct'
        ? `<div class="fb ok">✓ Correct${slot.firstTry ? '!' : ' - you got it on a retry. Nice persistence!'}</div>`
        : `<div class="fb no">Reviewed. The answer is <b>${fmt(answerText(it))}</b>. We'll practice this again later.</div>`;
    } else if (wrongNow) {
      h += missMsg(it, slot.hint) + reteachHtml(it);
      h += `<div class="row"><button class="btn" data-act="retry">${it.genIdx != null ? 'Try a new one like it' : 'Try again'}</button>${slot.wrong >= CFG.maxAttemptsBeforeReveal ? `<button class="btn ghost" data-act="skip">Got it, move on</button>` : ''}</div>`;
    } else {
      h += `<div class="row"><button class="btn" data-act="check">Check</button><span class="small muted" id="msg${i}"></span></div>`;
    }
    return h + `</section>`;
  }
  // Math: a worked walkthrough of the missed problem (retry = brand-new numbers).
  // Everything else: a concept mini-lesson that never states the answer, ending with a "look back" prompt.
  const isMathItem = (it) => it.genIdx != null || it.subject === 'math';
  const reteachHtml = (it) => isMathItem(it)
    ? `<div class="reteach"><h4>💡 How to do it (worked example)</h4>${it.reteachSvg ? `<div class="rsvg-wrap"><div class="small muted rsvg-cap">👀 Picture it</div>${it.reteachSvg}</div>` : ''}<ol class="steps${it.reteach.some((t) => /^\*\*(Step \d|The plan|Picture|Think|What|Which|Two different|Break|Solve)/.test(t)) ? ' plain' : ''}">${it.reteach.map((t) => `<li>${fmt(t)}</li>`).join('')}</ol><p class="small muted retryhint">Next you'll get a brand-new problem with different numbers, so use these steps, not this answer.</p></div>`
    : `<div class="reteach lesson"><h4>💡 Think it through</h4>${it.reteach.map((t) => `<p>${fmt(t)}</p>`).join('')}<p class="small muted retryhint">Then try again on your own.${it.type === 'mc' ? ' The choices will be in a new order.' : ''}</p></div>`;
  const missMsg = (it, hint) => `<div class="fb no">Not quite${hint ? ' - ' + esc(hint) : '.'} ${isMathItem(it) ? "Let's walk through how to do a problem like this:" : "Here's a mini-lesson to help you figure it out yourself:"}</div>`;
  // Passage text -> numbered paragraphs. Blank line = new paragraph; "Text 1:", "Passage A", "Headline:" lines become headings;
  // multi-line blocks (poems, scripts) keep their line breaks.
  function passageHtml(p) {
    const verse = /poem|drama/.test(p.genre || ''); const numbered = !/drama/.test(p.genre || ''); let n = 0;
    const body = String(p.text).split(/\n\s*\n/).map((block) => {
      let lines = block.split('\n'); let head = '';
      const m = lines[0].match(/^(Text \d+:.*|Passage [A-Z]\b.*|Headline:\s*(.*))$/);
      if (m) { head = `<h4 class="phead">${esc(m[2] || m[1])}</h4>`; lines = lines.slice(1); }
      if (!lines.length || !lines.join('').trim()) return head;
      const multi = verse || lines.length > 2; n++;
      const inner = multi ? lines.map(esc).join('<br>') : esc(lines.join(' '));
      return head + `<p class="${multi ? 'verse' : ''}">${numbered ? `<span class="pnum" aria-label="paragraph ${n}">${n}</span>` : ''}${inner}</p>`;
    }).join('');
    return `<section class="passage"><h3>📄 ${esc(p.title)}</h3>${body}</section>`;
  }
  function rerender(i) { document.getElementById('qwrap' + i).innerHTML = qCardHtml(i); updateProgress(); updateFinish(); }
  function updateProgress() {
    const sm = summaryOf(CUR.P);
    document.getElementById('progText').textContent = sm.answered + ' of ' + sm.total + ' done';
    document.getElementById('barFill').style.width = (100 * sm.answered / sm.total) + '%';
  }
  function updateFinish() {
    const { P, s } = CUR; const el = document.getElementById('finishArea'); if (!el || P.completedAt) return;
    el.innerHTML = P.slots.every((x) => x.status !== 'open') ? `<div class="card result" style="--c:${s.color}"><h2>All questions finished!</h2><button class="btn" id="finish">See my score</button></div>` : '';
  }
  // ----- events -----
  const slotIndex = (el) => { const q = el.closest('[data-i]'); return q ? +q.dataset.i : -1; };
  let typeTimer = null;
  function onInput(e) { if (e.target.classList.contains('ans')) { const i = slotIndex(e.target); CUR.P.slots[i].answer = e.target.value; Store.saveLocal(SK, DB); clearTimeout(typeTimer); typeTimer = setTimeout(saveCur, 1500); } }
  function onKey(e) { if (e.key === 'Enter' && e.target.classList.contains('ans')) { e.preventDefault(); doCheck(slotIndex(e.target)); } }
  function onClick(e) {
    const t = e.target.closest('button, a'); if (!t || !CUR) return;
    if (t.id === 'finish') return finishSheet();
    const i = slotIndex(t); if (i < 0) return;
    const slot = CUR.P.slots[i];
    if (t.dataset.choice != null) { slot.answer = choicesFor(i)[+t.dataset.choice]; saveCur(); return rerender(i); }
    if (t.dataset.act === 'check') return doCheck(i);
    if (t.dataset.act === 'retry') { slot.showReteach = false; slot.answer = ''; slot.hint = ''; if (itemFor(i).genIdx != null) slot.variant++; else reshuffleChoices(i); saveCur(); rerender(i); const inp = document.getElementById('in' + i); if (inp) inp.focus(); return; }
    if (t.dataset.act === 'skip') { slot.status = 'reviewed'; slot.showReteach = false; saveCur(); return rerender(i); }
  }
  function doCheck(i) {
    const slot = CUR.P.slots[i]; if (slot.status !== 'open' || slot.showReteach) return;
    const it = itemFor(i); const res = WW.grade(it, slot.answer);
    if (res.empty) { const m = document.getElementById('msg' + i); if (m) m.textContent = it.type === 'mc' ? 'Pick an answer first.' : 'Type an answer first.'; return; }
    slot.attempts++;
    if (res.ok) { slot.status = 'correct'; slot.firstTry = slot.wrong === 0; slot.showReteach = false; }
    else { slot.wrong++; slot.firstTry = false; slot.showReteach = true; slot.hint = res.hint || ''; }
    saveCur(); rerender(i);
    const card = document.getElementById('q' + i); if (card && slot.showReteach) card.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  function finishSheet() { CUR.P.completedAt = Date.now(); saveCur(); renderResult(); updateProgress(); }
  function renderResult() {
    const { P, s, ws } = CUR; const sm = summaryOf(P); const el = document.getElementById('finishArea'); if (!el) return;
    const weak = Array.from(new Set(P.slots.filter((x) => x.firstTry !== true).map((x) => x.code)));
    const pct = Math.round(100 * sm.firstTry / sm.total);
    const msg = pct >= 90 ? 'Outstanding! 🌟' : pct >= 70 ? 'Nice work! 👍' : pct >= 50 ? 'Good effort, keep going! 💪' : 'Great job sticking with it. Every miss is a chance to learn! 🌱';
    const next = ENG.subjects.find((x) => x.id !== s.id && isUnlocked(ws.date) && sheetStatus(ENG.worksheets[wsKey(ws.date, x.id)]) !== 'done');
    el.innerHTML = `<div class="card result" style="--c:${s.color}"><div class="muted">First-try score</div><div class="big">${sm.firstTry} / ${sm.total}</div><p>${msg}</p><p class="small muted">${sm.recovered} more fixed on a retry${sm.reviewed ? ', ' + sm.reviewed + ' reviewed' : ''}.</p>${weak.length ? `<p class="small"><b>Worth another look:</b> ${weak.map((c) => `<span class="std">${esc(c)}</span> ${esc((STD[c] || {}).title || '')}`).join(' · ')}</p>` : '<p>🎉 Perfect on the first try!</p>'}<div class="row" style="justify-content:center"><a class="btn alt" href="#/day/${ws.date}">Back to today's list</a>${next ? `<a class="btn" href="#/ws/${ws.date}/${next.id}">Next: ${next.icon} ${esc(next.name)}</a>` : ''}</div></div>`;
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  // ---------- parent dashboard ----------
  function analyze(key) {
    const x = S[key], eng = x.ENG, db = x.DB, std = x.STD;
    const stats = {}, sheets = {}, planned = {}; let q = 0, ft = 0, done = 0, last = 0, focusLeaves = 0;
    Object.values(eng.worksheets).forEach((ws) => ws.items.forEach((it) => { planned[it.code] = (planned[it.code] || 0) + 1; }));
    eng.subjects.forEach((s) => { sheets[s.id] = { done: 0, total: eng.days.length, q: 0, ft: 0, rec: 0, rev: 0 }; });
    Object.entries(db.progress).forEach(([k, P]) => {
      const ws = eng.worksheets[k]; if (!ws || !P || !P.slots) return; const sh = sheets[ws.subject]; if (P.completedAt) { sh.done++; done++; }
      focusLeaves += Number(P.focusLeaves || 0);
      last = Math.max(last, P.updatedAt || P.completedAt || P.startedAt || 0);
      P.slots.forEach((sl) => {
        if (sl.status === 'open') return; sh.q++; q++; if (sl.firstTry) { sh.ft++; ft++; } else if (sl.status === 'correct') sh.rec++; else sh.rev++;
        const st = (stats[sl.code] = stats[sl.code] || { n: 0, ft: 0, rec: 0, rev: 0 }); st.n++; if (sl.firstTry) st.ft++; else if (sl.status === 'correct') st.rec++; else st.rev++;
      });
    });
    const fullDay = (d) => eng.subjects.every((s) => sheetStatusIn(db, eng.worksheets[wsKey(d, s.id)]) === 'done');
    const daysDone = eng.days.filter(fullDay).length;
    let streak = 0; const lastDay = eng.days.filter((d) => d <= today()).pop();
    if (lastDay) { let i = eng.days.indexOf(lastDay); if (!fullDay(eng.days[i])) i--; while (i >= 0 && fullDay(eng.days[i])) { streak++; i--; } }
    const gaps = Object.entries(stats).filter(([, v]) => v.ft < v.n).map(([c, v]) => [c, v.ft / v.n, v.n]).sort((a, b) => a[1] - b[1] || b[2] - a[2]).slice(0, 3);
    return { x, eng, db, std, stats, sheets, planned, q, ft, done, total: Object.keys(eng.worksheets).length, daysDone, streak, gaps, last, focusLeaves };
  }
  const pctColor = (p) => (p >= 80 ? '#16a34a' : p >= 60 ? '#f59e0b' : '#dc2626');
  function summaryCard(key) {
    const a = analyze(key), st = a.x.student, acc = a.q ? Math.round(100 * a.ft / a.q) : null;
    return `<div class="card kid" data-kid="${key}"><div class="kidtop"><h2>${esc(st.name)} <span class="small muted">grade ${st.grade}</span></h2><a class="btn alt small" href="#/parent/${key}">Details</a></div>
      <div class="kpis"><div><b>${a.done}<span class="small muted">/${a.total}</span></b><span>worksheets done</span></div>
      <div><b style="color:${acc == null ? 'inherit' : pctColor(acc)}">${acc == null ? '–' : acc + '%'}</b><span>first-try accuracy</span></div>
      <div><b>${a.daysDone}<span class="small muted">/${a.eng.days.length}</span></b><span>full days done</span></div>
      <div><b>${a.streak}🔥</b><span>day streak</span></div></div>
      <div class="small"><b>Top gaps:</b> ${a.gaps.length ? a.gaps.map(([c, p, n]) => `<span class="std" title="${esc((a.std[c] || {}).title || '')}">${esc(c)}</span> ${Math.round(100 * p)}% <span class="muted">of ${n}</span>`).join(' · ') : '<span class="muted">none yet: no first-try misses</span>'}</div>
      <div class="small muted" style="margin-top:6px;display:flex;flex-wrap:wrap;gap:6px 10px;align-items:center"><span>${a.q} questions answered${a.last ? ' · last activity ' + new Date(a.last).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) : ''}</span>${a.focusLeaves > 0 ? `<span class="pill focus-pill" title="Times the student switched tabs or left the worksheet window before finishing">👀 ${a.focusLeaves} tab switch${a.focusLeaves === 1 ? '' : 'es'}</span>` : ''}</div></div>`;
  }
  function kidDetail(key) {
    const a = analyze(key), eng = a.eng, std = a.std, st = a.x.student;
    const tierOf = (code) => { const w = eng.weightOf(code); const ws = Object.values(a.x.WGT.standards || {}); const even = ws.length && ws.every((v) => v === ws[0]); return even ? ['Even', 'l'] : w >= 3 ? ['High', 'h'] : w >= 2 ? ['Medium', 'm'] : ['Low', 'l']; };
    let h = `<h2>${esc(st.name)} by subject</h2><div class="grid2">` + eng.subjects.map((s) => {
      const x = a.sheets[s.id]; const p = x.q ? Math.round(100 * x.ft / x.q) : null;
      return `<div class="card stat" style="border-top:6px solid ${s.color}"><div>${s.icon} <b style="display:inline;font-size:1.05rem">${esc(s.name)}</b></div><b>${p == null ? '–' : p + '%'}</b><div class="small muted">first-try correct · ${x.q} questions</div><div class="small">${x.done}/${x.total} worksheets finished</div><div class="small muted">${x.rec} fixed on retry · ${x.rev} reviewed</div></div>`;
    }).join('') + `</div>`;
    h += `<h2>Day by day</h2><p class="small muted">Each cell is first-try correct / questions. Click any cell to open a read-only answer key.</p><div class="card" style="overflow:auto"><table class="grid"><tr><th>Day</th>${eng.subjects.map((s) => `<th>${s.icon} ${esc(s.name)}</th>`).join('')}</tr>` + eng.days.map((d) => `<tr><td>${dlabel(d)}</td>` + eng.subjects.map((s) => {
      const ws = eng.worksheets[wsKey(d, s.id)]; const P = a.db.progress[ws.key];
      const link = (txt) => `<a href="#/preview/${key}/${d}/${s.id}" title="Preview with answers">${txt}</a>`;
      if (!P) return `<td class="muted">${link('–')}</td>`;
      const sm = summaryOf(P); const fl = Number(P.focusLeaves || 0); const flTag = fl > 0 ? ` <span class="focus-badge" title="${fl} tab switch${fl === 1 ? '' : 'es'} during this worksheet">👀 ${fl}</span>` : ''; return `<td class="${P.completedAt ? 'okc' : ''}">${link((P.completedAt ? '✓ ' : '… ') + sm.firstTry + '/' + sm.total)}${flTag}</td>`;
    }).join('') + `</tr>`).join('') + `</table></div>`;
    h += `<h2>Standard mastery</h2><p class="small muted">Weakest first within each subject. “Planned” is how many questions the schedule includes (from <code>data/${esc(a.x.student.weights)}</code>).</p>`;
    eng.subjects.forEach((s) => {
      const codes = Object.keys(std).filter((c) => std[c].subject === s.id).sort((p, q) => { const A = a.stats[p], B = a.stats[q]; const pa = A ? A.ft / A.n : 2, pb = B ? B.ft / B.n : 2; return pa - pb || p.localeCompare(q, undefined, { numeric: true }); });
      h += `<h3 style="color:${s.color}">${s.icon} ${esc(s.name)} <span class="small muted">· ${esc(s.standardsLabel)}</span></h3><div class="card" style="padding:6px 10px;overflow:auto"><table><tr><th>Standard</th><th>Skill</th><th>Weight</th><th>Planned</th><th>Asked</th><th>First-try</th><th></th></tr>` + codes.map((c) => {
        const x = a.stats[c]; const p = x ? Math.round(100 * x.ft / x.n) : null; const [tl, tc] = tierOf(c);
        return `<tr><td><span class="std">${esc(c)}</span></td><td>${esc(std[c].title)}</td><td><span class="tier ${tc}">${tl}</span></td><td>${a.planned[c] || 0}</td><td>${x ? x.n : '–'}</td><td>${p == null ? '<span class="muted">not yet</span>' : p + '%'}</td><td>${p == null ? '' : `<span class="meter"><i style="width:${p}%;background:${pctColor(p)}"></i></span>`}</td></tr>`;
      }).join('') + `</table></div>`;
    });
    h += sampleSection(key);
    h += `<div class="row noprint" style="margin-top:20px"><button class="btn alt" data-export="${key}">Download ${esc(st.name)}'s progress (JSON)</button><button class="btn red" data-reset="${key}">Reset ${esc(st.name)}'s progress</button></div>`;
    return h;
  }
  function exportJson(keys) {
    const out = { exportedAt: new Date().toISOString(), mode: Store.mode, students: {} };
    keys.forEach((k) => { const x = S[k]; out.students[k] = { name: x.student.name, grade: x.student.grade, days: x.ENG.days, progress: x.DB.progress }; });
    const blob = new Blob([JSON.stringify(out, null, 2)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `winter-practice-${keys.length > 1 ? 'all' : keys[0]}-${today()}.json`; a.click();
  }
  function viewParent(tab) {
    CUR = null; clearHandlers();
    const keys = Object.keys(S); const cur = keys.includes(tab) ? tab : keys[0];
    let h = `<div class="dashhead"><h1>Parent Dashboard</h1><div class="row noprint">
      <button class="btn alt" data-export="all">Export both (JSON)</button>
      ${Store.mode === 'supabase' ? '<button class="btn ghost" id="refresh">Refresh</button>' : ''}
      <button class="btn ghost" onclick="window.print()">Print</button></div></div>
      <p class="muted small">“First try” counts questions answered correctly before any hint or reteach. ${Store.mode === 'supabase' ? 'Data is synced from Supabase.' : 'Demo mode: showing progress saved on this device only.'}</p>
      <div class="kids">${keys.map(summaryCard).join('')}</div>
      <div class="tabs noprint" role="tablist">${keys.map((k) => `<a role="tab" class="tab ${k === cur ? 'on' : ''}" aria-selected="${k === cur}" href="#/parent/${k}">${esc(S[k].student.name)} · grade ${S[k].student.grade}</a>`).join('')}</div>
      <section id="kidDetail" data-kid="${cur}">${kidDetail(cur)}</section>`;
    $app.innerHTML = h;
    const sb = document.getElementById('samplesBox'); if (sb) sb.addEventListener('toggle', () => { try { sessionStorage.setItem('ww:samples-open', sb.open ? '1' : '0'); } catch (err) { /* ignore */ } });
    $app.onclick = async (e) => {
      const t = e.target.closest('button'); if (!t) return;
      if (t.dataset.export) return exportJson(t.dataset.export === 'all' ? keys : [t.dataset.export]);
      if (t.id === 'refresh') { t.disabled = true; for (const k of keys) S[k].DB = await Store.pull(k); return viewParent(cur); }
      if (t.dataset.nextSample) {
        const sid = t.dataset.nextSample; SAMPLE_IDX[cur] = SAMPLE_IDX[cur] || {};
        SAMPLE_IDX[cur][sid] = (SAMPLE_IDX[cur][sid] || 0) + 1;
        const y = window.scrollY; viewParent(cur); window.scrollTo(0, y);
        const b = $app.querySelector(`[data-next-sample="${sid}"]`); if (b) b.focus({ preventScroll: true });
        return;
      }
      if (t.dataset.reset) {
        const k = t.dataset.reset, nm = S[k].student.name;
        if (!confirm(`Erase ALL of ${nm}'s saved answers and scores${Store.mode === 'supabase' ? ' (on every device)' : ' on this device'}? This cannot be undone.`)) return;
        try { await Store.reset(k); S[k].DB = { progress: {} }; viewParent(k); } catch (err) { alert(err.message); }
      }
    };
  }
  // ---------- parent: sample questions + reteach preview ----------
  const SAMPLE_IDX = {}; // kid -> subject -> index into that subject's sample list
  const samplesOpen = () => { try { return sessionStorage.getItem('ww:samples-open') !== '0'; } catch (e) { return true; } };
  function sampleList(key, sid) {
    const eng = S[key].ENG; const out = []; const seen = new Set();
    eng.days.forEach((d, di) => {
      const ws = eng.worksheets[wsKey(d, sid)];
      ws.items.forEach((it, qi) => { if (seen.has(it.id)) return; seen.add(it.id); out.push({ it, ws, day: di + 1, n: qi + 1 }); });
    });
    // ELA: passage questions first, so the first sample shows the passage and its question together
    // Math: FAST-level multi-step problems first, so the preview shows grade-level rigor
    if (sid === 'math') return out.filter((x) => x.it.fast).concat(out.filter((x) => !x.it.fast));
    return sid === 'ela' ? out.filter((x) => x.it.passageId).concat(out.filter((x) => !x.it.passageId)) : out;
  }
  function retryNote(sid, it, subjName) {
    if (it.genIdx != null) return `<b>Math, when missed:</b> a step-by-step worked walkthrough of the problem they just missed. <b>On retry:</b> “Try a new one like it” gives a brand-new problem for the same skill (${esc(it.code)}) with fresh numbers, so seeing the worked answer never gives away the next one. It has its own worked steps if missed again.`;
    const kind = it.type === 'mc' ? 'the same question is asked again, but the multiple-choice options are reshuffled into a different order, so they have to read and think rather than remember a letter' : 'the same question is asked again';
    const extra = sid === 'ela' && it.passageId ? ' The passage stays on screen, so they can re-read it.' : it.stim ? ' The short text above the question stays on screen.' : '';
    return `<b>${esc(subjName)}, when missed:</b> a short mini-lesson that teaches the idea, context or strategy and ends with a “look back” prompt. It never states or quotes the correct answer. <b>On retry:</b> “Try again” — ${kind}, so they work it out on their own.${extra} After ${CFG.maxAttemptsBeforeReveal} misses, “Got it, move on” shows the answer and marks the question reviewed.`;
  }
  function sampleCard(key, s) {
    const list = sampleList(key, s.id); const idx = ((SAMPLE_IDX[key] || {})[s.id] || 0) % list.length;
    const { it, ws, day, n } = list[idx]; const std = S[key].STD[it.code] || { title: '' };
    const passage = it.passageId && ws.passage ? ws.passage : null;
    let h = `<article class="card sample" data-subject="${s.id}" style="--c:${s.color}"><header class="samplehead"><h3>${s.icon} ${esc(s.name)}</h3><span class="small muted">Sample ${idx + 1} of ${list.length} · Day ${day}, question ${n}</span></header>`;
    if (passage) h += passageHtml(passage);
    else if (s.id === 'ela') h += `<p class="small muted">Stand-alone reading item (no long passage; any short text is shown with the question).</p>`;
    h += `<div class="qtop"><span class="qnum">Question</span><span class="std" title="${esc(std.title)}">${esc(it.code)}</span></div>`;
    if (std.title) h += `<div class="small muted" style="margin-bottom:6px">${esc(std.title)}</div>`;
    if (it.stim) h += `<div class="stim">${fmt(it.stim)}</div>`;
    if (it.svg) h += it.svg;
    h += `<div class="prompt">${fmt(it.prompt)}</div>`;
    h += formulaBoxHtml(it) + promptSvgHtml(it);
    if (it.type === 'mc') h += `<ol type="A" class="choices-ro">` + it.choices.map((c) => `<li${c === it.answer ? ' class="okc"' : ''}>${fmt(c)}</li>`).join('') + `</ol>`;
    h += `<div class="fb ok"><b>Correct answer:</b> ${fmt(answerText(it))}</div>`;
    h += `<div class="misslabel">When missed — inline reteach <span class="muted">(exactly what ${esc(S[key].student.name)} sees under the question)</span></div>`;
    h += missMsg(it, '') + reteachHtml(it);
    h += `<p class="small retrynote">${retryNote(s.id, it, s.name)}</p>`;
    h += `<div class="row noprint"><button class="btn alt" data-next-sample="${s.id}">Next sample →</button></div></article>`;
    return h;
  }
  function sampleSection(key) {
    const st = S[key].student; const eng = S[key].ENG;
    return `<details class="samples" id="samplesBox" ${samplesOpen() ? 'open' : ''}><summary><h2 style="display:inline">Sample Questions &amp; Reteach Preview <span class="muted small">· ${esc(st.name)}, grade ${st.grade}</span></h2></summary>
      <p class="small muted">Real questions from ${esc(st.name)}'s Day 1–15 worksheets, with the correct answer and the explanation shown when a question is missed. Use “Next sample” to see more examples in each subject.</p>
      <div class="samplegrid">${eng.subjects.map((s) => sampleCard(key, s)).join('')}</div></details>`;
  }

  // read-only worksheet preview with answers, for the parent
  function viewPreview(key, date, sid) {
    CUR = null; clearHandlers();
    if (!S[key]) return viewParent();
    const eng = S[key].ENG, std = S[key].STD, ws = eng.worksheets[wsKey(date, sid)];
    if (!ws) return viewParent(key);
    const s = eng.subjectById(sid), P = S[key].DB.progress[ws.key];
    const fl = P ? Number(P.focusLeaves || 0) : 0;
    let h = `<div class="wshead" style="--c:${s.color}"><div><div class="muted small"><a href="#/parent/${key}">← ${esc(S[key].student.name)}'s dashboard</a></div><h1>${s.icon} ${esc(s.name)} <span class="small muted">${esc(S[key].student.name)} · ${dlabel(date, { weekday: 'long', month: 'short', day: 'numeric' })}</span></h1></div><div class="row" style="margin-top:0">${fl > 0 ? `<span class="pill focus-pill" title="Tab switches or window leaves during this worksheet">👀 ${fl} tab switch${fl === 1 ? '' : 'es'}</span>` : ''}<span class="pill">Answer key preview</span></div></div>`;
    if (sid === 'math') h += formulaSheetHtml(S[key].student.grade);
    if (ws.passage) h += passageHtml(ws.passage);
    ws.items.forEach((base, i) => {
      const sl = P && P.slots[i]; const it = resolveItem(eng, base, sl);
      const res = !sl || sl.status === 'open' ? '<span class="pill">not answered</span>' : sl.firstTry ? '<span class="pill done">✓ first try</span>' : sl.status === 'correct' ? `<span class="pill prog">✓ after ${sl.wrong} miss${sl.wrong > 1 ? 'es' : ''}</span>` : '<span class="pill lock">reviewed</span>';
      h += `<section class="card q"><div class="qtop"><span class="qnum">Question ${i + 1}${sl && sl.variant ? ' · retry version' : sl && sl.swapId ? ' · refreshed' : ''}</span><span><span class="std" title="${esc((std[it.code] || {}).title || '')}">${esc(it.code)}</span> ${res}</span></div>${it.stim ? `<div class="stim">${fmt(it.stim)}</div>` : ''}${it.svg || ''}<div class="prompt">${fmt(it.prompt)}</div>${formulaBoxHtml(it)}${promptSvgHtml(it)}${it.type === 'mc' ? `<ol type="A" class="small">${it.choices.map((c) => `<li${c === it.answer ? ' class="okc"' : ''}>${fmt(c)}</li>`).join('')}</ol>` : ''}<div class="fb ok">Answer: ${fmt(answerText(it))}</div>${sl && sl.answer && sl.status !== 'correct' ? `<div class="small muted">Last answer typed: ${esc(sl.answer)}</div>` : ''}${reteachHtml(it)}</section>`;
    });
    $app.innerHTML = h;
  }

  // ---------- router ----------
  function route() {
    const parts = (location.hash || '#/').replace(/^#\/?/, '').split('/');
    window.scrollTo(0, 0); clearTimeout(typeTimer);
    if (!USER) { CUR = null; clearHandlers(); return viewLogin(parts[0] === 'login' ? parts[1] : null); }
    if (parts[0] === 'login') { location.hash = isParent() ? '#/parent' : '#/'; return; }
    const navHome = document.getElementById('navHome'); if (navHome) navHome.style.fontWeight = '800';
    if (isParent()) {
      if (parts[0] === 'preview') return viewPreview(parts[1], parts[2], parts[3]);
      if (parts[0] !== 'parent') { location.hash = '#/parent'; return; }
      return viewParent(parts[1]);
    }
    if (parts[0] === 'parent' || parts[0] === 'preview') { location.hash = '#/'; return; }
    if (parts[0] === 'ws' && parts[1] && parts[2]) { clearHandlers(); return viewWorksheet(parts[1], parts[2]); }
    CUR = null; clearHandlers();
    return viewHome(parts[0] === 'day' ? parts[1] : null);
  }

  // ---------- boot ----------
  async function boot() {
    const get = (f, optional) => fetch('data/' + f, { cache: 'no-cache' }).then((r) => { if (!r.ok) { if (optional) return null; throw new Error(f + ' ' + r.status); } return r.json(); });
    try {
      [CFG, SB, GATE] = await Promise.all([get('config.json'), get('supabase-config.json', true), get('parent-gate.json', true)]);
      CFG.students.forEach((st) => { S[st.key] = null; }); // keep config order (Ethan, Keira) regardless of which loads first
      await Promise.all(CFG.students.map(async (st) => {
        const [WGT, STDx] = await Promise.all([get(st.weights), get(st.standards)]);
        const eng = WW.createStudentEngine(CFG, st, WGT, STDx);
        S[st.key] = { student: st, WGT, STD: STDx, ENG: eng, DB: { progress: {} } };
        Store.registerEngine(st.key, eng);
      }));
    } catch (err) {
      $app.innerHTML = `<div class="card"><h2>Couldn't load worksheet data</h2><p>This app needs to be opened from a web address (or a local web server), not by double-clicking the file. <span class="muted">(${esc(err.message)})</span></p></div>`; return;
    }
    document.getElementById('brandName').textContent = CFG.appTitle || 'Winter Break Practice'; document.title = CFG.appTitle || 'Winter Break Practice';
    await Store.init(CFG, SB, GATE);
    const pill = document.getElementById('syncPill'); Store.onStatus((s) => { pill.textContent = STATUS_TEXT[s] || ''; pill.className = 'sync ' + s; });
    paintFoot();
    try { USER = await Store.currentUser(); if (USER) await afterSignIn(); } catch (e) { USER = null; }
    paintHeader();
    window.addEventListener('hashchange', route); route();
  }
  boot();
})();
