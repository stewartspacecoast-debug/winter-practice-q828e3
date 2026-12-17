/* bank-helpers.js - tiny authoring helpers so question banks stay short and readable.
   mc(code, prompt, correct, [wrong,...], "step 1 || step 2 || ...")
   sa(code, prompt, ["accepted answer", ...], "reteach...")        short exact answer (case/punctuation/articles ignored)
   num(code, prompt, answer, "reteach...")                         numeric answer
   Any item can carry {stim: "reading text shown above the question"}. */
(function () {
  const WW = (globalThis.WW = globalThis.WW || {});
  const steps = (s) => (Array.isArray(s) ? s : String(s).split('||').map((x) => x.trim()).filter(Boolean));
  WW.banks = WW.banks || { science: [], ss: [], ela: { sets: [], items: [] } };   // grade 5 (Ethan)
  WW.banks7 = WW.banks7 || { science: [], ss: [], ela: { sets: [], items: [] } }; // grade 7 (Keira)
  WW.mathGens7 = WW.mathGens7 || {};
  WW.mc = (code, prompt, correct, wrong, reteach, extra) => Object.assign({ code, type: 'mc', prompt, answer: correct, choices: [correct].concat(wrong), reteach: steps(reteach) }, extra || {});
  WW.sa = (code, prompt, answers, reteach, extra) => Object.assign({ code, type: 'short', prompt, answer: answers[0], accept: answers.slice(1), reteach: steps(reteach) }, extra || {});
  WW.num = (code, prompt, answer, reteach, extra) => Object.assign({ code, type: 'num', prompt, answer, reteach: steps(reteach) }, extra || {});
})();
