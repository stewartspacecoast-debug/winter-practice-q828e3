// End-to-end test (local demo mode): drives the real UI in headless Chrome.
//   Ethan and Keira each sign in, answer right and wrong (reteach + "new one like it" retry + "Try again"),
//   finish worksheets; then the Parent signs in and checks both kids on one dashboard (tabs, preview, export, reset).
// Forces local demo mode by serving an empty data/supabase-config.json, so no live Supabase project is touched.
// The parent PIN is NOT used: the test serves its own throwaway PIN hash in place of data/parent-gate.json.
// Needs: python3 -m http.server 8765 --bind 127.0.0.1 (from the project folder) and puppeteer-core on NODE_PATH.
// Also checks: long numbered ELA passages, non-math reteaches that teach without revealing the answer, reshuffled retries.
// Usage: node tools/e2e-multi.js [--shots screens]
const puppeteer = require('puppeteer-core'); const crypto = require('crypto'); const path = require('path'); const fs = require('fs');
const BASE = 'http://127.0.0.1:8765/';
const shotsDir = process.argv.includes('--shots') ? process.argv[process.argv.indexOf('--shots') + 1] : null;
const TEST_PIN = String(100000 + crypto.randomInt(899999)); const salt = crypto.randomBytes(16);
const gate = { algo: 'SHA-256', salt: salt.toString('hex'), hash: crypto.createHash('sha256').update(Buffer.concat([salt, Buffer.from(TEST_PIN)])).digest('hex'), note: 'test-only' };
let fails = []; const check = (c, m) => { console.log((c ? '  ok   ' : '  FAIL ') + m); if (!c) fails.push(m); };

