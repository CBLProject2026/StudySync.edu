/* Accounts: login / sign-up against the StudySync server, plus activity tracking and a small modal helper.
   When SS_BACKEND.URL is empty, none of this is active and the site keeps its demo login. */
(function () {
  'use strict';
  var SS = window.SS, el = SS.el, t = SS.t, $ = SS.$;
  var BASE = String((window.SS_BACKEND && window.SS_BACKEND.URL) || '').replace(/\/+$/, '');
  var on = !!BASE;
  var TK = 'ss_token';

  /* Microsoft sign-in opens this page in a pop-up; hand the result back and close it. */
  if (window.opener && /[#&]id_token=/.test(location.hash)) {
    try { window.opener.postMessage({ ssms: location.hash }, location.origin); } catch (e) {}
    window.close(); return;
  }

  var TX = {
    login_b: { en: 'Log in', hi: 'लॉग इन', zh: '登录', ar: 'تسجيل الدخول', ru: 'Войти', ml: 'ലോഗിൻ', te: 'లాగిన్', fr: 'Se connecter', es: 'Iniciar sesión', id: 'Masuk' },
    nav_class_track: { en: 'Class Tracking' }, nav_teacher_track: { en: 'Teacher Tracking' },
    nav_my_classes: { en: 'My Classes' }, nav_my_class: { en: 'My Class' }, nav_join_org: { en: 'Join an Organization' },
    role_learner: { en: 'Independent Learner' }, role_student: { en: 'Student' }, role_teacher: { en: 'Teacher' }, role_founder: { en: 'Founder' },
    au_login: { en: 'Log in' }, au_signup: { en: 'Create account' },
    au_have: { en: 'Already have an account? Log in' }, au_new: { en: 'New here? Create an account' },
    au_role: { en: 'I am a…' }, au_user: { en: 'Username' }, au_pass: { en: 'Password' }, au_name: { en: 'Display name (optional)' },
    au_terms: { en: 'I accept the Terms of Service and the' }, au_privacy: { en: 'Privacy Policy' },
    au_need_terms: { en: 'Please accept the Terms of Service and Privacy Policy.' },
    au_need_all: { en: 'Enter a username and password.' }, au_wait: { en: 'Please wait…' },
    au_down: { en: 'Could not reach the server. Check your connection and the server address in backend-config.js.' },
    au_hint_user: { en: '3 to 24 characters: letters, numbers, dots or underscores.' },
    au_hint_pass: { en: 'At least 6 characters.' },
    au_monitor: { en: 'You are in a class, so your teacher can see your AI tutor chats and which tools you use.' },
    au_logged: { en: 'Logged in.' },
    rs_susp_title: { en: 'Account suspended' }, rs_susp_text: { en: 'Your school ({org}) has suspended your StudySync account. Please speak to your teacher.' },
    rs_logout: { en: 'Log out' }, rs_ai_text: { en: 'The AI has been turned off for your account by {org}.' },
    au_google: { en: 'Continue with Google' }, au_ms: { en: 'Continue with Microsoft' }, au_or: { en: 'or' },
    au_finish: { en: 'Almost done. Pick your role, accept the terms, then create your account.' },
    au_finish_go: { en: 'Create account' },
    au_oauth_fail: { en: 'Sign-in was cancelled or blocked. Allow pop-ups and try again.' }
  };
  Object.keys(TX).forEach(function (k) {
    Object.keys(window.I18N || {}).forEach(function (l) {
      var v = TX[k][l] || (l === 'en' ? TX[k].en : null);
      if (v && window.I18N[l]) window.I18N[l][k] = v;
    });
  });

  /* ---- Modal helper (also used by school.js and courses.js) ---- */
  SS.modal = function (title, cls) {
    var ov = el('div', 'overlay'); ov.hidden = true;
    var dlg = el('div', 'dialog' + (cls ? ' ' + cls : ''));
    dlg.setAttribute('role', 'dialog'); dlg.setAttribute('aria-modal', 'true');
    var head = el('div', 'd-head'), h = el('h2', null, title), x = el('button', 'x', '×');
    x.type = 'button'; x.setAttribute('aria-label', t('close'));
    head.appendChild(h); head.appendChild(x);
    var body = el('div', 'd-body');
    dlg.appendChild(head); dlg.appendChild(body); ov.appendChild(dlg); document.body.appendChild(ov);
    function close() { SS.closeM(ov); setTimeout(function () { if (ov.parentNode) ov.parentNode.removeChild(ov); }, 0); }
    x.addEventListener('click', close);
    ov.addEventListener('mousedown', function (e) { if (e.target === ov) close(); });
    SS.openM(ov, document.activeElement);
    return { ov: ov, body: body, close: close };
  };

  /* ---- API ---- */
  function token() { return SS.LS.get(TK); }
  async function call(method, path, body) {
    var h = { 'Content-Type': 'application/json' };
    if (token()) h.Authorization = 'Bearer ' + token();
    var res;
    try { res = await fetch(BASE + path, { method: method, headers: h, body: body == null ? undefined : JSON.stringify(body) }); }
    catch (e) { var err = new Error(t('au_down')); err.network = true; throw err; }
    var data = {};
    try { data = await res.json(); } catch (e) {}
    if (!res.ok) {
      var er = new Error(data.error || ('Error ' + res.status)); er.status = res.status;
      if (res.status === 403 && data.banned) applyRestriction({ level: 'banned', org: data.org, reason: data.reason });
      if (res.status === 401 && token() && path !== '/api/login') { SS.LS.del(TK); SS.setUser(null); }
      throw er;
    }
    return data;
  }
  SS.api = { authHeader: function () { return token() ? { Authorization: 'Bearer ' + token() } : {}; }, on: function () { return on && !!SS.user() && !!token(); }, enabled: on, base: BASE, call: call,
    get: function (p) { return call('GET', p); }, post: function (p, b) { return call('POST', p, b || {}); },
    put: function (p, b) { return call('PUT', p, b || {}); }, del: function (p) { return call('DELETE', p); } };
  if (!on) return;
  SS.backendOn = true;

  /* School restrictions: the AI turned off (a notice) or the account suspended (a screen that blocks the site). */
  var banEl = null, aiEl = null;
  function applyRestriction(r) {
    if (banEl) { banEl.remove(); banEl = null; }
    if (aiEl) { aiEl.remove(); aiEl = null; }
    SS.restriction = r || null;
    if (!r) return;
    var why = r.reason ? ' ' + r.reason : '';
    if (r.level === 'banned') {
      banEl = el('div', 'rs-ban'); banEl.setAttribute('role', 'alertdialog');
      var box = el('div', 'rs-ban-box');
      box.appendChild(el('h2', null, t('rs_susp_title')));
      box.appendChild(el('p', null, t('rs_susp_text', { org: r.org || '' })));
      if (r.reason) box.appendChild(el('p', 'hint', r.reason));
      var lo = el('button', 'btn', t('rs_logout')); lo.type = 'button';
      lo.addEventListener('click', function () { SS.onLogout(); SS.setUser(null); applyRestriction(null); });
      box.appendChild(lo); banEl.appendChild(box); document.body.appendChild(banEl);
    } else if (r.level === 'no_ai') {
      aiEl = el('div', 'rs-bar', t('rs_ai_text', { org: r.org || '' }) + why); aiEl.setAttribute('role', 'status'); document.body.appendChild(aiEl);
    }
  }

  /* Relabel the header button: this is a username/password login now. */
  (function () {
    var lab = $('#loginLabel'); if (lab) { lab.setAttribute('data-i18n', 'login_b'); lab.textContent = t('login_b'); }
    var g = $('.g-mark'); if (g) g.hidden = true;
  })();
  SS.onLang(function () { var lab = $('#loginLabel'); if (lab) lab.textContent = t('login_b'); });

  /* ---- Login / sign-up dialog ---- */
  var ROLES = ['learner', 'student', 'teacher', 'founder'];
  function openLogin(opener) {
    var mode = 'login', role = 'learner';
    var m = SS.modal(t('au_login'));
    var body = m.body, h2 = $('h2', m.ov);
    var roleRow = el('div', 'au-roles'); roleRow.setAttribute('role', 'radiogroup'); roleRow.setAttribute('aria-label', t('au_role'));
    var roleBtns = ROLES.map(function (r) {
      var b = el('button', 'au-role', t('role_' + r)); b.type = 'button'; b.setAttribute('role', 'radio');
      b.addEventListener('click', function () { role = r; paintRoles(); });
      roleRow.appendChild(b); return b;
    });
    function paintRoles() { roleBtns.forEach(function (b, i) { b.setAttribute('aria-checked', String(ROLES[i] === role)); }); }
    paintRoles();
    var uI = document.createElement('input'); uI.type = 'text'; uI.autocomplete = 'username'; uI.maxLength = 24; uI.setAttribute('data-autofocus', ''); uI.autocapitalize = 'none'; uI.spellcheck = false;
    var pI = document.createElement('input'); pI.type = 'password'; pI.autocomplete = 'current-password'; pI.maxLength = 100;
    var nI = document.createElement('input'); nI.type = 'text'; nI.maxLength = 40;
    function fld(label, node, hint) { var f = el('label', 'field'); f.appendChild(el('span', null, label)); f.appendChild(node); if (hint) f.appendChild(el('span', 'hint', hint)); return f; }
    var nameF = fld(t('au_name'), nI);
    var tOk = document.createElement('input'); tOk.type = 'checkbox';
    var tLab = el('label', 'check'); tLab.appendChild(tOk);
    var tSpan = el('span', null, t('au_terms') + ' '); var pl = el('a', null, t('au_privacy')); pl.href = 'https://thefakepepsi.github.io/StudySyncPrivacyPolicy/'; pl.target = '_blank'; pl.rel = 'noopener'; tSpan.appendChild(pl); tLab.appendChild(tSpan);
    var err = el('p', 'status err'); err.setAttribute('role', 'alert');
    var go = el('button', 'btn', t('au_login')); go.type = 'button';
    var sw = el('button', 'linkbtn', t('au_new')); sw.type = 'button';
    var form = document.createElement('form'); form.noValidate = true;
    form.appendChild(el('div', 'sec-label', t('au_role'))); form.appendChild(roleRow);
    form.appendChild(fld(t('au_user'), uI)); form.appendChild(fld(t('au_pass'), pI)); form.appendChild(nameF); form.appendChild(tLab);
    form.appendChild(err); form.appendChild(go); form.appendChild(el('div', 'au-sw')).appendChild(sw);
    body.appendChild(form);
    function paint() {
      var s = mode === 'signup';
      nameF.hidden = !s; tLab.hidden = !s;
      h2.textContent = s ? t('au_signup') : t('au_login'); go.textContent = s ? t('au_signup') : t('au_login');
      sw.textContent = s ? t('au_have') : t('au_new'); pI.autocomplete = s ? 'new-password' : 'current-password'; err.textContent = '';
    }
    paint();
    sw.addEventListener('click', function () { mode = mode === 'login' ? 'signup' : 'login'; paint(); });
    var busy = false;
    async function submit() {
      if (busy) return;
      err.textContent = '';
      if (!uI.value.trim() || !pI.value) { err.textContent = t('au_need_all'); return; }
      if (mode === 'signup' && !tOk.checked) { err.textContent = t('au_need_terms'); return; }
      busy = true; go.disabled = true; var old = go.textContent; go.textContent = t('au_wait');
      try {
        var out = mode === 'signup'
          ? await call('POST', '/api/register', { username: uI.value, password: pI.value, role: role, displayName: nI.value })
          : await call('POST', '/api/login', { username: uI.value, password: pI.value, role: role });
        SS.LS.set(TK, out.token);
        if (mode === 'signup') { try { await call('POST', '/api/terms'); } catch (e) {} }
        SS.setUser(out.user); applyRestriction(out.restriction); m.close(); SS.toast(out.monitored ? t('au_monitor') : t('au_logged'));
        startBeat();
      } catch (e) { err.textContent = e.message; go.textContent = old; }
      busy = false; go.disabled = false; if (go.textContent === t('au_wait')) paint();
    }

    /* ---- Google / Microsoft ---- */
    var CFG = window.SS_BACKEND || {};
    var pending = null; // a verified-by-provider token waiting for the person to pick a role
    function finishOAuth(out) {
      SS.LS.set(TK, out.token); SS.setUser(out.user); applyRestriction(out.restriction); m.close(); SS.toast(out.monitored ? t('au_monitor') : t('au_logged')); startBeat();
    }
    async function oauth(provider, idToken, fromPending) {
      err.textContent = '';
      try {
        var out = await call('POST', '/api/oauth/' + provider, { idToken: idToken, role: role, terms: (mode === 'signup' || fromPending) && tOk.checked });
        if (out.needSignup) {
          pending = { provider: provider, idToken: idToken };
          mode = 'signup'; paint();
          [uI, pI].forEach(function (n) { n.parentNode.hidden = true; }); nameF.hidden = true;
          go.textContent = t('au_finish_go'); sw.hidden = true; oBox.hidden = true;
          err.textContent = fromPending ? t('au_need_terms') : t('au_finish');
          err.className = fromPending ? 'status err' : 'status';
          return;
        }
        finishOAuth(out);
      } catch (e) { err.className = 'status err'; err.textContent = e.message; }
    }
    var origSubmit = submit;
    function submit2(e) {
      if (e) e.preventDefault();
      if (pending) {
        if (!tOk.checked) { err.className = 'status err'; err.textContent = t('au_need_terms'); return; }
        oauth(pending.provider, pending.idToken, true); return;
      }
      origSubmit();
    }
    go.addEventListener('click', submit2);
    form.addEventListener('submit', submit2);
    var oBox = el('div', 'au-oauth');
    if (CFG.GOOGLE_CLIENT_ID || CFG.MS_CLIENT_ID) {
      oBox.appendChild(el('div', 'au-or', t('au_or')));
      if (CFG.GOOGLE_CLIENT_ID) {
        var gHost = el('div', 'au-gbtn');
        oBox.appendChild(gHost);
        loadGoogle().then(function () {
          window.google.accounts.id.initialize({ client_id: CFG.GOOGLE_CLIENT_ID, callback: function (r) { if (r && r.credential) oauth('google', r.credential); } });
          window.google.accounts.id.renderButton(gHost, { theme: 'outline', size: 'large', text: 'continue_with', width: 280 });
        }).catch(function () { gHost.textContent = ''; });
      }
      if (CFG.MS_CLIENT_ID) {
        var mb = el('button', 'btn ghost au-ms', t('au_ms')); mb.type = 'button';
        mb.addEventListener('click', function () { msSignIn().then(function (tok) { oauth('microsoft', tok); }).catch(function () { err.className = 'status err'; err.textContent = t('au_oauth_fail'); }); });
        oBox.appendChild(mb);
      }
      body.appendChild(oBox);
    }
  }
  var gLoad = null;
  function loadGoogle() {
    if (gLoad) return gLoad;
    gLoad = new Promise(function (res, rej) {
      if (window.google && window.google.accounts) return res();
      var sc = document.createElement('script'); sc.src = 'https://accounts.google.com/gsi/client'; sc.async = true;
      sc.onload = function () { res(); }; sc.onerror = function () { gLoad = null; rej(new Error('load')); };
      document.head.appendChild(sc);
    });
    return gLoad;
  }
  function msSignIn() {
    return new Promise(function (res, rej) {
      var nonce = Array.prototype.map.call(crypto.getRandomValues(new Uint8Array(16)), function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
      var redirect = location.origin + location.pathname;
      var url = 'https://login.microsoftonline.com/common/oauth2/v2.0/authorize?client_id=' + encodeURIComponent(window.SS_BACKEND.MS_CLIENT_ID) +
        '&response_type=id_token&response_mode=fragment&scope=' + encodeURIComponent('openid profile email') +
        '&redirect_uri=' + encodeURIComponent(redirect) + '&nonce=' + nonce + '&prompt=select_account';
      var w = window.open(url, 'ssms', 'width=480,height=640');
      if (!w) return rej(new Error('popup'));
      var done = false;
      function fin(fn, v) { if (done) return; done = true; window.removeEventListener('message', onMsg); clearInterval(iv); fn(v); }
      function onMsg(ev) {
        if (ev.origin !== location.origin || !ev.data || !ev.data.ssms) return;
        var p = new URLSearchParams(String(ev.data.ssms).replace(/^#/, ''));
        var tok = p.get('id_token');
        if (!tok) return fin(rej, new Error('none'));
        try { var c = JSON.parse(atob(tok.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))); if (c.nonce !== nonce) return fin(rej, new Error('nonce')); } catch (e) { return fin(rej, e); }
        fin(res, tok);
      }
      window.addEventListener('message', onMsg);
      var iv = setInterval(function () { if (w.closed) fin(rej, new Error('closed')); }, 600);
    });
  }
  SS.onLoginClick = function (btn) { openLogin(btn); return true; };
  SS.onLogout = function () { applyRestriction(null); try { call('POST', '/api/logout'); } catch (e) {} SS.LS.del(TK); SS.LS.del('ss_user'); stopBeat(); };

  /* ---- Restore session on page load ---- */
  SS.LS.del('ss_user');
  SS.setUser(null);
  if (token()) {
    call('GET', '/api/me').then(function (r) {
      SS.setUser(r.user); applyRestriction(r.restriction); startBeat();
      var h = (location.hash || '').replace('#', '');
      if (h) window.dispatchEvent(new Event('hashchange'));
    }).catch(function (e) { if (!e.network) SS.LS.del(TK); });
  }

  /* ---- Activity tracking ---- */
  var LABEL = { term: 'AI Terminal', voice: 'Voice Assistant', ledger: 'Ledger', career: 'Career Counselor', vr: 'VR Hub', courses: 'Courses', classes: 'Classes', teachers: 'Organizations' };
  var USAGE = { ledger: 'ledger', career: 'career', vr: 'vr', courses: 'courses', classes: 'classes' };
  var curLabel = '', curDetail = '', beat = null;
  function quiet(p) { if (token()) p.catch(function () {}); }
  function sendActivity() {
    if (!SS.user() || !token() || !curLabel) return;
    quiet(call('POST', '/api/activity', { view: curLabel, detail: curDetail }));
  }
  function startBeat() { stopBeat(); beat = setInterval(function () { if (!document.hidden) sendActivity(); }, 60000); }
  function stopBeat() { if (beat) clearInterval(beat); beat = null; }
  if (token()) startBeat();
  SS.track = function (tool, detail) {
    if (!SS.user() || !token()) return;
    if (detail != null) curDetail = detail;
    if (tool) quiet(call('POST', '/api/usage', { tool: tool }));
    sendActivity();
  };
  SS.onView(function (name) {
    if (!SS.user() || !token()) return;
    curLabel = LABEL[name] || name; curDetail = '';
    var u = SS.user();
    var tool = USAGE[name]; if (name === 'teachers') tool = u.role === 'teacher' ? 'join' : 'teachers';
    if (tool) quiet(call('POST', '/api/usage', { tool: tool }));
    sendActivity();
  });
  SS.onAuth(function (ok) { if (!ok) { curLabel = ''; curDetail = ''; } });

  /* Count AI use and (for students in a class) save the tutor conversation for their teacher. */
  if (SS.AI) {
    var KIND = { main: 'tutor', flash: 'flash', syllabus: 'syl', exam: 'exam', career: null };
    var DETAIL = { main: 'Chatting with the AI tutor', flash: 'Making flashcards', syllabus: 'Analyzing a syllabus', exam: 'Making a practice exam', career: 'Talking to Waypoint' };
    var orig = SS.AI.chat;
    SS.AI.chat = async function (kind, messages, o) {
      var reply = await orig.apply(SS.AI, arguments);
      try {
        var voice = kind === 'main' && SS.currentView() === 'voice';
        var tool = voice ? 'voice' : KIND[kind];
        if (tool) SS.track(tool, voice ? 'Talking to the Voice Assistant' : DETAIL[kind]);
        else if (DETAIL[kind]) SS.track(null, DETAIL[kind]);
        var u = SS.user();
        if (kind === 'main' && u && u.role === 'student' && reply && token()) {
          var last = null; for (var i = messages.length - 1; i >= 0; i--) if (messages[i].role === 'user') { last = messages[i]; break; }
          if (last) quiet(call('POST', '/api/chatlog', { tool: voice ? 'voice' : 'tutor', messages: [{ role: 'user', content: String(last.content) }, { role: 'assistant', content: String(reply) }] }));
        }
      } catch (e) {}
      return reply;
    };
    var origJ = SS.AI.chatJSON;
    /* chatJSON calls the internal chat, so usage is not double counted here. */
    SS.AI.chatJSON = function (kind) { var p = origJ.apply(SS.AI, arguments); p.then(function () { var u = SS.user(); var tool = KIND[kind]; if (tool && u) SS.track(tool, DETAIL[kind]); }).catch(function () {}); return p; };
  }
})();
