/* Ledger: the study planner. Plans have a start date and an end date and are saved (on the server when logged in, otherwise on this device).
   New plans are built by the AI with steadily rising difficulty, and a study timer plays calming music (see music.js). */
(function () {
  'use strict';
  var SS = window.SS, el = SS.el, t = SS.t, $ = SS.$;
  var DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  var GRADES = [['elementary', 'lg_g_elem'], ['middle', 'lg_g_mid'], ['high', 'lg_g_high'], ['college', 'lg_g_col'], ['exam', 'lg_g_exam'], ['other', 'lg_g_other']];

  var TX = {
    lp_tab_plans: 'My study plans', lp_tab_session: 'Study session', lp_tab_options: 'Options',
    lp_new: 'Create a new study plan', lp_none: 'You have no study plans yet. Create one and the AI will build it for you.',
    lp_open: 'Open', lp_delete: 'Delete', lp_delete_q: 'Delete this study plan?', lp_deleted: 'Plan deleted.',
    lp_dates: '{a} to {b}', lp_starts_in: 'Starts in {n} days', lp_starts_tomorrow: 'Starts tomorrow', lp_day_of: 'Day {n} of {m}', lp_finished: 'Finished',
    lp_q_when: 'When will you study?', lp_q_when_s: 'Choose a start date and an end date. The AI spreads the topics across this time, from easy to hard.',
    lp_start_date: 'Start date', lp_end_date: 'End date', lp_2w: '2 weeks', lp_1m: '1 month', lp_3m: '3 months',
    lp_need_dates: 'Pick an end date on or after the start date (at most one year).', lp_create: 'Create plan',
    lp_building: 'The AI is building your plan…', lp_building_s: 'Topics are ordered from the basics to the hardest material.',
    lp_ai_fail: 'The AI could not be reached, so a standard easy-to-hard progression was used.',
    lp_saved_local: 'Saved on this device only (the server could not be reached).',
    lp_progression: 'Difficulty rises from level {a} to level {b}', lp_level: 'Level {n}/5',
    lp_roadmap: 'Roadmap, easy to hard', lp_day_view: 'Plan for a day', lp_rest: 'No studying planned on this day.', lp_out: 'This date is outside the plan.',
    lp_prev: 'Previous day', lp_next: 'Next day', lp_back: 'All plans', lp_start_session: 'Start a study session',
    lp_session_h: 'Study session', lp_session_s: 'Follow a day of your plan with a timer. Calming music plays while you study.',
    lp_pick_plan: 'Plan', lp_quick: 'Quick focus (25 min study, 5 min break)', lp_pick_day: 'Day', lp_blocks: 'Blocks',
    lp_begin: 'Start', lp_pause: 'Pause', lp_resume: 'Resume', lp_skip: 'Skip', lp_stop: 'Stop', lp_done: 'Session finished. Well done!', lp_again: 'Back',
    lp_now: 'Now', lp_up_next: 'Up next', lp_music_on: 'Music is on', lp_music_off: 'Music is off',
    lp_no_blocks: 'There is nothing to study on that day.',
    lp_opt_h: 'Options', lp_opt_music: 'Calming music', lp_opt_music_s: 'Turn this off to switch the music off entirely.',
    lp_opt_study: 'Play during study time', lp_opt_short: 'Play during short breaks', lp_opt_long: 'Play during long breaks',
    lp_opt_sound: 'Sound', lp_opt_vol: 'Volume', lp_opt_chime: 'Soft chime when a block ends', lp_opt_preview: 'Listen', lp_opt_stop: 'Stop',
    lp_snd_pads: 'Calm pads', lp_snd_keys: 'Gentle keys', lp_snd_rain: 'Soft rain',
    lp_opt_note: 'The music is made live by your browser, so it needs no download and works offline.',
    lp_prep: 'Prepare for my exam with my study plan', lp_prep_go: 'Start practice', lp_prep_pick: 'Choose a topic from your plan',
    lp_focus_on: 'Practising: {x}', lp_focus_rm: 'Stop', lp_prep_none: 'Create a study plan in the Ledger to practise its topics here.',
    lp_act_tutor: 'AI tutor', lp_act_voice: 'Voice', lp_act_exam: 'Practice exam', lp_practice: 'Practise this topic with',
    lp_stat_sessions: 'Study days', lp_saved_ok: 'Plan saved.'
  };
  Object.keys(TX).forEach(function (k) { Object.keys(window.I18N || {}).forEach(function (l) { if (window.I18N[l]) window.I18N[l][k] = TX[k]; }); });

  /* ---------- dates ---------- */
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function parse(s) { var p = String(s).split('-').map(Number); return new Date(p[0], p[1] - 1, p[2], 12, 0, 0); }
  function addDays(d, n) { var x = new Date(d.getTime()); x.setDate(x.getDate() + n); return x; }
  function dayKey(d) { return DAYS[(d.getDay() + 6) % 7]; }
  function diffDays(a, b) { return Math.round((parse(b) - parse(a)) / 86400000); }
  function nice(s) { try { return parse(s).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }); } catch (e) { return s; } }
  function niceShort(s) { try { return parse(s).toLocaleDateString(undefined, { day: 'numeric', month: 'short' }); } catch (e) { return s; } }

  /* ---------- storage ---------- */
  function useServer() { return !!(SS.api && SS.api.on && SS.api.on()); }
  function lsKey() { var u = SS.user(); return 'ss_plans_' + ((u && (u.id || u.name)) || 'guest'); }
  function lsRead() { try { return JSON.parse(SS.LS.get(lsKey()) || '[]') || []; } catch (e) { return []; } }
  function lsWrite(list) { SS.LS.set(lsKey(), JSON.stringify(list)); }
  function toWire(p) { return { name: p.name, startDate: p.startDate, endDate: p.endDate, data: { answers: p.answers, stages: p.stages, aiUsed: p.aiUsed } }; }
  function fromWire(r) { var d = r.data || {}; return { id: r.id, name: r.name, startDate: r.startDate, endDate: r.endDate, answers: d.answers || {}, stages: d.stages || {}, aiUsed: !!d.aiUsed, createdAt: r.createdAt }; }
  async function loadPlans() {
    if (useServer()) { try { var r = await SS.api.get('/api/plans'); return r.plans.map(fromWire); } catch (e) { return lsRead(); } }
    return lsRead();
  }
  async function savePlan(plan) {
    if (useServer()) {
      try { var r = await SS.api.post('/api/plans', toWire(plan)); return { plan: fromWire(r.plan), local: false }; }
      catch (e) { if (e && e.status === 400) throw e; }
    }
    plan.id = 'l' + Date.now().toString(36); plan.createdAt = Date.now();
    var list = lsRead(); list.unshift(plan); lsWrite(list);
    return { plan: plan, local: useServer() };
  }
  async function removePlan(plan) {
    if (useServer() && !/^l/.test(plan.id)) await SS.api.del('/api/plans/' + plan.id);
    else lsWrite(lsRead().filter(function (p) { return p.id !== plan.id; }));
  }

  /* ---------- the plan engine ---------- */
  function profile(a) {
    var g = a.grade;
    if (g === 'elementary' || a.age <= 10) return { study: 25, sb: 10, lb: 20, per: 2 };
    if (g === 'middle' || a.age <= 13) return { study: 35, sb: 10, lb: 20, per: 3 };
    if (g === 'high' || a.age <= 18) return { study: 45, sb: 10, lb: 20, per: 3 };
    return { study: 50, sb: 10, lb: 25, per: 4 };
  }
  function fmt(mins) {
    var h = Math.floor(mins / 60) % 24, m = mins % 60, ap = h >= 12 ? 'PM' : 'AM', h12 = h % 12; if (h12 === 0) h12 = 12;
    return h12 + ':' + (m < 10 ? '0' : '') + m + ' ' + ap;
  }
  function buildDay(startMins, totalMins, p, subjects, si) {
    var blocks = [], tt = startMins, remaining = totalMins, count = 0;
    while (remaining >= p.study) {
      blocks.push({ kind: 'study', label: subjects[si % subjects.length], start: tt, len: p.study });
      tt += p.study; remaining -= p.study; count++; si++;
      if (remaining <= 0) break;
      var isLong = count % p.per === 0, bl = isLong ? p.lb : p.sb, kind = isLong ? 'long' : 'short';
      if (remaining < bl && remaining < p.study) { if (remaining > 0) { blocks.push({ kind: kind, start: tt, len: remaining }); tt += remaining; remaining = 0; } break; }
      blocks.push({ kind: kind, start: tt, len: bl }); tt += bl; remaining -= bl;
    }
    return blocks;
  }
  /* Every study day between the start date and the end date, with its blocks. Topics come from plan.stages (easy to hard). */
  function sessionsOf(plan) {
    var a = plan.answers, out = [];
    Object.keys(plan.stages || {}).forEach(function (k) { plan.stages[k].forEach(function (x) { delete x._from; delete x._to; }); });
    if (!a || !a.subjects || !a.subjects.length || !a.days || !a.days.length) return out;
    var p = profile(a), parts = String(a.start || '16:00').split(':').map(Number), startMins = parts[0] * 60 + parts[1];
    var total = Math.round((a.hours || 1) * 60 / 5) * 5, si = 0;
    var end = parse(plan.endDate);
    for (var d = parse(plan.startDate); d <= end; d = addDays(d, 1)) {
      if (a.days.indexOf(dayKey(d)) < 0) continue;
      var blocks = buildDay(startMins, total, p, a.subjects, si);
      blocks.forEach(function (b) { if (b.kind === 'study') si++; });
      out.push({ date: ymd(d), blocks: blocks });
    }
    var cnt = {}, seen = {};
    out.forEach(function (s) { s.blocks.forEach(function (b) { if (b.kind === 'study') cnt[b.label] = (cnt[b.label] || 0) + 1; }); });
    out.forEach(function (s) {
      s.blocks.forEach(function (b) {
        if (b.kind !== 'study') return;
        var list = (plan.stages && plan.stages[b.label]) || [];
        var n = seen[b.label] || 0; seen[b.label] = n + 1;
        if (!list.length) return;
        var ix = Math.min(list.length - 1, Math.floor(n / cnt[b.label] * list.length));
        b.topic = list[ix].topic; b.difficulty = list[ix].difficulty; b.stage = ix;
        var st = list[ix]; st._from = st._from || s.date; st._to = s.date;
      });
    });
    return out;
  }
  function stageCounts(plan) {
    var cnt = {}; plan.stages = {};
    sessionsOf(plan).forEach(function (s) { s.blocks.forEach(function (b) { if (b.kind === 'study') cnt[b.label] = (cnt[b.label] || 0) + 1; }); });
    var out = {};
    Object.keys(cnt).forEach(function (k) { out[k] = Math.max(1, Math.min(cnt[k], Math.min(10, Math.max(3, Math.ceil(cnt[k] / 2))))); });
    return out;
  }
  var STANDARD = ['Foundations and key terms', 'Core concepts', 'Guided practice', 'Applying the ideas', 'Mixed practice', 'Harder problems', 'Exam-style questions', 'Tricky cases and review', 'Timed practice', 'Full mock test'];
  function fallbackStages(n) {
    var out = [];
    for (var i = 0; i < n; i++) {
      var ti = n === 1 ? 0 : Math.round(i * (STANDARD.length - 1) / (n - 1));
      out.push({ topic: STANDARD[ti], difficulty: n === 1 ? 1 : 1 + Math.round(i * 4 / (n - 1)) });
    }
    return out;
  }
  function cleanStages(raw, n) {
    if (!Array.isArray(raw) || raw.length < 1) return null;
    var list = raw.slice(0, n).map(function (x) { return { topic: String((x && (x.topic || x.title || x.name)) || '').trim().slice(0, 120), difficulty: Math.round(Number(x && x.difficulty)) }; });
    if (list.some(function (x) { return !x.topic; }) || list.length < n) return null;
    var prev = 1;
    list.forEach(function (x) { var d = isNaN(x.difficulty) ? prev : Math.min(5, Math.max(1, x.difficulty)); x.difficulty = Math.max(prev, d); prev = x.difficulty; });
    if (n >= 3 && list[n - 1].difficulty === list[0].difficulty) list.forEach(function (x, i) { x.difficulty = fallbackStages(n)[i].difficulty; });
    return list;
  }
  async function makeStages(plan, counts) {
    var a = plan.answers, used = false, stages = {};
    try {
      var data = await SS.AI.chatJSON('syllabus', [
        { role: 'system', content: 'You design study plans in which the difficulty rises steadily. Reply with ONLY a JSON object: {"stages":{"<subject>":[{"topic":"...","difficulty":1}]}}. Use exactly the subject names you are given. For each subject give exactly the number of stages requested, in the order they should be studied. "difficulty" is an integer from 1 (introductory) to 5 (advanced) and never decreases from one stage to the next; with three or more stages the last must be harder than the first. Topics are specific (under 12 words), suited to the student\'s age and level, begin with fundamentals and finish with the hardest material or exam-style practice for the goal. Write every topic in ' + SS.aiLang() + '.' },
        { role: 'user', content: JSON.stringify({ student: { age: a.age, level: a.grade }, goal: a.goals, plan_from: plan.startDate, plan_to: plan.endDate, subjects: counts }) }
      ]);
      var src = (data && (data.stages || data)) || {};
      Object.keys(counts).forEach(function (k) {
        var key = Object.keys(src).filter(function (x) { return x.toLowerCase() === k.toLowerCase(); })[0];
        var c = key ? cleanStages(src[key], counts[k]) : null;
        if (c) { stages[k] = c; used = true; }
      });
    } catch (e) { used = false; }
    Object.keys(counts).forEach(function (k) { if (!stages[k]) stages[k] = fallbackStages(counts[k]); });
    return { stages: stages, aiUsed: used };
  }

  /* ---------- screen state ---------- */
  var root, tabsEl, body, tab = 'plans', mode = 'list', plans = null, openPlan = null, viewDate = null;
  var answers = blank(), step = 0, card, prog;
  function blank() { return { name: '', age: null, grade: '', goals: '', subjects: [], days: [], hours: 2, start: '16:00', startDate: ymd(new Date()), endDate: ymd(addDays(new Date(), 27)) }; }

  function paintTabs() {
    tabsEl.textContent = '';
    [['plans', 'lp_tab_plans'], ['session', 'lp_tab_session'], ['options', 'lp_tab_options']].forEach(function (x) {
      var b = el('button', 'lg-tab' + (tab === x[0] ? ' active' : ''), t(x[1])); b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', String(tab === x[0]));
      b.addEventListener('click', function () { if (tab === x[0]) return; tab = x[0]; if (tab === 'plans' && mode === 'new') mode = 'list'; render(); });
      tabsEl.appendChild(b);
    });
  }
  function render() {
    paintTabs(); body.textContent = ''; prog.textContent = '';
    if (tab === 'plans') {
      if (mode === 'new') drawStep(); else if (mode === 'view' && openPlan) drawPlan(); else drawList();
    } else if (tab === 'session') drawSession(); else drawOptions();
    SS.applyI18n(body);
  }

  /* ---------- plan list ---------- */
  async function drawList() {
    mode = 'list';
    var wrap = el('div', 'lg-list'); body.appendChild(wrap);
    var add = el('button', 'btn', t('lp_new')); add.type = 'button';
    add.addEventListener('click', function () { var last = plans && plans[0]; answers = blank(); if (last && last.answers) answers.name = last.answers.name || ''; step = 0; mode = 'new'; render(); });
    wrap.appendChild(add);
    if (plans === null) { wrap.appendChild(el('p', 'hint', t('gen_wait'))); plans = await loadPlans(); if (tab !== 'plans' || mode !== 'list') return; body.textContent = ''; return drawList(); }
    if (!plans.length) { wrap.appendChild(el('p', 'sc-empty', t('lp_none'))); return; }
    var today = ymd(new Date());
    var grid = el('div', 'lg-plans'); wrap.appendChild(grid);
    plans.forEach(function (p) {
      var c = el('article', 'lg-plan');
      c.appendChild(el('h3', null, p.name));
      c.appendChild(el('p', 'hint', t('lp_dates', { a: nice(p.startDate), b: nice(p.endDate) })));
      var status = today < p.startDate ? (diffDays(today, p.startDate) === 1 ? t('lp_starts_tomorrow') : t('lp_starts_in', { n: diffDays(today, p.startDate) })) :
        today > p.endDate ? t('lp_finished') : t('lp_day_of', { n: diffDays(p.startDate, today) + 1, m: diffDays(p.startDate, p.endDate) + 1 });
      c.appendChild(el('p', 'lg-status', status));
      var chips = el('div', 'chips'); (p.answers.subjects || []).forEach(function (s) { chips.appendChild(el('span', 'chip', s)); }); c.appendChild(chips);
      var row = el('div', 'rs-actions');
      var o = el('button', 'btn', t('lp_open')); o.type = 'button'; o.addEventListener('click', function () { openPlan = p; viewDate = null; mode = 'view'; render(); });
      var d = el('button', 'btn ghost sm danger', t('lp_delete')); d.type = 'button';
      d.addEventListener('click', async function () {
        if (!confirm(t('lp_delete_q'))) return;
        try { await removePlan(p); plans = plans.filter(function (x) { return x.id !== p.id; }); SS.toast(t('lp_deleted')); render(); } catch (e) { SS.toast(e.message); }
      });
      row.append(o, d); c.appendChild(row); grid.appendChild(c);
    });
  }

  /* ---------- the wizard ---------- */
  var STEPS = [stepName, stepAge, stepGoal, stepSubjects, stepDays, stepRhythm, stepDates];
  function drawStep() {
    card = el('div', 'lg-card'); body.appendChild(card); buildProgress(); STEPS[step](); SS.applyI18n(card);
  }
  function buildProgress() { prog.textContent = ''; STEPS.forEach(function (_, i) { prog.appendChild(el('span', 'dot' + (i === step ? ' active' : i < step ? ' done' : ''))); }); }
  function head(titleKey, subKey, vars) { card.appendChild(el('h2', 'q-title', t(titleKey, vars))); card.appendChild(el('p', 'sub', t(subKey))); }
  function nav(canNext, nextKey, onNext) {
    var row = el('div', 'nav-row');
    var back = el('button', 'btn ghost', t('lg_back')); back.type = 'button';
    back.addEventListener('click', function () { if (step === 0) { mode = 'list'; render(); } else { step--; render(); } });
    var next = el('button', 'btn', t(nextKey || 'lg_next')); next.type = 'button'; next.disabled = !canNext;
    next.addEventListener('click', onNext || go);
    row.append(back, next); card.appendChild(row); return next;
  }
  function go() { if (step < STEPS.length - 1) { step++; render(); } }
  function field(labelKey, control) {
    var w = el('div', 'field'); var l = el('label', null, t(labelKey)); control.id = control.id || ('lg_' + Math.random().toString(36).slice(2, 8)); l.htmlFor = control.id;
    w.append(l, control); card.appendChild(w); return control;
  }
  function stepName() {
    head('lg_q_name', 'lg_q_name_s');
    var inp = el('input'); inp.type = 'text'; inp.value = answers.name; inp.placeholder = t('lg_name_ph'); inp.setAttribute('aria-label', t('lg_q_name')); card.appendChild(inp);
    var next = nav(!!answers.name);
    inp.addEventListener('input', function () { answers.name = inp.value.trim(); next.disabled = !answers.name; });
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter' && answers.name) go(); });
    inp.focus();
  }
  function stepAge() {
    head('lg_q_age', 'lg_q_age_s', { name: answers.name });
    var age = el('input'); age.type = 'number'; age.min = 5; age.max = 99; age.value = answers.age || ''; field('lg_age', age);
    var sel = el('select');
    GRADES.forEach(function (g) { var o = el('option', null, t(g[1])); o.value = g[0]; if (answers.grade === g[0]) o.selected = true; sel.appendChild(o); });
    field('lg_grade', sel);
    var next = nav(false);
    function check() { answers.age = parseInt(age.value, 10) || null; answers.grade = sel.value; next.disabled = !(answers.age && answers.grade); }
    age.addEventListener('input', check); sel.addEventListener('change', check);
    if (!answers.grade) answers.grade = sel.value; check();
  }
  function stepGoal() {
    head('lg_q_goal', 'lg_q_goal_s');
    var inp = el('input'); inp.type = 'text'; inp.value = answers.goals; inp.placeholder = t('lg_goal_ph'); inp.setAttribute('aria-label', t('lg_q_goal')); card.appendChild(inp);
    var next = nav(!!answers.goals.trim());
    inp.addEventListener('input', function () { answers.goals = inp.value.trim(); next.disabled = !answers.goals; });
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter' && answers.goals) go(); });
    inp.focus();
  }
  function stepSubjects() {
    head('lg_q_subj', 'lg_q_subj_s');
    var ci = el('div', 'chip-input');
    var inp = el('input'); inp.type = 'text'; inp.placeholder = t('lg_subj_ph'); inp.setAttribute('aria-label', t('lg_q_subj'));
    var add = el('button', 'chip-add', '+'); add.type = 'button'; add.setAttribute('aria-label', '+');
    ci.append(inp, add);
    var chips = el('div', 'chips'); card.append(ci, chips);
    var next = nav(answers.subjects.length > 0);
    function renderChips() {
      chips.textContent = '';
      answers.subjects.forEach(function (s, i) {
        var c = el('span', 'chip', s + ' '); var rm = el('button', null, '×'); rm.type = 'button'; rm.setAttribute('aria-label', '×');
        rm.addEventListener('click', function () { answers.subjects.splice(i, 1); renderChips(); next.disabled = answers.subjects.length === 0; });
        c.appendChild(rm); chips.appendChild(c);
      });
    }
    function addSubject() { var v = inp.value.trim().slice(0, 40); if (v && answers.subjects.length < 8 && answers.subjects.indexOf(v) < 0) { answers.subjects.push(v); inp.value = ''; renderChips(); next.disabled = false; } }
    add.addEventListener('click', addSubject);
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); addSubject(); } });
    renderChips(); inp.focus();
  }
  function stepDays() {
    head('lg_q_days', 'lg_q_days_s');
    var dp = el('div', 'daypick'), next;
    DAYS.forEach(function (d) {
      var l = el('label'); var cb = el('input'); cb.type = 'checkbox'; cb.checked = answers.days.indexOf(d) > -1;
      cb.addEventListener('change', function () {
        if (cb.checked) answers.days.push(d); else answers.days = answers.days.filter(function (x) { return x !== d; });
        next.disabled = answers.days.length === 0;
      });
      l.append(cb, el('span', null, t('d_' + d))); dp.appendChild(l);
    });
    card.appendChild(dp); next = nav(answers.days.length > 0);
  }
  function stepRhythm() {
    head('lg_q_rhythm', 'lg_q_rhythm_s');
    var h = el('input'); h.type = 'number'; h.min = 0.5; h.max = 10; h.step = 0.5; h.value = answers.hours; field('lg_hours', h);
    var s = el('input'); s.type = 'time'; s.value = answers.start; field('lg_start', s);
    card.appendChild(el('p', 'hint', t('lg_tip')));
    function sync() { answers.hours = Math.min(10, Math.max(0.5, parseFloat(h.value) || 1)); answers.start = s.value || '16:00'; }
    h.addEventListener('input', sync); s.addEventListener('input', sync);
    nav(true, 'lg_next', function () { sync(); step++; render(); });
  }
  function stepDates() {
    head('lp_q_when', 'lp_q_when_s');
    var a = el('input'); a.type = 'date'; a.min = ymd(new Date()); a.value = answers.startDate; field('lp_start_date', a);
    var b = el('input'); b.type = 'date'; b.value = answers.endDate; field('lp_end_date', b);
    var quick = el('div', 'chips');
    [['lp_2w', 14], ['lp_1m', 30], ['lp_3m', 90]].forEach(function (q) {
      var c = el('button', 'chip', t(q[0])); c.type = 'button';
      c.addEventListener('click', function () { b.value = ymd(addDays(parse(a.value || ymd(new Date())), q[1] - 1)); sync(); });
      quick.appendChild(c);
    });
    card.appendChild(quick);
    var warn = el('p', 'status err'); card.appendChild(warn);
    var next = nav(false, 'lp_create', create);
    function valid() { return a.value && b.value && b.value >= a.value && a.value >= ymd(new Date()) && diffDays(a.value, b.value) <= 365; }
    function sync() { answers.startDate = a.value; answers.endDate = b.value; var ok = valid(); next.disabled = !ok; warn.textContent = ok || !(a.value && b.value) ? '' : t('lp_need_dates'); }
    a.addEventListener('input', sync); b.addEventListener('input', sync); sync();
  }
  async function create() {
    var a = JSON.parse(JSON.stringify(answers));
    var plan = { name: (a.goals || a.subjects.join(', ')).slice(0, 60), startDate: a.startDate, endDate: a.endDate, answers: a, stages: {}, aiUsed: false };
    card.textContent = ''; prog.textContent = '';
    card.appendChild(el('h2', 'q-title', t('lp_building'))); card.appendChild(el('p', 'sub', t('lp_building_s'))); card.appendChild(el('div', 'lg-spin'));
    var counts = stageCounts(plan);
    if (!Object.keys(counts).length) { SS.toast(t('lp_no_blocks')); step = 5; render(); return; }
    var r = await makeStages(plan, counts);
    plan.stages = r.stages; plan.aiUsed = r.aiUsed;
    try {
      var saved = await savePlan(plan);
      if (plans === null) plans = []; plans.unshift(saved.plan);
      SS.toast(!r.aiUsed ? t('lp_ai_fail') : saved.local ? t('lp_saved_local') : t('lp_saved_ok') || '');
      openPlan = saved.plan; viewDate = null; mode = 'view'; render();
    } catch (e) { SS.toast(e.message); step = STEPS.length - 1; render(); }
  }

  /* ---------- viewing a plan ---------- */
  function levelPill(n) { return el('span', 'lg-level l' + n, t('lp_level', { n: n })); }
  function drawPlan() {
    var plan = openPlan, sessions = sessionsOf(plan), today = ymd(new Date());
    var back = el('button', 'btn ghost sm', t('lp_back')); back.type = 'button'; back.addEventListener('click', function () { mode = 'list'; render(); });
    body.appendChild(back);
    body.appendChild(el('h2', 'q-title', plan.name));
    body.appendChild(el('p', 'sub', t('lp_dates', { a: nice(plan.startDate), b: nice(plan.endDate) })));
    var all = []; Object.keys(plan.stages || {}).forEach(function (k) { plan.stages[k].forEach(function (s) { all.push(s.difficulty); }); });
    if (all.length) body.appendChild(el('p', 'hint', t('lp_progression', { a: Math.min.apply(null, all), b: Math.max.apply(null, all) }) + (plan.aiUsed ? ' · AI' : '')));
    var total = diffDays(plan.startDate, plan.endDate) + 1, pastDays = Math.min(total, Math.max(0, diffDays(plan.startDate, today) + 1));
    var bar = el('div', 'lg-bar'); var fill = el('div', 'lg-fill'); fill.style.width = Math.round(pastDays / total * 100) + '%'; bar.appendChild(fill); body.appendChild(bar);
    var a = plan.answers, week = (a.hours * a.days.length).toFixed(1);
    var sum = el('div', 'summary');
    [[week + ' h', 'lg_stat_week'], [a.days.length, 'lg_stat_days'], [a.subjects.length, 'lg_stat_subj'], [sessions.length, 'lp_stat_sessions']].forEach(function (x) {
      var s = el('div', 'stat'); s.appendChild(el('div', 'num', String(x[0]))); s.appendChild(el('div', 'lbl', t(x[1]))); sum.appendChild(s);
    });
    body.appendChild(sum);
    var act = el('div', 'rs-actions');
    var st = el('button', 'btn', t('lp_start_session')); st.type = 'button'; st.addEventListener('click', function () { selPlan = plan.id; selDate = null; tab = 'session'; render(); });
    var pr = el('button', 'btn ghost', t('lg_print')); pr.type = 'button'; pr.addEventListener('click', function () { try { window.print(); } catch (e) {} });
    act.append(st, pr); body.appendChild(act);

    body.appendChild(el('h3', 'lg-sub', t('lp_day_view')));
    if (!viewDate) viewDate = today >= plan.startDate && today <= plan.endDate ? today : plan.startDate;
    var nav2 = el('div', 'lg-datenav');
    var pv = el('button', 'btn ghost sm', '‹'); pv.type = 'button'; pv.setAttribute('aria-label', t('lp_prev'));
    var nx = el('button', 'btn ghost sm', '›'); nx.type = 'button'; nx.setAttribute('aria-label', t('lp_next'));
    var di = el('input'); di.type = 'date'; di.min = plan.startDate; di.max = plan.endDate; di.value = viewDate; di.setAttribute('aria-label', t('lp_day_view'));
    function setDate(v) { if (v && v >= plan.startDate && v <= plan.endDate) { viewDate = v; paintDay(); di.value = v; } }
    pv.addEventListener('click', function () { setDate(ymd(addDays(parse(viewDate), -1))); }); nx.addEventListener('click', function () { setDate(ymd(addDays(parse(viewDate), 1))); });
    di.addEventListener('change', function () { setDate(di.value); });
    nav2.append(pv, di, nx); body.appendChild(nav2);
    var dayBox = el('div', 'timeline'); body.appendChild(dayBox);
    function paintDay() {
      dayBox.textContent = '';
      var s = sessions.filter(function (x) { return x.date === viewDate; })[0];
      if (!s) { dayBox.appendChild(el('p', 'sc-empty', viewDate < plan.startDate || viewDate > plan.endDate ? t('lp_out') : t('lp_rest'))); return; }
      s.blocks.forEach(function (b) { dayBox.appendChild(blockRow(b, { plan: plan, date: viewDate })); });
    }
    paintDay();

    body.appendChild(el('h3', 'lg-sub', t('lp_roadmap')));
    var rm = el('div', 'lg-road');
    Object.keys(plan.stages || {}).forEach(function (k) {
      var col = el('div', 'lg-roadcol'); col.appendChild(el('h4', null, k));
      plan.stages[k].forEach(function (s, i) {
        var r = el('div', 'lg-stage'); var left = el('div'); left.appendChild(el('div', 'what', (i + 1) + '. ' + s.topic));
        if (s._from) left.appendChild(el('div', 'type', niceShort(s._from) + (s._to !== s._from ? ' – ' + niceShort(s._to) : '')));
        r.appendChild(left); r.appendChild(levelPill(s.difficulty)); col.appendChild(r);
      });
      rm.appendChild(col);
    });
    body.appendChild(rm);
  }
  function blockRow(b, ctx) {
    var row = el('div', 'block ' + b.kind);
    row.appendChild(el('div', 'bar'));
    row.appendChild(el('div', 'time', fmt(b.start) + ' – ' + fmt(b.start + b.len)));
    var info = el('div');
    var label = b.kind === 'study' ? b.label : t(b.kind === 'long' ? 'lg_long' : 'lg_short');
    info.appendChild(el('div', 'what', label));
    var sub = b.kind === 'study' ? (b.topic ? b.topic : t('lg_focus')) : t(b.kind === 'long' ? 'lg_long_s' : 'lg_short_s');
    info.appendChild(el('div', 'type', sub + ' · ' + t('lg_min', { n: b.len })));
    row.appendChild(info);
    if (b.kind === 'study' && b.difficulty) row.appendChild(levelPill(b.difficulty));
    if (ctx && b.kind === 'study' && b.topic) {
      var item = { plan: ctx.plan.name, goal: ctx.plan.answers.goals || '', endDate: ctx.plan.endDate, date: ctx.date, subject: b.label, topic: b.topic, difficulty: b.difficulty || 1 };
      var ac = el('div', 'lg-acts'); ac.appendChild(el('span', 'hint', t('lp_practice')));
      [['tutor', 'lp_act_tutor'], ['voice', 'lp_act_voice'], ['exam', 'lp_act_exam']].forEach(function (x) {
        var bt = el('button', 'btn ghost sm', t(x[1])); bt.type = 'button'; bt.addEventListener('click', function () { practice(item, x[0]); }); ac.appendChild(bt);
      });
      row.classList.add('has-acts'); row.appendChild(ac);
    }
    return row;
  }

  /* ---------- study session (timer + music) ---------- */
  var selPlan = '', selDate = null;
  var run = null; // { blocks, i, left (ms), running, last, id, label }
  var MS = function () { return Number(window.SS_TIMER_MS_PER_MIN) || 60000; };
  function quickBlocks() {
    var b = [], tt = 0;
    [['study', 25], ['short', 5], ['study', 25], ['short', 5], ['study', 25], ['short', 5], ['study', 25], ['long', 15]].forEach(function (x) { b.push({ kind: x[0], label: 'Focus', start: 16 * 60 + tt, len: x[1] }); tt += x[1]; });
    return b;
  }
  function planById(id) { return (plans || []).filter(function (p) { return p.id === id; })[0]; }
  function drawSession() {
    if (plans === null) { body.appendChild(el('p', 'hint', t('gen_wait'))); loadPlans().then(function (l) { plans = l; if (tab === 'session') render(); }); return; }
    var wrap = el('div', 'lg-card wide'); body.appendChild(wrap);
    if (run) return drawRunner(wrap);
    if (done) { done = false; var ok = el('p', 'lg-done', '✓ ' + t('lp_done')); ok.setAttribute('role', 'status'); wrap.appendChild(ok); }
    wrap.appendChild(el('h2', 'q-title', t('lp_session_h'))); wrap.appendChild(el('p', 'sub', t('lp_session_s')));
    var ps = el('select'); ps.id = 'lgSelPlan';
    var q = el('option', null, t('lp_quick')); q.value = ''; ps.appendChild(q);
    plans.forEach(function (p) { var o = el('option', null, p.name + ' (' + niceShort(p.startDate) + ' – ' + niceShort(p.endDate) + ')'); o.value = p.id; ps.appendChild(o); });
    if (!selPlan && plans.length) selPlan = plans[0].id;
    ps.value = planById(selPlan) ? selPlan : ''; selPlan = ps.value;
    var f1 = el('div', 'field'); var l1 = el('label', null, t('lp_pick_plan')); l1.htmlFor = ps.id; f1.append(l1, ps); wrap.appendChild(f1);
    var dateF = el('div', 'field'); var di = el('input'); di.type = 'date'; di.id = 'lgSelDate'; var l2 = el('label', null, t('lp_pick_day')); l2.htmlFor = di.id; dateF.append(l2, di); wrap.appendChild(dateF);
    var list = el('div', 'timeline'); wrap.appendChild(list);
    var go = el('button', 'btn', t('lp_begin')); go.type = 'button'; wrap.appendChild(go);
    var cur = [];
    function paint() {
      list.textContent = ''; cur = [];
      var plan = planById(selPlan); dateF.hidden = !plan;
      if (!plan) { cur = quickBlocks(); }
      else {
        var ss = sessionsOf(plan), today = ymd(new Date());
        if (!selDate || selDate < plan.startDate || selDate > plan.endDate) {
          var nxt = ss.filter(function (s) { return s.date >= today; })[0] || ss[0]; selDate = nxt ? nxt.date : plan.startDate;
        }
        di.min = plan.startDate; di.max = plan.endDate; di.value = selDate;
        var s = ss.filter(function (x) { return x.date === selDate; })[0]; cur = s ? s.blocks : [];
      }
      if (!cur.length) list.appendChild(el('p', 'sc-empty', t('lp_rest')));
      var cplan = planById(selPlan); cur.forEach(function (b) { list.appendChild(blockRow(b, cplan ? { plan: cplan, date: selDate } : null)); });
      go.disabled = !cur.length;
    }
    ps.addEventListener('change', function () { selPlan = ps.value; selDate = null; paint(); });
    di.addEventListener('change', function () { selDate = di.value; paint(); });
    go.addEventListener('click', function () { startRun(cur, selPlan ? (planById(selPlan) || {}).name : t('lp_quick')); });
    paint();
  }
  function startRun(blocks, label) {
    run = { blocks: blocks, i: 0, left: blocks[0].len * MS(), running: true, last: performance.now(), label: label || '' };
    SS.music.phase(blocks[0].kind);
    run.id = setInterval(tick, 250);
    render();
  }
  function endRun(finished) {
    if (run) clearInterval(run.id);
    var was = run; run = null; SS.music.stop();
    if (finished && was) { done = true; } else done = false;
    if (tab === 'session') render();
  }
  var done = false;
  function tick() {
    if (!run) return;
    var n = performance.now(), dt = n - run.last; run.last = n;
    if (run.running) run.left -= dt;
    if (run.left <= 0) { advance(); return; }
    paintTime();
  }
  function advance() {
    if (!run) return;
    SS.music.chime();
    run.i++;
    if (run.i >= run.blocks.length) { endRun(true); return; }
    run.left = run.blocks[run.i].len * MS(); run.last = performance.now();
    SS.music.phase(run.running ? run.blocks[run.i].kind : null);
    if (tab === 'session') render();
  }
  function paintTime() {
    var tm = $('#lgTime', body), pb = $('#lgRunFill', body); if (!tm || !run) return;
    var s = Math.max(0, Math.ceil(run.left / 1000)), m = Math.floor(s / 60);
    tm.textContent = pad(m) + ':' + pad(s % 60);
    var b = run.blocks[run.i]; if (pb) pb.style.width = Math.round((1 - run.left / (b.len * MS())) * 100) + '%';
  }
  function drawRunner(wrap) {
    var b = run.blocks[run.i];
    wrap.classList.add('lg-run', b.kind);
    wrap.appendChild(el('p', 'hint', run.label));
    wrap.appendChild(el('div', 'lg-runkind', b.kind === 'study' ? t('lg_focus') : t(b.kind === 'long' ? 'lg_long' : 'lg_short')));
    var tm = el('div', 'lg-time', '00:00'); tm.id = 'lgTime'; tm.setAttribute('role', 'timer'); wrap.appendChild(tm);
    var bar = el('div', 'lg-bar'); var fill = el('div', 'lg-fill'); fill.id = 'lgRunFill'; bar.appendChild(fill); wrap.appendChild(bar);
    if (b.kind === 'study') { wrap.appendChild(el('p', 'what', b.label + (b.topic ? ' · ' + b.topic : ''))); if (b.difficulty) wrap.appendChild(levelPill(b.difficulty)); }
    var ms = SS.music.settings(), snd = SS.music.state();
    wrap.appendChild(el('p', 'hint', (ms.on && ((b.kind === 'study' && ms.study) || (b.kind === 'short' && ms.short) || (b.kind === 'long' && ms.long)) ? '♪ ' + t('lp_music_on') : t('lp_music_off'))));
    var row = el('div', 'rs-actions');
    var pz = el('button', 'btn', t(run.running ? 'lp_pause' : 'lp_resume')); pz.type = 'button';
    pz.addEventListener('click', function () { run.running = !run.running; run.last = performance.now(); SS.music.phase(run.running ? b.kind : null); render(); });
    var sk = el('button', 'btn ghost', t('lp_skip')); sk.type = 'button'; sk.addEventListener('click', advance);
    var sp = el('button', 'btn ghost danger', t('lp_stop')); sp.type = 'button'; sp.addEventListener('click', function () { endRun(false); });
    row.append(pz, sk, sp); wrap.appendChild(row);
    var nxt = run.blocks.slice(run.i + 1, run.i + 4);
    if (nxt.length) { wrap.appendChild(el('h3', 'lg-sub', t('lp_up_next'))); var tl = el('div', 'timeline'); nxt.forEach(function (x) { tl.appendChild(blockRow(x)); }); wrap.appendChild(tl); }
    paintTime();
  }

  /* ---------- options ---------- */
  function drawOptions() {
    var wrap = el('div', 'lg-card wide'); body.appendChild(wrap);
    wrap.appendChild(el('h2', 'q-title', t('lp_opt_h')));
    var s = SS.music.settings();
    function check(key, labelKey, hintKey) {
      var l = el('label', 'check'); var cb = el('input'); cb.type = 'checkbox'; cb.checked = !!s[key]; cb.id = 'lgo_' + key;
      var sp = el('span', null, t(labelKey)); l.append(cb, sp);
      if (hintKey) { var w = el('div'); w.append(l, el('p', 'hint', t(hintKey))); wrap.appendChild(w); } else wrap.appendChild(l);
      cb.addEventListener('change', function () { var p = {}; p[key] = cb.checked; s = SS.music.save(p); if (key === 'on') syncDisabled(); });
      return cb;
    }
    var master = check('on', 'lp_opt_music', 'lp_opt_music_s');
    var sub = el('div', 'lg-opts'); wrap.appendChild(sub);
    var prev = wrap; wrap = sub;
    var subs = [check('study', 'lp_opt_study'), check('short', 'lp_opt_short'), check('long', 'lp_opt_long')];
    var sel = el('select'); sel.id = 'lgo_track';
    SS.music.tracks.forEach(function (k) { var o = el('option', null, t('lp_snd_' + k)); o.value = k; if (s.track === k) o.selected = true; sel.appendChild(o); });
    var f = el('div', 'field'); var lb = el('label', null, t('lp_opt_sound')); lb.htmlFor = sel.id; f.append(lb, sel); wrap.appendChild(f);
    var pv = el('button', 'btn ghost sm', t('lp_opt_preview')); pv.type = 'button'; pv.id = 'lgo_preview';
    var playing = false;
    pv.addEventListener('click', function () { if (playing) { SS.music.stop(); playing = false; pv.textContent = t('lp_opt_preview'); } else { if (SS.music.preview(sel.value)) { playing = true; pv.textContent = t('lp_opt_stop'); setTimeout(function () { playing = false; pv.textContent = t('lp_opt_preview'); }, 7000); } } });
    sel.addEventListener('change', function () { s = SS.music.save({ track: sel.value }); if (playing) SS.music.preview(sel.value); });
    wrap.appendChild(pv);
    var vf = el('div', 'field'); var vr = el('input'); vr.type = 'range'; vr.min = 0; vr.max = 100; vr.value = Math.round(s.volume * 100); vr.id = 'lgo_vol'; var vl = el('label', null, t('lp_opt_vol')); vl.htmlFor = vr.id; vf.append(vl, vr); wrap.appendChild(vf);
    vr.addEventListener('input', function () { s = SS.music.save({ volume: vr.value / 100 }); });
    var chime = check('chime', 'lp_opt_chime');
    wrap = prev; wrap.appendChild(el('p', 'hint', t('lp_opt_note')));
    function syncDisabled() { var off = !master.checked; [].concat(subs, [sel, pv, vr]).forEach(function (n) { n.disabled = off; }); sub.classList.toggle('off', off); }
    syncDisabled();
  }


  /* ---------- connection to the AI tutor, voice assistant and exam generator ---------- */
  var focusCbs = [], focusNow = null;
  function clean(x, n) { return String(x == null ? '' : x).replace(/[\r\n]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n || 120); }
  SS.focus = {
    get: function () { return focusNow; },
    set: function (f) { focusNow = f ? { plan: clean(f.plan, 80), goal: clean(f.goal, 120), endDate: clean(f.endDate, 10), subject: clean(f.subject, 60), topic: clean(f.topic, 140), difficulty: Math.min(5, Math.max(1, Math.round(Number(f.difficulty)) || 1)) } : null; focusCbs.forEach(function (c) { try { c(focusNow); } catch (e) {} }); },
    clear: function () { SS.focus.set(null); },
    onChange: function (c) { focusCbs.push(c); },
    /* Added to the tutor's instructions while a plan topic is selected. */
    block: function () {
      var f = focusNow; if (!f) return '';
      return '\nSTUDY PLAN CONTEXT: The student is preparing for an exam' + (f.goal ? ' (their goal: ' + f.goal + ')' : '') + (f.endDate ? ' and their plan ends on ' + f.endDate : '') + '. Current focus: ' + f.subject + ', topic "' + f.topic + '", difficulty level ' + f.difficulty + ' of 5 (1 introductory, 5 advanced). ' +
        'Help them prepare for the exam on this topic at this level. Ask ONE exam-style practice question at a time on this topic and wait for their answer. Then follow the rules above: say whether the reasoning is on track, give a hint if it is not, and confirm and ask them to explain once they get it right. After two good answers in a row, ask a slightly harder question; if they struggle, step back to an easier one. Do not give the answer to a question before the student has attempted it. Stay on this topic unless the student asks for something else.';
    }
  };
  async function topicsNow() {
    if (plans === null) plans = await loadPlans();
    var today = ymd(new Date()), out = [];
    plans.forEach(function (p) {
      if (p.endDate < today) return;
      var s = sessionsOf(p).filter(function (x) { return x.date >= today; })[0]; if (!s) return;
      var seen = {};
      s.blocks.forEach(function (b) {
        if (b.kind !== 'study' || !b.topic || seen[b.label + '|' + b.topic]) return; seen[b.label + '|' + b.topic] = 1;
        out.push({ plan: p.name, goal: (p.answers && p.answers.goals) || '', endDate: p.endDate, date: s.date, subject: b.label, topic: b.topic, difficulty: b.difficulty || 1 });
      });
    });
    return out;
  }
  function levelDiff(n) { return n <= 2 ? 'easy' : n >= 4 ? 'hard' : 'medium'; }
  function practice(item, kind) {
    SS.focus.set(item);
    var f = SS.focus.get();
    var msg = 'I am preparing for my exam. Please start with a practice question on ' + f.subject + ': ' + f.topic + ' (level ' + f.difficulty + ' of 5).';
    if (kind === 'exam') {
      SS.showView('term');
      if (SS.tools.openTab) SS.tools.openTab('exam');
      if (SS.tools.examStart) SS.tools.examStart(f.subject + ': ' + f.topic + (f.goal ? ' (' + f.goal + ')' : ''), levelDiff(f.difficulty));
    } else if (kind === 'voice') {
      SS.showView('voice');
      if (SS.tools.voiceStart) SS.tools.voiceStart(msg);
    } else {
      SS.showView('term');
      if (SS.tools.practice) SS.tools.practice(msg);
    }
  }
  /* A small bar for the tutor and voice pages: pick a topic from the Ledger plan and start practising it. */
  function picker(kind) {
    var bar = el('div', 'syl-bar lg-pick'); bar.hidden = true;
    var title = el('span', 'lg-pick-t'), sel = el('select'), go = el('button', 'btn sm', t('lp_prep_go')), rm = el('button', 'btn ghost sm', t('lp_focus_rm'));
    sel.setAttribute('aria-label', t('lp_prep_pick')); go.type = 'button'; rm.type = 'button';
    bar.append(title, sel, go, rm);
    var list = [];
    async function refresh() {
      var f = SS.focus.get();
      try { list = await topicsNow(); } catch (e) { list = []; }
      sel.textContent = '';
      list.forEach(function (x, i) {
        var o = el('option', null, (x.date !== ymd(new Date()) ? niceShort(x.date) + ' · ' : '') + x.subject + ' · ' + x.topic + ' (' + t('lp_level', { n: x.difficulty }) + ')'); o.value = String(i); sel.appendChild(o);
      });
      title.textContent = f ? t('lp_focus_on', { x: f.subject + ' · ' + f.topic + ' · ' + t('lp_level', { n: f.difficulty }) }) : t('lp_prep');
      rm.hidden = !f; sel.hidden = !list.length; go.hidden = !list.length;
      bar.hidden = !f && !list.length;
    }
    go.addEventListener('click', function () { var x = list[Number(sel.value)]; if (x) practice(x, kind); });
    rm.addEventListener('click', function () { SS.focus.clear(); });
    SS.focus.onChange(refresh);
    return { node: bar, refresh: refresh };
  }
  SS.ledger = { topics: topicsNow, picker: picker, practice: practice };

  SS.registerView('ledger', {
    init: function (r) {
      root = r;
      r.innerHTML =
        '<div class="wrap tool-page ledger"><div class="term-head"><h1 data-i18n="lg_h"></h1><div class="lg-prog" id="lgProg" aria-hidden="true"></div><button class="btn ghost" id="lgHome" type="button" data-i18n="home"></button></div>' +
        '<div class="lg-tabs" id="lgTabs" role="tablist"></div><div id="lgBody"></div></div>';
      tabsEl = $('#lgTabs', r); body = $('#lgBody', r); prog = $('#lgProg', r);
      $('#lgHome', r).addEventListener('click', function () { SS.showView('home'); });
      render();
    },
    onShow: function () { if (!body) return; plans = null; if (!run && tab !== 'options') render(); },
    onHide: function () { if (run) endRun(false); else SS.music.stop(); }
  });
  SS.onLang(function () { if (body) render(); });
  SS.onAuth && SS.onAuth(function () { SS.focus.clear(); plans = null; openPlan = null; mode = 'list'; if (run) endRun(false); if (body) render(); });
  /* for tests */
  SS._ledger = { sessionsOf: sessionsOf, fallbackStages: fallbackStages, cleanStages: cleanStages };
})();
