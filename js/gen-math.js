/* gen-math.js - Math problem generators, one or more per B.E.S.T. MA.5 benchmark.
   Each generator takes a seeded rng `r` and returns an item:
   {type, prompt, answer, [accept], [choices], [svg], [unit], reteach:[steps...]}
   Same seed -> same problem, so worksheets are stable. */
(function () {
  const WW = globalThis.WW;
  const { frac, fadd, fsub, fmul, fdiv, fstr, fimp, gcd, lcm, trim, commas, money, mixed } = WW;
  const G = (WW.mathGens = {});
  const add = (code, fn) => { (G[code] = G[code] || []).push(fn); };

  const uniq = (arr) => Array.from(new Set(arr.map(String)));
  function mc(answer, distract, r) {
    const d = uniq(distract).filter((x) => x !== String(answer));
    const choices = [String(answer)].concat(d.slice(0, 3));
    return r.shuffle(choices);
  }
  const placeName = { 2: 'hundreds', 1: 'tens', 0: 'ones', '-1': 'tenths', '-2': 'hundredths', '-3': 'thousandths' };
  const ones = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  const tens = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  const words99 = (n) => (n < 20 ? ones[n] : tens[Math.floor(n / 10)] + (n % 10 ? '-' + ones[n % 10] : ''));
  const names = ['Maya', 'Jordan', 'Sofia', 'Carlos', 'Ava', 'Noah', 'Lily', 'Marcus', 'Priya', 'Owen', 'Zoe', 'Leo'];
  const nm = (r) => r.pick(names);

  // ===================== NSO: number sense =====================
  add('MA.5.NSO.1.1', (r) => {
    const d = r.int(2, 9);
    const p1 = r.int(0, 2), p2 = r.int(-3, p1 - 1);
    const top = Math.max(p1, 0), bot = Math.min(p2, -1);
    let s = '';
    for (let e = top; e >= bot; e--) {
      if (e === -1) s += '.';
      let dg = e === p1 || e === p2 ? d : r.pick([1, 2, 3, 4, 5, 6, 7, 8, 9].filter((x) => x !== d));
      s += dg;
    }
    const k = p1 - p2, ans = Math.pow(10, k);
    return {
      type: 'num', answer: ans,
      prompt: `In the number ${s}, the digit ${d} appears twice. How many times as much is the value of the ${d} in the ${placeName[p1]} place as the value of the ${d} in the ${placeName[p2]} place?`,
      reteach: [
        `Each place is 10 times as much as the place to its right.`,
        `The ${d} in the ${placeName[p1]} place is worth ${trim(d * Math.pow(10, p1))}. The ${d} in the ${placeName[p2]} place is worth ${trim(d * Math.pow(10, p2))}.`,
        `Moving from the ${placeName[p2]} place to the ${placeName[p1]} place is ${k} step${k > 1 ? 's' : ''} to the left, and each step to the left is worth 10 times as much${k > 1 ? `, so multiply by 10 ${k} times: ${Array(k).fill(10).join(' × ')} = ${ans}` : ''}. Check: ${trim(d * Math.pow(10, p2))} × ${ans} = ${trim(d * Math.pow(10, p1))}.`,
        `Answer: ${ans} times as much.`]
    };
  });
  add('MA.5.NSO.1.1', (r) => {
    const d = r.int(2, 9), exp = r.int(-1, 1);
    const places = ['tenths', 'ones', 'tens'];
    const from = places[exp + 1];
    const dirLeft = r.pick([true, false]);
    const to = dirLeft ? placeName[exp + 1] : placeName[exp - 1];
    const ans = dirLeft ? '10 times as much' : '1/10 as much';
    const val = d * Math.pow(10, exp);
    return {
      type: 'mc', choices: ['10 times as much', '1/10 as much', '100 times as much', '1/100 as much'], answer: ans,
      prompt: `A digit ${d} is in the ${placeName[exp]} place, so its value is ${trim(val)}. If the ${d} moves one place to the ${dirLeft ? 'left' : 'right'}, how does its value change?`,
      reteach: [`Moving one place to the left makes a digit worth 10 times as much. Moving one place to the right makes it worth 1/10 as much.`,
        `The ${d} moves ${dirLeft ? 'left' : 'right'}: ${trim(val)} ${dirLeft ? '× 10' : '÷ 10'} = ${trim(dirLeft ? val * 10 : val / 10)}.`,
        `Answer: ${ans}.`]
    };
  });

  add('MA.5.NSO.1.2', (r) => {
    const t = r.int(1, 9), o = r.int(1, 9), te = r.int(0, 9), h = r.int(0, 9), th = r.int(1, 9);
    const parts = [`${t * 10}`, `${o}`];
    if (te) parts.push(trim(te / 10)); if (h) parts.push(trim(h / 100)); parts.push(trim(th / 1000));
    const ans = `${t}${o}.${te}${h}${th}`;
    return {
      type: 'num', answer: ans, prompt: `Write this expanded form in standard form:\n${parts.join(' + ')}`,
      reteach: [`Put each part in its own place value: ${t} tens, ${o} ones, ${te} tenths, ${h} hundredths, ${th} thousandths.`,
        `Zeros hold the place when a place is missing. Here, the tenths digit is ${te} and the hundredths digit is ${h}.`, `Standard form: ${ans}.`]
    };
  });
  add('MA.5.NSO.1.2', (r) => {
    const w = r.int(2, 99), th = r.pick([1, 2, 3, 4, 5, 6, 7, 8, 9]) * 10 + r.int(1, 9);
    const ans = `${w}.${String(th).padStart(3, '0')}`;
    const words = `${words99(w)} and ${words99(th)} thousandths`;
    const rev = String(th).padStart(3, '0').split('').reverse().join('');
    const wrong = [`${w}.${th}`, `${w}.${th}0`, `${w}${th}`, `${w}.${rev}`].filter((x) => parseFloat(x) !== parseFloat(ans));
    return {
      type: 'mc', answer: ans, choices: mc(ans, wrong, r),
      prompt: `Which is the standard form of "${words}"?`,
      reteach: [`"and" marks the decimal point. The whole number part is ${w}.`,
        `The last word, "thousandths," tells how many decimal places: 3. ${th} thousandths means the digits ${String(th).padStart(3, '0')} fill all three places.`,
        `Standard form: ${ans}.`]
    };
  });

  add('MA.5.NSO.1.3', (r) => {
    const w = r.int(1, 9), a = r.int(1, 9), b = r.int(1, 9), c = r.int(1, 9);
    const n = `${w}.${a}${b}${c}`;
    const pick = r.int(0, 2);
    const labels = [['tenths', a], ['hundredths', b], ['thousandths', c]];
    const parts = labels.map((x, i) => (i === pick ? '___ ' + x[0] : `${x[1]} ${x[0]}`));
    return {
      type: 'num', answer: labels[pick][1], prompt: `Fill in the blank to decompose ${n}:\n${w} ones + ${parts.join(' + ')}`,
      reteach: [`Read ${n} digit by digit: ${w} ones, ${a} tenths, ${b} hundredths, ${c} thousandths.`,
        `The missing place is ${labels[pick][0]}, and that digit in ${n} is ${labels[pick][1]}.`, `Answer: ${labels[pick][1]}.`]
    };
  });
  add('MA.5.NSO.1.3', (r) => {
    const type = r.int(0, 2);
    if (type === 0) {
      const t = r.int(1, 9), h = r.int(1, 9);
      const v = `${t}.${h}`; const ans = t * 10 + h;
      return { type: 'num', answer: ans, prompt: `${v} is the same as how many tenths?`,
        reteach: [`One whole = 10 tenths. So ${t} wholes = ${t * 10} tenths.`, `Add the ${h} extra tenths: ${t * 10} + ${h} = ${ans}.`, `Answer: ${ans} tenths.`] };
    }
    if (type === 1) {
      const a = r.int(1, 9), b = r.int(1, 9);
      const v = `0.${a}${b}`; const ans = a * 10 + b;
      return { type: 'num', answer: ans, prompt: `${v} is the same as how many hundredths?`,
        reteach: [`${v} reads as "${ans} hundredths" because the last digit is in the hundredths place.`, `Check: ${a} tenths = ${a * 10} hundredths, plus ${b} hundredths = ${ans} hundredths.`, `Answer: ${ans}.`] };
    }
    const a = r.int(1, 9), b = r.int(1, 9), c = r.int(1, 9);
    const ans = `0.${a}${b}${c}`;
    return { type: 'num', answer: ans, prompt: `Compose the number:\n${trim(a / 10)} + ${trim(b / 100)} + ${trim(c / 1000)} = ?`,
      reteach: [`Line up each part by place value: ${a} in the tenths, ${b} in the hundredths, ${c} in the thousandths.`, `Write the digits in order after the decimal point.`, `Answer: ${ans}.`] };
  });

  add('MA.5.NSO.1.4', (r) => {
    // compare two decimals with tricky lengths
    const pairs = [];
    const a = r.int(1, 9), b = r.int(1, 9), c = r.int(1, 9);
    const x = `0.${a}${b}`, y = `0.${c}`;
    const vx = parseFloat(x), vy = parseFloat(y);
    const sym = vx < vy ? '<' : vx > vy ? '>' : '=';
    return {
      type: 'mc', choices: ['<', '>', '='], answer: sym, prompt: `Which symbol makes this true?\n${x}  ___  ${y}`,
      reteach: [`Compare place by place from the left. Give both numbers the same number of decimal places: ${y} = 0.${c}0.`,
        `Now compare ${x} and 0.${c}0 as hundredths: ${a * 10 + b} hundredths vs ${c * 10} hundredths.`,
        `${a * 10 + b} ${sym} ${c * 10}, so ${x} ${sym} ${y}. (Longer is not always bigger!)`]
    };
  });
  add('MA.5.NSO.1.4', (r) => {
    const base = r.int(2, 9);
    const set = new Set();
    while (set.size < 4) { const len = r.int(1, 3); const digs = Array.from({ length: len }, () => r.int(1, 9)).join(''); set.add(`${base}.${digs}`); }
    const list = Array.from(set);
    const sorted = list.slice().sort((p, q) => parseFloat(p) - parseFloat(q));
    return {
      type: 'numlist', answer: sorted, prompt: `Order these from least to greatest. Type them separated by commas.\n${list.join(',  ')}`,
      reteach: [`Write each number with 3 decimal places so they can be compared: ${list.map((s) => { const [i, f] = s.split('.'); return `${s} = ${i}.${f.padEnd(3, '0')}`; }).join('; ')}.`,
        `Compare them as if they were whole numbers of thousandths, from smallest to largest.`, `Least to greatest: ${sorted.join(', ')}.`]
    };
  });
  add('MA.5.NSO.1.4', (r) => {
    const set = new Set(); const w = r.int(1, 8);
    while (set.size < 4) { const len = r.int(2, 3); set.add(`${w}.${Array.from({ length: len }, () => r.int(0, 9)).join('')}`.replace(/0+$/, '')); }
    const list = Array.from(set).filter((s) => !s.endsWith('.'));
    if (list.length < 3) list.push(`${w}.5`, `${w}.05`);
    const l = uniq(list).slice(0, 4);
    const greatest = r.pick([true, false]);
    const sorted = l.slice().sort((p, q) => parseFloat(p) - parseFloat(q));
    const ans = greatest ? sorted[sorted.length - 1] : sorted[0];
    return {
      type: 'mc', answer: ans, choices: r.shuffle(l), prompt: `Which number is the ${greatest ? 'greatest' : 'least'}?`,
      reteach: [`Compare the whole numbers first, then tenths, then hundredths, then thousandths.`,
        `With equal place values: ${l.map((s) => { const [i, f = ''] = s.split('.'); return `${i}.${f.padEnd(3, '0')}`; }).join(', ')}.`, `The ${greatest ? 'greatest' : 'least'} is ${ans}.`]
    };
  });

  add('MA.5.NSO.1.5', (r) => {
    const whole = r.int(2, 98);
    const t = r.int(0, 9), h = r.int(0, 9), th = r.int(0, 9);
    const n = `${whole}.${t}${h}${th}`;
    const mode = r.pick(['tenth', 'hundredth', 'whole number']);
    const val = parseFloat(n);
    let ans, look, keep, why;
    if (mode === 'tenth') { ans = (Math.round(val * 10 + 1e-9) / 10); look = h; keep = 'tenths'; ans = trim(Math.round(parseFloat(n) * 10) / 10); }
    else if (mode === 'hundredth') { look = th; keep = 'hundredths'; ans = trim(Math.round(parseFloat(n) * 100) / 100); }
    else { look = t; keep = 'ones'; ans = String(Math.round(val)); }
    const roundUp = look >= 5;
    return {
      type: 'num', answer: ans, prompt: `Round ${n} to the nearest ${mode}.`,
      reteach: [`Find the ${keep} place. Look at the digit just to its right: it is ${look}.`,
        `If that digit is 5 or more, round up; if it is 4 or less, keep the digit the same. ${look} is ${roundUp ? '5 or more, so round UP' : '4 or less, so the digit STAYS'}.`,
        `Drop the digits after the ${keep} place. Answer: ${ans}.`]
    };
  });

  // multi-digit multiplication
  add('MA.5.NSO.2.1', (r) => {
    const a = r.int(100, 999), b = r.int(12, 98);
    const ones_ = b % 10, tens_ = b - ones_;
    const p1 = a * ones_, p2 = a * tens_;
    return {
      type: 'num', answer: a * b, prompt: `${commas(a)} × ${b} = ?`,
      reteach: (ones_ === 0 ? [`${b} is ${tens_ / 10} tens, so multiply ${commas(a)} × ${tens_ / 10} first, then multiply by 10 (write one zero at the end).`,
        `${commas(a)} × ${tens_ / 10} = ${commas(a * tens_ / 10)}`, `${commas(a * tens_ / 10)} × 10 = ${commas(p2)}.`] : [`Break ${b} into ${tens_} + ${ones_} and multiply ${commas(a)} by each part (partial products).`,
        `${commas(a)} × ${ones_} = ${commas(p1)}`, `${commas(a)} × ${tens_} = ${commas(p2)}  (multiply by ${tens_ / 10}, then add a zero)`,
        `Add the partial products: ${commas(p1)} + ${commas(p2)} = ${commas(a * b)}.`]).concat([ `Estimate to check: ${Math.round(a / 100) * 100} × ${Math.round(b / 10) * 10} = ${commas(Math.round(a / 100) * 100 * Math.round(b / 10) * 10)} - close to ${commas(a * b)}, so it's reasonable.`])
    };
  });
  add('MA.5.NSO.2.1', (r) => {
    const a = r.int(1000, 4999), b = r.int(11, 49);
    const it = r.pick([['A warehouse packs', 'boxes', 'bolts in each box', 'How many bolts in all?'], ['A school buys', 'packs', 'pencils in each pack', 'How many pencils in all?']]);
    const ones_ = b % 10, tens_ = b - ones_;
    const q = r.int(0, 1);
    const prompt = q ? `A stadium has ${b} sections. Each section has ${commas(a)} seats. How many seats are in the stadium?` : `${commas(a)} × ${b} = ?`;
    return {
      type: 'num', answer: a * b, prompt,
      reteach: [`Use the standard algorithm (or partial products). Multiply by the ones digit first, then the tens digit.`,
        `${commas(a)} × ${ones_} = ${commas(a * ones_)}`, `${commas(a)} × ${tens_} = ${commas(a * tens_)}`, `${commas(a * ones_)} + ${commas(a * tens_)} = ${commas(a * b)}.`,
        `Answer: ${commas(a * b)}.`]
    };
  });

  function longDivisionSteps(dividend, divisor) {
    const digits = String(dividend).split('').map(Number);
    let rem = 0, steps = [], q = '';
    let cur = 0, started = false;
    for (let i = 0; i < digits.length; i++) {
      cur = cur * 10 + digits[i];
      const qd = Math.floor(cur / divisor);
      if (qd > 0 || started) { started = true; q += qd; steps.push(`Bring down ${digits[i]} → ${cur}. ${divisor} goes into ${cur} ${qd} time${qd === 1 ? '' : 's'} (${divisor} × ${qd} = ${divisor * qd}). Subtract: ${cur} − ${divisor * qd} = ${cur - divisor * qd}.`); cur -= divisor * qd; }
      else { steps.push(`${divisor} does not go into ${cur} yet, so bring down the next digit.`); }
    }
    return { steps, quotient: q || '0', remainder: cur };
  }
  add('MA.5.NSO.2.2', (r) => {
    const divisor = r.int(11, 39); let q = r.int(21, 289); const rem = r.int(1, divisor - 1);
    const dividend = divisor * q + rem; const ls = longDivisionSteps(dividend, divisor);
    const ans = frac(dividend, divisor);
    return {
      type: 'num', answer: ans, prompt: `${commas(dividend)} ÷ ${divisor} = ?\nWrite any remainder as a fraction (for example 5 3/8).`,
      reteach: ['Use long division, then turn the remainder into a fraction: remainder over divisor.'].concat(ls.steps.slice(0, 6)).concat([`Quotient ${ls.quotient} with remainder ${ls.remainder}.`, `Remainder as a fraction = ${ls.remainder}/${divisor}.`, `Answer: ${ls.quotient} ${ls.remainder}/${divisor}.`])
    };
  });
  add('MA.5.NSO.2.2', (r) => {
    const divisor = r.int(2, 9) * r.pick([1, 10]) + 0; const q = r.int(40, 450);
    const rem = r.int(1, divisor - 1); const dividend = divisor * q + rem; const ls = longDivisionSteps(dividend, divisor);
    return {
      type: 'num', answer: frac(dividend, divisor), prompt: `${commas(dividend)} ÷ ${divisor} = ?\nWrite any remainder as a fraction.`,
      reteach: ['Divide, multiply, subtract, bring down - repeat. The leftover becomes the numerator of a fraction over the divisor.'].concat(ls.steps.slice(0, 6)).concat([`Remainder ${ls.remainder} ÷ divisor ${divisor} = ${ls.remainder}/${divisor}.`, `Answer: ${ls.quotient} ${ls.remainder}/${divisor} (any equivalent fraction works).`])
    };
  });

  // decimals +/- , x /, 
  add('MA.5.NSO.2.3', (r) => {
    const a = r.int(1000, 99999) / 100, b = r.int(100, 9999) / 1000;
    const sub = r.pick([true, false]);
    let x = a, y = b; if (sub && y > x) [x, y] = [y, x];
    const res = sub ? Math.round((x - y) * 1000) / 1000 : Math.round((x + y) * 1000) / 1000;
    const xs = x.toFixed(3), ys = y.toFixed(3);
    return {
      type: 'num', answer: trim(res), prompt: `${trim(x)} ${sub ? '−' : '+'} ${trim(y)} = ?`,
      reteach: [`Line up the decimal points. Add zeros so both numbers have the same number of decimal places:`, `${xs}\n${sub ? '−' : '+'} ${ys}`, `${sub ? 'Subtract' : 'Add'} from the right, regrouping when needed, and put the decimal point straight down.`, `Answer: ${trim(res)}.`]
    };
  });
  add('MA.5.NSO.2.4', (r) => {
    const a = r.int(21, 89), bb = Math.round((r.int(2, 8) / 10 + r.pick([0.03, 0.07, 0.01, 0.04])) * 100) / 100;
    const ra = Math.round(a / 10) * 10, rb = Math.round(bb * 10) / 10, t10 = Math.round(rb * 10), est = Math.round(ra * rb * 100) / 100;
    return {
      type: 'mc', answer: trim(est), choices: mc(trim(est), [est * 10, est / 10, est * 100].map((x) => trim(x)), r), prompt: `Which is the best estimate for ${a} × ${trim(bb)}?`,
      reteach: [`**Step 1: Round each number to a friendly number.** ${a} is close to ${ra}. ${trim(bb)} is close to ${trim(rb)} (${t10} tenths).`,
        `**Step 2: Multiply the friendly numbers.** ${ra} × ${trim(rb)}: first ${ra} × ${t10} = ${ra * t10}, then take one tenth of that (because ${trim(rb)} is ${t10} TENTHS): ${trim(est)}.`,
        `**Step 3: Check the size.** ${trim(bb)} is less than 1, so the product must be LESS than ${a}. The exact answer is ${trim(Math.round(a * bb * 10000) / 10000)}, which is close to ${trim(est)}.`]
    };
  });
  add('MA.5.NSO.2.5', (r) => {
    const base = r.int(11, 999) / r.pick([1, 10]);
    const div = r.pick([0.1, 0.01]); const mult = r.pick([true, false]);
    const k = div === 0.1 ? 10 : 100;
    const ans = mult ? base * div : base * k;
    const res = Math.round(ans * 1e6) / 1e6;
    return {
      type: 'num', answer: trim(res), prompt: mult ? `${trim(base)} × ${div} = ?` : `${trim(base)} ÷ ${div} = ?`,
      reteach: mult ? [`Multiplying by ${div} is the same as dividing by ${k}: it makes the number ${k} times smaller.`, `Move the decimal point ${k === 10 ? 'one place' : 'two places'} to the left in ${trim(base)}.`, `Answer: ${trim(res)}.`]
        : [`Dividing by ${div} asks "how many ${div}s fit in ${trim(base)}?" There are ${k} of them in every 1.`, `So multiply by ${k}: move the decimal point ${k === 10 ? 'one place' : 'two places'} to the right.`, `Answer: ${trim(res)}.`]
    };
  });

  // ===================== FR: fractions =====================
  const dens = [2, 3, 4, 5, 6, 8, 10, 12];
  function unlikePair(r) {
    let d1, d2; do { d1 = r.pick(dens); d2 = r.pick(dens); } while (d1 === d2 || lcm(d1, d2) > 24 || (d1 % d2 === 0 && r.int(0, 1)) || (d2 % d1 === 0 && r.int(0, 1)));
    return [d1, d2];
  }
  const showFrac = (n, d) => `${n}/${d}`;
  add('MA.5.FR.1.1', (r) => {
    const n = r.int(1, 9), d = r.int(2, 12); const who = nm(r);
    const things = r.pick([['pizzas', 'friends'], ['pounds of trail mix', 'hikers'], ['gallons of juice', 'students'], ['yards of ribbon', 'bracelets']]);
    const ans = frac(n, d);
    return {
      type: 'num', answer: ans, prompt: `${who} has ${n} ${things[0]} to share equally among ${d} ${things[1]}. How much does each one get? (Write a fraction.)`,
      reteach: [`Sharing equally means dividing: ${n} ÷ ${d}.`, `A fraction bar means division, so ${n} ÷ ${d} = ${n}/${d}. The numerator is the amount being shared; the denominator is how many shares.`, n > d ? `Since ${n} is bigger than ${d}, each share is more than 1: ${n}/${d} = ${fstr(frac(n, d))}.` : `Each share is less than 1 because ${n} is less than ${d}.`, `Answer: ${fstr(ans)} (${showFrac(n, d)} in simplest form is ${fstr(ans)}).`]
    };
  });
  add('MA.5.FR.1.1', (r) => {
    const n = r.int(1, 7), d = r.int(n + 1, 12);
    const ans = `${n} ÷ ${d}`;
    return {
      type: 'mc', answer: ans, choices: mc(ans, [`${d} ÷ ${n}`, `${n} × ${d}`, `${n} − ${d}`], r), prompt: `Which division problem is the same as the fraction ${showFrac(n, d)}?`,
      reteach: [`A fraction is a division problem: top ÷ bottom.`, `${showFrac(n, d)} means ${n} ÷ ${d}. (The numerator is divided by the denominator, not the other way around.)`]
    };
  });

  add('MA.5.FR.2.1', (r) => {
    const [d1, d2] = unlikePair(r);
    const n1 = r.int(1, d1 - 1), n2 = r.int(1, d2 - 1);
    const sub = r.int(0, 1) === 1; let A = frac(n1, d1), B = frac(n2, d2);
    let x = [n1, d1], y = [n2, d2];
    if (sub && (n1 / d1) < (n2 / d2)) { [x, y] = [y, x]; [A, B] = [B, A]; }
    const L = lcm(x[1], y[1]);
    const xe = x[0] * (L / x[1]), ye = y[0] * (L / y[1]);
    const res = sub ? fsub(A, B) : fadd(A, B);
    return {
      type: 'num', answer: res, prompt: `${showFrac(...x)} ${sub ? '−' : '+'} ${showFrac(...y)} = ?   (simplest form)`,
      reteach: [`Unlike denominators (${x[1]} and ${y[1]}) mean the pieces are different sizes. Find a common denominator: the least common multiple of ${x[1]} and ${y[1]} is ${L}.`,
        `${showFrac(...x)} = ${showFrac(xe, L)} (multiply top and bottom by ${L / x[1]}).`, `${showFrac(...y)} = ${showFrac(ye, L)} (multiply top and bottom by ${L / y[1]}).`,
        `${sub ? 'Subtract' : 'Add'} the numerators, keep the denominator: ${xe} ${sub ? '−' : '+'} ${ye} = ${sub ? xe - ye : xe + ye}, so ${showFrac(sub ? xe - ye : xe + ye, L)}.`, `Simplify: ${fstr(res)}.`]
    };
  });
  add('MA.5.FR.2.1', (r) => {
    const [d1, d2] = unlikePair(r);
    const w1 = r.int(1, 5), w2 = r.int(1, 4), n1 = r.int(1, d1 - 1), n2 = r.int(1, d2 - 1);
    const sub = r.int(0, 1) === 1; let X = mixed(w1, n1, d1), Y = mixed(w2, n2, d2);
    let xs = [w1, n1, d1], ys = [w2, n2, d2];
    if (sub && (X.n / X.d) < (Y.n / Y.d)) { [X, Y] = [Y, X]; [xs, ys] = [ys, xs]; }
    const L = lcm(d1, d2); const res = sub ? fsub(X, Y) : fadd(X, Y);
    const fm = (a) => `${a[0]} ${a[1]}/${a[2]}`;
    return {
      type: 'num', answer: res, prompt: `${fm(xs)} ${sub ? '−' : '+'} ${fm(ys)} = ?   (write as a mixed number)`,
      reteach: (() => {
        const f1 = xs[1] * (L / xs[2]), f2 = ys[1] * (L / ys[2]); const mt = (w, f) => (f === 0 ? `${w}` : w === 0 ? `${f}/${L}` : `${w} ${f}/${L}`);
        const st = [`**Step 1: Use same-size pieces.** The denominators are ${xs[2]} and ${ys[2]}. The smallest number both go into evenly is ${L}, so change both fraction parts to ${L}ths.`,
          `**Step 2: Rewrite.** ${fm(xs)} = ${xs[0]} ${f1}/${L}   and   ${fm(ys)} = ${ys[0]} ${f2}/${L}.`];
        if (sub) {
          let w = xs[0], f = f1;
          if (f1 < f2) { st.push(`**Step 3: Regroup.** You can't take ${f2}/${L} away from ${f1}/${L}, so break 1 whole into ${L}/${L}: ${xs[0]} ${f1}/${L} = ${xs[0] - 1} ${f1 + L}/${L}.`); w = xs[0] - 1; f = f1 + L; }
          st.push(`**Step ${f1 < f2 ? 4 : 3}: Subtract the fractions, then the whole numbers.** ${f}/${L} − ${f2}/${L} = ${f - f2}/${L}, and ${w} − ${ys[0]} = ${w - ys[0]}. That gives ${mt(w - ys[0], f - f2)}.`);
        } else {
          const f = f1 + f2, w = xs[0] + ys[0];
          st.push(`**Step 3: Add the fractions, then the whole numbers.** ${f1}/${L} + ${f2}/${L} = ${f}/${L}, and ${xs[0]} + ${ys[0]} = ${w}.` + (f >= L ? ` ${f}/${L} is more than 1 whole, so trade ${L}/${L} for 1 more whole: ${mt(w + 1, f - L)}.` : ` That gives ${mt(w, f)}.`));
        }
        st.push(`**Simplify if you can. Answer:** ${fstr(res)}.`); return st;
      })()
    };
  });
  add('MA.5.FR.2.2', (r) => {
    const t = r.int(0, 2);
    if (t === 0) {
      let d1, d2; do { d1 = r.int(2, 8); d2 = r.int(2, 8); } while (d1 * d2 > 24);
      const n1 = r.int(1, d1 - 1), n2 = r.int(1, d2 - 1);
      const res = fmul(frac(n1, d1), frac(n2, d2));
      return {
        type: 'num', answer: res, prompt: `${showFrac(n1, d1)} × ${showFrac(n2, d2)} = ?   (simplest form)`,
        reteach: [`To multiply fractions: multiply the numerators, multiply the denominators.`, `Numerators: ${n1} × ${n2} = ${n1 * n2}. Denominators: ${d1} × ${d2} = ${d1 * d2}.`, `Product: ${showFrac(n1 * n2, d1 * d2)}. Simplify by dividing top and bottom by ${gcd(n1 * n2, d1 * d2)}: ${fstr(res)}.`]
      };
    }
    if (t === 1) {
      const w = r.int(2, 9), d = r.int(2, 8), n = r.int(1, d - 1);
      const res = fmul(frac(w, 1), frac(n, d));
      return {
        type: 'num', answer: res, prompt: `${w} × ${showFrac(n, d)} = ?   (simplest form; mixed number is fine)`,
        reteach: [`Write the whole number as a fraction: ${w} = ${w}/1.`, `Multiply across: ${w} × ${n} = ${w * n} and 1 × ${d} = ${d}, so ${showFrac(w * n, d)}.`, `Simplify: ${fstr(res)}.`]
      };
    }
    let d1, d2; do { d1 = r.int(2, 6); d2 = r.int(2, 8); } while (d1 * d2 > 24);
    const wn = r.int(1, 3), n1 = r.int(1, d1 - 1), n2 = r.int(1, d2 - 1);
    const A = mixed(wn, n1, d1), B = frac(n2, d2), res = fmul(A, B);
    return {
      type: 'num', answer: res, prompt: `${wn} ${n1}/${d1} × ${showFrac(n2, d2)} = ?   (simplest form)`,
      reteach: [`First change the mixed number to an improper fraction: ${wn} ${n1}/${d1} = (${wn} × ${d1} + ${n1})/${d1} = ${fimp(A)}.`, `Multiply the numerators and the denominators: ${A.n} × ${n2} = ${A.n * n2}; ${A.d} × ${d2} = ${A.d * d2}.`, `Simplify ${showFrac(A.n * n2, A.d * d2)} = ${fstr(res)}.`]
    };
  });
  add('MA.5.FR.2.3', (r) => {
    const w = r.int(4, 20); const kinds = [[frac(r.int(2, 5), r.int(6, 9)), 'less than'], [frac(r.int(5, 9), r.int(2, 4)), 'greater than'], [frac(5, 5), 'equal to']];
    const [f, ans] = r.pick(kinds); const fs = f.n === f.d ? `${f.n}/${f.d}` : `${f.n}/${f.d}`;
    const frStr = (f.n === f.d ? '5/5' : fimp(f));
    return {
      type: 'mc', answer: ans, choices: ['less than', 'greater than', 'equal to'], prompt: `Without calculating, is ${w} × ${frStr} less than, greater than, or equal to ${w}?`,
      reteach: [`Multiplying by a fraction less than 1 makes a number smaller; by exactly 1 (like 5/5) keeps it the same; by a fraction greater than 1 makes it bigger.`, `${frStr} is ${ans === 'less than' ? 'less than 1' : ans === 'equal to' ? 'equal to 1' : 'greater than 1'} (compare numerator and denominator).`, `So the product is ${ans} ${w}.`]
    };
  });
  add('MA.5.FR.2.4', (r) => {
    if (r.int(0, 1)) {
      let d, n; do { d = r.int(2, 8); n = r.int(2, 6); } while (d * n > 24); const res = frac(1, d * n);
      return { type: 'num', answer: res, prompt: `1/${d} ÷ ${n} = ?`, reteach: [`Dividing 1/${d} into ${n} equal parts makes pieces ${n} times smaller.`, `Dividing by ${n} is the same as multiplying by 1/${n}: 1/${d} × 1/${n} = 1/${d * n}.`, `Answer: 1/${d * n}.`] };
    }
    const d = r.int(2, 6), w = r.int(2, 9);
    return { type: 'num', answer: w * d, prompt: `${w} ÷ 1/${d} = ?`, reteach: [`Ask: how many 1/${d}s fit in ${w}? Each whole holds ${d} pieces of size 1/${d}.`, `${w} wholes × ${d} pieces = ${w * d}.`, `Answer: ${w * d}.`] };
  });

  // ===================== AR: algebraic reasoning =====================
  add('MA.5.AR.1.1', (r) => {
    const a = r.int(3, 9) * 10 + r.int(0, 9), b = r.int(4, 9);
    const total = a * b + r.int(1, b - 1); const cap = b; const rem = total % cap, q = Math.floor(total / cap);
    const mode = r.int(0, 1); const who = nm(r);
    return mode
      ? { type: 'num', answer: q + 1, prompt: `A school has ${total} students going on a field trip. Each bus holds ${cap} students. How many buses are needed so that everyone has a seat?`, reteach: [`**Step 1: Divide to see how many full buses.** ${total} students ÷ ${cap} seats on each bus = ${q} remainder ${rem}.`, `**Step 2: What does the remainder mean?** ${q} buses hold ${q} × ${cap} = ${q * cap} students, so ${rem} student${rem > 1 ? 's are' : ' is'} still waiting with no seat.`, `**Step 3: Nobody can be left behind,** so the ${rem} waiting student${rem > 1 ? 's need' : ' needs'} 1 more bus, even though it won't be full: ${q} + 1 = ${q + 1}.`, `**Answer:** ${q + 1} buses.`] }
      : { type: 'num', answer: q, prompt: `${who} has ${total} stickers and puts them into packs of ${cap}. Only full packs can be sold. How many full packs can ${who} make?`, reteach: [`**Step 1: Divide to see how many packs.** ${total} stickers ÷ ${cap} in each pack = ${q} remainder ${rem}.`, `**Step 2: What does the remainder mean?** ${q} packs use ${q} × ${cap} = ${q * cap} stickers. The other ${rem} sticker${rem > 1 ? 's are' : ' is'} left over — not enough to make another full pack of ${cap}.`, `**Step 3: Only full packs can be sold,** so the leftover stickers don't make a pack. **Answer:** ${q} full packs.`] };
  });
  add('MA.5.AR.1.1', (r) => {
    const price = r.int(6, 15), n = r.int(3, 8), paid = r.int(4, 9) * 10 + 20;
    const cost = price * n; const give = Math.ceil(cost / 10) * 10 + r.pick([0, 10]);
    return { type: 'num', answer: give - cost, prompt: `Maya buys ${n} notebooks that cost $${price} each. She pays with $${give}. How much change should she get back (in dollars)?`, reteach: [`Step 1: total cost = ${n} × ${price} = ${cost}.`, `Step 2: change = amount paid − cost = ${give} − ${cost} = ${give - cost}.`, `Answer: $${give - cost}.`] };
  });
  add('MA.5.AR.1.2', (r) => {
    const t = r.int(0, 2); const who = nm(r);
    if (t === 0) {
      const [d1, d2] = unlikePair(r); const n1 = r.int(1, d1 - 1), n2 = r.int(1, d2 - 1); const res = fadd(frac(n1, d1), frac(n2, d2)); const L = lcm(d1, d2);
      return { type: 'num', answer: res, prompt: `${who} used ${n1}/${d1} measuring cup of flour for cookies and ${n2}/${d2} measuring cup for muffins. How many measuring cups of flour did ${who} use in all?`, reteach: [`**Which operation?** "In all" means put the two amounts together, so we add: ${n1}/${d1} + ${n2}/${d2}.`, `**Step 1: Make the pieces the same size.** We can't add ${d1}ths and ${d2}ths directly. ${L} is the smallest number both ${d1} and ${d2} divide into, so rename both as ${L}ths: ${n1}/${d1} = ${n1 * L / d1}/${L} and ${n2}/${d2} = ${n2 * L / d2}/${L}.`, `**Step 2: Add the tops (the bottoms stay ${L}).** ${n1 * L / d1}/${L} + ${n2 * L / d2}/${L} = ${(n1 * L / d1) + (n2 * L / d2)}/${L}.`, `**Step 3: Simplify.** ${(n1 * L / d1) + (n2 * L / d2)}/${L} = ${fstr(res)}. **Answer:** ${fstr(res)} measuring cups.`] };
    }
    if (t === 1) {
      const w = r.int(4, 9), n1 = r.int(1, 3), d1 = r.pick([4, 5, 6, 8]); const cutW = r.int(1, 3), cn = r.int(1, 3), cd = r.pick([2, 3, 4, 8]);
      const X = mixed(w, n1, d1), Y = mixed(cutW, cn, cd), res = fsub(X, Y);
      return { type: 'num', answer: res, prompt: `A board is ${w} ${n1}/${d1} feet long. ${who} cuts off a piece that is ${cutW} ${cn}/${cd} feet long. How long is the board that is left?`, reteach: [`"Left" means subtract: ${w} ${n1}/${d1} − ${cutW} ${cn}/${cd}.`, `Write both as improper fractions: ${fimp(X)} − ${fimp(Y)}.`, `Use a common denominator (${lcm(X.d, Y.d)}) and subtract.`, `Answer: ${fstr(res)} feet.`] };
    }
    const d = r.int(3, 8), n = r.int(1, d - 1), w = r.int(2, 9); const res = fmul(frac(n, d), frac(w, 1));
    return { type: 'num', answer: res, prompt: `A recipe uses ${n}/${d} pound of cheese. ${who} wants to make ${w} batches. How many pounds of cheese are needed?`, reteach: [`${w} batches of ${n}/${d} pound means multiply: ${w} × ${n}/${d}.`, `${w} × ${n} = ${w * n}, so ${w * n}/${d}.`, `Simplify: ${fstr(res)} pounds.`] };
  });
  add('MA.5.AR.1.3', (r) => {
    const t = r.int(0, 2); const who = nm(r);
    if (t === 0) {
      const d = r.int(2, 6), n = r.int(2, 6);
      return { type: 'num', answer: frac(1, d * n), prompt: `${who} has 1/${d} of a pan of brownies left and shares it equally among ${n} friends. What fraction of the whole pan does each friend get?`, reteach: [`Sharing 1/${d} equally among ${n} means 1/${d} ÷ ${n}.`, `Dividing by ${n} = multiplying by 1/${n}: 1/${d} × 1/${n} = 1/${d * n}.`, `Answer: 1/${d * n} of the pan.`] };
    }
    if (t === 1) {
      const w = r.int(2, 8), d = r.pick([2, 3, 4, 5]);
      return { type: 'num', answer: w * d, prompt: `${who} has ${w} yards of ribbon. ${who} cuts it into pieces that are each 1/${d} yard long. How many pieces will there be?`, reteach: [`**What the question asks:** how many 1/${d}-yard pieces fit into ${w} yards? That's ${w} ÷ 1/${d}.`, `**Step 1: Think about 1 yard.** Cutting 1 yard into pieces that are 1/${d} yard long makes ${d} pieces.`, `**Step 2: Now all ${w} yards.** Each yard makes ${d} pieces, so ${w} yards make ${w} × ${d} = ${w * d} pieces.`, `**Answer:** ${w * d} pieces.`] };
    }
    const d = r.pick([2, 3, 4]), n = r.int(2, 5);
    return { type: 'num', answer: frac(1, d * n), prompt: `A garden has 1/${d} acre of land. It is divided equally into ${n} plots. What fraction of an acre is each plot?`, reteach: [`1/${d} ÷ ${n} = 1/${d} × 1/${n}.`, `Multiply: 1/${d * n}.`, `Answer: 1/${d * n} acre.`] };
  });

  add('MA.5.AR.2.1', (r) => {
    const a = r.int(2, 9), b = r.int(2, 9), c = r.int(2, 5);
    const kinds = [
      [`add ${a} and ${b}, then multiply the sum by ${c}`, `${c} × (${a} + ${b})`, [`${c} × ${a} + ${b}`, `${a} + ${b} × ${c}`, `(${a} + ${b}) + ${c}`]],
      [`${a} more than the product of ${b} and ${c}`, `(${b} × ${c}) + ${a}`, [`${b} × (${c} + ${a})`, `(${a} + ${b}) × ${c}`, `${b} + ${c} + ${a}`]],
      [`subtract ${c} from ${a + b + c}, then divide by ${a}`, `(${a + b + c} − ${c}) ÷ ${a}`, [`${a + b + c} − (${c} ÷ ${a})`, `${a} ÷ (${a + b + c} − ${c})`, `${a + b + c} − ${c} ÷ ${a}`]],
    ];
    const [words, ans, wrong] = r.pick(kinds);
    return { type: 'mc', answer: ans, choices: mc(ans, wrong, r), prompt: `Which expression matches: "${words}"?`, reteach: [`Break the words into steps and use parentheses to show which step happens first.`, `"${words}" → ${ans}.`, `The other choices change the order of the steps or group the wrong numbers.`] };
  });
  function evalExpr(t) { return Function('return ' + t.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-'))(); }
  add('MA.5.AR.2.2', (r) => {
    const forms = [
      () => { const a = r.int(2, 9), b = r.int(2, 9), c = r.int(2, 9), d = r.int(2, 6), s = b + c, p = s * d, X = p + r.int(2, 20);
        return { e: `${X} − (${b} + ${c}) × ${d} + ${a}`, steps: [`**Step 1: Parentheses first.** ${b} + ${c} = ${s}. Now it is ${X} − ${s} × ${d} + ${a}.`, `**Step 2: Multiply next.** ${s} × ${d} = ${p}. Now it is ${X} − ${p} + ${a}.`, `**Step 3: Add and subtract from left to right.** ${X} − ${p} = ${X - p}, then ${X - p} + ${a} = ${X - p + a}.`] }; },
      () => { const d = r.int(2, 6), q = r.int(2, 9), m = r.int(2, 5), k = r.int(3, 9);
        return { e: `${d * q} ÷ ${d} × ${m} + ${k}`, steps: [`**Step 1: No parentheses, so multiply and divide from LEFT to RIGHT.** The division comes first: ${d * q} ÷ ${d} = ${q}. Now it is ${q} × ${m} + ${k}.`, `**Step 2: Multiply.** ${q} × ${m} = ${q * m}. Now it is ${q * m} + ${k}.`, `**Step 3: Add last.** ${q * m} + ${k} = ${q * m + k}.`] }; },
      () => { const a = r.int(2, 9), b = r.int(2, 9), c = r.int(2, 5), X = a * b + 30;
        return { e: `${X} − ${a} × ${b} + ${c} × (${b} − 1)`, steps: [`**Step 1: Parentheses first.** ${b} − 1 = ${b - 1}. Now it is ${X} − ${a} × ${b} + ${c} × ${b - 1}.`, `**Step 2: Multiply next.** ${a} × ${b} = ${a * b} and ${c} × ${b - 1} = ${c * (b - 1)}. Now it is ${X} − ${a * b} + ${c * (b - 1)}.`, `**Step 3: Add and subtract from left to right.** ${X} − ${a * b} = 30, then 30 + ${c * (b - 1)} = ${30 + c * (b - 1)}.`] }; },
    ];
    let f; do { f = r.pick(forms)(); } while (!Number.isInteger(evalExpr(f.e)) || evalExpr(f.e) < 0);
    const v = evalExpr(f.e);
    return { type: 'num', answer: v, prompt: `Evaluate: ${f.e}`, reteach: [`**Order of operations:** 1) parentheses, 2) multiplication and division from left to right, 3) addition and subtraction from left to right. Rewrite the problem after each step.`].concat(f.steps, [`**Answer:** ${v}.`]) };
  });
  add('MA.5.AR.2.3', (r) => {
    const a = r.int(2, 9) + r.pick([0, 0.5]), b = r.int(2, 5), c = r.int(2, 5);
    const left = a + b * c; const truth = r.int(0, 1) === 1;
    const rightBase = left + r.int(3, 9); const right = truth ? rightBase : rightBase + r.pick([-1, 1, 2, 0.5]);
    const rt = `${trim(rightBase)} − ${trim(rightBase - left)}`; const rightVal = truth ? left : rightBase - (rightBase - left) + (right - rightBase);
    const L = `${trim(a)} + (${b} × ${c})`;
    const R = truth ? rt : `${trim(rightBase)} − ${trim(rightBase - left - (right - rightBase))}`;
    // value of R
    const Rv = truth ? left : left + (right - rightBase);
    const isTrue = Math.abs(left - Rv) < 1e-9;
    return { type: 'mc', answer: isTrue ? 'True' : 'False', choices: ['True', 'False'], prompt: `Is this equation true or false?\n${L} = ${R}`, reteach: [`Work out each side separately, then compare.`, `Left side: ${L} = ${trim(a)} + ${b * c} = ${trim(left)}.`, `Right side: ${R} = ${trim(Rv)}.`, `${trim(left)} ${isTrue ? '=' : '≠'} ${trim(Rv)}, so the equation is ${isTrue ? 'TRUE' : 'FALSE'}.`] };
  });
  add('MA.5.AR.2.4', (r) => {
    const s = r.int(2, 12), b = r.int(2, 9), t = r.int(0, 2);
    if (t === 0) { const c = r.int(5, 40); const a = b * s + c; return { type: 'num', answer: s, prompt: `Find the value of s:\n${a} − (${b} × s) = ${c}`, reteach: [`Work backwards. ${a} − (the amount) = ${c}, so the amount = ${a} − ${c} = ${a - c}.`, `${b} × s = ${a - c}, so s = ${a - c} ÷ ${b} = ${s}.`, `Check: ${a} − (${b} × ${s}) = ${a} − ${b * s} = ${c}. ✓`] }; }
    if (t === 1) { const c = r.int(3, 30); const tot = b * s + c; return { type: 'num', answer: s, prompt: `Find the value of n:\n(${b} × n) + ${c} = ${tot}`, reteach: [`Undo the + ${c}: ${tot} − ${c} = ${tot - c}.`, `Now ${b} × n = ${tot - c}, so n = ${tot - c} ÷ ${b} = ${s}.`, `Check: ${b} × ${s} + ${c} = ${tot}. ✓`] }; }
    const q = r.int(3, 15), c = r.int(2, 20); return { type: 'num', answer: q * b, prompt: `Find the value of m:\nm ÷ ${b} = ${q}`, reteach: [`Undo the division with multiplication: m = ${q} × ${b}.`, `m = ${q * b}.`, `Check: ${q * b} ÷ ${b} = ${q}. ✓`] };
  });
  add('MA.5.AR.3.1', (r) => {
    const b = r.int(2, 9), a = r.int(1, 9); const seq = [a + b, a + 2 * b, a + 3 * b, a + 4 * b];
    const ans = `${a} + ${b}x`;
    return { type: 'mc', answer: ans, choices: mc(ans, [`${b} + ${a}x`, `${a + b}x`, `${a}x + ${a}`, `${b}x`], r), prompt: `Look at the pattern: ${seq.join(', ')}, ...\nWhich expression gives the pattern when x = 1, 2, 3, 4, ...?`, reteach: [`Find how the pattern changes each step: ${seq[1]} − ${seq[0]} = ${b}. So it adds ${b} each time, which means ${b}x is part of the rule.`, `Test x = 1: ${b} × 1 = ${b}, but the first term is ${seq[0]}. We need to add ${seq[0] - b} more: ${a} + ${b}x.`, `Check x = 2: ${a} + ${b * 2} = ${a + 2 * b}. ✓`] };
  });
  add('MA.5.AR.3.2', (r) => {
    const a = r.int(1, 8), b = r.int(2, 9); const xs = [0, 1, 2, 3]; const out = xs.map((x) => a + b * x);
    const t = r.int(0, 1);
    if (t === 0) { const x = r.int(5, 10); return { type: 'num', answer: a + b * x, prompt: `A rule is: output = ${a} + ${b} × input.\nInput: 0, 1, 2, 3 → Output: ${out.join(', ')}\nWhat is the output when the input is ${x}?`, reteach: [`**Using a rule:** the rule tells you what to do to any input. Replace the word "input" with ${x}: ${a} + ${b} × ${x}.`, `**Step 1: Multiply first** (order of operations: × before +): ${b} × ${x} = ${b * x}.`, `**Step 2: Then add:** ${a} + ${b * x} = ${a + b * x}.`, `**Answer:** ${a + b * x}. You can check the rule on the table first: input 1 gives ${a} + ${b} = ${a + b}. ✓`] }; }
    const miss = r.int(1, 3);
    return { type: 'num', answer: out[miss], prompt: `Complete the input/output table. Find the missing output.\n\nInput (x):   0     1     2     3\nOutput:       ${out.map((o, i) => (i === miss ? '?' : o)).join('    ')}\n\nThe rule is ${a} + ${b}x. The missing output is for input ${miss}.`, reteach: [`The rule is output = ${a} + ${b} × x.`, `For x = ${miss}: ${a} + ${b} × ${miss} = ${a} + ${b * miss} = ${out[miss]}.`, `Answer: ${out[miss]}.`] };
  });

  // ===================== M: measurement =====================
  add('MA.5.M.1.1', (r) => {
    const facts = [
      ['feet', 'foot', 'inches', 12, 1, 12], ['yards', 'yard', 'feet', 3, 1, 12], ['pounds', 'pound', 'ounces', 16, 1, 12], ['gallons', 'gallon', 'quarts', 4, 1, 15], ['quarts', 'quart', 'pints', 2, 2, 20], ['pints', 'pint', 'cups', 2, 2, 20], ['meters', 'meter', 'centimeters', 100, 1, 9], ['kilometers', 'kilometer', 'meters', 1000, 1, 9], ['liters', 'liter', 'milliliters', 1000, 1, 9], ['kilograms', 'kilogram', 'grams', 1000, 1, 9], ['hours', 'hour', 'minutes', 60, 1, 9], ['days', 'day', 'hours', 24, 1, 9], ['minutes', 'minute', 'seconds', 60, 1, 9]];
    const [big, sing, small, k, lo, hi] = r.pick(facts); const n = r.int(lo + 1, hi);
    const conv = `1 ${sing} = ${k.toLocaleString('en-US')} ${small}`;
    const down = r.int(0, 1) === 0;
    if (down) return { type: 'num', answer: n * k, unit: small, formula: conv, prompt: `${n} ${big} = ___ ${small}`, reteach: [`${conv}.`, `${big[0].toUpperCase() + big.slice(1)} are bigger units than ${small}, so there will be MORE ${small}: multiply.`, `${n} × ${k} = ${n * k}.`, `Answer: ${n * k} ${small}.`] };
    return { type: 'num', answer: n, unit: big, formula: conv, prompt: `${n * k} ${small} = ___ ${big}`, reteach: [`${conv}.`, `${small[0].toUpperCase() + small.slice(1)} are smaller units than ${big}, so there will be FEWER ${big}: divide.`, `${n * k} ÷ ${k} = ${n}.`, `Answer: ${n} ${big}.`] };
  });
  add('MA.5.M.2.1', (r) => {
    const a = r.int(2, 5), p = r.int(125, 449) / 100, b = r.int(2, 4), q = r.int(50, 199) / 100; const total = Math.round((a * p + b * q) * 100) / 100; const pay = Math.ceil(total / 5) * 5 + 5;
    return { type: 'num', answer: trim(Math.round((pay - total) * 100) / 100), prompt: `Jordan buys ${a} sandwiches at ${money(p)} each and ${b} drinks at ${money(q)} each. Jordan pays with $${pay}. How much change does Jordan get? (Dollars and cents, like 3.45)`, reteach: [`Sandwiches: ${a} × ${money(p)} = ${money(a * p)}.`, `Drinks: ${b} × ${money(q)} = ${money(b * q)}.`, `Total: ${money(a * p)} + ${money(b * q)} = ${money(total)}.`, `Change: $${pay}.00 − ${money(total)} = ${money(pay - total)}.`] };
  });

  // ===================== GR: geometry =====================
  const solids = [
    { name: 'cube', faces: 6, vertices: 8, edges: 12, desc: '6 square faces' },
    { name: 'rectangular prism', faces: 6, vertices: 8, edges: 12, desc: '6 rectangular faces' },
    { name: 'triangular prism', faces: 5, vertices: 6, edges: 9, desc: '2 triangular bases and 3 rectangular faces' },
    { name: 'square pyramid', faces: 5, vertices: 5, edges: 8, desc: '1 square base and 4 triangular faces that meet at a point (apex)' },
    { name: 'triangular pyramid', faces: 4, vertices: 4, edges: 6, desc: '4 triangular faces and an apex' },
    { name: 'cylinder', desc: '2 circular bases, 1 curved surface, no apex' },
    { name: 'cone', desc: '1 circular base, 1 curved surface, and an apex' },
    { name: 'sphere', desc: 'a completely curved surface, no bases, no edges, no vertices' },
  ];
  add('MA.5.GR.1.2', (r) => {
    const s = r.pick(solids); const others = solids.filter((x) => x.name !== s.name).map((x) => x.name);
    return { type: 'mc', answer: s.name, choices: mc(s.name, r.shuffle(others), r), prompt: `Which figure has ${s.desc}?`, reteach: [`Look at the defining attributes: number and shape of faces/bases, whether there is an apex, and whether any surface is curved.`, `A ${s.name} has ${s.desc}.`, `Compare each choice's attributes with that description.`] };
  });
  add('MA.5.GR.1.2', (r) => {
    const s = r.pick(solids.filter((x) => x.faces)); const what = r.pick(['faces', 'vertices', 'edges']);
    return { type: 'num', answer: s[what], prompt: `How many ${what} does a ${s.name} have?`, reteach: [`Picture or sketch a ${s.name}: it has ${s.desc}.`, `Faces are the flat surfaces, edges are where two faces meet, and vertices are the corners.`, `A ${s.name} has ${s.faces} faces, ${s.edges} edges, and ${s.vertices} vertices.`, `Answer: ${s[what]}.`] };
  });
  add('MA.5.GR.1.1', (r) => {
    const q = r.pick([
      ['Which statement is true?', 'Every square is a rectangle.', ['Every rectangle is a square.', 'Every trapezoid is a parallelogram.', 'A rhombus never has right angles.'], 'A square has 4 right angles and opposite sides parallel, so it meets all the rectangle rules. A rectangle only needs 4 right angles, so it is not always a square.'],
      ['A triangle has all three sides the same length. What kind of triangle is it?', 'equilateral', ['scalene', 'isosceles only (not equilateral)', 'right'], 'Equilateral = all sides equal. Isosceles = at least 2 equal sides. Scalene = no equal sides.'],
      ['Which shape ALWAYS has exactly two pairs of parallel sides?', 'parallelogram', ['trapezoid', 'kite', 'triangle'], 'A parallelogram is defined by two pairs of parallel sides. A trapezoid has just one pair.'],
    ]);
    return { type: 'mc', answer: q[1], choices: mc(q[1], q[2], r), prompt: q[0], reteach: [q[3], 'Test every answer choice against the definition: a statement with the word ALWAYS or EVERY must be true for every possible shape of that kind.'] };
  });

  add('MA.5.GR.2.1', (r) => {
    const t = r.int(0, 3);
    if (t < 2) {
      let l = r.int(15, 85) / 10, w = r.int(12, 60) / 10; if (w > l) [l, w] = [w, l]; const area = Math.round(l * w * 100) / 100, per = Math.round(2 * (l + w) * 10) / 10; const ask = t === 0;
      return { type: 'num', answer: trim(ask ? area : per), unit: ask ? 'square cm' : 'cm', formula: ask ? 'Area of a rectangle: A = l × w' : 'Perimeter of a rectangle: P = 2l + 2w  (or l + w + l + w)', prompt: `A rectangle is ${trim(l)} cm long and ${trim(w)} cm wide. What is its ${ask ? 'area (in square centimeters)' : 'perimeter (in centimeters)'}?`, reteach: ask ? [`Area of a rectangle = length × width.`, `${trim(l)} × ${trim(w)}: multiply as whole numbers ${Math.round(l * 10)} × ${Math.round(w * 10)} = ${Math.round(l * 10) * Math.round(w * 10)}.`, `There are 2 decimal places in all (1 + 1), so move the decimal 2 places left: ${trim(area)}.`, `Answer: ${trim(area)} square cm.`] : [`Perimeter = 2 × (length + width), the distance all the way around.`, `${trim(l)} + ${trim(w)} = ${trim(l + w)}.`, `2 × ${trim(l + w)} = ${trim(per)}.`, `Answer: ${trim(per)} cm.`] };
    }
    let d1 = r.pick([2, 3, 4, 5]), d2 = r.pick([2, 3, 4, 5, 6]), n1 = r.int(1, d1 - 1), n2 = r.int(1, d2 - 1); if (n2 / d2 > n1 / d1) [d1, n1, d2, n2] = [d2, n2, d1, n1]; const ask = t === 2;
    const A = frac(n1, d1), B = frac(n2, d2); const res = ask ? fmul(A, B) : fmul(fadd(A, B), frac(2, 1));
    return { type: 'num', answer: res, formula: ask ? 'Area of a rectangle: A = l × w' : 'Perimeter of a rectangle: P = 2l + 2w  (or l + w + l + w)', prompt: `A rectangle is ${n1}/${d1} foot long and ${n2}/${d2} foot wide. What is its ${ask ? 'area (square feet)' : 'perimeter (feet)'}?`, reteach: ask ? [`Area = length × width = ${n1}/${d1} × ${n2}/${d2}.`, `Multiply numerators and denominators: ${n1 * n2}/${d1 * d2}.`, `Simplify: ${fstr(res)} square feet.`] : [`Perimeter = 2 × (length + width).`, `${n1}/${d1} + ${n2}/${d2} = ${fstr(fadd(A, B))} (use a common denominator).`, `2 × ${fstr(fadd(A, B))} = ${fstr(res)} feet.`] };
  });
  add('MA.5.GR.3.1', (r) => {
    const l = r.int(2, 6), w = r.int(2, 4), h = r.int(2, 4);
    return { type: 'num', answer: l * w * h, unit: 'cubic units', formula: 'Volume of a rectangular prism: V = l × w × h  (or V = B × h)', prompt: `A box is packed with unit cubes with no gaps. The bottom layer is ${l} cubes long and ${w} cubes wide, and there are ${h} layers. How many unit cubes fill the box?`, reteach: [`One layer has ${l} × ${w} = ${l * w} cubes.`, `There are ${h} layers: ${l * w} × ${h} = ${l * w * h}.`, `Volume is measured in unit cubes, so the volume is ${l * w * h} cubic units.`] };
  });
  add('MA.5.GR.3.2', (r) => {
    const l = r.int(4, 15), w = r.int(3, 12), h = r.int(2, 11);
    return { type: 'num', answer: l * w * h, unit: 'cubic', formula: 'Volume of a rectangular prism: V = l × w × h', prompt: `A rectangular prism is ${l} cm long, ${w} cm wide and ${h} cm tall. What is its volume in cubic centimeters?`, reteach: [`Volume of a rectangular prism = length × width × height (V = l × w × h).`, `${l} × ${w} = ${l * w}.`, `${l * w} × ${h} = ${l * w * h}.`, `Answer: ${l * w * h} cubic cm.`] };
  });
  add('MA.5.GR.3.3', (r) => {
    let l = r.int(3, 9), w = r.int(2, 8); if (w > l) [l, w] = [w, l]; const h = r.int(2, 9); const V = l * w * h; const which = r.pick(['height', 'length']); const unknown = which === 'height' ? h : l; const other = which === 'height' ? l : h;
    const given = which === 'height' ? [`length ${l} ft`, `width ${w} ft`] : [`width ${w} ft`, `height ${h} ft`];
    return { type: 'num', answer: unknown, formula: 'Volume of a rectangular prism: V = l × w × h', prompt: which === 'height' ? `A rectangular prism has a volume of ${V} cubic feet. It is ${l} ft long and ${w} ft wide. How tall is it, in feet?` : `A rectangular prism has a volume of ${V} cubic feet. It is ${w} ft wide and ${h} ft tall. How long is it, in feet?`, reteach: [`Use V = l × w × h and write an equation with a letter for the unknown: ${V} = ${which === 'height' ? `${l} × ${w} × h` : `l × ${w} × ${h}`}.`, `Multiply the known sides: ${which === 'height' ? l * w : w * h}. So ${V} = ${which === 'height' ? l * w : w * h} × ${which === 'height' ? 'h' : 'l'}.`, `Divide to undo the multiplication: ${V} ÷ ${which === 'height' ? l * w : w * h} = ${unknown}.`, `Answer: ${unknown} feet.`] };
  });

  function gridSvg(points, extra) {
    const W = 260, off = 30, step = 22, max = 10;
    let s = `<svg viewBox="0 0 ${W} ${W}" class="gridsvg" role="img" aria-label="coordinate grid">`;
    for (let i = 0; i <= max; i++) {
      const p = off + i * step;
      s += `<line x1="${p}" y1="${off - 6 + 0}" x2="${p}" y2="${W - off}" stroke="#d6dce5"/><line x1="${off}" y1="${W - off - i * step}" x2="${off + max * step + 0}" y2="${W - off - i * step}" stroke="#d6dce5"/>`;
      if (i % 1 === 0) s += `<text x="${p}" y="${W - off + 14}" font-size="9" text-anchor="middle" fill="#334">${i}</text><text x="${off - 8}" y="${W - off - i * step + 3}" font-size="9" text-anchor="end" fill="#334">${i}</text>`;
    }
    s += `<line x1="${off}" y1="${W - off}" x2="${off + max * step + 8}" y2="${W - off}" stroke="#223" stroke-width="2"/><line x1="${off}" y1="${W - off}" x2="${off}" y2="${off - 12}" stroke="#223" stroke-width="2"/>`;
    s += `<text x="${off + max * step + 12}" y="${W - off + 4}" font-size="12" font-weight="700" fill="#223">x</text><text x="${off + 8}" y="${off - 12}" font-size="12" font-weight="700" fill="#223">y</text>`;
    for (const p of points) { const cx = off + p.x * step, cy = W - off - p.y * step; s += `<circle cx="${cx}" cy="${cy}" r="5" fill="${p.color || '#d6336c'}"/><text x="${cx + 7}" y="${cy - 7}" font-size="12" font-weight="700" fill="#222">${p.label}</text>`; }
    return s + '</svg>';
  }
  add('MA.5.GR.4.1', (r) => {
    const x = r.int(1, 10); let y = r.int(1, 10);
    return { type: 'pair', answer: [x, y], promptSvg: WW.coordGridSvg({ maxX: 10, maxY: 10, points: [{ x, y, label: 'A', color: '#d6336c' }], ariaLabel: 'Coordinate grid with point A' }), prompt: `What ordered pair names point A? Type it like (3, 5).`, reteach: [`An ordered pair is (x, y). Start at the origin (0, 0).`, `Move RIGHT along the x-axis to find x: ${x}.`, `Then move UP to find y: ${y}.`, `Point A is at (${x}, ${y}). Remember: across first, then up (like "run before you jump").`] };
  });
  add('MA.5.GR.4.1', (r) => {
    const x = r.int(1, 9), y = r.int(1, 9); const pts = [[x, y], [y, x], [x, 0], [0, y]].filter((p, i, a) => a.findIndex((q) => q[0] === p[0] && q[1] === p[1]) === i);
    const ans = `(${x}, ${y})`; const ch = pts.map((p) => `(${p[0]}, ${p[1]})`);
    return { type: 'mc', answer: ans, choices: mc(ans, ch.concat(['(' + (x + 1) + ', ' + y + ')']), r), promptSvg: WW.coordGridSvg({ maxX: 10, maxY: 10, points: [{ x: 0, y: 0, label: 'Origin (0, 0)', color: '#2563eb', pos: 'ne' }], ariaLabel: 'Coordinate grid with origin marked' }), prompt: `Start at the origin (0, 0). Move ${x} units right and ${y} units up. Which ordered pair shows where you end up?`, reteach: [`The first number in an ordered pair tells how far RIGHT (the x-direction); the second tells how far UP.`, `${x} right, ${y} up → (${x}, ${y}).`] };
  });
  add('MA.5.GR.4.2', (r) => {
    const t = r.int(0, 1);
    if (t === 0) {
      const x = r.int(2, 9), y = r.int(2, 9);
      const ctx = r.pick([['weeks', 'inches tall', "A plant's growth is graphed"], ['hours', 'miles walked', "A hiker's trip is graphed"], ['days', 'pages read', "A reader's progress is graphed"]]);
      const ans = `After ${x} ${ctx[0]}, the value is ${y}`; const a2 = `After ${x} ${ctx[0]}: ${y} ${ctx[1]}`;
      return { type: 'mc', answer: a2, choices: mc(a2, [`After ${y} ${ctx[0]}: ${x} ${ctx[1]}`, `${x} ${ctx[1]} total after ${y} ${ctx[0]} more`, `After ${x + y} ${ctx[0]}: ${y} ${ctx[1]}`], r), promptSvg: WW.coordGridSvg({ maxX: 10, maxY: 10, xLabel: ctx[0], yLabel: ctx[1], points: [{ x, y, label: `(${x}, ${y})`, color: '#2563eb' }], ariaLabel: `Coordinate grid with x = ${ctx[0]}, y = ${ctx[1]}, and point (${x}, ${y})` }), prompt: `${ctx[2]} with x = ${ctx[0]} and y = ${ctx[1]}. What does the point (${x}, ${y}) mean?`, reteach: [`In (x, y), x is the horizontal value (${ctx[0]}) and y is the vertical value (${ctx[1]}).`, `(${x}, ${y}) means ${x} ${ctx[0]} and ${y} ${ctx[1]}.`] };
    }
    const x = r.int(1, 8), y1 = r.int(1, 4), y2 = r.int(5, 10);
    return { type: 'num', answer: y2 - y1, promptSvg: WW.coordGridSvg({ maxX: 10, maxY: 10, points: [{ x, y: y1, label: 'A', color: '#2563eb' }, { x, y: y2, label: 'B', color: '#d6336c' }], ariaLabel: 'Coordinate grid with points A and B on a vertical line' }), prompt: `Points A and B are on the same vertical line. How many units apart are they?`, reteach: [`A is at (${x}, ${y1}) and B is at (${x}, ${y2}). They have the same x, so they are straight up and down from each other.`, `Subtract the y-values: ${y2} − ${y1} = ${y2 - y1}.`, `Answer: ${y2 - y1} units.`] };
  });

  add('MA.5.DP.1.1', (r) => {
    const wks = [r.int(5, 15), r.int(5, 15), r.int(5, 15), r.int(5, 15)];
    const hi = Math.max(...wks), lo = Math.min(...wks);
    return { type: 'num', answer: hi - lo, prompt: `Sofia recorded how many books she read each week: Week 1: ${wks[0]}, Week 2: ${wks[1]}, Week 3: ${wks[2]}, Week 4: ${wks[3]}.\nHow many more books did she read in her best week than in her worst week?`, reteach: [`Find the greatest value in the table: ${hi}. Find the least value: ${lo}.`, `Subtract: ${hi} − ${lo} = ${hi - lo}.`] };
  });
  add('MA.5.DP.1.2', (r) => {
    const n = r.pick([5, 6, 7]); let data, mean;
    do { data = Array.from({ length: n }, () => r.int(2, 14)); mean = data.reduce((a, b) => a + b, 0) / n; } while (!Number.isInteger(mean));
    const sorted = data.slice().sort((a, b) => a - b); const stat = r.pick(['mean', 'median', 'range', 'mode']);
    let med = n % 2 ? sorted[(n - 1) / 2] : (sorted[n / 2 - 1] + sorted[n / 2]) / 2;
    const counts = {}; data.forEach((d) => (counts[d] = (counts[d] || 0) + 1)); const mx = Math.max(...Object.values(counts)); const modes = Object.keys(counts).filter((k) => counts[k] === mx);
    if (stat === 'mode' && (modes.length !== 1 || mx < 2)) { data[1] = data[0]; data = data.slice(); const tmp = data.slice().sort((a, b) => a - b); const c2 = {}; data.forEach((d) => (c2[d] = (c2[d] || 0) + 1)); const m2 = Math.max(...Object.values(c2)); const ms = Object.keys(c2).filter((k) => c2[k] === m2); if (ms.length !== 1) return G['MA.5.DP.1.2'][0](r); mean = data.reduce((a, b) => a + b, 0) / n; return buildDP(data, 'mode', +ms[0]); }
    function buildDP(d, s, v) { return { type: 'num', answer: v, formula: 'Mode = value that appears most often', prompt: `Data set: ${d.join(', ')}\nWhat is the mode?`, reteach: [`The mode is the value that appears most often.`, `Sorted: ${d.slice().sort((a, b) => a - b).join(', ')}.`, `${v} appears the most, so the mode is ${v}.`] }; }
    if (stat === 'mode') return buildDP(data, 'mode', +modes[0]);
    const base = { type: 'num', prompt: `Data set: ${data.join(', ')}\nWhat is the ${stat}?` };
    if (stat === 'mean') return { ...base, answer: mean, formula: 'Mean = sum of values ÷ number of values', reteach: [`**What the mean is:** the "fair share" — if all the values were put together and shared out evenly, how much would each one get?`, `**Step 1: Put them all together (add).** ${data.join(' + ')} = ${data.reduce((a, b) => a + b, 0)}.`, `**Step 2: Share evenly (divide by how many values).** There are ${n} values: ${data.reduce((a, b) => a + b, 0)} ÷ ${n} = ${mean}.`, `**Answer:** the mean is ${mean}.`] };
    if (stat === 'median') return { ...base, answer: trim(med), formula: 'Median = middle value when ordered least to greatest', reteach: [`Median = the middle value when the data is in order.`, `Order from least to greatest: ${sorted.join(', ')}.`, n % 2 ? `With ${n} values, the middle one is #${(n + 1) / 2}: ${med}.` : `With ${n} values there are two middle numbers (${sorted[n / 2 - 1]} and ${sorted[n / 2]}). Their average is ${trim(med)}.`] };
    return { ...base, answer: sorted[n - 1] - sorted[0], formula: 'Range = greatest value − least value', reteach: [`Range = greatest value − least value.`, `Greatest: ${sorted[n - 1]}. Least: ${sorted[0]}.`, `${sorted[n - 1]} − ${sorted[0]} = ${sorted[n - 1] - sorted[0]}.`] };
  });
})();
