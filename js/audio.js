/* =========================================================
 *  サウンド: 手続き生成BGM (WebAudio シーケンサー) / SFX / ボイス
 * ========================================================= */
(function (root) {
  'use strict';
  let ctx = null, master, musicBus, sfxBus, reverb, reverbSend, comp;
  const state = { bgmVol: 0.55, sfxVol: 0.8, voice: true, current: null, timer: null, nextTime: 0, step: 0, song: null, songGain: null };

  const NOTE = { C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11 };
  function midi(n) { // "C5" -> 72
    const m = /^([A-G][#b]?)(-?\d)$/.exec(n);
    return 12 * (parseInt(m[2]) + 1) + NOTE[m[1]];
  }
  const freq = (m) => 440 * Math.pow(2, (m - 69) / 12);

  function init() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    const AC = root.AudioContext || root.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14; comp.ratio.value = 4; comp.attack.value = 0.005; comp.release.value = 0.2;
    master = ctx.createGain(); master.gain.value = 0.9;
    comp.connect(master); master.connect(ctx.destination);
    musicBus = ctx.createGain(); musicBus.gain.value = state.bgmVol; musicBus.connect(comp);
    sfxBus = ctx.createGain(); sfxBus.gain.value = state.sfxVol; sfxBus.connect(comp);
    // リバーブ
    reverb = ctx.createConvolver();
    const len = ctx.sampleRate * 2.2;
    const ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = ir.getChannelData(ch);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6);
    }
    reverb.buffer = ir;
    reverbSend = ctx.createGain(); reverbSend.gain.value = 0.28;
    reverbSend.connect(reverb); reverb.connect(comp);
  }

  let noiseBuf = null;
  function noise() {
    if (noiseBuf) return noiseBuf;
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 1.5, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return noiseBuf;
  }

  /* ---------------- 楽器 ---------------- */
  function env(g, t, a, d, s, r, dur, peak) {
    peak = peak || 1;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + a);
    g.gain.setTargetAtTime(peak * s, t + a, d);
    g.gain.setTargetAtTime(0.0001, t + dur, r);
  }
  function voiceOut(bus, t, dur, vol, rev) {
    const g = ctx.createGain();
    const out = ctx.createGain(); out.gain.value = vol;
    g.connect(out); out.connect(bus);
    if (rev) { const s = ctx.createGain(); s.gain.value = rev; out.connect(s); s.connect(reverbSend); }
    return g;
  }
  const INST = {
    lead(bus, t, m, dur, vol) {
      const g = voiceOut(bus, t, dur, vol * 0.16, 0.6);
      const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 3200; f.Q.value = 2;
      f.connect(g);
      for (const [type, det] of [['square', 0], ['sawtooth', 8]]) {
        const o = ctx.createOscillator(); o.type = type; o.frequency.value = freq(m); o.detune.value = det;
        const lfo = ctx.createOscillator(); lfo.frequency.value = 5.5; const lg = ctx.createGain(); lg.gain.value = 6;
        lfo.connect(lg); lg.connect(o.detune); lfo.start(t + 0.12); lfo.stop(t + dur + 0.5);
        o.connect(f); o.start(t); o.stop(t + dur + 0.5);
      }
      env(g, t, 0.01, 0.12, 0.65, 0.08, dur);
    },
    bell(bus, t, m, dur, vol) {
      const g = voiceOut(bus, t, dur, vol * 0.18, 0.8);
      const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = freq(m);
      const mod = ctx.createOscillator(); mod.frequency.value = freq(m) * 3.5;
      const mg = ctx.createGain(); mg.gain.setValueAtTime(freq(m) * 2.2, t); mg.gain.exponentialRampToValueAtTime(1, t + 0.6);
      mod.connect(mg); mg.connect(o.frequency);
      o.connect(g); o.start(t); o.stop(t + 1.6); mod.start(t); mod.stop(t + 1.6);
      env(g, t, 0.003, 0.35, 0.0, 0.3, 0.02);
    },
    epiano(bus, t, m, dur, vol) {
      const g = voiceOut(bus, t, dur, vol * 0.12, 0.5);
      for (const [type, mul, v] of [['triangle', 1, 1], ['sine', 2, 0.35]]) {
        const o = ctx.createOscillator(); o.type = type; o.frequency.value = freq(m) * mul;
        const og = ctx.createGain(); og.gain.value = v; o.connect(og); og.connect(g);
        o.start(t); o.stop(t + dur + 1);
      }
      env(g, t, 0.008, 0.6, 0.25, 0.25, dur);
    },
    pad(bus, t, m, dur, vol) {
      const g = voiceOut(bus, t, dur, vol * 0.05, 0.9);
      const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1400; f.connect(g);
      for (const det of [-9, 0, 9]) {
        const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = freq(m); o.detune.value = det;
        o.connect(f); o.start(t); o.stop(t + dur + 1.2);
      }
      env(g, t, 0.25, 0.5, 0.8, 0.4, dur);
    },
    bass(bus, t, m, dur, vol) {
      const g = voiceOut(bus, t, dur, vol * 0.3, 0);
      const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(900, t); f.frequency.exponentialRampToValueAtTime(260, t + 0.2); f.connect(g);
      const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = freq(m);
      const o2 = ctx.createOscillator(); o2.type = 'square'; o2.frequency.value = freq(m);
      const g2 = ctx.createGain(); g2.gain.value = 0.25;
      o.connect(f); o2.connect(g2); g2.connect(f);
      o.start(t); o.stop(t + dur + 0.3); o2.start(t); o2.stop(t + dur + 0.3);
      env(g, t, 0.005, 0.2, 0.7, 0.06, dur);
    },
    pluck(bus, t, m, dur, vol) {
      const g = voiceOut(bus, t, dur, vol * 0.09, 0.5);
      const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(5000, t); f.frequency.exponentialRampToValueAtTime(700, t + 0.18); f.connect(g);
      const o = ctx.createOscillator(); o.type = 'square'; o.frequency.value = freq(m);
      o.connect(f); o.start(t); o.stop(t + 0.5);
      env(g, t, 0.002, 0.08, 0.0, 0.08, 0.05);
    },
    brass(bus, t, m, dur, vol) {
      const g = voiceOut(bus, t, dur, vol * 0.13, 0.6);
      const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = 3;
      f.frequency.setValueAtTime(500, t); f.frequency.linearRampToValueAtTime(3500, t + 0.08); f.frequency.setTargetAtTime(1600, t + 0.1, 0.2);
      f.connect(g);
      for (const det of [-6, 6]) { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = freq(m); o.detune.value = det; o.connect(f); o.start(t); o.stop(t + dur + 0.5); }
      env(g, t, 0.03, 0.2, 0.8, 0.12, dur);
    },
    kick(bus, t, _m, _d, vol) {
      const g = voiceOut(bus, t, 0.3, vol * 0.7, 0);
      const o = ctx.createOscillator(); o.type = 'sine';
      o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.12);
      o.connect(g); o.start(t); o.stop(t + 0.35);
      g.gain.setValueAtTime(1, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
    },
    snare(bus, t, _m, _d, vol) {
      const g = voiceOut(bus, t, 0.2, vol * 0.3, 0.3);
      const n = ctx.createBufferSource(); n.buffer = noise();
      const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1900; f.Q.value = 0.8;
      n.connect(f); f.connect(g); n.start(t); n.stop(t + 0.22);
      g.gain.setValueAtTime(1, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.setValueAtTime(240, t); o.frequency.exponentialRampToValueAtTime(140, t + 0.08);
      const og = ctx.createGain(); og.gain.setValueAtTime(0.6, t); og.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
      o.connect(og); og.connect(g); o.start(t); o.stop(t + 0.12);
    },
    hat(bus, t, _m, _d, vol) {
      const g = voiceOut(bus, t, 0.05, vol * 0.1, 0);
      const n = ctx.createBufferSource(); n.buffer = noise();
      const f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 7500;
      n.connect(f); f.connect(g); n.start(t); n.stop(t + 0.06);
      g.gain.setValueAtTime(1, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
    },
    clap(bus, t, _m, _d, vol) {
      const g = voiceOut(bus, t, 0.2, vol * 0.25, 0.5);
      const n = ctx.createBufferSource(); n.buffer = noise();
      const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1200; f.Q.value = 1.5;
      n.connect(f); f.connect(g); n.start(t); n.stop(t + 0.25);
      g.gain.setValueAtTime(0.0001, t);
      for (let k = 0; k < 3; k++) { g.gain.setValueAtTime(1, t + k * 0.012); g.gain.exponentialRampToValueAtTime(0.2, t + k * 0.012 + 0.01); }
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
    },
  };

  /* ---------------- 楽曲 ---------------- */
  const CH = {
    C: ['C3', [0, 4, 7]], Cmaj7: ['C3', [0, 4, 7, 11]], Dm: ['D3', [0, 3, 7]], Dm7: ['D3', [0, 3, 7, 10]], Em: ['E3', [0, 3, 7]], Em7: ['E3', [0, 3, 7, 10]],
    F: ['F2', [0, 4, 7]], Fmaj7: ['F2', [0, 4, 7, 11]], G: ['G2', [0, 4, 7]], G7: ['G2', [0, 4, 7, 10]], Am: ['A2', [0, 3, 7]], Am7: ['A2', [0, 3, 7, 10]],
    E: ['E2', [0, 4, 7]], E7: ['E2', [0, 4, 7, 10]], Bb: ['Bb2', [0, 4, 7]], D: ['D3', [0, 4, 7]], A: ['A2', [0, 4, 7]], Bm: ['B2', [0, 3, 7]],
  };
  /** "C5 - E5 G5 . . A5" 形式: 1トークン=8分音符, '-'は伸ばし, '.'は休符 */
  function mel(str, stepPerTok) {
    stepPerTok = stepPerTok || 2;
    const toks = str.trim().split(/\s+/);
    const res = []; let cur = null;
    toks.forEach((tk, i) => {
      if (tk === '-') { if (cur) cur[2] += stepPerTok; return; }
      if (tk === '.') { cur = null; return; }
      cur = [i * stepPerTok, midi(tk), stepPerTok];
      res.push(cur);
    });
    return res;
  }
  function drums(pattern, bars, inst) { // pattern: 16 chars per bar
    const res = [];
    for (let b = 0; b < bars; b++) for (let i = 0; i < 16; i++) {
      const ch = pattern[i % pattern.length];
      if (ch !== '.') res.push([b * 16 + i, 0, 1, inst, ch === 'X' ? 1.3 : 1]);
    }
    return res;
  }
  function chordTracks(prog, opt) {
    opt = opt || {};
    const bass = [], pad = [], arp = [];
    prog.forEach((name, b) => {
      const [root, iv] = CH[name];
      const r = midi(root);
      const bp = opt.bassPattern || [0, 6, 8, 14];
      for (const s of bp) bass.push([b * 16 + s, r + (opt.bassOct || 0), opt.bassLen || 2]);
      if (opt.pad !== false) for (const k of iv) pad.push([b * 16, r + 12 + k, 16]);
      if (opt.arp) {
        const notes = iv.map(k => r + 24 + k).concat([r + 36]);
        for (let s = 0; s < 16; s += opt.arpStep || 2) arp.push([b * 16 + s, notes[(s / (opt.arpStep || 2)) % notes.length], 1]);
      }
      if (opt.stab) for (const s of opt.stab) for (const k of iv) pad.push([b * 16 + s, r + 12 + k, 2]);
    });
    return { bass, pad, arp };
  }

  function buildSongs() {
    const S = {};
    { // タイトル: 王道進行
      const prog = ['F', 'G', 'Em', 'Am', 'F', 'G', 'Em', 'Am'];
      const ct = chordTracks(prog, { arp: true, arpStep: 2, bassPattern: [0, 4, 8, 10, 12] });
      const m = mel(`C5 A4 C5 F5 E5 F5 G5 A5  G5 - D5 G5 F5 E5 D5 B4  E5 - G5 B5 A5 G5 E5 D5  C5 - A4 - E5 - D5 C5
                     C5 A4 C5 F5 E5 F5 G5 A5  B5 - A5 G5 A5 B5 D6 -  C6 - B5 G5 E5 G5 B5 -  A5 - - - E5 G5 A5 -`);
      S.title = {
        bpm: 128, steps: prog.length * 16, tracks: [
          { inst: 'lead', notes: m, vol: 1 }, { inst: 'bass', notes: ct.bass, vol: 1 }, { inst: 'pad', notes: ct.pad, vol: 1 },
          { inst: 'pluck', notes: ct.arp, vol: 0.8 },
          { inst: 'kick', notes: drums('X...x...X...x...', 8), vol: 1 }, { inst: 'clap', notes: drums('....x.......x...', 8), vol: 1 }, { inst: 'hat', notes: drums('..x...x...x...x.', 8), vol: 1 },
        ]
      };
    }
    { // 対局: ゆったり lo-fi
      const prog = ['Dm7', 'G7', 'Cmaj7', 'Am7', 'Dm7', 'G7', 'Cmaj7', 'Am7'];
      const ct = chordTracks(prog, { pad: false, bassPattern: [0, 7, 10], bassLen: 3, stab: [0, 6, 10] });
      const m = mel(`F5 - E5 D5 . . A4 .  B4 - D5 F5 E5 . D5 .  E5 - - G5 . . B4 .  C5 - - - . . . .
                     A5 - G5 F5 . E5 D5 .  F5 - E5 D5 . B4 G4 .  E5 - D5 C5 . . G4 .  A4 - - - . . . .`);
      S.game = {
        bpm: 90, steps: prog.length * 16, swing: 0.12, tracks: [
          { inst: 'bell', notes: m, vol: 0.9 }, { inst: 'bass', notes: ct.bass, vol: 0.9 }, { inst: 'epiano', notes: ct.pad, vol: 0.9 },
          { inst: 'kick', notes: drums('x.....x...x.....', 8), vol: 0.8 }, { inst: 'snare', notes: drums('....x.......x...', 8), vol: 0.6 }, { inst: 'hat', notes: drums('x.x.x.x.x.x.x.xx', 8), vol: 0.7 },
        ]
      };
    }
    { // 立直: 緊迫
      const prog = ['Am', 'G', 'F', 'E', 'Am', 'G', 'F', 'E7'];
      const ct = chordTracks(prog, { arp: true, arpStep: 1, bassPattern: [0, 2, 4, 6, 8, 10, 12, 14], bassLen: 1 });
      const m = mel(`A5 - E5 - A5 B5 C6 B5  B5 - G5 - D5 - G5 -  A5 - F5 - C6 - A5 G5  G#5 - E5 - B4 - G#5 -
                     A5 C6 E6 - D6 C6 B5 A5  G5 B5 D6 - C6 B5 A5 G5  F5 A5 C6 - B5 A5 G5 F5  E5 - G#5 - B5 - E6 -`);
      S.tension = {
        bpm: 150, steps: prog.length * 16, tracks: [
          { inst: 'lead', notes: m, vol: 0.9 }, { inst: 'bass', notes: ct.bass, vol: 1 }, { inst: 'pad', notes: ct.pad, vol: 0.8 },
          { inst: 'pluck', notes: ct.arp, vol: 0.6 },
          { inst: 'kick', notes: drums('X...x...X...x...', 8), vol: 1 }, { inst: 'snare', notes: drums('....x.......x..x', 8), vol: 0.8 }, { inst: 'hat', notes: drums('xxxxxxxxxxxxxxxx', 8), vol: 0.6 },
        ]
      };
    }
    { // ガチャ・図鑑: きらきら
      const prog = ['C', 'Am', 'F', 'G', 'C', 'Am', 'F', 'G'];
      const ct = chordTracks(prog, { arp: true, arpStep: 1, bassPattern: [0, 8] , bassLen: 6});
      const m = mel(`E6 . G6 . C6 - . .  A5 . C6 . E6 - . .  F6 . E6 . D6 . C6 .  D6 - - - . . . .
                     E6 . G6 . C7 - . .  A6 . G6 . E6 - . .  F6 . A6 . G6 . F6 .  G6 - - - . . . .`);
      S.gacha = {
        bpm: 118, steps: prog.length * 16, tracks: [
          { inst: 'bell', notes: m, vol: 0.8 }, { inst: 'bass', notes: ct.bass, vol: 0.7 }, { inst: 'pad', notes: ct.pad, vol: 0.8 }, { inst: 'bell', notes: ct.arp, vol: 0.35 },
          { inst: 'hat', notes: drums('..x...x...x...x.', 8), vol: 0.6 }, { inst: 'kick', notes: drums('x.......x.......', 8), vol: 0.6 },
        ]
      };
    }
    { // リザルト
      const prog = ['Fmaj7', 'G', 'Em7', 'Am7', 'Fmaj7', 'G', 'C', 'C'];
      const ct = chordTracks(prog, { pad: true, bassPattern: [0, 8], bassLen: 6, arp: true, arpStep: 2 });
      const m = mel(`A5 - - G5 A5 - C6 -  B5 - - A5 G5 - D5 -  G5 - - F5 E5 - B4 -  C5 - - - . . . .
                     A5 - - G5 A5 - C6 -  D6 - - C6 B5 - G5 -  C6 - - - - - - -  . . . . . . . .`);
      S.result = { bpm: 100, steps: prog.length * 16, tracks: [{ inst: 'bell', notes: m, vol: 0.9 }, { inst: 'bass', notes: ct.bass, vol: 0.8 }, { inst: 'pad', notes: ct.pad, vol: 0.9 }, { inst: 'pluck', notes: ct.arp, vol: 0.5 }, { inst: 'kick', notes: drums('x.......x.......', 8), vol: 0.6 }, { inst: 'hat', notes: drums('....x.......x...', 8), vol: 0.6 }] };
    }
    { // 和了ジングル (ループなし)
      const lead = mel('C5 E5 G5 C6 - - E6 - G6 - - - - - - -', 1);
      const chord = [[8, midi('C4'), 16], [8, midi('E4'), 16], [8, midi('G4'), 16], [8, midi('C5'), 16]];
      S.win = { bpm: 150, steps: 32, once: true, tracks: [{ inst: 'brass', notes: lead, vol: 1 }, { inst: 'pad', notes: chord, vol: 1.2 }, { inst: 'bell', notes: lead.map(n => [n[0], n[1] + 12, n[2]]), vol: 0.5 }, { inst: 'kick', notes: [[8, 0, 1]], vol: 1.2 }] };
    }
    { // 役満ファンファーレ
      const lead = mel('G4 G4 G4 C5 - - - - E5 D5 C5 E5 G5 - - - A5 - G5 - E5 - C5 - D5 - - - - - - -  G4 G4 G4 C5 - - - - E5 D5 C5 E5 G5 - - - C6 - B5 - A5 - B5 - C6 - - - - - - -', 1);
      const chords = [];
      const pr = [['C', 0], ['C', 16], ['F', 32], ['G', 48], ['C', 64], ['C', 80], ['F', 96], ['C', 112]];
      for (const [c, s] of pr) { const [r, iv] = CH[c]; for (const k of iv) chords.push([s, midi(r) + 12 + k, 16]); }
      const roll = []; for (let i = 0; i < 128; i += 1) if (i % 16 === 0 || (i > 56 && i < 64) || (i > 120)) roll.push([i, 0, 1]);
      S.yakuman = { bpm: 132, steps: 136, once: true, tracks: [{ inst: 'brass', notes: lead, vol: 1.1 }, { inst: 'brass', notes: lead.map(n => [n[0], n[1] - 12, n[2]]), vol: 0.6 }, { inst: 'pad', notes: chords, vol: 1.2 }, { inst: 'snare', notes: roll, vol: 0.9 }, { inst: 'kick', notes: drums('X.......X.......', 8), vol: 1.2 }, { inst: 'bell', notes: lead.map(n => [n[0], n[1] + 24, n[2]]), vol: 0.3 }] };
    }
    return S;
  }
  let SONGS = null;

  function playBGM(name, opt) {
    init(); if (!ctx) return;
    if (!SONGS) SONGS = buildSongs();
    if (state.current === name && !(opt && opt.restart)) return;
    stopBGM(0.4);
    const song = SONGS[name];
    if (!song) return;
    state.current = name;
    const g = ctx.createGain(); g.gain.value = 0.0001; g.connect(musicBus);
    g.gain.linearRampToValueAtTime(1, ctx.currentTime + 0.3);
    state.songGain = g;
    // ステップ→イベント
    const events = new Map();
    for (const tr of song.tracks) for (const n of tr.notes) {
      const k = n[0];
      if (!events.has(k)) events.set(k, []);
      events.get(k).push({ inst: n[3] || tr.inst, m: n[1], len: n[2], vol: (tr.vol || 1) * (n[4] || 1) });
    }
    const sec16 = 60 / song.bpm / 4;
    let step = 0;
    let nextTime = ctx.currentTime + 0.08;
    const myGain = g;
    const tick = () => {
      if (state.songGain !== myGain) return;
      while (nextTime < ctx.currentTime + 0.15) {
        const evs = events.get(step % song.steps);
        const sw = song.swing && step % 2 === 1 ? sec16 * song.swing : 0;
        if (evs) for (const e of evs) { try { INST[e.inst](myGain, nextTime + sw, e.m, e.len * sec16 * 0.95, e.vol); } catch (err) { /* ignore */ } }
        step++; nextTime += sec16;
        if (song.once && step >= song.steps) { clearInterval(timer); if (opt && opt.then) setTimeout(() => { if (state.songGain === myGain) { state.current = null; playBGM(opt.then); } }, 200); return; }
      }
    };
    const timer = setInterval(tick, 25);
    state.timer = timer;
    tick();
  }
  function stopBGM(fade) {
    if (!ctx) return;
    if (state.timer) clearInterval(state.timer);
    state.timer = null;
    if (state.songGain) {
      const g = state.songGain;
      g.gain.cancelScheduledValues(ctx.currentTime);
      g.gain.setValueAtTime(g.gain.value, ctx.currentTime);
      g.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + (fade || 0.3));
      setTimeout(() => g.disconnect(), ((fade || 0.3) + 0.6) * 1000);
    }
    state.songGain = null; state.current = null;
  }

  /* ---------------- 効果音 ---------------- */
  function now() { return ctx.currentTime; }
  function tone(type, f0, f1, dur, vol, t, rev) {
    t = t || now();
    const g = voiceOut(sfxBus, t, dur, vol, rev || 0);
    const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, t);
    if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    o.connect(g); o.start(t); o.stop(t + dur + 0.05);
    g.gain.setValueAtTime(1, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  }
  function noiseHit(fType, fFreq, q, dur, vol, t, sweepTo, rev) {
    t = t || now();
    const g = voiceOut(sfxBus, t, dur, vol, rev || 0);
    const n = ctx.createBufferSource(); n.buffer = noise();
    const f = ctx.createBiquadFilter(); f.type = fType; f.frequency.setValueAtTime(fFreq, t); f.Q.value = q;
    if (sweepTo) f.frequency.exponentialRampToValueAtTime(sweepTo, t + dur);
    n.connect(f); f.connect(g); n.start(t); n.stop(t + dur + 0.05);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(1, t + Math.min(0.02, dur * 0.3)); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  }
  const SFX = {
    tile() { // 打牌: カチッ
      const t = now(), p = 0.9 + Math.random() * 0.2;
      noiseHit('bandpass', 2600 * p, 3, 0.05, 0.9, t);
      tone('sine', 1800 * p, 900, 0.03, 0.25, t);
      tone('triangle', 220 * p, 120, 0.09, 0.5, t);
    },
    tileHard() { const t = now(); noiseHit('bandpass', 2000, 2, 0.08, 1, t); tone('triangle', 180, 90, 0.14, 0.8, t); noiseHit('lowpass', 400, 1, 0.2, 0.5, t); },
    draw() { const t = now(); noiseHit('bandpass', 3400, 4, 0.03, 0.35, t); },
    hover() { tone('sine', 1500, 1700, 0.03, 0.05); },
    click() { tone('sine', 900, 1300, 0.06, 0.18); },
    call() { const t = now(); tone('square', 520, 1040, 0.08, 0.12, t); tone('sine', 780, 1560, 0.12, 0.2, t + 0.05, 0.3); noiseHit('highpass', 3000, 1, 0.15, 0.25, t, 9000); },
    whoosh() { noiseHit('bandpass', 400, 1.2, 0.45, 0.6, now(), 5000, 0.3); },
    riichi() {
      const t = now();
      noiseHit('bandpass', 300, 1, 0.5, 0.7, t, 6000, 0.4);
      [72, 79, 84, 91].forEach((m, i) => INST.bell(sfxBus, t + 0.25 + i * 0.06, m, 0.4, 1.4));
      tone('sine', 110, 55, 0.6, 0.6, t + 0.2);
    },
    impact() {
      const t = now();
      tone('sine', 120, 35, 0.7, 1, t);
      noiseHit('lowpass', 1200, 0.7, 0.6, 0.9, t, 100, 0.4);
      noiseHit('highpass', 2000, 1, 0.3, 0.4, t, 12000, 0.5);
    },
    stamp() { const t = now(); tone('square', 90, 50, 0.25, 0.4, t); noiseHit('lowpass', 800, 1, 0.3, 0.8, t, 80, 0.3); },
    sparkle() { const t = now(); for (let i = 0; i < 6; i++) INST.bell(sfxBus, t + i * 0.05, 84 + [0, 4, 7, 12, 16, 19][i], 0.2, 0.9); },
    coin() { const t = now(); INST.bell(sfxBus, t, 88, 0.1, 1.2); INST.bell(sfxBus, t + 0.08, 95, 0.2, 1.2); },
    flip() { noiseHit('bandpass', 1200, 1.5, 0.18, 0.5, now(), 4000); },
    reveal(r) {
      const t = now();
      const base = r === 'UR' ? 84 : r === 'SSR' ? 79 : r === 'SR' ? 76 : 72;
      const n = r === 'UR' ? 10 : r === 'SSR' ? 8 : r === 'SR' ? 5 : 3;
      for (let i = 0; i < n; i++) INST.bell(sfxBus, t + i * 0.06, base + [0, 4, 7, 12, 16, 19, 24, 28, 31, 36][i], 0.3, 1);
      if (r === 'SSR' || r === 'UR') { noiseHit('highpass', 1500, 0.8, 1.2, 0.35, t, 12000, 0.8); tone('sine', 55, 110, 1.2, 0.5, t); }
    },
    thunder() { const t = now(); noiseHit('lowpass', 3000, 0.5, 1.6, 1, t, 60, 0.6); tone('sine', 60, 30, 1.2, 0.9, t); },
    tick() { tone('square', 1200, 1200, 0.02, 0.06); },
    ryuukyoku() { const t = now(); [67, 64, 60, 55].forEach((m, i) => INST.epiano(sfxBus, t + i * 0.18, m, 0.5, 1.2)); },
    deal() { const t = now(); for (let i = 0; i < 6; i++) noiseHit('bandpass', 2400 + Math.random() * 800, 3, 0.04, 0.35, t + i * 0.05); },
    dora() { const t = now(); INST.bell(sfxBus, t, 91, 0.3, 1); INST.bell(sfxBus, t + 0.1, 96, 0.3, 1); },
    fever() { const t = now(); [72, 76, 79, 84, 88, 91, 96].forEach((m, i) => INST.pluck(sfxBus, t + i * 0.04, m, 0.1, 2.5)); noiseHit('highpass', 2000, 1, 0.8, 0.4, t, 10000, 0.6); },
  };
  function sfx(name, arg) {
    init(); if (!ctx) return;
    try { SFX[name] && SFX[name](arg); } catch (e) { /* ignore */ }
  }

  /* ---------------- ボイス（ElevenLabs 専用 MP3 再生） ---------------- */
  let currentAudio = null;
  let activeVoiceToken = 0;
  const KNOWN_VOICE_KEYS = ['start', 'riichi', 'tsumo', 'ron', 'pon', 'chi', 'kan', 'nuki', 'yakuman', 'win', 'lose'];

  function resolveLineKey(ch, text, explicitKey) {
    if (explicitKey && KNOWN_VOICE_KEYS.includes(explicitKey)) return explicitKey;
    if (text && KNOWN_VOICE_KEYS.includes(text)) return text;
    if (!ch || !text) return null;
    if (ch.lines) {
      for (const [k, v] of Object.entries(ch.lines)) {
        if (v === text) return k;
      }
    }
    const cid = typeof ch === 'string' ? ch : (ch.id || ch.charId || null);
    if (cid && typeof I18n !== 'undefined' && I18n.getChar) {
      const enChar = I18n.getChar(cid);
      if (enChar && enChar.lines) {
        for (const [k, v] of Object.entries(enChar.lines)) {
          if (v === text) return k;
        }
      }
    }
    return null;
  }

  function playVoiceAudio(src, onError, token) {
    if (token !== activeVoiceToken) return false;

    if (currentAudio) {
      try {
        currentAudio.pause();
        currentAudio.currentTime = 0;
      } catch (_) {}
      currentAudio = null;
    }

    const audio = new Audio(src);
    audio.volume = Math.min(1, Math.max(0, state.sfxVol));
    currentAudio = audio;

    let fallbackTriggered = false;
    const triggerFallback = () => {
      // 直近のリクエストでない場合、または既にフォールバック実行済みの場合は何もしない
      if (token !== activeVoiceToken || fallbackTriggered) return;
      fallbackTriggered = true;
      if (currentAudio === audio) currentAudio = null;
      if (typeof onError === 'function') {
        onError();
      }
    };

    audio.onerror = () => {
      triggerFallback();
    };

    const playPromise = audio.play();
    if (playPromise !== undefined) {
      playPromise.catch((err) => {
        // 新しいボイスによる意図的な中断 (AbortError) はフォールバック対象にしない
        if (err && err.name === 'AbortError') return;
        if (token !== activeVoiceToken) return;
        if (audio.error || (err && err.name === 'NotSupportedError')) {
          triggerFallback();
        }
      });
    }
    return true;
  }

  function voice(ch, text, key) {
    if (!state.voice || !ch) return;
    init();

    const cid = typeof ch === 'string' ? ch : (ch.id || ch.charId || null);
    if (!cid) return;

    const lineKey = resolveLineKey(ch, text, key);
    if (!lineKey) return;

    const isEn = typeof I18n !== 'undefined' && I18n.lang === 'en';
    const primarySrc = isEn ? `assets/voices_en/${cid}/${lineKey}.mp3` : `assets/voices/${cid}/${lineKey}.mp3`;
    const fallbackSrc = `assets/voices/${cid}/${lineKey}.mp3`;

    const token = ++activeVoiceToken;

    if (isEn) {
      playVoiceAudio(primarySrc, () => {
        playVoiceAudio(fallbackSrc, null, token);
      }, token);
    } else {
      playVoiceAudio(primarySrc, null, token);
    }
  }

  function setVolumes(bgm, sfxv) {
    if (bgm != null) state.bgmVol = bgm;
    if (sfxv != null) {
      state.sfxVol = sfxv;
      if (currentAudio) currentAudio.volume = Math.min(1, Math.max(0, state.sfxVol));
    }
    if (musicBus) musicBus.gain.value = state.bgmVol;
    if (sfxBus) sfxBus.gain.value = state.sfxVol;
  }
  function setVoice(on) {
    state.voice = !!on;
    if (!state.voice && currentAudio) {
      try { currentAudio.pause(); currentAudio.currentTime = 0; } catch (_) {}
    }
  }

  root.Sound = { init, playBGM, stopBGM, sfx, voice, setVolumes, setVoice, get current() { return state.current; } };
})(typeof window !== 'undefined' ? window : globalThis);
