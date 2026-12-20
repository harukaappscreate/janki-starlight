/* =========================================================
 *  カードコレクション / セーブデータ / ガチャ
 * ========================================================= */
(function (root) {
  'use strict';
  const { CHARS, SKILLS, OUTFIT_NAMES } = root.Chars;

  const RARITY = {
    R: { name: 'R', lv: 1, rate: 0.60, color: '#b9c3d6' },
    SR: { name: 'SR', lv: 2, rate: 0.28, color: '#ffd24d' },
    SSR: { name: 'SSR', lv: 3, rate: 0.10, color: '#ff7ad9' },
    UR: { name: 'UR', lv: 4, rate: 0.02, color: '#8be9ff' },
  };
  const FOIL_RATE = 0.12;
  const PACK_COST = 300;
  const PACK10_COST = 540;

  const TITLES = {
    hiyori: ['はじめまして！', 'ときめきステージ', '夏祭りの約束'],
    shizuku: ['放課後の読書', '蒼のセレナーデ', '月下の祈り'],
    luna: ['月夜のアイドル', 'ミッドナイトドレス', '闇夜の女王'],
    karen: ['紅蓮の勝負師', 'バーニングハート', '花火より熱く'],
    myao: ['にゃんこゲーマー', 'キャットウォーク', 'おかえりにゃさいませ'],
    nono: ['図書室のひみつ', 'グリーンメロディ', '翠の巫女'],
    reika: ['ごきげんよう', 'ゴールデンステージ', '漆黒の令嬢'],
    airi: ['氷の生徒会', 'ダイヤモンドダスト', 'スノープリンセス'],
    mahiru: ['深淵の少女', 'ブラッディローズ', '闇のメイド'],
    natsu: ['全力ダッシュ', 'サンシャインステージ', 'ひまわり浴衣'],
    mira: ['星の歌姫', '奇跡のプリズム', '天の川の願い'],
    yukari: ['生徒会長の微笑み', 'ラベンダーワルツ', '紫苑の巫女'],
  };

  const CARDS = [];
  for (const ch of CHARS) {
    const rs = ch.legend ? ['SSR', 'UR', 'UR'] : ['R', 'SR', 'SSR'];
    for (let v = 0; v < 3; v++) {
      CARDS.push({
        id: `${ch.id}_${v}`, charId: ch.id, variant: v, outfit: ch.outfits[v], rarity: rs[v],
        title: TITLES[ch.id][v], outfitName: OUTFIT_NAMES[ch.outfits[v]],
        expr: ['normal', 'happy', 'smug'][v],
      });
    }
  }
  const cardById = {}; for (const c of CARDS) cardById[c.id] = c;

  /* ---------------- セーブ ---------------- */
  const KEY = 'janki_starlight_save_v1';
  const defaultSave = () => ({
    coins: 1500, owned: { hiyori_0: { n: 1, foil: 0 }, shizuku_0: { n: 1, foil: 0 }, myao_0: { n: 1, foil: 0 } },
    selected: 'hiyori_0', selectedFoil: false, pity: 0,
    settings: { lang: null, bgm: 0.5, sfx: 0.8, voice: true, speed: 1, assist: true, lite: false, autoSkipCall: false, tapConfirm: true },
    stats: { games: 0, first: 0, yakuman: 0, bestScore: 0 }, seenNew: {},
    last: { mode: '4p', rule: 'normal', length: 'east' },
  });
  let save = null;
  function load() {
    try { const s = localStorage.getItem(KEY); if (s) save = Object.assign(defaultSave(), JSON.parse(s)); } catch (e) { /* ignore */ }
    if (!save) save = defaultSave();
    save.settings = Object.assign(defaultSave().settings, save.settings || {});
    return save;
  }
  function persist() { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { /* ignore */ } }

  function owned(cardId) { return save.owned[cardId] || null; }
  function addCard(cardId, foil) {
    const o = save.owned[cardId] || { n: 0, foil: 0 };
    const isNew = o.n === 0 && !foil ? true : (foil && o.foil === 0);
    o.n++; if (foil) o.foil++;
    save.owned[cardId] = o;
    return isNew;
  }
  function skillLevel(cardId, foil) {
    const c = cardById[cardId]; const o = owned(cardId);
    if (!c) return 1;
    let lv = RARITY[c.rarity].lv;
    if (foil) lv += 1;
    if (o && o.n >= 3) lv += 1;
    return Math.min(5, lv);
  }

  /* ---------------- ガチャ ---------------- */
  function rollRarity(minSR) {
    let r = Math.random();
    const order = ['UR', 'SSR', 'SR', 'R'];
    let acc = 0;
    for (const k of order) { acc += RARITY[k].rate; if (r < acc) { if (minSR && k === 'R') return 'SR'; return k; } }
    return minSR ? 'SR' : 'R';
  }
  function pull(count) {
    const res = [];
    for (let i = 0; i < count; i++) {
      save.pity = (save.pity || 0) + 1;
      let rar = rollRarity((i + 1) % 5 === 0 || i === count - 1);
      if (save.pity >= 50) { rar = Math.random() < 0.2 ? 'UR' : 'SSR'; }
      if (rar === 'SSR' || rar === 'UR') save.pity = 0;
      const pool = CARDS.filter(c => c.rarity === rar);
      const card = pool[Math.floor(Math.random() * pool.length)];
      const foil = Math.random() < FOIL_RATE;
      const isNew = addCard(card.id, foil);
      res.push({ card, foil, isNew });
    }
    persist();
    return res;
  }

  /* ---------------- カードHTML ---------------- */
  function cardHTML(card, opt) {
    opt = opt || {};
    const ch = root.Chars.byId[card.charId];
    const locked = opt.locked;
    const art = locked ? '' : root.Chars.artURL(ch, { expr: card.expr, outfit: card.outfit, variant: card.variant });
    const rar = RARITY[card.rarity];
    const cls = ['card', 'r-' + card.rarity];
    if (opt.foil) cls.push('foil');
    if (locked) cls.push('locked');
    if (opt.big) cls.push('big');
    const chData = (root.I18n && root.I18n.getChar(ch.id)) || ch;
    const chName = chData.name || ch.name;
    const cardTitle = (root.I18n && root.I18n.getCardTitle(ch.id, card.variant)) || card.title;
    const sk = (root.I18n && root.I18n.getSkill(ch.skill)) || SKILLS[ch.skill];
    const foilLabel = (root.I18n && root.I18n.lang === 'en') ? 'FOIL' : 'キラ';
    const lockText = (root.I18n && root.I18n.lang === 'en') ? '???' : '？？？';
    const stars = '★'.repeat(rar.lv + (opt.foil ? 1 : 0));
    return `<div class="${cls.join(' ')}" data-card="${card.id}" data-foil="${opt.foil ? 1 : 0}" style="--c:${ch.color};--c2:${ch.color2};--rc:${rar.color}">
      <div class="card-inner">
        <div class="card-bg"></div>
        ${locked ? '<div class="card-lock">?</div>' : `<img class="card-art" src="${art}" alt="">`}
        <div class="card-frame"></div>
        <div class="card-rar">${card.rarity}${opt.foil ? `<span class="kira">${foilLabel}</span>` : ''}</div>
        <div class="card-stars">${stars}</div>
        <div class="card-name">${locked ? lockText : `<small>【${cardTitle}】</small>${chName}`}</div>
        ${locked ? '' : `<div class="card-skill">${sk.name}</div>`}
        ${opt.count ? `<div class="card-count">×${opt.count}</div>` : ''}
        ${opt.isNew ? '<div class="card-new">NEW!</div>' : ''}
        <div class="card-holo"></div><div class="card-glitter"></div><div class="card-shine"></div>
      </div>
    </div>`;
  }

  /** ホロ/チルト (マウス追従) */
  function attachTilt(elm, strong) {
    const inner = elm.querySelector('.card-inner');
    const move = (e) => {
      const r = elm.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width), y = ((e.clientY - r.top) / r.height);
      const k = strong ? 18 : 10;
      inner.style.transform = `rotateY(${(x - 0.5) * k * 2}deg) rotateX(${(0.5 - y) * k * 2}deg)`;
      elm.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
      elm.style.setProperty('--my', (y * 100).toFixed(1) + '%');
      elm.style.setProperty('--hue', ((x + y) * 180).toFixed(0));
    };
    elm.addEventListener('pointermove', move);
    elm.addEventListener('pointerleave', () => { inner.style.transform = ''; elm.style.setProperty('--mx', '50%'); elm.style.setProperty('--my', '50%'); });
  }

  root.Cards = { CARDS, cardById, RARITY, PACK_COST, PACK10_COST, load, persist, get save() { return save; }, owned, addCard, skillLevel, pull, cardHTML, attachTilt };
})(typeof window !== 'undefined' ? window : globalThis);
