/* gen-math-fast.js - FAST-level (grade-level rigor) multi-step generators for Ethan (MA.5) and Keira (MA.7).
   Loaded after gen-math.js and gen-math7.js. Each generator is tagged fn.fast = true and each item it makes
   carries fast: true. The engine picks a FAST-level generator most of the time when a benchmark has one, and the
   Parent Dashboard preview shows these items first. All arithmetic is exact (integers / fractions), so answers
   and worked steps always match. A few one-step drills are retired (see the end of the file).
   Every FAST item also carries reteachSvg: one or more small inline SVG pictures (conversion ladders, fraction
   bars, split shapes, number lines, ...) drawn from that exact problem's numbers and shown with the reteach. */
(function () {
  const WW = globalThis.WW;
  const { frac, fadd, fsub, fmul, fdiv, fstr, fimp, gcd, lcm, trim, commas } = WW;
  const G5 = WW.mathGens, G7 = (WW.mathGens7 = WW.mathGens7 || {});
  const mk = (G) => (code, fn) => { fn.fast = true; const w = (r) => Object.assign(fn(r), { fast: true }); w.fast = true; (G[code] = G[code] || []).push(w); };
  const add5 = mk(G5), add7 = mk(G7);
  const names = ['Maya', 'Jordan', 'Sofia', 'Carlos', 'Ava', 'Noah', 'Lily', 'Marcus', 'Priya', 'Owen', 'Zoe', 'Leo', 'Ana', 'Dev', 'Tessa', 'Malik'];
  const nm = (r) => r.pick(names);
  const uniq = (arr) => Array.from(new Set(arr.map(String)));
  function mc(answer, distract, r) { const d = uniq(distract).filter((x) => x !== String(answer)); return r.shuffle([String(answer)].concat(d.slice(0, 3))); }
  const neg = (n) => (n < 0 ? '−' + Math.abs(n) : String(n));
  const par = (n) => (n < 0 ? '(' + neg(n) + ')' : String(n));
  const fx = (f) => (f.n < 0 ? '−' + fstr({ n: -f.n, d: f.d }) : fstr(f));          // mixed-number style, pretty minus
  const fi = (f) => (f.n < 0 ? '−' + fimp({ n: -f.n, d: f.d }) : fimp(f));          // improper style
  const mixTxt = (w, n, d) => (w ? w + ' ' : '') + n + '/' + d;                      // unsimplified mixed text
  const c2 = (cents) => (cents / 100).toFixed(2);                                    // integer cents -> "12.30"
  const h2 = (hund) => trim(hund / 100);                                             // integer hundredths -> "12.3"
  const D_PAIRS = [[2, 3], [3, 4], [4, 6], [2, 5], [3, 8], [4, 5], [6, 8], [2, 7], [3, 5], [5, 6]];
  const num = (f) => f.n / f.d;

  // ============================ VISUAL RETEACH HELPERS ============================
  // Small, dependency-free SVG builders. Every picture is drawn from the live numbers of the problem.
  // Text widths are estimated (WW.svgTextW) so the viewBox always grows to fit every label.
  const C = { ink: '#13294b', mute: '#475569', blue: '#2563eb', lb: '#dbeafe', org: '#c2410c', lo: '#ffedd5', grn: '#15803d', lg: '#dcfce7', gray: '#94a3b8', lgray: '#f1f5f9', red: '#b91c1c', lr: '#fee2e2', pur: '#6d28d9', lp: '#ede9fe', line: '#334155' };
  const XE = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const R1 = (v) => Math.round(v * 10) / 10;
  const tw = (s, size, bold, mono) => String(s).length * size * (mono ? 0.62 : bold ? 0.6 : 0.56);
  WW.svgTextW = tw;
  const FONT = 'system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif';
  function Pic() {
    const out = []; let mx = 0, my = 0;
    const grow = (x, y) => { mx = Math.max(mx, x); my = Math.max(my, y); };
    const P = {
      t(x, y, s, o = {}) {
        const size = o.size || 15, w = tw(s, size, o.b, o.mono), a = o.a || 'middle';
        const x0 = a === 'middle' ? x - w / 2 : a === 'end' ? x - w : x; grow(x0 + w, y + size * 0.3);
        out.push(`<text x="${R1(x)}" y="${R1(y)}" font-size="${size}" text-anchor="${a}" fill="${o.fill || C.ink}"${o.b ? ' font-weight="700"' : ''}${o.mono ? ' font-family="ui-monospace,Menlo,Consolas,monospace"' : ''}>${XE(s)}</text>`);
        return w;
      },
      // one line of text in several colours: parts = [[text, colour, bold], ...]
      tl(x, y, parts, o = {}) {
        const size = o.size || 16, w = parts.reduce((s, p) => s + tw(p[0], size, p[2], o.mono), 0);
        grow(x + w, y + size * 0.3);
        out.push(`<text x="${R1(x)}" y="${R1(y)}" font-size="${size}" text-anchor="start"${o.mono ? ' font-family="ui-monospace,Menlo,Consolas,monospace"' : ''}>${parts.map((p) => `<tspan fill="${p[1] || C.ink}"${p[2] ? ' font-weight="700"' : ''}>${XE(p[0])}</tspan>`).join('')}</text>`);
        return w;
      },
      rect(x, y, w, h, o = {}) { grow(x + w, y + h); out.push(`<rect x="${R1(x)}" y="${R1(y)}" width="${R1(w)}" height="${R1(h)}" rx="${o.rx == null ? 6 : o.rx}" fill="${o.fill || 'none'}" stroke="${o.stroke || C.line}" stroke-width="${o.sw || 1.5}"${o.dash ? ' stroke-dasharray="6 4"' : ''}/>`); },
      line(x1, y1, x2, y2, o = {}) { grow(Math.max(x1, x2), Math.max(y1, y2)); out.push(`<line x1="${R1(x1)}" y1="${R1(y1)}" x2="${R1(x2)}" y2="${R1(y2)}" stroke="${o.stroke || C.line}" stroke-width="${o.sw || 1.5}"${o.dash ? ' stroke-dasharray="6 4"' : ''}/>`); },
      arrow(x1, y1, x2, y2, o = {}) {
        const c = o.stroke || C.line, a = Math.atan2(y2 - y1, x2 - x1), L = 9;
        const bx = x2 - L * Math.cos(a), by = y2 - L * Math.sin(a);
        P.line(x1, y1, bx, by, o);
        out.push(`<polygon points="${R1(x2)},${R1(y2)} ${R1(bx - 5 * Math.sin(a))},${R1(by + 5 * Math.cos(a))} ${R1(bx + 5 * Math.sin(a))},${R1(by - 5 * Math.cos(a))}" fill="${c}"/>`);
      },
      circle(cx, cy, rr, o = {}) { grow(cx + rr, cy + rr); out.push(`<circle cx="${R1(cx)}" cy="${R1(cy)}" r="${R1(rr)}" fill="${o.fill || 'none'}" stroke="${o.stroke || C.line}" stroke-width="${o.sw || 1.5}"${o.dash ? ' stroke-dasharray="6 4"' : ''}/>`); },
      ellipse(cx, cy, rx, ry, o = {}) { grow(cx + rx, cy + ry); out.push(`<ellipse cx="${R1(cx)}" cy="${R1(cy)}" rx="${R1(rx)}" ry="${R1(ry)}" fill="${o.fill || 'none'}" stroke="${o.stroke || C.line}" stroke-width="${o.sw || 1.5}"${o.dash ? ' stroke-dasharray="6 4"' : ''}/>`); },
      path(d, maxX, maxY, o = {}) { grow(maxX, maxY); out.push(`<path d="${d}" fill="${o.fill || 'none'}" stroke="${o.stroke || C.line}" stroke-width="${o.sw || 1.5}"${o.dash ? ' stroke-dasharray="6 4"' : ''}/>`); },
      // small coloured key square + text
      key(x, y, fill, s, o = {}) { P.rect(x, y - 12, 14, 14, { fill, rx: 2, stroke: o.stroke || C.line, sw: 1 }); return 20 + P.t(x + 20, y, s, { a: 'start', size: o.size || 14 }); },
      done(label, minW) {
        const W = Math.ceil(Math.max(minW || 0, mx + 14)), H = Math.ceil(my + 12);
        return `<svg xmlns="http://www.w3.org/2000/svg" class="rsvg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${XE(label)}" font-family="${FONT}">${out.join('')}</svg>`;
      }
    };
    return P;
  }
  // Vertical "ladder" of boxes joined by labelled arrows: items = ['2 gal', ['× 4', 'because 1 gallon = 4 quarts'], '8 qt', ...]
  function ladder(items, title, label) {
    const P = Pic(), boxes = items.filter((x) => typeof x === 'string');
    const bw = Math.max(170, ...boxes.map((s) => tw(s, 17, true) + 32)), x = 14, cx = x + bw / 2; let y = 8;
    if (title) { P.t(x, y + 16, title, { a: 'start', size: 15, b: true, fill: C.mute }); y += 30; }
    items.forEach((it, i) => {
      if (typeof it === 'string') {
        const last = i === items.length - 1;
        P.rect(x, y, bw, 40, { fill: last ? C.lg : C.lb, stroke: last ? C.grn : C.blue });
        P.t(cx, y + 26, it, { size: 17, b: true }); y += 40;
      } else {
        P.arrow(cx, y + 3, cx, y + 37, { stroke: C.org, sw: 2.5 });
        const w = P.t(cx + 16, y + 20, it[0], { a: 'start', size: 16, b: true, fill: C.org });
        if (it[1]) P.t(cx + 16 + w + 10, y + 20, it[1], { a: 'start', size: 14, fill: C.mute });
        y += 40;
      }
    });
    return P.done(label || title || 'conversion steps');
  }
  // Equal groups with a leftover: groups of `size` (q of them) + a remainder box.
  // o = { q, sizeTxt, remTxt, groupCap, remCap, title, remColor }
  function groups(o) {
    const P = Pic(); const bw = Math.max(64, tw(o.sizeTxt, 15, true) + 16); let y = 8, x = 14;
    if (o.title) { P.t(14, y + 16, o.title, { a: 'start', size: 15, b: true, fill: C.mute }); y += 30; }
    const show = o.q <= 4 ? Array.from({ length: o.q }, (_, i) => i) : [0, 1, 2, -1, o.q - 1];
    const x0 = x;
    show.forEach((i) => {
      if (i === -1) { P.t(x + 22, y + 28, '…', { size: 22, b: true }); x += 44; return; }
      P.rect(x, y, bw, 42, { fill: C.lb, stroke: C.blue }); P.t(x + bw / 2, y + 27, o.sizeTxt, { size: 15, b: true }); x += bw + 6;
    });
    const gEnd = x - 6;
    P.line(x0, y + 52, gEnd, y + 52, { stroke: C.blue, sw: 2 }); P.line(x0, y + 47, x0, y + 57, { stroke: C.blue, sw: 2 }); P.line(gEnd, y + 47, gEnd, y + 57, { stroke: C.blue, sw: 2 });
    P.t(x0, y + 76, o.groupCap, { a: 'start', size: 15, b: true, fill: C.blue });
    if (o.remTxt) {
      const rx = x + 14, rw = Math.max(78, tw(o.remTxt, 15, true) + 16);
      P.rect(rx, y, rw, 42, { fill: o.remColor === 'red' ? C.lr : C.lo, stroke: o.remColor === 'red' ? C.red : C.org, dash: true });
      P.t(rx + rw / 2, y + 27, o.remTxt, { size: 15, b: true });
      P.t(x0, y + 100, o.remCap, { a: 'start', size: 15, b: true, fill: o.remColor === 'red' ? C.red : C.org });
    }
    return P.done(o.label || o.groupCap);
  }
  // Fraction bars: rows = [{ label, f (frac), d (cut each whole into d parts), fill, stroke }]
  function fbars(rows, o = {}) {
    const P = Pic(); const lw = Math.max(...rows.map((r) => tw(r.label, 15, true))) + 18; const maxW = Math.max(1, ...rows.map((r) => Math.ceil(num(r.f) - 1e-9)));
    const unit = Math.min(150, Math.max(30, (600 - lw) / maxW - 8)); let y = 8;
    if (o.title) { P.t(14, y + 16, o.title, { a: 'start', size: 15, b: true, fill: C.mute }); y += 30; }
    rows.forEach((r) => {
      P.t(14, y + 23, r.label, { a: 'start', size: 15, b: true });
      const parts = Math.round(num(r.f) * r.d), wholes = Math.max(1, Math.ceil(num(r.f) - 1e-9)); let x = 14 + lw;
      for (let w = 0; w < wholes; w++) {
        const seg = unit / r.d;
        for (let s = 0; s < r.d; s++) { const k = w * r.d + s; if (k < parts) P.rect(x + s * seg, y, seg, 32, { fill: r.fill || C.lb, stroke: 'none', rx: 0, sw: 0 }); }
        for (let s = 1; s < r.d; s++) P.line(x + s * seg, y, x + s * seg, y + 32, { stroke: C.gray, sw: 1 });
        P.rect(x, y, unit, 32, { stroke: r.stroke || C.line, sw: 2, rx: 2 }); x += unit + 8;
      }
      y += 44;
    });
    if (o.note) P.t(14, y + 10, o.note, { a: 'start', size: 14, fill: C.mute });
    return P.done(o.label || o.title || 'fraction bars');
  }
  // Expression worked from the inside out. lines = [{ parts: [[txt, colour, bold]...], note }]
  function exprSteps(lines, title) {
    const P = Pic(); let y = 10;
    if (title) { P.t(14, y + 14, title, { a: 'start', size: 15, b: true, fill: C.mute }); y += 30; }
    lines.forEach((ln, i) => {
      P.tl(14, y + 18, ln.parts, { size: 19, mono: true }); y += 30;
      if (ln.note && i < lines.length - 1) { P.arrow(30, y - 4, 30, y + 22, { stroke: C.org, sw: 2 }); P.t(44, y + 15, ln.note, { a: 'start', size: 14, fill: C.org, b: true }); y += 28; }
    });
    return P.done(title || 'order of operations');
  }
  // "Undo machine" for equations: forward = ops done to x; back = inverse ops in reverse order.
  function machine(varName, fwd, rhs, back, title) {
    const P = Pic(); let y = 8; const H = 40;
    if (title) { P.t(14, y + 16, title, { a: 'start', size: 15, b: true, fill: C.mute }); y += 30; }
    const row = (label, start, ops, end, fill, stroke, yy) => {
      P.t(14, yy + 26, label, { a: 'start', size: 14, b: true, fill: C.mute });
      let x = 26 + tw('What happened to ' + varName + ':', 14, true); const node = (s, f, st) => { const w = Math.max(44, tw(s, 17, true) + 20); P.rect(x, yy, w, H, { fill: f, stroke: st, rx: 20 }); P.t(x + w / 2, yy + 26, s, { size: 17, b: true }); x += w; };
      node(start, C.lgray, C.line);
      ops.forEach((op) => { P.arrow(x + 4, yy + H / 2, x + 32, yy + H / 2, { stroke: stroke, sw: 2 }); x += 36; node(op, fill, stroke); });
      P.arrow(x + 4, yy + H / 2, x + 32, yy + H / 2, { stroke: stroke, sw: 2 }); x += 36; node(end, C.lg, C.grn);
    };
    row('What happened to ' + varName + ':', varName, fwd, rhs, C.lb, C.blue, y); y += H + 22;
    row('Undo it backward:', rhs, back, varName + ' = ?', C.lo, C.org, y);
    return P.done(title || 'undo the steps');
  }
  // Number line: ticks from a to b (integers), with marks = [{ v, label, color, dot: 'open'|'closed'|'x' }], ray = { from, dir: -1|1 }
  function numLine(a, b, o = {}) {
    const P = Pic(); const n = b - a, sp = Math.min(46, Math.max(26, 520 / n)), x0 = 30; let y = 8; const X = (v) => x0 + (v - a) * sp;
    if (o.title) { P.t(14, y + 16, o.title, { a: 'start', size: 15, b: true, fill: C.mute }); y += 34; }
    const ly = y + 30;
    if (o.ray) { const xs = X(o.ray.from), xe = o.ray.dir < 0 ? X(a) - 16 : X(b) + 16; P.arrow(xs, ly, xe, ly, { stroke: o.ray.color || C.blue, sw: 6 }); }
    if (o.seg) P.line(X(o.seg[0]), ly, X(o.seg[1]), ly, { stroke: C.grn, sw: 6 });
    P.line(X(a) - 12, ly, X(b) + 12, ly, { sw: 1.5 });
    for (let v = a; v <= b; v++) { P.line(X(v), ly - 7, X(v), ly + 7, { sw: 1.5 }); P.t(X(v), ly + 26, neg(v), { size: 14 }); }
    (o.marks || []).forEach((m) => {
      const x = X(m.v);
      if (m.dot === 'x') { P.t(x, ly + 6, '✕', { size: 18, b: true, fill: C.red }); }
      else P.circle(x, ly, 8, { fill: m.dot === 'open' ? '#fff' : (m.color || C.blue), stroke: m.color || C.blue, sw: 3 });
      if (m.label) P.t(x, ly - 18 - (m.up || 0), m.label, { size: 14, b: true, fill: m.color || C.blue });
    });
    if (o.note) P.t(14, ly + 54, o.note, { a: 'start', size: 14, fill: C.mute });
    return P.done(o.label || o.title || 'number line');
  }
  // Double number line with equally spaced, ordered columns: cols = [{ top, bot, hi }]
  function dnl(topName, botName, cols, title) {
    const P = Pic(); let y = 8;
    if (title) { P.t(14, y + 16, title, { a: 'start', size: 15, b: true, fill: C.mute }); y += 34; }
    const lw = Math.max(tw(topName, 15, true), tw(botName, 15, true)) + 22, gap = Math.max(96, ...cols.map((c) => Math.max(tw(c.top, 15, true), tw(c.bot, 15, true)) + 26));
    const x0 = 14 + lw + 20, ty = y + 34, by = y + 98, x1 = x0 + gap * (cols.length - 1);
    P.t(14, ty + 5, topName, { a: 'start', size: 15, b: true }); P.t(14, by + 5, botName, { a: 'start', size: 15, b: true });
    P.line(x0 - 10, ty, x1 + 16, ty, { sw: 2 }); P.line(x0 - 10, by, x1 + 16, by, { sw: 2 });
    cols.forEach((c, i) => {
      const x = x0 + gap * i, col = c.hi === 'ans' ? C.grn : c.hi ? C.org : C.ink;
      P.line(x, ty - 8, x, ty + 8, { sw: 2 }); P.line(x, by - 8, x, by + 8, { sw: 2 });
      if (c.hi) P.line(x, ty + 12, x, by - 12, { stroke: col, sw: 1.5, dash: true });
      P.t(x, ty - 14, c.top, { size: 15, b: !!c.hi, fill: col }); P.t(x, by + 26, c.bot, { size: 15, b: !!c.hi, fill: col });
    });
    return P.done(title || 'double number line');
  }
  // Grid of cells (area model for counting outcomes). shade(r, c) -> colour or null
  function cellGrid(rowsL, colsL, shade, o = {}) {
    const P = Pic(); const cs = o.cell || 34; let y = 8;
    if (o.title) { P.t(14, y + 16, o.title, { a: 'start', size: 15, b: true, fill: C.mute }); y += 30; }
    const lw = o.rowHead ? Math.max(...rowsL.map((s) => tw(s, 14))) + 16 : 0; const x0 = 14 + lw, y0 = y + (o.colHead ? 24 : 0);
    if (o.colHead) colsL.forEach((s, j) => P.t(x0 + j * cs + cs / 2, y0 - 8, s, { size: 14, b: true }));
    rowsL.forEach((s, i) => {
      if (o.rowHead) P.t(x0 - 8, y0 + i * cs + cs / 2 + 5, s, { a: 'end', size: 14, b: true });
      colsL.forEach((_, j) => { const f = shade(i, j); P.rect(x0 + j * cs, y0 + i * cs, cs, cs, { fill: f || '#fff', stroke: C.gray, sw: 1, rx: 0 }); });
    });
    let yy = y0 + rowsL.length * cs + 22;
    (o.notes || []).forEach((n) => { P.t(14, yy, n, { a: 'start', size: 14, fill: C.mute, b: true }); yy += 22; });
    return P.done(o.label || o.title || 'outcome grid');
  }
  // Coloured key rows under a picture
  function keyRows(P, x, y, list) { list.forEach((k, i) => P.key(x, y + i * 22, k[0], k[1])); return y + list.length * 22; }

  // ============================ ETHAN · GRADE 5 ============================
  // Mixed number minus a smaller mixed number or fraction, unlike denominators (one subtraction, friendly LCD).
  add5('MA.5.FR.2.1', (r) => {
    const [dA, dB] = r.pick([[2, 4], [4, 2], [2, 6], [6, 2], [3, 6], [6, 3], [4, 8], [8, 4], [3, 4], [4, 3], [2, 3], [3, 2], [2, 8], [8, 2], [4, 6], [6, 4], [6, 8], [8, 6], [3, 12], [12, 3], [4, 12], [12, 4]]);
    const L = lcm(dA, dB);
    const cp = (d) => { let v; do { v = r.int(1, d - 1); } while (gcd(v, d) !== 1); return v; };
    const w = r.int(4, 8), p = cp(dA), uW = r.int(0, 2), q = cp(dB);
    const S = frac(w * dA + p, dA), U = frac(uW * dB + q, dB), left = fsub(S, U); const who = nm(r);
    const thing = r.pick([['yards of ribbon', 'a craft project'], ['feet of rope', 'a swing'], ['pounds of clay', 'a bowl']]);
    const unit = thing[0].split(' ')[0], one = { feet: 'foot', yards: 'yard', pounds: 'pound' }[unit];
    const Utxt = uW ? mixTxt(uW, q, dB) : `${q}/${dB}`;
    const sF = p * L / dA, uF = q * L / dB, regroup = sF < uF;
    const sub = regroup
      ? `The ${sF}/${L} we start with is smaller than the ${uF}/${L} we need to take away, so trade 1 whole for ${L}/${L}: ${mixTxt(w, sF, L)} becomes ${mixTxt(w - 1, sF + L, L)}. Now subtract: ${sF + L}/${L} − ${uF}/${L} = ${sF + L - uF}/${L}, and ${w - 1} − ${uW} = ${w - 1 - uW}.`
      : `Subtract the fractions, then the whole numbers: ${sF}/${L} − ${uF}/${L} = ${sF - uF}/${L}, and ${w} − ${uW} = ${w - uW}.`;
    return { type: 'num', answer: left, prompt: `${who} has ${mixTxt(w, p, dA)} ${thing[0]}. ${who} uses ${Utxt} ${uW === 0 ? one : unit} for ${thing[1]}. How many ${thing[0]} are left? Write your answer as a fraction or mixed number in simplest form.`,
      reteach: [`**The plan:** ${who} started with ${mixTxt(w, p, dA)} ${thing[0]} and used ${Utxt}. "Left" means subtract: ${mixTxt(w, p, dA)} − ${Utxt}.`,
        `**Step 1: Make the pieces the same size.** We can only subtract fractions when the pieces are the same size. ${L} is the smallest number that ${dA} and ${dB} both divide into evenly, so we use ${L}ths.`,
        `**Step 2: Rename each fraction in ${L}ths.** Multiply the top and bottom by the same number: ${p}/${dA} = ${sF}/${L} and ${q}/${dB} = ${uF}/${L}. So we have ${mixTxt(w, sF, L)} − ${uW ? mixTxt(uW, uF, L) : `${uF}/${L}`}.`,
        `**Step 3: Subtract.** ${sub}`,
        `**Step 4: Simplify.** ${fx(left)} ${thing[0]} are left. Check: ${fx(left)} + ${Utxt} = ${fx(S)}, the amount ${who} started with.`],
      reteachSvg: fbars([{ label: `Start: ${fx(S)}`, f: S, d: L, fill: C.lb }, { label: `Used: ${Utxt}`, f: U, d: L, fill: C.lo, stroke: C.org }, { label: `Left: ${fx(left)}`, f: left, d: L, fill: C.lg, stroke: C.grn }],
        { title: `Every whole is cut into ${L} equal pieces (${L}ths)`, note: `Each bar box is 1 whole ${one}. Shaded pieces show the amount.` }) };
  });
  // Multiply a fraction by a mixed number in context, then subtract.
  add5('MA.5.AR.1.2', (r) => {
    const per = r.pick([frac(2, 3), frac(3, 4), frac(5, 6), frac(3, 8), frac(5, 8), frac(1, 2)]);
    const bt = r.pick([[1, 1, 2], [2, 1, 2], [3, 1, 2], [2, 1, 4], [1, 3, 4], [2, 2, 3]]); const B = frac(bt[0] * bt[2] + bt[1], bt[2]);
    const have = r.pick([frac(1, 4), frac(1, 3), frac(1, 2)]); const need = fmul(per, B); const buy = fsub(need, have); const who = nm(r);
    const item = r.pick(['sugar', 'flour', 'milk', 'oats']); const M = mixTxt(bt[0], bt[1], bt[2]); const L2 = lcm(need.d, have.d);
    return { type: 'num', answer: buy, prompt: `A recipe needs ${fi(per)} measuring cup of ${item} for one batch. ${who} wants to make ${M} batches and already has ${fi(have)} measuring cup of ${item}. How many more measuring cups of ${item} does ${who} need? (fraction or mixed number)`,
      reteach: [`**The plan:** First find how much ${item} ALL the batches need. Then take away the ${item} ${who} already has.`,
        `**Step 1: Choose the operation.** Each batch needs ${fi(per)} cup, and ${who} makes ${M} batches. When the same amount repeats, we multiply: ${fi(per)} × ${M}.`,
        `**Step 2: Turn the mixed number into a fraction.** ${M} means ${bt[0]} whole${bt[0] > 1 ? 's' : ''} and ${bt[1]}/${bt[2]}. Each whole is ${bt[2]}/${bt[2]}, so ${bt[0]} whole${bt[0] > 1 ? 's are' : ' is'} ${bt[0] * bt[2]}/${bt[2]}. Add the ${bt[1]}/${bt[2]}: ${M} = ${fimp(B)}.`,
        `**Step 3: Multiply.** Multiply the tops, then the bottoms: ${fi(per)} × ${fimp(B)} = ${per.n * B.n}/${per.d * B.d}${fimp(need) === per.n * B.n + '/' + per.d * B.d ? '' : ' = ' + fx(need)}. That is how much ${item} all the batches need.`,
        `**Step 4: Subtract what ${who} already has.** Use ${L2}ths for both: ${fx(need)} = ${need.n * L2 / need.d}/${L2} and ${fi(have)} = ${have.n * L2 / have.d}/${L2}. ${need.n * L2 / need.d}/${L2} − ${have.n * L2 / have.d}/${L2} = ${buy.n * L2 / buy.d}/${L2} = ${fx(buy)}.`,
        `**Answer:** ${who} needs ${fx(buy)} more measuring cup${num(buy) > 1 ? 's' : ''} of ${item}.`],
      reteachSvg: fbars([{ label: `1 batch: ${fi(per)}`, f: per, d: per.d, fill: C.lp, stroke: C.pur }, { label: `${M} batches: ${fx(need)}`, f: need, d: L2, fill: C.lb }, { label: `Has: ${fi(have)}`, f: have, d: L2, fill: C.lo, stroke: C.org }, { label: `Still needs: ${fx(buy)}`, f: buy, d: L2, fill: C.lg, stroke: C.grn }],
        { title: `Each box = 1 measuring cup of ${item}` }) };
  });
  // Area of a rectangle with mixed-number side lengths (one multiplication).
  add5('MA.5.FR.2.2', (r) => {
    const [d1, d2] = r.pick([[2, 2], [2, 3], [3, 2], [2, 4], [4, 2], [3, 4], [4, 3], [4, 4], [2, 6], [6, 2], [3, 3]]);
    let a = frac(r.int(2, 4) * d1 + r.int(1, d1 - 1), d1), b = frac(r.int(1, 3) * d2 + r.int(1, d2 - 1), d2); if (a.n / a.d < b.n / b.d) [a, b] = [b, a];
    const area = fmul(a, b); const who = nm(r);
    const P = Pic(); const lab = `${fx(b)} ft`; const x0 = 24 + tw(lab, 15, true), W = 340, H = Math.round(Math.max(120, Math.min(230, W * num(b) / num(a))));
    P.t(x0 + W / 2, 24, `${fx(a)} ft long`, { size: 15, b: true });
    P.rect(x0, 36, W, H, { fill: C.lg, stroke: C.line, sw: 2.5, rx: 0 }); P.t(x0 - 8, 36 + H / 2 + 5, lab, { a: 'end', size: 15, b: true });
    P.t(x0 + W / 2, 36 + H / 2 + 5, `Area = ${fx(a)} × ${fx(b)}`, { size: 16, b: true, fill: C.grn });
    P.t(14, 36 + H + 30, `Area = ${fimp(a)} × ${fimp(b)} = ${a.n * b.n}/${a.d * b.d} = ${fx(area)} square feet`, { a: 'start', size: 14, b: true, fill: C.mute });
    const aw = Math.floor(a.n / a.d), bw = Math.floor(b.n / b.d);
    return { type: 'num', answer: area, formula: 'Area of a rectangle: A = l × w', prompt: `${who}'s garden is a rectangle ${fx(a)} feet long and ${fx(b)} feet wide. What is the area of the garden in square feet? (fraction or mixed number)`,
      reteach: [`**Picture it:** area of a rectangle = length × width, so multiply the two sides: ${fx(a)} × ${fx(b)}.` ,
        `**Step 1: Change the mixed numbers to fractions.** ${fx(a)} = (${aw} × ${a.d} + ${a.n - aw * a.d})/${a.d} = ${fimp(a)}, and ${fx(b)} = (${bw} × ${b.d} + ${b.n - bw * b.d})/${b.d} = ${fimp(b)}.`,
        `**Step 2: Multiply the tops and the bottoms.** ${fimp(a)} × ${fimp(b)} = ${a.n * b.n}/${a.d * b.d}.`,
        `**Step 3: Simplify.** ${a.n * b.n}/${a.d * b.d} = ${fx(area)}. **Answer:** ${fx(area)} square feet. Check: it should be a little more than ${aw} × ${bw} = ${aw * bw}, and it is.`],
      reteachSvg: P.done('garden area model') };
  });
  // Whole ÷ unit fraction, then subtract (interpret the quotient).
  add5('MA.5.AR.1.3', (r) => {
    const g = r.int(2, 5), k = r.pick([2, 3, 4, 5, 6]), total = g * k, p = r.int(Math.max(2, total - 12), total - 1); const who = nm(r);
    const P = Pic(); const uw = Math.min(110, 520 / g - 12); P.t(14, 22, `${g} gallons, each cut into ${k} bottles of 1/${k} gallon`, { a: 'start', size: 15, b: true, fill: C.mute });
    for (let i = 0; i < g; i++) { const x = 14 + i * (uw + 12); for (let j = 0; j < k; j++) { const n = i * k + j; P.rect(x + j * uw / k, 36, uw / k, 44, { fill: n < p ? C.lo : C.lb, stroke: C.gray, sw: 1, rx: 0 }); } P.rect(x, 36, uw, 44, { stroke: C.line, sw: 2.5, rx: 2 }); P.t(x + uw / 2, 100, `gallon ${i + 1}`, { size: 13 }); }
    keyRows(P, 14, 128, [[C.lo, `given to players: ${p} bottles`], [C.lb, `still full: ${total} − ${p} = ${total - p} bottles`]]);
    return { type: 'num', answer: total - p, prompt: `Coach ${who} has ${g} gallons of water. The coach pours all of it into bottles that each hold 1/${k} gallon. After the coach gives one full bottle to each of ${p} players, how many full bottles are left?`,
      reteach: [`**Think about just 1 gallon first.** Each bottle holds 1/${k} gallon, so it takes ${k} bottles to hold 1 whole gallon.`,
        `**Step 1: How many bottles in all?** ${g} gallons is ${g} groups of ${k} bottles: ${g} × ${k} = ${total} bottles. (This is the same as ${g} ÷ 1/${k}, which asks "how many 1/${k}s fit into ${g}?")`,
        `**Step 2: Take away the bottles that were given out.** Each of the ${p} players gets 1 bottle, so ${p} bottles are gone: ${total} − ${p} = ${total - p}.`,
        `**Answer:** ${total - p} full bottles are left.`],
      reteachSvg: P.done('bottles diagram') };
  });
  // Unit fraction ÷ whole number in context (share a part equally).
  add5('MA.5.FR.2.4', (r) => {
    const d = r.pick([2, 3, 4, 5, 6]), k = r.int(2, 4); const who = nm(r);
    const food = r.pick([['a pan of lasagna', 'pan'], ['a pizza', 'pizza'], ['a cake', 'cake'], ['a pan of brownies', 'pan']]);
    const P = Pic(); const W = 440, x0 = 120, y = 44;
    P.t(14, 24, `The whole ${food[1]} cut into ${d * k} equal pieces`, { a: 'start', size: 15, b: true, fill: C.mute });
    for (let i = 0; i < d * k; i++) P.rect(x0 + i * W / (d * k), y, W / (d * k), 46, { fill: i < k ? (i === 0 ? C.lg : C.lb) : '#fff', stroke: 'none', rx: 0, sw: 0 });
    for (let i = 1; i < d * k; i++) P.line(x0 + i * W / (d * k), y, x0 + i * W / (d * k), y + 46, { stroke: i % k ? C.gray : C.line, sw: i % k ? 1 : 2.5 });
    P.rect(x0, y, W, 46, { stroke: C.line, sw: 2.5, rx: 2 });
    P.t(14, y + 68, `Shaded: 1/${d} of the ${food[1]}, shared by ${k} → each gets 1 of the ${d * k} pieces = 1/${d * k}`, { a: 'start', size: 14, b: true, fill: C.blue });
    keyRows(P, 14, y + 96, [[C.lg, `one person's share: 1/${d * k} of the ${food[1]}`], [C.lb, `the rest of the 1/${d}`]]);
    return { type: 'num', answer: frac(1, d * k), prompt: `${who}'s family has 1/${d} of ${food[0]} left and shares it equally among ${k} people. What fraction of the whole ${food[1]} does each person get?`,
      reteach: [`**Picture the ${food[1]}.** The family has 1/${d} of it. Sharing that piece equally among ${k} people means dividing: 1/${d} ÷ ${k}.`,
        `**Step 1: Think about cutting.** If the whole ${food[1]} were cut into ${d} equal parts, and each of those parts were cut into ${k} smaller pieces, the ${food[1]} would have ${d} × ${k} = ${d * k} equal pieces.`,
        `**Step 2: Each person gets 1 of those pieces.** So each person gets 1/${d * k} of the whole ${food[1]}. (Dividing by ${k} is the same as multiplying by 1/${k}: 1/${d} × 1/${k} = 1/${d * k}.)`,
        `**Answer:** each person gets 1/${d * k} of the whole ${food[1]}. It makes sense that the share is smaller than 1/${d}, because the piece was shared.`],
      reteachSvg: P.done('sharing a fraction of a pan') };
  });
  // Whole number ÷ unit fraction, then subtract (interpret the quotient).
  add5('MA.5.FR.2.4', (r) => {
    const W0 = r.int(2, 4), k = r.pick([2, 3, 4]), total = W0 * k, sold = r.int(1, total - 2); const left = total - sold; const who = nm(r);
    const P = Pic(); const uw = Math.min(110, 520 / W0 - 12);
    P.t(14, 22, `${W0} ${W0 === 1 ? 'pound' : 'pounds'} of dough, each pound makes ${k} rolls (1/${k} pound each)`, { a: 'start', size: 15, b: true, fill: C.mute });
    for (let i = 0; i < W0; i++) { const x = 14 + i * (uw + 12); for (let j = 0; j < k; j++) { const n = i * k + j; P.rect(x + j * uw / k, 36, uw / k, 44, { fill: n < sold ? C.lo : C.lb, stroke: C.gray, sw: 1, rx: 0 }); } P.rect(x, 36, uw, 44, { stroke: C.line, sw: 2.5, rx: 2 }); P.t(x + uw / 2, 100, `pound ${i + 1}`, { size: 13 }); }
    keyRows(P, 14, 128, [[C.lo, `sold: ${sold} rolls`], [C.lb, `left: ${total} − ${sold} = ${left} rolls`]]);
    return { type: 'num', answer: left, prompt: `Baker ${who} has ${W0} pounds of dough and uses 1/${k} pound of dough for each roll. After baking, ${who} sells ${sold} of the rolls. How many rolls are left?`,
      reteach: [`**Think about just 1 pound first.** Each roll uses 1/${k} pound of dough, so 1 pound of dough makes ${k} rolls.`,
        `**Step 1: How many rolls in all?** ${W0} pounds is ${W0} groups of ${k} rolls: ${W0} × ${k} = ${total} rolls. (This is the same as ${W0} ÷ 1/${k}, which asks "how many 1/${k}s fit into ${W0}?")`,
        `**Step 2: Take away the rolls that were sold.** ${total} − ${sold} = ${left}.`,
        `**Answer:** ${left} rolls are left.`],
      reteachSvg: P.done('dough rolls diagram') };
  });
  // Decimal × decimal plus a second purchase, then change from a bill.
  add5('MA.5.M.2.1', (r) => {
    const lbQ = r.pick([6, 10, 5, 11, 14, 3, 9]); const price = 4 * r.int(49, 124); // cents, multiple of 4
    const cost1 = lbQ * price / 4, n2 = r.int(2, 4), p2 = r.int(105, 399), cost2 = n2 * p2, tot = cost1 + cost2;
    const bill = tot < 2000 ? 2000 : tot < 5000 ? 5000 : 10000; const who = nm(r), lb = trim(lbQ / 4);
    const food = r.pick([['grapes', 'boxes of crackers'], ['shrimp', 'loaves of bread'], ['apples', 'jars of honey']]);
    const dp = (lb.split('.')[1] || '').length, lbInt = Math.round((lbQ / 4) * Math.pow(10, dp)), prod = lbInt * price, totDp = dp + 2;
    const P = Pic(); const W = 480, x0 = 14; P.t(x0, 22, `The $${bill / 100}.00 bill`, { a: 'start', size: 15, b: true });
    P.rect(x0, 32, W, 30, { fill: C.lgray, stroke: C.line, sw: 2, rx: 2 });
    const w1 = W * cost1 / bill, w2 = W * cost2 / bill;
    P.rect(x0, 74, w1, 30, { fill: C.lb, stroke: C.blue, rx: 0 }); P.rect(x0 + w1, 74, w2, 30, { fill: C.lp, stroke: C.pur, rx: 0 }); P.rect(x0 + w1 + w2, 74, W - w1 - w2, 30, { fill: C.lg, stroke: C.grn, rx: 0, dash: true });
    keyRows(P, x0, 130, [[C.lb, `${food[0]}: $${c2(cost1)}`], [C.lp, `${food[1]}: $${c2(cost2)}`], [C.lg, `change: $${c2(bill - tot)}`]]);
    return { type: 'num', answer: c2(bill - tot), tol: 0.005, prompt: `${who} buys ${lb} pounds of ${food[0]} at $${c2(price)} per pound and ${n2} ${food[1]} at $${c2(p2)} each. ${who} pays with a $${bill / 100} bill. How much change should ${who} get? (dollars and cents)`,
      reteach: [`**The plan:** find what each thing costs, add them up, and then see how much of the $${bill / 100} bill is left. That leftover money is the change.`,
        `**Step 1: Cost of the ${food[0]}.** ${lb} pounds at $${c2(price)} per pound means ${lb} × ${c2(price)}. Multiply as if there were no decimal points: ${lbInt} × ${price} = ${commas(prod)}. The two numbers have ${totDp} digits after their decimal points in all, so the answer needs ${totDp} too: ${(prod / Math.pow(10, totDp)).toFixed(totDp)} → $${c2(cost1)}.`,
        `**Step 2: Cost of the ${food[1]}.** ${n2} × $${c2(p2)} = $${c2(cost2)}.`,
        `**Step 3: Total cost.** Line up the decimal points and add: $${c2(cost1)} + $${c2(cost2)} = $${c2(tot)}.`,
        `**Step 4: The change.** Change is the part of the bill that was not spent: $${(bill / 100).toFixed(2)} − $${c2(tot)} = $${c2(bill - tot)}.`,
        `**Answer:** $${c2(bill - tot)}. Check: $${c2(tot)} + $${c2(bill - tot)} = $${(bill / 100).toFixed(2)}.`],
      reteachSvg: P.done('money bar') };
  });
  // Multi-step decimal add/subtract with mixed place values.
  add5('MA.5.NSO.2.3', (r) => {
    const a = r.int(215, 689), b = r.int(21, 69) * 10, c = r.int(105, 395), goal = (Math.ceil((a + b + c) / 100) + r.int(2, 6)) * 100 + 50;
    const done = a + b + c, left = goal - done; const who = nm(r); const f2 = (v) => (v / 100).toFixed(2);
    const P = Pic(); const col = (x, rows, title) => { P.t(x - 150, 22, title, { a: 'start', size: 15, b: true, fill: C.mute }); let y = 52; rows.forEach((rw, i) => { if (rw === '-') { P.line(x - 80, y - 14, x + 4, y - 14, { sw: 2 }); y += 8; return; } P.t(x - 150, y, rw[0], { a: 'start', size: 15 }); P.t(x, y, rw[1], { a: 'end', size: 19, mono: true, b: !!rw[2], fill: rw[2] || C.ink }); y += 30; }); };
    col(184, [['Monday', f2(a)], ['Wednesday', f2(b)], ['Friday', '+ ' + f2(c)], '-', ['ran', f2(done), C.blue]], '1) Add the runs');
    col(424, [['goal', f2(goal)], ['ran', '− ' + f2(done)], '-', ['still to go', f2(left), C.grn]], '2) Subtract');
    return { type: 'num', answer: h2(left), prompt: `${who}'s goal is to run ${h2(goal)} km this week. ${who} runs ${h2(a)} km on Monday, ${h2(b)} km on Wednesday, and ${h2(c)} km on Friday. How many more kilometers does ${who} need to reach the goal?`,
      reteach: [`**The plan:** add up how far ${who} has already run, then find the difference between that and the goal.`,
        `**Step 1: Line up the decimal points.** Tenths must add to tenths and hundredths to hundredths. Write ${h2(b)} as ${f2(b)} — the extra 0 doesn't change its value, it just keeps the columns neat.`,
        `**Step 2: Add the three runs.** ${f2(a)} + ${f2(b)} + ${f2(c)} = ${f2(done)} km so far.`,
        `**Step 3: Subtract from the goal.** "How many more" means find the difference: ${f2(goal)} − ${f2(done)} = ${f2(left)} km. (Write ${h2(goal)} as ${f2(goal)} so the decimal points line up.)`,
        `**Answer:** ${h2(left)} km more. Check: ${f2(done)} + ${f2(left)} = ${f2(goal)}.`],
      reteachSvg: P.done('decimal columns') };
  });
  // Divide by a decimal in context.
  add5('MA.5.NSO.2.4', (r) => {
    const len = r.pick([25, 35, 40, 45, 60, 75, 120, 150]), n = r.int(12, 40), tot = len * n;
    return { type: 'num', answer: n, prompt: `A ${h2(tot)}-meter roll of tape is cut into pieces that are each ${h2(len)} meter long. How many pieces can be cut?`,
      reteach: [`**Which operation?** We want to know how many ${h2(len)}-meter pieces fit into ${h2(tot)} meters. "How many fit into" means divide: ${h2(tot)} ÷ ${h2(len)}.`,
        `**Step 1: Make the divisor a whole number.** Dividing by a decimal is tricky, so multiply BOTH numbers by 100 (move each decimal point 2 places right). It's like measuring in centimeters instead of meters — the number of pieces doesn't change: ${h2(tot)} m = ${commas(tot)} cm and ${h2(len)} m = ${len} cm.`,
        `**Step 2: Divide.** ${commas(tot)} ÷ ${len} = ${n}.`,
        `**Step 3: Check.** ${n} pieces × ${h2(len)} m = ${h2(tot)} m. ✓`, `**Answer:** ${n} pieces.`],
      reteachSvg: groups({ q: n, sizeTxt: `${h2(len)} m`, groupCap: `${n} pieces × ${h2(len)} m = ${h2(tot)} m of tape`, title: `How many ${h2(len)} m pieces fit into ${h2(tot)} m?` }) };
  });
  // 4-digit ÷ 2-digit with the remainder as a fraction, in context.
  add5('MA.5.NSO.2.2', (r) => {
    let N, d; do { N = r.int(1000, 4999); d = r.int(12, 32); } while (N % d === 0);
    const q = Math.floor(N / d), rm = N % d, ans = frac(N, d), est = Math.round(q / 10) * 10;
    return { type: 'num', answer: ans, prompt: `A farm packs ${commas(N)} pounds of oranges equally into ${d} crates. How many pounds go in each crate? Write any remainder as a fraction (like 5 3/8).`,
      reteach: [`**Which operation?** "Equally into ${d} crates" means we share, so we divide: ${commas(N)} ÷ ${d}.`,
        `**Step 1: Estimate first.** ${d} × ${est} = ${commas(d * est)}, which is close to ${commas(N)}, so each crate gets about ${est} pounds.`,
        `**Step 2: Divide.** ${d} × ${q} = ${commas(d * q)}. That uses up ${commas(d * q)} pounds, and ${commas(N)} − ${commas(d * q)} = ${rm} pounds are left over. So ${commas(N)} ÷ ${d} = ${q} remainder ${rm}.`,
        `**Step 3: What does the remainder mean here?** The ${rm} extra pounds of oranges still have to be shared by all ${d} crates. Splitting ${rm} pounds into ${d} equal parts gives each crate ${rm}/${d}${gcd(rm, d) > 1 ? ' = ' + fimp(frac(rm, d)) : ''} of a pound more.`,
        `**Answer:** ${fx(ans)} pounds in each crate.`],
      reteachSvg: groups({ q: d, sizeTxt: `${q} lb`, remTxt: `${rm} lb`, groupCap: `${d} crates get ${q} lb each (${commas(d * q)} lb)`, remCap: `${rm} lb left → share it: ${rm}/${d} lb more per crate`, title: `${commas(N)} lb shared by ${d} crates` }) };
  });
  // Multi-step whole-number multiplication.
  add5('MA.5.NSO.2.1', (r) => {
    const R = r.int(18, 42), S = r.pick([24, 25, 26, 27, 28, 29, 31, 32, 33, 34, 35, 36]), N = r.int(2, 4), E = r.int(12, 75), per = R * S - E; const St = Math.floor(S / 10) * 10, So = S % 10;
    return { type: 'num', answer: N * per, prompt: `An auditorium has ${R} rows with ${S} seats in each row. The school puts on ${N} shows, and at every show ${E} seats are empty. How many tickets were used ${N === 2 ? 'in both shows' : 'in all ' + N + ' shows'}?`,
      reteach: [`**The plan:** find the seats in the auditorium, take away the empty ones to get tickets for ONE show, then multiply by the number of shows.`,
        `**Step 1: Seats in the auditorium.** ${R} rows with ${S} seats in each row is ${R} × ${S}. Break ${S} into ${St} + ${So}: ${R} × ${St} = ${commas(R * St)} and ${R} × ${So} = ${R * So}. Add: ${commas(R * St)} + ${R * So} = ${commas(R * S)} seats.`,
        `**Step 2: Tickets at one show.** ${E} seats are empty, so those people didn't use tickets: ${commas(R * S)} − ${E} = ${commas(per)}.`,
        `**Step 3: ${N === 2 ? 'Both' : 'All ' + N} shows.** Each show uses ${commas(per)} tickets: ${commas(per)} × ${N} = ${commas(N * per)}.`, `**Answer:** ${commas(N * per)} tickets.`],
      reteachSvg: ladder([`${commas(R * S)} seats`, [`− ${E}`, 'empty seats'], `${commas(per)} tickets per show`, [`× ${N}`, `${N} shows`], `${commas(N * per)} tickets`], `${R} rows × ${S} seats = ${commas(R * S)} seats`) };
  });
  // Interpret the remainder in a story.
  add5('MA.5.AR.1.1', (r) => {
    let s, a, cap; do { s = r.int(280, 640); a = r.int(14, 38); cap = r.pick([44, 48, 52, 56]); } while ((s + a) % cap === 0);
    const tot = s + a, buses = Math.ceil(tot / cap), q = Math.floor(tot / cap), rem = tot - q * cap;
    return { type: 'num', answer: buses, prompt: `${s} students and ${a} adults are going on a field trip. Each bus holds ${cap} people. What is the fewest number of buses needed so everyone gets a seat?`,
      reteach: [`**Step 1: Count everyone who needs a seat.** ${s} students + ${a} adults = ${tot} people.`,
        `**Step 2: Divide to see how many full buses that makes.** ${tot} ÷ ${cap} = ${q} remainder ${rem}.`,
        `**Step 3: What does the remainder mean?** ${q} buses hold ${q} × ${cap} = ${q * cap} people. That leaves ${rem} people still standing at school with no seat!`,
        `**Step 4: Decide what to do with them.** Nobody can be left behind, so ${rem === 1 ? 'that 1 person needs' : 'those ' + rem + ' people need'} 1 more bus, even though it won't be full: ${q} + 1 = ${buses} buses.`,
        `**Answer:** ${buses} buses.`],
      reteachSvg: groups({ q, sizeTxt: `${cap} people`, remTxt: `${rem} people`, remColor: 'red', groupCap: `${q} full buses carry ${q * cap} people`, remCap: `${rem} people still need a seat → 1 more bus → ${buses} buses`, title: `${tot} people, ${cap} seats on each bus` }) };
  });
  // Order of operations with parentheses AND brackets.
  add5('MA.5.AR.2.2', (r) => {
    const c = r.int(2, 6), d = r.int(1, 5), e = r.int(2, 4), f = r.int(2, 5), m = r.int(1, 6), a = r.int(2, 9);
    const inner = (c + d) * e, t = f * m, b = inner + t, val = (a * t) / f; const O = C.org;
    return { type: 'num', answer: val, prompt: `Evaluate:\n${a} × [${b} − (${c} + ${d}) × ${e}] ÷ ${f}`,
      reteach: [`**The rule:** work from the INSIDE out. Do ( ) first, then the rest of [ ], then × and ÷ from left to right. The orange part in the picture is what we work on next.`,
        `**Step 1: Parentheses.** (${c} + ${d}) = ${c + d}. Now we have ${a} × [${b} − ${c + d} × ${e}] ÷ ${f}.`,
        `**Step 2: Inside the brackets, multiply before you subtract.** ${c + d} × ${e} = ${inner}.`,
        `**Step 3: Finish the brackets.** ${b} − ${inner} = ${t}. Now we have ${a} × ${t} ÷ ${f}.`,
        `**Step 4: Multiply and divide from left to right.** ${a} × ${t} = ${a * t}, then ${a * t} ÷ ${f} = ${val}.`, `**Answer:** ${val}.`],
      reteachSvg: exprSteps([{ parts: [[`${a} × [${b} − `], [`(${c} + ${d})`, O, true], [` × ${e}] ÷ ${f}`]], note: 'parentheses first' },
        { parts: [[`${a} × [${b} − `], [`${c + d} × ${e}`, O, true], [`] ÷ ${f}`]], note: 'in the brackets: × before −' },
        { parts: [[`${a} × [`], [`${b} − ${inner}`, O, true], [`] ÷ ${f}`]], note: 'finish the brackets' },
        { parts: [[`${a} × ${t}`, O, true], [` ÷ ${f}`]], note: '× and ÷ from left to right' },
        { parts: [[`${a * t} ÷ ${f}`, O, true]], note: 'last step' }, { parts: [[`= ${val}`, C.grn, true]] }], 'Inside out, one step at a time') };
  });
  add5('MA.5.AR.2.2', (r) => {
    const a = r.int(2, 6), b = r.int(2, 6), c = r.int(2, 4), dd = r.int(1, (a + b) * c - 1), e0 = (a + b) * c - dd; const g = r.pick([2, 3, 4, 5].filter((x) => e0 % x === 0).concat([1]));
    const e = g === 1 ? e0 : g; const q = e0 / e, f = r.int(3, 15), val = q + f; const O = C.org;
    return { type: 'num', answer: val, prompt: `Evaluate:\n[(${a} + ${b}) × ${c} − ${dd}] ÷ ${e} + ${f}`,
      reteach: [`**The rule:** work from the INSIDE out — ( ) first, then the rest of [ ], then ÷ before +. The orange part in the picture is what we work on next.`,
        `**Step 1: Parentheses.** ${a} + ${b} = ${a + b}. Now we have [${a + b} × ${c} − ${dd}] ÷ ${e} + ${f}.`,
        `**Step 2: Inside the brackets, multiply first.** ${a + b} × ${c} = ${(a + b) * c}.`,
        `**Step 3: Finish the brackets.** ${(a + b) * c} − ${dd} = ${e0}. Now we have ${e0} ÷ ${e} + ${f}.`,
        `**Step 4: Divide before you add.** ${e0} ÷ ${e} = ${q}.`, `**Step 5: Add.** ${q} + ${f} = ${val}. **Answer:** ${val}.`],
      reteachSvg: exprSteps([{ parts: [['['], [`(${a} + ${b})`, O, true], [` × ${c} − ${dd}] ÷ ${e} + ${f}`]], note: 'parentheses first' },
        { parts: [['['], [`${a + b} × ${c}`, O, true], [` − ${dd}] ÷ ${e} + ${f}`]], note: 'in the brackets: × before −' },
        { parts: [['['], [`${(a + b) * c} − ${dd}`, O, true], [`] ÷ ${e} + ${f}`]], note: 'finish the brackets' },
        { parts: [[`${e0} ÷ ${e}`, O, true], [` + ${f}`]], note: '÷ before +' },
        { parts: [[`${q} + ${f}`, O, true]], note: 'last step' }, { parts: [[`= ${val}`, C.grn, true]] }], 'Inside out, one step at a time') };
  });
  // Write a multi-step expression with grouping symbols.
  add5('MA.5.AR.2.1', (r) => {
    const p = r.int(2, 6), k = r.int(4, 12), sgl = r.int(1, 9), fr = r.int(2, 6), who = nm(r);
    const ok = `(${p} × ${k} + ${sgl}) ÷ ${fr}`;
    const P = Pic(), W = 480, x0 = 14, tot = p * k + sgl, wp = W * p * k / tot;
    P.t(x0, 22, `All of ${who}'s cards`, { a: 'start', size: 15, b: true, fill: C.mute });
    P.rect(x0, 32, wp, 36, { fill: C.lb, stroke: C.blue, rx: 0 }); P.rect(x0 + wp, 32, W - wp, 36, { fill: C.lp, stroke: C.pur, rx: 0 });
    P.t(x0 + wp / 2, 56, `${p} × ${k} in packs`, { size: 14, b: true }); P.t(x0, 92, `+ ${sgl} singles (purple) = the WHOLE total → needs ( )`, { a: 'start', size: 14, b: true, fill: C.pur });
    for (let i = 0; i < fr; i++) P.rect(x0 + i * W / fr, 108, W / fr, 36, { fill: i === 0 ? C.lg : '#fff', stroke: C.grn, rx: 0 });
    P.t(x0, 168, `÷ ${fr}: the whole bar is split into ${fr} equal shares, one per friend`, { a: 'start', size: 14, b: true, fill: C.grn });
    return { type: 'mc', answer: ok, choices: mc(ok, [`${p} × ${k} + ${sgl} ÷ ${fr}`, `${p} × (${k} + ${sgl}) ÷ ${fr}`, `(${p} × ${k} + ${sgl}) × ${fr}`], r),
      prompt: `${who} has ${p} packs of ${k} trading cards and ${sgl} single cards. ${who} shares ALL the cards equally among ${fr} friends. Which expression shows how many cards each friend gets?`,
      reteach: [`**Step 1: Cards in the packs.** ${p} packs with ${k} cards in each is ${p} × ${k}.`,
        `**Step 2: Add the single cards.** All of the cards together: ${p} × ${k} + ${sgl}.`,
        `**Step 3: Share ALL of them.** Sharing equally among ${fr} friends means divide by ${fr}. But the WHOLE total must be divided, not just the ${sgl} singles. Without parentheses, the order-of-operations rule would divide only the ${sgl} first.`,
        `**Step 4: Group the total with parentheses, then divide.** (${p} × ${k} + ${sgl}) ÷ ${fr}.`] , reteachSvg: P.done('cards tape diagram') };
  });
  // Composite rectangular prisms.
  add5('MA.5.GR.3.3', (r) => {
    const w = r.int(2, 6), l1 = r.int(3, 8), h1 = r.int(2, 5), l2 = r.int(2, 6), h2v = h1 + r.int(2, 5), v1 = l1 * w * h1, v2 = l2 * w * h2v;
    const P = Pic(); const s = Math.min(34, 360 / (l1 + l2), 200 / h2v), x0 = 80, base = 30 + h2v * s;
    P.rect(x0, base - h1 * s, l1 * s, h1 * s, { fill: C.lb, stroke: C.blue, sw: 2.5, rx: 0 }); P.rect(x0 + l1 * s, base - h2v * s, l2 * s, h2v * s, { fill: C.lp, stroke: C.pur, sw: 2.5, rx: 0 });
    P.line(x0 + l1 * s, base - h1 * s, x0 + l1 * s, base, { stroke: C.org, sw: 3, dash: true });
    P.t(x0 + l1 * s / 2, base - h1 * s / 2 + 6, 'A', { size: 18, b: true, fill: C.blue }); P.t(x0 + l1 * s + l2 * s / 2, base - h2v * s / 2 + 6, 'B', { size: 18, b: true, fill: C.pur });
    P.t(x0 + l1 * s / 2, base + 20, `${l1} ft`, { size: 14, b: true }); P.t(x0 + l1 * s + l2 * s / 2, base + 20, `${l2} ft`, { size: 14, b: true });
    P.t(x0 - 8, base - h1 * s / 2 + 5, `${h1} ft`, { a: 'end', size: 14, b: true }); P.t(x0 + (l1 + l2) * s + 8, base - h2v * s / 2 + 5, `${h2v} ft`, { a: 'start', size: 14, b: true });
    let y = base + 46; P.t(14, y, `Front view. Both prisms are ${w} ft wide (front to back).`, { a: 'start', size: 14, fill: C.mute }); y += 24;
    P.t(14, y, `A: ${l1} × ${w} × ${h1} = ${v1} cu ft`, { a: 'start', size: 15, b: true, fill: C.blue }); y += 22; P.t(14, y, `B: ${l2} × ${w} × ${h2v} = ${v2} cu ft`, { a: 'start', size: 15, b: true, fill: C.pur }); y += 22;
    P.t(14, y, `Total: ${v1} + ${v2} = ${v1 + v2} cu ft`, { a: 'start', size: 15, b: true, fill: C.grn });
    return { type: 'num', answer: v1 + v2, formula: 'Volume of a rectangular prism: V = l × w × h  (Total V = V₁ + V₂)', prompt: `A stage is built from two rectangular prisms joined side by side (they do not overlap). Prism A is ${l1} ft long, ${w} ft wide and ${h1} ft tall. Prism B is ${l2} ft long, ${w} ft wide and ${h2v} ft tall. What is the total volume of the stage in cubic feet?`,
      reteach: [`**Picture it:** the stage is two boxes pushed together. We can't use one formula for the odd shape, but we CAN find the volume of each box and add them.`,
        `**Step 1: Volume of a box.** Volume = length × width × height. It counts how many 1-foot cubes fit inside.`,
        `**Step 2: Prism A.** ${l1} × ${w} = ${l1 * w} cubes on the bottom layer, and there are ${h1} layers: ${l1 * w} × ${h1} = ${v1} cubic feet.`,
        `**Step 3: Prism B.** ${l2} × ${w} = ${l2 * w} cubes on the bottom layer, and ${h2v} layers: ${l2 * w} × ${h2v} = ${v2} cubic feet.`,
        `**Step 4: Add the two parts.** ${v1} + ${v2} = ${v1 + v2}. **Answer:** ${v1 + v2} cubic feet.`],
      reteachSvg: P.done('two prisms split') };
  });
  add5('MA.5.GR.3.3', (r) => {
    const l = r.int(10, 24), w = r.int(6, 14), h = r.int(8, 16), k = r.int(2, h - 2), more = l * w * (h - k);
    const P = Pic(); const s = Math.min(16, 320 / l, 220 / h), x0 = 90, top = 20, W = l * s, Hh = h * s, wl = k * s;
    P.rect(x0, top + Hh - wl, W, wl, { fill: C.lb, stroke: 'none', rx: 0, sw: 0 }); P.rect(x0, top, W, Hh - wl, { fill: C.lo, stroke: 'none', rx: 0, sw: 0 });
    P.line(x0, top + Hh - wl, x0 + W, top + Hh - wl, { stroke: C.blue, sw: 2, dash: true }); P.rect(x0, top, W, Hh, { stroke: C.line, sw: 2.5, rx: 0 });
    P.t(x0 + W + 10, top + (Hh - wl) / 2 + 5, `empty: ${h} − ${k} = ${h - k} in`, { a: 'start', size: 14, b: true, fill: C.org }); P.t(x0 + W + 10, top + Hh - wl / 2 + 5, `water: ${k} in`, { a: 'start', size: 14, b: true, fill: C.blue });
    P.t(x0 - 8, top + Hh / 2 + 5, `${h} in`, { a: 'end', size: 14, b: true }); P.t(x0 + W / 2, top + Hh + 20, `${l} in long`, { size: 14, b: true });
    P.t(14, top + Hh + 46, `Front view. The tank is ${w} in wide (front to back).`, { a: 'start', size: 14, fill: C.mute }); P.t(14, top + Hh + 70, `Empty part = ${l} × ${w} × ${h - k} = ${commas(more)} cu in`, { a: 'start', size: 15, b: true, fill: C.org });
    return { type: 'num', answer: more, formula: 'Volume of a rectangular prism: V = l × w × h', prompt: `A fish tank is ${l} inches long, ${w} inches wide and ${h} inches tall. Water fills it to a height of ${k} inches. How many more cubic inches of water are needed to fill the tank to the top?`,
      reteach: [`**Picture it:** the water fills the bottom of the tank. The EMPTY space above the water is what still needs filling, and that empty space is a box too.`,
        `**Step 1: How tall is the empty part?** The tank is ${h} inches tall and the water is ${k} inches deep: ${h} − ${k} = ${h - k} inches.`,
        `**Step 2: Bottom layer of the empty part.** length × width = ${l} × ${w} = ${l * w} square inches.`,
        `**Step 3: Stack the layers.** ${l * w} × ${h - k} = ${commas(more)} cubic inches.`,
        `**Answer:** ${commas(more)} cubic inches. Check: a full tank holds ${commas(l * w * h)}, the water is ${commas(l * w * k)}, and ${commas(l * w * h)} − ${commas(l * w * k)} = ${commas(more)}.`],
      reteachSvg: P.done('fish tank') };
  });
  // Coordinate plane in context: grid-line distance.
  add5('MA.5.GR.4.2', (r) => {
    const x1 = r.int(0, 4), y1 = r.int(6, 10), y2 = r.int(0, 4), x3 = r.int(6, 10), bl = y1 - y2, br = x3 - x1, mi = r.pick([[1, 'block'], [0.1, 'mile']]);
    const tot = bl + br; const ansv = mi[0] === 1 ? tot : trim(tot / 10); const who = nm(r);
    const P = Pic(); const s = 30, ox = 40, oy = 330, X = (v) => ox + v * s, Y = (v) => oy - v * s;
    for (let i = 0; i <= 10; i++) { P.line(X(i), Y(0), X(i), Y(10), { stroke: '#cbd5e1', sw: 1 }); P.line(X(0), Y(i), X(10), Y(i), { stroke: '#cbd5e1', sw: 1 }); P.t(X(i), oy + 20, String(i), { size: 13 }); P.t(ox - 10, Y(i) + 5, String(i), { a: 'end', size: 13 }); }
    P.line(X(0), Y(0), X(10), Y(0), { sw: 2 }); P.line(X(0), Y(0), X(0), Y(10), { sw: 2 });
    P.arrow(X(x1), Y(y1), X(x1), Y(y2) - 2, { stroke: C.org, sw: 4 }); P.arrow(X(x1), Y(y2), X(x3) - 2, Y(y2), { stroke: C.blue, sw: 4 });
    [[x1, y1, 'S', 'end'], [x1, y2, 'L', 'end'], [x3, y2, 'P', 'start']].forEach((p) => { P.circle(X(p[0]), Y(p[1]), 6, { fill: C.ink, stroke: C.ink }); P.t(X(p[0]) + (p[3] === 'end' ? -10 : 12), Y(p[1]) + (p[3] === 'end' ? -10 : 6), p[2], { size: 16, b: true, a: p[3] }); });
    P.t(X(x1) + 10, Y(y1) + 22, `${bl} units`, { a: 'start', size: 15, b: true, fill: C.org }); P.t((X(x1) + X(x3)) / 2, Y(y2) - 12, `${br} units`, { size: 15, b: true, fill: C.blue });
    let ky = oy + 48; [`S = school (${x1}, ${y1})   L = library (${x1}, ${y2})   P = park (${x3}, ${y2})`, `Walk: ${bl} + ${br} = ${tot} units${mi[0] === 1 ? ' = ' + tot + ' blocks' : ' × 0.1 mile = ' + ansv + ' miles'}`].forEach((t) => { P.t(14, ky, t, { a: 'start', size: 14, b: true, fill: C.mute }); ky += 22; });
    const pSvg = WW.coordGridSvg({
      maxX: 10, maxY: 10,
      title: `Town Map (1 grid unit = ${mi[0] === 1 ? '1 block' : '0.1 mile'})`,
      points: [
        { x: x1, y: y1, label: 'School', color: '#ea580c', pos: y1 >= 9 ? 'se' : 'ne' },
        { x: x1, y: y2, label: 'Library', color: '#2563eb', pos: (x1 >= 2 && y2 >= 1) ? 'sw' : 'ne' },
        { x: x3, y: y2, label: 'Park', color: '#16a34a', pos: x3 >= 8 ? 'nw' : 'ne' }
      ],
      ariaLabel: `Town map coordinate grid showing School at (${x1}, ${y1}), Library at (${x1}, ${y2}), and Park at (${x3}, ${y2})`
    });
    return { type: 'num', answer: mi[0] === 1 ? tot : ansv, promptSvg: pSvg, prompt: `On a town map, the school is at (${x1}, ${y1}), the library is at (${x1}, ${y2}), and the park is at (${x3}, ${y2}). ${who} walks along the grid lines from the school to the library, then from the library to the park. Each grid unit is ${mi[0] === 1 ? '1 block' : '0.1 mile'}. How ${mi[0] === 1 ? 'many blocks' : 'many miles'} long is the whole walk?`,
      reteach: [`**Picture it:** plot the three places on the grid (see the picture). Walking along grid lines means going straight up/down or straight left/right, never slanted.`,
        `**Step 1: School to library.** Both points have the same x-coordinate (${x1}), so this part of the walk goes straight down. Count the units by subtracting the y-coordinates: ${y1} − ${y2} = ${bl} units.`,
        `**Step 2: Library to park.** Both points have the same y-coordinate (${y2}), so this part goes straight across. Subtract the x-coordinates: ${x3} − ${x1} = ${br} units.`,
        `**Step 3: Add the two parts.** ${bl} + ${br} = ${tot} units.`,
        mi[0] === 1 ? `**Step 4: Change units into blocks.** Each unit is 1 block, so ${tot} units = ${tot} blocks. **Answer:** ${tot} blocks.` : `**Step 4: Change units into miles.** Each unit is 0.1 mile, so multiply: ${tot} × 0.1 = ${ansv}. **Answer:** ${ansv} miles.`],
      reteachSvg: P.done('map grid') };
  });
  // Mean: find the missing value.
  add5('MA.5.DP.1.2', (r) => {
    let s, M, miss; do { s = [r.int(70, 98), r.int(70, 98), r.int(70, 98), r.int(70, 98)]; M = r.int(80, 92); miss = 5 * M - s.reduce((a, b) => a + b, 0); } while (miss < 60 || miss > 100);
    const sum = s.reduce((a, b) => a + b, 0); const who = nm(r);
    const P = Pic(); const base = 250, k = 2, x0 = 50; P.line(x0 - 10, base, x0 + 5 * 76, base, { sw: 2 });
    s.concat([miss]).forEach((v, i) => { const x = x0 + i * 76, last = i === 4; P.rect(x, base - v * k, 52, v * k, { fill: last ? C.lo : C.lb, stroke: last ? C.org : C.blue, dash: last, rx: 2 }); P.t(x + 26, base - v * k - 8, last ? '?' : String(v), { size: 15, b: true, fill: last ? C.org : C.ink }); P.t(x + 26, base + 20, `quiz ${i + 1}`, { size: 13 }); });
    P.line(x0 - 10, base - M * k, x0 + 5 * 76, base - M * k, { stroke: C.grn, sw: 2.5, dash: true }); P.t(x0 + 5 * 76 + 6, base - M * k + 5, `mean ${M}`, { a: 'start', size: 15, b: true, fill: C.grn });
    P.t(14, base + 48, `For a mean of ${M}, the 5 scores must total ${M} × 5 = ${5 * M}.`, { a: 'start', size: 14, b: true, fill: C.mute }); P.t(14, base + 70, `? = ${5 * M} − ${sum} = ${miss}`, { a: 'start', size: 15, b: true, fill: C.org });
    return { type: 'num', answer: miss, formula: 'Mean = sum of values ÷ number of values  (Sum = mean × count)', prompt: `${who}'s first four quiz scores are ${s.join(', ')}. What score does ${who} need on the fifth quiz so that the mean (average) of all five scores is exactly ${M}?`,
      reteach: [`**What a mean is:** the mean is the "fair share" — if all the points were pooled together and split evenly among the 5 quizzes, each quiz would get ${M}.`,
        `**Step 1: Find the total the 5 scores must have.** If each of 5 quizzes "gets" ${M}, the total must be ${M} × 5 = ${5 * M}.`,
        `**Step 2: Add the scores ${who} already has.** ${s.join(' + ')} = ${sum}.`,
        `**Step 3: Find what's missing.** The fifth score has to make up the difference: ${5 * M} − ${sum} = ${miss}.`,
        `**Answer:** ${miss}. Check: (${sum} + ${miss}) ÷ 5 = ${5 * M} ÷ 5 = ${M}. ✓`],
      reteachSvg: P.done('mean bar graph') };
  });
  // Line-plot style data with fractions: equal share (mean) of fractional measurements.
  add5('MA.5.DP.1.1', (r) => {
    const vals = []; const n = r.int(4, 6); for (let i = 0; i < n; i++) vals.push(r.pick([frac(1, 4), frac(3, 8), frac(1, 2), frac(5, 8), frac(3, 4)]));
    vals.sort((a, b) => a.n / a.d - b.n / b.d); const sum = vals.reduce((a, b) => fadd(a, b), frac(0, 1)), each = fdiv(sum, frac(n, 1)); const e8 = vals.map((v) => v.n * 8 / v.d);
    const P = Pic(); const x0 = 40, sp = 58, base = 170; P.line(x0 - 10, base, x0 + 8 * sp + 10, base, { sw: 2 });
    const lab = ['0', '1/8', '1/4', '3/8', '1/2', '5/8', '3/4', '7/8', '1'];
    for (let i = 0; i <= 8; i++) { P.line(x0 + i * sp, base - 7, x0 + i * sp, base + 7, { sw: 1.5 }); P.t(x0 + i * sp, base + 26, lab[i], { size: 14 }); }
    const cnt = {}; e8.forEach((v) => { cnt[v] = (cnt[v] || 0) + 1; P.t(x0 + v * sp, base - 12 - (cnt[v] - 1) * 20, '✕', { size: 17, b: true, fill: C.blue }); });
    P.t(14, 22, `Line plot: liters of water in each beaker (each ✕ is one beaker)`, { a: 'start', size: 14, b: true, fill: C.mute });
    P.t(14, base + 54, `Total: ${e8.join(' + ')} = ${sum.n * 8 / sum.d} eighths = ${fx(sum)} L`, { a: 'start', size: 14, b: true, fill: C.blue }); P.t(14, base + 78, `Shared by ${n} beakers: ${fx(sum)} ÷ ${n} = ${fx(each)} L each`, { a: 'start', size: 14, b: true, fill: C.grn });
    return { type: 'num', answer: each, formula: 'Fair share (mean) = sum of values ÷ number of values', prompt: `A line plot shows how much water (in liters) is in ${n} beakers: ${vals.map(fimp).join(', ')}. If all the water is poured together and then shared equally among the ${n} beakers, how many liters will be in each beaker? (fraction)`,
      reteach: [`**The plan:** "pour it all together" means ADD all the amounts. "Share it equally" means DIVIDE that total by the number of beakers.`,
        `**Step 1: Use the same size pieces.** All of these fractions can be written in eighths: ${vals.map((v) => fimp(v) + ' = ' + (v.n * 8 / v.d) + '/8').filter((v, i, a) => a.indexOf(v) === i).join(', ')}.`,
        `**Step 2: Add.** ${e8.map((v) => v + '/8').join(' + ')} = ${sum.n * 8 / sum.d}/8 = ${fx(sum)} liters in all.`,
        `**Step 3: Share equally among ${n} beakers.** Dividing by ${n} is the same as multiplying by 1/${n}: ${fimp(sum)} × 1/${n} = ${sum.n}/${sum.d * n}.`,
        `**Step 4: Simplify.** ${sum.n}/${sum.d * n} = ${fx(each)}. **Answer:** ${fx(each)} liter in each beaker.`],
      reteachSvg: P.done('line plot') };
  });
  // Multi-step conversions.
  add5('MA.5.M.1.1', (r) => {
    const p = r.int(2, 6), e = r.int(7, 20), tot = p * e, ft = Math.floor(tot / 12), inch = tot % 12;
    if (inch === 0) return { type: 'num', answer: e, formula: '1 foot = 12 inches', prompt: `A ${ft}-foot board is cut into ${p} equal pieces. How many INCHES long is each piece?`,
      reteach: [`**The plan:** the answer must be in inches, so change the board's length into inches FIRST, then share it into ${p} equal pieces.`,
        `**Step 1: Feet to inches.** 1 foot = 12 inches, so every foot turns into 12 inches. A bigger unit (feet) to a smaller unit (inches) means MULTIPLY: ${ft} × 12 = ${tot} inches.`,
        `**Step 2: Cut into ${p} equal pieces.** Equal pieces means divide: ${tot} ÷ ${p} = ${e} inches.`,
        `**Answer:** ${e} inches. Check: ${p} × ${e} = ${tot} inches = ${ft} feet.`],
      reteachSvg: ladder([`${ft} ft`, ['× 12', '1 foot = 12 inches'], `${tot} in`, [`÷ ${p}`, `${p} equal pieces`], `${e} in each`], 'Change to inches, then share') };
    return { type: 'num', answer: e, formula: '1 foot = 12 inches', prompt: `A rope is ${ft} feet ${inch} inches long. It is cut into ${p} equal pieces. How many INCHES long is each piece?`,
      reteach: [`**The plan:** the answer must be in inches, so change the WHOLE rope into inches first, then share it into ${p} equal pieces.`,
        `**Step 1: Feet to inches.** 1 foot = 12 inches. Going from a bigger unit (feet) to a smaller unit (inches) means MULTIPLY: ${ft} × 12 = ${ft * 12} inches.`,
        `**Step 2: Don't forget the extra inches.** The rope also has ${inch} more inches: ${ft * 12} + ${inch} = ${tot} inches in all.`,
        `**Step 3: Cut into ${p} equal pieces.** Equal pieces means divide: ${tot} ÷ ${p} = ${e} inches.`,
        `**Answer:** ${e} inches. Check: ${p} × ${e} = ${tot}.`],
      reteachSvg: ladder([`${ft} ft ${inch} in`, ['× 12', `the ${ft} feet → inches`], `${ft * 12} in + ${inch} in`, [`+ ${inch}`, 'add the extra inches'], `${tot} in`, [`÷ ${p}`, `${p} equal pieces`], `${e} in each`], 'Change to inches, then share') };
  });
  // Customary capacity: gallons -> fluid ounces, then small bottles (interpret the remainder).
  add5('MA.5.M.1.1', (r) => {
    const gal = r.int(2, 5), sv = r.pick([6, 10, 12, 5]), qt = gal * 4, pt = qt * 2, mc8 = pt * 2, oz = mc8 * 8, full = Math.floor(oz / sv), left = oz - full * sv; const who = nm(r);
    return { type: 'num', answer: full, formula: '1 gal = 4 qt · 1 qt = 2 pt · 1 pt = 2 cups · 1 cup = 8 fl oz', prompt: `${who}'s cooler holds ${gal} gallons of lemonade. ${who} pours it into small bottles that each hold ${sv} fluid ounces. How many bottles can ${who} fill completely?\n(1 gallon = 4 quarts, 1 quart = 2 pints, 1 pint = 2 cups, 1 cup = 8 fluid ounces)`,
      reteach: [`**The plan:** the bottles are measured in fluid ounces, but the cooler is measured in gallons. Change the gallons into fluid ounces first — one unit at a time.`,
        `**Step 1: Gallons to quarts.** 1 gallon = 4 quarts. Bigger unit → smaller unit means multiply: ${gal} × 4 = ${qt} quarts.`,
        `**Step 2: Quarts to pints.** 1 quart = 2 pints: ${qt} × 2 = ${pt} pints.`,
        `**Step 3: Pints to cups.** 1 pint = 2 cups: ${pt} × 2 = ${mc8} cups.`,
        `**Step 4: Cups to fluid ounces.** 1 cup = 8 fluid ounces: ${mc8} × 8 = ${oz} fluid ounces of lemonade.`,
        `**Step 5: Fill the bottles.** Each bottle holds ${sv} fluid ounces, so divide: ${oz} ÷ ${sv} = ${full} remainder ${left}.`,
        left ? `**Step 6: What does the remainder mean?** ${who} can fill ${full} bottles all the way, and ${left} fluid ounce${left > 1 ? 's' : ''} of lemonade ${left > 1 ? 'are' : 'is'} left over. That is not enough to fill one more ${sv}-ounce bottle, so it doesn't count as a full bottle.` : `**Step 6: Check for leftovers.** There is no remainder, so every drop fits exactly into ${full} bottles.`,
        `**Answer:** ${full} bottles.`],
      reteachSvg: ladder([`${gal} gallons`, ['× 4', '1 gallon = 4 quarts'], `${qt} quarts`, ['× 2', '1 quart = 2 pints'], `${pt} pints`, ['× 2', '1 pint = 2 cups'], `${mc8} cups`, ['× 8', '1 cup = 8 fl oz'], `${oz} fl oz`], 'Step by step: gallons → fluid ounces')
        + groups({ q: full, sizeTxt: `${sv} fl oz`, remTxt: left ? `${left} fl oz` : '', groupCap: `${full} full bottles (${full} × ${sv} = ${full * sv} fl oz)`, remCap: left ? `${left} fl oz left over — not enough for another bottle` : '', title: `${oz} fl oz poured into ${sv}-ounce bottles` }) };
  });
  // Metric mass: kilograms -> grams, then equal bags (interpret the remainder).
  add5('MA.5.M.1.1', (r) => {
    const kgT = r.pick([15, 20, 25, 30, 35, 40, 45]), bag = r.pick([150, 200, 250, 300, 350, 400, 450]); const g = kgT * 100; if (g % bag === 0) { /* keep a remainder most of the time */ }
    const full = Math.floor(g / bag), left = g - full * bag, kg = trim(kgT / 10); const who = nm(r);
    return { type: 'num', answer: full, formula: '1 kilogram (kg) = 1,000 grams (g)', prompt: `${who} has ${kg} kilograms of trail mix. ${who} fills snack bags with ${bag} grams of trail mix in each bag. How many bags can ${who} fill completely? (1 kilogram = 1,000 grams)`,
      reteach: [`**The plan:** the bags are measured in grams, but the trail mix is in kilograms. Change kilograms into grams first so both use the same unit.`,
        `**Step 1: Kilograms to grams.** 1 kilogram = 1,000 grams. Bigger unit → smaller unit means multiply: ${kg} × 1,000 = ${commas(g)} grams. (Multiplying by 1,000 moves the digits 3 places to the left.)`,
        `**Step 2: Fill the bags.** Each bag takes ${bag} grams, so divide: ${commas(g)} ÷ ${bag} = ${full}${left ? ' remainder ' + left : ''}.`,
        left ? `**Step 3: What does the remainder mean?** ${who} fills ${full} bags all the way (${full} × ${bag} = ${commas(full * bag)} grams). The other ${left} grams are not enough for another ${bag}-gram bag.` : `**Step 3: Check for leftovers.** There is no remainder: ${full} × ${bag} = ${commas(g)} grams exactly.`,
        `**Answer:** ${full} bags.`],
      reteachSvg: ladder([`${kg} kg`, ['× 1,000', '1 kilogram = 1,000 grams'], `${commas(g)} g`, [`÷ ${bag}`, `${bag} g in each bag`], `${full} full bags${left ? ' + ' + left + ' g extra' : ''}`], 'Change to grams, then fill the bags')
        + groups({ q: full, sizeTxt: `${bag} g`, remTxt: left ? `${left} g` : '', groupCap: `${full} full bags`, remCap: left ? `${left} g left — not enough for another bag` : '', title: `${commas(g)} g of trail mix in ${bag} g bags` }) };
  });
  // Perimeter with mixed numbers.
  add5('MA.5.GR.2.1', (r) => {
    const [d1, d2] = r.pick(D_PAIRS.filter((p) => p[0] <= 4)); let a = frac(r.int(4, 12) * d1 + r.int(1, d1 - 1), d1), b = frac(r.int(3, 9) * d2 + r.int(1, d2 - 1), d2); if (a.n / a.d < b.n / b.d) [a, b] = [b, a];
    const s = fadd(a, b), P2 = fmul(s, frac(2, 1)), L = lcm(d1, d2);
    const aw = Math.floor(a.n / a.d), ar = (a.n % a.d) * L / a.d, bw = Math.floor(b.n / b.d), br = (b.n % b.d) * L / b.d;
    const P = Pic(); const lab = `${fx(b)} yd`, x0 = 24 + tw(lab, 15, true), W = 320, H = Math.round(Math.max(90, Math.min(200, W * num(b) / num(a))));
    P.rect(x0, 34, W, H, { fill: C.lgray, stroke: C.blue, sw: 4, rx: 0 });
    P.t(x0 + W / 2, 24, `${fx(a)} yd`, { size: 15, b: true }); P.t(x0 + W / 2, 34 + H + 22, `${fx(a)} yd`, { size: 15, b: true });
    P.t(x0 - 8, 34 + H / 2 + 5, lab, { a: 'end', size: 15, b: true }); P.t(x0 + W + 8, 34 + H / 2 + 5, lab, { a: 'start', size: 15, b: true });
    P.t(14, 34 + H + 50, `Fence = all 4 sides: ${fx(a)} + ${fx(b)} + ${fx(a)} + ${fx(b)} = ${fx(P2)} yd`, { a: 'start', size: 14, b: true, fill: C.mute });
    return { type: 'num', answer: P2, formula: 'Perimeter of a rectangle: P = 2l + 2w  (or l + w + l + w)', prompt: `A rectangular dog pen is ${fx(a)} yards long and ${fx(b)} yards wide. How many yards of fencing are needed to go all the way around it? (fraction or mixed number)`,
      reteach: [`**Picture it:** the fence goes around all 4 sides (the blue outline). A rectangle has 2 long sides that match and 2 short sides that match.`,
        `**Step 1: Add one length and one width.** Use the same size pieces (${L}ths): ${fx(a)} = ${mixTxt(aw, ar, L)} and ${fx(b)} = ${mixTxt(bw, br, L)}. Add wholes and ${L}ths: ${aw + bw} and ${ar + br}/${L}${ar + br >= L ? ` (${L}/${L} makes 1 more whole)` : ''}, so the sum is ${fx(s)}.`,
        `**Step 2: Double it.** That covers only half of the way around, so multiply by 2: 2 × ${fx(s)} = ${fx(P2)}.`,
        `**Answer:** ${fx(P2)} yards of fencing.`],
      reteachSvg: P.done('perimeter rectangle') };
  });
  // Scaling: compare two products without computing exactly.
  add5('MA.5.FR.2.3', (r) => {
    const big = r.int(12, 48), f1 = r.pick([frac(5, 4), frac(7, 6), frac(3, 2), frac(9, 8)]), f2 = r.pick([frac(4, 5), frac(2, 3), frac(7, 8), frac(5, 6)]); const who = nm(r);
    const ok = `${who}'s new amount is greater than ${big}; the other is less than ${big}.`;
    const P = Pic(); const x0 = 30, W = 480, X = (v) => x0 + W * v / (big * 1.6), ly = 90;
    P.line(x0, ly, x0 + W, ly, { sw: 2 }); P.line(X(0), ly - 8, X(0), ly + 8, { sw: 2 }); P.t(X(0), ly + 26, '0', { size: 14 });
    P.line(X(big), ly - 14, X(big), ly + 14, { sw: 3 }); P.t(X(big), ly + 30, `${big} (start)`, { size: 15, b: true });
    const v1 = big * num(f1), v2 = big * num(f2);
    P.arrow(X(big), ly - 22, X(v1), ly - 22, { stroke: C.grn, sw: 3 }); P.t(14, ly - 42, `× ${fimp(f1)} (more than 1) → bigger than ${big}`, { a: 'start', size: 14, b: true, fill: C.grn });
    P.arrow(X(big), ly + 48, X(v2), ly + 48, { stroke: C.org, sw: 3 }); P.t(14, ly + 76, `× ${fimp(f2)} (less than 1) → smaller than ${big}`, { a: 'start', size: 14, b: true, fill: C.org });
    return { type: 'mc', answer: ok, choices: mc(ok, [`Both new amounts are greater than ${big}.`, `Both new amounts are less than ${big}.`, `Both new amounts equal ${big}.`], r),
      prompt: `${who} multiplies a recipe of ${big} ounces by ${fimp(f1)}. A friend multiplies the same ${big}-ounce recipe by ${fimp(f2)}. Without calculating, which statement is true?`,
      reteach: [`**The big idea:** multiplying by exactly 1 keeps a number the same. Multiplying by MORE than 1 makes it bigger. Multiplying by LESS than 1 (a proper fraction) makes it smaller — you are taking just part of it.`,
        `**Step 1: Compare ${fimp(f1)} to 1.** The top (${f1.n}) is bigger than the bottom (${f1.d}), so ${fimp(f1)} is more than 1 whole. ${who}'s amount will be MORE than ${big}.`,
        `**Step 2: Compare ${fimp(f2)} to 1.** The top (${f2.n}) is smaller than the bottom (${f2.d}), so ${fimp(f2)} is less than 1 whole. The friend's amount will be LESS than ${big}.`,
        `**Step 3: Pick the statement** that matches both results. You never had to multiply!`],
      reteachSvg: P.done('scaling number line') };
  });
  // Classify a quadrilateral or triangle from several attributes (hierarchy reasoning).
  add5('MA.5.GR.1.1', (r) => {
    const q = r.pick([
      ['A quadrilateral has 4 equal sides and 4 right angles. Which list names EVERY category it belongs to?', 'parallelogram, rectangle, rhombus, square', ['square only', 'rectangle, square', 'rhombus, square, trapezoid only'], 'sq',
        ['**Think of shape names like family names:** one shape can belong to several families at once, as long as it has what each family needs.', '**Step 1: Check the angles.** 4 right angles is exactly what a RECTANGLE needs.', '**Step 2: Check the sides.** 4 equal sides is exactly what a RHOMBUS needs.', '**Step 3: Check the parallel sides.** Rectangles and rhombuses both have 2 pairs of parallel sides, so it is a PARALLELOGRAM too.', '**Step 4: Put it together.** A shape that is a rectangle AND a rhombus is a SQUARE — and it keeps every one of those family names.']],
      ['A quadrilateral has 2 pairs of parallel sides and 4 equal sides, but NO right angles. What is the most specific name for it?', 'rhombus', ['square', 'rectangle', 'trapezoid'], 'rh',
        ['**"Most specific"** means the name that tells the MOST about the shape.', '**Step 1:** 2 pairs of parallel sides → it is a parallelogram.', '**Step 2:** 4 equal sides → a parallelogram with 4 equal sides has its own, more specific name.', '**Step 3:** No right angles → it can NOT be a rectangle or a square, because those need 4 right angles.', '**Step 4:** So pick the name for a parallelogram with 4 equal sides and no right angles needed.']],
      ['A triangle has one 90° angle and two sides of equal length. Which TWO names describe it?', 'right and isosceles', ['right and scalene', 'acute and isosceles', 'obtuse and equilateral'], 'tri',
        ['**Triangles get two kinds of names:** one from their ANGLES (acute, right, obtuse) and one from their SIDES (equilateral, isosceles, scalene).', '**Step 1: Angle name.** One 90° angle (a square corner) makes it a RIGHT triangle.', '**Step 2: Side name.** Exactly two equal sides makes it ISOSCELES. (It can\'t be equilateral: the side across from the right angle is always the longest.)', '**Step 3:** Choose the answer with both names.']],
      ['A quadrilateral has exactly one pair of parallel sides. Which statement is true?', 'It is a trapezoid but not a parallelogram.', ['It is a parallelogram.', 'It is a rectangle.', 'It is a rhombus.'], 'tz',
        ['**Parallel sides** run in the same direction and never meet, like train tracks.', '**Step 1:** Parallelograms, rectangles and rhombuses all need TWO pairs of parallel sides.', '**Step 2:** This shape has only ONE pair, so it fails the test for all three of those.', '**Step 3:** A quadrilateral with at least one pair of parallel sides is a TRAPEZOID, so that name fits.']]
    ]);
    const P = Pic(); const tick = (x1, y1, x2, y2) => { const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, a = Math.atan2(y2 - y1, x2 - x1) + Math.PI / 2; P.line(mx - 7 * Math.cos(a), my - 7 * Math.sin(a), mx + 7 * Math.cos(a), my + 7 * Math.sin(a), { stroke: C.org, sw: 2.5 }); };
    const corner = (x, y, dx, dy) => P.path(`M${x + dx * 14} ${y} L${x + dx * 14} ${y + dy * 14} L${x} ${y + dy * 14}`, x + 14, y + 14, { stroke: C.grn, sw: 2 });
    const notes = [];
    if (q[3] === 'sq') { P.rect(40, 30, 140, 140, { fill: C.lb, stroke: C.blue, sw: 3, rx: 0 }); tick(40, 30, 180, 30); tick(40, 170, 180, 170); tick(40, 30, 40, 170); tick(180, 30, 180, 170); corner(40, 30, 1, 1); corner(180, 30, -1, 1); corner(40, 170, 1, -1); corner(180, 170, -1, -1); notes.push('orange ticks: 4 equal sides', 'green corners: 4 right angles', 'rectangle ✓  rhombus ✓  parallelogram ✓  square ✓'); }
    if (q[3] === 'rh') { P.path('M40 170 L180 170 L240 50 L100 50 Z', 240, 170, { fill: C.lb, stroke: C.blue, sw: 3 }); tick(40, 170, 180, 170); tick(180, 170, 240, 50); tick(240, 50, 100, 50); tick(100, 50, 40, 170); notes.push('orange ticks: 4 equal sides', 'opposite sides parallel, no square corners', 'parallelogram ✓  rhombus ✓  rectangle ✗  square ✗'); }
    if (q[3] === 'tri') { P.path('M40 170 L180 170 L40 30 Z', 180, 170, { fill: C.lb, stroke: C.blue, sw: 3 }); corner(40, 170, 1, -1); tick(40, 170, 180, 170); tick(40, 30, 40, 170); notes.push('green corner: one right angle → right triangle', 'orange ticks: 2 equal sides → isosceles'); }
    if (q[3] === 'tz') { P.path('M30 170 L250 170 L190 60 L80 60 Z', 250, 170, { fill: C.lb, stroke: C.blue, sw: 3 }); P.line(30, 170, 250, 170, { stroke: C.org, sw: 4 }); P.line(80, 60, 190, 60, { stroke: C.org, sw: 4 }); notes.push('orange: the ONE pair of parallel sides', 'the slanted sides are NOT parallel', 'trapezoid ✓  parallelogram ✗'); }
    notes.forEach((n, i) => P.t(14, 204 + i * 24, n, { a: 'start', size: 14, b: true, fill: i === notes.length - 1 ? C.grn : C.mute }));
    return { type: 'mc', answer: q[1], choices: mc(q[1], q[2], r), prompt: q[0], reteach: q[4], reteachSvg: P.done('shape attributes') };
  });

  // ============================ KEIRA · GRADE 7 ============================
  const PI = Math.PI;
  const tolFor = (a314, aPi) => Math.round((Math.abs(aPi - a314) + 0.06) * 100) / 100;
  // Composite: rectangle + semicircle.
  add7('MA.7.GR.1.4', (r) => {
    const w = 2 * r.int(2, 6), h = r.int(3, 10), rad = w / 2, rect = w * h, semi100 = 157 * rad * rad; const tot100 = rect * 100 + semi100;
    const ans = h2(tot100), aPi = rect + PI * rad * rad / 2;
    const P = Pic(); const s = Math.min(26, 240 / w, 230 / (h + rad)), x0 = 80, W = w * s, R = W / 2, top = 20 + R, Hh = h * s;
    P.rect(x0, top, W, Hh, { fill: C.lb, stroke: C.blue, sw: 2.5, rx: 0 }); P.path(`M${R1(x0)} ${R1(top)} A${R1(R)} ${R1(R)} 0 0 1 ${R1(x0 + W)} ${R1(top)} Z`, x0 + W, top, { fill: C.lo, stroke: C.org, sw: 2.5 });
    P.line(x0, top, x0 + W, top, { stroke: C.ink, sw: 2.5, dash: true }); P.line(x0 + R, top, x0 + W, top, { stroke: C.pur, sw: 3 });
    P.t(x0 + R * 1.5, top - 8, `r = ${rad}`, { size: 14, b: true, fill: C.pur });
    P.t(x0 + W / 2, top + Hh + 20, `${w} ft`, { size: 14, b: true }); P.t(x0 - 8, top + Hh / 2 + 5, `${h} ft`, { a: 'end', size: 14, b: true });
    P.t(x0 + W + 14, top - R / 2, `half circle`, { a: 'start', size: 14, b: true, fill: C.org }); P.t(x0 + W + 14, top + Hh / 2 + 5, `rectangle`, { a: 'start', size: 14, b: true, fill: C.blue });
    let y = top + Hh + 48; [[`Rectangle: ${w} × ${h} = ${rect} sq ft`, C.blue], [`Half circle: ½ × 3.14 × ${rad} × ${rad} = ${h2(semi100)} sq ft`, C.org], [`Total: ${rect} + ${h2(semi100)} = ${ans} sq ft`, C.grn]].forEach((l) => { P.t(14, y, l[0], { a: 'start', size: 15, b: true, fill: l[1] }); y += 24; });
    return { type: 'num', answer: ans, tol: tolFor(tot100 / 100, aPi), formula: 'Rectangle: A = l × w  ·  Semicircle: A = ½πr²  (r = d ÷ 2, π ≈ 3.14)', prompt: `A window is shaped like a rectangle ${w} ft wide and ${h} ft tall with a semicircle on top. The semicircle's diameter is the full ${w} ft width. What is the total area of the window in square feet? Use 3.14 for π.`,
      reteach: [`**Break the shape apart.** There's no single formula for this window, but it is made of two shapes we know: a rectangle and a half circle (the dashed line in the picture is the cut). Find each area, then add.`,
        `**Step 1: Rectangle.** Area = length × width = ${w} × ${h} = ${rect} square feet.`,
        `**Step 2: Find the radius.** The half circle sits across the whole ${w} ft width, so its diameter is ${w} ft. The radius is half of the diameter: ${w} ÷ 2 = ${rad} ft.`,
        `**Step 3: Half circle.** A whole circle's area is π × r × r = 3.14 × ${rad} × ${rad} = ${h2(semi100 * 2)}. We only have HALF a circle, so divide by 2: ${h2(semi100 * 2)} ÷ 2 = ${h2(semi100)} square feet.`,
        `**Step 4: Add the parts.** ${rect} + ${h2(semi100)} = ${ans}. **Answer:** ${ans} square feet.`],
      reteachSvg: P.done('window split into rectangle and half circle') };
  });
  add7('MA.7.GR.1.4', (r) => {
    const d = 2 * r.int(5, 20), L = d + r.int(8, 30), rad = d / 2, rect = L * d, circ100 = 314 * rad * rad, tot100 = rect * 100 + circ100, ans = h2(tot100);
    const P = Pic(); const s = Math.min(9, 330 / (L + d), 150 / d), R = d * s / 2, x0 = 24 + R, top = 34, Lp = L * s, D = d * s;
    P.path(`M${R1(x0)} ${top} L${R1(x0 + Lp)} ${top} A${R1(R)} ${R1(R)} 0 0 1 ${R1(x0 + Lp)} ${R1(top + D)} L${R1(x0)} ${R1(top + D)} A${R1(R)} ${R1(R)} 0 0 1 ${R1(x0)} ${top} Z`, x0 + Lp + R, top + D, { fill: C.lb, stroke: C.blue, sw: 2.5 });
    P.line(x0, top, x0, top + D, { stroke: C.org, sw: 2.5, dash: true }); P.line(x0 + Lp, top, x0 + Lp, top + D, { stroke: C.org, sw: 2.5, dash: true });
    P.t(x0 + Lp / 2, top - 10, `${L} m`, { size: 14, b: true }); P.t(x0 + Lp + R + 10, top + D / 2 + 5, `diameter ${d} m`, { a: 'start', size: 14, b: true, fill: C.org });
    let y = top + D + 34; [[`Rectangle: ${L} × ${d} = ${rect} sq m`, C.blue], [`2 half circles = 1 whole circle, r = ${rad}: 3.14 × ${rad} × ${rad} = ${h2(circ100)} sq m`, C.org], [`Total: ${rect} + ${h2(circ100)} = ${ans} sq m`, C.grn]].forEach((l) => { P.t(14, y, l[0], { a: 'start', size: 15, b: true, fill: l[1] }); y += 24; });
    return { type: 'num', answer: ans, tol: tolFor(tot100 / 100, rect + PI * rad * rad), formula: 'Rectangle: A = l × w  ·  Circle: A = πr²  (r = d ÷ 2, π ≈ 3.14)', prompt: `A field is a rectangle ${L} m long and ${d} m wide with a semicircle attached to EACH short end (each semicircle's diameter is ${d} m). What is the area of the whole field in square meters? Use 3.14 for π.`,
      reteach: [`**Break the shape apart** along the dashed lines: a rectangle in the middle and a half circle on each end.`,
        `**Step 1: Rectangle.** ${L} × ${d} = ${rect} square meters.`,
        `**Step 2: Put the two halves together.** Both half circles have the same ${d} m diameter, so together they make ONE whole circle. That saves a step!`,
        `**Step 3: Radius.** Radius = half the diameter: ${d} ÷ 2 = ${rad} m.`,
        `**Step 4: Circle area.** π × r × r = 3.14 × ${rad} × ${rad} = 3.14 × ${rad * rad} = ${h2(circ100)} square meters.`,
        `**Step 5: Add.** ${rect} + ${h2(circ100)} = ${ans}. **Answer:** ${ans} square meters.`],
      reteachSvg: P.done('field split into rectangle and circle') };
  });
  // Circumference: track and semicircle perimeters.
  add7('MA.7.GR.1.3', (r) => {
    const d = 2 * r.int(15, 40), L = 10 * r.int(6, 12), arcs100 = 314 * d, tot100 = 2 * L * 100 + arcs100, ans = h2(tot100);
    const P = Pic(); const s = Math.min(3.6, 330 / (L + d)), R = d * s / 2, x0 = 24 + R, top = 34, Lp = L * s, D = d * s;
    P.line(x0, top, x0 + Lp, top, { stroke: C.blue, sw: 5 }); P.line(x0, top + D, x0 + Lp, top + D, { stroke: C.blue, sw: 5 });
    P.path(`M${R1(x0 + Lp)} ${top} A${R1(R)} ${R1(R)} 0 0 1 ${R1(x0 + Lp)} ${R1(top + D)}`, x0 + Lp + R, top + D, { stroke: C.org, sw: 5 });
    P.path(`M${R1(x0)} ${R1(top + D)} A${R1(R)} ${R1(R)} 0 0 1 ${R1(x0)} ${top}`, x0, top + D, { stroke: C.org, sw: 5 });
    P.line(x0, top, x0, top + D, { stroke: C.gray, sw: 1.5, dash: true }); P.t(x0 + Lp / 2, top - 10, `straight: ${L} m`, { size: 14, b: true, fill: C.blue }); P.t(x0 + Lp / 2, top + D + 22, `straight: ${L} m`, { size: 14, b: true, fill: C.blue });
    P.t(x0 + Lp + R + 10, top + D / 2 + 5, `d = ${d} m`, { a: 'start', size: 14, b: true, fill: C.org });
    let y = top + D + 52; [[`Straight parts: 2 × ${L} = ${2 * L} m`, C.blue], [`2 curved ends = 1 circle: 3.14 × ${d} = ${h2(arcs100)} m`, C.org], [`One lap: ${2 * L} + ${h2(arcs100)} = ${ans} m`, C.grn]].forEach((l) => { P.t(14, y, l[0], { a: 'start', size: 15, b: true, fill: l[1] }); y += 24; });
    return { type: 'num', answer: ans, tol: tolFor(tot100 / 100, 2 * L + PI * d), formula: 'Circumference of a circle: C = πd = 2πr  (π ≈ 3.14)', prompt: `A running track has two straight sides that are each ${L} m long and two semicircular ends, each with a diameter of ${d} m. How far is one lap around the track, in meters? Use 3.14 for π.`,
      reteach: [`**What is one lap?** It's the distance all the way around the OUTSIDE edge: two straight parts (blue) and two curved ends (orange). We don't count the inside.`,
        `**Step 1: Straight parts.** 2 × ${L} = ${2 * L} m.`,
        `**Step 2: Curved ends.** Each end is half a circle with diameter ${d} m. Two halves make one whole circle, so we need one full circumference.`,
        `**Step 3: Circumference.** The distance around a circle is π × diameter = 3.14 × ${d} = ${h2(arcs100)} m.`,
        `**Step 4: Add.** ${2 * L} + ${h2(arcs100)} = ${ans}. **Answer:** ${ans} meters.`],
      reteachSvg: P.done('track perimeter') };
  });
  add7('MA.7.GR.1.3', (r) => {
    const d = 2 * r.int(3, 15), arc100 = 157 * d, tot100 = arc100 + d * 100, ans = h2(tot100);
    const P = Pic(); const R = 120, x0 = 30, base = 30 + R;
    P.path(`M${x0} ${base} A${R} ${R} 0 0 1 ${x0 + 2 * R} ${base}`, x0 + 2 * R, base, { fill: C.lgray, stroke: C.org, sw: 5 }); P.line(x0, base, x0 + 2 * R, base, { stroke: C.blue, sw: 5 });
    P.t(x0 + R, base + 24, `straight side = diameter = ${d} ft`, { size: 14, b: true, fill: C.blue }); P.t(x0 + 2 * R + 10, 60, `curved part:`, { a: 'start', size: 14, b: true, fill: C.org }); P.t(x0 + 2 * R + 10, 82, `half of 3.14 × ${d}`, { a: 'start', size: 14, b: true, fill: C.org });
    let y = base + 54; [[`Curve: 3.14 × ${d} = ${h2(arc100 * 2)}, half of it = ${h2(arc100)} ft`, C.org], [`Edging: ${h2(arc100)} + ${d} = ${ans} ft`, C.grn]].forEach((l) => { P.t(14, y, l[0], { a: 'start', size: 15, b: true, fill: l[1] }); y += 24; });
    return { type: 'num', answer: ans, tol: tolFor(tot100 / 100, PI * d / 2 + d), formula: 'Circumference: C = πd  ·  Semicircle perimeter = ½πd + d  (π ≈ 3.14)', prompt: `A flower bed is shaped like a semicircle with a diameter of ${d} ft. Edging goes around the curved part AND along the straight side. How many feet of edging are needed? Use 3.14 for π.`,
      reteach: [`**Picture the edging:** it covers two parts — the curved edge (orange) and the straight edge (blue).`,
        `**Step 1: A whole circle first.** The distance around a whole circle is π × diameter = 3.14 × ${d} = ${h2(arc100 * 2)} ft.`,
        `**Step 2: Take half.** The bed is only HALF a circle, so the curved edge is half of that: ${h2(arc100 * 2)} ÷ 2 = ${h2(arc100)} ft.`,
        `**Step 3: Don't forget the straight side.** The straight edge goes straight across the circle, so it is the diameter: ${d} ft.`,
        `**Step 4: Add.** ${h2(arc100)} + ${d} = ${ans}. **Answer:** ${ans} feet.`],
      reteachSvg: P.done('semicircle edging') };
  });
  // Composite polygon area, then cost.
  add7('MA.7.GR.1.2', (r) => {
    const L = r.int(12, 24), W = r.int(9, 16); let a = r.int(3, 8), b = r.int(2, 7); if ((a * b) % 2) b += 1; const area = L * W - (a * b) / 2;
    const price = r.pick([125, 150, 175, 225, 250, 275, 320, 350, 4 * r.int(70, 110)]), cost = area * price;
    const P = Pic(); const s = Math.min(16, 300 / L, 200 / W), x0 = 70, y0 = 34, Lp = L * s, Wp = W * s;
    P.rect(x0, y0, Lp, Wp, { fill: C.lb, stroke: C.blue, sw: 2.5, rx: 0 }); P.path(`M${R1(x0 + Lp - a * s)} ${y0} L${R1(x0 + Lp)} ${y0} L${R1(x0 + Lp)} ${R1(y0 + b * s)} Z`, x0 + Lp, y0 + b * s, { fill: '#cbd5e1', stroke: C.line, sw: 2 });
    P.t(x0 + Lp - a * s / 2, y0 - 8, `${a} ft`, { size: 14, b: true }); P.t(x0 + Lp + 8, y0 + b * s / 2 + 5, `${b} ft`, { a: 'start', size: 14, b: true });
    P.t(x0 + Lp / 2, y0 + Wp + 20, `${L} ft`, { size: 14, b: true }); P.t(x0 - 8, y0 + Wp / 2 + 5, `${W} ft`, { a: 'end', size: 14, b: true });
    let y = keyRows(P, 14, y0 + Wp + 48, [[C.lb, `carpet: ${L * W} − ${(a * b) / 2} = ${area} sq ft`], ['#cbd5e1', `closet triangle: ½ × ${a} × ${b} = ${(a * b) / 2} sq ft`]]);
    P.t(14, y + 8, `Cost: ${area} × $${c2(price)} = $${c2(cost)}`, { a: 'start', size: 15, b: true, fill: C.grn });
    return { type: 'num', answer: c2(cost), tol: 0.005, formula: 'Rectangle: A = l × w  ·  Triangle: A = ½ × b × h', prompt: `A room is a ${L} ft by ${W} ft rectangle, but a right-triangle corner with legs ${a} ft and ${b} ft is closet space that will NOT get carpet. Carpet costs $${c2(price)} per square foot. How much will the carpet cost? (dollars and cents)`,
      reteach: [`**The plan:** find the area of the whole rectangle, take away the closet triangle (gray in the picture), then multiply the carpeted area by the price for each square foot.`,
        `**Step 1: Whole rectangle.** ${L} × ${W} = ${L * W} square feet.`,
        `**Step 2: Closet triangle.** A right triangle is exactly half of a rectangle with the same legs, so its area is ½ × ${a} × ${b} = ${a * b} ÷ 2 = ${(a * b) / 2} square feet.`,
        `**Step 3: Carpeted area.** ${L * W} − ${(a * b) / 2} = ${area} square feet.`,
        `**Step 4: Cost.** Every square foot costs $${c2(price)}, so multiply: ${area} × $${c2(price)} = $${c2(cost)}.`, `**Answer:** $${c2(cost)}.`],
      reteachSvg: P.done('room with closet corner') };
  });
  add7('MA.7.GR.1.2', (r) => {
    const b1 = r.int(6, 14), b2 = b1 + 2 * r.int(1, 4), h = 2 * r.int(2, 5), rw = b2, rh = r.int(3, 8); const trap = (b1 + b2) * h / 2, rect = rw * rh;
    const P = Pic(); const s = Math.min(16, 300 / b2, 220 / (h + rh)), x0 = 70, top = 34, W = b2 * s, off = (b2 - b1) * s / 2, Th = h * s, Rh = rh * s;
    P.path(`M${R1(x0)} ${R1(top + Th)} L${R1(x0 + off)} ${top} L${R1(x0 + W - off)} ${top} L${R1(x0 + W)} ${R1(top + Th)} Z`, x0 + W, top + Th, { fill: C.lo, stroke: C.org, sw: 2.5 });
    P.rect(x0, top + Th, W, Rh, { fill: C.lb, stroke: C.blue, sw: 2.5, rx: 0 }); P.line(x0, top + Th, x0 + W, top + Th, { stroke: C.ink, sw: 2.5, dash: true });
    P.t(x0 + W / 2, top - 8, `top base ${b1} ft`, { size: 14, b: true, fill: C.org }); P.t(x0 + W + 8, top + Th / 2 + 5, `height ${h} ft`, { a: 'start', size: 14, b: true, fill: C.org });
    P.t(x0 + W + 8, top + Th + Rh / 2 + 5, `${rh} ft`, { a: 'start', size: 14, b: true, fill: C.blue }); P.t(x0 + W / 2, top + Th + Rh + 20, `${b2} ft`, { size: 14, b: true });
    let y = top + Th + Rh + 48; [[`The trapezoid's bottom base is the full width: ${b2} ft`, C.mute], [`Trapezoid: (${b1} + ${b2}) ÷ 2 × ${h} = ${trap} sq ft`, C.org], [`Rectangle: ${rw} × ${rh} = ${rect} sq ft`, C.blue], [`Total: ${rect + trap} sq ft`, C.grn]].forEach((l) => { P.t(14, y, l[0], { a: 'start', size: 15, b: true, fill: l[1] }); y += 24; });
    return { type: 'num', answer: trap + rect, formula: 'Rectangle: A = l × w  ·  Trapezoid: A = ½ × (b₁ + b₂) × h', prompt: `A house's side wall is a ${rw} ft wide by ${rh} ft tall rectangle with a trapezoid-shaped attic section on top. The trapezoid's bottom base is ${b2} ft (the full width), its top base is ${b1} ft, and its height is ${h} ft. What is the total area of the wall in square feet?`,
      reteach: [`**Break the wall apart** along the dashed line: a rectangle on the bottom and a trapezoid on top. Find each area, then add.`,
        `**Step 1: Rectangle.** ${rw} × ${rh} = ${rect} square feet.`,
        `**Step 2: Why the trapezoid formula works.** A trapezoid's two bases are different lengths, so we use their AVERAGE as the "length": (${b1} + ${b2}) ÷ 2 = ${(b1 + b2) / 2} ft. Then multiply by the height like a rectangle.`,
        `**Step 3: Trapezoid area.** ${(b1 + b2) / 2} × ${h} = ${trap} square feet. (Same as ½ × (b₁ + b₂) × h.)`,
        `**Step 4: Add.** ${rect} + ${trap} = ${rect + trap}. **Answer:** ${rect + trap} square feet.`],
      reteachSvg: P.done('wall split into rectangle and trapezoid') };
  });
  // Scale drawings: lengths with fractions, and area.
  add7('MA.7.GR.1.5', (r) => {
    const s = r.pick([2, 4, 5, 6, 8]), a = frac(r.int(6, 20), 2), b = frac(r.int(6, 20), 4), A = fmul(a, frac(s, 1)), B = fmul(b, frac(s, 1)), area = fmul(A, B);
    const P = Pic(); const k = Math.min(14, 130 / num(a), 90 / num(b)), pw = num(a) * k, ph = num(b) * k, x0 = 30, top = 40;
    P.t(x0, 22, 'On the plan', { a: 'start', size: 14, b: true, fill: C.mute }); P.rect(x0, top, pw, ph, { fill: C.lgray, stroke: C.line, sw: 2, rx: 0 });
    P.t(x0 + pw / 2, top + ph + 20, `${fx(a)} in`, { size: 14, b: true }); P.t(x0 + pw + 8, top + ph / 2 + 5, `${fx(b)} in`, { a: 'start', size: 14, b: true });
    const x1 = x0 + pw + 110; P.arrow(x0 + pw + 66, top + ph / 2, x1 - 12, top + ph / 2, { stroke: C.org, sw: 3 }); P.t(x0 + pw + 66, top + ph / 2 - 10, `× ${s} ft`, { a: 'start', size: 14, b: true, fill: C.org });
    P.t(x1, 22, 'Real room', { a: 'start', size: 14, b: true, fill: C.mute }); P.rect(x1, top, pw * 1.6, ph * 1.6, { fill: C.lb, stroke: C.blue, sw: 2.5, rx: 0 });
    P.t(x1 + pw * 0.8, top + ph * 1.6 + 20, `${fx(A)} ft`, { size: 14, b: true, fill: C.blue }); P.t(x1 + pw * 1.6 + 8, top + ph * 0.8 + 5, `${fx(B)} ft`, { a: 'start', size: 14, b: true, fill: C.blue });
    P.t(14, top + ph * 1.6 + 50, `Change each side to feet FIRST, then: ${fx(A)} × ${fx(B)} = ${fx(area)} sq ft`, { a: 'start', size: 14, b: true, fill: C.grn });
    return { type: 'num', answer: area, formula: 'Actual length = drawing length × scale  ·  Rectangle: A = l × w', prompt: `A floor plan uses the scale 1 inch : ${s} feet. A rectangular room measures ${fx(a)} inches by ${fx(b)} inches on the plan. What is the ACTUAL area of the room in square feet?`,
      reteach: [`**What the scale means:** every 1 inch on the plan stands for ${s} real feet. So to change a plan length into real feet, multiply it by ${s}.`,
        `**Step 1: Real length.** ${fx(a)} × ${s} = ${fx(A)} ft.`,
        `**Step 2: Real width.** ${fx(b)} × ${s} = ${fx(B)} ft.`,
        `**Step 3: Real area.** Area = length × width = ${fx(A)} × ${fx(B)} = ${fx(area)} square feet.`,
        `**Watch out:** don't find the plan's area and multiply by ${s} just once. The room got ${s} times longer AND ${s} times wider, so its area is ${s} × ${s} = ${s * s} times the plan's area. **Answer:** ${fx(area)} square feet.`],
      reteachSvg: P.done('scale drawing') };
  });
  add7('MA.7.GR.1.5', (r) => {
    const k = r.pick([frac(5, 2), frac(15, 4), frac(3, 2), frac(25, 4), frac(10, 1), frac(12, 1)]), m = frac(r.int(5, 22), 4), d = fmul(k, m);
    return { type: 'num', answer: d, formula: 'Actual distance = map distance × scale', prompt: `On a map of Florida, 1 inch represents ${fx(k)} miles. Two towns are ${fx(m)} inches apart on the map. How many miles apart are the towns? (fraction, mixed number, or decimal)`,
      reteach: [`**What the scale means:** every 1 inch on the map stands for ${fx(k)} real miles. So the number of miles is the number of inches × ${fx(k)}.`,
        `**Step 1: Set up the multiplication.** ${fx(m)} inches × ${fx(k)} miles per inch.`,
        `**Step 2: Change to improper fractions.** ${fx(m)} = ${fimp(m)} and ${fx(k)} = ${fimp(k)}.`,
        `**Step 3: Multiply tops and bottoms.** ${fimp(m)} × ${fimp(k)} = ${m.n * k.n}/${m.d * k.d} = ${fx(d)}.`, `**Answer:** ${fx(d)} miles (that's ${trim(d.n / d.d)} as a decimal).`],
      reteachSvg: dnl('map (inches)', 'real (miles)', [{ top: '0', bot: '0' }, { top: '1', bot: fx(k), hi: true }, { top: fx(m), bot: fx(d), hi: 'ans' }], `× ${fx(k)} turns map inches into real miles`), accept: [trim(d.n / d.d)] };
  });
  // cylinder pictures
  function cylNet(rad, h, lines) {
    const P = Pic(); const R = 36, x0 = 40, W = 300, H = 120, cx = x0 + W / 2, y0 = 14 + 2 * R;
    P.circle(cx, 14 + R, R, { fill: C.lo, stroke: C.org, sw: 2.5 }); P.line(cx, 14 + R, cx + R, 14 + R, { stroke: C.pur, sw: 2.5 }); P.t(cx + R + 10, 14 + R + 5, `top: r = ${rad}`, { a: 'start', size: 14, b: true, fill: C.org });
    P.rect(x0, y0, W, H, { fill: C.lb, stroke: C.blue, sw: 2.5, rx: 0 }); P.t(cx, y0 + H / 2 - 4, 'side (unrolled)', { size: 14, b: true, fill: C.blue }); P.t(cx, y0 + H / 2 + 16, `length = 2 × 3.14 × ${rad}`, { size: 14, b: true, fill: C.blue });
    P.t(x0 + W + 8, y0 + H / 2 + 5, `h = ${h}`, { a: 'start', size: 14, b: true });
    P.circle(cx, y0 + H + R, R, { fill: C.lo, stroke: C.org, sw: 2.5 }); P.t(cx + R + 10, y0 + H + R + 5, 'bottom: same as top', { a: 'start', size: 14, b: true, fill: C.org });
    let y = y0 + H + 2 * R + 30; lines.forEach((l) => { P.t(14, y, l[0], { a: 'start', size: 15, b: true, fill: l[1] }); y += 24; });
    return P.done('cylinder net');
  }
  function cylPic(cyls, lines) { // cyls: [{ name, rad, h, fillTo, label }]
    const P = Pic(); let x = 40; const maxR = Math.max(...cyls.map((c) => c.rad)), maxH = Math.max(...cyls.map((c) => c.h)); const k = Math.min(16, 90 / maxR, 200 / maxH); const base = 40 + maxR * k * 0.28 + maxH * k;
    cyls.forEach((c) => {
      const R = c.rad * k, H = c.h * k, ry = Math.max(6, R * 0.28), cx = x + R, topY = base - H;
      if (c.fillTo) { const wy = base - c.fillTo * k; P.path(`M${R1(cx - R)} ${R1(wy)} L${R1(cx - R)} ${R1(base)} A${R1(R)} ${R1(ry)} 0 0 0 ${R1(cx + R)} ${R1(base)} L${R1(cx + R)} ${R1(wy)} Z`, cx + R, base + ry, { fill: C.lb, stroke: 'none', sw: 0 }); P.ellipse(cx, wy, R, ry, { fill: '#bfdbfe', stroke: C.blue, sw: 1.5 }); P.t(cx + R + 10, (wy + base) / 2 + 5, `water ${c.fillTo}`, { a: 'start', size: 14, b: true, fill: C.blue }); P.t(cx + R + 10, (topY + wy) / 2 + 5, `empty ${c.h - c.fillTo}`, { a: 'start', size: 14, b: true, fill: C.org }); }
      P.line(cx - R, topY, cx - R, base, { sw: 2.5 }); P.line(cx + R, topY, cx + R, base, { sw: 2.5 });
      P.path(`M${R1(cx - R)} ${R1(base)} A${R1(R)} ${R1(ry)} 0 0 0 ${R1(cx + R)} ${R1(base)}`, cx + R, base + ry, { sw: 2.5 }); P.ellipse(cx, topY, R, ry, { fill: '#fff', stroke: C.line, sw: 2.5 });
      P.line(cx, topY, cx + R, topY, { stroke: C.pur, sw: 2.5 }); P.t(cx + R / 2, topY - ry - 6, `r = ${c.rad}`, { size: 14, b: true, fill: C.pur });
      if (!c.fillTo) P.t(cx + R + 8, (topY + base) / 2 + 5, `h = ${c.h}`, { a: 'start', size: 14, b: true });
      P.t(cx, base + ry + 22, c.name, { size: 15, b: true }); x += 2 * R + (c.fillTo ? 120 : 90);
    });
    let y = base + 70; lines.forEach((l) => { P.t(14, y, l[0], { a: 'start', size: 15, b: true, fill: l[1] }); y += 24; });
    return P.done('cylinder');
  }
  // Closed cylinder surface area -> cans of paint (interpret the quotient).
  add7('MA.7.GR.2.2', (r) => {
    let rad, h, cover, sa100, cans; do { rad = r.int(2, 6); h = r.int(4, 12); cover = r.pick([50, 60, 80, 100]); sa100 = 628 * rad * rad + 628 * rad * h; cans = Math.ceil(sa100 / 100 / cover); } while (Math.ceil((2 * PI * rad * rad + 2 * PI * rad * h) / cover) !== cans || (sa100 / 100) % cover === 0);
    const tops = 628 * rad * rad, side = 628 * rad * h, fullCans = cans - 1, rest = sa100 - fullCans * cover * 100;
    return { type: 'num', answer: cans, formula: 'Cylinder surface area: SA = 2πr² + 2πrh  (π ≈ 3.14)', prompt: `A closed cylindrical water tank has a radius of ${rad} ft and a height of ${h} ft. The whole outside (top, bottom and side) will be painted. One can of paint covers ${cover} square feet. How many cans must be bought? Use 3.14 for π.`,
      reteach: [`**Picture the tank unrolled** (see the net): a circle on top, a circle on the bottom, and the side, which unrolls into a rectangle. The paint has to cover all three.`,
        `**Step 1: Top and bottom.** One circle is π × r × r = 3.14 × ${rad} × ${rad} = ${h2(314 * rad * rad)} sq ft. There are 2 circles: 2 × ${h2(314 * rad * rad)} = ${h2(tops)} sq ft.`,
        `**Step 2: The side.** The rectangle's length is the distance around the circle (2 × 3.14 × ${rad} = ${h2(628 * rad)} ft) and its height is ${h} ft: ${h2(628 * rad)} × ${h} = ${h2(side)} sq ft.`,
        `**Step 3: Total to paint.** ${h2(tops)} + ${h2(side)} = ${h2(sa100)} sq ft.`,
        `**Step 4: How many cans?** ${fullCans} can${fullCans === 1 ? '' : 's'} cover ${fullCans} × ${cover} = ${fullCans * cover} sq ft, which leaves ${h2(rest)} sq ft still unpainted. Stores only sell whole cans, so one more can is needed to finish the job: ${fullCans} + 1 = ${cans}.`,
        `**Answer:** ${cans} cans.`],
      reteachSvg: cylNet(rad, h, [[`2 circles: 2 × 3.14 × ${rad} × ${rad} = ${h2(tops)}`, C.org], [`side: ${h2(628 * rad)} × ${h} = ${h2(side)}`, C.blue], [`total: ${h2(sa100)} sq ft → ${cans} cans of ${cover} sq ft`, C.grn]]) };
  });
  // Cylinder volume: how much more to fill.
  add7('MA.7.GR.2.3', (r) => {
    const rad = r.int(2, 8), h = r.int(6, 15), dep = r.int(2, h - 2), v100 = 314 * rad * rad * (h - dep), ans = h2(v100);
    return { type: 'num', answer: ans, tol: tolFor(v100 / 100, PI * rad * rad * (h - dep)), formula: 'Volume of a cylinder: V = πr²h  (π ≈ 3.14)', prompt: `A cylindrical rain barrel has a radius of ${rad} in and a height of ${h} in. Water fills it to a depth of ${dep} in. How many more cubic inches of water will fill it to the top? Use 3.14 for π.`,
      reteach: [`**Picture it:** the empty space above the water is a shorter cylinder with the same circle on top. That empty part is what we need to fill.`,
        `**Step 1: Height of the empty part.** ${h} − ${dep} = ${h - dep} in.`,
        `**Step 2: Area of the circle (the base).** π × r × r = 3.14 × ${rad} × ${rad} = ${h2(314 * rad * rad)} square inches. Think of it as one thin layer of water.`,
        `**Step 3: Stack the layers.** Volume = base area × height = ${h2(314 * rad * rad)} × ${h - dep} = ${ans} cubic inches.`, `**Answer:** ${ans} cubic inches.`],
      reteachSvg: cylPic([{ name: 'rain barrel', rad, h, fillTo: dep }], [[`empty part: 3.14 × ${rad} × ${rad} × ${h - dep} = ${ans} cu in`, C.grn]]) };
  });
  add7('MA.7.GR.2.3', (r) => {
    let rA, hA, rB, hB; do { rA = r.int(2, 5); hA = r.int(4, 12); rB = r.int(2, 5); hB = r.int(4, 12); } while (rA * rA * hA === rB * rB * hB || rA === rB);
    const vA = 314 * rA * rA * hA, vB = 314 * rB * rB * hB, big = vA > vB ? 'A' : 'B', diff = Math.abs(vA - vB), ans = h2(diff);
    return { type: 'num', answer: ans, tol: tolFor(diff / 100, PI * Math.abs(rA * rA * hA - rB * rB * hB)), formula: 'Volume of a cylinder: V = πr²h  (π ≈ 3.14)', prompt: `Can A has a radius of ${rA} cm and a height of ${hA} cm. Can B has a radius of ${rB} cm and a height of ${hB} cm. How many more cubic centimeters does the larger can hold? Use 3.14 for π.`,
      reteach: [`**The plan:** find how much each can holds (its volume), then subtract to compare. Volume of a cylinder = area of the circle × height.`,
        `**Step 1: Can A.** Circle: 3.14 × ${rA} × ${rA} = ${h2(314 * rA * rA)}. Times the height: ${h2(314 * rA * rA)} × ${hA} = ${h2(vA)} cubic cm.`,
        `**Step 2: Can B.** Circle: 3.14 × ${rB} × ${rB} = ${h2(314 * rB * rB)}. Times the height: ${h2(314 * rB * rB)} × ${hB} = ${h2(vB)} cubic cm.`,
        `**Step 3: Which is larger?** Can ${big}. A taller can isn't always bigger — the radius gets multiplied twice, so it matters a lot.`,
        `**Step 4: Subtract.** ${h2(Math.max(vA, vB))} − ${h2(Math.min(vA, vB))} = ${ans}. **Answer:** ${ans} cubic centimeters.`],
      reteachSvg: cylPic([{ name: 'Can A', rad: rA, h: hA }, { name: 'Can B', rad: rB, h: hB }], [[`A: 3.14 × ${rA} × ${rA} × ${hA} = ${h2(vA)} cu cm`, C.blue], [`B: 3.14 × ${rB} × ${rB} × ${hB} = ${h2(vB)} cu cm`, C.pur], [`difference: ${ans} cu cm`, C.grn]]) };
  });
  // Two-step equations with negatives and fractions.
  add7('MA.7.AR.2.2', (r) => {
    const b = r.pick([2, 3, 4, 5]), a = r.pick([1, 2, 3, 4].filter((x) => gcd(x, b) === 1 && x !== b)), x = b * (r.int(-9, 9) || -3), c = r.int(2, 12), rhs = (a * x) / b - c;
    return { type: 'num', answer: x, prompt: `Solve for x:\n(${a}/${b})x − ${c} = ${neg(rhs)}`,
      reteach: [`**Think of x going through a machine** (see the picture): first it was multiplied by ${a}/${b}, then ${c} was subtracted, and the result was ${neg(rhs)}. To find x, undo those steps in REVERSE order, doing the same thing to both sides.`,
        `**Step 1: Undo the last step (− ${c}).** The opposite of subtracting ${c} is adding ${c}: (${a}/${b})x = ${neg(rhs)} + ${c} = ${neg(rhs + c)}.`,
        `**Step 2: Undo × ${a}/${b}.** Multiply both sides by the reciprocal ${b}/${a} (a fraction times its flip equals 1, leaving just x): x = ${neg(rhs + c)} × ${b}/${a} = ${neg(x)}.`,
        `**Step 3: Check by putting it back in.** (${a}/${b}) × ${par(x)} = ${neg((a * x) / b)}, and ${neg((a * x) / b)} − ${c} = ${neg(rhs)}. ✓`, `**Answer:** x = ${neg(x)}.`],
      reteachSvg: machine('x', [`× ${a}/${b}`, `− ${c}`], neg(rhs), [`+ ${c}`, `× ${b}/${a}`], 'Undo the steps in reverse order') };
  });
  add7('MA.7.AR.2.2', (r) => {
    const k = r.int(2, 6); let m = r.int(1, 9) * r.pick([1, -1]); const x = r.int(-10, 10) || 4; if (x + m === 0) m += (m > 0 ? 1 : -1); const R = -k * (x + m);
    const inner = m < 0 ? `x − ${-m}` : `x + ${m}`;
    return { type: 'num', answer: x, prompt: `Solve for x:\n−${k}(${inner}) = ${neg(R)}`,
      reteach: [`**What happened to x?** First ${m < 0 ? -m + ' was subtracted' : m + ' was added'} (inside the parentheses), then the result was multiplied by −${k}. To find x, undo those steps in REVERSE order.`,
        `**Step 1: Undo × (−${k}).** Divide both sides by −${k}. Remember the sign rules: same signs give a positive, different signs give a negative. ${neg(R)} ÷ (−${k}) = ${neg(x + m)}, so ${inner} = ${neg(x + m)}.`,
        `**Step 2: Undo the ${m < 0 ? 'subtraction' : 'addition'}.** ${m < 0 ? `Add ${-m} to both sides: x = ${neg(x + m)} + ${-m}` : `Subtract ${m} from both sides: x = ${neg(x + m)} − ${m}`} = ${neg(x)}.`,
        `**Step 3: Check.** −${k} × (${neg(x)} ${m < 0 ? '− ' + -m : '+ ' + m}) = −${k} × ${par(x + m)} = ${neg(R)}. ✓`, `**Answer:** x = ${neg(x)}.`],
      reteachSvg: machine('x', [m < 0 ? `− ${-m}` : `+ ${m}`, `× (−${k})`], neg(R), [`÷ (−${k})`, m < 0 ? `+ ${-m}` : `− ${m}`], 'Undo the steps in reverse order') };
  });
  add7('MA.7.AR.2.2', (r) => {
    const start = r.int(-4, 6), drop = r.pick([frac(3, 2), frac(5, 2), frac(3, 4), frac(5, 4), frac(1, 2)]), hrs = r.int(2, 8) * drop.d, end = fsub(frac(start, 1), fmul(drop, frac(hrs, 1))), chg = fsub(end, frac(start, 1));
    return { type: 'num', answer: hrs, prompt: `The temperature at sunset was ${neg(start)}°F. It fell ${fx(drop)}°F every hour until it reached ${fx(end)}°F. Write and solve ${neg(start)} − (${fi(drop)})h = ${fx(end)} to find h, the number of hours.`,
      reteach: [`**What the equation says:** start at ${neg(start)}°F, then take away ${fi(drop)}° for each of the h hours, and you end at ${fx(end)}°F. To find h, undo the steps in reverse order.`,
        `**Step 1: Find the total change.** Subtract the start from both sides: −(${fi(drop)})h = ${fx(end)} − ${par(start)} = ${fx(chg)}. The temperature dropped ${fx(fmul(chg, frac(-1, 1)))} degrees in all.`,
        `**Step 2: How many drops of ${fi(drop)}°?** Divide both sides by −${fi(drop)}. Dividing by a fraction means multiplying by its flip: ${fx(chg)} × (−${drop.d}/${drop.n}) = ${hrs}. (A negative divided by a negative is positive, which makes sense: hours can't be negative.)`,
        `**Step 3: Check.** ${neg(start)} − ${fi(drop)} × ${hrs} = ${neg(start)} − ${fx(fmul(drop, frac(hrs, 1)))} = ${fx(end)}. ✓`, `**Answer:** h = ${hrs} hours.`],
      reteachSvg: machine('h', [`× (−${fi(drop)})`, `+ ${par(start)}`], fx(end), [`− ${par(start)}`, `÷ (−${fi(drop)})`], 'Undo the steps in reverse order') };
  });
  // Two-step inequality with a negative coefficient (sign flip).
  add7('MA.7.AR.2.1', (r) => {
    const a = r.int(2, 7), q = (r.int(1, 8)) * r.pick([1, -1]), b = r.int(-12, 15), op = r.pick(['≥', '>', '≤', '<']), c = -a * q + b;
    const flip = { '≥': '≤', '>': '<', '≤': '≥', '<': '>' }[op]; const ok = `x ${flip} ${neg(q)}`;
    const bTxt = b < 0 ? ` − ${-b}` : b > 0 ? ` + ${b}` : ''; const strict = op === '>' || op === '<', left = flip === '≤' || flip === '<';
    const tv = left ? q - 1 : q + 1;
    return { type: 'mc', answer: ok, choices: mc(ok, [`x ${op} ${neg(q)}`, `x ${flip} ${neg(-q)}`, `x ${op} ${neg(-q)}`], r), prompt: `Solve the inequality:\n−${a}x${bTxt} ${op} ${neg(c)}`,
      reteach: [`**Solve it like an equation, with one special rule:** whenever you multiply or divide both sides by a NEGATIVE number, flip the inequality sign. (Example: 2 < 3, but −2 > −3.)`,
        b ? `**Step 1: Move the constant.** ${b < 0 ? 'Add ' + -b + ' to' : 'Subtract ' + b + ' from'} both sides: −${a}x ${op} ${neg(c - b)}.` : `**Step 1:** There is no constant to move: −${a}x ${op} ${neg(c)}.`,
        `**Step 2: Divide by −${a} and FLIP the sign.** ${neg(c - b)} ÷ (−${a}) = ${neg(q)}, and ${op} turns into ${flip}: x ${flip} ${neg(q)}.`,
        `**Step 3: Test a number to be sure.** Try x = ${neg(tv)}, which is on the shaded side: −${a} × ${par(tv)}${bTxt} = ${neg(-a * tv + b)}, and ${neg(-a * tv + b)} ${op} ${neg(c)} is true. ✓`,
        `**Step 4: Read the number line.** ${strict ? 'An open dot means ' + neg(q) + ' itself is NOT included.' : 'A closed dot means ' + neg(q) + ' itself IS included.'} The arrow points to all the other solutions.`],
      reteachSvg: numLine(q - 6, q + 6, { title: `x ${flip} ${neg(q)}`, ray: { from: q, dir: left ? -1 : 1 }, marks: [{ v: q, dot: strict ? 'open' : 'closed', label: neg(q) + (strict ? ' (open: not included)' : ' (closed: included)') }], note: 'Dividing by a negative flipped the sign.' }) };
  });
  add7('MA.7.AR.2.1', (r) => {
    const card = 5 * r.int(10, 20), each = r.pick([850, 950, 1150, 1250, 1375, 725]) / 100, keep = r.int(5, 15), maxv = (card - keep) / each, ans = Math.floor(maxv + 1e-9); const who = nm(r);
    return { type: 'num', answer: ans, prompt: `${who} has a $${card} gift card. Each movie ticket costs $${each.toFixed(2)}. ${who} wants at least $${keep} left on the card for snacks. Write and solve ${card} − ${each.toFixed(2)}t ≥ ${keep}. What is the greatest number of tickets ${who} can buy?`,
      reteach: [`**What the inequality says:** start with $${card}, take away $${each.toFixed(2)} for each of the t tickets, and the money left must be AT LEAST $${keep}.`,
        `**Step 1: Subtract ${card} from both sides.** −${each.toFixed(2)}t ≥ ${neg(keep - card)}.`,
        `**Step 2: Divide by −${each.toFixed(2)} and FLIP the sign** (dividing by a negative always flips it): t ≤ ${neg(keep - card)} ÷ (−${each.toFixed(2)}) ≈ ${trim(Math.round(maxv * 100) / 100)}.`,
        `**Step 3: Think about the story.** You can't buy part of a ticket, so t must be a whole number that is no more than ${trim(Math.round(maxv * 100) / 100)}. The biggest one is ${ans}.`,
        `**Step 4: Check both sides of the line.** ${ans} tickets leave $${(card - each * ans).toFixed(2)} (at least $${keep} ✓). ${ans + 1} tickets would leave only $${(card - each * (ans + 1)).toFixed(2)} ✗.`, `**Answer:** ${ans} tickets.`],
      reteachSvg: numLine(0, ans + 2, { title: `t ≤ ${trim(Math.round(maxv * 100) / 100)} and t must be a whole number`, seg: [0, maxv], marks: Array.from({ length: ans + 1 }, (_, i) => ({ v: i, dot: 'closed', color: C.grn })).concat([{ v: maxv, dot: 'open', color: C.org, label: `≈ ${trim(Math.round(maxv * 100) / 100)}` }, { v: ans + 1, dot: 'x' }]), note: `Green dots: ticket counts that work. ✕ ${ans + 1} tickets leaves less than $${keep}.` }) };
  });
  // percent bars
  function pctBars(rows, title) { // rows: [{ label, parts: [[value, fill, stroke, dash]], note }]
    const P = Pic(); const lw = Math.max(...rows.map((r) => tw(r.label, 15, true))) + 22, max = Math.max(...rows.map((r) => r.parts.reduce((s, p) => s + p[0], 0))), k = 300 / max; let y = 8;
    if (title) { P.t(14, y + 16, title, { a: 'start', size: 15, b: true, fill: C.mute }); y += 30; }
    rows.forEach((r) => { P.t(14, y + 22, r.label, { a: 'start', size: 15, b: true }); let x = 14 + lw; r.parts.forEach((p) => { P.rect(x, y, p[0] * k, 32, { fill: p[1], stroke: p[2] || C.line, dash: p[3], rx: 0 }); x += p[0] * k; }); if (r.note) P.t(x + 10, y + 22, r.note, { a: 'start', size: 14, b: true, fill: r.noteColor || C.ink }); y += 44; });
    return P.done(title || 'percent bars');
  }
  // Multi-step percent: markup then markdown; percent error; successive change.
  add7('MA.7.AR.3.1', (r) => {
    const C0 = 20 * r.int(1, 6), up = r.pick([25, 40, 50, 60, 75]), off = r.pick([10, 20, 25, 30]); const retail = C0 * (100 + up), sale = retail * (100 - off) / 100; // cents
    return { type: 'num', answer: c2(sale), tol: 0.005, formula: 'Markup price = cost × (1 + markup %)  ·  Sale price = price × (1 − discount %)', prompt: `A store buys a skateboard for ${C0}.00 and marks the price up ${up}%. Later, the skateboard goes on sale for ${off}% off the marked-up price. What is the sale price? (dollars and cents)`,
      reteach: [`**Two changes, one after the other.** First the price goes UP by ${up}% of $${C0}. Then it goes DOWN by ${off}% of the NEW price. Work them one at a time.`,
        `**Step 1: Find the markup.** ${up}% means ${up} out of 100, or ${up / 100}. ${up / 100} × $${C0} = $${c2(C0 * up)}.`,
        `**Step 2: Marked-up price.** $${C0}.00 + $${c2(C0 * up)} = $${c2(retail)}.`,
        `**Step 3: Find the discount.** ${off}% of the marked-up price: ${off / 100} × $${c2(retail)} = $${c2(retail * off / 100)}.`,
        `**Step 4: Sale price.** $${c2(retail)} − $${c2(retail * off / 100)} = $${c2(sale)}.`,
        `**Watch out:** you can't just do ${up}% − ${off}% = ${up - off}%, because the ${off}% is taken from a different (bigger) amount. **Answer:** $${c2(sale)}.`],
      reteachSvg: pctBars([{ label: 'Store cost', parts: [[C0 * 100, C.lb, C.blue]], note: `$${C0}.00` }, { label: `Up ${up}%`, parts: [[C0 * 100, C.lb, C.blue], [C0 * up, C.lo, C.org]], note: `$${c2(retail)}`, noteColor: C.org }, { label: `Then ${off}% off`, parts: [[sale, C.lg, C.grn], [retail - sale, C.lr, C.red, true]], note: `$${c2(sale)}`, noteColor: C.grn }], `Orange: +$${c2(C0 * up)} markup. Red dashed: −$${c2(retail * off / 100)} discount.`) };
  });
  add7('MA.7.AR.3.1', (r) => {
    const A = r.pick([40, 50, 80, 125, 200, 250, 400]), errs = [2, 4, 5, 6, 8, 10, 12, 15, 20].filter((p) => (A * p) % 100 === 0), p = r.pick(errs.length ? errs : [10]), E = A + (A * p / 100) * r.pick([1, -1]); const who = nm(r);
    const P = Pic(); const lo = Math.min(A, E), hi = Math.max(A, E), span = hi - lo, X = (v) => 40 + 420 * (v - (lo - span)) / (3 * span), ly = 70;
    P.line(20, ly, 480, ly, { sw: 2 }); [[A, 'actual', C.grn], [E, 'estimate', C.org]].forEach((m) => { P.circle(X(m[0]), ly, 7, { fill: m[2], stroke: m[2] }); P.t(X(m[0]), ly - 34, m[1], { size: 14, b: true, fill: m[2] }); P.t(X(m[0]), ly - 16, String(m[0]), { size: 14, b: true, fill: m[2] }); });
    P.line(X(lo), ly + 18, X(hi), ly + 18, { stroke: C.pur, sw: 2.5 }); P.line(X(lo), ly + 12, X(lo), ly + 24, { stroke: C.pur, sw: 2.5 }); P.line(X(hi), ly + 12, X(hi), ly + 24, { stroke: C.pur, sw: 2.5 });
    P.t((X(lo) + X(hi)) / 2, ly + 42, `off by ${span}`, { size: 14, b: true, fill: C.pur });
    P.t(14, ly + 74, `Percent error = ${span} ÷ ${A} (the ACTUAL amount) = ${trim(span / A)} = ${p}%`, { a: 'start', size: 15, b: true, fill: C.ink });
    return { type: 'num', answer: p, formula: 'Percent error = |estimate − actual| ÷ actual × 100%', prompt: `${who} estimated that a jar holds ${E} jelly beans. The actual number was ${A}. What is the percent error of ${who}'s estimate? (Type just the number.)`,
      reteach: [`**What percent error means:** how far off the estimate was, compared to the ACTUAL amount, written as a percent.`,
        `**Step 1: How far off?** Find the distance between the estimate and the actual number (always positive): |${E} − ${A}| = ${span}.`,
        `**Step 2: Compare it to the actual amount.** Divide by the actual number, ${A} (not the estimate): ${span} ÷ ${A} = ${trim(span / A)}.`,
        `**Step 3: Change to a percent.** Multiply by 100: ${trim(span / A)} × 100 = ${p}.`, `**Answer:** ${p}% error.`],
      reteachSvg: P.done('percent error number line') };
  });
  add7('MA.7.AR.3.1', (r) => {
    const p = r.pick([10, 20, 25, 30, 40, 50]), q = r.pick([10, 20, 25, 30, 40, 50]), net = (100 + p) * (100 - q) / 100 - 100; const P0 = 40 * r.int(1, 5);
    const after = P0 * (100 + p) / 100, fin = after * (100 - q) / 100; const netT = trim(net).replace('-', '−'); const $m = (v) => (Math.abs(Math.round(v * 100) % 100) === 0 ? String(Math.round(v)) : (Math.round(v * 100) / 100).toFixed(2));
    return { type: 'num', answer: trim(net), formula: 'Percent change = |new − original| ÷ original × 100%', prompt: `A video game's price of ${P0} goes UP ${p}%, and then the new price goes DOWN ${q}%. What is the overall percent change from the original price? (Use a negative number for a decrease.)`,
      reteach: [`**Two changes in a row.** The ${q}% decrease is taken from the NEW, higher price, so the changes don't simply cancel or subtract. Follow the actual dollars.`,
        `**Step 1: Price after going up ${p}%.** ${p}% of $${P0} is $${$m(P0 * p / 100)}. New price: $${P0} + $${$m(P0 * p / 100)} = $${$m(after)}.`,
        `**Step 2: Price after going down ${q}%.** ${q}% of $${$m(after)} is $${$m(after * q / 100)}. Final price: $${$m(after)} − $${$m(after * q / 100)} = $${$m(fin)}.`,
        `**Step 3: Overall change in dollars.** $${$m(fin)} − $${P0} = ${(fin < P0 ? '−$' : '$') + $m(Math.abs(fin - P0))}.`,
        `**Step 4: Compare it to the ORIGINAL price.** ${(fin < P0 ? '−' : '') + $m(Math.abs(fin - P0))} ÷ ${P0} × 100 = ${netT}%.`, `**Answer:** ${netT}% (${net < 0 ? 'a decrease' : net > 0 ? 'an increase' : 'no change'}).`],
      reteachSvg: pctBars([{ label: 'Original', parts: [[P0, C.lb, C.blue]], note: `$${P0}` }, { label: `Up ${p}%`, parts: [[P0, C.lb, C.blue], [after - P0, C.lo, C.org]], note: `$${$m(after)}`, noteColor: C.org }, { label: `Down ${q}%`, parts: [[fin, C.lg, C.grn], [after - fin, C.lr, C.red, true]], note: `$${$m(fin)}`, noteColor: C.grn }], `Compare the final bar to the original bar: ${netT}%`) };
  });
  // Unit rates with complex fractions, then use the rate.
  add7('MA.7.AR.3.2', (r) => {
    const dist = r.pick([frac(2, 3), frac(3, 4), frac(5, 6), frac(3, 8), frac(5, 4), frac(7, 8)]), time = r.pick([frac(1, 4), frac(1, 6), frac(1, 3), frac(2, 5), frac(3, 10)]);
    const rate = fdiv(dist, time), T = r.pick([frac(3, 2), frac(5, 2), frac(9, 4), frac(2, 1), frac(4, 3)]), far = fmul(rate, T); const who = nm(r);
    return { type: 'num', answer: far, formula: 'Unit rate = distance ÷ time  ·  Distance = rate × time', prompt: `${who} bikes ${fi(dist)} mile every ${fi(time)} hour. At this rate, how many miles will ${who} bike in ${fx(T)} hours? (fraction or mixed number)`,
      reteach: [`**The plan:** first find the UNIT RATE — how far ${who} goes in exactly 1 hour. Then use it for ${fx(T)} hours.`,
        `**Step 1: Set up the unit rate.** Miles per hour = miles ÷ hours = (${fi(dist)}) ÷ (${fi(time)}).`,
        `**Step 2: Divide fractions by multiplying by the flip.** ${fi(dist)} × ${time.d}/${time.n} = ${dist.n * time.d}/${dist.d * time.n} = ${fx(rate)} miles in 1 hour.`,
        `**Step 3: Use the rate.** In ${fx(T)} hours: ${fx(rate)} × ${fx(T)} = ${fimp(rate)} × ${fimp(T)} = ${fx(far)} miles.`, `**Answer:** ${fx(far)} miles.`],
      reteachSvg: dnl('miles', 'hours', [{ top: '0', bot: '0' }, { top: fi(dist), bot: fi(time) }, { top: fx(rate), bot: '1', hi: true }, { top: fx(far), bot: fx(T), hi: 'ans' }], 'Double number line: find 1 hour first') };
  });
  add7('MA.7.AR.3.2', (r) => {
    const cups = r.pick([frac(3, 4), frac(2, 3), frac(1, 2), frac(5, 6), frac(3, 2)]), lbs = r.pick([frac(1, 3), frac(2, 5), frac(3, 8), frac(1, 4), frac(5, 8)]); const rate = fdiv(cups, lbs);
    return { type: 'num', answer: rate, formula: 'Unit rate = quantity A ÷ quantity B', prompt: `A trail-mix recipe uses ${fx(cups)} measuring cup of raisins for every ${fi(lbs)} pound of peanuts. How many measuring cups of raisins are used per 1 pound of peanuts? (fraction or mixed number)`,
      reteach: [`**What "per 1 pound" means:** we want the amount of raisins that goes with exactly 1 whole pound of peanuts. That's a unit rate: cups ÷ pounds.`,
        `**Step 1: Set it up.** (${fx(cups)}) ÷ (${fi(lbs)}).`,
        `**Step 2: Divide by multiplying by the flip.** The flip of ${fi(lbs)} is ${lbs.d}/${lbs.n}: ${fimp(cups)} × ${lbs.d}/${lbs.n} = ${cups.n * lbs.d}/${cups.d * lbs.n}.`,
        `**Step 3: Simplify.** ${cups.n * lbs.d}/${cups.d * lbs.n} = ${fx(rate)}. It makes sense that it's bigger than ${fx(cups)}, because 1 pound is more than ${fi(lbs)} pound.`,
        `**Answer:** ${fx(rate)} measuring cups per pound.`],
      reteachSvg: dnl('raisins (cups)', 'peanuts (lb)', [{ top: '0', bot: '0' }, { top: fx(cups), bot: fi(lbs) }, { top: fx(rate), bot: '1', hi: 'ans' }], `Scale up from ${fi(lbs)} lb to 1 lb: × ${lbs.d}/${lbs.n}`) };
  });
  // Compound probability (independent events).
  add7('MA.7.DP.2.3', (r) => {
    const k = r.pick([3, 4, 5, 6, 8]), want = r.pick([['an even number', 3, [2, 4, 6]], ['a number greater than 4', 2, [5, 6]], ['a 1 or a 2', 2, [1, 2]], ['a prime number (2, 3 or 5)', 3, [2, 3, 5]]]);
    const ans = fmul(frac(1, k), frac(want[1], 6));
    const rows = ['red'].concat(Array.from({ length: k - 1 }, (_, i) => 'section ' + (i + 2)));
    return { type: 'num', answer: ans, formula: 'P(A and B) = P(A) × P(B)  ·  P(event) = favorable ÷ total', prompt: `A spinner has ${k} equal sections, and exactly one section is red. You spin the spinner AND roll a fair number cube (1–6). What is the probability of landing on red AND rolling ${want[0]}? Write a fraction in simplest form.`,
      reteach: [`**Picture every possible result** (see the grid): each row is a spinner section and each column is a number on the cube. Every square is one outcome, and they are all equally likely.`,
        `**Step 1: Count all outcomes.** ${k} sections × 6 numbers = ${6 * k} squares.`,
        `**Step 2: Count the ones we want.** Only the red row works, and in that row only the columns ${want[2].join(', ')} work: ${want[1]} squares.`,
        `**Step 3: Probability = wanted ÷ total.** ${want[1]}/${6 * k}. (Shortcut: P(red) × P(${want[0]}) = 1/${k} × ${want[1]}/6 = ${want[1]}/${6 * k}. We can multiply because the spinner doesn't change the cube.)`,
        `**Step 4: Simplify.** ${want[1]}/${6 * k} = ${fi(ans)}. **Answer:** ${fi(ans)}.`],
      reteachSvg: cellGrid(rows, ['1', '2', '3', '4', '5', '6'], (i, j) => (i === 0 && want[2].includes(j + 1) ? '#a78bfa' : i === 0 ? C.lr : null), { rowHead: true, colHead: true, cell: 36, title: 'Spinner (rows) × number cube (columns)', notes: [`${6 * k} equally likely outcomes; purple = red AND ${want[0]}: ${want[1]}`, `P = ${want[1]}/${6 * k} = ${fi(ans)}`] }) };
  });
  add7('MA.7.DP.2.3', (r) => {
    const R = r.int(2, 6), B = r.int(2, 6), Gn = r.int(1, 5), T = R + B + Gn, ans = fmul(frac(R, T), frac(B, T));
    const lab = (i) => (i < R ? 'R' : i < R + B ? 'B' : 'G');
    return { type: 'num', answer: ans, formula: 'P(A and B) = P(A) × P(B)  ·  P(event) = favorable ÷ total', prompt: `A bag has ${R} red, ${B} blue and ${Gn} green marbles. You pick one marble, put it BACK, and pick again. What is the probability that the first is red and the second is blue? Write a fraction in simplest form.`,
      reteach: [`**Why the marble going back matters:** the bag is exactly the same for both picks, so the first pick doesn't change the second.`,
        `**Step 1: Count the marbles.** ${R} + ${B} + ${Gn} = ${T} marbles.`,
        `**Step 2: First pick red.** ${R} of the ${T} marbles are red: P(red) = ${R}/${T}.`,
        `**Step 3: Second pick blue.** ${B} of the ${T} marbles are blue: P(blue) = ${B}/${T}.`,
        `**Step 4: Both must happen, so multiply.** ${R}/${T} × ${B}/${T} = ${R * B}/${T * T}. In the grid that's ${R} red rows × ${B} blue columns = ${R * B} purple squares out of ${T} × ${T} = ${T * T}.`,
        `**Step 5: Simplify.** ${R * B}/${T * T}${fi(ans) === R * B + '/' + T * T ? ' is already in simplest form' : ' = ' + fi(ans)}. **Answer:** ${fi(ans)}.`],
      reteachSvg: cellGrid(Array.from({ length: T }, (_, i) => lab(i)), Array.from({ length: T }, (_, i) => lab(i)), (i, j) => (i < R && lab(j) === 'B' ? '#a78bfa' : i < R ? C.lr : lab(j) === 'B' ? C.lb : null), { rowHead: true, colHead: true, cell: T > 12 ? 22 : 28, title: '1st pick (rows) × 2nd pick (columns)', notes: [`${T} × ${T} = ${T * T} equally likely pairs`, `purple = red first AND blue second: ${R} × ${B} = ${R * B}`] }) };
  });
  // Sample space of a multi-part choice.
  add7('MA.7.DP.2.1', (r) => {
    const s = r.int(2, 5), d = r.int(2, 4), t = r.int(2, 4);
    return { type: 'num', answer: s * d * t, formula: 'Fundamental Counting Principle: total outcomes = (choices 1) × (choices 2) × …', prompt: `A lunch special lets you choose 1 of ${s} sandwiches, 1 of ${d} drinks and 1 of ${t} sides. How many different lunch combinations are in the sample space?`,
      reteach: [`**Picture it as a tree or a grid:** every sandwich can go with every drink, and every sandwich-drink pair can go with every side.`,
        `**Step 1: Sandwich-drink pairs.** Each of the ${s} sandwiches pairs with ${d} drinks: ${s} × ${d} = ${s * d} pairs (the squares in the grid).`,
        `**Step 2: Add the sides.** Each of those ${s * d} pairs can have any of the ${t} sides: ${s * d} × ${t} = ${s * d * t}.`,
        `**Why multiply?** Each new choice multiplies the number of branches on the tree. **Answer:** ${s * d * t} combinations.`],
      reteachSvg: cellGrid(Array.from({ length: s }, (_, i) => 'sandwich ' + (i + 1)), Array.from({ length: d }, (_, i) => 'drink ' + (i + 1)), () => C.lb, { rowHead: true, colHead: true, cell: 70, title: 'Every sandwich-drink pair is one square', notes: [`${s} × ${d} = ${s * d} squares, and each square has ${t} sides to choose from`, `${s * d} × ${t} = ${s * d * t} combinations`] }) };
  });
  // Multi-step rational-number context.
  add7('MA.7.NSO.2.3', (r) => {
    const start = -(r.int(3, 12) * 10 + 5), rate = r.pick([frac(5, 2), frac(15, 4), frac(10, 3), frac(9, 2)]), t = rate.d * r.int(2, 5), rise = fmul(rate, frac(t, 1)), drop = r.int(6, 25), mid = fadd(frac(start, 1), rise), end = fsub(mid, frac(drop, 1));
    const P = Pic(); const vals = [[0, 'sea level 0 m', C.blue], [start, `start ${neg(start)} m`, C.ink], [num(mid), `after rising ${fx(mid)} m`, C.org], [num(end), `final ${fx(end)} m`, C.grn]];
    const top = Math.max(0, num(mid)), bot = Math.min(start, num(end)); const sc = 260 / (top - bot || 1); const ys = vals.map((v) => 24 + (top - v[0]) * sc);
    const ord = ys.map((y, i) => [y, i]).sort((a, b) => a[0] - b[0]); for (let i = 1; i < ord.length; i++) if (ord[i][0] - ord[i - 1][0] < 24) ord[i][0] = ord[i - 1][0] + 24; ord.forEach((o) => { ys[o[1]] = o[0]; });
    P.line(60, 14, 60, Math.max(...ys) + 14, { sw: 2.5 }); vals.forEach((v, i) => { P.line(52, ys[i], 68, ys[i], { stroke: v[2], sw: 3 }); P.t(80, ys[i] + 5, v[1], { a: 'start', size: 14, b: true, fill: v[2] }); });
    P.arrow(40, ys[1], 40, ys[2] + 4, { stroke: C.org, sw: 2.5 }); P.arrow(30, ys[2], 30, ys[3] - 4, { stroke: C.red, sw: 2.5 });
    P.t(14, Math.max(...ys) + 44, `up ${fx(rate)} × ${t} = ${fx(rise)} m, then down ${drop} m`, { a: 'start', size: 14, b: true, fill: C.mute });
    return { type: 'num', answer: end, prompt: `A submarine is at ${neg(start)} m (below sea level). It rises at ${fx(rate)} m per minute for ${t} minutes, then dives ${drop} m. What is its final elevation in meters? (fraction, mixed number or decimal)`,
      reteach: [`**Picture a vertical number line** (sea level is 0). Below sea level is negative. Rising moves UP (add), diving moves DOWN (subtract).`,
        `**Step 1: How far does it rise?** ${fx(rate)} m each minute for ${t} minutes: ${fimp(rate)} × ${t} = ${fx(rise)} m.`,
        `**Step 2: Where is it after rising?** ${neg(start)} + ${fx(rise)} = ${fx(mid)} m. (It's still ${num(mid) < 0 ? 'below' : 'at or above'} sea level.)`,
        `**Step 3: Then it dives ${drop} m.** ${fx(mid)} − ${drop} = ${fx(end)} m.`,
        `**Answer:** ${fx(end)} m${end.d === 1 ? '' : ' (' + trim(end.n / end.d).replace('-', '−') + ')'}.`], accept: [trim(end.n / end.d)],
      reteachSvg: P.done('submarine number line') };
  });

  // ---------------- retire a few one-step drills (FAST-level versions replace them) ----------------
  const retired = [];
  function retire(G, code, probe) {
    const list = G[code] || []; const i = list.findIndex((g) => !g.fast && String(g(WW.rng('probe|' + code)).prompt).includes(probe));
    if (i >= 0 && list.length > 1) { list.splice(i, 1); retired.push(code); }
  }
  retire(G5, 'MA.5.NSO.1.3', 'is the same as how many');
  retire(G5, 'MA.5.FR.1.1', 'Which division problem');
  retire(G5, 'MA.5.GR.4.1', 'Start at the origin');
  retire(G7, 'MA.7.NSO.1.1', '^0');
  retire(G7, 'MA.7.DP.1.2', 'How many more push-ups');
  retire(G7, 'MA.7.DP.2.2', 'Which word best describes');
  WW.retiredGens = retired;

  // ---------------- final wording pass on every math item (grade 5 and 7) ----------------
  // Random numbers can land on 1 or on a number that starts with a vowel sound, so fix "1 feet" -> "1 foot",
  // "1 pounds are" -> "1 pound is", and "a 8 ft" / "a 18% tip" -> "an 8 ft" / "an 18% tip" in prompts, choices and reteaches.
  const SING = { feet: 'foot', inches: 'inch', people: 'person', batches: 'batch', boxes: 'box', buses: 'bus' };
  const UNITS = 'tens|ones|hundreds|feet|inches|yards|miles|pounds|ounces|gallons|quarts|pints|cups|meters|centimeters|kilometers|millimeters|grams|kilograms|liters|milliliters|hours|minutes|seconds|days|weeks|years|thousandths|hundredths|tenths|pieces|bags|bottles|layers|cubes|students|people|players|shows|lawns|crates|boxes|rows|seats|tickets|sessions|slices|servings|batches|buses|marbles|tiles|books|cans|bracelets|bookmarks|jars|sections';
  const reOne = new RegExp('(^|[^\\d.,/\u2212-])\\b1 (' + UNITS + ')\\b( are| were)?', 'g');
  const reAn = /\b([Aa]) (?=\$?(8|1[18](?![\d.]|,\d)|1[18],\d{3}(?![\d,])))/g;
  const polishText = (s) => (typeof s === 'string' ? s.replace(reOne, (m, pre, w, verb) => pre + '1 ' + (SING[w] || w.replace(/s$/, '')) + (verb ? (verb === ' are' ? ' is' : ' was') : '')).replace(reAn, '$1n ') : s);
  function polish(it) {
    it.prompt = polishText(it.prompt);
    if (Array.isArray(it.reteach)) it.reteach = it.reteach.map(polishText);
    if (Array.isArray(it.choices)) { it.choices = it.choices.map(polishText); if (typeof it.answer === 'string') it.answer = polishText(it.answer); }
    return it;
  }
  [G5, G7].forEach((G) => Object.keys(G).forEach((code) => { G[code] = G[code].map((g) => { const w = (r) => polish(g(r)); return Object.assign(w, g); }); }));
  WW.polishMathText = polishText;
  WW.reteachSvgHelpers = { ladder, groups, fbars, exprSteps, machine, numLine, dnl, cellGrid };
})();
