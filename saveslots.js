/* Save slots: 8 per tool for Flashcards, Voice Assistant, Exam Generator and Syllabus Analyzer.
   Everything stays in this browser (localStorage) and is OFF until the student says Yes. */
(function () {
  'use strict';
  var SS = window.SS, N = 8, CK = 'ss_slots_consent', boxes = [];
  var NAME = { flash: 'Flashcards', voice: 'Voice Assistant', exam: 'Exam Generator', syllabus: 'Syllabus Analyzer' };
  function on() { return SS.LS.get(CK) === 'yes'; }
  function read(k) { try { var a = JSON.parse(SS.LS.get('ss_slots_' + k)); if (Array.isArray(a)) { while (a.length < N) a.push(null); return a.slice(0, N); } } catch (e) {} var e2 = []; while (e2.length < N) e2.push(null); return e2; }
  function write(k, a) { try { localStorage.setItem('ss_slots_' + k, JSON.stringify(a)); return true; } catch (e) { return false; } }
  function h(tag, cls, txt) { var n = document.createElement(tag); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; }
  function btn(txt, fn, cls) { var b = h('button', 'btn ' + (cls || 'ghost'), txt); b.type = 'button'; b.addEventListener('click', fn); return b; }
  function allOff() { Object.keys(NAME).forEach(function (k) { try { localStorage.removeItem('ss_slots_' + k); } catch (e) {} }); }
  function refresh() { boxes.forEach(function (b) { b.draw(); }); }

  function register(key, panel, api) {
    var box = h('section', 'slots-box'), sel = -1, say = '';
    function draw() {
      box.textContent = ''; box.appendChild(h('h3', null, '💾 Save slots: ' + NAME[key]));
      var st = h('p', 'slots-say'); st.setAttribute('role', 'status');
      if (!on()) {
        var asked = SS.LS.get(CK) === 'no';
        box.appendChild(h('p', null, asked ? 'Save slots are off, so nothing is stored.' : 'Do you want to use save slots? You get 8 slots for each of Flashcards, Voice Assistant, Exam Generator and Syllabus Analyzer.'));
        box.appendChild(h('small', null, '(They are saved only in this browser. Anyone using this browser could open them, so skip this on a shared computer.)'));
        var r = h('div', 'slots-row');
        r.appendChild(btn(asked ? 'Turn on' : 'Yes, turn on', function () { SS.LS.set(CK, 'yes'); refresh(); }, ''));
        if (!asked) r.appendChild(btn('No', function () { SS.LS.set(CK, 'no'); refresh(); }));
        box.appendChild(r); return;
      }
      var data = read(key), grid = h('div', 'slots-grid');
      data.forEach(function (s, i) {
        var b = h('button', 'slot' + (s ? ' full' : '')); b.type = 'button'; b.setAttribute('aria-pressed', i === sel);
        b.appendChild(h('b', null, 'Slot ' + (i + 1))); b.appendChild(h('span', null, s ? s.name : 'Empty')); if (s) b.appendChild(h('small', null, new Date(s.t).toLocaleDateString()));
        b.addEventListener('click', function () { sel = i; say = s ? 'Slot ' + (i + 1) + ' selected. Load or overwrite it.' : 'Empty slot ' + (i + 1) + ' selected. Press Save here.'; draw(); });
        grid.appendChild(b);
      });
      box.appendChild(grid);
      var nm = h('input'); nm.type = 'text'; nm.maxLength = 30; nm.placeholder = 'Name (optional)'; nm.setAttribute('aria-label', 'Slot name');
      var row = h('div', 'slots-row'); row.appendChild(nm);
      row.appendChild(btn('Save here', function () {
        if (sel < 0) { say = 'Pick a slot first.'; return draw(); }
        var d = api.get(); if (!d) { say = 'Nothing to save yet. Make something first.'; return draw(); }
        if (data[sel] && !confirm('Overwrite slot ' + (sel + 1) + '?')) return;
        data[sel] = { name: nm.value.trim() || String(d.input || NAME[key]).replace(/\s+/g, ' ').slice(0, 28) || NAME[key], t: Date.now(), d: d };
        say = write(key, data) ? 'Saved in slot ' + (sel + 1) + '.' : 'Could not save: browser storage is full.'; draw();
      }, ''));
      row.appendChild(btn('Load', function () {
        if (sel < 0 || !data[sel]) { say = 'Pick a slot that has something saved.'; return draw(); }
        try { api.set(data[sel].d); say = 'Loaded slot ' + (sel + 1) + '.'; } catch (e) { say = 'That slot could not be loaded.'; } draw();
      }));
      row.appendChild(btn('Delete', function () {
        if (sel < 0 || !data[sel]) { say = 'Pick a slot that has something saved.'; return draw(); }
        if (!confirm('Delete slot ' + (sel + 1) + '?')) return; data[sel] = null; write(key, data); say = 'Slot ' + (sel + 1) + ' deleted.'; draw();
      }));
      box.appendChild(row); st.textContent = say; box.appendChild(st);
      box.appendChild(btn('Turn off save slots and delete all saved slots', function () { if (confirm('This deletes every saved slot for all four tools. Continue?')) { allOff(); SS.LS.set(CK, 'no'); refresh(); } }));
    }
    box.draw = draw; boxes.push(box); panel.appendChild(box); draw();
  }
  SS.slots = { register: register, count: N };
})();
