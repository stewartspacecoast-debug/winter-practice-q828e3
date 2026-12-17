/* util.js - seeded RNG, fraction math, answer parsing/grading. Runs in browser and Node. */
(function () {
  const WW = (globalThis.WW = globalThis.WW || {});

  // ---------- seeded random ----------
  function hashStr(s) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    return h >>> 0;
  }
  function rng(seed) {
    let a = typeof seed === 'string' ? hashStr(seed) : (seed >>> 0);
    const f = function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    f.int = (lo, hi) => lo + Math.floor(f() * (hi - lo + 1));          // inclusive
    f.pick = (arr) => arr[Math.floor(f() * arr.length)];
    f.shuffle = (arr) => { const x = arr.slice(); for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(f() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; };
    return f;
  }

  // ---------- rational numbers ----------
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) { [a, b] = [b, a % b]; } return a || 1; };
  const lcm = (a, b) => (a / gcd(a, b)) * b;
  function frac(n, d) { if (d < 0) { n = -n; d = -d; } const g = gcd(n, d); return { n: n / g, d: d / g }; }
  const fadd = (x, y) => frac(x.n * y.d + y.n * x.d, x.d * y.d);
  const fsub = (x, y) => frac(x.n * y.d - y.n * x.d, x.d * y.d);
  const fmul = (x, y) => frac(x.n * y.n, x.d * y.d);
  const fdiv = (x, y) => frac(x.n * y.d, x.d * y.n);
  const feq = (x, y) => x.n * y.d === y.n * x.d;
  // "3/4", "1 3/4" (mixed), "5"
  function fstr(x) {
    if (x.d === 1) return String(x.n);
    if (Math.abs(x.n) > x.d) { const w = Math.trunc(x.n / x.d); return w + ' ' + Math.abs(x.n % x.d) + '/' + x.d; }
    return x.n + '/' + x.d;
  }
  const fimp = (x) => (x.d === 1 ? String(x.n) : x.n + '/' + x.d); // improper style
  const mixed = (w, n, d) => frac(w * d + n, d);

  // decimal helpers (avoid float noise)
  const dec = (x, places) => { const p = Math.pow(10, places); return (Math.round(x * p) / p).toFixed(places); };
  const trim = (x) => String(parseFloat(Number(x).toFixed(6))); // 2.50 -> "2.5"
  const money = (x) => '$' + Number(x).toFixed(2);
  const commas = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

  // ---------- parsing student input ----------
  // returns {n,d} or null. Accepts 12, 1,234, $4.50, .75, 3/4, 1 3/4, 7/4, "12 cm", "51 bottles.", "x = 8"
  // (a leading "x =" and trailing unit words/punctuation are ignored; "7 7" or "3 R 2" still fail)
  function parseValue(raw) {
    if (raw == null) return null;
    let s = String(raw).trim().toLowerCase();
    if (!s) return null;
    s = s.replace(/[\u2212\u2013]/g, '-').replace(/[$,]/g, '').replace(/\s+/g, ' ').trim()
      .replace(/^[a-z]\s*=\s*/, '')      // "x = 8" -> "8"
      .replace(/(\d)[^\d]*$/, '$1').trim(); // drop trailing unit words / punctuation: "7 years.", "12 sq. ft", "51 bottles" 
    let m;
    if ((m = s.match(/^(-?\d+)\s+(\d+)\s*\/\s*(\d+)$/))) { const w = +m[1], n = +m[2], d = +m[3]; if (!d) return null; return frac((w < 0 ? -1 : 1) * (Math.abs(w) * d + n), d); }
    if ((m = s.match(/^(-?\d+)\s*\/\s*(\d+)$/))) { const d = +m[2]; if (!d) return null; return frac(+m[1], d); }
    if ((m = s.match(/^(-?)(\d*)\.?(\d*)$/)) && (m[2] || m[3])) {
      const ip = m[2] || '0', fp = m[3] || '';
      if (fp.length > 9) return null;
      const d = Math.pow(10, fp.length);
      return frac((m[1] ? -1 : 1) * (parseInt(ip, 10) * d + (fp ? parseInt(fp, 10) : 0)), d);
    }
    return null;
  }
  const fromNumber = (x) => parseValue(String(x));

  function parseList(raw) {
    if (raw == null) return null;
    const parts = String(raw).split(/[,;<>\s]+/).filter(Boolean);
    if (!parts.length) return null;
    const out = parts.map(parseValue);
    return out.some((v) => v === null) ? null : out;
  }
  function parsePair(raw) {
    const m = String(raw || '').match(/(-?\d+(?:\.\d+)?)\s*[, ]\s*(-?\d+(?:\.\d+)?)/);
    return m ? [parseFloat(m[1]), parseFloat(m[2])] : null;
  }

  function normText(s) {
    return String(s || '').toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9\s\-\/\.]/g, ' ')
      .replace(/\b(the|a|an)\b/g, ' ').replace(/\s+/g, ' ').trim().replace(/\.$/, '');
  }

  // ---------- grading ----------
  // item: {type:'mc'|'num'|'short'|'pair'|'numlist', answer, accept?, choices?}
  // response: for mc the chosen choice TEXT; others the typed string.
  // returns {ok:boolean, hint?:string, empty?:boolean}
  function grade(item, response) {
    if (response == null || String(response).trim() === '') return { ok: false, empty: true };
    const r = String(response).trim();
    switch (item.type) {
      case 'mc': return { ok: r === item.answer };
      case 'num': {
        const v = parseValue(r);
        if (!v) {
          if (/\d\s*r\.?\s*\d/i.test(r)) return { ok: false, hint: 'Write the remainder as a fraction (like 3 2/5), not with an "R".' };
          return { ok: false, hint: 'Type your answer as a number (like 12, 4.5, or 3/4).' };
        }
        const answers = [item.answer].concat(item.accept || []).map((a) => (typeof a === 'object' ? a : parseValue(a)));
        const tol = Number(item.tol) || 0; // absolute tolerance for rounded / pi answers
        const ok = answers.some((a) => a && (tol ? Math.abs(v.n / v.d - a.n / a.d) <= tol + 1e-9 : feq(v, a)));
        if (!ok && item.simplestHint && v.d !== 1 && gcd(v.n, v.d) !== 1) return { ok: false, hint: 'Check that your fraction is in simplest form.' };
        return { ok };
      }
      case 'pair': {
        const p = parsePair(r); const a = item.answer;
        if (!p) return { ok: false, hint: 'Type an ordered pair like (3, 5).' };
        if (p[0] === a[0] && p[1] === a[1]) return { ok: true };
        if (p[0] === a[1] && p[1] === a[0]) return { ok: false, hint: 'Careful: the x-coordinate (across) comes first, then y (up).' };
        return { ok: false };
      }
      case 'numlist': {
        const l = parseList(r); if (!l) return { ok: false, hint: 'Type the numbers separated by commas.' };
        const a = item.answer.map(fromNumber);
        return { ok: l.length === a.length && l.every((v, i) => feq(v, a[i])) };
      }
      case 'short': {
        const n = normText(r);
        const list = [item.answer].concat(item.accept || []).map(normText);
        if (list.includes(n)) return { ok: true };
        // numeric short answers: "7 years" or "7" matches an answer of "7"
        const v = parseValue(r);
        if (v && [item.answer].concat(item.accept || []).some((a) => /\d/.test(String(a)) && parseValue(a) && feq(parseValue(a), v))) return { ok: true };
        return { ok: false };
      }
    }
    return { ok: false };
  }

  Object.assign(WW, { hashStr, rng, gcd, lcm, frac, fadd, fsub, fmul, fdiv, feq, fstr, fimp, mixed, dec, trim, money, commas, parseValue, parseList, parsePair, normText, grade, fromNumber });
})();
