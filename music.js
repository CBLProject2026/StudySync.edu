/* Calming music for study sessions. Everything is generated in the browser with the Web Audio API (no audio files, no downloads).
   SS.music.phase('study' | 'short' | 'long' | null) starts or stops the sound according to the person's options. */
(function () {
  'use strict';
  var SS = window.SS;
  var KEY = 'ss_music';
  var DEFAULTS = { on: true, study: true, short: false, long: false, track: 'pads', volume: 0.5, chime: true };
  var TRACKS = ['pads', 'keys', 'rain'];

  function settings() {
    var s = {}; var saved = {};
    try { saved = JSON.parse(SS.LS.get(KEY) || '{}') || {}; } catch (e) {}
    Object.keys(DEFAULTS).forEach(function (k) { s[k] = saved[k] != null ? saved[k] : DEFAULTS[k]; });
    if (TRACKS.indexOf(s.track) < 0) s.track = DEFAULTS.track;
    s.volume = Math.min(1, Math.max(0, Number(s.volume)));
    if (isNaN(s.volume)) s.volume = DEFAULTS.volume;
    return s;
  }
  function save(part) {
    var s = settings(); Object.keys(part).forEach(function (k) { s[k] = part[k]; });
    SS.LS.set(KEY, JSON.stringify(s));
    if (current) apply(current, true);
    return s;
  }

  var ctx = null, master = null, bus = null, reverb = null, timer = null, nodes = [], playing = null, current = null, stopTimer = null;
  var next = 0, chordIx = 0;

  function ensure() {
    if (ctx) return ctx;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination);
    bus = ctx.createGain(); bus.gain.value = 1;
    // a soft, long reverb built from decaying noise
    var len = Math.floor(ctx.sampleRate * 3), buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (var c = 0; c < 2; c++) { var d = buf.getChannelData(c); for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
    reverb = ctx.createConvolver(); reverb.buffer = buf;
    var wet = ctx.createGain(); wet.gain.value = 0.55; var dry = ctx.createGain(); dry.gain.value = 0.75;
    bus.connect(dry); dry.connect(master); bus.connect(reverb); reverb.connect(wet); wet.connect(master);
    return ctx;
  }
  function hz(m) { return 440 * Math.pow(2, (m - 69) / 12); }

  /* One soft note: layered sine/triangle through a gentle low-pass. */
  function tone(freq, when, dur, peak, attack, type, out) {
    var o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter();
    o.type = type || 'sine'; o2.type = 'sine'; o.frequency.value = freq; o2.frequency.value = freq * 1.003;
    f.type = 'lowpass'; f.frequency.value = 1400; f.Q.value = 0.3;
    g.gain.setValueAtTime(0.0001, when); g.gain.linearRampToValueAtTime(peak, when + attack); g.gain.setTargetAtTime(0.0001, when + attack + Math.max(0.1, dur * 0.35), Math.max(0.2, dur * 0.28));
    o.connect(f); o2.connect(f); f.connect(g); g.connect(out || bus);
    o.start(when); o2.start(when); o.stop(when + dur + attack + 2); o2.stop(when + dur + attack + 2);
  }

  var CHORDS = [[48, 55, 59, 64], [45, 52, 60, 64], [41, 48, 57, 60], [43, 50, 59, 62]]; // Cmaj7, Am7, Fmaj7, G6 (low and warm)
  var PENTA = [60, 62, 64, 67, 69, 72, 74, 76];

  function schedule() {
    if (!ctx || !playing) return;
    var track = playing, ahead = ctx.currentTime + 1.6;
    if (track === 'pads' || track === 'rain') {
      while (next < ahead) {
        var ch = CHORDS[chordIx % CHORDS.length];
        ch.forEach(function (m, i) { tone(hz(m), next + i * 0.15, 8.5, track === 'pads' ? 0.055 : 0.025, 3.2, i % 2 ? 'triangle' : 'sine'); });
        if (track === 'pads') tone(hz(CHORDS[chordIx % CHORDS.length][3] + 12), next + 2, 5, 0.02, 2.5, 'sine');
        chordIx++; next += 8;
      }
    } else if (track === 'keys') {
      while (next < ahead) {
        var ch2 = CHORDS[Math.floor(chordIx / 6) % CHORDS.length];
        if (chordIx % 6 === 0) tone(hz(ch2[0]), next, 9, 0.06, 1.8, 'sine');
        var m = PENTA[Math.floor(Math.random() * PENTA.length)];
        tone(hz(m), next, 3.5, 0.06 + Math.random() * 0.03, 0.03, 'triangle');
        chordIx++; next += 1.3 + Math.random() * 2.1;
      }
    }
  }

  function startNoise() {
    var len = ctx.sampleRate * 4, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0), b0 = 0, b1 = 0, b2 = 0;
    for (var i = 0; i < len; i++) { var w = Math.random() * 2 - 1; b0 = 0.99765 * b0 + w * 0.099046; b1 = 0.963 * b1 + w * 0.2965164; b2 = 0.57 * b2 + w * 1.0526913; d[i] = (b0 + b1 + b2 + w * 0.1848) * 0.12; }
    var src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
    var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2200;
    var hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 400;
    var g = ctx.createGain(); g.gain.value = 0.55;
    var lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 0.07; lg.gain.value = 0.12; lfo.connect(lg); lg.connect(g.gain); lfo.start();
    src.connect(hp); hp.connect(lp); lp.connect(g); g.connect(master);
    src.start(); nodes.push(src, lfo);
  }

  function begin(track) {
    if (!ensure()) return false;
    try { if (ctx.state !== 'running') ctx.resume(); } catch (e) {}
    clearTimeout(stopTimer); stopTimer = null;
    if (playing === track) { fadeTo(settings().volume); return true; }
    halt(true);
    playing = track; next = ctx.currentTime + 0.1; chordIx = 0;
    if (track === 'rain') startNoise();
    schedule(); timer = setInterval(schedule, 400);
    fadeTo(settings().volume);
    return true;
  }
  function fadeTo(v) { if (master) master.gain.setTargetAtTime(Math.min(1, v) * 0.9, ctx.currentTime, 0.6); }
  function halt(now) {
    clearInterval(timer); timer = null;
    nodes.forEach(function (n) { try { n.stop(); } catch (e) {} }); nodes = [];
    playing = null;
    if (master && now) master.gain.cancelScheduledValues(ctx.currentTime), master.gain.setValueAtTime(0, ctx.currentTime);
  }
  function fadeOut() {
    if (!ctx || !playing) return;
    fadeTo(0);
    clearTimeout(stopTimer);
    stopTimer = setTimeout(function () { halt(false); }, 2600);
  }

  function allowed(kind, s) {
    if (!s.on) return false;
    return kind === 'study' ? s.study : kind === 'short' ? s.short : kind === 'long' ? s.long : false;
  }
  function apply(kind, silentChime) {
    var s = settings();
    if (allowed(kind, s)) begin(s.track); else fadeOut();
  }
  function chime() {
    var s = settings(); if (!s.chime) return;
    if (!ensure()) return; try { if (ctx.state !== 'running') ctx.resume(); } catch (e) {}
    var c = ctx.createGain(); c.gain.value = Math.min(1, s.volume + 0.2); c.connect(ctx.destination);
    var t0 = ctx.currentTime + 0.02;
    [[hz(79), 0], [hz(84), 0.18]].forEach(function (n) {
      var o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.value = n[0];
      g.gain.setValueAtTime(0.0001, t0 + n[1]); g.gain.linearRampToValueAtTime(0.08, t0 + n[1] + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + n[1] + 1.4);
      o.connect(g); g.connect(c); o.start(t0 + n[1]); o.stop(t0 + n[1] + 1.5);
    });
  }

  var previewT = null;
  SS.music = {
    defaults: DEFAULTS, tracks: TRACKS, settings: settings, save: save,
    /* Call with the kind of block that is now running, or null when nothing is running. */
    phase: function (kind) { current = kind; if (!kind) { fadeOut(); return; } apply(kind); },
    chime: chime,
    stop: function () { current = null; clearTimeout(previewT); fadeOut(); },
    /* A short listen from the Options tab, regardless of the on/off switches. */
    preview: function (track) {
      clearTimeout(previewT);
      if (!begin(track || settings().track)) return false;
      previewT = setTimeout(function () { if (current) apply(current); else fadeOut(); }, 7000);
      return true;
    },
    state: function () { return { playing: playing, phase: current, ctx: ctx ? ctx.state : 'none', volume: master ? master.gain.value : 0 }; }
  };
})();