(async () => {
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--headless=new'] });
  const p = await b.newPage(); await p.setViewport({ width: 1180, height: 900 });
  const errs = []; p.on('pageerror', (e) => errs.push('pageerror ' + e.message)); p.on('console', (m) => { if (m.type() === 'error') errs.push('console ' + m.text()); });
  await p.setRequestInterception(true);
  p.on('request', (r) => (r.url().includes('/data/supabase-config.json') ? r.respond({ status: 200, contentType: 'application/json', body: '{"url":"","anonKey":""}' })
    : r.url().endsWith('/data/parent-gate.json') ? r.respond({ status: 200, contentType: 'application/json', body: JSON.stringify(gate) }) : r.continue()));
  p.on('dialog', (d) => d.accept());
  const shot = async (name) => { if (shotsDir) { fs.mkdirSync(shotsDir, { recursive: true }); await p.screenshot({ path: path.join(shotsDir, name), fullPage: false }); } };
  const go = async (hash, q = '?today=2026-12-23') => { await p.goto(BASE + q + hash, { waitUntil: 'networkidle0' }); };
  const waitText = (t) => p.waitForFunction((t) => document.body.innerText.includes(t), { timeout: 8000 }, t);

  // ---------- login screen ----------
  await go('#/'); await p.evaluate(() => { localStorage.clear(); sessionStorage.clear(); }); await go('#/');
  const tiles = await p.$$eval('.tile b', (e) => e.map((x) => x.textContent));
  check(JSON.stringify(tiles) === '["Ethan","Keira","Parent"]', 'login screen shows Ethan, Keira, Parent tiles: ' + tiles.join(', '));
  check(await p.$eval('body', (b) => b.innerText.includes('Demo mode')), 'demo-mode banner shown when supabase-config.json is empty');
  await shot('01-login.png');

  async function studentRun(user, expectGrade, codePrefix, shotName) {
    console.log(`\n${user}:`);
    await go('#/login'); await p.click(`.tile[data-user="${user}"]`); await p.waitForSelector('#loginForm');
    await p.click('#signInBtn'); await p.waitForSelector('.subjects');
    const hello = await p.$eval('h1', (h) => h.textContent);
    check(hello.toLowerCase().includes(user), `${user} home greets them ("${hello.trim()}")`);
    check(await p.$eval('body', (b, g) => b.innerText.includes('grade ' + g), expectGrade), `${user} home shows grade ${expectGrade}`);
    check(await p.evaluate(() => !!document.querySelector('#signOut')), 'Sign out button present');
    const lockedDays = await p.$$eval('.day.locked', (el) => el.length);
    const totalDays = await p.$$eval('.day', (el) => el.length);
    check(totalDays === 17 && lockedDays === 0, `${user}: all ${totalDays} days are unlocked (0 locked)`);
    await p.click('.day[href="#/day/2027-01-04"]'); await p.waitForFunction(() => document.body.innerText.includes('Day 17 of 17'));
    await p.click('.subj[href="#/ws/2027-01-04/math"]'); await p.waitForSelector('.q');
    const futQs = await p.$$eval('.q', (q) => q.length);
    check(futQs === 10, `${user}: future day 2027-01-04 math worksheet is unlocked and playable (${futQs} questions)`);
    // student cannot open the parent dashboard
    await p.evaluate(() => { location.hash = '#/parent'; }); await new Promise((r) => setTimeout(r, 300));
    check(await p.evaluate(() => !document.body.innerText.includes('Parent Dashboard')), `${user} is redirected away from #/parent`);
    const ans = (key, i) => p.evaluate((key, i, user) => {
      const P = JSON.parse(localStorage.getItem('ww:v2:' + user)).progress[key]; const slot = P.slots[i]; const base = WW_ENGINE.worksheets[key].items[i];
      const it = slot.variant ? WW_ENGINE.regenMath(base, slot.variant) : (slot.swapId && WW_ENGINE.bankItemById ? WW_ENGINE.bankItemById(base.subject, slot.swapId) || base : base);
      const a = it.type === 'num' ? (typeof it.answer === 'object' ? WW.fstr(it.answer) : String(it.answer)) : it.type === 'pair' ? '(' + it.answer.join(', ') + ')' : it.type === 'numlist' ? it.answer.join(', ') : it.answer;
      return { type: it.type, ans: a, code: it.code, prompt: it.prompt, choices: it.choices, wrongAns: it.type === 'mc' ? it.choices.find((c) => c !== it.answer) : '-98765', svg: !!it.reteachSvg };
    }, key, i, user);
    let answered = 0;
    for (const [date, sid] of [['2026-12-21', 'math'], ['2026-12-21', 'ss'], ['2026-12-21', 'ela'], ['2026-12-22', 'science']]) {
      const key = date + '|' + sid; await go(`#/ws/${date}/${sid}`); await p.waitForSelector('.q');
      const n = await p.$$eval('.q', (e) => e.length);
      // math: miss the first two questions that come with a picture reteach (fallback Q2/Q4), so the visual is exercised
      let miss = [1, 3];
      if (sid === 'math') { const withSvg = []; for (let j = 0; j < n; j++) if ((await ans(key, j)).svg) withSvg.push(j); if (withSvg.length >= 2) miss = withSvg.slice(0, 2); check(withSvg.length >= 2, `math sheet has items with picture reteaches (${withSvg.length} of ${n})`); }
      if (sid === 'math') {
        const fsOk = await p.$eval('details.formula-sheet', (el) => {
          el.open = true;
          const txt = el.innerText;
          return { summary: (el.querySelector('summary') || {}).textContent || '', groups: el.querySelectorAll('.fs-group').length, bad: /NaN|undefined/.test(txt) };
        });
        check(fsOk.summary.includes('Grade ' + expectGrade) && fsOk.groups >= 4 && !fsOk.bad, `math sheet has collapsible Grade ${expectGrade} FAST Formula Sheet (${fsOk.groups} sections)`);
        const fBoxes = await p.$$eval('.formula-box', (els) => ({ n: els.length, bad: els.some((e) => /NaN|undefined/.test(e.textContent)) }));
        check(fBoxes.n >= 1 && !fBoxes.bad, `math sheet shows on-question formula boxes (${fBoxes.n} on this sheet, no NaN/undefined)`);
        // verify coordinate grid promptSvg across all math days for this student
        const gridInfo = await p.evaluate(() => {
          const eng = window.WW_ENGINE;
          let count = 0, bad = 0;
          for (const d of eng.days) {
            const ws = eng.worksheets[d + '|math'];
            for (const it of ws.items) {
              if (it.promptSvg) { count++; if (/NaN|undefined/.test(it.promptSvg) || !/<svg/.test(it.promptSvg)) bad++; }
            }
          }
          const domGrid = eng.days.find((d) => eng.worksheets[d + '|math'].items.some((it) => it.promptSvg));
          return { count, bad, domGrid };
        });
        check(gridInfo.count >= 1 && gridInfo.bad === 0, `${user} math worksheets include clean coordinate-grid promptSvg visuals (${gridInfo.count} items across 17 days, 0 bad)`);
        if (gridInfo.domGrid) {
          await go(`#/ws/${gridInfo.domGrid}/math`); await p.waitForSelector('.psvg-wrap svg.prompt-svg');
          const gDom = await p.$eval('.psvg-wrap svg.prompt-svg', (s) => { const r = s.getBoundingClientRect(); return { w: r.width, h: r.height, texts: s.querySelectorAll('text').length, bad: /NaN|undefined/.test(s.outerHTML) }; });
          check(gDom.w > 100 && gDom.h > 100 && gDom.texts >= 10 && !gDom.bad, `coordinate grid promptSvg renders cleanly in DOM (${Math.round(gDom.w)}x${Math.round(gDom.h)}px, ${gDom.texts} labels, no NaN/undefined)`);
          await go(`#/ws/${date}/${sid}`); await p.waitForSelector('.q');
        }
      }
      for (let i = 0; i < n; i++) {
        let info = await ans(key, i);
        if (i === 0 && sid === 'ela') {
          const pz = await p.$eval('.passage', (x) => ({ words: x.innerText.replace(/^\d+\s*$/gm, '').split(/\s+/).filter(Boolean).length, nums: x.querySelectorAll('.pnum').length, paras: x.querySelectorAll('p').length }));
          const minW = expectGrade === 5 ? 380 : 500;
          check(pz.words >= minW && pz.nums >= 4, `ela passage is long and numbered (${pz.words} words, ${pz.nums} numbered paragraphs; need >= ${minW} words, >= 4 numbers)`);
        }
        if (i === 0) { const pfx = codePrefix[sid]; const ok = pfx instanceof RegExp ? pfx.test(info.code) : info.code.startsWith(pfx); check(ok, `${sid} Q1 uses ${pfx} standard (${info.code})`); }
        const answer = async (txt) => {
          if (info.type === 'mc') { // click by displayed text, because choices can be reshuffled on retry
            const shown = await p.$$eval(`#q${i} .choice span:not(.l)`, (e) => e.map((x) => x.textContent));
            const ci = shown.findIndex((t) => t.trim() === String(txt).replace(/\*\*/g, '').trim());
            if (ci < 0) throw new Error(`choice "${txt}" not displayed: ${shown.join(' | ')}`);
            await p.click(`#q${i} [data-choice="${ci}"]`); }
          else { await p.click(`#in${i}`, { clickCount: 3 }); await p.type(`#in${i}`, txt); }
          await p.click(`#q${i} [data-act=check]`);
        };
        if (miss.includes(i)) {
          await answer(info.wrongAns);
          if (sid === 'math') {
            check(!!(await p.$(`#q${i} .reteach li`)), `math Q${i + 1}: wrong answer shows step-by-step worked example`);
            if (info.svg) {
              const v = await p.$eval(`#q${i} .reteach`, (x) => { const svgs = [...x.querySelectorAll('.rsvg-wrap svg')]; const b = svgs.map((s) => s.getBoundingClientRect()); return { n: svgs.length, texts: svgs.reduce((a, s) => a + s.querySelectorAll('text').length, 0), bad: /NaN|undefined/.test(svgs.map((s) => s.outerHTML).join('')), w: Math.min(...b.map((r) => r.width)), h: Math.min(...b.map((r) => r.height)), fit: b.every((r) => r.right <= x.getBoundingClientRect().right + 1) }; });
              check(v.n >= 1 && v.texts > 0 && !v.bad && v.w > 50 && v.h > 30 && v.fit, `math Q${i + 1}: picture reteach (SVG) renders in the reteach panel (${v.n} svg, ${v.texts} labels, ${Math.round(v.w)}x${Math.round(v.h)}px, no NaN/undefined, fits panel)`);
            }
          }
          else {
            const rt = await p.$eval(`#q${i} .reteach.lesson`, (x) => ({ txt: [...x.querySelectorAll('p:not(.retryhint)')].map((e) => e.textContent).join(' '), hint: (x.querySelector('.retryhint') || {}).textContent || '', fb: (x.closest('.q').querySelector('.fb') || {}).textContent || '' }));
            const norm = (t) => ' ' + String(t).toLowerCase().replace(/[^a-z0-9% ]+/g, ' ').replace(/\s+/g, ' ').trim() + ' ';
            const na = norm(info.ans).replace(/^ (the|a|an) /, ' ');
            check(rt.txt && !(na.trim().length > 1 && norm(rt.txt).includes(na)) && !/the (correct |right )?answer is/i.test(rt.txt), `${sid} Q${i + 1}: mini-lesson reteach does NOT give away the answer`);
            check(!norm(rt.fb).includes(na) || na.trim().length < 2, `${sid} Q${i + 1}: miss feedback does not reveal the answer before retry`);
            check(/try again on your own/i.test(rt.hint) && (info.type !== 'mc' || /new order/.test(rt.hint)), `${sid} Q${i + 1}: reteach ends with "try again on your own" hint`);
          }
          const btn = await p.$eval(`#q${i} [data-act=retry]`, (x) => x.textContent);
          check(sid === 'math' ? btn === 'Try a new one like it' : btn === 'Try again', `${sid} Q${i + 1}: retry button "${btn}"`);
          if (i === miss[0] && sid === 'math' && shotName) { await p.setViewport({ width: 1180, height: 1500 }); await p.evaluate(() => window.scrollTo(0, 0)); await shot(shotName); await p.setViewport({ width: 1180, height: 900 }); }
          const orderBefore = info.type === 'mc' ? await p.$$eval(`#q${i} .choice span:not(.l)`, (e) => e.map((x) => x.textContent.trim())) : null;
          const reteachWords = await p.$$eval(`#q${i} .reteach li, #q${i} .reteach.lesson p:not(.retryhint)`, (e) => e.map((x) => x.textContent).join(' ').split(/\s+/).filter(Boolean).length);
          if (sid !== 'math') check(reteachWords >= (sid === 'ela' ? 30 : 40), `${sid} Q${i + 1}: expanded mini-lesson reteach shown (${reteachWords} words)`);
          await p.click(`#q${i} [data-act=retry]`);
          if (orderBefore && sid !== 'math') {
            const orderAfter = await p.$$eval(`#q${i} .choice span:not(.l)`, (e) => e.map((x) => x.textContent.trim()));
            const sameSet = JSON.stringify(orderBefore.slice().sort()) === JSON.stringify(orderAfter.slice().sort());
            check(sameSet && JSON.stringify(orderBefore) !== JSON.stringify(orderAfter), `${sid} Q${i + 1}: "Try again" reshuffles the choices (${orderBefore.map((t) => t.slice(0, 14)).join(' / ')}  ->  ${orderAfter.map((t) => t.slice(0, 14)).join(' / ')})`);
            // reload: the reshuffled order must persist (saved in progress)
            await go(`#/ws/${date}/${sid}`); await p.waitForSelector('.q');
            const orderReload = await p.$$eval(`#q${i} .choice span:not(.l)`, (e) => e.map((x) => x.textContent.trim()));
            check(JSON.stringify(orderReload) === JSON.stringify(orderAfter), `${sid} Q${i + 1}: reshuffled order kept after reload`);
            if (i === miss[1]) { // second miss + retry: reshuffles again and differs from the previous retry order
              await answer(info.wrongAns); await p.click(`#q${i} [data-act=retry]`);
              const order3 = await p.$$eval(`#q${i} .choice span:not(.l)`, (e) => e.map((x) => x.textContent.trim()));
              check(JSON.stringify(order3) !== JSON.stringify(orderAfter), `${sid} Q${i + 1}: second retry reshuffles again`);
            }
          }
          const info2 = await ans(key, i);
          if (sid === 'math') check(info2.prompt !== info.prompt && info2.code === info.code, `math Q${i + 1}: retry is a fresh problem on the same standard`);
          info = info2;
        }
        await answer(info.ans); answered++;
        const okNow = await p.$(`#q${i}.correct`); if (!okNow) check(false, `${key} Q${i + 1} correct answer not accepted (${info.ans})`);
      }
      await p.click('#finish'); await p.waitForSelector('.result .big');
      const score = await p.$eval('.result .big', (e) => e.textContent);
      check(score === `${n - 2} / ${n}`, `${sid} worksheet finished, first-try score ${score}`);
    }
    await go('#/'); await p.waitForSelector('#signOut'); await p.click('#signOut'); await p.waitForSelector('.tiles');
    check(true, `${user} signed out (back on login screen)`);
    return answered;
  }

  const e = await studentRun('ethan', 5, { math: 'MA.5', ss: 'SS.5', ela: 'ELA.5', science: /^SC\.[56]\./ }, null);
  const k = await studentRun('keira', 7, { math: 'MA.7', ss: 'SS.7.CG', ela: 'ELA.7', science: 'SC.7' }, '02-keira-worksheet.png');


  // ---------- focus guard (Ethan Math + Science) ----------
  console.log('\nfocus guard (ethan):');
  await go('#/login'); await p.click('.tile[data-user="ethan"]'); await p.waitForSelector('#loginForm');
  await p.click('#signInBtn'); await p.waitForSelector('.subjects');
  for (const [fDate, fSid] of [['2026-12-23', 'math'], ['2026-12-23', 'science']]) {
    const fKey = fDate + '|' + fSid;
    await go(`#/ws/${fDate}/${fSid}`); await p.waitForSelector('.q');
    // Answer Q1 correctly so it is done
    const q1Info = await p.evaluate((key) => {
      const base = WW_ENGINE.worksheets[key].items[0];
      const a = base.type === 'num' ? (typeof base.answer === 'object' ? WW.fstr(base.answer) : String(base.answer)) : base.type === 'pair' ? '(' + base.answer.join(', ') + ')' : base.type === 'numlist' ? base.answer.join(', ') : base.answer;
      return { type: base.type, ans: a, prompt: base.prompt };
    }, fKey);
    if (q1Info.type === 'mc') {
      const ci = await p.$$eval('#q0 .choice span:not(.l)', (els, want) => els.findIndex((e) => e.textContent.trim() === want), q1Info.ans);
      await p.click(`#q0 .choice[data-choice="${ci}"]`);
    } else {
      await p.type('#in0', q1Info.ans);
    }
    await p.click('#q0 [data-act=check]');
    await p.waitForSelector('#q0.correct');
    const q1PromptBefore = await p.$eval('#q0 .prompt', (e) => e.textContent.trim());
    const q2PromptBefore = await p.$eval('#q1 .prompt', (e) => e.textContent.trim());
    // Wait past debounce window, then fire two rapid blur events to verify deduplication (counts as 1)
    await new Promise((r) => setTimeout(r, 900));
    await p.evaluate(() => { window.dispatchEvent(new Event('blur')); window.dispatchEvent(new Event('blur')); });
    await p.waitForSelector('#focusBanner .banner');
    const bannerTxt = await p.$eval('#focusBanner .banner', (e) => e.textContent.trim());
    check(bannerTxt.includes('Left the worksheet'), `focus guard (${fSid}): banner shown ("${bannerTxt.slice(0, 48)}...")`);
    const q1StillDone = await p.evaluate(() => !!document.querySelector('#q0.correct'));
    const q1PromptAfter = await p.$eval('#q0 .prompt', (e) => e.textContent.trim());
    const q2PromptAfter = await p.$eval('#q1 .prompt', (e) => e.textContent.trim());
    check(q1StillDone && q1PromptAfter === q1PromptBefore, `focus guard (${fSid}): answered Q1 stays intact and done`);
    check(q2PromptAfter !== q2PromptBefore, `focus guard (${fSid}): unanswered Q2 refreshed to a different prompt`);
    const leavesAfter = await p.evaluate((key) => JSON.parse(localStorage.getItem('ww:v2:ethan')).progress[key].focusLeaves, fKey);
    check(leavesAfter === 1, `focus guard (${fSid}): rapid blur events deduplicated to 1 leave (got ${leavesAfter})`);
    // Reload page and confirm refreshed Q2 persists (cannot revert to original Q2)
    await go(`#/ws/${fDate}/${fSid}`); await p.waitForSelector('.q');
    const q2PromptReload = await p.$eval('#q1 .prompt', (e) => e.textContent.trim());
    const q1DoneReload = await p.evaluate(() => !!document.querySelector('#q0.correct'));
    check(q1DoneReload && q2PromptReload === q2PromptAfter && q2PromptReload !== q2PromptBefore, `focus guard (${fSid}): reload keeps refreshed Q2 and completed Q1`);
  }
  await go('#/'); await p.waitForSelector('#signOut'); await p.click('#signOut'); await p.waitForSelector('.tiles');

  // Keira's civics label
  // ---------- parent ----------
  console.log('\nparent:');
  await go('#/login/parent'); await p.waitForSelector('#secret');
  await p.type('#secret', '000000'); await p.click('#signInBtn'); await waitText('not right');
  check(true, 'wrong parent PIN rejected');
  await p.click('#secret', { clickCount: 3 }); await p.type('#secret', TEST_PIN); await p.click('#signInBtn');
  await p.waitForSelector('.kids'); await new Promise((r) => setTimeout(r, 200));
  const cards = await p.$$eval('.kid', (c) => c.map((x) => ({ kid: x.dataset.kid, txt: x.innerText })));
  check(cards.length === 2 && cards[0].kid === 'ethan' && cards[1].kid === 'keira', 'dashboard shows side-by-side cards for Ethan and Keira');
  check(cards.every((c) => /4\s*\/68/.test(c.txt.replace(/\n/g, ''))), 'each card shows 4/68 worksheets done');
  check(cards.every((c) => c.txt.includes('first-try accuracy') && /\d+%/.test(c.txt)), 'each card shows accuracy %');
  check(cards.every((c) => c.txt.includes('Top gaps')), 'each card lists top gap standards');
  check(cards.every((c) => c.txt.includes('day streak')), 'each card shows streak');
  check(cards[0].txt.includes('2 tab switches') && !cards[1].txt.includes('tab switch'), 'parent summary cards show Ethan tab-switch count (2) and nothing noisy for Keira (0)');
  await shot('03-parent-dashboard.png');
  // tabs
  const tabTxt = async () => p.$eval('#kidDetail', (d) => d.dataset.kid + '|' + d.innerText.slice(0, 4000));
  check((await tabTxt()).startsWith('ethan|') && (await tabTxt()).includes('MA.5.'), 'Ethan tab shows his grade-5 standards');
  const ethanFocusBadges = await p.$$eval('#kidDetail table.grid .focus-badge', (els) => els.map((e) => e.textContent.trim()));
  check(ethanFocusBadges.length === 2 && ethanFocusBadges.every((t) => t.includes('1')), `Ethan day-by-day grid shows focus-leave badges (${ethanFocusBadges.join(', ')})`);
  await p.click('.tab:nth-child(2)'); await p.waitForFunction(() => document.querySelector('#kidDetail').dataset.kid === 'keira');
  const kt = await tabTxt(); check(kt.includes('MA.7.') && kt.includes('Civics') && kt.includes('Day by day') && kt.includes('Standard mastery'), 'Keira tab shows subject breakdown, day grid, MA.7 mastery table, Civics');
  // sample questions & reteach preview
  for (const kid of ['ethan', 'keira']) {
    await go('#/parent/' + kid); await p.waitForSelector('#kidDetail[data-kid="' + kid + '"] .sample');
    const cards = await p.$$eval('.sample', (cs) => cs.map((c) => ({ sid: c.dataset.subject, prompt: (c.querySelector('.prompt') || {}).textContent || '', ans: !!c.querySelector('.fb.ok') && c.innerText.includes('Correct answer:'), reteach: c.querySelectorAll('.reteach li, .reteach.lesson p').length, label: c.innerText.includes('When missed'), retry: c.innerText.includes('On retry:'), next: !!c.querySelector('[data-next-sample]'), passage: !!c.querySelector('.passage'), code: (c.querySelector('.std') || {}).textContent || '' })));
    const title = await p.$eval('#samplesBox summary', (x) => x.innerText);
    check(title.includes('Sample Questions & Reteach Preview'), `${kid}: "Sample Questions & Reteach Preview" section present`);
    check(JSON.stringify(cards.map((c) => c.sid)) === '["math","ela","science","ss"]', `${kid}: sample cards for all 4 subjects (${cards.map((c) => c.sid).join(', ')})`);
    check(cards.every((c) => c.prompt.trim() && c.ans && c.reteach > 0 && c.label && c.retry && c.next), `${kid}: every sample shows prompt, correct answer, inline reteach, retry note, Next sample`);
    const notes = await p.$$eval('.sample', (cs) => cs.map((c) => [c.dataset.subject, (c.querySelector('.retrynote') || {}).textContent || '']));
    check(notes.filter(([sid]) => sid !== 'math').every(([, t]) => /reshuffled/.test(t)), `${kid}: sample retry notes say non-math choices are reshuffled on retry`);
    check(cards.find((c) => c.sid === 'ela').passage, `${kid}: ELA sample includes the passage`);
    check(cards.every((c) => kid === 'ethan' ? (c.sid === 'science' ? /^SC\.[56]\./.test(c.code) : c.code.includes('.5.')) : c.code.includes('.7.')), `${kid}: samples use expected grade standards (${cards.map((c) => c.code).join(', ')})`);
    if (shotsDir) { await p.$eval('#samplesBox', (e) => e.scrollIntoView()); await shot(`04-samples-${kid}.png`); }
    for (const c of cards) {
      const sel = `.sample[data-subject="${c.sid}"]`;
      const snap = () => p.$eval(sel, (x) => x.querySelector('.samplehead .muted').textContent + '|' + x.querySelector('.prompt').textContent);
      const seen = [await snap()]; const total = +seen[0].match(/of (\d+)/)[1];
      const svgInfo = () => p.$eval(sel, (x) => { const svgs = [...x.querySelectorAll('.reteach .rsvg-wrap svg')]; return { n: svgs.length, texts: svgs.reduce((a, s) => a + s.querySelectorAll('text').length, 0), bad: /NaN|undefined/.test(svgs.map((s) => s.outerHTML).join('')), w: Math.min(...svgs.map((s) => s.getBoundingClientRect().width)) }; });
      const pics = [];
      for (let i = 0; i < total; i++) { if (c.sid === 'math') pics.push(await svgInfo()); await p.click(`${sel} [data-next-sample]`); await new Promise((r) => setTimeout(r, 30)); seen.push(await snap()); }
      if (c.sid === 'math') {
        const shown = pics.filter((v) => v.n > 0);
        check(shown.length > 0 && shown.every((v) => v.texts > 0 && !v.bad && v.w > 50), `${kid} math: Sample Questions & Reteach Preview shows picture reteaches (${shown.length} of ${total} samples have an SVG; all labelled, no NaN/undefined)`);
        if (shotsDir) { for (let i = 0; i < total && (await svgInfo()).n === 0; i++) await p.click(`${sel} [data-next-sample]`); await p.$eval(sel, (e) => e.scrollIntoView()); await shot(`05-sample-svg-${kid}.png`); }
      }
      const distinct = new Set(seen.slice(0, total)).size;
      check(seen[total] === seen[0] && distinct === total, `${kid} ${c.sid}: Next sample cycles through ${total} distinct samples and wraps back to the first`);
      if (c.sid === 'ela') { const withP = await p.$eval(sel, (x) => !!x.querySelector('.passage')); check(withP, `${kid} ela: first sample after wrap still shows the passage`); }
    }
  }
  await go('#/parent/ethan'); await p.waitForSelector('.sample');
  // all days (including future days) are directly previewable on parent dashboard
  const futureLinks = await p.$$eval('table.grid a', (a) => a.filter((x) => x.getAttribute('href').includes('2027-01-04')).length);
  check(futureLinks === 4, `all 4 subjects for 2027-01-04 are directly linked for parent preview (${futureLinks})`);
  await go('#/preview/keira/2027-01-04/math'); await p.waitForSelector('.q');
  const pv = await p.$$eval('.q', (q) => q.map((x) => !!x.querySelector('.reteach') && x.innerText.includes('Answer:')));
  check(pv.length === 10 && pv.every(Boolean), 'read-only preview of a future Keira math sheet shows 10 answers + reteach');
  const pvSvg = await p.$$eval('.q .reteach .rsvg-wrap svg', (e) => e.filter((s) => s.querySelector('text') && !/NaN|undefined/.test(s.outerHTML)).length);
  check(pvSvg > 0, `read-only preview shows picture reteaches too (${pvSvg} SVGs)`);
  await go('#/parent/keira'); await p.waitForSelector('.kids');
  // export (both) -> download blob created without errors
  await p.evaluate(() => { window.__dl = []; const o = HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click = function () { if (this.download) { window.__dl.push(this.download); return; } return o.call(this); }; });
  await p.click('[data-export="all"]'); await p.click('[data-export="keira"]');
  const dls = await p.evaluate(() => window.__dl); check(dls.length === 2 && /all/.test(dls[0]) && /keira/.test(dls[1]), 'JSON export for both kids and for one kid: ' + dls.join(', '));
  // per-child reset
  await p.click('[data-reset="keira"]'); await p.waitForFunction(() => /0\s*\/\s*68/.test(document.querySelector('.kid[data-kid="keira"]').innerText.replace(/\n/g, '')));
  const after = await p.$$eval('.kid', (c) => c.map((x) => x.innerText.replace(/\n/g, ' ')));
  check(/0\s*\/\s*68/.test(after[1]) && /4\s*\/\s*68/.test(after[0]), 'reset Keira clears only Keira (Ethan still 4/68)');
  await p.click('#signOut'); await p.waitForSelector('.tiles'); check(true, 'parent signed out');
  // parent session must not survive: going to #/parent shows the login
  await go('#/parent'); check(!!(await p.$('.tiles')), 'after sign-out, #/parent shows login screen');

  console.log(`\nanswered ${e} (Ethan) + ${k} (Keira) questions through the UI`);
  check(errs.length === 0, 'no page/console errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await b.close();
  console.log(fails.length ? `\n${fails.length} FAILED` : '\nE2E OK');
  process.exit(fails.length ? 1 : 0);
})().catch((err) => { console.error(err); process.exit(2); });
