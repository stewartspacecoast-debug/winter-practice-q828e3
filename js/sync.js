/* sync.js - sign-in + progress storage.
   Two modes, chosen from data/supabase-config.json:
   - "supabase": url + anonKey are filled in. Users sign in with Supabase Auth (username@authEmailDomain + password).
                 Progress is upserted to the Postgres table worksheet_progress (one row per student/day/subject),
                 debounced, and pulled on sign-in. localStorage stays as an offline cache; unsent rows retry later.
   - "local":    url/anonKey empty (demo / headless testing). Students tap their name; the parent signs in with the
                 parent PIN (salted SHA-256 in data/parent-gate.json). Progress lives only in this browser.
   Local cache key per student: "ww:v2:<student_key>". Old single-student data ("ww:v1") migrates to Ethan. */
(function () {
  const WW = window.WW;
  const SUPABASE_ESM = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';
  const TABLE = 'worksheet_progress';
  const ls = {
    get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage full or blocked */ } },
    del(k) { try { localStorage.removeItem(k); } catch (e) { /* ignore */ } },
  };
  const ss = {
    get(k) { try { return JSON.parse(sessionStorage.getItem(k)); } catch (e) { return null; } },
    set(k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* ignore */ } },
    del(k) { try { sessionStorage.removeItem(k); } catch (e) { /* ignore */ } },
  };
  const cacheKey = (sk) => 'ww:v2:' + sk;
  const pendKey = (sk) => 'ww:pending:' + sk;
  const SESSION_KEY = 'ww:session';
  const PIN_TRIES = 'ww:parent-tries', PIN_UNTIL = 'ww:parent-cooldown', PIN_MAX = 5, PIN_COOLDOWN_MS = 30000;

  // ---------- parent PIN check (local mode only) ----------
  const hexToBytes = (hex) => { const o = new Uint8Array(hex.length / 2); for (let i = 0; i < o.length; i++) o[i] = parseInt(hex.substr(i * 2, 2), 16); return o; };
  const bytesToHex = (buf) => Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
  const safeEq = (a, b) => { if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false; let x = 0; for (let i = 0; i < a.length; i++) x |= a.charCodeAt(i) ^ b.charCodeAt(i); return x === 0; };
  async function pinMatches(gate, pin) {
    const salt = hexToBytes(gate.salt), body = new TextEncoder().encode(pin), all = new Uint8Array(salt.length + body.length);
    all.set(salt, 0); all.set(body, salt.length);
    return safeEq(bytesToHex(await crypto.subtle.digest('SHA-256', all)), String(gate.hash).toLowerCase());
  }

  const Store = {
    mode: 'local', client: null, cfg: null, gate: null, initError: '', status: 'local', _listeners: [], _timers: {}, _engines: {},

    async init(appCfg, sbCfg, gate) {
      this.cfg = appCfg; this.gate = gate;
      // one-time migration of the original single-student cache to Ethan
      const old = ls.get('ww:v1'); if (old && old.progress && !ls.get(cacheKey('ethan'))) { ls.set(cacheKey('ethan'), old); }
      if (sbCfg && sbCfg.url && sbCfg.anonKey) {
        try {
          const mod = await import(SUPABASE_ESM);
          this.client = mod.createClient(sbCfg.url, sbCfg.anonKey, { auth: { persistSession: true, autoRefreshToken: true, storageKey: 'ww-supabase-auth' } });
          this.mode = 'supabase'; this.setStatus('idle');
          window.addEventListener('online', () => this.flushAll());
          document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') this.flushAll(); });
        } catch (e) { this.mode = 'local'; this.initError = 'Could not load the sync library (' + e.message + '). Using this device only.'; this.setStatus('local'); }
      } else this.setStatus('local');
      return this.mode;
    },
    registerEngine(studentKey, eng) { this._engines[studentKey] = eng; },
    onStatus(fn) { this._listeners.push(fn); fn(this.status); },
    setStatus(s) { this.status = s; this._listeners.forEach((f) => f(s)); },
    userFor(username) { return (this.cfg.users || []).find((u) => u.username === username) || null; },
    emailFor(username) { return username + '@' + (this.cfg.authEmailDomain || 'winterpractice.local'); },

    // ---------- session ----------
    async currentUser() {
      if (this.mode === 'local') return ss.get(SESSION_KEY) || ls.get(SESSION_KEY) || null;
      const { data } = await this.client.auth.getSession();
      if (!data || !data.session) return null;
      try { return await this._profileUser(data.session.user); } catch (e) { return null; }
    },
    async _profileUser(authUser) {
      const { data, error } = await this.client.from('profiles').select('role, student_key, display_name').eq('id', authUser.id).single();
      if (error || !data) throw new Error('This account has no profile row yet. Add one in Supabase (see README, step 4).');
      const username = String(authUser.email || '').split('@')[0];
      return { username, role: data.role, student: data.student_key || null, label: data.display_name };
    },
    pinCooldownLeft() { return Math.max(0, Math.ceil(((parseInt(ss.get(PIN_UNTIL) || 0, 10)) - Date.now()) / 1000)); },
    async signIn(username, secret) {
      const u = this.userFor(username); if (!u) throw new Error('Unknown user.');
      if (this.mode === 'local') {
        if (u.role === 'parent') {
          const left = this.pinCooldownLeft(); if (left > 0) throw new Error(`Too many tries. Wait ${left} seconds.`);
          if (!this.gate || !this.gate.salt || !this.gate.hash) throw new Error('The parent PIN check file could not be loaded.');
          if (!(await pinMatches(this.gate, String(secret || '')))) {
            const n = (parseInt(ss.get(PIN_TRIES) || 0, 10) || 0) + 1; ss.set(PIN_TRIES, n);
            if (n >= PIN_MAX) { ss.set(PIN_UNTIL, Date.now() + PIN_COOLDOWN_MS); ss.set(PIN_TRIES, 0); throw new Error('Too many tries. Wait 30 seconds.'); }
            throw new Error(`That PIN is not right. ${PIN_MAX - n} ${PIN_MAX - n === 1 ? 'try' : 'tries'} left.`);
          }
          ss.del(PIN_TRIES); ss.del(PIN_UNTIL);
          const user = { username: u.username, role: 'parent', student: null, label: u.label };
          ss.set(SESSION_KEY, user); return user; // parent session ends when the tab closes
        }
        const user = { username: u.username, role: 'student', student: u.student, label: u.label };
        ls.set(SESSION_KEY, user); return user;
      }
      if (!secret) throw new Error('Enter your password.');
      const { data, error } = await this.client.auth.signInWithPassword({ email: this.emailFor(username), password: String(secret) });
      if (error) throw new Error(/invalid/i.test(error.message) ? 'That password is not right.' : error.message);
      try { return await this._profileUser(data.user); } catch (e) { await this.client.auth.signOut(); throw e; }
    },
    async signOut() {
      try { await this.flushAll(); } catch (e) { /* keep going */ }
      ls.del(SESSION_KEY); ss.del(SESSION_KEY);
      if (this.mode === 'supabase') await this.client.auth.signOut();
    },

    // ---------- progress ----------
    loadLocal(sk) { const d = ls.get(cacheKey(sk)); return d && d.progress ? d : { progress: {} }; },
    saveLocal(sk, db) { ls.set(cacheKey(sk), db); },
    // call after any change to one worksheet's progress
    touch(sk, ws, P, db) {
      P.updatedAt = Date.now(); this.saveLocal(sk, db);
      if (this.mode !== 'supabase') return;
      const pend = ls.get(pendKey(sk)) || {}; pend[ws.key] = 1; ls.set(pendKey(sk), pend);
      this.setStatus('saving');
      clearTimeout(this._timers[sk]); this._timers[sk] = setTimeout(() => this.flush(sk), 700);
    },
    rowFor(sk, wsKey, P) {
      const eng = this._engines[sk]; const [date, subject] = wsKey.split('|');
      const day_index = eng ? eng.days.indexOf(date) : -1; if (day_index < 0) return null;
      return { student_key: sk, day_index, subject, payload: Object.assign({ date }, P), updated_at: new Date(P.updatedAt || Date.now()).toISOString() };
    },
    async flush(sk) {
      if (this.mode !== 'supabase') return;
      const pend = ls.get(pendKey(sk)) || {}; const keys = Object.keys(pend); if (!keys.length) return;
      const db = this.loadLocal(sk);
      const rows = keys.map((k) => (db.progress[k] ? this.rowFor(sk, k, db.progress[k]) : null)).filter(Boolean);
      if (!rows.length) { ls.del(pendKey(sk)); return; }
      const { error } = await this.client.from(TABLE).upsert(rows, { onConflict: 'student_key,day_index,subject' });
      if (error) { this.setStatus('offline'); return; }
      const now = ls.get(pendKey(sk)) || {}; keys.forEach((k) => delete now[k]); ls.set(pendKey(sk), now);
      this.setStatus(Object.keys(now).length ? 'saving' : 'synced');
    },
    async flushAll() { if (this.mode !== 'supabase') return; for (const sk of Object.keys(this._engines)) await this.flush(sk); },
    // pull a student's rows and merge with the local cache (newest updatedAt wins). Returns the merged db.
    async pull(sk) {
      const db = this.loadLocal(sk);
      if (this.mode !== 'supabase') return db;
      const eng = this._engines[sk];
      const { data, error } = await this.client.from(TABLE).select('day_index, subject, payload, updated_at').eq('student_key', sk);
      if (error) { this.setStatus('offline'); return db; }
      const pend = ls.get(pendKey(sk)) || {};
      (data || []).forEach((row) => {
        const date = eng && eng.days[row.day_index]; if (!date) return;
        const key = date + '|' + row.subject; const remote = row.payload || {}; delete remote.date;
        const local = db.progress[key];
        if (!local || (remote.updatedAt || 0) >= (local.updatedAt || 0)) { db.progress[key] = remote; delete pend[key]; }
        else pend[key] = 1; // local copy is newer (made offline): push it
      });
      // local-only worksheets that never reached the server
      Object.keys(db.progress).forEach((k) => { if (!(data || []).some((r) => eng && eng.days[r.day_index] + '|' + r.subject === k)) pend[k] = 1; });
      ls.set(pendKey(sk), pend); this.saveLocal(sk, db);
      if (Object.keys(pend).length) await this.flush(sk); else this.setStatus('synced');
      return db;
    },
    // parent only (RLS allows delete for role = parent)
    async reset(sk) {
      if (this.mode === 'supabase') {
        const { error } = await this.client.from(TABLE).delete().eq('student_key', sk);
        if (error) throw new Error('Could not erase the synced progress: ' + error.message);
      }
      ls.del(cacheKey(sk)); ls.del(pendKey(sk));
    },
  };
  WW.Store = Store;
})();
