// End-to-end test: drives the real UI in headless Chrome, answers every question of all 60 worksheets (with deliberate misses -> reteach -> retry).
// Needs: a local server on :8765 (python3 -m http.server 8765) and 'npm i puppeteer-core' somewhere on NODE_PATH. Not required to run the site.
const puppeteer = require('puppeteer-core');
(async () => {
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--headless=new'] });
  const p = await b.newPage(); await p.setViewport({ width: 1100, height: 900 });
  const errs = []; p.on('pageerror', (e) => errs.push('pageerror ' + e.message)); p.on('console', (m) => { if (m.type() === 'error' && !/404/.test(m.text())) errs.push('console ' + m.text()); });
  const base = 'http://127.0.0.1:8765/?unlock=all';
  await p.goto(base + '#/', { waitUntil: 'networkidle0' }); await p.evaluate(() => localStorage.clear());
  const keys = await p.evaluate(() => Object.keys(WW_ENGINE.worksheets));
  let sheets = 0, qs = 0, wrongTested = 0, retried = 0, fails = [];
  for (const key of keys) {
    const [date, sid] = key.split('|');
    await p.goto(base + `#/ws/${date}/${sid}`); await p.reload({ waitUntil: 'networkidle0' });
    const n = await p.$$eval('.q', (e) => e.length);
    for (let i = 0; i < n; i++) {
      const info = await p.evaluate((key, i) => {
        const P = JSON.parse(localStorage.getItem('ww:v1')).progress[key]; const slot = P.slots[i]; const base = WW_ENGINE.worksheets[key].items[i];
        const it = slot.variant ? WW_ENGINE.regenMath(base, slot.variant) : base;
        const ans = it.type === 'num' ? (typeof it.answer === 'object' ? WW.fstr(it.answer) : String(it.answer)) : it.type === 'pair' ? '(' + it.answer.join(', ') + ')' : it.type === 'numlist' ? it.answer.join(', ') : it.answer;
        return { type: it.type, ans, choices: it.choices, wrongAns: it.type === 'mc' ? it.choices.find((c) => c !== it.answer) : '999999' };
      }, key, i);
      const answer = async (txt) => {
        if (info.type === 'mc') { const idx = info.choices.indexOf(txt); await p.click(`#q${i} [data-choice="${idx}"]`); }
        else { await p.click(`#in${i}`, { clickCount: 3 }); await p.type(`#in${i}`, txt); }
        await p.click(`#q${i} [data-act=check]`);
      };
      if (i === 1 || (i === 4 && sid === 'math')) { // deliberately miss, see reteach, retry, then answer right
        await answer(info.wrongAns); wrongTested++;
        const ok = await p.$(`#q${i} .reteach li`); if (!ok) fails.push(`${key} q${i}: no reteach after wrong`);
        await p.click(`#q${i} [data-act=retry]`); retried++;
        const info2 = await p.evaluate((key, i) => { const P = JSON.parse(localStorage.getItem('ww:v1')).progress[key]; const slot = P.slots[i]; const base = WW_ENGINE.worksheets[key].items[i]; const it = slot.variant ? WW_ENGINE.regenMath(base, slot.variant) : base; return { type: it.type, ans: it.type === 'num' ? (typeof it.answer === 'object' ? WW.fstr(it.answer) : String(it.answer)) : it.type === 'pair' ? '(' + it.answer.join(', ') + ')' : it.type === 'numlist' ? it.answer.join(', ') : it.answer, choices: it.choices }; }, key, i);
        Object.assign(info, info2);
      }
      await answer(info.ans);
      const good = await p.$(`#q${i} .fb.ok`); if (!good) fails.push(`${key} q${i}: not marked correct (${info.ans})`);
      qs++;
    }
    await p.click('#finish'); await new Promise((r) => setTimeout(r, 50));
    const big = await p.$eval('.result .big', (e) => e.textContent); sheets++;
    if (sheets <= 4) console.log(key, 'score', big);
  }
  console.log({ sheets, qs, wrongTested, retried, fails: fails.slice(0, 10), nfails: fails.length });
  // persistence + parent view
  await p.goto(base + '#/parent'); await p.reload({ waitUntil: 'networkidle0' });
  console.log('parent h1:', await p.$eval('h1', (e) => e.textContent), '| stat cards:', await p.$$eval('.stat', (e) => e.map((x) => x.querySelector('b:nth-of-type(2)') ? x.innerText.split('\n').slice(0, 3).join(' ') : x.innerText.slice(0, 40))));
  await p.screenshot({ path: '/tmp/e2e-parent.png', fullPage: false });
  console.log('JS errors:', errs.slice(0, 5));
  await b.close();
})();
