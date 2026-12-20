/* gen-math7.js - Grade 7 math generators, one or more per B.E.S.T. MA.7 benchmark (Keira).
   Same contract as gen-math.js: gen(r) -> {type, prompt, answer, [accept], [choices], [tol], reteach:[steps]}.
   Pi problems say "use 3.14" and accept a small tolerance so a calculator pi answer is also right. */
(function () {
  const WW = globalThis.WW;
  const { frac, fadd, fsub, fmul, fdiv, fstr, fimp, gcd, trim, money, commas } = WW;
  const G = (WW.mathGens7 = WW.mathGens7 || {});
  const add = (code, fn) => { (G[code] = G[code] || []).push(fn); };
  const uniq = (arr) => Array.from(new Set(arr.map(String)));
  function mc(answer, distract, r) {
    const d = uniq(distract).filter((x) => x !== String(answer));
    return r.shuffle([String(answer)].concat(d.slice(0, 3)));
  }
  const names = ['Maya', 'Jordan', 'Sofia', 'Carlos', 'Ava', 'Noah', 'Lily', 'Marcus', 'Priya', 'Owen', 'Zoe', 'Leo', 'Ana', 'Dev', 'Tessa', 'Malik'];
  const nm = (r) => r.pick(names);
  const neg = (n) => (n < 0 ? '−' + Math.abs(n) : String(n));            // pretty minus
  const par = (n) => (n < 0 ? '(' + neg(n) + ')' : String(n));            // wrap negatives
  const fs = (f) => (f.n < 0 ? '−' + fimp({ n: -f.n, d: f.d }) : fimp(f)); // improper fraction, pretty minus
  const fpar = (f) => (f.n < 0 ? '(' + fs(f) + ')' : fs(f));
  const r2 = (x) => Math.round(x * 100) / 100, r1 = (x) => Math.round(x * 10) / 10;
  const nz = (r, lo, hi) => { let v = 0; while (v === 0) v = r.int(lo, hi); return v; };
  const term = (c, first) => { // linear term text for coefficient c (number or frac)
    const f = typeof c === 'object' ? c : frac(c, 1);
    const abs = { n: Math.abs(f.n), d: f.d };
    const body = abs.n === 1 && abs.d === 1 ? 'x' : abs.d === 1 ? abs.n + 'x' : '(' + fimp(abs) + ')x';
    if (first) return (f.n < 0 ? '−' : '') + body;
    return (f.n < 0 ? ' − ' : ' + ') + body;
  };
  const cst = (c, first) => { const f = typeof c === 'object' ? c : frac(c, 1); if (f.n === 0) return ''; const a = fimp({ n: Math.abs(f.n), d: f.d }); return first ? (f.n < 0 ? '−' : '') + a : (f.n < 0 ? ' − ' : ' + ') + a; };
  const lin = (a, b) => { const A = typeof a === 'object' ? a : frac(a, 1); if (A.n === 0) return cst(b, true) || '0'; return term(A, true) + cst(b, false); };

  // ===================== NSO =====================
  add('MA.7.NSO.1.1', (r) => {
    const b = r.int(2, 5), m = r.int(2, 5), n = r.int(2, 4);
    return { type: 'num', answer: m + n, formula: 'Product of Powers: a^m × a^n = a^(m + n)', prompt: `Use the Laws of Exponents. Fill in the missing exponent:\n${b}^${m} × ${b}^${n} = ${b}^?`,
      reteach: ['When you MULTIPLY powers with the same base, keep the base and ADD the exponents.', `${b}^${m} means ${m} factors of ${b}, and ${b}^${n} means ${n} more factors of ${b}.`, `${m} + ${n} = ${m + n}, so the product is ${b}^${m + n}.`] };
  });
  add('MA.7.NSO.1.1', (r) => {
    const b = r.int(2, 4), m = r.int(2, 3), n = r.int(2, 3);
    return { type: 'num', answer: m * n, formula: 'Power of a Power: (a^m)^n = a^(m × n)', prompt: `Fill in the missing exponent:\n(${b}^${m})^${n} = ${b}^?`,
      reteach: ['A power raised to a power: keep the base and MULTIPLY the exponents.', `(${b}^${m})^${n} is ${n} groups of ${b}^${m}, so there are ${m} × ${n} factors of ${b}.`, `${m} × ${n} = ${m * n}, so the answer is ${b}^${m * n}.`] };
  });
  add('MA.7.NSO.1.1', (r) => {
    const b = r.int(2, 6), n = r.int(1, 3), m = n + r.int(1, 2), e = m - n, ans = Math.pow(b, e);
    return { type: 'num', answer: ans, formula: 'Quotient of Powers: a^m ÷ a^n = a^(m − n)', prompt: `Evaluate: ${b}^${m + 2} ÷ ${b}^${n + 2}`,
      reteach: ['When you DIVIDE powers with the same base, keep the base and SUBTRACT the exponents.', `${m + 2} − ${n + 2} = ${e}, so the quotient is ${b}^${e}.`, `${b}^${e} = ${ans}.`] };
  });
  add('MA.7.NSO.1.1', (r) => {
    let a = r.int(1, 4), b = a + r.int(1, 3); while (gcd(a, b) !== 1) b++; const n = r.int(2, 3), ans = frac(Math.pow(a, n), Math.pow(b, n));
    return { type: 'num', answer: ans, prompt: `Evaluate (${a}/${b})^${n}. Write your answer as a fraction.`,
      reteach: ['A fraction raised to a power: raise the numerator AND the denominator to that power.', `${a}^${n} = ${Math.pow(a, n)} and ${b}^${n} = ${Math.pow(b, n)}.`, `So (${a}/${b})^${n} = ${fimp(ans)}.`] };
  });
  add('MA.7.NSO.1.1', (r) => {
    const b = r.int(3, 12), ans = '1';
    return { type: 'mc', answer: ans, choices: mc(ans, ['0', String(b), '−1'], r), prompt: `What is the value of ${b}^0?`,
      reteach: ['Look at the pattern: ' + b + '^2 = ' + b * b + ', ' + b + '^1 = ' + b + '. Each time the exponent goes down by 1, you divide by ' + b + '.', b + ' ÷ ' + b + ' = 1, so ' + b + '^0 = 1.', 'Any nonzero number to the zero power equals 1.'] };
  });

  add('MA.7.NSO.1.2', (r) => {
    const opts = [[1, 8], [3, 8], [5, 8], [7, 8], [3, 20], [7, 20], [9, 25], [3, 40], [7, 16], [11, 20], [13, 25], [3, 5]];
    const [n, d] = r.pick(opts), pct = r2((n / d) * 100);
    return { type: 'num', answer: pct, accept: [pct + '%'], prompt: `Write ${n}/${d} as a percent. (Type just the number, like 37.5)`,
      reteach: [`Divide the numerator by the denominator: ${n} ÷ ${d} = ${trim(n / d)}.`, 'To change a decimal to a percent, multiply by 100 (move the decimal point 2 places right).', `${trim(n / d)} × 100 = ${trim(pct)}%.`] };
  });
  add('MA.7.NSO.1.2', (r) => {
    const opts = [[1, 3, '0.333…'], [2, 3, '0.666…'], [1, 9, '0.111…'], [5, 9, '0.555…'], [4, 11, '0.3636…'], [5, 11, '0.4545…'], [1, 6, '0.1666…'], [5, 6, '0.8333…'], [2, 9, '0.222…'], [7, 11, '0.6363…']];
    const [n, d, s] = r.pick(opts), wrong = opts.filter((o) => o[2] !== s).map((o) => o[2]);
    return { type: 'mc', answer: s, choices: mc(s, r.shuffle(wrong).concat(['0.' + n + d]), r), prompt: `Which repeating decimal is equal to ${n}/${d}?`,
      reteach: [`A fraction means division: ${n} ÷ ${d}.`, `Do long division: ${n}.000… ÷ ${d}. The same remainder keeps coming back, so the digits repeat.`, `${n}/${d} = ${s} (the "…" means the pattern repeats forever).`] };
  });
  add('MA.7.NSO.1.2', (r) => {
    const p = r.pick([12, 15, 35, 45, 64, 72, 85, 120, 150, 125, 6, 8]), f = frac(p, 100);
    return { type: 'num', answer: f, simplestHint: true, prompt: `Write ${p}% as a fraction in simplest form.`,
      reteach: [`Percent means "per hundred," so ${p}% = ${p}/100.`, `Simplify by dividing top and bottom by their GCF, ${gcd(p, 100)}.`, `${p}/100 = ${fimp(f)}${f.n > f.d ? ' (or ' + fstr(f) + ')' : ''}.`] };
  });
  add('MA.7.NSO.1.2', (r) => {
    const w = r.int(1, 4), [n, d] = r.pick([[1, 4], [3, 4], [1, 5], [2, 5], [3, 8], [1, 8], [7, 10]]), v = w + n / d;
    return { type: 'num', answer: trim(v), prompt: `Write the mixed number ${w} ${n}/${d} as a decimal.`,
      reteach: [`Keep the whole number ${w}.`, `Change the fraction: ${n} ÷ ${d} = ${trim(n / d)}.`, `${w} + ${trim(n / d)} = ${trim(v)}.`] };
  });

  add('MA.7.NSO.2.1', (r) => {
    const a = r.int(-9, 9), b = r.int(1, 9), c = r.int(10, 18), d = r.int(2, 3), e = Math.abs(b - c) * d * d, ans = a + e;
    return { type: 'num', answer: ans, prompt: `Evaluate: ${neg(a)} + |${b} − ${c}| × ${d}^2`,
      reteach: ['Order of operations: grouping symbols (including absolute value bars) → exponents → multiply/divide → add/subtract.', `|${b} − ${c}| = |${b - c}| = ${Math.abs(b - c)}.`, `${d}^2 = ${d * d}, then ${Math.abs(b - c)} × ${d * d} = ${e}.`, `${neg(a)} + ${e} = ${neg(ans)}.`] };
  });
  add('MA.7.NSO.2.1', (r) => {
    const cc = r.pick([2, 3, 4, 5, 6]), m = -cc * r.int(1, 2), b = r.int(3, 8), a = b + m, sq = m * m;
    const d = r.int(1, 9), qq = sq / cc, ans = qq - d;
    return { type: 'num', answer: ans, prompt: `Evaluate: (${neg(a)} − ${b})^2 ÷ ${cc} − |${neg(-d)}|`,
      reteach: [`Parentheses first: ${neg(a)} − ${b} = ${neg(a - b)}.`, `Exponent: (${neg(a - b)})^2 = ${sq} (a negative times a negative is positive).`, `Divide: ${sq} ÷ ${cc} = ${qq}. Absolute value: |${neg(-d)}| = ${d}.`, `${qq} − ${d} = ${neg(ans)}.`] };
  });
  add('MA.7.NSO.2.1', (r) => {
    const a = frac(r.pick([1, 3, 5]), 2), b = r.int(2, 5), c = r.int(-4, -1), ans = fadd(fmul(a, frac(b * b, 1)), frac(c * 2, 1));
    return { type: 'num', answer: ans, prompt: `Evaluate: ${fimp(a)} × ${b}^2 + 2(${neg(c)})`,
      reteach: [`Exponent first: ${b}^2 = ${b * b}.`, `Multiply: ${fimp(a)} × ${b * b} = ${fs(fmul(a, frac(b * b, 1)))}, and 2 × (${neg(c)}) = ${neg(2 * c)}.`, `Add: ${fs(fmul(a, frac(b * b, 1)))} + (${neg(2 * c)}) = ${fs(ans)}.`] };
  });

  add('MA.7.NSO.2.2', (r) => {
    let a = nz(r, -15, 15), b = nz(r, -15, 15); if (a > 0 && b > 0) b = -b; const op = r.pick(['+', '−', '×']);
    const ans = op === '+' ? a + b : op === '−' ? a - b : a * b;
    const A1 = Math.abs(a), B1 = Math.abs(b), hi = Math.max(A1, B1), lo = Math.min(A1, B1);
    const steps = op === '+' ? (Math.sign(a) === Math.sign(b) ? [`Same signs: add the absolute values (${A1} + ${B1} = ${A1 + B1}) and keep the sign.`] : [`Different signs: subtract the absolute values (${hi} − ${lo} = ${hi - lo}) and keep the sign of the number with the larger absolute value.`])
      : op === '−' ? [`Subtracting is adding the opposite: ${neg(a)} − ${par(b)} = ${neg(a)} + ${par(-b)}.`, Math.sign(a) === Math.sign(-b) ? `Now the signs match: add the absolute values (${A1} + ${B1} = ${A1 + B1}) and keep the sign.` : `Now the signs differ: subtract the absolute values (${hi} − ${lo} = ${hi - lo}) and keep the sign of the number with the larger absolute value.`]
        : ['Multiply the absolute values: ' + Math.abs(a) + ' × ' + Math.abs(b) + ' = ' + Math.abs(a * b) + '.', 'Same signs → positive product; different signs → negative product.'];
    return { type: 'num', answer: ans, prompt: `Compute: ${neg(a)} ${op} ${par(b)}`, reteach: steps.concat([`Answer: ${neg(ans)}.`]) };
  });
  add('MA.7.NSO.2.2', (r) => {
    const a = frac(nz(r, -7, 7), r.pick([2, 3, 4, 5, 6])), b = frac(nz(r, -7, 7), r.pick([2, 3, 4, 5, 8])), op = r.pick(['×', '÷', '+']);
    const ans = op === '×' ? fmul(a, b) : op === '÷' ? fdiv(a, b) : fadd(a, b);
    const Aa = { n: Math.abs(a.n), d: a.d }, Ba = { n: Math.abs(b.n), d: b.d }, negAns = (a.n < 0) !== (b.n < 0);
    const sgn = `Decide the sign: ${negAns ? 'one number is negative and one is positive, so the answer is NEGATIVE' : 'both numbers have the same sign, so the answer is POSITIVE'}.`;
    const prod = (p, q) => `Multiply the numerators: ${p.n} × ${q.n} = ${p.n * q.n}. Multiply the denominators: ${p.d} × ${q.d} = ${p.d * q.d}. That gives ${p.n * q.n}/${p.d * q.d}${gcd(p.n * q.n, p.d * q.d) > 1 ? ', which simplifies to ' + fimp(fmul(p, q)) : ''}.`;
    const sg = (n, d) => (n < 0 ? '−' : '') + Math.abs(n) + '/' + d;
    const L2 = WW.lcm(a.d, b.d), m1 = a.n * (L2 / a.d), m2 = b.n * (L2 / b.d);
    const st = op === '×' ? [prod(Aa, Ba), sgn]
      : op === '÷' ? [`Dividing by a fraction is multiplying by its reciprocal (flip the second fraction): ${fpar(a)} × ${fpar(fdiv(frac(1, 1), b))}.`, prod(Aa, { n: Ba.d, d: Ba.n }), sgn]
        : [`Use a common denominator, ${L2}${[[a, m1], [b, m2]].filter((p) => p[0].d !== L2).map((p) => (`: ${fs(p[0])} = ${sg(p[1], L2)}`)).join(' and').replace(/^(.*?) and:/, '$1 and')}.`, `Add the numerators with integer rules: ${neg(m1)} + ${par(m2)} = ${neg(m1 + m2)}, so the sum is ${sg(m1 + m2, L2)}${m1 + m2 !== 0 && gcd(Math.abs(m1 + m2), L2) > 1 ? ', which simplifies to ' + fs(ans) : ''}.`];
    return { type: 'num', answer: ans, simplestHint: false, prompt: `Compute and simplify: ${fpar(a)} ${op} ${fpar(b)}`, reteach: st.concat([`Answer: ${fs(ans)}${Math.abs(ans.n) > ans.d && ans.d > 1 ? ' (= ' + (ans.n < 0 ? '−' : '') + fstr({ n: Math.abs(ans.n), d: ans.d }) + ')' : ''}.`]) };
  });
  add('MA.7.NSO.2.2', (r) => {
    const b = r.pick([0.2, 0.4, 0.5, 0.25, 1.5, 0.3]), q = nz(r, -12, 12), a = r2(b * q), sa = r.pick([1, -1]);
    const A = sa * a, B = -sa * b * (r.int(0, 1) ? 1 : -1), ans = r2(A / B);
    return { type: 'num', answer: trim(ans), prompt: `Compute: ${neg(trim(A))} ÷ ${par(trim(B))}`.replace(/−(\d)/g, '−$1'),
      reteach: [`Divide the absolute values: ${trim(Math.abs(A))} ÷ ${trim(Math.abs(B))}. Multiply both by 10 or 100 to clear decimals.`, `That gives ${trim(Math.abs(ans))}.`, `Signs: ${Math.sign(A) === Math.sign(B) ? 'same → positive' : 'different → negative'}. Answer: ${neg(trim(ans))}.`] };
  });

  add('MA.7.NSO.2.3', (r) => {
    const t0 = r.int(-4, 12), rate = r.pick([1.5, 2, 2.5, 3, 3.5]), h = r.int(3, 6), ans = r1(t0 - rate * h);
    return { type: 'num', answer: trim(ans), prompt: `At midnight the temperature in a mountain town was ${neg(t0)}°F. It dropped ${rate}°F every hour for ${h} hours. What was the temperature then?`,
      reteach: [`**Picture a thermometer:** dropping means moving DOWN, so each hour adds a negative change.`, `**Step 1: Total drop.** ${trim(rate)}° each hour for ${h} hours: ${h} × ${trim(rate)} = ${trim(rate * h)}°, so the change is −${trim(rate * h)}°F.`, `**Step 2: Start + change.** ${neg(t0)} + (−${trim(rate * h)}) = ${neg(trim(ans))}. ${ans < 0 ? 'The temperature went below zero.' : ''}`, `**Answer:** ${neg(trim(ans))}°F.`] };
  });
  add('MA.7.NSO.2.3', (r) => {
    const start = -r.int(20, 60) * 5, up = r.int(4, 12) * 5, down = r.int(2, 9) * 5, ans = start + up - down;
    return { type: 'num', answer: ans, prompt: `A diver off the Florida Keys is at ${neg(start)} feet (below sea level). The diver rises ${up} feet, then descends ${down} feet. What is the diver's new elevation in feet?`,
      reteach: ['**Picture a vertical number line** with sea level at 0. Below sea level is negative. Rising moves UP (add); descending moves DOWN (subtract).', `**Step 1: Rise ${up} feet.** ${neg(start)} + ${up} = ${neg(start + up)} feet.`, `**Step 2: Descend ${down} feet.** ${neg(start + up)} − ${down} = ${neg(ans)} feet.`, `**Answer:** ${neg(ans)} feet (still below sea level).`] };
  });
  add('MA.7.NSO.2.3', (r) => {
    const n = nm(r), bal = r.int(20, 80), c = r.pick([12.5, 18.75, 22.4, 9.6]), k = r.int(3, 5), dep = r.int(15, 40), ans = r2(bal - c * k + dep);
    return { type: 'num', answer: ans.toFixed(2), accept: [trim(ans)], prompt: `${n} has $${bal} in an account. ${n} buys ${k} game passes at $${c.toFixed(2)} each and then deposits $${dep}. What is the new balance in dollars? (A negative answer means the account is overdrawn.)`,
      reteach: [`**Money in is positive, money out is negative.** Buying passes takes money out; a deposit puts money in.`, `**Step 1: Cost of the passes.** ${k} × $${c.toFixed(2)} = $${r2(c * k).toFixed(2)}.`, `**Step 2: Take it out of the account.** $${bal}.00 − $${r2(c * k).toFixed(2)} = ${(bal - c * k < 0 ? '−$' : '$') + Math.abs(r2(bal - c * k)).toFixed(2)}${r2(bal - c * k) < 0 ? ' (spending more than you have makes the balance negative)' : ''}.`, `**Step 3: Add the deposit.** ${(bal - c * k < 0 ? '−$' : '$') + Math.abs(r2(bal - c * k)).toFixed(2)} + $${dep}.00 = ${(ans < 0 ? '−$' : '$') + Math.abs(ans).toFixed(2)}.`, `**Answer:** ${ans < 0 ? '−$' + Math.abs(ans).toFixed(2) + ' (overdrawn)' : '$' + ans.toFixed(2)}.`] };
  });

  // ===================== AR =====================
  add('MA.7.AR.1.1', (r) => {
    const a = r.int(2, 7), b = nz(r, -9, 9), c = r.pick([1, 2, 3, 4, 5].filter((v) => v !== a)) * r.pick([1, -1]), d = nz(r, -9, 9);
    const A = a - c, B = b - d, ans = lin(A, B);
    return { type: 'mc', answer: ans, choices: mc(ans, [lin(a + c, b - d), lin(A, b + d), lin(a + c, b + d), lin(A, -B)], r), prompt: `Simplify: (${lin(a, b)}) − (${lin(c, d)})`,
      reteach: ['Subtracting a group means subtracting EVERY term inside: distribute the −1.', `(${lin(a, b)}) − (${lin(c, d)}) = ${lin(a, b)}${term(-c, false)}${cst(-d, false)}.`, `Combine x-terms: ${a} − ${par(c)} = ${A}. Combine constants: ${neg(b)} − ${par(d)} = ${neg(B)}.`, `Result: ${ans}.`] };
  });
  add('MA.7.AR.1.1', (r) => {
    const a = frac(1, r.pick([2, 3, 4])), c = r.pick([frac(3, 4), frac(1, 6), frac(5, 6), frac(3, 8), frac(1, 8), frac(5, 8)]), b = r.int(1, 9), d = nz(r, -6, 6);
    const A = fadd(a, c), B = b + d, ans = lin(A, B);
    return { type: 'mc', answer: ans, choices: mc(ans, [lin(fsub(a, c).n ? fsub(a, c) : frac(1, 1), B), lin(A, b - d), lin(frac(a.n + c.n, a.d + c.d), B)], r), prompt: `Simplify: (${lin(a, b)}) + (${lin(c, d)})`,
      reteach: ['Combine like terms: x-terms with x-terms, numbers with numbers.', `Add the x-terms: ${term(a, true)} + ${term(c, true)}. Use a common denominator: ${fimp(a)} + ${fimp(c)} = ${fimp(A)}, so that is ${term(A, true)}.`, `${b} + ${par(d)} = ${neg(B)}.`, `Result: ${ans}.`] };
  });
  add('MA.7.AR.1.2', (r) => {
    const k = r.int(2, 6), a = r.int(2, 5), b = nz(r, -8, 8), ans = lin(k * a, k * b);
    return { type: 'mc', answer: ans, choices: mc(ans, [lin(k * a, b), lin(k + a, k * b), lin(k * a, k + b), lin(a, k * b)], r), prompt: `Which expression is equivalent to ${k}(${lin(a, b)})?`,
      reteach: ['Use the distributive property: multiply the outside number by EACH term inside.', `${k} × ${a}x = ${k * a}x and ${k} × ${par(b)} = ${neg(k * b)}.`, `So ${k}(${lin(a, b)}) = ${ans}.`] };
  });
  add('MA.7.AR.1.2', (r) => {
    const k = r.int(2, 5), a = r.int(1, 4), b = r.int(1, 6), c = r.int(1, 3), eq = r.int(0, 1) === 1;
    const A = k * a - c, B = k * b + (eq ? 0 : r.pick([1, -1, 2]));
    const ans = eq ? 'Yes' : 'No';
    return { type: 'mc', answer: ans, choices: ['Yes', 'No'], prompt: `Are the expressions ${k}(${lin(a, b)}) − ${c}x and ${lin(A, B)} equivalent?`,
      reteach: [`Simplify the first: ${k}(${lin(a, b)}) = ${lin(k * a, k * b)}; then ${k * a}x − ${c}x = ${k * a - c}x, so it is ${lin(k * a - c, k * b)}.`, `Compare with ${lin(A, B)}.`, eq ? 'They match term for term, so YES they are equivalent.' : 'The constant terms do not match, so NO they are not equivalent. (Check: try x = 0 in both.)'] };
  });

  add('MA.7.AR.2.1', (r) => {
    const a = nz(r, -5, 5), x = r.int(-6, 8), b = r.int(-9, 9), sym = r.pick(['<', '>', '≤', '≥']);
    const c = a * x + b, flip = { '<': '>', '>': '<', '≤': '≥', '≥': '≤' }, s2 = a < 0 ? flip[sym] : sym;
    const ans = `x ${s2} ${neg(x)}`;
    return { type: 'mc', answer: ans, choices: mc(ans, [`x ${a < 0 ? sym : flip[sym]} ${neg(x)}`, `x ${s2} ${neg(-x)}`, `x ${s2} ${neg(c - b + a)}`, `x ${s2} ${neg(x + 1)}`], r), prompt: `Solve the inequality: ${lin(a, b)} ${sym} ${neg(c)}`,
      reteach: [b === 0 ? `There is no number added or subtracted, so start with ${lin(a, 0)} ${sym} ${neg(c)}.` : `Undo the constant: ${b > 0 ? 'subtract ' + b : 'add ' + Math.abs(b)} on both sides → ${lin(a, 0)} ${sym} ${neg(c - b)}.`, a === 1 ? 'Now x is already by itself, so the inequality sign stays the same.' : `Divide both sides by ${neg(a)}.` + (a < 0 ? ' Because you divided by a NEGATIVE number, FLIP the inequality sign.' : ' (Positive divisor, so the sign stays the same.)'), `Answer: ${ans}.`] };
  });
  add('MA.7.AR.2.1', (r) => {
    const n = nm(r), fee = r.int(5, 20), per = r.pick([2, 3, 4, 5, 6]), max = fee + per * r.int(4, 12) + r.int(0, per - 1), ans = Math.floor((max - fee) / per);
    return { type: 'num', answer: ans, prompt: `${n} has at most $${max} to spend at a trampoline park. Entry is $${fee} and each extra 15-minute session costs $${per}. Write and solve ${fee} + ${per}s ≤ ${max}. What is the greatest whole number of sessions ${n} can buy?`,
      reteach: [`**What the inequality says:** the $${fee} entry plus $${per} for each session must be $${max} or less.`, `**Step 1: Pay the entry first.** Subtract ${fee} from both sides: ${per}s ≤ ${max - fee}. That's the money left for sessions.`, `**Step 2: How many $${per} sessions fit?** Divide both sides by ${per}: s ≤ ${trim((max - fee) / per)}.`, `**Step 3: Think about the story.** You can only buy whole sessions, so the greatest whole number that is not more than ${trim((max - fee) / per)} is ${ans}. Check: ${fee} + ${per} × ${ans} = ${fee + per * ans} ≤ ${max} ✓. **Answer:** ${ans} sessions.`] };
  });
  add('MA.7.AR.2.2', (r) => {
    const a = r.pick([2, 3, 4, 5, 6, 7, 8, -2, -3, -4, -5, -6]), x = r.int(-10, 12), b = nz(r, -15, 15), c = a * x + b;
    return { type: 'num', answer: x, prompt: `Solve for x: ${lin(a, b)} = ${neg(c)}`,
      reteach: [`Undo the constant: ${b >= 0 ? 'subtract ' + b : 'add ' + Math.abs(b)} on both sides → ${a}x = ${neg(c - b)}.`, `Divide both sides by ${a}: x = ${neg(c - b)} ÷ ${par(a)} = ${neg(x)}.`, `Check: ${a}(${neg(x)}) ${b >= 0 ? '+ ' + b : '− ' + Math.abs(b)} = ${neg(c)} ✓`] };
  });
  add('MA.7.AR.2.2', (r) => {
    const p = r.int(2, 6), q = nz(r, -7, 7), x = r.int(-6, 9), c = p * (x + q);
    return { type: 'num', answer: x, prompt: `Solve for x: ${p}(x ${q < 0 ? '− ' + -q : '+ ' + q}) = ${neg(c)}`,
      reteach: [`**What happened to x?** First ${q < 0 ? -q + ' was subtracted' : q + ' was added'} inside the parentheses, then the result was multiplied by ${p}. Undo those steps in reverse order.`, `**Step 1: Undo × ${p}.** Divide both sides by ${p}: x ${q < 0 ? '− ' + -q : '+ ' + q} = ${neg(c)} ÷ ${p} = ${neg(c / p)}.`, `**Step 2: Undo the ${q < 0 ? 'subtraction' : 'addition'}.** ${q < 0 ? 'Add ' + -q + ' to' : 'Subtract ' + q + ' from'} both sides: x = ${neg(x)}.`, `**Check:** ${p} × (${neg(x)} ${q < 0 ? '− ' + -q : '+ ' + q}) = ${p} × ${par(x + q)} = ${neg(c)} ✓. **Answer:** x = ${neg(x)}.`] };
  });
  add('MA.7.AR.2.2', (r) => {
    const d = r.pick([2, 3, 4, 5]), x = d * r.int(-4, 6), b = r.int(-9, 9), c = x / d + b;
    return { type: 'num', answer: x, prompt: `Solve for x: (1/${d})x ${b < 0 ? '− ' + -b : '+ ' + b} = ${neg(c)}`,
      reteach: [`**What happened to x?** It was divided by ${d} (that's what (1/${d})x means), then ${b < 0 ? -b + ' was subtracted' : b + ' was added'}. Undo in reverse order.`, `**Step 1: Undo the ${b < 0 ? 'subtraction' : 'addition'}.** ${b < 0 ? 'Add ' + -b + ' to' : 'Subtract ' + b + ' from'} both sides: (1/${d})x = ${neg(c - b)}.`, `**Step 2: Undo dividing by ${d}.** Multiply both sides by ${d}: x = ${neg(c - b)} × ${d} = ${neg(x)}.`, `**Answer:** x = ${neg(x)}.`] };
  });

  add('MA.7.AR.3.1', (r) => {
    const price = r.int(4, 16) * 5, off = r.pick([10, 15, 20, 25, 30, 40]), tax = r.pick([6, 7]), sale = r2(price * (1 - off / 100)), ans = r2(sale * (1 + tax / 100));
    return { type: 'num', answer: ans.toFixed(2), tol: 0.01, formula: 'Sale price = price × (1 − discount %)  ·  With tax = sale price × (1 + tax %)', prompt: `A pair of sneakers costs ${price}. They are ${off}% off, and then ${tax}% Florida sales tax is added to the sale price. What is the final cost? (nearest cent)`,
      reteach: [`Discount: ${off}% of $${price} = $${r2(price * off / 100).toFixed(2)}. Sale price = $${sale.toFixed(2)}.`, `Tax: ${tax}% of $${sale.toFixed(2)} = $${r2(sale * tax / 100).toFixed(2)}.`, `Final: $${sale.toFixed(2)} + $${r2(sale * tax / 100).toFixed(2)} ≈ $${ans.toFixed(2)}. (Shortcut: ${price} × ${trim(1 - off / 100)} × ${trim(1 + tax / 100)}.)`] };
  });
  add('MA.7.AR.3.1', (r) => {
    const old = r.int(4, 20) * 10, ch = r.pick([10, 20, 25, 30, 40, 50, 15, 60]), up = r.int(0, 1) === 1, nw = up ? old * (1 + ch / 100) : old * (1 - ch / 100);
    return { type: 'num', answer: ch, accept: [ch + '%'], formula: 'Percent change = |new − old| ÷ old × 100%', prompt: `A school club had ${old} members last year and has ${trim(nw)} this year. What is the percent ${up ? 'increase' : 'decrease'}? (Type the number only.)`,
      reteach: ['Percent change = (amount of change) ÷ (ORIGINAL amount) × 100.', `Change = |${trim(nw)} − ${old}| = ${trim(Math.abs(nw - old))}.`, `${trim(Math.abs(nw - old))} ÷ ${old} = ${trim(ch / 100)} → ${ch}% ${up ? 'increase' : 'decrease'}.`] };
  });
  add('MA.7.AR.3.1', (r) => {
    const P = r.int(4, 30) * 100, rate = r.pick([2, 3, 4, 5, 6]), t = r.int(2, 5), I = P * rate / 100 * t;
    return { type: 'num', answer: I, formula: 'Simple Interest: I = p × r × t  (rate r as a decimal, time t in years)', prompt: `${nm(r)} puts ${commas(P)} in a savings account that earns ${rate}% simple interest per year. How much interest is earned after ${t} years? Use I = Prt.`,
      reteach: [`**What I = Prt means:** Interest = Principal (the money put in) × rate (as a decimal) × time (in years).`, `**Step 1: Change the rate to a decimal.** ${rate}% means ${rate} out of 100, so r = ${trim(rate / 100)}.`, `**Step 2: Interest for ONE year.** ${commas(P)} × ${trim(rate / 100)} = $${commas(P * rate / 100)}.`, `**Step 3: For ${t} years.** Simple interest is the same every year: $${commas(P * rate / 100)} × ${t} = $${commas(I)}.`, `**Answer:** $${commas(I)}.`] };
  });
  add('MA.7.AR.3.1', (r) => {
    const bill = r.int(24, 90), tip = r.pick([15, 18, 20]), ans = r2(bill * (1 + tip / 100));
    return { type: 'num', answer: ans.toFixed(2), tol: 0.01, formula: 'Tip = bill × tip %  ·  Total = bill + tip', prompt: `A family's restaurant bill is ${bill}.00. They leave a ${tip}% tip. What is the total, including tip? (nearest cent)`,
      reteach: [`Tip = ${tip}% of ${bill} = ${trim(tip / 100)} × ${bill} = $${r2(bill * tip / 100).toFixed(2)}.`, `Total = $${bill}.00 + $${r2(bill * tip / 100).toFixed(2)} = $${ans.toFixed(2)}.`, `Shortcut: ${bill} × ${trim(1 + tip / 100)}.`] };
  });

  add('MA.7.AR.3.2', (r) => {
    const a = frac(1, r.pick([2, 3, 4])), t = frac(1, r.pick([4, 6, 8, 12])), ans = fdiv(a, t);
    return { type: 'num', answer: ans, formula: 'Unit rate = distance ÷ time', prompt: `A kayaker paddles ${fimp(a)} mile in ${fimp(t)} hour. At this rate, how many miles per hour is that?`,
      reteach: ['Unit rate = miles ÷ hours.', `${fimp(a)} ÷ ${fimp(t)} = ${fimp(a)} × ${t.d}/${t.n}.`, `= ${fs(ans)} miles per hour.`] };
  });
  add('MA.7.AR.3.2', (r) => {
    const k = r.pick([4, 3, 5]), minEach = r.pick([45, 50, 40, 36]), n = k * r.int(3, 9);
    const hm = (t) => Math.floor(t / 60) + ' hours' + (t % 60 ? ' ' + (t % 60) + ' minutes' : '');
    const groupMin = minEach * k, perLawn = minEach, total = perLawn * n, h = Math.floor(total / 60), m = total % 60;
    return { type: 'num', answer: trim(total / 60), accept: [String(total) + ' minutes'], formula: '1 hour = 60 minutes  ·  Unit rate = total time ÷ number of lawns', prompt: `${nm(r)} can mow ${k} lawns in ${hm(groupMin)}. At this rate, how many HOURS will it take to mow ${n} lawns? (Decimal is OK.)`,
      reteach: [`Convert to minutes: ${hm(groupMin)} = ${groupMin} minutes for ${k} lawns.`, `Unit rate: ${groupMin} ÷ ${k} = ${perLawn} minutes per lawn.`, `${n} lawns × ${perLawn} = ${total} minutes = ${trim(total / 60)} hours (${h} h ${m} min).`] };
  });
  add('MA.7.AR.3.3', (r) => {
    const cases = [['inches', 'centimeters', 2.54, 'in', 'cm'], ['miles', 'kilometers', 1.61, 'mi', 'km'], ['kilograms', 'pounds', 2.2, 'kg', 'lb'], ['gallons', 'liters', 3.79, 'gal', 'L'], ['feet', 'meters', 0.305, 'ft', 'm']];
    const [u1, u2, f, s1, s2] = r.pick(cases), q = r.int(3, 40), ans = r1(q * f);
    return { type: 'num', answer: trim(ans), tol: 0.11, formula: `1 ${s1} ≈ ${f} ${s2}`, prompt: `1 ${s1} ≈ ${f} ${s2}. About how many ${u2} are in ${q} ${u1}? Round to the nearest tenth.`,
      reteach: [`Set up the conversion so ${u1} cancel: ${q} ${s1} × (${f} ${s2} / 1 ${s1}).`, `${q} × ${f} = ${trim(q * f)}.`, `Rounded to the nearest tenth: ${ans.toFixed(1)} ${s2}.`] };
  });
  add('MA.7.AR.3.3', (r) => {
    const km = r.pick([5, 10, 21.1, 42.2, 3, 8]), ans = r1(km / 1.61);
    return { type: 'num', answer: trim(ans), tol: 0.11, formula: '1 mile ≈ 1.61 km', prompt: `A race along the Space Coast is ${km} kilometers long. 1 mile ≈ 1.61 km. About how many miles is the race? Round to the nearest tenth.`,
      reteach: ['You are going from km to miles, and 1 mile is bigger than 1 km, so the answer should be SMALLER.', `Divide: ${km} ÷ 1.61 = ${trim(r2(km / 1.61))}…`, `Rounded to the nearest tenth: ${ans.toFixed(1)} miles.`] };
  });

  add('MA.7.AR.4.1', (r) => {
    const k = r.int(2, 9), prop = r.int(0, 1) === 1, b = prop ? 0 : r.int(1, 5), xs = r.shuffle([1, 2, 3, 4, 5, 6]).slice(0, 4).sort((a, c) => a - c);
    const rows = xs.map((x) => `| ${x} | ${k * x + b} |`).join('\n'), ans = prop ? 'Yes, y ÷ x is always ' + k : 'No, y ÷ x is not constant';
    return { type: 'mc', answer: ans, formula: 'Proportional relationship: y ÷ x is the same constant k for every pair', choices: prop ? [ans, 'No, y ÷ x is not constant', 'No, the line does not go up', 'Yes, because y gets bigger'] : [ans, 'Yes, y ÷ x is always ' + k, 'Yes, because y gets bigger', 'Yes, y − x is constant'],
      prompt: `Is the relationship in the table proportional?\n| x | y |\n${rows}`,
      reteach: ['A relationship is proportional when y ÷ x gives the SAME number for every row (and the graph is a line through (0, 0)).', 'Divide each y by its x: ' + xs.map((x) => `${k * x + b}/${x} = ${trim(r2((k * x + b) / x))}`).join(', ') + '.', prop ? `All the ratios equal ${k}, so it is proportional.` : 'The ratios are different, so it is NOT proportional.'] };
  });
  add('MA.7.AR.4.2', (r) => {
    const k = frac(r.int(1, 9), r.pick([1, 2, 4, 5])), x = k.d * r.int(2, 6), y = fmul(k, frac(x, 1));
    const yv = y.n / y.d;
    const nice = (v) => (v <= 8 ? 1 : v <= 16 ? 2 : v <= 40 ? 5 : 10);
    const sx = nice(x), sy = nice(yv);
    const maxX = Math.max(x + sx, Math.ceil((x * 1.15) / sx) * sx);
    const maxY = Math.max(yv + sy, Math.ceil((yv * 1.15) / sy) * sy);
    const sc = Math.min(maxX / x, maxY / yv);
    const pSvg = WW.coordGridSvg({
      maxX, maxY, stepX: sx, stepY: sy,
      lines: [{ x1: 0, y1: 0, x2: +(x * sc).toFixed(2), y2: +(yv * sc).toFixed(2), color: '#2563eb' }],
      points: [{ x: 0, y: 0, label: '(0, 0)', color: '#1e293b', pos: 'ne' }, { x, y: yv, label: `(${x}, ${fs(y)})`, color: '#d6336c', pos: 'nw' }],
      ariaLabel: `Proportional relationship graph through (0, 0) and (${x}, ${fs(y)})`
    });
    return { type: 'num', answer: k, formula: 'Constant of proportionality: k = y ÷ x  (y = kx)', promptSvg: pSvg, prompt: `A graph of a proportional relationship is a line through (0, 0) and (${x}, ${fs(y)}). What is the constant of proportionality (y ÷ x)?`,
      reteach: ['Constant of proportionality k = y ÷ x for any point on the line (except the origin).', `k = ${fs(y)} ÷ ${x}.`, `k = ${fs(k)}.`] };
  });
  add('MA.7.AR.4.2', (r) => {
    const n = nm(r), price = r.pick([1.25, 2.5, 0.75, 3.2, 4.5]), q = r.int(3, 9);
    return { type: 'num', answer: trim(price), formula: 'Constant of proportionality: k = y ÷ x  (total cost ÷ pounds)', prompt: `${n} paid ${(price * q).toFixed(2)} for ${q} pounds of oranges. What is the constant of proportionality (dollars per pound)?`,
      reteach: [`**What the constant of proportionality means here:** the price of exactly 1 pound. Every pound costs the same, so the total cost = (price per pound) × (pounds).`, `**Step 1: Share the cost equally over the pounds.** $${(price * q).toFixed(2)} ÷ ${q} pounds.`, `**Step 2: Divide.** $${(price * q).toFixed(2)} ÷ ${q} = $${price.toFixed(2)}. Check: ${q} × $${price.toFixed(2)} = $${(price * q).toFixed(2)} ✓.`, `**Answer:** $${price.toFixed(2)} per pound (type ${trim(price)}).`] };
  });
  add('MA.7.AR.4.3', (r) => {
    const k = r.int(8, 20), ctx = r.pick([['d', 'h', 'dollars earned', 'hours worked', 'dollars earned per hour'], ['m', 't', 'miles biked', 'hours', 'miles biked per hour'], ['c', 'p', 'calories', 'servings', 'calories per serving']]);
    const ans = `${k} ${ctx[4]}`;
    return { type: 'mc', answer: ans, formula: 'Proportional equation: y = kx  (k = constant of proportionality)', choices: mc(ans, [`${k} ${ctx[3]}`, `the total ${ctx[2]} after ${k} ${ctx[3]}`, `${ctx[3]} per ${ctx[2].split(' ')[0]}`], r), prompt: `The equation ${ctx[0]} = ${k}${ctx[1]} shows ${ctx[2]} (${ctx[0]}) for ${ctx[3]} (${ctx[1]}). What does ${k} represent?`,
      reteach: ['In y = kx, k is the constant of proportionality: how much y there is for ONE unit of x.', `Here ${ctx[0]} = ${k}${ctx[1]}, so when ${ctx[1]} = 1, ${ctx[0]} = ${k}.`, `So ${k} means ${ans}.`] };
  });
  add('MA.7.AR.4.4', (r) => {
    const c = r.pick([['There are 3 feet in every yard.', 'f = 3y', ['y = 3f', 'f = y + 3', 'f = y/3'], 'feet f, yards y'], ['There are 4 quarts in every gallon.', 'q = 4g', ['g = 4q', 'q = g + 4', 'q = g/4'], 'quarts q, gallons g'], ['A car uses 1 gallon of gas for every 30 miles.', 'm = 30g', ['g = 30m', 'm = g + 30', 'm = g/30'], 'miles m, gallons g'], ['Each ticket costs $12.', 'c = 12t', ['t = 12c', 'c = t + 12', 'c = t/12'], 'cost c, tickets t'], ['There are 60 minutes in every hour.', 'm = 60h', ['h = 60m', 'm = h + 60', 'm = h/60'], 'minutes m, hours h']]);
    return { type: 'mc', answer: c[1], choices: mc(c[1], c[2], r), prompt: `Which equation represents this description? "${c[0]}" (${c[3]})`,
      reteach: (() => { const [lhs, rhs] = c[1].split(' = '), k = parseInt(rhs, 10), v = rhs.replace(/\d+/, ''); const [wl, wr] = c[2][0].split(' = '); const k2 = parseInt(wr, 10);
        return [`**Step 1: Make two examples from the sentence.** ${c[0]} So when ${v} = 1, ${lhs} = ${k}, and when ${v} = 2, ${lhs} = ${2 * k}.`, `**Step 2: Test each equation with those numbers.** For example, ${c[2][0]} would mean that when ${lhs} = ${k}, ${wl} = ${k2 * k}, but ${wl} should be 1. Only one equation works for both examples.`, `**Answer:** ${c[1]}, because ${k} × 1 = ${k} and ${k} × 2 = ${2 * k}.`]; })() };
  });
  add('MA.7.AR.4.5', (r) => {
    const cups = r.pick([2, 3, 1.5, 2.5]), doz = r.pick([2, 3, 4]), want = doz * r.int(2, 5) + r.pick([0, doz / 2]), ans = r2(cups / doz * want);
    return { type: 'num', answer: trim(ans), prompt: `A cookie recipe uses ${cups} measuring cups of flour for ${doz} dozen cookies. How many measuring cups of flour are needed for ${trim(want)} dozen cookies?`,
      reteach: [`**Think in batches.** One batch of the recipe makes ${doz} dozen cookies and uses ${cups} measuring cups of flour.`, `**Step 1: How many batches?** ${trim(want)} dozen ÷ ${doz} dozen per batch = ${trim(want / doz)} batches.`, `**Step 2: Flour for that many batches.** ${trim(want / doz)} × ${cups} = ${trim(ans)} measuring cups.`, `**Answer:** ${trim(ans)} measuring cups. (Another way: set up the proportion ${cups}/${doz} = x/${trim(want)}.)`] };
  });
  add('MA.7.AR.4.5', (r) => {
    const mpg = r.pick([24, 28, 30, 32, 35]), miles = r.pick([168, 210, 196, 240, 315, 280]), g = r2(miles / mpg), price = r.pick([3.1, 3.25, 3.4]), cost = r2(g * price);
    return { type: 'num', answer: cost.toFixed(2), tol: 0.02, prompt: `A car gets ${mpg} miles per gallon. A trip from Melbourne to Orlando and back is about ${miles} miles. Gas costs $${price.toFixed(2)} per gallon. About how much will gas cost? (nearest cent)`,
      reteach: [`Gallons = ${miles} ÷ ${mpg} = ${trim(g)}.`, `Cost = ${trim(g)} × $${price.toFixed(2)}.`, `≈ $${cost.toFixed(2)}.`] };
  });

  // ===================== GR =====================
  add('MA.7.GR.1.1', (r) => {
    const b1 = r.int(4, 14), b2 = b1 + r.int(2, 8), h = r.int(3, 12), A = (b1 + b2) * h / 2;
    return { type: 'num', answer: trim(A), formula: 'Area of a trapezoid: A = ½ × (b₁ + b₂) × h', prompt: `A trapezoid has bases of ${b1} cm and ${b2} cm and a height of ${h} cm. What is its area in square centimeters?`,
      reteach: ['Area of a trapezoid = ½ × (base₁ + base₂) × height.', `(${b1} + ${b2}) = ${b1 + b2}; ${b1 + b2} × ${h} = ${(b1 + b2) * h}.`, `Half of that: ${trim(A)} cm².`] };
  });
  add('MA.7.GR.1.1', (r) => {
    const rh = r.int(0, 1) === 1;
    if (rh) { const d1 = r.int(3, 12) * 2, d2 = r.int(3, 10), A = d1 * d2 / 2; return { type: 'num', answer: A, formula: 'Area of a rhombus: A = ½ × d₁ × d₂', prompt: `A rhombus has diagonals of ${d1} in and ${d2} in. What is its area in square inches?`, reteach: ['Area of a rhombus = (diagonal₁ × diagonal₂) ÷ 2.', `${d1} × ${d2} = ${d1 * d2}.`, `${d1 * d2} ÷ 2 = ${A} in².`] }; }
    const b = r.int(5, 16), h = r.int(3, 12), s = h + r.int(1, 4);
    return { type: 'num', answer: b * h, formula: 'Area of a parallelogram: A = b × h', prompt: `A parallelogram has a base of ${b} m, a slanted side of ${s} m, and a height of ${h} m. What is its area in square meters?`, reteach: ['Area of a parallelogram = base × height (the PERPENDICULAR height, not the slanted side).', `${b} × ${h} = ${b * h}.`, `Area = ${b * h} m². The ${s} m side is a distractor.`] };
  });
  add('MA.7.GR.1.2', (r) => {
    const L = r.int(8, 16), W = r.int(5, 10), cl = r.int(2, L - 4), cw = r.int(2, W - 2), A = L * W - cl * cw;
    return { type: 'num', answer: A, formula: 'Area of a rectangle: A = l × w', prompt: `An L-shaped patio is a ${L} ft by ${W} ft rectangle with a ${cl} ft by ${cw} ft rectangle cut out of one corner. What is the area of the patio in square feet?`,
      reteach: ['Composite figure: find the big rectangle area, then subtract the missing piece (or split into two rectangles).', `Big rectangle: ${L} × ${W} = ${L * W}. Cut-out: ${cl} × ${cw} = ${cl * cw}.`, `${L * W} − ${cl * cw} = ${A} ft².`] };
  });
  add('MA.7.GR.1.2', (r) => {
    const w = r.int(4, 12), h = r.int(3, 9), th = r.int(2, 8), A = w * h + w * th / 2;
    return { type: 'num', answer: trim(A), formula: 'Rectangle: A = l × w  ·  Triangle: A = ½ × b × h', prompt: `A sign is shaped like a rectangle (${w} in wide, ${h} in tall) with a triangle on top. The triangle's base is the full ${w} in width and its height is ${th} in. What is the total area in square inches?`,
      reteach: ['Split the figure into a rectangle and a triangle.', `Rectangle: ${w} × ${h} = ${w * h}. Triangle: ½ × ${w} × ${th} = ${trim(w * th / 2)}.`, `Total: ${w * h} + ${trim(w * th / 2)} = ${trim(A)} in².`] };
  });
  add('MA.7.GR.1.3', (r) => {
    const useD = r.int(0, 1) === 1, v = r.int(3, 20), d = useD ? v : 2 * v, C = r1(3.14 * d);
    return { type: 'num', answer: trim(C), tol: 0.2, formula: 'Circumference of a circle: C = πd = 2πr  (π ≈ 3.14)', prompt: `A circular ${r.pick(['pool', 'garden', 'fountain', 'flower bed'])} has a ${useD ? 'diameter' : 'radius'} of ${v} feet. Find its circumference. Use 3.14 for π and round to the nearest tenth.`,
      reteach: ['**What circumference means:** the distance all the way around a circle. It is always a little more than 3 times the distance across (the diameter): C = π × diameter.', useD ? `**Step 1: Find the diameter.** It is given: d = ${d} ft.` : `**Step 1: Find the diameter.** The radius goes from the center to the edge; the diameter goes all the way across, so it is 2 radii: d = 2 × ${v} = ${d} ft.`, `**Step 2: Multiply by π.** C = 3.14 × ${d} = ${trim(r2(3.14 * d))} ft.`, `**Step 3: Round to the nearest tenth.** ${trim(r2(3.14 * d))} ≈ ${C.toFixed(1)}. **Answer:** ${C.toFixed(1)} ft.`] };
  });
  add('MA.7.GR.1.3', (r) => {
    const d = r.pick([20, 24, 26, 28]), rev = r.int(10, 50), dist = r1(3.14 * d * rev);
    return { type: 'num', answer: trim(dist), tol: Math.round((Math.PI - 3.14) * d * rev * 100) / 100 + 0.06, formula: 'Circumference of a circle: C = πd = 2πr  (π ≈ 3.14)', prompt: `A bike wheel has a diameter of ${d} inches. How many inches does the bike travel when the wheel turns ${rev} times? Use 3.14 for π and round to the nearest tenth.`,
      reteach: ['**What one turn does:** when the wheel rolls around one time, the bike moves forward exactly the distance around the wheel. That distance is the circumference.', `**Step 1: Distance for one turn.** Circumference = π × diameter = 3.14 × ${d} = ${trim(r2(3.14 * d))} inches.`, `**Step 2: Distance for all ${rev} turns.** Each turn adds another ${trim(r2(3.14 * d))} inches, so multiply: ${trim(r2(3.14 * d))} × ${rev} = ${trim(r2(3.14 * d * rev))} inches.`, `**Step 3: Round to the nearest tenth.** **Answer:** ${dist.toFixed(1)} inches.`] };
  });
  add('MA.7.GR.1.4', (r) => {
    const rad = r.int(2, 12), A = r2(3.14 * rad * rad);
    return { type: 'num', answer: trim(A), tol: 0.6, formula: 'Area of a circle: A = πr²  (π ≈ 3.14)', prompt: `Find the area of a circle with radius ${rad} cm. Use 3.14 for π. Round to the nearest hundredth if needed.`,
      reteach: ['Area of a circle A = π × r².', `r² = ${rad} × ${rad} = ${rad * rad}.`, `A = 3.14 × ${rad * rad} = ${trim(A)} cm².`] };
  });
  add('MA.7.GR.1.4', (r) => {
    const d = r.pick([10, 12, 14, 16]), sl = r.pick([6, 8]), ate = r.int(1, 3), rad = d / 2, A = r2(3.14 * rad * rad * ate / sl);
    return { type: 'num', answer: trim(r1(A)), tol: 0.6, formula: 'Area of a circle: A = πr²  ·  r = d ÷ 2  (π ≈ 3.14)', prompt: `A ${d}-inch pizza (that's the diameter) is cut into ${sl} equal slices. ${nm(r)} eats ${ate} slice${ate > 1 ? 's' : ''}. About how many square inches of pizza is that? Use 3.14 for π and round to the nearest tenth.`,
      reteach: [`Radius = ${d} ÷ 2 = ${rad} in. Whole pizza area = 3.14 × ${rad}² = ${trim(r2(3.14 * rad * rad))} in².`, `Each slice is 1/${sl} of the pizza; ${ate} slice${ate > 1 ? 's are' : ' is'} ${ate}/${sl}.`, `${trim(r2(3.14 * rad * rad))} × ${ate}/${sl} = ${trim(A)}, which rounds to ${r1(A).toFixed(1)} in².`] };
  });
  add('MA.7.GR.1.5', (r) => {
    const s = r.pick([2, 4, 5, 8, 10]), dl = r.pick([1.5, 2, 2.5, 3, 3.5, 4, 6.5]), ans = r2(dl * s);
    return { type: 'num', answer: trim(ans), formula: 'Actual length = drawing length × scale', prompt: `A floor plan uses the scale 1 inch : ${s} feet. A room is ${dl} inches long on the drawing. How long is the actual room, in feet?`,
      reteach: ['The scale says every 1 inch on paper = ' + s + ' feet in real life.', `${dl} inches × ${s} feet per inch.`, `= ${trim(ans)} feet.`] };
  });
  add('MA.7.GR.1.5', (r) => {
    const k = r.pick([2, 3, 4]), L = r.int(2, 6), W = r.int(2, 5), A = L * W * k * k;
    return { type: 'num', answer: A, formula: 'Rectangle: A = l × w  ·  Scaled area = original area × k²', prompt: `A rectangle is ${L} cm by ${W} cm. It is enlarged with a scale factor of ${k}. What is the area of the NEW rectangle, in square centimeters?`,
      reteach: [`Multiply each length by ${k}: ${L * k} cm by ${W * k} cm.`, `New area = ${L * k} × ${W * k} = ${A} cm².`, `Notice: area grows by ${k}² = ${k * k} times (${L * W} × ${k * k} = ${A}), not just ${k} times.`] };
  });
  add('MA.7.GR.2.1', (r) => {
    const rad = r.int(1, 6), h = r.int(2, 12), circles = 2 * 3.14 * rad * rad, rect = 2 * 3.14 * rad * h, SA = r2(circles + rect);
    return { type: 'num', answer: trim(SA), tol: 0.6, formula: 'Cylinder surface area: SA = 2πr² + 2πrh  (π ≈ 3.14)', prompt: `The net of a cylinder is two circles (radius ${rad} cm) and a rectangle whose height is ${h} cm and whose length is the circle's circumference. Find the total surface area. Use 3.14 for π and round to the nearest hundredth.`,
      reteach: [`Two circles: 2 × 3.14 × ${rad}² = ${trim(r2(circles))} cm².`, `Rectangle: length = circumference = 2 × 3.14 × ${rad} = ${trim(r2(2 * 3.14 * rad))}; area = ${trim(r2(2 * 3.14 * rad))} × ${h} = ${trim(r2(rect))} cm².`, `Total = ${trim(r2(circles))} + ${trim(r2(rect))} = ${trim(SA)} cm².`] };
  });
  add('MA.7.GR.2.2', (r) => {
    const d = r.pick([6, 8, 10, 7, 9]), h = r.int(8, 15), lab = r1(3.14 * d * h);
    return { type: 'num', answer: trim(lab), tol: 0.6, formula: 'Lateral surface area of a cylinder: LA = πdh = 2πrh  (π ≈ 3.14)', prompt: `A label wraps all the way around the side of a soup can (no top or bottom). The can has a diameter of ${d} cm and a height of ${h} cm. What is the area of the label? Use 3.14 for π and round to the nearest tenth.`,
      reteach: ['The label is the rectangle part of the cylinder\'s net (lateral area).', `Rectangle length = circumference = 3.14 × ${d} = ${trim(r2(3.14 * d))} cm. Width = height = ${h} cm.`, `Area = ${trim(r2(3.14 * d))} × ${h} = ${trim(r2(3.14 * d * h))}, which rounds to ${lab.toFixed(1)} cm².`] };
  });
  add('MA.7.GR.2.3', (r) => {
    const rad = r.int(1, 7), h = r.int(2, 12), V = r2(3.14 * rad * rad * h);
    return { type: 'num', answer: trim(V), tol: 0.6, formula: 'Volume of a cylinder: V = πr²h  (π ≈ 3.14)', prompt: `A cylindrical ${r.pick(['water tank', 'grain bin', 'storage tank', 'above-ground pool'])} has a radius of ${rad} ft and a height of ${h} ft. What is its volume in cubic feet? Use 3.14 for π.`,
      reteach: ['Volume of a cylinder = area of the base circle × height = π r² h.', `Base area = 3.14 × ${rad}² = ${trim(r2(3.14 * rad * rad))} ft².`, `× ${h} = ${trim(V)} ft³.`] };
  });
  add('MA.7.GR.2.3', (r) => {
    const d = r.pick([4, 6, 8, 10]), h = r.int(5, 12), rad = d / 2, V = r2(3.14 * rad * rad * h);
    return { type: 'num', answer: trim(V), tol: 0.6, formula: 'Volume of a cylinder: V = πr²h  ·  r = d ÷ 2  (π ≈ 3.14)', prompt: `A can has a DIAMETER of ${d} inches and a height of ${h} inches. How many cubic inches does it hold? Use 3.14 for π.`,
      reteach: [`Careful: the radius is half the diameter → r = ${rad} in.`, `Base area = 3.14 × ${rad}² = ${trim(r2(3.14 * rad * rad))} in².`, `Volume = ${trim(r2(3.14 * rad * rad))} × ${h} = ${trim(V)} in³.`] };
  });

  // ===================== DP =====================
  const median = (a) => { const s = a.slice().sort((x, y) => x - y), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
  add('MA.7.DP.1.1', (r) => {
    const base = r.int(20, 40), data = Array.from({ length: 6 }, () => base + r.int(-5, 5)); data.push(base + r.int(40, 70));
    const ans = 'median, because the outlier pulls the mean up';
    return { type: 'mc', answer: ans, choices: mc(ans, ['mean, because it uses every value', 'range, because it shows the spread', 'mode, because there is always one'], r), prompt: `Data: ${r.shuffle(data).join(', ')}\nWhich measure of center best describes this data set?`,
      reteach: (() => { const s = data.slice().sort((x, y) => x - y), sum = data.reduce((x, y) => x + y, 0), mean = Math.round(sum / 7 * 10) / 10; return [`**Look for an outlier:** a value far away from the rest. Here ${s[6]} is much larger than the other values, which are all between ${s[0]} and ${s[5]}.`, `**Step 1: Find the median (the middle value).** In order: ${s.join(', ')}. The middle (4th) value is ${s[3]}.`, `**Step 2: Find the mean.** Add all 7 values and divide by 7: ${sum} ÷ 7 ≈ ${trim(mean)}.`, `**Step 3: Compare.** The mean (about ${trim(mean)}) gets pulled up toward the outlier. The median (${s[3]}) sits right among the typical values. When there is an outlier, the median is the better measure of center.`]; })() };
  });
  add('MA.7.DP.1.1', (r) => {
    let d = Array.from({ length: 8 }, () => r.int(1, 30)).sort((a, b) => a - b);
    const lo = d.slice(0, 4), hi = d.slice(4), q1 = median(lo), q3 = median(hi), iqr = q3 - q1;
    return { type: 'num', answer: trim(iqr), formula: 'Interquartile Range: IQR = Q₃ − Q₁', prompt: `Find the interquartile range (IQR) of this data: ${r.shuffle(d).join(', ')}`,
      reteach: [`Order the data: ${d.join(', ')}.`, `Split the 8 values into a lower half and an upper half. Lower half: ${lo.join(', ')}. Q1 is its middle: (${lo[1]} + ${lo[2]}) ÷ 2 = ${trim(q1)}.`, `Upper half: ${hi.join(', ')}. Q3 is its middle: (${hi[1]} + ${hi[2]}) ÷ 2 = ${trim(q3)}.`, `IQR = Q3 − Q1 = ${trim(q3)} − ${trim(q1)} = ${trim(iqr)}.`] };
  });
  add('MA.7.DP.1.1', (r) => {
    const d = Array.from({ length: 5 }, () => r.int(2, 20)), s = d.reduce((a, b) => a + b, 0), k = r.int(0, 4); d[k] += (5 - (s % 5)) % 5;
    const mean = d.reduce((a, b) => a + b, 0) / 5;
    return { type: 'num', answer: mean, formula: 'Mean = sum of values ÷ number of values', prompt: `${nm(r)} recorded the number of minutes spent reading each day: ${d.join(', ')}. What is the mean?`,
      reteach: [`**What the mean is:** the "fair share" — if all the minutes were pooled and shared evenly over the 5 days, how many would each day get?`, `**Step 1: Pool them (add).** ${d.join(' + ')} = ${mean * 5} minutes.`, `**Step 2: Share evenly (divide by the number of days, 5).** ${mean * 5} ÷ 5 = ${mean}.`, `**Answer:** ${mean} minutes.`] };
  });
  add('MA.7.DP.1.2', (r) => {
    const a = r.int(70, 82), b = a + r.int(2, 8), ra = r.int(8, 15), rb = ra + r.int(6, 15);
    const ans = `Class A's scores are more consistent (smaller IQR), but Class B has the higher median.`;
    return { type: 'mc', answer: ans, choices: mc(ans, ['Class A has the higher median and is more consistent.', 'Class B is more consistent because its IQR is larger.', 'The classes cannot be compared because they have different students.'], r),
      prompt: `Two classes took the same quiz.\nClass A: median ${a}, IQR ${ra}\nClass B: median ${b}, IQR ${rb}\nWhich statement is true?`,
      reteach: ['The MEDIAN compares the typical (center) score: ' + b + ' > ' + a + ', so Class B is higher.', 'The IQR measures spread; a SMALLER IQR means scores are closer together (more consistent).', `Class A's IQR (${ra}) < Class B's (${rb}), so Class A is more consistent.`] };
  });
  add('MA.7.DP.1.2', (r) => {
    const m1 = r.int(10, 30), m2 = m1 + r.int(3, 12);
    return { type: 'num', answer: m2 - m1, prompt: `The mean number of push-ups for 7th graders was ${m1}, and for 8th graders it was ${m2}. How many more push-ups is the 8th-grade mean than the 7th-grade mean?`,
      reteach: ['To compare two means, find the difference.', `${m2} − ${m1} = ${m2 - m1}.`] };
  });
  add('MA.7.DP.1.3', (r) => {
    const s = r.pick([50, 60, 80, 100, 120, 200]), k = r.int(2, Math.floor(s / 5)), N = s * r.int(5, 30), ans = k * N / s;
    const ctx = r.pick([['students surveyed', 'said they prefer pizza for lunch', 'students in the district']]);
    return { type: 'num', answer: ans, formula: 'Predicted count = (sample part ÷ sample size) × population', prompt: `In a random sample of ${s} ${ctx[0]}, ${k} ${ctx[1]}. Predict how many of the ${commas(N)} ${ctx[2]} would say the same.`,
      reteach: [`The sample rate is ${k}/${s}.`, `Set up a proportion: ${k}/${s} = x/${commas(N)}.`, `x = ${commas(N)} × ${k} ÷ ${s} = ${commas(ans)}.`] };
  });
  add('MA.7.DP.1.3', (r) => {
    const s = r.pick([400, 500, 600, 800]), k = r.int(2, 8), N = r.pick([2000, 3000, 4000, 5000, 6000]), ans = k * N / s;
    return { type: 'num', answer: trim(ans), formula: 'Predicted count = (sample part ÷ sample size) × population', prompt: `A factory checked ${s} light bulbs and found ${k} defective. If it makes ${commas(N)} bulbs this week, about how many would you predict are defective?`,
      reteach: [`Defect rate = ${k} ÷ ${s}.`, `${commas(N)} × ${k}/${s} = ${trim(ans)}.`, `Predict about ${trim(ans)} defective bulbs.`] };
  });
  add('MA.7.DP.1.4', (r) => {
    const pct = r.pick([10, 15, 20, 25, 30, 35, 40, 45, 50, 60, 75]), deg = pct * 3.6;
    return { type: 'num', answer: trim(deg), formula: 'Central angle = percent × 360°', prompt: `In a circle graph of favorite sports, ${pct}% chose soccer. What is the central angle of the soccer section, in degrees?`,
      reteach: ['**A circle graph is one whole circle, and a whole circle turns 360°.** Each section gets the same percent of the 360° as its percent of the data.', `**Step 1: Change the percent to a decimal.** ${pct}% = ${pct}/100 = ${trim(pct / 100)}.`, `**Step 2: Take that part of 360°.** ${trim(pct / 100)} × 360 = ${trim(deg)}.`, `**Check:** 50% would be half the circle (180°). ${pct}% is ${pct < 50 ? 'less than half, so the angle should be less than 180°' : pct > 50 ? 'more than half, so the angle should be more than 180°' : 'exactly half'}. **Answer:** ${trim(deg)}°.`] };
  });
  add('MA.7.DP.1.4', (r) => {
    const tot = r.pick([40, 60, 80, 120, 200]), part = tot * r.pick([0.1, 0.2, 0.25, 0.3, 0.4, 0.15]), deg = part / tot * 360;
    return { type: 'num', answer: trim(deg), formula: 'Central angle = (part ÷ whole) × 360°', prompt: `Out of ${tot} students, ${trim(part)} ride the bus. In a circle graph, how many degrees should the "bus" section be?`,
      reteach: ['**The bus section shows what fraction of all the students ride the bus.** A whole circle is 360°, so the section gets that same fraction of 360°.', `**Step 1: Write the fraction.** ${trim(part)} out of ${tot} = ${trim(part)}/${tot} = ${trim(part / tot)}.`, `**Step 2: Take that part of 360°.** ${trim(part / tot)} × 360 = ${trim(deg)}.`, `**Answer:** ${trim(deg)}°.`] };
  });
  add('MA.7.DP.1.5', (r) => {
    const c = r.pick([
      ['to show what percent of a budget goes to each category', 'circle graph', 'Circle graphs show parts of a whole (percents that add to 100%).'],
      ['to show how many students scored in each 10-point range (60–69, 70–79, ...)', 'histogram', 'Histograms show frequencies of numerical data grouped into equal intervals.'],
      ['to compare the median and spread of two teams\' heights', 'box plot', 'Box plots show the median, quartiles, and spread, so two can be compared side by side.'],
      ['to compare the number of votes for four different club names', 'bar chart', 'Bar charts compare counts of categories (non-numerical groups).'],
      ['to show every individual test score from a class of 20 while keeping the digits', 'stem-and-leaf plot', 'A stem-and-leaf plot keeps each actual data value visible.']]);
    return { type: 'mc', answer: c[1], choices: mc(c[1], ['circle graph', 'histogram', 'box plot', 'bar chart', 'stem-and-leaf plot'], r), prompt: `Which display is the BEST choice ${c[0]}?`, reteach: ['**Match the display to its job.** Circle graph: parts of a whole. Histogram: how many numbers fall in each equal range. Box plot: median and spread. Bar chart: counts for separate categories. Stem-and-leaf plot: every individual value.', `**What this question needs:** ${c[0].replace(/^to /, '')}. ${c[2]}`, `**Answer:** ${c[1]}.`] };
  });
  add('MA.7.DP.2.1', (r) => {
    const c = r.pick([['flip a coin and roll a number cube (1–6)', 12, '2 × 6'], ['flip two coins', 4, '2 × 2'], ['spin a spinner with 3 equal colors and flip a coin', 6, '3 × 2'], ['roll two number cubes', 36, '6 × 6'], ['choose a shirt (4 colors) and pants (3 colors)', 12, '4 × 3'], ['flip three coins', 8, '2 × 2 × 2']]);
    return { type: 'num', answer: c[1], formula: 'Fundamental Counting Principle: total outcomes = (choices 1) × (choices 2) × …', prompt: `How many outcomes are in the sample space if you ${c[0]}?`,
      reteach: ['The sample space is the list of ALL possible outcomes.', 'You can list them or use a tree diagram, or multiply the number of choices for each part (counting principle).', `${c[2]} = ${c[1]} outcomes.`] };
  });
  add('MA.7.DP.2.2', (r) => {
    const opts = [[0, 'impossible'], [0.1, 'unlikely'], [0.5, 'equally likely as unlikely'], [0.85, 'likely'], [1, 'certain']];
    const [p, w] = r.pick(opts), show = r.pick([String(p), Math.round(p * 100) + '%']);
    return { type: 'mc', answer: w, choices: mc(w, opts.map((o) => o[1]), r), prompt: `An event has a probability of ${show}. Which word best describes how likely it is?`,
      reteach: ['Probability goes from 0 (impossible) to 1 (certain).', 'Near 0 → unlikely; 1/2 → equally likely; near 1 → likely.', `${show} → ${w}.`] };
  });
  add('MA.7.DP.2.2', (r) => {
    const a = r.int(2, 8), b = r.int(2, 8), c = r.int(2, 8), tot = a + b + c, colors = ['red', 'blue', 'green'], counts = [a, b, c];
    let i = r.int(0, 2), j = (i + 1 + r.int(0, 1)) % 3; if (counts[i] === counts[j]) counts[i] += 1;
    const t = counts.reduce((x, y) => x + y, 0), more = counts[i] > counts[j] ? colors[i] : colors[j];
    const ans = `Picking ${more}`;
    return { type: 'mc', answer: ans, choices: [ans, `Picking ${more === colors[i] ? colors[j] : colors[i]}`, 'They are equally likely'], prompt: `A bag has ${counts[0]} red, ${counts[1]} blue, and ${counts[2]} green marbles. Which is MORE likely: picking ${colors[i]} or picking ${colors[j]}?`,
      reteach: [`P(${colors[i]}) = ${counts[i]}/${t}, P(${colors[j]}) = ${counts[j]}/${t}.`, 'Same denominator, so compare numerators.', `${more} has more marbles, so it is more likely.`] };
  });
  add('MA.7.DP.2.3', (r) => {
    const a = r.int(1, 9), b = r.int(1, 9), c = r.int(1, 9), t = a + b + c, ans = frac(b, t);
    return { type: 'num', answer: ans, simplestHint: true, formula: 'P(event) = favorable outcomes ÷ total outcomes', prompt: `A bag has ${a} red, ${b} blue, and ${c} yellow tiles. One tile is picked at random. What is P(blue)? Write a fraction in simplest form.`,
      reteach: ['P(event) = favorable outcomes ÷ total outcomes.', `Favorable: ${b} blue. Total: ${a} + ${b} + ${c} = ${t}.`, `P(blue) = ${b}/${t}${ans.d !== t ? ' = ' + fimp(ans) : ''}.`] };
  });
  add('MA.7.DP.2.3', (r) => {
    const c = r.pick([['a number greater than 4', 2], ['an even number', 3], ['a prime number', 3], ['a multiple of 3', 2], ['a number less than 3', 2], ['a 6', 1]]), ans = frac(c[1], 6);
    return { type: 'num', answer: ans, simplestHint: true, formula: 'P(event) = favorable outcomes ÷ total outcomes', prompt: `You roll a fair number cube (1–6). What is the probability of rolling ${c[0]}? Write a fraction in simplest form.`,
      reteach: ['List the sample space: 1, 2, 3, 4, 5, 6 (6 outcomes).', `Count the outcomes that are ${c[0]}: ${c[1]}.`, `P = ${c[1]}/6 = ${fimp(ans)}.`] };
  });
  add('MA.7.DP.2.4', (r) => {
    const n = r.pick([20, 40, 50, 100]), h = Math.round(n * (0.5 + (r.int(-15, 15) / 100))), exp = h / n;
    return { type: 'num', answer: trim(exp), accept: [fimp(frac(h, n))], formula: 'Experimental P(event) = times event occurred ÷ total trials', prompt: `${nm(r)} flipped a coin ${n} times and got heads ${h} times. What is the experimental probability of heads, as a decimal?`,
      reteach: ['Experimental probability = (times it happened) ÷ (total trials).', `${h} ÷ ${n} = ${trim(exp)}.`, `Compare: the theoretical probability is 0.5. More trials usually bring the experimental result closer to 0.5.`] };
  });
  add('MA.7.DP.2.4', (r) => {
    const n = r.pick([60, 120, 300, 600]), k = Math.round(n / 6 + r.int(-6, 6)), th = n / 6, diff = Math.abs(k - th);
    return { type: 'num', answer: trim(diff), formula: 'Expected count = theoretical probability × total trials', prompt: `A number cube is rolled ${n} times and lands on 3 a total of ${k} times. The theoretical probability of rolling a 3 is 1/6. What is the difference between the actual number of 3s and the expected number?`,
      reteach: [`Expected = ${n} × 1/6 = ${th}.`, `Difference = |${k} − ${th}| = ${trim(diff)}.`] };
  });
})();
