/* engine.js - builds the whole break's worksheets deterministically from the banks + weights.json.
   Same config/weights/seed => same worksheets, every time, on every device. Runs in browser and Node. */
(function () {
  const WW = globalThis.WW;

  function dateRange(startStr, endStr) {
    const out = []; const [sy, sm, sd] = startStr.split('-').map(Number); const [ey, em, ed] = endStr.split('-').map(Number);
    const d = new Date(Date.UTC(sy, sm - 1, sd)); const end = Date.UTC(ey, em - 1, ed);
    while (d.getTime() <= end) { out.push(d.toISOString().slice(0, 10)); d.setUTCDate(d.getUTCDate() + 1); }
    return out;
  }

  function createEngine(config, weights, standards, content) {
    content = content || { mathGens: WW.mathGens, banks: WW.banks };
    const GENS = content.mathGens, BANKS = content.banks;
    const days = dateRange(config.breakStart, config.breakEnd);
    const stdW = weights.standards || {}; const domW = weights.domains || {};
    const domainKeys = Object.keys(domW).sort((a, b) => b.length - a.length);
    function weightOf(code) {
      const base = stdW[code] != null ? Number(stdW[code]) : 1;
      const dk = domainKeys.find((k) => code.startsWith(k + '.'));
      return base * (dk ? Number(domW[dk]) : 1);
    }
    const balance = weights.balance !== false;

    // ----- item factories -----
    // A short stimulus sometimes ends with (or only contains) a restatement of the question. Drop that last
    // question line when it shares most of its key words with the prompt, so the kid never sees the question twice.
    // Real passage questions (a rhetorical question, a narrator's question) share few words with the prompt and stay.
    const STIM_STOP = new Set(['which', 'what', 'does', 'that', 'this', 'these', 'with', 'from', 'best', 'most', 'about', 'there', 'their', 'would', 'could', 'should', 'into']);
    const stimWords = (s) => String(s).toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter((w) => w.length > 3 && !STIM_STOP.has(w)).map((w) => w.slice(0, 6));
    function dedupeStim(stim, prompt) {
      const lines = String(stim).split('\n'); const last = lines[lines.length - 1].trim();
      if (!/\?$/.test(last) || /^["\u201c]/.test(last) || last.length > 140) return stim;
      const a = stimWords(last), b = new Set(stimWords(prompt));
      if (!a.length || a.filter((w) => b.has(w)).length / a.length < 0.5) return stim;
      lines.pop(); return lines.join('\n').trim();
    }
    function finish(subject, raw, id, extra) {
      const it = Object.assign({}, raw, extra || {}, { id, subject });
      if (it.stim) { it.stim = dedupeStim(it.stim, it.prompt); if (!it.stim) delete it.stim; } // never print the question twice
      if (it.type === 'mc') it.choices = WW.rng(config.seed + '|choices|' + id).shuffle(it.choices);
      return it;
    }
    function makeMath(code, genIdx, seedStr, id) {
      const gens = GENS[code];
      const raw = gens[genIdx % gens.length](WW.rng(seedStr));
      const it = finish('math', raw, id || code + '#' + WW.hashStr(seedStr).toString(36), { code, genIdx });
      return it;
    }
    // exposed so the UI can offer "try a new one like it" after a miss (and Focus Guard swaps)
    function regenMath(item, attemptNo) {
      // deterministic, but re-draw (up to 16 times) if the "new" problem would repeat the original or the previous retry
      const avoid = new Set([item.prompt + '|' + JSON.stringify(item.answer)]);
      const avoidPrompts = new Set([item.prompt]);
      if (attemptNo > 1) {
        const prev = regenMath(item, attemptNo - 1);
        avoid.add(prev.prompt + '|' + JSON.stringify(prev.answer));
        avoidPrompts.add(prev.prompt);
      }
      const gens = GENS[item.code] || [];
      let out = null;
      for (let k = 0; k < 16; k++) {
        const gi = k < 12 || gens.length <= 1 ? item.genIdx : (item.genIdx + (k - 11)) % gens.length;
        const seedStr = config.seed + '|retry|' + item.id + '|' + attemptNo + (k ? '|' + k : '');
        out = makeMath(item.code, gi, seedStr, item.code + '#r' + WW.hashStr(seedStr).toString(36));
        if (!avoid.has(out.prompt + '|' + JSON.stringify(out.answer)) && (k >= 8 || !avoidPrompts.has(out.prompt))) break;
      }
      return out;
    }

    // bank index: code -> [items], plus id/subject lookups for Focus Guard swaps
    const bankIndex = {};
    const bankById = {};
    const bankBySubject = {};
    const bankId = (subject, raw) => subject + '-' + WW.hashStr(raw.prompt + '|' + raw.answer + '|' + (raw.stim || '')).toString(36);
    function addBank(subject, list) {
      bankBySubject[subject] = bankBySubject[subject] || [];
      list.forEach((raw) => {
        (bankIndex[subject + '|' + raw.code] = bankIndex[subject + '|' + raw.code] || []).push(raw);
        const id = bankId(subject, raw);
        if (!bankById[subject + '|' + id]) {
          bankById[subject + '|' + id] = raw;
          bankBySubject[subject].push({ id, raw });
        }
      });
    }
    addBank('science', BANKS.science); addBank('ss', BANKS.ss); addBank('ela', BANKS.ela.items);
    function bankItemById(subject, id) {
      const raw = bankById[subject + '|' + id];
      return raw ? finish(subject, raw, id) : null;
    }
    function swapBankItem(subject, curItem, excludeIds, swapNo) {
      const excl = excludeIds instanceof Set ? excludeIds : new Set(excludeIds || []);
      const sameStd = (bankIndex[subject + '|' + curItem.code] || [])
        .map((raw) => ({ id: bankId(subject, raw), raw }))
        .filter((x) => x.id !== curItem.id && !excl.has(x.id));
      let pool = sameStd;
      if (!pool.length) {
        pool = (bankBySubject[subject] || []).filter((x) => x.id !== curItem.id && !excl.has(x.id));
      }
      if (!pool.length) {
        pool = (bankBySubject[subject] || []).filter((x) => x.id !== curItem.id);
      }
      if (!pool.length) return null;
      const rand = WW.rng(config.seed + '|focus-swap|' + subject + '|' + curItem.id + '|' + (swapNo || 1));
      const pick = pool[Math.floor(rand() * pool.length)];
      return finish(subject, pick.raw, pick.id);
    }

    function codesFor(subject) {
      if (subject === 'math') return Object.keys(GENS);
      return Object.keys(bankIndex).filter((k) => k.startsWith(subject + '|')).map((k) => k.split('|')[1]);
    }

    // weighted choice of `n` distinct codes. usedCount spreads coverage over the break.
    function pickCodes(pool, n, usedCount, rand, already) {
      const chosen = []; let cands = pool.slice();
      while (chosen.length < n && cands.length) {
        const ws = cands.map((c) => { const w = weightOf(c); return w <= 0 ? 0 : balance ? w / Math.pow(1 + (usedCount[c] || 0), 2) : w; });
        const total = ws.reduce((a, b) => a + b, 0); if (total <= 0) break;
        let r = rand() * total, idx = 0; for (; idx < ws.length; idx++) { r -= ws[idx]; if (r <= 0) break; }
        idx = Math.min(idx, cands.length - 1);
        chosen.push(cands[idx]); cands.splice(idx, 1);
      }
      return chosen;
    }
    function splitHigh(codes, share, thresh) {
      return { high: codes.filter((c) => weightOf(c) >= thresh), rest: codes.filter((c) => weightOf(c) < thresh) };
    }
    // choose n codes honoring highShare
    function chooseWithShare(subject, codes, n, usedCount, rand, subjCfg) {
      const share = subjCfg.highShare || 0; const { high, rest } = splitHigh(codes, share, subjCfg.highThreshold || 3);
      if (!share || !high.length || !rest.length) return pickCodes(codes, n, usedCount, rand);
      const nHigh = Math.min(high.length, Math.round(share * n));
      const a = pickCodes(high, nHigh, usedCount, rand);
      const b = pickCodes(rest, n - a.length, usedCount, rand);
      let out = a.concat(b);
      if (out.length < n) out = out.concat(pickCodes(codes.filter((c) => !out.includes(c)), n - out.length, usedCount, rand));
      return out;
    }

    // ----- build the whole break -----
    const worksheets = {}; const stats = {};
    config.subjects.forEach((s) => {
      const subject = s.id; const sc = weights.subjects[subject] || { questions: 8 };
      const codes = codesFor(subject).filter((c) => weightOf(c) > 0);
      const usedCount = {}; const usedIds = new Set(); const usedPrompts = new Set(); const reuse = {};
      const setPool = subject === 'ela' ? BANKS.ela.sets.slice() : null; let setsLeft = setPool ? setPool.slice() : null;
      stats[subject] = { reused: 0, total: 0 };

      days.forEach((date, di) => {
        const rand = WW.rng(`${config.seed}|${subject}|${date}`);
        let items = []; let passage = null; const N = sc.questions || 8;

        let nStandalone = N;
        if (subject === 'ela') {
          if (!setsLeft.length) setsLeft = setPool.slice();
          const sw = setsLeft.map((st) => st.qs.reduce((a, q) => a + weightOf(q.code), 0) / st.qs.length);
          const tot = sw.reduce((a, b) => a + b, 0); let r = rand() * tot, k = 0; for (; k < sw.length; k++) { r -= sw[k]; if (r <= 0) break; }
          const st = setsLeft.splice(Math.min(k, setsLeft.length - 1), 1)[0];
          const take = Math.min(sc.setQuestions || 4, st.qs.length);
          passage = { id: st.id, title: st.title, genre: st.genre, text: st.text };
          st.qs.slice(0, take).forEach((q, qi) => { items.push(finish('ela', q, 'ela-' + st.id + '-' + qi, { passageId: st.id })); usedCount[q.code] = (usedCount[q.code] || 0) + 1; });
          nStandalone = N - take;
        }

        // prefer standards that still have an unused question (so repeats only happen once a bank runs dry)
        let pool = codes;
        if (subject !== 'math') {
          const fresh = codes.filter((c) => bankIndex[subject + '|' + c].some((raw) => !usedIds.has(bankId(subject, raw))));
          if (fresh.length >= nStandalone) pool = fresh;
        }
        let chosen = chooseWithShare(subject, pool, nStandalone, usedCount, rand, sc);
        if (chosen.length < nStandalone) chosen = chosen.concat(pickCodes(codes.filter((c) => !chosen.includes(c)), nStandalone - chosen.length, usedCount, rand));
        chosen.forEach((code, qi) => {
          usedCount[code] = (usedCount[code] || 0) + 1;
          if (subject === 'math') {
            const gens = GENS[code]; let it = null;
            for (let tries = 0; tries < 30; tries++) {
              const fastIdx = gens.map((g, i) => (g.fast ? i : -1)).filter((i) => i >= 0); // FAST-level (multi-step) generators get ~80% of picks
              const gi = fastIdx.length && rand() < 0.8 ? fastIdx[Math.floor(rand() * fastIdx.length)] : Math.floor(rand() * gens.length); const seedStr = `${config.seed}|${date}|${code}|${qi}|${tries}`;
              it = makeMath(code, gi, seedStr, code + '#' + date + '-' + qi);
              if (!usedPrompts.has(it.prompt)) break;
            }
            usedPrompts.add(it.prompt); items.push(it);
          } else {
            const list = bankIndex[subject + '|' + code];
            let fresh = list.filter((raw) => !usedIds.has(bankId(subject, raw)));
            let raw;
            if (fresh.length) raw = fresh[Math.floor(rand() * fresh.length)];
            else { // bank exhausted for this standard: reuse the least-used item
              const sorted = list.slice().sort((a, b) => (reuse[bankId(subject, a)] || 0) - (reuse[bankId(subject, b)] || 0));
              raw = sorted[0]; stats[subject].reused++;
            }
            const id = bankId(subject, raw); usedIds.add(id); reuse[id] = (reuse[id] || 0) + 1;
            items.push(finish(subject, raw, id));
          }
        });
        stats[subject].total += items.length;
        // order: ELA passage questions stay first; everything else shuffled; keep set questions grouped
        const grouped = items.filter((i) => i.passageId); const others = rand.shuffle(items.filter((i) => !i.passageId));
        items = grouped.concat(others);
        worksheets[date + '|' + subject] = { key: date + '|' + subject, date, subject, dayIndex: di, passage, items };
      });
    });

    return { config, weights, standards, days, worksheets, stats, weightOf, regenMath, bankItemById, swapBankItem, subjects: config.subjects, subjectById: (id) => config.subjects.find((x) => x.id === id) };
  }

  WW.createEngine = createEngine;
  // per-grade content packs: g5 = Ethan's banks/generators, g7 = Keira's
  WW.contentFor = (key) => (key === 'g7' ? { mathGens: WW.mathGens7, banks: WW.banks7 } : { mathGens: WW.mathGens, banks: WW.banks });
  // build one student's engine from the shared config + that student's entry in config.students
  WW.createStudentEngine = (cfg, student, weights, standards) => createEngine(
    Object.assign({}, cfg, { seed: student.seed, subjects: student.subjects, studentName: student.name, studentKey: student.key, grade: student.grade }),
    weights, standards, WW.contentFor(student.content));
  WW.dateRange = dateRange;
})();
