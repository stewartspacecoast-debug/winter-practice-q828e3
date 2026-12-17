#!/usr/bin/env node
/* tools/audit.js - builds every worksheet for every student and sanity-checks the content.
   Usage: node tools/audit.js            (from the project folder)
          node tools/audit.js keira      (one student only)
   Checks: standard codes exist, answers self-grade, MC answer present in choices, reteach steps exist,
           no duplicate questions in a day, per-subject counts, share of questions from HIGH standards,
           and that every math question's "new one like it" retry also self-grades. */
const vm = require('vm'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
['util', 'gen-math', 'bank-helpers', 'bank-science', 'bank-ss', 'bank-ela', 'gen-math7', 'gen-math-fast', 'bank7-science', 'bank7-civics', 'bank7-ela', 'engine']
  .forEach((f) => vm.runInThisContext(fs.readFileSync(path.join(root, 'js', f + '.js'), 'utf8'), { filename: f }));
const W = globalThis.WW; const rd = (f) => JSON.parse(fs.readFileSync(path.join(root, 'data', f), 'utf8'));
const config = rd('config.json');
const only = process.argv[2];
let problems = 0;
const respFor = (it) => (it.type === 'mc' || it.type === 'short' ? it.answer : it.type === 'num' ? (typeof it.answer === 'object' ? W.fstr(it.answer) : String(it.answer)) : it.type === 'pair' ? '(' + it.answer.join(',') + ')' : it.answer.join(', '));

for (const student of config.students) {
  if (only && student.key !== only) continue;
  const weights = rd(student.weights), standards = rd(student.standards);
  const eng = W.createStudentEngine(config, student, weights, standards);
  const content = W.contentFor(student.content);
  let sp = 0; const bad = (m) => { sp++; problems++; console.log(`PROBLEM [${student.key}]:`, m); };
  let totalQ = 0; const perSubj = {}; const codeCount = {}; const dupAcross = {};
  console.log(`\n===== ${student.name} (grade ${student.grade}, content ${student.content}, seed ${student.seed}) =====`);
  for (const ws of Object.values(eng.worksheets)) {
    const seen = new Set(); perSubj[ws.subject] = perSubj[ws.subject] || { sheets: 0, q: 0, high: 0 };
    perSubj[ws.subject].sheets++;
    const want = (weights.subjects[ws.subject] || {}).questions;
    if (want && ws.items.length !== want) bad(`${ws.key} has ${ws.items.length} questions (expected ${want})`);
    for (const it of ws.items) {
      totalQ++; perSubj[ws.subject].q++;
      if (!standards[it.code]) bad(`unknown standard ${it.code} in ${ws.key}`);
      else if (standards[it.code].subject !== ws.subject) bad(`standard ${it.code} subject mismatch`);
      if (eng.weightOf(it.code) >= (weights.subjects[ws.subject].highThreshold || 3)) perSubj[ws.subject].high++;
      codeCount[it.code] = (codeCount[it.code] || 0) + 1;
      if (!it.reteach || !it.reteach.length) bad(`no reteach: ${it.id}`);
      if (it.type === 'mc' && !it.choices.includes(it.answer)) bad(`answer not in choices: ${it.id}`);
      if (it.type === 'mc' && new Set(it.choices).size !== it.choices.length) bad(`duplicate choices: ${it.id}`);
      if (!W.grade(it, respFor(it)).ok) bad(`self-grade fail: ${it.id}`);
      if (/NaN|undefined|Infinity/.test(it.prompt + JSON.stringify(it.reteach) + respFor(it))) bad(`NaN/undefined text: ${it.id}`);
      if (seen.has(it.prompt + (it.stim || ''))) bad(`duplicate in ${ws.key}: ${it.prompt.slice(0, 50)}`);
      seen.add(it.prompt + (it.stim || ''));
      if (ws.subject === 'math') { // retry ("new one like it") must also be valid
        for (let k = 1; k <= 2; k++) { const r2 = eng.regenMath(it, k); if (!W.grade(r2, respFor(r2)).ok || r2.code !== it.code) bad(`retry ${k} failed for ${it.id}`); }
      } else { dupAcross[it.id] = (dupAcross[it.id] || 0) + 1; }
    }
  }
  const repeats = Object.values(dupAcross).filter((n) => n > 1).length;
  console.log('Days:', eng.days.length, eng.days[0], '->', eng.days[eng.days.length - 1]);
  console.log('Worksheets:', Object.keys(eng.worksheets).length, ' Questions:', totalQ);
  for (const [s, v] of Object.entries(perSubj)) console.log(`  ${s.padEnd(8)} sheets=${v.sheets} questions=${v.q} avg/sheet=${(v.q / v.sheets).toFixed(1)} from-high-weight standards=${(100 * v.high / v.q).toFixed(0)}%`);
  console.log('Bank items reused (science/ss/ela, same item shown on >1 day):', repeats, JSON.stringify(Object.fromEntries(Object.entries(eng.stats).map(([k, v]) => [k, v.reused]))));
  const noCover = Object.keys(standards).filter((c) => !codeCount[c]); console.log('Standards never used:', noCover.length ? noCover.join(', ') : 'none');
  const B = content.banks, G = content.mathGens;
  const bankSizes = { science: B.science.length, ss: B.ss.length, ela_sets: B.ela.sets.length, ela_set_qs: B.ela.sets.reduce((a, s) => a + s.qs.length, 0), ela_items: B.ela.items.length, math_standards: Object.keys(G).length, math_generators: Object.values(G).reduce((a, l) => a + l.length, 0) };
  console.log('Bank sizes:', JSON.stringify(bankSizes));
  // distinct-item check across banks (same prompt+answer+stim should not appear twice)
  const keyOf = (i) => i.prompt + '|' + i.answer + '|' + (i.stim || '');
  for (const [nm, list] of [['science', B.science], ['ss', B.ss], ['ela_items', B.ela.items]]) { const ks = list.map(keyOf); if (new Set(ks).size !== ks.length) bad(`duplicate items inside ${nm} bank`); }
  console.log(sp ? `${student.name}: ${sp} problem(s)` : `${student.name}: 0 problems`);
}
console.log(problems ? `\n${problems} problem(s)` : '\nAudit OK: 0 problems');
process.exit(problems ? 1 : 0);
