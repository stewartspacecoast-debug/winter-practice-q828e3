/* app.js - UI: home/day picker, worksheet player (auto-grade + inline reteach + retry), parent summary.
   Progress lives only in this browser's localStorage (key "ww:v1"). */
(function () {
  const WW = window.WW; const qs = new URLSearchParams(location.search);
  const STORE_KEY = 'ww:v1';
  let ENG, CFG, STD, WGT, GATE, DB;
  const $app = document.getElementById('app');

  // ---------- helpers ----------
  const pad = (n) => String(n).padStart(2, '0');
  function today() {
    const o = qs.get('today'); if (o && /^\d{4}-\d{2}-\d{2}$/.test(o)) return o;
    const d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }
  const unlockAll = qs.get('unlock') === 'all';
  const isUnlocked = (date) => unlockAll || date <= today();
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function fmt(s) {
    let h = esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
    return h.replace(/(^|[^\d\/.])(\d+)\/(\d+)(?![\d\/])/g, (m, p, a, b) => p + '<span class="frac"><span>' + a + '</span><span>' + b + '</span></span>');
  }
  const dlabel = (date, opts) => new Date(date + 'T12:00:00').toLocaleDateString(undefined, opts || { weekday: 'short', month: 'short', day: 'numeric' });
  const subj = (id) => ENG.subjectById(id);
  const wsKey = (date, s) => date + '|' + s;
  const name = () => CFG.studentName;
  function answerText(it) {
    if (it.type === 'num') return typeof it.answer === 'object' ? WW.fstr(it.answer) : String(it.answer);
    if (it.type === 'pair') return '(' + it.answer.join(', ') + ')';
    if (it.type === 'numlist') return it.answer.join(', ');
    return it.answer;
  }
  function load() { try { const d = JSON.parse(localStorage.getItem(STORE_KEY)); if (d && d.progress) return d; } catch (e) { /* ignore */ } return { progress: {} }; }
  function save() { try { localStorage.setItem(STORE_KEY, JSON.stringify(DB)); } catch (e) { /* storage full/blocked */ } }

  // ---------- progress model ----------
  function getProgress(ws, create) {
    let P = DB.progress[ws.key];
    if (P && !P.slots.every((s, i) => ws.items[i] && s.id === ws.items[i].id) || (P && P.slots.length !== ws.items.length)) {
      if (!P.completedAt) { delete DB.progress[ws.key]; P = null; } else P.stale = true; // worksheet changed (weights edited) after completion
    }
    if (!P && create) {
      P = DB.progress[ws.key] = { startedAt: Date.now(), slots: ws.items.map((it) => ({ id: it.id, code: it.code, attempts: 0, wrong: 0, status: 'open', firstTry: null, answer: '', variant: 0 })) };
      save();
    }
    return P || null;
  }
  const summaryOf = (P) => {
    const done = P.slots.filter((s) => s.status !== 'open');
    return { total: P.slots.length, answered: done.length, firstTry: P.slots.filter((s) => s.firstTry === true).length, recovered: P.slots.filter((s) => s.status === 'correct' && s.firstTry === false).length, reviewed: P.slots.filter((s) => s.status === 'reviewed').length };
  };
  function sheetStatus(ws) { const P = DB.progress[ws.key]; if (!P) return 'new'; if (P.completedAt) return 'done'; return P.slots.some((s) => s.status !== 'open' || s.answer) ? 'prog' : 'new'; }

  // ---------- views ----------
  function setBrand() {
    document.getElementById('brandName').textContent = 'Winter Break Worksheets';
    document.title = 'Winter Break Worksheets';
    document.getElementById('footNote').textContent = 'Progress is saved on this device only. ' + CFG.breakNote;
  }
  function defaultDay() {
    const t = today(); const d = ENG.days;
    if (t < d[0]) return d[0];
    if (t > d[d.length - 1]) return d[d.length - 1];
    return t;
  }

  function viewHome(selDate) {
    const days = ENG.days; const t = today(); const sel = days.includes(selDate) ? selDate : defaultDay();
    const before = t < days[0] && !unlockAll;
    const doneCount = Object.values(DB.progress).filter((p) => p.completedAt).length;
    const catchUp = []; days.forEach((d) => { if (isUnlocked(d) && d < t) ENG.subjects.forEach((s) => { if (sheetStatus(ENG.worksheets[wsKey(d, s.id)]) !== 'done') catchUp.push(d + '|' + s.id); }); });
    let h = `<h1>Hi ${esc(name())}! 👋</h1><p class="muted">Four short worksheets a day: Math, Reading, Science and Social Studies. Check each answer as you go. If you miss one, you will see how to solve it, then you can try again.</p>`;
    if (before) h += `<div class="banner">🎄 Winter break starts <b>${dlabel(days[0], { weekday: 'long', month: 'long', day: 'numeric' })}</b>. Your first worksheets unlock that morning, and a new set unlocks every day after that.</div>`;
    h += `<div class="days" role="list">` + days.map((d) => {
      const un = isUnlocked(d); const dots = ENG.subjects.map((s) => `<i class="dot ${sheetStatus(ENG.worksheets[wsKey(d, s.id)]) === 'done' ? 'done' : ''}" style="--c:${s.color}" title="${esc(s.name)}"></i>`).join('');
      const dd = new Date(d + 'T12:00:00');
      return `<a role="listitem" class="day ${d === sel ? 'sel' : ''} ${un ? '' : 'locked'} ${d === t ? 'today' : ''}" ${un ? `href="#/day/${d}"` : 'aria-disabled="true" title="Unlocks on this date"'}>${dd.toLocaleDateString(undefined, { weekday: 'short' })}<b>${dd.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</b><span class="dots">${dots}</span></a>`;
    }).join('') + `</div><p class="small muted">Dots show which subjects are finished for that day. Gray days are locked until their date.${catchUp.length ? ' <b>Catch up: ' + catchUp.length + ' worksheet' + (catchUp.length > 1 ? 's' : '') + ' from earlier days still open.</b>' : ''}</p>`;
    h += `<h2>${dlabel(sel, { weekday: 'long', month: 'long', day: 'numeric' })} <span class="muted small">Day ${days.indexOf(sel) + 1} of ${days.length}</span></h2><div class="subjects">`;
    ENG.subjects.forEach((s) => {
      const ws = ENG.worksheets[wsKey(sel, s.id)]; const un = isUnlocked(sel); const st = sheetStatus(ws); const P = DB.progress[ws.key];
      let pill = un ? '<span class="pill">Not started</span>' : '<span class="pill lock">🔒 Locked</span>';
      if (un && st === 'prog') { const sm = summaryOf(P); pill = `<span class="pill prog">In progress ${sm.answered}/${sm.total}</span>`; }
      if (st === 'done') { const sm = summaryOf(P); pill = `<span class="pill done">✓ Done: ${sm.firstTry}/${sm.total} first try</span>`; }
      const inner = `<div class="ic">${s.icon}</div><h3>${esc(s.name)}</h3><div class="muted small">${ws.items.length} questions</div><div style="margin-top:8px">${pill}</div>`;
      h += un ? `<a class="card subj" style="--c:${s.color}" href="#/ws/${sel}/${s.id}">${inner}</a>` : `<div class="card subj" style="--c:${s.color};opacity:.55">${inner}</div>`;
    });
    h += `</div><p class="muted small" style="margin-top:18px">✅ ${doneCount} of ${Object.keys(ENG.worksheets).length} worksheets finished so far.</p>`;
    $app.innerHTML = h;
  }

  let CUR = null; // current worksheet context
  function viewWorksheet(date, sid) {
    const ws = ENG.worksheets[wsKey(date, sid)];
    if (!ws) return viewHome();
    if (!isUnlocked(date)) { $app.innerHTML = `<div class="card"><h2>🔒 Not yet!</h2><p>This worksheet unlocks on ${dlabel(date, { weekday: 'long', month: 'long', day: 'numeric' })}.</p><a class="btn" href="#/">Back</a></div>`; return; }
    const s = subj(sid); const P = getProgress(ws, true);
    CUR = { ws, P, s };
    let h = `<div class="wshead" style="--c:${s.color}"><div><div class="muted small"><a href="#/day/${date}">← ${dlabel(date)}</a></div><h1>${s.icon} ${esc(s.name)}</h1></div><div class="muted small" id="progText"></div></div><div class="bar" style="--c:${s.color}"><i id="barFill"></i></div>`;
    if (P.stale) h += `<div class="banner">This worksheet was changed after it was finished (the question weights were updated). Your saved score is kept below. <button class="btn alt" id="restart">Start over with the new version</button></div>`;
    if (ws.passage) h += `<section class="passage"><h3>📄 ${esc(ws.passage.title)}</h3>${esc(ws.passage.text)}</section>`;
    h += ws.items.map((_, i) => `<div id="qwrap${i}">${qCardHtml(i)}</div>`).join('');
    h += `<div id="finishArea"></div>`;
    $app.innerHTML = h; updateProgress();
    const rs = document.getElementById('restart'); if (rs) rs.onclick = () => { delete DB.progress[ws.key]; save(); viewWorksheet(date, sid); };
    if (P.completedAt) renderResult(); else updateFinish();
    $app.onclick = onClick; $app.oninput = onInput; $app.onkeydown = onKey;
  }

  const itemFor = (i) => { const { ws, P } = CUR; const base = ws.items[i]; const v = P.slots[i].variant; return v ? ENG.regenMath(base, v) : base; };

  function qCardHtml(i) {
    const { P, s } = CUR; const slot = P.slots[i]; const it = itemFor(i);
    const done = slot.status !== 'open'; const wrongNow = !done && slot.showReteach;
    const cls = slot.status === 'correct' ? 'correct' : wrongNow ? 'wrong' : '';
    const std = STD[it.code] || { title: '' };
    let h = `<section class="card q ${cls}" id="q${i}" data-i="${i}"><div class="qtop"><span class="qnum">Question ${i + 1}${slot.variant ? ' · a new one like it' : ''}</span><span class="std" title="${esc(std.title)}">${esc(it.code)}</span></div>`;
    if (it.stim) h += `<div class="stim">${fmt(it.stim)}</div>`;
    if (it.svg) h += it.svg;
    h += `<div class="prompt ${/Input \(x\)/.test(it.prompt) ? 'mono' : ''}" ${/Input \(x\)/.test(it.prompt) ? 'style="font-family:ui-monospace,Menlo,monospace"' : ''}>${fmt(it.prompt)}</div>`;
    const dis = done || wrongNow ? 'disabled' : '';
    if (it.type === 'mc') {
      h += `<div class="choices">` + it.choices.map((c, ci) => {
        let k = ''; if (slot.answer === c && !done) k = wrongNow ? 'miss' : 'picked'; if (done && c === it.answer) k = 'right'; if (done && slot.answer === c && c !== it.answer) k = 'miss';
        return `<button class="choice ${k}" data-choice="${ci}" ${dis}><span class="l">${'ABCD'[ci]}</span><span>${fmt(c)}</span></button>`;
      }).join('') + `</div>`;
    } else {
      const ph = it.type === 'pair' ? '(x, y)' : it.type === 'numlist' ? 'smallest, …, largest' : it.type === 'short' ? 'type your answer' : 'your answer';
      h += `<input class="ans" id="in${i}" data-i="${i}" value="${esc(slot.answer || '')}" placeholder="${ph}" autocomplete="off" autocapitalize="off" spellcheck="false" ${dis}>`;
      if (it.type === 'num') h += `<div class="fmt">${it.unit ? 'Just type the number. ' : ''}You can type fractions like 3/4 or mixed numbers like 2 1/3.</div>`;
    }
    if (done) {
      h += slot.status === 'correct'
        ? `<div class="fb ok">✓ Correct${slot.firstTry ? '!' : ' - you got it on a retry. Nice persistence!'}</div>`
        : `<div class="fb no">Reviewed. The answer is <b>${fmt(answerText(it))}</b>. We'll practice this again later.</div>`;
    } else if (wrongNow) {
      h += `<div class="fb no">Not quite${slot.hint ? ' - ' + esc(slot.hint) : '.'} Let's walk through how to do it:</div>` + reteachHtml(it);
      h += `<div class="row"><button class="btn" data-act="retry">${it.genIdx != null ? 'Try a new one like it' : 'Try again'}</button>${slot.wrong >= CFG.maxAttemptsBeforeReveal ? `<button class="btn ghost" data-act="skip">Got it, move on</button>` : ''}</div>`;
    } else {
      h += `<div class="row"><button class="btn" data-act="check">Check</button><span class="small muted" id="msg${i}"></span></div>`;
    }
    return h + `</section>`;
  }
  function reteachHtml(it) {
    return `<div class="reteach"><h4>💡 How to do it</h4><ol>${it.reteach.map((t) => `<li>${fmt(t)}</li>`).join('')}</ol></div>`;
  }
  function rerender(i) { document.getElementById('qwrap' + i).innerHTML = qCardHtml(i); updateProgress(); updateFinish(); }
  function updateProgress() {
    const { P } = CUR; const sm = summaryOf(P);
    document.getElementById('progText').textContent = sm.answered + ' of ' + sm.total + ' done';
    document.getElementById('barFill').style.width = (100 * sm.answered / sm.total) + '%';
  }
  function updateFinish() {
    const { P, s } = CUR; const el = document.getElementById('finishArea'); if (!el || P.completedAt) return;
    const allDone = P.slots.every((x) => x.status !== 'open');
    el.innerHTML = allDone ? `<div class="card result" style="--c:${s.color}"><h2>All questions finished!</h2><button class="btn" id="finish">See my score</button></div>` : '';
  }

  // ----- events -----
  function slotIndex(el) { const q = el.closest('[data-i]'); return q ? +q.dataset.i : -1; }
  function onInput(e) { if (e.target.classList.contains('ans')) { const i = slotIndex(e.target); CUR.P.slots[i].answer = e.target.value; save(); } }
  function onKey(e) { if (e.key === 'Enter' && e.target.classList.contains('ans')) { e.preventDefault(); doCheck(slotIndex(e.target)); } }
  function onClick(e) {
    const t = e.target.closest('button, a'); if (!t || !CUR) return;
    if (t.id === 'finish') return finishSheet();
    const i = slotIndex(t); if (i < 0) return;
    const slot = CUR.P.slots[i];
    if (t.dataset.choice != null) { slot.answer = itemFor(i).choices[+t.dataset.choice]; save(); return rerender(i); }
    if (t.dataset.act === 'check') return doCheck(i);
    if (t.dataset.act === 'retry') { slot.showReteach = false; slot.answer = ''; slot.hint = ''; if (itemFor(i).genIdx != null) slot.variant++; save(); rerender(i); const inp = document.getElementById('in' + i); if (inp) inp.focus(); return; }
    if (t.dataset.act === 'skip') { slot.status = 'reviewed'; slot.showReteach = false; save(); return rerender(i); }
  }
  function doCheck(i) {
    const slot = CUR.P.slots[i]; if (slot.status !== 'open' || slot.showReteach) return;
    const it = itemFor(i); const res = WW.grade(it, slot.answer);
    if (res.empty) { const m = document.getElementById('msg' + i); if (m) m.textContent = it.type === 'mc' ? 'Pick an answer first.' : 'Type an answer first.'; return; }
    slot.attempts++;
    if (res.ok) { slot.status = 'correct'; slot.firstTry = slot.wrong === 0; slot.showReteach = false; }
    else { slot.wrong++; slot.firstTry = false; slot.showReteach = true; slot.hint = res.hint || ''; }
    save(); rerender(i);
    const card = document.getElementById('q' + i); if (card && slot.showReteach) card.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  function finishSheet() { CUR.P.completedAt = Date.now(); save(); renderResult(); updateProgress(); }
  function renderResult() {
    const { P, s, ws } = CUR; const sm = summaryOf(P); const el = document.getElementById('finishArea'); if (!el) return;
    const weak = Array.from(new Set(P.slots.filter((x) => x.firstTry !== true).map((x) => x.code)));
    const pct = Math.round(100 * sm.firstTry / sm.total);
    const msg = pct >= 90 ? 'Outstanding! 🌟' : pct >= 70 ? 'Nice work! 👍' : pct >= 50 ? 'Good effort, keep going! 💪' : 'Great job sticking with it. Every miss is a chance to learn! 🌱';
    const next = ENG.subjects.find((x) => x.id !== s.id && isUnlocked(ws.date) && sheetStatus(ENG.worksheets[wsKey(ws.date, x.id)]) !== 'done');
    el.innerHTML = `<div class="card result" style="--c:${s.color}"><div class="muted">First-try score</div><div class="big">${sm.firstTry} / ${sm.total}</div><p>${msg}</p><p class="small muted">${sm.recovered} more fixed on a retry${sm.reviewed ? ', ' + sm.reviewed + ' reviewed' : ''}.</p>${weak.length ? `<p class="small"><b>Worth another look:</b> ${weak.map((c) => `<span class="std">${esc(c)}</span> ${esc((STD[c] || {}).title || '')}`).join(' · ')}</p>` : '<p>🎉 Perfect on the first try!</p>'}<div class="row" style="justify-content:center"><a class="btn alt" href="#/day/${ws.date}">Back to today's list</a>${next ? `<a class="btn" href="#/ws/${ws.date}/${next.id}">Next: ${next.icon} ${esc(next.name)}</a>` : ''}</div></div>`;
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  // ---------- parent summary (PIN gate) ----------
  const GATE_SESSION = 'ww:parent-unlocked';
  const GATE_TRIES = 'ww:parent-tries';
  const GATE_UNTIL = 'ww:parent-cooldown';
  const GATE_MAX_TRIES = 5;
  const GATE_COOLDOWN_MS = 30000;

  function gateUnlocked() { try { return sessionStorage.getItem(GATE_SESSION) === '1'; } catch (e) { return false; } }
  function setGateUnlocked() { try { sessionStorage.setItem(GATE_SESSION, '1'); sessionStorage.removeItem(GATE_TRIES); sessionStorage.removeItem(GATE_UNTIL); } catch (e) { /* ignore */ } }
  function gateTries() { try { return parseInt(sessionStorage.getItem(GATE_TRIES) || '0', 10) || 0; } catch (e) { return 0; } }
  function gateUntil() { try { return parseInt(sessionStorage.getItem(GATE_UNTIL) || '0', 10) || 0; } catch (e) { return 0; } }
  function recordGateFail() {
    let n = gateTries() + 1;
    try {
      sessionStorage.setItem(GATE_TRIES, String(n));
      if (n >= GATE_MAX_TRIES) sessionStorage.setItem(GATE_UNTIL, String(Date.now() + GATE_COOLDOWN_MS));
    } catch (e) { /* ignore */ }
    return n;
  }
  function clearGateCooldown() { try { sessionStorage.removeItem(GATE_UNTIL); sessionStorage.setItem(GATE_TRIES, '0'); } catch (e) { /* ignore */ } }
  function hexToBytes(hex) {
    const out = new Uint8Array(hex.length / 2);
    for (let i = 0; i < out.length; i++) out[i] = parseInt(hex.substr(i * 2, 2), 16);
    return out;
  }
  function bytesToHex(buf) { return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join(''); }
  function safeHexEq(a, b) {
    if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
    let x = 0; for (let i = 0; i < a.length; i++) x |= a.charCodeAt(i) ^ b.charCodeAt(i); return x === 0;
  }
  async function hashPin(pin) {
    const salt = hexToBytes(GATE.salt);
    const body = new TextEncoder().encode(pin);
    const all = new Uint8Array(salt.length + body.length);
    all.set(salt, 0); all.set(body, salt.length);
    return bytesToHex(await crypto.subtle.digest('SHA-256', all));
  }

  let gateTick = null;
  function stopGateTick() { if (gateTick) { clearInterval(gateTick); gateTick = null; } }

  function viewParentGate() {
    CUR = null; stopGateTick();
    const remain = () => Math.max(0, Math.ceil((gateUntil() - Date.now()) / 1000));
    const lockedNow = remain() > 0;
    $app.innerHTML = `<div class="card gate" id="gateCard">
      <h1>Parent summary</h1>
      <p class="muted">Enter the parent PIN to see scores, export progress, or reset.</p>
      <div class="pin-dots" id="pinDots" aria-hidden="true"></div>
      <input type="password" inputmode="numeric" autocomplete="one-time-code" id="pinInput" class="pin-input" maxlength="8" aria-label="Parent PIN"${lockedNow ? ' disabled' : ''} autofocus>
      <p class="gate-msg" id="gateMsg" role="status"></p>
      <div class="keypad" id="keypad">
        ${[1,2,3,4,5,6,7,8,9,'clear',0,'ok'].map((k) => {
          if (k === 'clear') return `<button type="button" class="key alt" data-key="del" aria-label="Delete last digit">⌫</button>`;
          if (k === 'ok') return `<button type="button" class="key ok" data-key="ok">Enter</button>`;
          return `<button type="button" class="key" data-key="${k}">${k}</button>`;
        }).join('')}
      </div>
    </div>`;
    const input = document.getElementById('pinInput');
    const msg = document.getElementById('gateMsg');
    const dots = document.getElementById('pinDots');
    const setDisabled = (on) => {
      input.disabled = on;
      $app.querySelectorAll('#keypad .key').forEach((b) => { b.disabled = on; });
    };
    const paintDots = () => { dots.textContent = '•'.repeat(input.value.length); };
    const showCooldown = () => {
      const s = remain();
      if (s <= 0) { clearGateCooldown(); msg.textContent = ''; msg.className = 'gate-msg'; setDisabled(false); input.focus(); stopGateTick(); return; }
      msg.className = 'gate-msg wait';
      msg.textContent = 'Please wait ' + s + ' second' + (s === 1 ? '' : 's') + ' before trying again.';
      setDisabled(true);
    };
    if (lockedNow) { showCooldown(); gateTick = setInterval(showCooldown, 250); }
    const submit = async () => {
      if (remain() > 0) return;
      const pin = input.value.trim();
      if (!pin) { msg.className = 'gate-msg'; msg.textContent = 'Enter the PIN to continue.'; return; }
      if (!GATE || !GATE.salt || !GATE.hash) { msg.className = 'gate-msg no'; msg.textContent = 'The PIN check file could not be loaded.'; return; }
      setDisabled(true);
      try {
        const got = await hashPin(pin);
        if (safeHexEq(got, String(GATE.hash).toLowerCase())) { setGateUnlocked(); return viewParent(); }
      } catch (e) { msg.className = 'gate-msg no'; msg.textContent = 'Something went wrong checking the PIN. Please try again.'; setDisabled(false); return; }
      const n = recordGateFail();
      input.value = ''; paintDots();
      if (n >= GATE_MAX_TRIES && remain() > 0) { showCooldown(); gateTick = setInterval(showCooldown, 250); }
      else { msg.className = 'gate-msg no'; msg.textContent = 'That PIN didn’t work. Please try again.'; setDisabled(false); input.focus(); }
    };
    paintDots();
    $app.onclick = (e) => {
      const btn = e.target.closest('[data-key]'); if (!btn || input.disabled) return;
      const k = btn.dataset.key;
      if (k === 'del') input.value = input.value.slice(0, -1);
      else if (k === 'ok') return submit();
      else if (input.value.length < 8) input.value += k;
      paintDots();
    };
    $app.oninput = (e) => { if (e.target === input) { input.value = input.value.replace(/\D/g, '').slice(0, 8); paintDots(); } };
    $app.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); submit(); } };
    if (!lockedNow) setTimeout(() => input.focus(), 0);
  }

  function tierOf(code) { const w = ENG.weightOf(code); return w >= 3 ? ['High', 'h'] : w >= 2 ? ['Medium', 'm'] : ['Low', 'l']; }
  function viewParent() {
    stopGateTick();
    if (!gateUnlocked()) return viewParentGate();
    const stats = {}; const sheets = {}; const planned = {};
    Object.values(ENG.worksheets).forEach((ws) => ws.items.forEach((it) => { planned[it.code] = (planned[it.code] || 0) + 1; }));
    ENG.subjects.forEach((s) => { sheets[s.id] = { done: 0, total: 0, q: 0, ft: 0, rec: 0, rev: 0 }; });
    Object.entries(DB.progress).forEach(([k, P]) => {
      const ws = ENG.worksheets[k]; if (!ws) return; const sh = sheets[ws.subject]; if (P.completedAt) sh.done++;
      P.slots.forEach((sl) => {
        if (sl.status === 'open') return; sh.q++; if (sl.firstTry) sh.ft++; else if (sl.status === 'correct') sh.rec++; else sh.rev++;
        const st = stats[sl.code] = stats[sl.code] || { n: 0, ft: 0, rec: 0, rev: 0 }; st.n++; if (sl.firstTry) st.ft++; else if (sl.status === 'correct') st.rec++; else st.rev++;
      });
    });
    ENG.subjects.forEach((s) => { sheets[s.id].total = ENG.days.length; });
    const pctColor = (p) => (p >= 80 ? '#16a34a' : p >= 60 ? '#f59e0b' : '#dc2626');
    let h = `<h1>Parent summary</h1><p class="muted">Scores saved on this device. “First try” counts questions answered correctly before any hint or reteach.</p><div class="noprint row"><button class="btn alt" id="export">Download progress (JSON)</button><button class="btn ghost" onclick="window.print()">Print</button><a class="btn ghost" href="?unlock=all#/">Preview all days</a><button class="btn red" id="reset">Reset all progress</button></div>`;
    h += `<h2>By subject</h2><div class="grid2">` + ENG.subjects.map((s) => {
      const x = sheets[s.id]; const p = x.q ? Math.round(100 * x.ft / x.q) : null;
      return `<div class="card stat" style="border-top:6px solid ${s.color}"><div>${s.icon} <b style="display:inline;font-size:1.05rem">${esc(s.name)}</b></div><b>${p == null ? '–' : p + '%'}</b><div class="small muted">first-try correct · ${x.q} questions</div><div class="small">${x.done}/${x.total} worksheets finished</div><div class="small muted">${x.rec} fixed on retry · ${x.rev} reviewed</div></div>`;
    }).join('') + `</div>`;
    h += `<h2>By standard</h2><p class="small muted">Sorted with the weakest first within each subject. “Planned” is how many questions the schedule includes (from <code>data/weights.json</code>). Tier shows the current weight.</p>`;
    ENG.subjects.forEach((s) => {
      const codes = Object.keys(STD).filter((c) => STD[c].subject === s.id).sort((a, b) => {
        const A = stats[a], B = stats[b]; const pa = A ? A.ft / A.n : 2, pb = B ? B.ft / B.n : 2; return pa - pb || a.localeCompare(b);
      });
      h += `<h3 style="color:${s.color}">${s.icon} ${esc(s.name)} <span class="small muted">· ${esc(s.standardsLabel)}</span></h3><div class="card" style="padding:6px 10px;overflow:auto"><table><tr><th>Standard</th><th>Skill</th><th>Tier</th><th>Planned</th><th>Asked</th><th>First-try</th><th></th></tr>` + codes.map((c) => {
        const x = stats[c]; const p = x ? Math.round(100 * x.ft / x.n) : null; const [tl, tc] = tierOf(c);
        return `<tr><td><span class="std">${esc(c)}</span></td><td>${esc(STD[c].title)}</td><td><span class="tier ${tc}">${tl}</span></td><td>${planned[c] || 0}</td><td>${x ? x.n : '–'}</td><td>${p == null ? '<span class="muted">not yet</span>' : p + '%'}</td><td>${p == null ? '' : `<span class="meter"><i style="width:${p}%;background:${pctColor(p)}"></i></span>`}</td></tr>`;
      }).join('') + `</table></div>`;
    });
    h += `<h2>Day by day</h2><div class="card" style="overflow:auto"><table><tr><th>Day</th>${ENG.subjects.map((s) => `<th>${s.icon} ${esc(s.name)}</th>`).join('')}</tr>` + ENG.days.map((d) => `<tr><td>${dlabel(d)}</td>` + ENG.subjects.map((s) => {
      const ws = ENG.worksheets[wsKey(d, s.id)]; const P = DB.progress[ws.key]; if (!isUnlocked(d)) return '<td class="muted">locked</td>'; if (!P) return '<td class="muted">–</td>';
      const sm = summaryOf(P); return `<td>${P.completedAt ? '✓ ' : '… '}${sm.firstTry}/${sm.total}</td>`;
    }).join('') + `</tr>`).join('') + `</table></div>`;
    $app.innerHTML = h; CUR = null; $app.onclick = null; $app.oninput = null; $app.onkeydown = null;
    document.getElementById('export').onclick = () => {
      const blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), student: name(), progress: DB.progress }, null, 2)], { type: 'application/json' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'winter-worksheets-progress.json'; a.click();
    };
    document.getElementById('reset').onclick = () => { if (confirm('Erase ALL saved scores and progress on this device? This cannot be undone.')) { DB = { progress: {} }; save(); viewParent(); } };
  }

  // ---------- router ----------
  function route() {
    const parts = (location.hash || '#/').replace(/^#\/?/, '').split('/');
    document.getElementById('navParent').style.fontWeight = parts[0] === 'parent' ? '800' : '';
    window.scrollTo(0, 0);
    if (parts[0] === 'ws' && parts[1] && parts[2]) return viewWorksheet(parts[1], parts[2]);
    CUR = null; stopGateTick(); $app.onclick = null; $app.oninput = null; $app.onkeydown = null;
    if (parts[0] === 'parent') return viewParent();
    return viewHome(parts[0] === 'day' ? parts[1] : null);
  }

  // ---------- boot ----------
  async function boot() {
    try {
      const get = (f) => fetch('data/' + f, { cache: 'no-cache' }).then((r) => { if (!r.ok) throw new Error(f + ' ' + r.status); return r.json(); });
      [CFG, WGT, STD, GATE] = await Promise.all([get('config.json'), get('weights.json'), get('standards.json'), get('parent-gate.json')]);
    } catch (err) {
      $app.innerHTML = `<div class="card"><h2>Couldn't load worksheet data</h2><p>This app needs to be opened from a web address (or a local web server), not by double-clicking the file. <span class="muted">(${esc(err.message)})</span></p></div>`; return;
    }
    DB = load(); ENG = WW.createEngine(CFG, WGT, STD); window.WW_ENGINE = ENG; // handy for debugging in the console
    setBrand(); window.addEventListener('hashchange', route); route();
  }
  boot();
})();
