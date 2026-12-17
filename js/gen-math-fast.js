/* gen-math-fast.js - FAST-level (grade-level rigor) multi-step generators for Ethan (MA.5) and Keira (MA.7).
   Loaded after gen-math.js and gen-math7.js. Each generator is tagged fn.fast = true and each item it makes
   carries fast: true. The engine picks a FAST-level generator most of the time when a benchmark has one, and the
   Parent Dashboard preview shows these items first. All arithmetic is exact (integers / fractions), so answers
   and worked steps always match. A few one-step drills are retired (see the end of the file). */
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

  // ============================ ETHAN · GRADE 5 ============================
  // Unlike-denominator mixed numbers, multi-step subtraction with regrouping.
  add5('MA.5.FR.2.1', (r) => {
    const T = r.pick([[3, 4, 6], [2, 3, 4], [4, 6, 12], [2, 5, 10], [3, 4, 12], [2, 3, 6], [2, 4, 8]]);
    const [dA, dB, dC] = r.shuffle(T.slice()); const L = T.reduce((a, b) => lcm(a, b));
    const cop = (d) => { let v; do { v = r.int(1, d - 1); } while (gcd(v, d) !== 1); return v; };
    const w = r.int(5, 8), p = cop(dA), u = r.int(1, 2), q = cop(dB), s = cop(dC);
    const S = frac(w * dA + p, dA), U1 = frac(u * dB + q, dB), U2 = frac(s, dC);
    const used = fadd(U1, U2), left = fsub(S, used); const who = nm(r);
    const thing = r.pick([['yards of ribbon', 'a bow', 'a gift bag'], ['feet of rope', 'a swing', 'a tire tow line'], ['pounds of clay', 'a bowl', 'a small vase']]);
    return { type: 'num', answer: left, prompt: `${who} has ${mixTxt(w, p, dA)} ${thing[0]}. ${who} uses ${mixTxt(u, q, dB)} ${thing[0].split(' ')[0]} for ${thing[1]} and ${s}/${dC} ${thing[0].split(' ')[0]} for ${thing[2]}. How many ${thing[0]} are left? Write your answer as a fraction or mixed number in simplest form.`,
      reteach: [`This takes two steps: add the two amounts used, then subtract from the starting amount. First find a common denominator for ${dA}, ${dB} and ${dC}: the least common multiple is ${L}.`,
        `Rename each amount with denominator ${L}: ${mixTxt(w, p, dA)} = ${mixTxt(w, p * L / dA, L)}, ${mixTxt(u, q, dB)} = ${mixTxt(u, q * L / dB, L)}, and ${s}/${dC} = ${s * L / dC}/${L}.`,
        `Amount used: ${mixTxt(u, q * L / dB, L)} + ${s * L / dC}/${L} = ${fx(used)}.`,
        `Amount left: ${fx(S)} − ${fx(used)}. Regroup if the fraction part is too small (trade 1 whole for ${L}/${L}). ${fx(S)} − ${fx(used)} = ${fx(left)}.`,
        `Answer: ${fx(left)} ${thing[0]}. Check: ${fx(left)} + ${fx(used)} = ${fx(S)}.`] };
  });
  // Multiply a fraction by a mixed number in context, then subtract.
  add5('MA.5.AR.1.2', (r) => {
    const per = r.pick([frac(2, 3), frac(3, 4), frac(5, 6), frac(3, 8), frac(5, 8), frac(1, 2)]);
    const bt = r.pick([[1, 1, 2], [2, 1, 2], [3, 1, 2], [2, 1, 4], [1, 3, 4], [2, 2, 3]]); const B = frac(bt[0] * bt[2] + bt[1], bt[2]);
    const have = r.pick([frac(1, 4), frac(1, 3), frac(1, 2)]); const need = fmul(per, B); const buy = fsub(need, have); const who = nm(r);
    const item = r.pick(['sugar', 'flour', 'milk', 'oats']);
    return { type: 'num', answer: buy, prompt: `A recipe needs ${fi(per)} cup of ${item} for one batch. ${who} wants to make ${mixTxt(bt[0], bt[1], bt[2])} batches and already has ${fi(have)} cup of ${item}. How many more cups of ${item} does ${who} need? (fraction or mixed number)`,
      reteach: [`Step 1: find the total ${item} needed: ${fi(per)} × ${mixTxt(bt[0], bt[1], bt[2])}. Change the mixed number to an improper fraction: ${mixTxt(bt[0], bt[1], bt[2])} = ${fimp(B)}.`,
        `Multiply numerators and denominators: ${fi(per)} × ${fimp(B)} = ${per.n * B.n}/${per.d * B.d}${fimp(need) === per.n * B.n + '/' + per.d * B.d ? '' : ' = ' + fx(need)} cups needed.`,
        `Step 2: subtract what ${who} already has: ${fx(need)} − ${fi(have)}. Use a common denominator of ${lcm(need.d, have.d)} and subtract.`,
        `Answer: ${fx(buy)} more cups.`] };
  });
  // Area with mixed-number sides, then a fraction of that area.
  add5('MA.5.FR.2.2', (r) => {
    const [d1, d2] = r.pick(D_PAIRS.filter((p) => p[0] <= 4)); const a = frac(r.int(2, 6) * d1 + r.int(1, d1 - 1), d1), b = frac(r.int(2, 5) * d2 + r.int(1, d2 - 1), d2);
    const part = r.pick([frac(1, 2), frac(2, 3), frac(3, 4), frac(1, 3), frac(2, 5)]); const area = fmul(a, b), ans = fmul(area, part); const who = nm(r);
    return { type: 'num', answer: ans, prompt: `${who}'s garden is a rectangle ${fx(a)} feet long and ${fx(b)} feet wide. ${who} plants tomatoes on ${fi(part)} of the garden. How many square feet are planted with tomatoes? (fraction or mixed number)`,
      reteach: [`Step 1: the garden's area is length × width. Rewrite both mixed numbers as improper fractions: ${fx(a)} = ${fimp(a)} and ${fx(b)} = ${fimp(b)}.`,
        `${fimp(a)} × ${fimp(b)} = ${a.n * b.n}/${a.d * b.d} = ${fx(area)} square feet.`,
        `Step 2: tomatoes cover ${fi(part)} OF that area, and "of" means multiply: ${fi(part)} × ${fimp(area)} = ${part.n * area.n}/${part.d * area.d}.`,
        `Simplify: ${fx(ans)}. Answer: ${fx(ans)} square feet.`] };
  });
  // Whole ÷ unit fraction, then subtract (interpret the quotient).
  add5('MA.5.AR.1.3', (r) => {
    const g = r.int(2, 5), k = r.pick([2, 3, 4, 5, 6]), total = g * k, p = r.int(Math.max(1, total - 12), total - 1); const who = nm(r);
    return { type: 'num', answer: total - p, prompt: `Coach ${who} has ${g} gallons of water. She pours it into bottles that each hold 1/${k} gallon. After she gives one full bottle to each of ${p} players, how many full bottles are left?`,
      reteach: [`Step 1: find how many 1/${k}-gallon bottles ${g} gallons fills. That is ${g} ÷ 1/${k}.`,
        `Each gallon fills ${k} bottles, so ${g} ÷ 1/${k} = ${g} × ${k} = ${total} bottles.`,
        `Step 2: ${p} bottles go to players: ${total} − ${p} = ${total - p}.`,
        `Answer: ${total - p} full bottles left.`] };
  });
  // Unit fraction ÷ whole in context, compare two shares.
  add5('MA.5.FR.2.4', (r) => {
    let a, b, c, d; do { a = r.pick([2, 3, 4]); b = r.int(2, 4); c = r.pick([2, 3, 4, 5]); d = r.int(2, 5); } while (a * b >= c * d);
    const A = frac(1, a * b), B = frac(1, c * d), diff = fsub(A, B);
    return { type: 'num', answer: diff, prompt: `Family A shares 1/${a} of a pan of lasagna equally among ${b} people. Family B shares 1/${c} of a same-size pan equally among ${d} people. How much more of a whole pan does each person in Family A get than each person in Family B? (fraction)`,
      reteach: [`Dividing a unit fraction by a whole number splits it into smaller equal parts: 1/${a} ÷ ${b} = 1/(${a} × ${b}) = 1/${a * b} of the pan for each Family A person.`,
        `Family B: 1/${c} ÷ ${d} = 1/(${c} × ${d}) = 1/${c * d} of the pan per person.`,
        `Subtract with a common denominator of ${lcm(a * b, c * d)}: 1/${a * b} − 1/${c * d} = ${fi(diff)}.`,
        `Answer: ${fi(diff)} of a pan more.`] };
  });
  // Feet of ribbon ÷ unit fraction, then convert leftover pieces back to feet.
  add5('MA.5.FR.2.4', (r) => {
    const W = r.int(3, 8), k = r.pick([2, 3, 4, 5, 6, 8]), pieces = W * k; let u; do { u = r.int(2, pieces - 1); } while ((pieces - u) % k === 0);
    const left = frac(pieces - u, k); const who = nm(r);
    return { type: 'num', answer: left, prompt: `${who} cuts ${W} feet of ribbon into pieces that are each 1/${k} foot long. ${who} uses ${u} of the pieces for bookmarks. How many FEET of ribbon are left? (fraction or mixed number)`,
      reteach: [`Step 1: ${W} ÷ 1/${k} tells how many 1/${k}-foot pieces there are. Each foot has ${k} pieces, so ${W} × ${k} = ${pieces} pieces.`,
        `Step 2: ${pieces} − ${u} = ${pieces - u} pieces are left.`,
        `Step 3: each piece is 1/${k} foot, so ${pieces - u} pieces = ${pieces - u} × 1/${k} = ${pieces - u}/${k} feet.`,
        `Simplify: ${pieces - u}/${k} = ${fx(left)}. Answer: ${fx(left)} feet.`] };
  });
  // Decimal × decimal plus a second purchase, then change from a bill.
  add5('MA.5.M.2.1', (r) => {
    const lbQ = r.pick([6, 10, 5, 11, 14, 3, 9]); const price = 4 * r.int(49, 124); // cents, multiple of 4
    const cost1 = lbQ * price / 4, n2 = r.int(2, 4), p2 = r.int(105, 399), cost2 = n2 * p2, tot = cost1 + cost2;
    const bill = tot < 2000 ? 2000 : tot < 5000 ? 5000 : 10000; const who = nm(r), lb = trim(lbQ / 4);
    const food = r.pick([['grapes', 'boxes of crackers'], ['shrimp', 'loaves of bread'], ['apples', 'jars of honey']]);
    return { type: 'num', answer: c2(bill - tot), tol: 0.005, prompt: `${who} buys ${lb} pounds of ${food[0]} at $${c2(price)} per pound and ${n2} ${food[1]} at $${c2(p2)} each. ${who} pays with a $${bill / 100} bill. How much change should ${who} get? (dollars and cents)`,
      reteach: [`Step 1: ${lb} × $${c2(price)}. Multiply as whole numbers, then place the decimal: ${lb} × ${c2(price)} = ${c2(cost1)}. (Estimate to check: about ${Math.round(lbQ / 4)} × $${Math.round(price / 100)}.)`,
        `Step 2: ${n2} × $${c2(p2)} = $${c2(cost2)}.`,
        `Step 3: total cost $${c2(cost1)} + $${c2(cost2)} = $${c2(tot)}.`,
        `Step 4: change = $${(bill / 100).toFixed(2)} − $${c2(tot)} = $${c2(bill - tot)}.`, `Answer: $${c2(bill - tot)}.`] };
  });
  // Multi-step decimal add/subtract with mixed place values.
  add5('MA.5.NSO.2.3', (r) => {
    const a = r.int(215, 689), b = r.int(21, 69) * 10, c = r.int(105, 395), goal = (Math.ceil((a + b + c) / 100) + r.int(2, 6)) * 100 + 50;
    const done = a + b + c, left = goal - done; const who = nm(r);
    return { type: 'num', answer: h2(left), prompt: `${who}'s goal is to run ${h2(goal)} km this week. ${who} runs ${h2(a)} km on Monday, ${h2(b)} km on Wednesday, and ${h2(c)} km on Friday. How many more kilometers does ${who} need to reach the goal?`,
      reteach: [`Step 1: add the three runs. Line up the decimal points (write ${h2(b)} as ${(b / 100).toFixed(2)}): ${(a / 100).toFixed(2)} + ${(b / 100).toFixed(2)} + ${(c / 100).toFixed(2)} = ${(done / 100).toFixed(2)} km.`,
        `Step 2: subtract from the goal, lining up decimals again (write ${h2(goal)} as ${(goal / 100).toFixed(2)}): ${(goal / 100).toFixed(2)} − ${(done / 100).toFixed(2)} = ${(left / 100).toFixed(2)}.`,
        `Check: ${(done / 100).toFixed(2)} + ${(left / 100).toFixed(2)} = ${(goal / 100).toFixed(2)}.`, `Answer: ${h2(left)} km.`] };
  });
  // Divide by a decimal in context.
  add5('MA.5.NSO.2.4', (r) => {
    const len = r.pick([25, 35, 40, 45, 60, 75, 120, 150]), n = r.int(12, 40), tot = len * n;
    return { type: 'num', answer: n, prompt: `A ${h2(tot)}-meter roll of tape is cut into pieces that are each ${h2(len)} meter long. How many pieces can be cut?`,
      reteach: [`Divide the total length by the length of one piece: ${h2(tot)} ÷ ${h2(len)}.`,
        `Multiply BOTH numbers by 100 so the divisor is a whole number (the quotient does not change): ${h2(tot)} ÷ ${h2(len)} = ${tot} ÷ ${len}.`,
        `${tot} ÷ ${len} = ${n}. Estimate to check: about ${Math.round(tot / 100)} ÷ ${trim(len / 100)} is close to ${n}.`, `Answer: ${n} pieces.`] };
  });
  // 4-digit ÷ 2-digit with the remainder as a fraction, in context.
  add5('MA.5.NSO.2.2', (r) => {
    let N, d; do { N = r.int(1000, 4999); d = r.int(12, 32); } while (N % d === 0);
    const q = Math.floor(N / d), rm = N % d, ans = frac(N, d);
    return { type: 'num', answer: ans, prompt: `A farm packs ${commas(N)} pounds of oranges equally into ${d} crates. How many pounds go in each crate? Write any remainder as a fraction (like 5 3/8).`,
      reteach: [`Divide: ${commas(N)} ÷ ${d}. Estimate first: ${d} × ${Math.round(q / 10) * 10} is about ${commas(d * Math.round(q / 10) * 10)}.`,
        `Long division: ${d} × ${q} = ${commas(d * q)}, and ${commas(N)} − ${commas(d * q)} = ${rm} left over.`,
        `The ${rm} leftover pounds are also shared among ${d} crates, so write them as ${rm}/${d}${gcd(rm, d) > 1 ? ' = ' + fimp(frac(rm, d)) : ''}.`,
        `Answer: ${fx(ans)} pounds per crate.`] };
  });
  // Multi-step whole-number multiplication.
  add5('MA.5.NSO.2.1', (r) => {
    const R = r.int(18, 42), S = r.int(24, 36), N = r.int(2, 4), E = r.int(12, 75), per = R * S - E;
    return { type: 'num', answer: N * per, prompt: `An auditorium has ${R} rows with ${S} seats in each row. The school puts on ${N} shows, and at every show ${E} seats are empty. How many tickets were used in all ${N} shows?`,
      reteach: [`Step 1: seats in the auditorium = ${R} × ${S} = ${commas(R * S)}.`, `Step 2: tickets used at one show = ${commas(R * S)} − ${E} = ${commas(per)}.`,
        `Step 3: ${N} shows: ${commas(per)} × ${N} = ${commas(N * per)}.`, `Answer: ${commas(N * per)} tickets.`] };
  });
  // Interpret the remainder (round up).
  add5('MA.5.AR.1.1', (r) => {
    let s, a, cap; do { s = r.int(280, 640); a = r.int(14, 38); cap = r.pick([44, 48, 52, 56]); } while ((s + a) % cap === 0);
    const tot = s + a, buses = Math.ceil(tot / cap), q = Math.floor(tot / cap);
    return { type: 'num', answer: buses, prompt: `${s} students and ${a} adults are going on a field trip. Each bus holds ${cap} people. What is the fewest number of buses needed so everyone gets a seat?`,
      reteach: [`Step 1: total people = ${s} + ${a} = ${tot}.`, `Step 2: ${tot} ÷ ${cap} = ${q} R${tot - q * cap}.`,
        `Step 3: ${q} buses carry only ${q * cap} people, and the ${tot - q * cap} people left over still need a seat, so round UP to one more bus.`, `Answer: ${buses} buses.`] };
  });
  // Order of operations with parentheses AND brackets.
  add5('MA.5.AR.2.2', (r) => {
    const c = r.int(2, 6), d = r.int(1, 5), e = r.int(2, 4), f = r.int(2, 5), m = r.int(1, 6), a = r.int(2, 9);
    const inner = (c + d) * e, t = f * m, b = inner + t, val = (a * t) / f;
    return { type: 'num', answer: val, prompt: `Evaluate:\n${a} × [${b} − (${c} + ${d}) × ${e}] ÷ ${f}`,
      reteach: [`Work from the inside out: parentheses first, then the rest of the brackets. (${c} + ${d}) = ${c + d}.`,
        `Inside the brackets, multiply before subtracting: ${c + d} × ${e} = ${inner}, then ${b} − ${inner} = ${t}.`,
        `Now the expression is ${a} × ${t} ÷ ${f}. Multiply and divide from left to right: ${a} × ${t} = ${a * t}, then ${a * t} ÷ ${f} = ${val}.`, `Answer: ${val}.`] };
  });
  add5('MA.5.AR.2.2', (r) => {
    const a = r.int(2, 6), b = r.int(2, 6), c = r.int(2, 4), dd = r.int(1, (a + b) * c - 1), e0 = (a + b) * c - dd; const g = r.pick([2, 3, 4, 5].filter((x) => e0 % x === 0).concat([1]));
    const e = g === 1 ? e0 : g; const q = e0 / e, f = r.int(3, 15), val = q + f;
    return { type: 'num', answer: val, prompt: `Evaluate:\n[(${a} + ${b}) × ${c} − ${dd}] ÷ ${e} + ${f}`,
      reteach: [`Parentheses first: ${a} + ${b} = ${a + b}.`, `Still inside the brackets: multiply, then subtract. ${a + b} × ${c} = ${(a + b) * c}; ${(a + b) * c} − ${dd} = ${e0}.`,
        `Divide before adding: ${e0} ÷ ${e} = ${q}.`, `Then add: ${q} + ${f} = ${val}. Answer: ${val}.`] };
  });
  // Write a multi-step expression with grouping symbols.
  add5('MA.5.AR.2.1', (r) => {
    const p = r.int(2, 6), k = r.int(4, 12), sgl = r.int(1, 9), fr = r.int(2, 6), who = nm(r);
    const ok = `(${p} × ${k} + ${sgl}) ÷ ${fr}`;
    return { type: 'mc', answer: ok, choices: mc(ok, [`${p} × ${k} + ${sgl} ÷ ${fr}`, `${p} × (${k} + ${sgl}) ÷ ${fr}`, `(${p} × ${k} + ${sgl}) × ${fr}`], r),
      prompt: `${who} has ${p} packs of ${k} trading cards and ${sgl} single cards. ${who} shares ALL the cards equally among ${fr} friends. Which expression shows how many cards each friend gets?`,
      reteach: [`First find the total: ${p} packs of ${k} is ${p} × ${k}, plus ${sgl} singles: ${p} × ${k} + ${sgl}.`,
        `The WHOLE total is shared, so it must be grouped in parentheses before dividing. Without parentheses, only the ${sgl} would be divided.`,
        `So the expression is (${p} × ${k} + ${sgl}) ÷ ${fr}.`] };
  });
  // Composite rectangular prisms.
  add5('MA.5.GR.3.3', (r) => {
    const w = r.int(2, 6), l1 = r.int(3, 8), h1 = r.int(2, 5), l2 = r.int(2, 6), h2v = h1 + r.int(2, 5), v1 = l1 * w * h1, v2 = l2 * w * h2v;
    return { type: 'num', answer: v1 + v2, prompt: `A stage is built from two rectangular prisms joined side by side (they do not overlap). Prism A is ${l1} ft long, ${w} ft wide and ${h1} ft tall. Prism B is ${l2} ft long, ${w} ft wide and ${h2v} ft tall. What is the total volume of the stage in cubic feet?`,
      reteach: [`Break the figure into its two prisms and use V = length × width × height for each.`, `Prism A: ${l1} × ${w} × ${h1} = ${v1} cubic feet.`, `Prism B: ${l2} × ${w} × ${h2v} = ${v2} cubic feet.`,
        `Add the parts: ${v1} + ${v2} = ${v1 + v2}. Answer: ${v1 + v2} cubic feet.`] };
  });
  add5('MA.5.GR.3.3', (r) => {
    const l = r.int(10, 24), w = r.int(6, 14), h = r.int(8, 16), k = r.int(2, h - 2), more = l * w * (h - k);
    return { type: 'num', answer: more, prompt: `A fish tank is ${l} inches long, ${w} inches wide and ${h} inches tall. Water fills it to a height of ${k} inches. How many more cubic inches of water are needed to fill the tank to the top?`,
      reteach: [`The empty part of the tank is also a rectangular prism. Its height is ${h} − ${k} = ${h - k} inches.`, `Volume of the empty part = ${l} × ${w} × ${h - k}.`,
        `${l} × ${w} = ${l * w}, and ${l * w} × ${h - k} = ${commas(more)}.`, `Answer: ${commas(more)} cubic inches. (Check: full ${commas(l * w * h)} − filled ${commas(l * w * k)} = ${commas(more)}.)`] };
  });
  // Coordinate plane in context: grid-line distance.
  add5('MA.5.GR.4.2', (r) => {
    const x1 = r.int(0, 4), y1 = r.int(6, 10), y2 = r.int(0, 4), x3 = r.int(6, 10), bl = y1 - y2, br = x3 - x1, mi = r.pick([[1, 'block'], [0.1, 'mile']]);
    const tot = bl + br; const ansv = mi[0] === 1 ? tot : trim(tot / 10);
    return { type: 'num', answer: mi[0] === 1 ? tot : ansv, prompt: `On a town map, the school is at (${x1}, ${y1}), the library is at (${x1}, ${y2}), and the park is at (${x3}, ${y2}). ${nm(r)} walks along the grid lines from the school to the library, then to the park. Each grid unit is ${mi[0] === 1 ? '1 block' : '0.1 mile'}. How ${mi[0] === 1 ? 'many blocks' : 'many miles'} does the walk cover?`,
      reteach: [`School to library: same x-coordinate (${x1}), so subtract the y-coordinates: ${y1} − ${y2} = ${bl} units.`, `Library to park: same y-coordinate (${y2}), so subtract the x-coordinates: ${x3} − ${x1} = ${br} units.`,
        `Total: ${bl} + ${br} = ${tot} units.${mi[0] === 1 ? '' : ` Each unit is 0.1 mile: ${tot} × 0.1 = ${ansv}.`}`, `Answer: ${ansv} ${mi[0] === 1 ? 'blocks' : 'miles'}.`] };
  });
  // Mean: find the missing value.
  add5('MA.5.DP.1.2', (r) => {
    let s, M, miss; do { s = [r.int(70, 98), r.int(70, 98), r.int(70, 98), r.int(70, 98)]; M = r.int(80, 92); miss = 5 * M - s.reduce((a, b) => a + b, 0); } while (miss < 60 || miss > 100);
    const sum = s.reduce((a, b) => a + b, 0); const who = nm(r);
    return { type: 'num', answer: miss, prompt: `${who}'s first four quiz scores are ${s.join(', ')}. What score does ${who} need on the fifth quiz so that the mean (average) of all five scores is exactly ${M}?`,
      reteach: [`Mean = total ÷ number of scores, so the five scores must add up to ${M} × 5 = ${5 * M}.`, `The first four add up to ${s.join(' + ')} = ${sum}.`,
        `Needed: ${5 * M} − ${sum} = ${miss}.`, `Check: (${sum} + ${miss}) ÷ 5 = ${M}. Answer: ${miss}.`] };
  });
  // Line-plot style data with fractions: equal share (mean) of fractional measurements.
  add5('MA.5.DP.1.1', (r) => {
    const vals = []; const n = r.int(4, 6); for (let i = 0; i < n; i++) vals.push(r.pick([frac(1, 4), frac(3, 8), frac(1, 2), frac(5, 8), frac(3, 4)]));
    vals.sort((a, b) => a.n / a.d - b.n / b.d); const sum = vals.reduce((a, b) => fadd(a, b), frac(0, 1)), each = fdiv(sum, frac(n, 1));
    return { type: 'num', answer: each, prompt: `A line plot shows how much water (in liters) is in ${n} beakers: ${vals.map(fimp).join(', ')}. If all the water is poured together and then shared equally among the ${n} beakers, how many liters will be in each beaker? (fraction)`,
      reteach: [`Step 1: add all the amounts. Rename them as eighths: ${vals.map((v) => (v.n * 8 / v.d) + '/8').join(' + ')} = ${sum.n * 8 / sum.d}/8 = ${fx(sum)} liters.`,
        `Step 2: share equally among ${n} beakers: ${fx(sum)} ÷ ${n} = ${fimp(sum)} × 1/${n} = ${sum.n}/${sum.d * n}.`,
        `Simplify: ${fx(each)}. Answer: ${fx(each)} liter in each beaker.`] };
  });
  // Multi-step conversions.
  add5('MA.5.M.1.1', (r) => {
    const p = r.int(2, 6), e = r.int(7, 20), tot = p * e, ft = Math.floor(tot / 12), inch = tot % 12;
    if (inch === 0) return { type: 'num', answer: e, prompt: `A ${ft}-foot board is cut into ${p} equal pieces. How many INCHES long is each piece?`, reteach: [`Convert to inches first: 1 foot = 12 inches, so ${ft} feet = ${ft} × 12 = ${tot} inches.`, `Share equally: ${tot} ÷ ${p} = ${e}.`, `Answer: ${e} inches.`] };
    return { type: 'num', answer: e, prompt: `A rope is ${ft} feet ${inch} inches long. It is cut into ${p} equal pieces. How many INCHES long is each piece?`,
      reteach: [`Convert the whole length to inches. 1 foot = 12 inches, so ${ft} feet = ${ft} × 12 = ${ft * 12} inches.`, `Add the extra inches: ${ft * 12} + ${inch} = ${tot} inches.`, `Share equally: ${tot} ÷ ${p} = ${e}.`, `Answer: ${e} inches.`] };
  });
  add5('MA.5.M.1.1', (r) => {
    const gal = r.int(2, 5), cup = r.pick([6, 10, 12, 5]), oz = gal * 128, full = Math.floor(oz / cup), left = oz - full * cup;
    return { type: 'num', answer: full, prompt: `A cooler holds ${gal} gallons of lemonade. Each serving cup holds ${cup} fluid ounces. How many cups can be filled completely? (1 gallon = 4 quarts, 1 quart = 2 pints, 1 pint = 2 cups, 1 cup = 8 fluid ounces)`,
      reteach: [`Convert gallons to fluid ounces: 1 gallon = 4 × 2 × 2 = 16 cups, and 16 × 8 = 128 fluid ounces.`, `${gal} gallons = ${gal} × 128 = ${oz} fluid ounces.`,
        `${oz} ÷ ${cup} = ${full} R${left}. Only completely filled cups count, so ignore the remainder.`, `Answer: ${full} cups.`] };
  });
  // Perimeter with mixed numbers.
  add5('MA.5.GR.2.1', (r) => {
    const [d1, d2] = r.pick(D_PAIRS.filter((p) => p[0] <= 4)); const a = frac(r.int(4, 12) * d1 + r.int(1, d1 - 1), d1), b = frac(r.int(3, 9) * d2 + r.int(1, d2 - 1), d2);
    const s = fadd(a, b), P = fmul(s, frac(2, 1));
    return { type: 'num', answer: P, prompt: `A rectangular dog pen is ${fx(a)} yards long and ${fx(b)} yards wide. How many yards of fencing are needed to go all the way around it? (fraction or mixed number)`,
      reteach: [`Perimeter of a rectangle = 2 × (length + width).`, `Add length and width with a common denominator of ${lcm(d1, d2)}: ${fx(a)} + ${fx(b)} = ${fx(s)}.`,
        `Double it: 2 × ${fx(s)} = ${fx(P)}.`, `Answer: ${fx(P)} yards.`] };
  });
  // Scaling: compare two products without computing exactly.
  add5('MA.5.FR.2.3', (r) => {
    const big = r.int(12, 48), f1 = r.pick([frac(5, 4), frac(7, 6), frac(3, 2), frac(9, 8)]), f2 = r.pick([frac(4, 5), frac(2, 3), frac(7, 8), frac(5, 6)]); const who = nm(r);
    const ok = `${who}'s new amount is greater than ${big}; the other is less than ${big}.`;
    return { type: 'mc', answer: ok, choices: mc(ok, [`Both new amounts are greater than ${big}.`, `Both new amounts are less than ${big}.`, `Both new amounts equal ${big}.`], r),
      prompt: `${who} multiplies a recipe of ${big} ounces by ${fimp(f1)}. A friend multiplies the same ${big}-ounce recipe by ${fimp(f2)}. Without calculating, which statement is true?`,
      reteach: [`Multiplying by a number GREATER than 1 makes the product bigger than the starting number. Multiplying by a fraction LESS than 1 makes it smaller.`,
        `${fimp(f1)} is more than 1 (the numerator is bigger than the denominator).`, `${fimp(f2)} is less than 1 (the numerator is smaller than the denominator).`,
        `Compare each factor to 1 to decide whether each product is greater or less than ${big}.`] };
  });

  // Classify a quadrilateral from several attributes (hierarchy reasoning).
  add5('MA.5.GR.1.1', (r) => {
    const q = r.pick([
      ['A quadrilateral has 4 equal sides and 4 right angles. Which list names EVERY category it belongs to?', 'parallelogram, rectangle, rhombus, square', ['square only', 'rectangle, square', 'rhombus, square, trapezoid only'], ['4 right angles makes it a rectangle; 4 equal sides makes it a rhombus.', 'Rectangles and rhombuses both have 2 pairs of parallel sides, so it is also a parallelogram.', 'A shape that is both a rectangle and a rhombus is a square, and it keeps every one of those names.']],
      ['A quadrilateral has 2 pairs of parallel sides and 4 equal sides, but NO right angles. What is the most specific name for it?', 'rhombus', ['square', 'rectangle', 'trapezoid'], ['2 pairs of parallel sides means it is a parallelogram.', '4 equal sides makes a parallelogram a rhombus.', 'Without right angles it cannot be a square or a rectangle, so the most specific name is the one for 4 equal sides only.']],
      ['A triangle has one 90° angle and two sides of equal length. Which TWO names describe it?', 'right and isosceles', ['right and scalene', 'acute and isosceles', 'obtuse and equilateral'], ['Triangles are named by angles AND by sides.', 'One 90° angle → right triangle.', 'Two equal sides → isosceles (not equilateral, because a right triangle\'s longest side is longer than the others).']],
      ['A quadrilateral has exactly one pair of parallel sides. Which statement is true?', 'It is a trapezoid but not a parallelogram.', ['It is a parallelogram.', 'It is a rectangle.', 'It is a rhombus.'], ['Parallelograms, rectangles and rhombuses all need TWO pairs of parallel sides.', 'A quadrilateral with at least one pair of parallel sides is a trapezoid (the B.E.S.T. definition).', 'With only one pair, it fails the parallelogram test.']]
    ]);
    return { type: 'mc', answer: q[1], choices: mc(q[1], q[2], r), prompt: q[0], reteach: q[3] };
  });

  // ============================ KEIRA · GRADE 7 ============================
  const PI = Math.PI;
  const tolFor = (a314, aPi) => Math.round((Math.abs(aPi - a314) + 0.06) * 100) / 100;
  // Composite: rectangle + semicircle.
  add7('MA.7.GR.1.4', (r) => {
    const w = 2 * r.int(2, 6), h = r.int(3, 10), rad = w / 2, rect = w * h, semi100 = 157 * rad * rad; const tot100 = rect * 100 + semi100;
    const ans = h2(tot100), aPi = rect + PI * rad * rad / 2;
    return { type: 'num', answer: ans, tol: tolFor(tot100 / 100, aPi), prompt: `A window is shaped like a rectangle ${w} ft wide and ${h} ft tall with a semicircle on top. The semicircle's diameter is the full ${w} ft width. What is the total area of the window in square feet? Use 3.14 for π.`,
      reteach: [`Split the figure into a rectangle and a semicircle (half a circle).`, `Rectangle: ${w} × ${h} = ${rect} sq ft.`,
        `Semicircle: radius = ${w} ÷ 2 = ${rad} ft. Area = ½ × π × r² = ½ × 3.14 × ${rad}² = ½ × 3.14 × ${rad * rad} = ${h2(semi100)} sq ft.`,
        `Add: ${rect} + ${h2(semi100)} = ${ans}. Answer: ${ans} square feet.`] };
  });
  add7('MA.7.GR.1.4', (r) => {
    const d = 2 * r.int(5, 20), L = r.int(20, 60), rad = d / 2, rect = L * d, circ100 = 314 * rad * rad, tot100 = rect * 100 + circ100, ans = h2(tot100);
    return { type: 'num', answer: ans, tol: tolFor(tot100 / 100, rect + PI * rad * rad), prompt: `A field is a rectangle ${L} m long and ${d} m wide with a semicircle attached to EACH short end (each semicircle's diameter is ${d} m). What is the area of the whole field in square meters? Use 3.14 for π.`,
      reteach: [`Rectangle: ${L} × ${d} = ${rect} sq m.`, `Two semicircles with the same diameter make one whole circle with radius ${d} ÷ 2 = ${rad} m.`,
        `Circle: π × r² = 3.14 × ${rad}² = 3.14 × ${rad * rad} = ${h2(circ100)} sq m.`, `Add: ${rect} + ${h2(circ100)} = ${ans}. Answer: ${ans} square meters.`] };
  });
  // Circumference: track and semicircle perimeters.
  add7('MA.7.GR.1.3', (r) => {
    const d = 2 * r.int(15, 40), L = 10 * r.int(6, 12), arcs100 = 314 * d, tot100 = 2 * L * 100 + arcs100, ans = h2(tot100);
    return { type: 'num', answer: ans, tol: tolFor(tot100 / 100, 2 * L + PI * d), prompt: `A running track has two straight sides that are each ${L} m long and two semicircular ends, each with a diameter of ${d} m. How far is one lap around the track, in meters? Use 3.14 for π.`,
      reteach: [`The two straight sides: 2 × ${L} = ${2 * L} m.`, `The two semicircles together make one full circle with diameter ${d} m. Circumference = π × d = 3.14 × ${d} = ${h2(arcs100)} m.`,
        `One lap = ${2 * L} + ${h2(arcs100)} = ${ans}. Answer: ${ans} meters.`] };
  });
  add7('MA.7.GR.1.3', (r) => {
    const d = 2 * r.int(3, 15), arc100 = 157 * d, tot100 = arc100 + d * 100, ans = h2(tot100);
    return { type: 'num', answer: ans, tol: tolFor(tot100 / 100, PI * d / 2 + d), prompt: `A flower bed is shaped like a semicircle with a diameter of ${d} ft. Edging goes around the curved part AND along the straight side. How many feet of edging are needed? Use 3.14 for π.`,
      reteach: [`The curved part is half a circle: ½ × π × d = ½ × 3.14 × ${d} = ${h2(arc100)} ft.`, `The straight side is the diameter: ${d} ft.`,
        `Total: ${h2(arc100)} + ${d} = ${ans}. Answer: ${ans} feet.`] };
  });
  // Composite polygon area, then cost.
  add7('MA.7.GR.1.2', (r) => {
    const L = r.int(12, 24), W = r.int(9, 16); let a = r.int(3, 8), b = r.int(2, 7); if ((a * b) % 2) b += 1; const area = L * W - (a * b) / 2;
    const price = r.pick([125, 150, 175, 225, 250, 275, 320, 350, 4 * r.int(70, 110)]), cost = area * price;
    return { type: 'num', answer: c2(cost), tol: 0.005, prompt: `A room is a ${L} ft by ${W} ft rectangle, but a right-triangle corner with legs ${a} ft and ${b} ft is closet space that will NOT get carpet. Carpet costs $${c2(price)} per square foot. How much will the carpet cost?`,
      reteach: [`Step 1: rectangle area = ${L} × ${W} = ${L * W} sq ft.`, `Step 2: triangle area = ½ × ${a} × ${b} = ${(a * b) / 2} sq ft.`,
        `Step 3: carpeted area = ${L * W} − ${(a * b) / 2} = ${area} sq ft.`, `Step 4: cost = ${area} × $${c2(price)} = $${c2(cost)}.`, `Answer: $${c2(cost)}.`] };
  });
  add7('MA.7.GR.1.2', (r) => {
    const b1 = r.int(6, 14), b2 = b1 + 2 * r.int(1, 4), h = 2 * r.int(2, 5), rw = b2, rh = r.int(3, 8); const trap = (b1 + b2) * h / 2, rect = rw * rh;
    return { type: 'num', answer: trap + rect, prompt: `A house's side wall is a ${rw} ft wide by ${rh} ft tall rectangle with a trapezoid-shaped attic section on top. The trapezoid's bottom base is ${b2} ft (the full width), its top base is ${b1} ft, and its height is ${h} ft. What is the total area of the wall in square feet?`,
      reteach: [`Decompose the wall into a rectangle and a trapezoid.`, `Rectangle: ${rw} × ${rh} = ${rect} sq ft.`, `Trapezoid: ½ × (b₁ + b₂) × h = ½ × (${b1} + ${b2}) × ${h} = ½ × ${b1 + b2} × ${h} = ${trap} sq ft.`,
        `Total: ${rect} + ${trap} = ${rect + trap}. Answer: ${rect + trap} square feet.`] };
  });
  // Scale drawings: lengths with fractions, and area.
  add7('MA.7.GR.1.5', (r) => {
    const s = r.pick([2, 4, 5, 6, 8]), a = frac(r.int(6, 20), 2), b = frac(r.int(6, 20), 4), A = fmul(a, frac(s, 1)), B = fmul(b, frac(s, 1)), area = fmul(A, B);
    return { type: 'num', answer: area, prompt: `A floor plan uses the scale 1 inch : ${s} feet. A rectangular room measures ${fx(a)} inches by ${fx(b)} inches on the plan. What is the ACTUAL area of the room in square feet?`,
      reteach: [`Convert each drawing length to real feet first (multiply by ${s}), THEN find the area. Do not multiply the drawing area by ${s}.`,
        `Length: ${fx(a)} × ${s} = ${fx(A)} ft. Width: ${fx(b)} × ${s} = ${fx(B)} ft.`, `Area: ${fx(A)} × ${fx(B)} = ${fx(area)} sq ft.`,
        `Answer: ${fx(area)} square feet. (Check: the area scale is ${s}² = ${s * s}, and drawing area ${fx(fmul(a, b))} × ${s * s} = ${fx(area)}.)`] };
  });
  add7('MA.7.GR.1.5', (r) => {
    const k = r.pick([frac(5, 2), frac(15, 4), frac(3, 2), frac(25, 4), frac(10, 1), frac(12, 1)]), m = frac(r.int(5, 22), 4), d = fmul(k, m);
    return { type: 'num', answer: d, prompt: `On a map of Florida, 1 inch represents ${fx(k)} miles. Two towns are ${fx(m)} inches apart on the map. How many miles apart are the towns? (fraction, mixed number, or decimal)`,
      reteach: [`Set up the scale as a rate: ${fx(k)} miles per 1 inch.`, `Multiply the map distance by the rate: ${fx(m)} × ${fx(k)}.`,
        `As improper fractions: ${fimp(m)} × ${fimp(k)} = ${m.n * k.n}/${m.d * k.d} = ${fx(d)}.`, `Answer: ${fx(d)} miles (= ${trim(d.n / d.d)}).`], accept: [trim(d.n / d.d)] };
  });
  // Closed cylinder surface area -> cans of paint (round up).
  add7('MA.7.GR.2.2', (r) => {
    let rad, h, cover, sa100, cans; do { rad = r.int(2, 6); h = r.int(4, 12); cover = r.pick([50, 60, 80, 100]); sa100 = 628 * rad * rad + 628 * rad * h; cans = Math.ceil(sa100 / 100 / cover); } while (Math.ceil((2 * PI * rad * rad + 2 * PI * rad * h) / cover) !== cans || (sa100 / 100) % cover === 0);
    const tops = 628 * rad * rad, side = 628 * rad * h;
    return { type: 'num', answer: cans, prompt: `A closed cylindrical water tank has a radius of ${rad} ft and a height of ${h} ft. The whole outside (top, bottom and side) will be painted. One can of paint covers ${cover} square feet. How many cans must be bought? Use 3.14 for π.`,
      reteach: [`Top and bottom: 2 × π × r² = 2 × 3.14 × ${rad}² = ${h2(tops)} sq ft.`, `Side (a rectangle that wraps around): 2 × π × r × h = 2 × 3.14 × ${rad} × ${h} = ${h2(side)} sq ft.`,
        `Total surface area: ${h2(tops)} + ${h2(side)} = ${h2(sa100)} sq ft.`, `Cans: ${h2(sa100)} ÷ ${cover} ≈ ${trim(Math.round(sa100 / cover) / 100)}. You can't buy part of a can, so round UP.`, `Answer: ${cans} cans.`] };
  });
  // Cylinder volume: how much more to fill.
  add7('MA.7.GR.2.3', (r) => {
    const rad = r.int(2, 8), h = r.int(6, 15), dep = r.int(2, h - 2), v100 = 314 * rad * rad * (h - dep), ans = h2(v100);
    return { type: 'num', answer: ans, tol: tolFor(v100 / 100, PI * rad * rad * (h - dep)), prompt: `A cylindrical rain barrel has a radius of ${rad} in and a height of ${h} in. Water fills it to a depth of ${dep} in. How many more cubic inches of water will fill it to the top? Use 3.14 for π.`,
      reteach: [`The empty part is a cylinder with the same radius and height ${h} − ${dep} = ${h - dep} in.`, `Base area: π × r² = 3.14 × ${rad}² = ${h2(314 * rad * rad)} sq in.`,
        `Volume = base area × height = ${h2(314 * rad * rad)} × ${h - dep} = ${ans}.`, `Answer: ${ans} cubic inches.`] };
  });
  add7('MA.7.GR.2.3', (r) => {
    let rA, hA, rB, hB; do { rA = r.int(2, 5); hA = r.int(4, 12); rB = r.int(2, 5); hB = r.int(4, 12); } while (rA * rA * hA === rB * rB * hB || rA === rB);
    const vA = 314 * rA * rA * hA, vB = 314 * rB * rB * hB, big = vA > vB ? 'A' : 'B', diff = Math.abs(vA - vB), ans = h2(diff);
    return { type: 'num', answer: ans, tol: tolFor(diff / 100, PI * Math.abs(rA * rA * hA - rB * rB * hB)), prompt: `Can A has a radius of ${rA} cm and a height of ${hA} cm. Can B has a radius of ${rB} cm and a height of ${hB} cm. How many more cubic centimeters does the larger can hold? Use 3.14 for π.`,
      reteach: [`Volume of a cylinder = π × r² × h.`, `Can A: 3.14 × ${rA}² × ${hA} = 3.14 × ${rA * rA * hA} = ${h2(vA)} cubic cm.`, `Can B: 3.14 × ${rB}² × ${hB} = 3.14 × ${rB * rB * hB} = ${h2(vB)} cubic cm.`,
        `Can ${big} is larger. Difference: ${h2(Math.max(vA, vB))} − ${h2(Math.min(vA, vB))} = ${ans}.`, `Answer: ${ans} cubic centimeters.`] };
  });
  // Two-step equations with negatives and fractions.
  add7('MA.7.AR.2.2', (r) => {
    const b = r.pick([2, 3, 4, 5]), a = r.pick([1, 2, 3, 4].filter((x) => gcd(x, b) === 1 && x !== b)), x = b * (r.int(-9, 9) || -3), c = r.int(2, 12), rhs = (a * x) / b - c;
    return { type: 'num', answer: x, prompt: `Solve for x:\n(${a}/${b})x − ${c} = ${neg(rhs)}`,
      reteach: [`Undo the subtraction first: add ${c} to both sides. (${a}/${b})x = ${neg(rhs)} + ${c} = ${neg(rhs + c)}.`,
        `Undo multiplying by ${a}/${b}: multiply both sides by the reciprocal ${b}/${a}. x = ${neg(rhs + c)} × ${b}/${a} = ${neg(x)}.`,
        `Check: (${a}/${b})(${neg(x)}) − ${c} = ${neg((a * x) / b)} − ${c} = ${neg(rhs)}. ✓`, `Answer: x = ${neg(x)}.`] };
  });
  add7('MA.7.AR.2.2', (r) => {
    const k = r.int(2, 6); let m = r.int(1, 9) * r.pick([1, -1]); const x = r.int(-10, 10) || 4; if (x + m === 0) m += (m > 0 ? 1 : -1); const R = -k * (x + m);
    const inner = m < 0 ? `x − ${-m}` : `x + ${m}`;
    return { type: 'num', answer: x, prompt: `Solve for x:\n−${k}(${inner}) = ${neg(R)}`,
      reteach: [`Divide both sides by −${k} (a negative divided by a negative is positive): ${inner} = ${neg(R)} ÷ (−${k}) = ${neg(x + m)}.`,
        `${m < 0 ? `Add ${-m} to both sides: x = ${neg(x + m)} + ${-m}` : `Subtract ${m} from both sides: x = ${neg(x + m)} − ${m}`} = ${neg(x)}.`,
        `Check: −${k}(${neg(x)} ${m < 0 ? '− ' + -m : '+ ' + m}) = −${k} × ${par(x + m)} = ${neg(R)}. ✓`, `Answer: x = ${neg(x)}.`] };
  });
  add7('MA.7.AR.2.2', (r) => {
    const start = r.int(-4, 6), drop = r.pick([frac(3, 2), frac(5, 2), frac(3, 4), frac(5, 4), frac(1, 2)]), hrs = r.int(2, 8) * drop.d, end = fsub(frac(start, 1), fmul(drop, frac(hrs, 1)));
    return { type: 'num', answer: hrs, prompt: `The temperature at sunset was ${neg(start)}°F. It fell ${fx(drop)}°F every hour until it reached ${fx(end)}°F. Write and solve ${neg(start)} − (${fi(drop)})h = ${fx(end)} to find h, the number of hours.`,
      reteach: [`Subtract ${neg(start)} from both sides: −(${fi(drop)})h = ${fx(end)} − ${par(start)} = ${fx(fsub(end, frac(start, 1)))}.`,
        `Divide both sides by −${fi(drop)} (multiply by −${drop.d}/${drop.n}): h = ${fx(fsub(end, frac(start, 1)))} ÷ (−${fi(drop)}) = ${hrs}.`,
        `Check: ${neg(start)} − ${fi(drop)} × ${hrs} = ${neg(start)} − ${fx(fmul(drop, frac(hrs, 1)))} = ${fx(end)}. ✓`, `Answer: h = ${hrs} hours.`] };
  });
  // Two-step inequality with a negative coefficient (sign flip).
  add7('MA.7.AR.2.1', (r) => {
    const a = r.int(2, 7), q = (r.int(1, 8)) * r.pick([1, -1]), b = r.int(-12, 15), op = r.pick(['≥', '>', '≤', '<']), c = -a * q + b;
    const flip = { '≥': '≤', '>': '<', '≤': '≥', '<': '>' }[op]; const ok = `x ${flip} ${neg(q)}`;
    const bTxt = b < 0 ? ` − ${-b}` : b > 0 ? ` + ${b}` : '';
    return { type: 'mc', answer: ok, choices: mc(ok, [`x ${op} ${neg(q)}`, `x ${flip} ${neg(-q)}`, `x ${op} ${neg(-q)}`], r), prompt: `Solve the inequality:\n−${a}x${bTxt} ${op} ${neg(c)}`,
      reteach: [b ? `${b < 0 ? 'Add ' + -b + ' to' : 'Subtract ' + b + ' from'} both sides: −${a}x ${op} ${neg(c - b)}.` : `There is no constant to move: −${a}x ${op} ${neg(c)}.`,
        `Divide both sides by −${a}. Dividing (or multiplying) by a NEGATIVE number reverses the inequality sign: ${op} becomes ${flip}.`,
        `x ${flip} ${neg(c - b)} ÷ (−${a}) = ${neg(q)}. Test a value: try a number on the side the solution says and substitute it into the original inequality.`] };
  });
  add7('MA.7.AR.2.1', (r) => {
    const card = 5 * r.int(10, 20), each = r.pick([850, 950, 1150, 1250, 1375, 725]) / 100, keep = r.int(5, 15), maxv = (card - keep) / each, ans = Math.floor(maxv + 1e-9); const who = nm(r);
    return { type: 'num', answer: ans, prompt: `${who} has a $${card} gift card. Each movie ticket costs $${each.toFixed(2)}. ${who} wants at least $${keep} left on the card for snacks. Write and solve ${card} − ${each.toFixed(2)}t ≥ ${keep}. What is the greatest number of tickets ${who} can buy?`,
      reteach: [`Subtract ${card} from both sides: −${each.toFixed(2)}t ≥ ${neg(keep - card)}.`, `Divide by −${each.toFixed(2)} and FLIP the sign: t ≤ ${neg(keep - card)} ÷ (−${each.toFixed(2)}) ≈ ${trim(Math.round(maxv * 100) / 100)}.`,
        `Tickets must be whole numbers, so t can be at most ${ans}. Check: ${card} − ${each.toFixed(2)} × ${ans} = ${(card - each * ans).toFixed(2)} (at least ${keep}) ✓, but ${ans + 1} tickets would leave ${(card - each * (ans + 1)).toFixed(2)}.`, `Answer: ${ans} tickets.`] };
  });
  // Multi-step percent: markup then markdown; percent error; successive change.
  add7('MA.7.AR.3.1', (r) => {
    const C = 20 * r.int(1, 6), up = r.pick([25, 40, 50, 60, 75]), off = r.pick([10, 20, 25, 30]); const retail = C * (100 + up), sale = retail * (100 - off) / 100; // cents
    return { type: 'num', answer: c2(sale), tol: 0.005, prompt: `A store buys a skateboard for $${C}.00 and marks the price up ${up}%. Later, the skateboard goes on sale for ${off}% off the marked-up price. What is the sale price?`,
      reteach: [`Step 1, markup: ${up}% of $${C} = ${up / 100} × ${C} = $${c2(C * up)}. Marked-up price: $${C}.00 + $${c2(C * up)} = $${c2(retail)}. (Shortcut: ${C} × ${trim(1 + up / 100)}.)`,
        `Step 2, markdown: ${off}% of $${c2(retail)} = $${c2(retail * off / 100)}.`, `Sale price: $${c2(retail)} − $${c2(retail * off / 100)} = $${c2(sale)}. (Shortcut: ${c2(retail)} × ${trim(1 - off / 100)}.)`,
        `Notice the sale price is not just ${up}% − ${off}%, because the second percent is taken of a different amount. Answer: $${c2(sale)}.`] };
  });
  add7('MA.7.AR.3.1', (r) => {
    const A = r.pick([40, 50, 80, 125, 200, 250, 400]), errs = [2, 4, 5, 6, 8, 10, 12, 15, 20].filter((p) => (A * p) % 100 === 0), p = r.pick(errs.length ? errs : [10]), E = A + (A * p / 100) * r.pick([1, -1]); const who = nm(r);
    return { type: 'num', answer: p, prompt: `${who} estimated that a jar holds ${E} jelly beans. The actual number was ${A}. What is the percent error of ${who}'s estimate? (Type just the number.)`,
      reteach: [`Percent error = |estimate − actual| ÷ actual × 100.`, `|${E} − ${A}| = ${Math.abs(E - A)}.`, `${Math.abs(E - A)} ÷ ${A} = ${trim(Math.abs(E - A) / A)}, and × 100 = ${p}.`, `Answer: ${p}% error.`] };
  });
  add7('MA.7.AR.3.1', (r) => {
    const p = r.pick([10, 20, 25, 30, 40, 50]), q = r.pick([10, 20, 25, 30, 40, 50]), net = (100 + p) * (100 - q) / 100 - 100; const P = 40 * r.int(1, 5);
    const after = P * (100 + p) / 100, fin = after * (100 - q) / 100;
    return { type: 'num', answer: trim(net), prompt: `A video game's price of $${P} goes UP ${p}%, and then the new price goes DOWN ${q}%. What is the overall percent change from the original price? (Use a negative number for a decrease.)`,
      reteach: [`Up ${p}%: $${P} × ${trim(1 + p / 100)} = $${trim(after)}.`, `Down ${q}%: $${trim(after)} × ${trim(1 - q / 100)} = $${trim(fin)}.`,
        `Percent change = (new − original) ÷ original × 100 = (${trim(fin)} − ${P}) ÷ ${P} × 100 = ${trim(net).replace('-', '−')}.`, `Answer: ${trim(net).replace('-', '−')}% (${net < 0 ? 'a decrease' : net > 0 ? 'an increase' : 'no change'}).`] };
  });
  // Unit rates with complex fractions, then use the rate.
  add7('MA.7.AR.3.2', (r) => {
    const dist = r.pick([frac(2, 3), frac(3, 4), frac(5, 6), frac(3, 8), frac(5, 4), frac(7, 8)]), time = r.pick([frac(1, 4), frac(1, 6), frac(1, 3), frac(2, 5), frac(3, 10)]);
    const rate = fdiv(dist, time), T = r.pick([frac(3, 2), frac(5, 2), frac(9, 4), frac(2, 1), frac(4, 3)]), far = fmul(rate, T); const who = nm(r);
    return { type: 'num', answer: far, prompt: `${who} bikes ${fi(dist)} mile every ${fi(time)} hour. At this rate, how many miles will ${who} bike in ${fx(T)} hours? (fraction or mixed number)`,
      reteach: [`Step 1, unit rate (miles per 1 hour): a complex fraction (${fi(dist)}) ÷ (${fi(time)}).`, `Divide by multiplying by the reciprocal: ${fi(dist)} × ${time.d}/${time.n} = ${fx(rate)} miles per hour.`,
        `Step 2: distance = rate × time = ${fimp(rate)} × ${fimp(T)} = ${fx(far)}.`, `Answer: ${fx(far)} miles.`] };
  });
  add7('MA.7.AR.3.2', (r) => {
    const cups = r.pick([frac(3, 4), frac(2, 3), frac(1, 2), frac(5, 6), frac(3, 2)]), lbs = r.pick([frac(1, 3), frac(2, 5), frac(3, 8), frac(1, 4), frac(5, 8)]); const rate = fdiv(cups, lbs);
    return { type: 'num', answer: rate, prompt: `A trail-mix recipe uses ${fx(cups)} cup of raisins for every ${fi(lbs)} pound of peanuts. How many cups of raisins are used per 1 pound of peanuts? (fraction or mixed number)`,
      reteach: [`"Cups per pound" means cups ÷ pounds: (${fx(cups)}) ÷ (${fi(lbs)}).`, `Multiply by the reciprocal of ${fi(lbs)}: ${fimp(cups)} × ${lbs.d}/${lbs.n} = ${cups.n * lbs.d}/${cups.d * lbs.n}.`,
        `Simplify: ${fx(rate)}.`, `Answer: ${fx(rate)} cups per pound.`] };
  });
  // Compound probability (independent events).
  add7('MA.7.DP.2.3', (r) => {
    const k = r.pick([3, 4, 5, 6, 8]), want = r.pick([['an even number', 3], ['a number greater than 4', 2], ['a 1 or a 2', 2], ['a prime number (2, 3 or 5)', 3]]);
    const ans = fmul(frac(1, k), frac(want[1], 6));
    return { type: 'num', answer: ans, prompt: `A spinner has ${k} equal sections, and exactly one section is red. You spin the spinner AND roll a fair number cube (1–6). What is the probability of landing on red AND rolling ${want[0]}? Write a fraction in simplest form.`,
      reteach: [`The two events are independent (one does not change the other). The sample space has ${k} × 6 = ${6 * k} equally likely outcomes.`,
        `P(red) = 1/${k}. P(${want[0]}) = ${want[1]}/6.`, `Multiply: 1/${k} × ${want[1]}/6 = ${want[1]}/${6 * k}. (Or count: ${want[1]} favorable outcomes out of ${6 * k}.)`,
        `Simplify: ${fi(ans)}. Answer: ${fi(ans)}.`] };
  });
  add7('MA.7.DP.2.3', (r) => {
    const R = r.int(2, 6), B = r.int(2, 6), Gn = r.int(1, 5), T = R + B + Gn, ans = fmul(frac(R, T), frac(B, T));
    return { type: 'num', answer: ans, prompt: `A bag has ${R} red, ${B} blue and ${Gn} green marbles. You pick one marble, put it BACK, and pick again. What is the probability that the first is red and the second is blue? Write a fraction in simplest form.`,
      reteach: [`There are ${R} + ${B} + ${Gn} = ${T} marbles. Because the marble goes back, the bag is the same for both picks.`, `P(red) = ${R}/${T}. P(blue) = ${B}/${T}.`,
        `Multiply: ${R}/${T} × ${B}/${T} = ${R * B}/${T * T}.`, `Simplify: ${fi(ans)}. Answer: ${fi(ans)}.`] };
  });
  // Sample space of a multi-part choice.
  add7('MA.7.DP.2.1', (r) => {
    const s = r.int(2, 5), d = r.int(2, 4), t = r.int(2, 4);
    return { type: 'num', answer: s * d * t, prompt: `A lunch special lets you choose 1 of ${s} sandwiches, 1 of ${d} drinks and 1 of ${t} sides. How many different lunch combinations are in the sample space?`,
      reteach: [`Make a tree diagram: each sandwich branches into ${d} drinks, and each of those branches into ${t} sides.`, `Sandwich-drink pairs: ${s} × ${d} = ${s * d}.`, `Each pair has ${t} sides: ${s * d} × ${t} = ${s * d * t}.`, `Answer: ${s * d * t} combinations.`] };
  });
  // Multi-step rational-number context.
  add7('MA.7.NSO.2.3', (r) => {
    const start = -(r.int(3, 12) * 10 + 5), rate = r.pick([frac(5, 2), frac(15, 4), frac(10, 3), frac(9, 2)]), t = rate.d * r.int(2, 5), rise = fmul(rate, frac(t, 1)), drop = r.int(6, 25), end = fsub(fadd(frac(start, 1), rise), frac(drop, 1));
    return { type: 'num', answer: end, prompt: `A submarine is at ${neg(start)} m (below sea level). It rises at ${fx(rate)} m per minute for ${t} minutes, then dives ${drop} m. What is its final elevation in meters? (fraction, mixed number or decimal)`,
      reteach: [`Rising adds: ${fx(rate)} × ${t} = ${fx(rise)} m.`, `${neg(start)} + ${fx(rise)} = ${fx(fadd(frac(start, 1), rise))}.`, `Diving subtracts: ${fx(fadd(frac(start, 1), rise))} − ${drop} = ${fx(end)}.`, `Answer: ${fx(end)} m${end.d === 1 ? '' : ' (' + trim(end.n / end.d).replace('-', '−') + ')'}.`], accept: [trim(end.n / end.d)] };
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
})();
