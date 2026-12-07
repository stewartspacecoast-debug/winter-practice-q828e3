#!/usr/bin/env node
/* tools/audit.js - builds every worksheet and sanity-checks the content.
   Usage: node tools/audit.js            (from the project folder)
   Checks: standard codes exist, answers self-grade, MC answer present in choices, reteach steps exist,
           no duplicate questions in a day, per-subject counts, share of questions from HIGH standards. */
const vm = require('vm'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
['util', 'gen-math', 'bank-helpers', 'bank-science', 'bank-ss', 'bank-ela', 'engine'].forEach((f) => vm.runInThisContext(fs.readFileSync(path.join(root, 'js', f + '.js'), 'utf8'), { filename: f }));
const W = globalThis.WW; const rd = (f) => JSON.parse(fs.readFileSync(path.join(root, 'data', f), 'utf8'));
const config = rd('config.json'), weights = rd('weights.json'), standards = rd('standards.json');
const eng = W.createEngine(config, weights, standards);
let problems = 0; const bad = (m) => { problems++; console.log('PROBLEM:', m); };
let totalQ = 0; const perSubj = {}; const codeCount = {}; const dupAcross = {};
for (const ws of Object.values(eng.worksheets)) {
  const seen = new Set(); perSubj[ws.subject] = perSubj[ws.subject] || { sheets: 0, q: 0, high: 0 };
  perSubj[ws.subject].sheets++;
  if (ws.items.length < 8 || ws.items.length > 10) bad(`${ws.key} has ${ws.items.length} questions`);
  for (const it of ws.items) {
    totalQ++; perSubj[ws.subject].q++;
    if (!standards[it.code]) bad(`unknown standard ${it.code} in ${ws.key}`);
    else if (standards[it.code].subject !== ws.subject) bad(`standard ${it.code} subject mismatch`);
    if (eng.weightOf(it.code) >= (weights.subjects[ws.subject].highThreshold || 3)) perSubj[ws.subject].high++;
    codeCount[it.code] = (codeCount[it.code] || 0) + 1;
    if (!it.reteach || !it.reteach.length) bad(`no reteach: ${it.id}`);
    if (it.type === 'mc' && !it.choices.includes(it.answer)) bad(`answer not in choices: ${it.id}`);
    if (it.type === 'mc' && new Set(it.choices).size !== it.choices.length) bad(`duplicate choices: ${it.id}`);
    const resp = it.type === 'mc' || it.type === 'short' ? it.answer : it.type === 'num' ? (typeof it.answer === 'object' ? W.fstr(it.answer) : String(it.answer)) : it.type === 'pair' ? '(' + it.answer.join(',') + ')' : it.answer.join(', ');
    if (!W.grade(it, resp).ok) bad(`self-grade fail: ${it.id}`);
    if (seen.has(it.prompt + (it.stim || ''))) bad(`duplicate in ${ws.key}: ${it.prompt.slice(0, 50)}`);
    seen.add(it.prompt + (it.stim || ''));
    if (ws.subject !== 'math') { const k = it.id; dupAcross[k] = (dupAcross[k] || 0) + 1; }
  }
}
const repeats = Object.values(dupAcross).filter((n) => n > 1).length;
console.log('Days:', eng.days.length, eng.days[0], '->', eng.days[eng.days.length - 1]);
console.log('Worksheets:', Object.keys(eng.worksheets).length, ' Questions:', totalQ);
for (const [s, v] of Object.entries(perSubj)) console.log(`  ${s.padEnd(8)} sheets=${v.sheets} questions=${v.q} avg/sheet=${(v.q / v.sheets).toFixed(1)} from-high-weight standards=${(100 * v.high / v.q).toFixed(0)}%`);
console.log('Bank items reused (science/ss/ela, same item shown on >1 day):', repeats, JSON.stringify(Object.fromEntries(Object.entries(eng.stats).map(([k, v]) => [k, v.reused]))));
const noCover = Object.keys(standards).filter((c) => !codeCount[c]); console.log('Standards never used:', noCover.length ? noCover.join(', ') : 'none');
const bankSizes = { science: W.banks.science.length, ss: W.banks.ss.length, ela_sets: W.banks.ela.sets.length, ela_set_qs: W.banks.ela.sets.reduce((a, s) => a + s.qs.length, 0), ela_items: W.banks.ela.items.length, math_standards: Object.keys(W.mathGens).length, math_generators: Object.values(W.mathGens).reduce((a, l) => a + l.length, 0) };
console.log('Bank sizes:', JSON.stringify(bankSizes));
console.log(problems ? `\n${problems} problem(s)` : '\nAudit OK: 0 problems');
process.exit(problems ? 1 : 0);
