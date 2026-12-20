/* =========================================================
 *  雀姫☆スターライト - アプリ本体
 * ========================================================= */
(function () {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const sleep = (ms) => new Promise(r => setTimeout(r, ms));
  const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const { CHARS, SKILLS, byId: charById } = Chars;
  const { CARDS, cardById, RARITY } = Cards;
  const WIND = ['東', '南', '西', '北'];
  let save;
  let game = null, gameUI = null;
  let audioUnlocked = false;

  /* ---------------- 起動 ---------------- */
  async function boot() {
    save = Cards.load();
    if (window.I18n) {
      window.I18n.init(save.settings.lang);
      save.settings.lang = window.I18n.lang;
    }
    if (window.matchMedia && matchMedia('(hover: none)').matches) {
      const th = document.querySelector('.tap-hint');
      if (th) th.textContent = (window.I18n && window.I18n.lang === 'ja') ? 'タップでサウンドON' : 'Tap anywhere to enable audio';
    }
    applySettings();
    Scene3D.init($('#scene'));
    FX.init($('#fx-canvas'), $('#fx-layer'));
    await Chars.probeExternal();
    Scene3D.setupSeats(4);
    Scene3D.idle(true);
    buildTitle();
    bindGlobal();
    showScreen('title');
    $('#loading').classList.add('done');
    setTimeout(() => $('#loading').remove(), 800);
  }
  function unlockAudio() {
    if (audioUnlocked) return;
    audioUnlocked = true;
    Sound.init();
    Sound.setVolumes(save.settings.bgm, save.settings.sfx);
    const scr = currentScreen;
    Sound.playBGM(scr === 'gacha' || scr === 'collection' ? 'gacha' : 'title');
  }
  function applySettings() {
    const s = save.settings;
    Sound.setVolumes(s.bgm, s.sfx);
    Sound.setVoice(s.voice);
    Scene3D.speed = s.speed;
    FX.speed = s.speed;
    FX.lite = s.lite;
    document.body.classList.toggle('lite', !!s.lite);
    Scene3D.tapConfirm = s.tapConfirm !== false;
  }

  let currentScreen = null;
  function showScreen(name) {
    currentScreen = name;
    $$('.screen').forEach(el => el.classList.toggle('active', el.id === name));
    $('#hud').classList.toggle('hidden', name !== 'game');
    if (name === 'title') { refreshTitle(); if (audioUnlocked) Sound.playBGM('title'); Scene3D.idle(true); }
    if (name === 'setup') { buildSetup(); if (audioUnlocked) Sound.playBGM('title'); }
    if (name === 'collection') { buildCollection(); if (audioUnlocked) Sound.playBGM('gacha'); }
    if (name === 'gacha') { buildGacha(); if (audioUnlocked) Sound.playBGM('gacha'); }
    $$('.coins-val').forEach(e => e.textContent = save.coins.toLocaleString());
  }

  function bindGlobal() {
    document.addEventListener('pointerdown', unlockAudio, { once: false });
    document.addEventListener('click', (e) => {
      const b = e.target.closest('[data-go]');
      if (b) { Sound.sfx('click'); showScreen(b.dataset.go); }
      const m = e.target.closest('[data-modal]');
      if (m) { Sound.sfx('click'); openModal(m.dataset.modal); }
      const c = e.target.closest('[data-close]');
      if (c) { Sound.sfx('click'); closeModal(c.closest('.modal')); }
    });
    // 設定
    const s = save.settings;
    if ($('#set-lang') && window.I18n) $('#set-lang').value = window.I18n.lang;
    $('#set-bgm').value = s.bgm; $('#set-sfx').value = s.sfx; $('#set-voice').checked = s.voice;
    $('#set-speed').value = s.speed; $('#set-assist').checked = s.assist; $('#set-lite').checked = s.lite; $('#set-autoskip').checked = s.autoSkipCall; if ($('#set-tapconfirm')) $('#set-tapconfirm').checked = s.tapConfirm !== false;
    const upd = () => {
      s.bgm = +$('#set-bgm').value; s.sfx = +$('#set-sfx').value; s.voice = $('#set-voice').checked;
      s.speed = +$('#set-speed').value; s.assist = $('#set-assist').checked; s.lite = $('#set-lite').checked; s.autoSkipCall = $('#set-autoskip').checked; if ($('#set-tapconfirm')) s.tapConfirm = $('#set-tapconfirm').checked;
      applySettings(); Cards.persist();
    };
    $$('#settings input, #settings select:not(#set-lang)').forEach(i => i.addEventListener('input', upd));
    if ($('#set-lang')) {
      $('#set-lang').addEventListener('change', (e) => {
        const newLang = e.target.value;
        s.lang = newLang;
        Cards.persist();
        if (window.I18n) {
          window.I18n.setLanguage(newLang);
          buildHelp();
          if (currentScreen === 'setup') buildSetup();
          if (currentScreen === 'collection') buildCollection();
          if (currentScreen === 'gacha') buildGacha();
          refreshTitle();
        }
      });
    }
    $('#set-test-voice').addEventListener('click', () => { const ch = charById[cardById[save.selected].charId]; Sound.voice(ch, ch.lines.start, 'start'); });
    let resetArmed = false;
    let resetTimer = null;
    $('#set-reset').addEventListener('click', () => {
      const isEn = window.I18n && window.I18n.lang === 'en';
      if (!resetArmed) {
        resetArmed = true;
        $('#set-reset').textContent = isEn ? 'Are you sure?' : '本当に初期化？';
        clearTimeout(resetTimer);
        resetTimer = setTimeout(() => {
          resetArmed = false;
          $('#set-reset').textContent = isEn ? 'Reset Save Data' : 'セーブ初期化';
        }, 4000);
        return;
      }
      clearTimeout(resetTimer);
      try { localStorage.removeItem('janki_starlight_save_v1'); } catch (e) { /* */ }
      location.reload();
    });
    $('#btn-quit').addEventListener('click', () => { quitGame(); });
    $('#btn-auto').addEventListener('click', () => {
      if (!gameUI) return;
      gameUI.auto = !gameUI.auto;
      $('#btn-auto').classList.toggle('on', gameUI.auto);
      FX.cutIn({ kind: 'stamp', text: gameUI.auto ? 'AUTO ON' : 'AUTO OFF', color: '#6fd5ff' });
      if (gameUI.auto && gameUI.pending && gameUI.pending.autoFn) gameUI.pending.autoFn();
    });
    buildHelp();
  }
  function openModal(id) { $('#' + id).classList.add('open'); }
  function closeModal(el) { if (el) el.classList.remove('open'); }

  /* ---------------- タイトル ---------------- */
  function buildTitle() {
    const wrap = $('#title-chars');
    const picks = CHARS.slice().sort(() => Math.random() - 0.5).slice(0, 5);
    wrap.innerHTML = picks.map((ch, i) => `<img class="tc tc${i}" src="${Chars.artURL(ch, { expr: i === 2 ? 'happy' : 'normal', outfit: ch.outfits[1], variant: 1 })}" style="--d:${i * 0.35}s">`).join('');
  }
  function refreshTitle() {
    $$('.coins-val').forEach(e => e.textContent = save.coins.toLocaleString());
    const own = Object.keys(save.owned).length;
    const isEn = window.I18n && window.I18n.lang === 'en';
    $('#title-progress').textContent = isEn ? `Cards ${own}/${CARDS.length}` : `カード ${own}/${CARDS.length}`;
  }

  /* ---------------- 対局設定 ---------------- */
  let setupState = null;
  function buildSetup() {
    if (!cardById[save.selected] || !Cards.owned(save.selected)) save.selected = Object.keys(save.owned)[0];
    setupState = setupState || { mode: save.last.mode, rule: save.last.rule, length: save.last.length, opponents: null };
    const card = cardById[save.selected];
    const foil = save.selectedFoil && Cards.owned(save.selected).foil > 0;
    $('#setup-card').innerHTML = Cards.cardHTML(card, { foil, big: true });
    Cards.attachTilt($('#setup-card .card'), true);
    const ch = charById[card.charId];
    const chData = (window.I18n && window.I18n.getChar(ch.id)) || ch;
    const sk = (window.I18n && window.I18n.getSkill(ch.skill)) || SKILLS[ch.skill];
    $('#setup-skill').innerHTML = `<b>${esc(sk.name)}</b> Lv.${Cards.skillLevel(card.id, foil)}<br><span>${esc(sk.desc)}</span>`;
    $$('#setup .seg').forEach(seg => {
      const key = seg.dataset.key;
      $$('button', seg).forEach(b => {
        b.classList.toggle('on', b.dataset.val === setupState[key]);
        b.onclick = () => { Sound.sfx('click'); setupState[key] = b.dataset.val; if (key === 'mode') setupState.opponents = null; buildSetup(); };
      });
    });
    const n = setupState.mode === '3p' ? 3 : 4;
    if (!setupState.opponents || setupState.opponents.includes(ch.id) || setupState.opponents.length !== n - 1) {
      setupState.opponents = CHARS.filter(c => c.id !== ch.id).sort(() => Math.random() - 0.5).slice(0, n - 1).map(c => c.id);
    }
    $('#setup-opps').innerHTML = setupState.opponents.map(id => {
      const c = charById[id];
      const cd = (window.I18n && window.I18n.getChar(c.id)) || c;
      return `<div class="opp" style="--c:${c.color}"><img src="${Chars.artURL(c, { outfit: c.outfits[0] })}"><span>${esc(cd.name)}</span><small>${esc(cd.title)}</small></div>`;
    }).join('');
    $('#setup-shuffle').onclick = () => { Sound.sfx('click'); setupState.opponents = null; buildSetup(); };
    $('#setup-change').onclick = () => { Sound.sfx('click'); openCardPicker(); };
    $('#setup-start').onclick = () => { Sound.sfx('click'); save.last = { mode: setupState.mode, rule: setupState.rule, length: setupState.length }; Cards.persist(); startGame(); };
    const feverOn = setupState.rule === 'fever';
    $('#setup-rule-note').textContent = feverOn
      ? (window.I18n ? window.I18n.t('setup_rule_note_fever') : '役満フィーバー')
      : (window.I18n ? window.I18n.t('setup_rule_note_normal') : '通常ルール');
  }
  function openCardPicker() {
    const grid = $('#picker-grid');
    const list = [];
    for (const c of CARDS) {
      const o = Cards.owned(c.id); if (!o) continue;
      list.push(Cards.cardHTML(c, { count: o.n }));
      if (o.foil) list.push(Cards.cardHTML(c, { foil: true, count: o.foil }));
    }
    grid.innerHTML = list.join('');
    $$('.card', grid).forEach(el => {
      Cards.attachTilt(el);
      el.onclick = () => { Sound.sfx('click'); save.selected = el.dataset.card; save.selectedFoil = el.dataset.foil === '1'; Cards.persist(); closeModal($('#picker')); setupState.opponents = null; buildSetup(); };
    });
    openModal('picker');
  }

  /* ---------------- コレクション ---------------- */
  let colFilter = 'all';
  function buildCollection() {
    const grid = $('#col-grid');
    const ownedN = CARDS.filter(c => Cards.owned(c.id)).length;
    const foilN = CARDS.filter(c => (Cards.owned(c.id) || {}).foil).length;
    const isEn = window.I18n && window.I18n.lang === 'en';
    const progText = isEn
      ? `Collection <b>${ownedN}</b>/${CARDS.length}　Foil <b>${foilN}</b>/${CARDS.length}`
      : `収集率 <b>${ownedN}</b>/${CARDS.length}　キラ <b>${foilN}</b>/${CARDS.length}`;
    $('#col-progress').innerHTML = `${progText}<div class="bar"><i style="width:${ownedN / CARDS.length * 100}%"></i></div>`;
    $$('#col-tabs button').forEach(b => { b.classList.toggle('on', b.dataset.f === colFilter); b.onclick = () => { Sound.sfx('click'); colFilter = b.dataset.f; buildCollection(); }; });
    const list = CARDS.filter(c => {
      const o = Cards.owned(c.id);
      if (colFilter === 'all') return true;
      if (colFilter === 'owned') return !!o;
      if (colFilter === 'foil') return o && o.foil;
      return c.rarity === colFilter;
    });
    grid.innerHTML = list.map(c => {
      const o = Cards.owned(c.id);
      return Cards.cardHTML(c, { locked: !o, foil: o && o.foil > 0, count: o ? o.n : 0 });
    }).join('');
    $$('.card', grid).forEach(el => {
      if (el.classList.contains('locked')) return;
      Cards.attachTilt(el);
      el.onclick = () => { Sound.sfx('click'); openCardDetail(el.dataset.card, el.dataset.foil === '1'); };
    });
  }
  function openCardDetail(cardId, foil) {
    const card = cardById[cardId], ch = charById[card.charId], o = Cards.owned(cardId);
    const isEn = window.I18n && window.I18n.lang === 'en';
    const chData = (window.I18n && window.I18n.getChar(ch.id)) || ch;
    const chName = chData.name || ch.name;
    const cardTitle = (window.I18n && window.I18n.getCardTitle(ch.id, card.variant)) || card.title;
    const outfitName = (window.I18n && window.I18n.getOutfitName(card.outfit)) || card.outfitName;
    const sk = (window.I18n && window.I18n.getSkill(ch.skill)) || SKILLS[ch.skill];
    const lines = chData.lines || ch.lines;
    const aiStyles = isEn
      ? { speed: 'Speed', defense: 'Defense', attack: 'Aggressive', balance: 'Balanced', value: 'High Value' }
      : { speed: 'スピード', defense: '守備', attack: '攻撃', balance: 'バランス', value: '高打点' };
    const box = $('#card-detail-body');
    const render = (f) => {
      box.innerHTML = `
      <div class="cd-left">${Cards.cardHTML(card, { foil: f, big: true })}
        ${o.foil ? `<div class="seg small cd-foil"><button data-v="0" class="${f ? '' : 'on'}">${isEn ? 'Normal' : 'ノーマル'}</button><button data-v="1" class="${f ? 'on' : ''}">${isEn ? 'Foil ✦' : 'キラ ✦'}</button></div>` : ''}</div>
      <div class="cd-right" style="--c:${ch.color}">
        <div class="cd-title">【${esc(cardTitle)}】</div>
        <div class="cd-name">${esc(chName)}${ch.kana && !isEn ? ` <small>${esc(ch.kana)}</small>` : ''}</div>
        <div class="cd-sub">${esc(chData.title)} / ${isEn ? `Age ${ch.age}` : `${ch.age}歳`} / ${esc(outfitName)}</div>
        <p class="cd-bio">${esc(chData.bio)}</p>
        <div class="cd-skill"><b>${isEn ? 'Skill' : 'スキル'}: ${esc(sk.name)}</b> <span class="lv">Lv.${Cards.skillLevel(cardId, f)}</span><br>${esc(sk.desc)}</div>
        <div class="cd-meta">${isEn ? `Owned: ${o.n} (Foil: ${o.foil}) / Style: ${aiStyles[ch.ai] || ch.ai}` : `所持: ${o.n}枚（キラ ${o.foil}枚） / 雀風: ${aiStyles[ch.ai] || ch.ai}`}</div>
        <div class="cd-lines">${['start', 'riichi', 'tsumo', 'ron', 'yakuman'].map(k => `<button class="line-btn" data-k="${k}">▶ ${esc(lines[k])}</button>`).join('')}</div>
        <div class="cd-actions"><button class="btn primary" id="cd-play">${isEn ? 'Play With This Card' : 'このカードで対局'}</button><button class="btn" id="cd-select">${isEn ? 'Select' : '選択する'}</button></div>
      </div>`;
      Cards.attachTilt($('.card', box), true);
      $$('.line-btn', box).forEach(b => b.onclick = () => Sound.voice(ch, ch.lines[b.dataset.k], b.dataset.k));
      $$('.cd-foil button', box).forEach(b => b.onclick = () => { Sound.sfx('flip'); render(b.dataset.v === '1'); });
      $('#cd-select', box).onclick = () => { save.selected = cardId; save.selectedFoil = f; Cards.persist(); Sound.sfx('coin'); $('#cd-select', box).textContent = isEn ? 'Selected ✓' : '選択中 ✓'; };
      $('#cd-play', box).onclick = () => { save.selected = cardId; save.selectedFoil = f; Cards.persist(); closeModal($('#card-detail')); setupState = null; showScreen('setup'); };
    };
    render(foil);
    openModal('card-detail');
    Sound.voice(ch, ch.lines.start, 'start');
  }

  /* ---------------- ガチャ ---------------- */
  function buildGacha() {
    $$('.coins-val').forEach(e => e.textContent = save.coins.toLocaleString());
    const isEn = window.I18n && window.I18n.lang === 'en';
    const pityLeft = Math.max(0, 50 - (save.pity || 0));
    $('#gacha-pity').textContent = isEn ? `Guaranteed SSR+ in ${pityLeft} card(s)` : `SSR以上確定まであと ${pityLeft} 枚`;
    $('#gacha-1').disabled = save.coins < Cards.PACK_COST;
    $('#gacha-10').disabled = save.coins < Cards.PACK10_COST;
    $('#gacha-1').onclick = () => openPack(5, Cards.PACK_COST);
    $('#gacha-10').onclick = () => openPack(10, Cards.PACK10_COST);
    $('#gacha-free').style.display = save.coins < Cards.PACK_COST ? 'block' : 'none';
    $('#gacha-free').onclick = () => { save.coins += 300; Cards.persist(); Sound.sfx('coin'); buildGacha(); };
    const feat = CARDS.filter(c => c.rarity === 'UR' || c.rarity === 'SSR').slice(0, 99);
    const pickC = feat[Math.floor(Date.now() / 60000) % feat.length];
    $('#gacha-feature').innerHTML = Cards.cardHTML(pickC, { foil: true });
    Cards.attachTilt($('#gacha-feature .card'), true);
  }
  async function openPack(count, cost) {
    if (save.coins < cost) return;
    save.coins -= cost;
    const res = Cards.pull(count);
    Cards.persist();
    const isEn = window.I18n && window.I18n.lang === 'en';
    const best = res.reduce((a, r) => Math.max(a, RARITY[r.card.rarity].lv + (r.foil ? 0.5 : 0)), 0);
    const ov = $('#pack-open');
    ov.innerHTML = `<div class="pack-stage"><div class="pack ${best >= 4 ? 'ur' : best >= 3 ? 'ssr' : best >= 2 ? 'sr' : ''}"><div class="pack-logo">雀姫<br><small>STARLIGHT PACK</small></div><div class="pack-shine"></div></div></div>`;
    ov.classList.add('open');
    Sound.sfx('whoosh');
    await sleep(300);
    $('.pack', ov).classList.add('shake');
    await sleep(1100);
    FX.flash(best >= 4 ? '#bff' : best >= 3 ? '#fbf' : '#fff', 0.6);
    Sound.sfx(best >= 3 ? 'reveal' : 'sparkle', best >= 4 ? 'UR' : best >= 3 ? 'SSR' : 'SR');
    FX.sparkles(innerWidth / 2, innerHeight / 2, 120, best >= 3 ? ['#fff', '#ff8fd0', '#8be9ff', '#ffe066'] : ['#fff', '#ffe066']);
    ov.innerHTML = `<div class="pack-cards n${count}">${res.map((r, i) => `<div class="flip" data-i="${i}" style="--d:${i * 0.06}s"><div class="flip-inner"><div class="flip-back r-${r.card.rarity}"><span>${isEn ? 'STAR' : '雀姫'}</span></div><div class="flip-front">${Cards.cardHTML(r.card, { foil: r.foil, isNew: r.isNew })}</div></div></div>`).join('')}</div>
      <div class="pack-btns"><button class="btn" id="flip-all">${isEn ? 'Reveal All' : 'すべてめくる'}</button><button class="btn primary" id="pack-ok" style="display:none">OK</button></div>`;
    let flipped = 0;
    const flipOne = async (el) => {
      if (el.classList.contains('open')) return;
      el.classList.add('open');
      flipped++;
      const r = res[+el.dataset.i];
      const rect = el.getBoundingClientRect();
      Sound.sfx('flip');
      if (r.card.rarity === 'SSR' || r.card.rarity === 'UR' || r.foil) {
        Sound.sfx('reveal', r.card.rarity);
        FX.sparkles(rect.left + rect.width / 2, rect.top + rect.height / 2, 70, ['#fff', '#ff8fd0', '#8be9ff', '#ffe066'], 500);
        if (r.card.rarity === 'UR' || r.card.rarity === 'SSR') { FX.flash('rgba(255,255,255,.6)', 0.4); const ch = charById[r.card.charId]; Sound.voice(ch, ch.lines.start, 'start'); }
      }
      Cards.attachTilt($('.card', el));
      if (flipped === res.length) { $('#flip-all').style.display = 'none'; $('#pack-ok').style.display = ''; if (best >= 3) FX.confetti(140); }
    };
    $$('.flip', ov).forEach(el => el.onclick = () => flipOne(el));
    $('#flip-all').onclick = async () => { for (const el of $$('.flip', ov)) { if (!el.classList.contains('open')) { flipOne(el); await sleep(140); } } };
    $('#pack-ok').onclick = () => { Sound.sfx('click'); ov.classList.remove('open'); ov.innerHTML = ''; buildGacha(); };
  }

  /* ---------------- ヘルプ ---------------- */
  function buildHelp() {
    const isEn = window.I18n && window.I18n.lang === 'en';
    const rows = isEn ? [
      ['1 Han', 'Riichi, Ippatsu, Menzen Tsumo, Pinfu, All Simples (Tanyao), Pure Double Chow (Iipeikou), Yakuhai (White/Green/Red/Seat/Round Wind), Under the Sea (Haitei), Under the River (Houtei), Rinshan Kaihou, Robbing a Kan (Chankan)'],
      ['2 Han', 'Double Riichi, Seven Pairs (Chiitoitsu), Mixed Triple Chow (Sanshoku, Open 1), Pure Straight (Ittsu, Open 1), Chanta (Open 1), All Triplets (Toitoi), Three Concealed Triplets (Sanankou), Triple Triplets (Sanshoku Doukou), Three Kans, Little Three Dragons, All Terminals & Honors (Honroutou)'],
      ['3 Han', 'Twice Pure Double Chow (Ryanpeikou), Half Flush (Honitsu, Open 2), Pure Terminal Hand (Junchan, Open 2)'],
      ['6 Han', 'Full Flush (Chinitsu, Open 5)'],
      ['Yakuman', 'Tenhou, Chiihou, Thirteen Orphans (Kokushi), Four Concealed Triplets (Suuankou), Big Three Dragons (Daisangen), Little Four Winds, All Honors, All Green, All Terminals, Nine Gates, Four Kans'],
      ['Double Yakuman', 'Thirteen Orphans 13-Wait, Four Concealed Triplets Single Wait, Big Four Winds, Pure Nine Gates'],
    ] : [
      ['1翻', '立直・一発・門前清自摸和・平和・断么九・一盃口・役牌（白發中/場風/自風）・海底摸月・河底撈魚・嶺上開花・槍槓'],
      ['2翻', 'ダブル立直・七対子・三色同順(鳴き1)・一気通貫(鳴き1)・混全帯么九(鳴き1)・対々和・三暗刻・三色同刻・三槓子・小三元・混老頭'],
      ['3翻', '二盃口・混一色(鳴き2)・純全帯么九(鳴き2)'],
      ['6翻', '清一色(鳴き5)'],
      ['役満', '天和・地和・国士無双・四暗刻・大三元・小四喜・字一色・緑一色・清老頭・九蓮宝燈・四槓子'],
      ['W役満', '国士無双十三面待ち・四暗刻単騎・大四喜・純正九蓮宝燈'],
    ];
    const rulesH = window.I18n ? window.I18n.t('help_rules_heading') : '操作';
    const r1 = window.I18n ? window.I18n.t('help_rule_1') : '手牌をクリックで打牌。ホバーで牌が浮き、アシストONなら待ちを表示';
    const r2 = window.I18n ? window.I18n.t('help_rule_2') : '画面下のボタンでツモ・リーチ・鳴き・北抜きなど';
    const r3 = window.I18n ? window.I18n.t('help_rule_3') : 'カットインはクリックでスキップできます';
    const h3pH = window.I18n ? window.I18n.t('help_3p_heading') : '3人麻雀';
    const h3p1 = window.I18n ? window.I18n.t('help_3p_1') : '2萬〜8萬を抜いた108枚。チーなし。北は「北抜き」で抜きドラになります';
    const h3p2 = window.I18n ? window.I18n.t('help_3p_2') : 'ツモ損あり（北家の支払い分なし）';
    $('#help-body').innerHTML = `<table class="yaku-table">${rows.map(r => `<tr><th>${r[0]}</th><td>${r[1]}</td></tr>`).join('')}</table>
      <h4>${rulesH}</h4><ul><li>${r1}</li><li>${r2}</li><li>${r3}</li></ul>
      <h4>${h3pH}</h4><ul><li>${h3p1}</li><li>${h3p2}</li></ul>`;
  }

  /* =========================================================
   *  対局
   * ========================================================= */
  function startGame() {
    const card = cardById[save.selected];
    const foil = !!(save.selectedFoil && Cards.owned(save.selected) && Cards.owned(save.selected).foil);
    const me = charById[card.charId];
    const n = setupState.mode === '3p' ? 3 : 4;
    const opps = setupState.opponents.slice(0, n - 1).map(id => charById[id]);
    const seats = [{ char: me, card, foil, human: true }].concat(opps.map(c => {
      const pool = CARDS.filter(x => x.charId === c.id);
      const cd = pool[Math.floor(Math.random() * Math.min(2, pool.length))];
      return { char: c, card: cd, foil: false, human: false };
    }));
    const players = seats.map((s, i) => ({
      name: s.char.name, human: s.human, style: s.char.ai,
      skill: { type: s.char.skill, level: s.human ? Cards.skillLevel(s.card.id, s.foil) : 1 + (i % 2) },
    }));
    const G = new GameMod.Game({ mode: setupState.mode, length: setupState.length, fever: setupState.rule === 'fever', players, ui: null });
    gameUI = new GameUI(G, seats);
    G.ui = gameUI;
    game = G;
    showScreen('game');
    Scene3D.idle(false);
    Scene3D.setupSeats(n);
    G.run().catch(e => { console.error(e); });
  }
  function quitGame() {
    if (game) { game.aborted = true; }
    if (gameUI) gameUI.abort();
    Sound.stopBGM();
    Scene3D.clearAuras();
    Scene3D.resetCamera(0.4);
    game = null; gameUI = null;
    showScreen('title');
  }

  class GameUI {
    constructor(g, seats) {
      this.g = g; this.seats = seats; this.n = seats.length;
      this.pending = null; this.aborted = false;
      this.auto = /[?&]auto=1/.test(location.search);
      $('#btn-auto').classList.toggle('on', this.auto);
      this.doraIds = [];
      this.turn = -1;
      this.riichi = new Array(this.n).fill(false);
      this.scores = null;
      this.tensionOn = false;
      this.buildHUD();
      Scene3D.onTileClick = null;
      Scene3D.onHover = (id) => this.onHover(id);
    }
    get speed() { return save.settings.speed || 1; }
    wait(ms) { return sleep(ms / this.speed); }
    abort() {
      this.aborted = true;
      if (this.pending) { const p = this.pending; p.resolve(p.type === 'self' ? { action: 'discard', id: -1 } : { action: 'skip' }); this.pending = null; }
      Scene3D.setInteractive(false);
      Scene3D.onTileClick = null;
      this.clearActions();
      $('#result').classList.remove('open');
      $('#final').classList.remove('open');
    }
    art(p, expr) {
      const s = this.seats[p];
      return Chars.artURL(s.char, { expr: expr || 'normal', outfit: s.card.outfit, variant: s.card.variant });
    }
    seatPos(p) { return this.n === 3 ? [0, 1, 3][p] : p; }

    /* ---------- HUD ---------- */
    buildHUD() {
      const box = $('#seats');
      const isEn = window.I18n && window.I18n.lang === 'en';
      box.innerHTML = this.seats.map((s, p) => {
        const cd = (window.I18n && window.I18n.getChar(s.char.id)) || s.char;
        return `
        <div class="seat sp${this.seatPos(p)} ${s.foil ? 'foil' : ''}" data-p="${p}" style="--c:${s.char.color}">
          <div class="seat-portrait"><img src="${this.art(p)}"></div>
          <div class="seat-info">
            <div class="seat-top"><span class="seat-wind">${isEn ? 'E' : '東'}</span><span class="seat-name">${esc(cd.name)}</span></div>
            <div class="seat-score">25000</div>
            <div class="seat-tags"><span class="tag-riichi">${isEn ? 'Riichi' : 'リーチ'}</span><span class="tag-fever"></span></div>
          </div>
        </div>`;
      }).join('');
      $('#actions').innerHTML = '';
      $('#hint').textContent = '';
    }
    updateHUD() {
      const g = this.g, h = g.h;
      if (!h) return;
      const scores = this.scores || g.scores;
      const isEn = window.I18n && window.I18n.lang === 'en';
      const windList = isEn ? ['E', 'S', 'W', 'N'] : ['東', '南', '西', '北'];
      const windFull = isEn ? ['East', 'South', 'West', 'North'] : ['東', '南', '西', '北'];
      this.seats.forEach((s, p) => {
        const el = $(`.seat[data-p="${p}"]`);
        if (!el) return;
        const wIdx = (p - h.dealer + this.n) % this.n;
        const w = windList[wIdx];
        $('.seat-wind', el).textContent = w;
        $('.seat-wind', el).classList.toggle('dealer', wIdx === 0);
        $('.seat-score', el).textContent = scores[p].toLocaleString();
        el.classList.toggle('turn', this.turn === p);
        el.classList.toggle('riichi', !!this.riichi[p]);
      });
      const roundIdx = ((h.dealer - g.firstDealer + this.n) % this.n) + 1;
      const roundStr = isEn ? `${windFull[g.roundWind]} ${roundIdx}` : `${WIND[g.roundWind]}${roundIdx}局`;
      Scene3D.setCenter({
        roundText: roundStr,
        honba: g.honba, kyotaku: g.kyotaku, remaining: Math.max(0, g.remaining()),
        scores: scores.map(x => x), winds: this.seats.map((_, p) => windList[(p - h.dealer + this.n) % this.n]), turn: this.turn, riichi: this.riichi,
      });
      const honbaStr = window.I18n ? window.I18n.t('lbl_honba', { n: g.honba }) : `${g.honba}本場`;
      const kyoStr = window.I18n ? window.I18n.t('lbl_kyotaku', { n: g.kyotaku }) : `供託 ${g.kyotaku}`;
      const remStr = window.I18n ? window.I18n.t('lbl_remain', { n: Math.max(0, g.remaining()) }) : `残 ${Math.max(0, g.remaining())}`;
      const doraStr = window.I18n ? window.I18n.t('lbl_dora') : 'ドラ表示';
      $('#round-info').innerHTML = `<b>${roundStr}</b> ${honbaStr} <span class="kyotaku">${kyoStr}</span> <span class="remain">${remStr}</span>`;
      $('#dora-box').innerHTML = `<span class="lbl">${doraStr}</span>${this.doraIds.map(id => Tiles2D.tileHTML(id, { small: true })).join('')}`;
    }

    /* ---------- イベント ---------- */
    async event(name, d) {
      if (this.aborted) return;
      try { await this['on_' + name](d); } catch (e) { console.error(name, e); }
    }
    async on_gameStart() {
      this.scores = this.g.scores.slice();
      Sound.playBGM('game');
      const me = this.seats[0];
      const isEn = window.I18n && window.I18n.lang === 'en';
      const startText = this.g.fever
        ? (window.I18n ? window.I18n.t('banner_fever_start') : '役満フィーバー 開幕！')
        : (window.I18n ? window.I18n.t('banner_match_start') : '対局開始！');
      const subInfo = window.I18n
        ? window.I18n.t('banner_sub_info', {
            players: this.n,
            length: this.g.lastRoundWind ? window.I18n.t('round_name_south') : window.I18n.t('round_name_east')
          })
        : `${this.n}人麻雀・${this.g.lastRoundWind ? '半荘戦' : '東風戦'}`;
      await FX.cutIn({ kind: 'banner', text: startText, sub: subInfo, color: me.char.color });
      Sound.voice(me.char, me.char.lines.start, 'start');
    }
    async on_handStart(d) {
      const g = this.g;
      this.riichi = new Array(this.n).fill(false);
      this.turn = d.dealer;
      this.doraIds = d.doraIds.slice();
      this.scores = d.scores.slice();
      this.tensionOn = false;
      Scene3D.clearAuras();
      Scene3D.resetCamera(0.6);
      $$('.seat .tag-fever').forEach(e => e.textContent = '');
      this.updateHUD();
      Sound.playBGM('game');
      const doraT = this.doraIds.map(id => MJ.doraFromIndicator(id >> 2, g.is3p));
      await Scene3D.newHand({ wall: d.wall, deadStart: d.deadStart, dealer: d.dealer, wallBreak: d.wallBreak, dealBatches: d.dealBatches, hands: d.hands, doraIds: d.doraIds });
      Scene3D.setDoraTypes(doraT);
      Sound.sfx('deal');
      const isEn = window.I18n && window.I18n.lang === 'en';
      const windFull = isEn ? ['East', 'South', 'West', 'North'] : ['東', '南', '西', '北'];
      const rt = isEn ? `${windFull[g.roundWind]} ${d.dealerIdx + 1}` : `${WIND[g.roundWind]} ${d.dealerIdx + 1} 局`;
      const dealerChar = (window.I18n && window.I18n.getChar(this.seats[d.dealer].char.id)) || this.seats[d.dealer].char;
      const subDealer = window.I18n
        ? window.I18n.t('banner_sub_dealer', { honba: d.honba, dealer: dealerChar.name })
        : `${d.honba}本場　親: ${this.seats[d.dealer].char.name}`;
      await FX.cutIn({ kind: 'banner', text: rt, sub: subDealer, color: this.seats[d.dealer].char.color });
      if (d.fever) {
        d.fever.forEach((f, p) => {
          if (f) $(`.seat[data-p="${p}"] .tag-fever`).textContent = p === 0 ? '★' + f : (window.I18n ? window.I18n.t('tag_fever_hint') : '★役満の気配');
        });
        if (d.fever[0]) await FX.cutIn({
          kind: 'fever',
          text: d.fever[0],
          sub: window.I18n ? window.I18n.t('fever_hint_sub') : 'ツモが狙いの牌に寄りやすくなっています！'
        });
      }
      this.updateHint();
    }
    async on_draw(d) {
      this.turn = d.p;
      Scene3D.syncWall(this.g.h.wall);
      this.updateHUD();
      if (d.p === 0) { Sound.sfx('draw'); await Scene3D.draw(0, d.id); this.updateHint(); }
      else { Scene3D.draw(d.p, d.id); await this.wait(this.g.h.players[d.p].riichi ? 380 : 480); }
    }
    async on_discard(d) {
      const s = this.seats[d.p];
      if (d.riichi) {
        const chData = (window.I18n && window.I18n.getChar(s.char.id)) || s.char;
        const line = (chData.lines && chData.lines.riichi) || s.char.lines.riichi;
        Sound.voice(s.char, s.char.lines.riichi, 'riichi');
        await FX.cutIn({
          kind: 'riichi',
          art: this.art(d.p, 'determined'),
          text: window.I18n ? window.I18n.t('cutin_riichi') : 'リーチ',
          line,
          color: s.char.color,
          foil: s.foil,
          char: s.char
        });
      }
      Sound.sfx(d.riichi ? 'tileHard' : 'tile');
      await Scene3D.discard(d.p, d.id, d.riichi, d.hand);
      if (d.p === 0) this.updateHint();
    }
    async on_riichi(d) {
      this.riichi[d.p] = true;
      const s = this.seats[d.p];
      Scene3D.aura(d.p, [s.char.color, '#ffffff'], true);
      if (!this.tensionOn) { this.tensionOn = true; Sound.playBGM('tension'); }
      this.updateHUD();
    }
    async on_riichiStick(d) {
      this.scores = d.scores.slice();
      Scene3D.riichiStick(d.p, this.seats[d.p].char.color);
      Sound.sfx('coin');
      this.updateHUD();
    }
    async on_call(d) {
      const s = this.seats[d.p];
      const isEn = window.I18n && window.I18n.lang === 'en';
      const label = isEn
        ? { pon: 'Pon', chi: 'Chi', minkan: 'Kan', ankan: 'Kan', kakan: 'Kan' }[d.type]
        : { pon: 'ポン', chi: 'チー', minkan: 'カン', ankan: 'カン', kakan: 'カン' }[d.type];
      const key = { pon: 'pon', chi: 'chi', minkan: 'kan', ankan: 'kan', kakan: 'kan' }[d.type];
      Sound.voice(s.char, s.char.lines[key], key);
      FX.cutIn({ kind: 'call', art: this.art(d.p, 'smug'), text: label + '！', color: s.char.color });
      await this.wait(250);
      await Scene3D.call(d.p, d.meld, d.from, d.hand);
      this.turn = d.p;
      this.updateHUD();
      if (d.p === 0) this.updateHint();
    }
    async on_nuki(d) {
      const s = this.seats[d.p];
      const isEn = window.I18n && window.I18n.lang === 'en';
      Sound.voice(s.char, s.char.lines.nuki, 'nuki');
      FX.cutIn({ kind: 'call', art: this.art(d.p, 'happy'), text: isEn ? 'Pei!' : '北！', color: s.char.color });
      await Scene3D.nuki(d.p, d.id, this.g.h.players[d.p].hand);
    }
    async on_dora(d) {
      const newIds = d.doraIds.filter(x => !this.doraIds.includes(x));
      this.doraIds = d.doraIds.slice();
      Scene3D.setDora(newIds);
      Scene3D.setDoraTypes(this.doraIds.map(id => MJ.doraFromIndicator(id >> 2, this.g.is3p)));
      Sound.sfx('dora');
      this.updateHUD();
      await this.wait(300);
    }
    async on_scores(d) { this.scores = d.scores.slice(); this.updateHUD(); }

    async on_win(d) {
      Scene3D.setInteractive(false);
      this.clearActions();
      Sound.stopBGM(0.2);
      for (let i = 0; i < d.wins.length; i++) {
        const w = d.wins[i];
        if (this.aborted) return;
        const s = this.seats[w.p];
        const r = w.result;
        const ym = r.yakuman > 0;
        const chData = (window.I18n && window.I18n.getChar(s.char.id)) || s.char;
        const line = ym
          ? (chData.lines?.yakuman || s.char.lines.yakuman)
          : (w.tsumo ? (chData.lines?.tsumo || s.char.lines.tsumo) : (chData.lines?.ron || s.char.lines.ron));
        const vkey = ym ? 'yakuman' : (w.tsumo ? 'tsumo' : 'ron');
        Sound.voice(s.char, line, vkey);
        Scene3D.pulseBloom(ym ? 2.2 : 1.4, ym ? 3 : 1.5);
        if (ym) {
          Sound.playBGM('yakuman', { then: 'result' });
          const yNames = r.yaku.map(y => window.I18n ? window.I18n.yakuName(y.name) : y.name);
          await FX.cutIn({ kind: 'yakuman', art: this.art(w.p, 'happy'), names: yNames, line, color: s.char.color, foil: s.foil });
        } else {
          Sound.playBGM('win', { then: 'result' });
          const winText = w.tsumo
            ? (window.I18n ? window.I18n.t('cutin_tsumo') : 'ツモ')
            : (window.I18n ? window.I18n.t('cutin_ron') : 'ロン');
          await FX.cutIn({ kind: 'win', art: this.art(w.p, w.p === 0 ? 'happy' : 'smug'), text: winText, line, color: s.char.color, foil: s.foil });
        }
        if (this.aborted) return;
        Scene3D.focusSeat(w.p, 1.0);
        await Scene3D.revealHand(w.p, w.hand, w.tsumo ? w.winId : w.winId);
        if (w.uraIds && w.uraIds.length) { Scene3D.flipUra(w.uraIds); Sound.sfx('dora'); }
        Scene3D.burstAtSeat(w.p, [s.char.color, '#ffffff', '#ffe066'], ym ? 260 : 140, { speed: 8, life: 1.6, size: 0.6, up: 4 });
        if (ym) FX.confetti(160);
        await this.wait(700);
        await this.showWinResult(w, d, i === d.wins.length - 1);
      }
      this.scores = d.after.slice();
      Scene3D.resetCamera(0.8);
      this.updateHUD();
    }
    async on_ryuukyoku(d) {
      Scene3D.setInteractive(false);
      this.clearActions();
      Sound.stopBGM(0.4);
      Sound.sfx('ryuukyoku');
      const reasonMap = {
        '荒牌流局': 'draw_reason_normal',
        '九種九牌': 'draw_reason_kyuushu',
        '四風連打': 'draw_reason_suufon',
        '四家立直': 'draw_reason_suuka',
        '四槓散了': 'draw_reason_suukan'
      };
      const reasonText = window.I18n ? window.I18n.t(reasonMap[d.reason] || d.reason) : d.reason;
      const drawText = window.I18n ? window.I18n.t('stamp_draw') : '流局';
      await FX.cutIn({ kind: 'stamp', text: drawText, sub: reasonText, color: '#6fd5ff' });
      const ps = [];
      d.tenpai.forEach((t, p) => { if (t) ps.push(Scene3D.revealHand(p, d.hands[p], null)); });
      await Promise.all(ps);
      Sound.playBGM('result');
      const box = $('#result-body');
      const tn = d.tenpai.filter(Boolean).length;
      const note = tn === 0
        ? (window.I18n ? window.I18n.t('draw_all_noten') : '全員ノーテン（点数移動なし）')
        : tn === this.n
          ? (window.I18n ? window.I18n.t('draw_all_tenpai') : '全員テンパイ（点数移動なし）')
          : (window.I18n ? window.I18n.t('draw_penalty', { pts: this.n === 3 ? '2000' : '3000' }) : `ノーテン罰符 ${this.n === 3 ? '計2000点' : '計3000点'}`);
      box.innerHTML = `<div class="res-draw">
        <h2>${drawText} <small>${esc(reasonText)}</small></h2>
        <div class="dr-note">${note}</div>
        <div class="dr-list">${this.seats.map((s, p) => {
          const on = !!d.tenpai[p];
          const df = d.deltas[p] || 0;
          const cd = (window.I18n && window.I18n.getChar(s.char.id)) || s.char;
          const tenpaiLabel = on ? (window.I18n ? window.I18n.t('dr_tenpai') : '聴牌') : (window.I18n ? window.I18n.t('dr_noten') : '不聴');
          return `<div class="dr-row ${on ? 'on' : ''}" style="--c:${s.char.color}">
            <img class="dr-art" src="${this.art(p, on ? 'happy' : 'sad')}" alt="">
            <div class="dr-who"><b class="dr-name">${esc(cd.name)}</b><i class="dr-state">${tenpaiLabel}</i></div>
            <div class="dr-hand">${on ? MJ.sortIds(d.hands[p]).map(id => Tiles2D.tileHTML(id, { small: true })).join('') : ''}</div>
            <div class="dr-score"><span class="sc" data-from="${d.before[p]}" data-to="${d.after[p]}">${d.before[p].toLocaleString()}</span><em class="df ${df > 0 ? 'plus' : df < 0 ? 'minus' : ''}">${df > 0 ? '+' : ''}${df ? df.toLocaleString() : '±0'}</em></div>
          </div>`;
        }).join('')}</div></div>`;
      await this.openResult();
      this.scores = d.after.slice();
      this.updateHUD();
    }
    deltaHTML(deltas, before, after) {
      return `<div class="res-deltas">${this.seats.map((s, p) => `<div class="dl" style="--c:${s.char.color}"><img src="${this.art(p)}"><span class="nm">${esc(s.char.name)}</span><span class="sc" data-from="${before[p]}" data-to="${after[p]}">${before[p].toLocaleString()}</span><span class="df ${deltas[p] > 0 ? 'plus' : deltas[p] < 0 ? 'minus' : ''}">${deltas[p] > 0 ? '+' : ''}${deltas[p] ? deltas[p].toLocaleString() : '±0'}</span></div>`).join('')}</div>`;
    }
    async showWinResult(w, d, last) {
      const s = this.seats[w.p];
      const r = w.result;
      const ym = r.yakuman > 0;
      const handIds = MJ.sortIds(w.hand);
      const meldsHTML = w.melds.map(m => Tiles2D.meldHTML(m, w.p, this.n, { small: true })).join('');
      const isDealer = w.p === this.g.h.dealer;
      const isEn = window.I18n && window.I18n.lang === 'en';
      const payText = w.tsumo
        ? (isDealer ? `${r.pay.tsumoAll.toLocaleString()} ${isEn ? 'pts all' : '点オール'}` : `${r.pay.tsumoChild.toLocaleString()} / ${r.pay.tsumoDealer.toLocaleString()} ${isEn ? 'pts' : '点'}`)
        : `${r.pay.ron.toLocaleString()} ${isEn ? 'pts' : '点'}`;
      const loser = !w.tsumo ? this.seats[w.from] : null;
      const winnerChar = (window.I18n && window.I18n.getChar(s.char.id)) || s.char;
      const loserChar = loser ? ((window.I18n && window.I18n.getChar(loser.char.id)) || loser.char) : null;
      const winTypeLabel = w.tsumo
        ? (window.I18n ? window.I18n.t('res_win_tsumo') : 'ツモ和了')
        : (window.I18n ? window.I18n.t('res_win_ron') : 'ロン和了');
      const box = $('#result-body');
      box.innerHTML = `<div class="res-win ${ym ? 'yakuman' : ''}" style="--c:${s.char.color}">
        <div class="res-head">
          <img class="res-art ${s.foil ? 'foil' : ''}" src="${this.art(w.p, 'happy')}">
          <div class="res-who"><div class="res-name">${esc(winnerChar.name)}</div><div class="res-type">${winTypeLabel}${loser ? `<span class="from">← ${esc(loserChar.name)}</span>` : ''}</div></div>
          ${loser ? `<img class="res-loser" src="${this.art(w.from, 'sad')}">` : ''}
        </div>
        <div class="res-hand">${handIds.map(id => Tiles2D.tileHTML(id)).join('')}<span class="gap"></span>${Tiles2D.tileHTML(w.winId, { win: true })}${meldsHTML ? `<span class="gap"></span>${meldsHTML}` : ''}${w.nuki.length ? `<span class="gap"></span><span class="meld">${w.nuki.map(id => Tiles2D.tileHTML(id, { small: true })).join('')}</span>` : ''}</div>
        <div class="res-dora"><span>${isEn ? 'Dora' : 'ドラ表示牌'}</span>${w.doraIds.map(id => Tiles2D.tileHTML(id, { small: true })).join('')}${w.uraIds.length ? `<span>${isEn ? 'Ura Dora' : '裏ドラ表示牌'}</span>${w.uraIds.map(id => Tiles2D.tileHTML(id, { small: true })).join('')}` : ''}</div>
        <div class="res-yaku">${r.yaku.map((y, i) => {
          const yName = window.I18n ? window.I18n.yakuName(y.name) : y.name;
          const hanLabel = typeof y.han === 'number' ? (isEn ? `${y.han} Han` : `${y.han}翻`) : esc(y.han);
          return `<div class="yk" style="animation-delay:${0.15 + i * 0.22}s"><span>${esc(yName)}</span><b>${hanLabel}</b></div>`;
        }).join('')}</div>
        <div class="res-total" style="animation-delay:${0.3 + r.yaku.length * 0.22}s">
          ${ym ? '' : `<span class="hf">${isEn ? `${r.fu} Fu  ${r.han} Han` : `${r.fu}符 ${r.han}翻`}</span>`}
          ${r.limitName ? `<span class="limit">${esc(window.I18n ? window.I18n.yakuName(r.limitName) : r.limitName)}</span>` : ''}
          <span class="pts">${payText}</span>
        </div>
        ${last ? this.deltaHTML(d.deltas, d.before, d.after) : ''}
      </div>`;
      // 役の読み上げ演出
      r.yaku.forEach((y, i) => setTimeout(() => Sound.sfx('tick'), (150 + i * 220) / this.speed));
      setTimeout(() => { Sound.sfx(ym || r.base >= 2000 ? 'stamp' : 'coin'); if (r.base >= 3000) FX.sparkles(innerWidth / 2, innerHeight * 0.62, 60); }, (300 + r.yaku.length * 220) / this.speed);
      await this.openResult();
    }
    openResult() {
      const ov = $('#result');
      ov.classList.add('open');
      // スコアのカウントアップ
      setTimeout(() => {
        $$('.sc[data-from]', ov).forEach(el => {
          const a = +el.dataset.from, b = +el.dataset.to; const t0 = performance.now();
          const f = () => { const k = Math.min(1, (performance.now() - t0) / 900); el.textContent = Math.round(a + (b - a) * k).toLocaleString(); if (k < 1) requestAnimationFrame(f); };
          f();
        });
      }, 900);
      return new Promise(res => {
        const btn = $('#result-next');
        const rb = $('.result-box', ov); if (rb) rb.scrollTop = 0;
        try { btn.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
        const fin = () => { Sound.sfx('click'); ov.classList.remove('open'); btn.onclick = null; this.pending = null; res(); };
        btn.onclick = fin;
        this.pending = { type: 'result', resolve: fin };
        if (this.auto) setTimeout(() => { if (this.pending && this.pending.resolve === fin) fin(); }, 3500 / this.speed);
      });
    }
    async on_gameEnd(d) {
      if (this.aborted) return;
      Scene3D.clearAuras();
      Sound.playBGM('result');
      const rank = d.ranking;
      const myRank = rank.indexOf(0);
      const table = this.n === 3 ? [700, 400, 200] : [800, 500, 300, 200];
      let coins = table[myRank];
      const ymBonus = d.stats[0].yakuman * 500;
      coins += ymBonus;
      if (this.g.fever) coins = Math.round(coins * 1.5);
      save.coins += coins;
      save.stats.games++;
      if (myRank === 0) save.stats.first++;
      save.stats.yakuman += d.stats[0].yakuman;
      save.stats.bestScore = Math.max(save.stats.bestScore, d.scores[0]);
      Cards.persist();
      const me = this.seats[0];
      const winLoseKey = myRank === 0 ? 'win' : 'lose';
      Sound.voice(me.char, me.char.lines[winLoseKey], winLoseKey);
      const start = this.g.startScore;
      const box = $('#final-body');
      const isEn = window.I18n && window.I18n.lang === 'en';
      const rankTitle = myRank === 0
        ? (window.I18n ? window.I18n.t('final_top') : '🏆 トップ！')
        : (isEn ? `${myRank + 1}th Place` : `${myRank + 1}位`);
      const youTag = isEn ? ' <small>(You)</small>' : ' <small>(あなた)</small>';
      const coinLabel = isEn ? 'Coins Earned' : '獲得コイン';
      const ymBonusTag = ymBonus ? (isEn ? ` <small>(Yakuman Bonus +${ymBonus})</small>` : ` <small>（役満ボーナス +${ymBonus}）</small>`) : '';
      const feverTag = this.g.fever ? (isEn ? ' <small>(Fever ×1.5)</small>' : ' <small>（フィーバー×1.5）</small>') : '';
      const bestHName = d.stats[0].bestHand ? (window.I18n ? window.I18n.yakuName(d.stats[0].bestHand.name) : d.stats[0].bestHand.name) : '';
      const statsText = isEn
        ? `Wins: ${d.stats[0].wins} / Deal-ins: ${d.stats[0].dealIns} / Riichi: ${d.stats[0].riichi}${bestHName ? ` / Best: ${esc(bestHName)}` : ''}`
        : `和了 ${d.stats[0].wins}回 / 放銃 ${d.stats[0].dealIns}回 / リーチ ${d.stats[0].riichi}回${bestHName ? ` / 最高打点: ${esc(bestHName)}` : ''}`;
      box.innerHTML = `<h2>${rankTitle}</h2>
        <div class="final-list">${rank.map((p, i) => {
          const s = this.seats[p];
          const cd = (window.I18n && window.I18n.getChar(s.char.id)) || s.char;
          return `<div class="fr r${i}" style="--c:${s.char.color};animation-delay:${0.2 + i * 0.25}s"><div class="rk">${i + 1}</div><img src="${this.art(p, i === 0 ? 'happy' : i === rank.length - 1 ? 'sad' : 'normal')}"><div class="nm">${esc(cd.name)}${p === 0 ? youTag : ''}</div><div class="sc">${d.scores[p].toLocaleString()}</div><div class="pt ${d.scores[p] - start >= 0 ? 'plus' : 'minus'}">${d.scores[p] - start >= 0 ? '+' : ''}${((d.scores[p] - start) / 1000).toFixed(1)}</div></div>`;
        }).join('')}</div>
        <div class="final-coins">${coinLabel} <b id="coin-count">0</b>${ymBonusTag}${feverTag}</div>
        <div class="final-stats">${statsText}</div>
        <div class="final-btns"><button class="btn" id="final-again">${isEn ? 'Play Again' : 'もう一度'}</button><button class="btn" id="final-gacha">${isEn ? 'Gacha' : 'ガチャへ'}</button><button class="btn primary" id="final-title">${isEn ? 'Title' : 'タイトルへ'}</button></div>`;
      $('#final').classList.add('open');
      if (myRank === 0) { FX.confetti(220); FX.fireworksShow(2.5); } else FX.petals(40);
      setTimeout(() => { const el = $('#coin-count'); const t0 = performance.now(); const f = () => { const k = Math.min(1, (performance.now() - t0) / 1200); if (el) el.textContent = Math.round(coins * k).toLocaleString(); if (k < 1) requestAnimationFrame(f); else Sound.sfx('coin'); }; f(); }, 1200);
      await new Promise(res => {
        $('#final-title').onclick = () => { res(); $('#final').classList.remove('open'); game = null; gameUI = null; showScreen('title'); };
        $('#final-gacha').onclick = () => { res(); $('#final').classList.remove('open'); game = null; gameUI = null; showScreen('gacha'); };
        $('#final-again').onclick = () => { res(); $('#final').classList.remove('open'); startGame(); };
      });
    }

    /* ---------- 人間の選択 ---------- */
    clearActions() { $('#actions').innerHTML = ''; $('#danger-layer').innerHTML = ''; }
    showActions(btns) {
      $('#actions').innerHTML = '';
      for (const b of btns) {
        const el = document.createElement('button');
        el.className = 'act ' + (b.cls || '');
        el.innerHTML = b.html || esc(b.label);
        el.onclick = (e) => { e.stopPropagation(); Sound.sfx('click'); b.fn(el); };
        $('#actions').appendChild(el);
      }
    }
    askSelf(p, opt) {
      return new Promise(resolve => {
        if (this.aborted) return resolve({ action: 'discard', id: opt.discardable[0] });
        const pl = this.g.h.players[0];
        const done = (dec) => { if (!this.pending || this.pending.resolve !== done) return; this.pending = null; this.clearActions(); Scene3D.setInteractive(false); Scene3D.onTileClick = null; $('#hint-hover').textContent = ''; resolve(dec); };
        this.pending = { type: 'self', resolve: done, autoFn: () => setTimeout(() => done(AI.selfDecision(this.g, 0, opt)), 300 / this.speed) };
        if (this.auto) { this.pending.autoFn(); return; }
        if (opt.mustTsumogiri && !opt.canTsumo && !opt.kanOptions.length && !opt.canNuki) {
          setTimeout(() => done({ action: 'discard', id: opt.discardable[0] }), 420 / this.speed);
          return;
        }
        let riichiMode = false;
        const btns = [];
        const isEn = window.I18n && window.I18n.lang === 'en';
        if (opt.canTsumo) btns.push({ label: window.I18n ? window.I18n.t('act_tsumo') : 'ツモ', cls: 'win', fn: () => done({ action: 'tsumo' }) });
        if (opt.canKyuushu) btns.push({ label: window.I18n ? window.I18n.t('act_kyuushu') : '九種九牌', cls: 'skip', fn: () => done({ action: 'kyuushu' }) });
        if (opt.riichiIds.length) btns.push({
          label: window.I18n ? window.I18n.t('act_riichi') : 'リーチ',
          cls: 'riichi',
          fn: (el) => {
            riichiMode = !riichiMode;
            el.textContent = riichiMode ? (window.I18n ? window.I18n.t('act_cancel') : 'やめる') : (window.I18n ? window.I18n.t('act_riichi') : 'リーチ');
            el.classList.toggle('active', riichiMode);
            Scene3D.setInteractive(true, riichiMode ? opt.riichiIds : opt.discardable);
            $('#hint-hover').textContent = riichiMode ? (window.I18n ? window.I18n.t('hint_riichi') : '光っている牌を切ってリーチ！') : '';
          }
        });
        for (const k of opt.kanOptions) btns.push({ html: `${window.I18n ? window.I18n.t('act_kan') : 'カン'} ${Tiles2D.typeHTML(k.t, { small: true })}`, cls: 'call', fn: () => done({ action: 'kan', kan: k }) });
        if (opt.canNuki) btns.push({ html: `${window.I18n ? window.I18n.t('act_nuki') : '北抜き'} ${Tiles2D.typeHTML(30, { small: true })}`, cls: 'call', fn: () => done({ action: 'nuki' }) });
        if (pl.riichi && (opt.canTsumo || opt.kanOptions.length || opt.canNuki)) btns.push({ label: window.I18n ? window.I18n.t('act_tsumogiri') : 'ツモ切り', cls: 'skip', fn: () => done({ action: 'discard', id: opt.drawnId }) });
        this.showActions(btns);
        if (opt.canTsumo) { FX.sparkles(innerWidth / 2, innerHeight - 90, 30); }
        Scene3D.onTileClick = (id) => {
          if (riichiMode) { if (opt.riichiIds.includes(id)) done({ action: 'riichi', id }); }
          else if (opt.discardable.includes(id)) done({ action: 'discard', id });
        };
        Scene3D.setInteractive(true, opt.discardable);
        this.showDanger();
      });
    }
    askCall(p, opt) {
      return new Promise(resolve => {
        if (this.aborted) return resolve({ action: 'skip' });
        if (save.settings.autoSkipCall && !opt.ron) return resolve({ action: 'skip' });
        const done = (dec) => { if (!this.pending || this.pending.resolve !== done) return; this.pending = null; this.clearActions(); $('#hint-hover').textContent = ''; resolve(dec); };
        this.pending = { type: 'call', resolve: done, autoFn: () => setTimeout(() => done(AI.callDecision(this.g, 0, opt)), 250 / this.speed) };
        if (this.auto) { this.pending.autoFn(); return; }
        const btns = [];
        const isEn = window.I18n && window.I18n.lang === 'en';
        if (opt.ron) btns.push({ label: window.I18n ? window.I18n.t('act_ron') : 'ロン', cls: 'win', fn: () => done({ action: 'ron' }) });
        if (opt.pon) btns.push({ label: window.I18n ? window.I18n.t('act_pon') : 'ポン', cls: 'call', fn: () => done({ action: 'pon' }) });
        if (opt.minkan) btns.push({ label: window.I18n ? window.I18n.t('act_kan') : 'カン', cls: 'call', fn: () => done({ action: 'kan' }) });
        if (opt.chi.length === 1) btns.push({ label: window.I18n ? window.I18n.t('act_chi') : 'チー', cls: 'call', fn: () => done({ action: 'chi', ids: opt.chi[0] }) });
        else if (opt.chi.length > 1) {
          btns.push({ label: window.I18n ? window.I18n.t('act_chi') : 'チー', cls: 'call', fn: () => {
            const b2 = opt.chi.map(ids => ({ html: ids.concat([opt.tile]).sort((a, b) => a - b).map(id => Tiles2D.tileHTML(id, { small: true, win: id === opt.tile })).join(''), cls: 'chi-opt', fn: () => done({ action: 'chi', ids }) }));
            b2.push({ label: isEn ? 'Back' : '戻る', cls: 'skip', fn: () => this.showActions(btns) });
            this.showActions(b2);
          } });
        }
        btns.push({ label: window.I18n ? window.I18n.t('act_pass') : 'スキップ', cls: 'skip', fn: () => done({ action: 'skip' }) });
        this.showActions(btns);
        if (opt.ron) { Sound.sfx('sparkle'); }
        $('#hint-hover').innerHTML = isEn
          ? `Can call ${opt.ron ? 'Ron' : 'Meld'} with ${Tiles2D.tileHTML(opt.tile, { small: true })}`
          : `${Tiles2D.tileHTML(opt.tile, { small: true })} を${opt.ron ? 'ロン' : '鳴き'}できます`;
      });
    }

    /* ---------- アシスト ---------- */
    updateHint() {
      const el = $('#hint');
      if (!save.settings.assist || !this.g.h) { el.textContent = ''; return; }
      const pl = this.g.h.players[0];
      const c = MJ.countsFromIds(pl.hand);
      const total = pl.hand.length;
      const isEn = window.I18n && window.I18n.lang === 'en';
      if (total % 3 === 1) {
        const w = MJ.waits(c, pl.melds, this.g.is3p);
        if (w.length) {
          const vis = AI.visibleCounts(this.g, 0);
          const left = w.reduce((a, t) => a + Math.max(0, 4 - vis[t]), 0);
          el.innerHTML = isEn
            ? `<b class="tenpai">Tenpai</b> Waiting: ${w.map(t => Tiles2D.typeHTML(t, { small: true })).join('')} (${left} left)`
            : `<b class="tenpai">聴牌</b> 待ち ${w.map(t => Tiles2D.typeHTML(t, { small: true })).join('')} 残${left}枚`;
        } else {
          const sh = MJ.shanten(c, pl.melds.length);
          el.innerHTML = isEn ? `<b>${sh}-Shanten</b>` : `<b>${sh}向聴</b>`;
        }
      } else {
        const sh = MJ.shanten(c, pl.melds.length);
        if (sh === -1) {
          el.innerHTML = isEn ? '<b class="tenpai">Complete!</b>' : '<b class="tenpai">和了形！</b>';
        } else if (sh === 0) {
          el.innerHTML = isEn ? '<b>Tenpai</b> (Select discard)' : '<b>聴牌</b>（打牌選択中）';
        } else {
          el.innerHTML = isEn ? `<b>${sh}-Shanten</b> (Select discard)` : `<b>${sh}向聴</b>（打牌選択中）`;
        }
      }
    }
    onHover(id) {
      const el = $('#hint-hover');
      if (id == null || !save.settings.assist || !this.g.h) { if (el && !(this.pending && this.pending.type === 'call')) el.innerHTML = ''; return; }
      Sound.sfx('hover');
      const pl = this.g.h.players[0];
      if (pl.hand.length % 3 !== 2) return;
      const c = MJ.countsFromIds(pl.hand);
      c[id >> 2]--;
      const sh = MJ.shanten(c, pl.melds.length);
      const isEn = window.I18n && window.I18n.lang === 'en';
      if (sh === 0) {
        const w = MJ.waits(c, pl.melds, this.g.is3p);
        const vis = AI.visibleCounts(this.g, 0);
        const left = w.reduce((a, t) => a + Math.max(0, 4 - vis[t] + (t === (id >> 2) ? 0 : 0)), 0);
        el.innerHTML = isEn
          ? `Discard ${Tiles2D.tileHTML(id, { small: true })} → <b class="tenpai">Tenpai</b> Waits ${w.map(t => Tiles2D.typeHTML(t, { small: true })).join('')} (${left} left)`
          : `${Tiles2D.tileHTML(id, { small: true })}切り → <b class="tenpai">聴牌</b> 待ち ${w.map(t => Tiles2D.typeHTML(t, { small: true })).join('')} 残${left}枚`;
      } else {
        const vis = AI.visibleCounts(this.g, 0);
        const uk = AI.ukeire(c, pl.melds.length, sh, vis, this.g.is3p);
        el.innerHTML = isEn
          ? `Discard ${Tiles2D.tileHTML(id, { small: true })} → ${sh}-Shanten (${uk.n} tiles to advance)`
          : `${Tiles2D.tileHTML(id, { small: true })}切り → ${sh}向聴 受入${uk.n}枚`;
      }
    }
    showDanger() {
      const layer = $('#danger-layer');
      layer.innerHTML = '';
      const s = this.seats[0];
      if (s.char.skill !== 'defense') return;
      const threats = this.g.h.players.map((pl, q) => q !== 0 && pl.riichi ? q : -1).filter(q => q >= 0);
      if (!threats.length) return;
      const vis = AI.visibleCounts(this.g, 0);
      setTimeout(() => {
        for (const id of this.g.h.players[0].hand) {
          let d = 0;
          for (const q of threats) d = Math.max(d, AI.danger(this.g, id >> 2, q, vis));
          const pos = Scene3D.projectTile(id);
          if (!pos) continue;
          const m = document.createElement('div');
          m.className = 'danger d' + (d === 0 ? 0 : d <= 3 ? 1 : d <= 7 ? 2 : 3);
          m.style.left = pos.x + 'px'; m.style.top = (pos.y - 14) + 'px';
          m.textContent = d === 0 ? '安' : d <= 3 ? '○' : d <= 7 ? '△' : '✕';
          layer.appendChild(m);
        }
      }, 320);
    }
  }

  window.addEventListener('DOMContentLoaded', boot);
  window.App = { showScreen, get game() { return game; }, get ui() { return gameUI; }, startGame: () => { setupState = setupState || { mode: '4p', rule: 'normal', length: 'east', opponents: null }; buildSetup(); startGame(); } };
})();
