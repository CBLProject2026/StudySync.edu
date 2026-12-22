/* Save slots (8 per tool) for Flashcards, Syllabus Analyzer and Exam Generator.
   Stored in this browser only (localStorage), like saved chats. */
(function () {
  'use strict';
  var SS = window.SS, LS = SS.LS, MAX = 8;
  var TX = {
    sv_h: 'Saved', sv_save: 'Save current', sv_empty: 'Empty slot', sv_open: 'Open', sv_del: 'Delete', sv_sure: 'Sure?',
    sv_full: 'All 8 slots are full. Delete one to free a slot.', sv_none: 'Nothing to save yet. Make one first.',
    sv_saved: 'Saved.', sv_deleted: 'Deleted. Slot is free.', sv_note: 'Saved in this browser only. 8 slots.',
    sv_toggle: 'Saved items'
  };
  Object.keys(TX).forEach(function (k) { Object.keys(window.I18N || {}).forEach(function (l) { window.I18N[l][k] = TX[k]; }); });
  function t(k, v) { return SS.t(k, v); }
  function rd(kind) { try { var a = JSON.parse(LS.get('ss_slots_' + kind)); return Array.isArray(a) ? a.slice(0, MAX) : []; } catch (e) { return []; } }
  function wr(kind, a) { try { LS.set('ss_slots_' + kind, JSON.stringify(a)); return true; } catch (e) { return false; } }

  /* attach(panel, kind, { get: -> {name, data} | null, load: function(data) }) */
  function attach(panel, kind, o) {
    var main = SS.el('div', 'sv-main'), side = SS.el('aside', 'sv-side'), wrap = SS.el('div', 'sv-wrap');
    while (panel.firstChild) main.appendChild(panel.firstChild);
    wrap.appendChild(main); wrap.appendChild(side); panel.appendChild(wrap);
    var open = true, sure = -1;
    function render() {
      var slots = rd(kind); side.textContent = '';
      var head = SS.el('div', 'sv-head');
      head.appendChild(SS.el('strong', null, t('sv_h') + ' (' + slots.length + '/' + MAX + ')'));
      var tg = SS.el('button', 'btn ghost sm sv-tg', open ? '−' : '+'); tg.type = 'button'; tg.setAttribute('aria-label', t('sv_toggle')); tg.setAttribute('aria-expanded', String(open));
      tg.addEventListener('click', function () { open = !open; render(); });
      head.appendChild(tg); side.appendChild(head);
      if (!open) return;
      var sv = SS.el('button', 'btn sm', t('sv_save')); sv.type = 'button';
      sv.addEventListener('click', function () {
        var cur = o.get && o.get(); if (!cur) { SS.toast(t('sv_none')); return; }
        var a = rd(kind); if (a.length >= MAX) { SS.toast(t('sv_full')); return; }
        a.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), name: String(cur.name || kind).slice(0, 60), ts: Date.now(), data: cur.data });
        if (wr(kind, a)) SS.toast(t('sv_saved')); else SS.toast('Could not save: browser storage is full.');
        sure = -1; render();
      });
      side.appendChild(sv);
      var ul = SS.el('ol', 'sv-list');
      for (var i = 0; i < MAX; i++) (function (i) {
        var s = slots[i], li = SS.el('li', 'sv-slot' + (s ? '' : ' empty'));
        if (!s) { li.appendChild(SS.el('span', 'sv-empty', t('sv_empty'))); ul.appendChild(li); return; }
        li.appendChild(SS.el('span', 'sv-name', s.name));
        li.appendChild(SS.el('small', 'sv-date', new Date(s.ts).toLocaleDateString()));
        var row = SS.el('div', 'sv-btns');
        var bo = SS.el('button', 'btn ghost sm', t('sv_open')); bo.type = 'button'; bo.addEventListener('click', function () { try { o.load(s.data); } catch (e) { SS.toast('Could not open this save.'); } });
        var bd = SS.el('button', 'btn ghost sm danger', sure === i ? t('sv_sure') : t('sv_del')); bd.type = 'button';
        bd.addEventListener('click', function () {
          if (sure !== i) { sure = i; render(); return; }
          var a = rd(kind); a.splice(i, 1); wr(kind, a); sure = -1; SS.toast(t('sv_deleted')); render();
        });
        row.appendChild(bo); row.appendChild(bd); li.appendChild(row); ul.appendChild(li);
      })(i);
      side.appendChild(ul); side.appendChild(SS.el('p', 'hint', t('sv_note')));
    }
    render();
    return { refresh: render };
  }
  SS.saves = { attach: attach, MAX: MAX };
})();
