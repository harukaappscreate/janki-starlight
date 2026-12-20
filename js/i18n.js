/* =========================================================
 *  雀姫☆スターライト - 多言語化（i18n）モジュール
 *  デフォルト英語 / 日本語対応 / 自動検出
 * ========================================================= */
(function (root) {
  'use strict';

  const DICT = {
    ja: {
      // 共通・タイトル
      app_title: '雀姫☆スターライト - 3D美少女麻雀',
      logo_sub: '3D Mahjong Idols',
      title_play: '▶ 対局スタート',
      title_collection: 'カード図鑑',
      title_gacha: '✦ カードガチャ ✦',
      title_settings: '設定',
      title_help: '遊び方・役一覧',
      tap_sound_hint: 'クリックでサウンドON',
      loading_logo: '雀姫☆スターライト',

      // 対局設定
      btn_back: '← 戻る',
      setup_title: '対局設定',
      setup_your_card: 'あなたのカード',
      setup_change_card: 'カードを変更',
      setup_players: '人数',
      setup_mode_4p: '4人麻雀',
      setup_mode_3p: '3人麻雀（北抜き）',
      setup_rules: 'ルール',
      setup_rule_normal: '通常',
      setup_rule_fever: '役満フィーバー ✦',
      setup_rule_note_normal: '公式競技ルール準拠・アガリ連荘・トビ終了あり',
      setup_rule_note_fever: '配牌とツモが役満に寄りまくる超インフレお祭りモード！',
      setup_length: '長さ',
      setup_len_east: '東風戦',
      setup_len_south: '半荘戦',
      setup_opponents: '対戦相手',
      setup_shuffle: 'シャッフル',
      setup_start: '対局開始！',

      // 図鑑
      col_title: 'カード図鑑',
      col_all: 'すべて',
      col_owned: '所持',
      col_foil: 'キラ',
      col_progress: '{owned}/{total}種 ({pct}%)　キラ: {foil}枚',

      // ガチャ
      gacha_title_screen: 'カードガチャ',
      gacha_pickup: 'PICK UP',
      gacha_pack_title: 'スターライトパック',
      gacha_desc: '1パック5枚入り。最後の1枚はSR以上確定！<br>キラカードは12%の確率で登場。<br>同じカードを3枚集めるとスキルLvアップ。',
      gacha_pack_1: '1パック（5枚） <small>300C</small>',
      gacha_pack_10: '2パック（10枚） <small>540C</small>',
      gacha_pity: 'SSR以上確定まで あと{count}枚',
      gacha_free_coin: 'コインが足りない？ おまけ +300C',
      gacha_flip_all: 'すべてめくる',
      gacha_ok: 'OK',

      // 設定
      set_title: '設定',
      set_lang: '言語 / Language',
      set_bgm: 'BGM音量',
      set_sfx: '効果音音量',
      set_voice: 'キャラボイス',
      set_sample_voice: '試聴 ▶',
      set_speed: '演出スピード',
      set_speed_slow: 'ゆっくり',
      set_speed_normal: 'ふつう',
      set_speed_fast: 'はやい',
      set_speed_turbo: 'さらに速い',
      set_assist: 'アシスト（向聴数・待ち表示）',
      set_autoskip: '鳴きを自動でスキップ（ロンは除く）',
      set_tapconfirm: 'タッチ操作: 1回目で選択・2回目で打牌',
      set_lite: '軽量モード（パーティクル控えめ）',
      set_reset: 'セーブ初期化',
      set_reset_confirm: 'セーブデータを初期化しますか？カードやコインがすべてリセットされます。',
      set_close: '閉じる',

      // 遊び方・ヘルプ
      help_title: '遊び方・役一覧',
      help_rules_heading: '操作',
      help_rule_1: '手牌をクリックで打牌。ホバーで牌が浮き、アシストONなら待ちを表示',
      help_rule_2: '画面下のボタンでツモ・リーチ・鳴き・北抜きなど',
      help_rule_3: 'カットインはクリックでスキップできます',
      help_3p_heading: '3人麻雀',
      help_3p_1: '2萬〜8萬を抜いた108枚。チーなし。北は「北抜き」で抜きドラになります',
      help_3p_2: 'ツモ損あり（北家の支払い分なし）',

      // カード選択 & 詳細
      picker_title: '使用するカードを選択',
      detail_close: '閉じる',
      card_skill_lv: 'スキル Lv.{lv}',
      card_owned_count: '所持数: {n}枚',
      card_foil_tag: 'キラカード (スキルLv+1)',

      // HUD & アクション
      btn_auto_title: 'オート（AIにおまかせ）',
      btn_help_title: '役一覧',
      btn_settings_title: '設定',
      btn_quit_title: '中断',
      lbl_dora: 'ドラ表示',
      lbl_honba: '{n}本場',
      lbl_kyotaku: '供託 {n}',
      lbl_remain: '残 {n}',
      act_tsumo: 'ツモ',
      act_ron: 'ロン',
      act_riichi: 'リーチ',
      act_pon: 'ポン',
      act_chi: 'チー',
      act_kan: 'カン',
      act_nuki: '北抜き',
      act_tsumogiri: 'ツモ切り',
      act_kyuushu: '九種九牌',
      act_cancel: 'やめる',
      act_pass: 'パス',
      hint_riichi: '光っている牌を切ってリーチ！',
      hint_wait: '待ち: ',
      hint_shanten_agari: '和了！',
      hint_shanten_tenpai: 'テンパイ',
      hint_shanten_n: '{n}向聴',

      // 演出バナー & カットイン
      banner_match_start: '対局開始！',
      banner_fever_start: '役満フィーバー 開幕！',
      banner_round: '{wind} {round} 局',
      banner_sub_dealer: '{honba}本場　親: {dealer}',
      banner_sub_info: '{players}人麻雀・{length}',
      tag_fever_hint: '★役満の気配',
      fever_hint_sub: 'ツモが狙いの牌に寄りやすくなっています！',
      stamp_draw: '流局',
      cutin_riichi: 'リーチ',
      cutin_tsumo: 'ツモ',
      cutin_ron: 'ロン',
      cutin_yakuman: '役満',

      // 流局
      draw_all_noten: '全員ノーテン（点数移動なし）',
      draw_all_tenpai: '全員テンパイ（点数移動なし）',
      draw_penalty: 'ノーテン罰符 {pts}',
      dr_tenpai: '聴牌',
      dr_noten: '不聴',

      // リザルト
      res_next: '次へ ▶',
      res_win_tsumo: 'ツモ和了',
      res_win_ron: 'ロン和了',
      res_all: '点オール',
      res_pts: '点',
      res_from: '← {name}',
      final_top: '🏆 トップ！',
      final_rank: '{rank}位',
      final_you: '(あなた)',
      final_coins: '獲得コイン',
      final_bonus_ym: '（役満ボーナス +{pts}）',
      final_bonus_fever: '（フィーバー×1.5）',
      final_stats: '和了 {wins}回 / 放銃 {dealIns}回 / リーチ {riichi}回 / 最高打点: {bestHand}',
      final_stats_nobest: '和了 {wins}回 / 放銃 {dealIns}回 / リーチ {riichi}回',
      final_again: 'もう一度',
      final_gacha: 'ガチャへ',
      final_title: 'タイトルへ',

      // 麻雀用語・局
      wind_east: '東',
      wind_south: '南',
      wind_west: '西',
      wind_north: '北',
      round_name_east: '東風戦',
      round_name_south: '半荘戦',
      round_han: '翻',
      round_fu: '符',

      // 点数呼称
      limit_mangan: '満貫',
      limit_haneman: '跳満',
      limit_baiman: '倍満',
      limit_sanbaiman: '三倍満',
      limit_kazoe: '数え役満',
      limit_yakuman: '役満',
      limit_double_yakuman: 'ダブル役満',
      limit_triple_yakuman: 'トリプル役満',

      // 流局理由
      draw_reason_normal: '荒牌流局',
      draw_reason_kyuushu: '九種九牌',
      draw_reason_suufon: '四風連打',
      draw_reason_suuka: '四家立直',
      draw_reason_suukan: '四槓散了',

      // 役名 (日本語)
      yaku_riichi: '立直',
      yaku_dRiichi: 'ダブル立直',
      yaku_ippatsu: '一発',
      yaku_tsumo: '門前清自摸和',
      yaku_pinfu: '平和',
      yaku_tanyao: '断么九',
      yaku_iipeikou: '一盃口',
      yaku_haku: '役牌 白',
      yaku_hatsu: '役牌 發',
      yaku_chun: '役牌 中',
      yaku_bakaze: '場風牌',
      yaku_jikaze: '自風牌',
      yaku_haitei: '海底摸月',
      yaku_houtei: '河底撈魚',
      yaku_rinshan: '嶺上開花',
      yaku_chankan: '槍槓',
      yaku_chiitoi: '七対子',
      yaku_sanshoku: '三色同順',
      yaku_ittsu: '一気通貫',
      yaku_chanta: '混全帯么九',
      yaku_toitoi: '対々和',
      yaku_sanankou: '三暗刻',
      yaku_sanshokuDoukou: '三色同刻',
      yaku_sankantsu: '三槓子',
      yaku_shousangen: '小三元',
      yaku_honroutou: '混老頭',
      yaku_ryanpeikou: '二盃口',
      yaku_honitsu: '混一色',
      yaku_junchan: '純全帯么九',
      yaku_chinitsu: '清一色',
      yaku_dora: 'ドラ',
      yaku_red: '赤ドラ',
      yaku_ura: '裏ドラ',
      yaku_nuki: '抜きドラ',

      // 役満
      ym_tenhou: '天和',
      ym_chiihou: '地和',
      ym_kokushi: '国士無双',
      ym_kokushi13: '国士無双十三面待ち',
      ym_suuankou: '四暗刻',
      ym_suuankouTanki: '四暗刻単騎',
      ym_daisangen: '大三元',
      ym_shousuushi: '小四喜',
      ym_daisuushi: '大四喜',
      ym_tsuuiisou: '字一色',
      ym_ryuuiisou: '緑一色',
      ym_chinroutou: '清老頭',
      ym_chuuren: '九蓮宝燈',
      ym_chuurenPure: '純正九蓮宝燈',
      ym_suukantsu: '四槓子',
    },

    en: {
      // Common & Title
      app_title: 'Janki Starlight - 3D Mahjong Idols',
      logo_sub: '3D Mahjong Idols',
      title_play: '▶ Play Match',
      title_collection: 'Card Album',
      title_gacha: '✦ Card Gacha ✦',
      title_settings: 'Settings',
      title_help: 'How to Play & Yaku',
      tap_sound_hint: 'Click anywhere to enable audio',
      loading_logo: 'JANKI STARLIGHT',

      // Match Setup
      btn_back: '← Back',
      setup_title: 'Match Setup',
      setup_your_card: 'Your Card',
      setup_change_card: 'Change Card',
      setup_players: 'Players',
      setup_mode_4p: '4-Player',
      setup_mode_3p: '3-Player (Kita Dora)',
      setup_rules: 'Rule',
      setup_rule_normal: 'Standard',
      setup_rule_fever: 'Yakuman Fever ✦',
      setup_rule_note_normal: 'Standard Riichi rules: Repeat on win, Bankruptcy (Tobi) enabled.',
      setup_rule_note_fever: 'Supercharged party mode: Deals and draws heavily favored for Yakuman!',
      setup_length: 'Length',
      setup_len_east: 'East Only (Tonpuu)',
      setup_len_south: 'South (Hanchan)',
      setup_opponents: 'Opponents',
      setup_shuffle: 'Shuffle',
      setup_start: 'Start Match!',

      // Collection
      col_title: 'Card Album',
      col_all: 'All',
      col_owned: 'Owned',
      col_foil: 'Foil',
      col_progress: '{owned}/{total} Cards ({pct}%)  Foil: {foil}',

      // Gacha
      gacha_title_screen: 'Card Gacha',
      gacha_pickup: 'PICK UP',
      gacha_pack_title: 'Starlight Pack',
      gacha_desc: '5 cards per pack. 5th card is guaranteed SR or higher!<br>12% chance to pull Foil cards.<br>Collect 3 duplicates to level up card skill.',
      gacha_pack_1: '1 Pack (5 cards) <small>300C</small>',
      gacha_pack_10: '2 Packs (10 cards) <small>540C</small>',
      gacha_pity: 'Guaranteed SSR+ in {count} card(s)',
      gacha_free_coin: 'Need coins? Free bonus +300C',
      gacha_flip_all: 'Reveal All',
      gacha_ok: 'OK',

      // Settings
      set_title: 'Settings',
      set_lang: 'Language / 言語',
      set_bgm: 'BGM Volume',
      set_sfx: 'SFX Volume',
      set_voice: 'Character Voices',
      set_sample_voice: 'Voice Sample ▶',
      set_speed: 'Animation Speed',
      set_speed_slow: 'Slow',
      set_speed_normal: 'Normal',
      set_speed_fast: 'Fast',
      set_speed_turbo: 'Turbo',
      set_assist: 'Assist (Shanten & Wait tile guide)',
      set_autoskip: 'Auto-skip calls (except Ron)',
      set_tapconfirm: 'Touch: 1st tap to select, 2nd tap to discard',
      set_lite: 'Lite Mode (Reduced particle effects)',
      set_reset: 'Reset Save Data',
      set_reset_confirm: 'Are you sure you want to reset your save data? All cards and coins will be permanently cleared.',
      set_close: 'Close',

      // How to play & Help
      help_title: 'How to Play & Yaku List',
      help_rules_heading: 'Controls',
      help_rule_1: 'Click a tile in hand to discard. Hover to inspect. Turn on Assist to see waiting tiles.',
      help_rule_2: 'Buttons appear at the bottom for Tsumo, Riichi, Calls (Pon/Chi/Kan), and Kita.',
      help_rule_3: 'Click during cutscenes to skip animations.',
      help_3p_heading: '3-Player Mahjong',
      help_3p_1: '108 tiles (2-8 Man removed). No Chi. North tiles can be pulled as "Kita Dora".',
      help_3p_2: 'Tsumo loss applies (no payment from missing North seat).',

      // Picker & Detail
      picker_title: 'Select Active Card',
      detail_close: 'Close',
      card_skill_lv: 'Skill Lv.{lv}',
      card_owned_count: 'Owned: {n}',
      card_foil_tag: 'Foil Card (Skill Lv+1)',

      // HUD & Actions
      btn_auto_title: 'Auto (Let AI play)',
      btn_help_title: 'Yaku List',
      btn_settings_title: 'Settings',
      btn_quit_title: 'Quit Match',
      lbl_dora: 'Dora',
      lbl_honba: '{n} Honba',
      lbl_kyotaku: 'Riichi: {n}',
      lbl_remain: 'Left: {n}',
      act_tsumo: 'Tsumo',
      act_ron: 'Ron',
      act_riichi: 'Riichi',
      act_pon: 'Pon',
      act_chi: 'Chi',
      act_kan: 'Kan',
      act_nuki: 'Kita',
      act_tsumogiri: 'Discard',
      act_kyuushu: '9 Terminals',
      act_cancel: 'Cancel',
      act_pass: 'Pass',
      hint_riichi: 'Discard a highlighted tile to call Riichi!',
      hint_wait: 'Wait: ',
      hint_shanten_agari: 'Agari!',
      hint_shanten_tenpai: 'Tenpai',
      hint_shanten_n: '{n}-Shanten',

      // Banners & Cut-ins
      banner_match_start: 'Match Start!',
      banner_fever_start: 'Yakuman Fever Starts!',
      banner_round: '{wind} {round}',
      banner_sub_dealer: '{honba} Honba | Dealer: {dealer}',
      banner_sub_info: '{players} Players | {length}',
      tag_fever_hint: '★Yakuman Aura',
      fever_hint_sub: 'Tile draws are heavily biased toward Yakuman hands!',
      stamp_draw: 'Exhaustive Draw',
      cutin_riichi: 'Riichi!',
      cutin_tsumo: 'Tsumo!',
      cutin_ron: 'Ron!',
      cutin_yakuman: 'Yakuman!',

      // Draw
      draw_all_noten: 'All No-Ten (No score exchange)',
      draw_all_tenpai: 'All Tenpai (No score exchange)',
      draw_penalty: 'No-Ten Penalty ({pts})',
      dr_tenpai: 'Tenpai',
      dr_noten: 'No-Ten',

      // Results
      res_next: 'Next ▶',
      res_win_tsumo: 'Tsumo Win',
      res_win_ron: 'Ron Win',
      res_all: 'pts all',
      res_pts: 'pts',
      res_from: '← {name}',
      final_top: '🏆 1st Place!',
      final_rank: '{rank} Place',
      final_you: '(You)',
      final_coins: 'Coins Earned',
      final_bonus_ym: ' (Yakuman Bonus +{pts})',
      final_bonus_fever: ' (Fever ×1.5)',
      final_stats: 'Wins: {wins} / Deal-ins: {dealIns} / Riichi: {riichi} / Best: {bestHand}',
      final_stats_nobest: 'Wins: {wins} / Deal-ins: {dealIns} / Riichi: {riichi}',
      final_again: 'Play Again',
      final_gacha: 'Go to Gacha',
      final_title: 'Title Screen',

      // Mahjong Winds & Rounds
      wind_east: 'East',
      wind_south: 'South',
      wind_west: 'West',
      wind_north: 'North',
      round_name_east: 'East Round',
      round_name_south: 'South Round',
      round_han: 'Han',
      round_fu: 'Fu',

      // Scoring limits
      limit_mangan: 'Mangan',
      limit_haneman: 'Haneman',
      limit_baiman: 'Baiman',
      limit_sanbaiman: 'Sanbaiman',
      limit_kazoe: 'Counted Yakuman',
      limit_yakuman: 'Yakuman',
      limit_double_yakuman: 'Double Yakuman',
      limit_triple_yakuman: 'Triple Yakuman',

      // Draw reasons
      draw_reason_normal: 'Exhaustive Draw',
      draw_reason_kyuushu: 'Nine Terminals Draw',
      draw_reason_suufon: 'Four Winds Draw',
      draw_reason_suuka: 'Four Riichi Draw',
      draw_reason_suukan: 'Four Kans Draw',

      // Yaku names (English / Riichi standard)
      yaku_riichi: 'Riichi',
      yaku_dRiichi: 'Double Riichi',
      yaku_ippatsu: 'Ippatsu',
      yaku_tsumo: 'Fully Concealed Hand (Menzen Tsumo)',
      yaku_pinfu: 'Pinfu (All Chows)',
      yaku_tanyao: 'All Simples (Tanyao)',
      yaku_iipeikou: 'Pure Double Chow (Iipeikou)',
      yaku_haku: 'White Dragon (Haku)',
      yaku_hatsu: 'Green Dragon (Hatsu)',
      yaku_chun: 'Red Dragon (Chun)',
      yaku_bakaze: 'Round Wind',
      yaku_jikaze: 'Seat Wind',
      yaku_haitei: 'Under the Sea (Haitei)',
      yaku_houtei: 'Under the River (Houtei)',
      yaku_rinshan: 'After a Kan (Rinshan)',
      yaku_chankan: 'Robbing a Kan (Chankan)',
      yaku_chiitoi: 'Seven Pairs (Chiitoitsu)',
      yaku_sanshoku: 'Mixed Triple Chow (Sanshoku)',
      yaku_ittsu: 'Pure Straight (Ittsu)',
      yaku_chanta: 'Terminal in Each Meld (Chanta)',
      yaku_toitoi: 'All Triplets (Toitoi)',
      yaku_sanankou: 'Three Concealed Triplets (Sanankou)',
      yaku_sanshokuDoukou: 'Triple Triplets (Sanshoku Doukou)',
      yaku_sankantsu: 'Three Kans',
      yaku_shousangen: 'Little Three Dragons',
      yaku_honroutou: 'All Terminals & Honors',
      yaku_ryanpeikou: 'Twice Pure Double Chow',
      yaku_honitsu: 'Half Flush (Honitsu)',
      yaku_junchan: 'Pure Terminal in Each Meld (Junchan)',
      yaku_chinitsu: 'Full Flush (Chinitsu)',
      yaku_dora: 'Dora',
      yaku_red: 'Red Dora',
      yaku_ura: 'Ura Dora',
      yaku_nuki: 'Kita Dora',

      // Yakuman
      ym_tenhou: 'Heavenly Hand (Tenhou)',
      ym_chiihou: 'Earthly Hand (Chiihou)',
      ym_kokushi: 'Thirteen Orphans (Kokushi Musou)',
      ym_kokushi13: 'Thirteen Orphans 13-Wait',
      ym_suuankou: 'Four Concealed Triplets (Suuankou)',
      ym_suuankouTanki: 'Four Concealed Triplets Single Wait',
      ym_daisangen: 'Big Three Dragons (Daisangen)',
      ym_shousuushi: 'Four Little Winds (Shousuushi)',
      ym_daisuushi: 'Four Big Winds (Daisuushi)',
      ym_tsuuiisou: 'All Honors (Tsuuiisou)',
      ym_ryuuiisou: 'All Green (Ryuuiisou)',
      ym_chinroutou: 'All Terminals (Chinroutou)',
      ym_chuuren: 'Nine Gates (Chuuren Poutou)',
      ym_chuurenPure: 'Pure Nine Gates (Junsei Chuuren)',
      ym_suukantsu: 'Four Kans (Suukantsu)',
    }
  };

  // 英語キャラクター情報
  const CHARS_EN = {
    hiyori: {
      name: 'Hiyori Sakurai',
      title: 'Energetic Rookie Idol Player',
      bio: 'An all-out positive rookie idol! She loves fast calls and blitz attacks. Her motto: "Here I go!"',
      lines: {
        riichi: 'Calling Riichi!',
        tsumo: 'Tsumo! Yay, I did it!',
        ron: 'Ron! Hehehe♪',
        pon: 'Pon!',
        chi: 'Chee!',
        kan: 'Kan!',
        nuki: 'Pei!',
        yakuman: 'Y-Yakuman?! Oh my gosh!!',
        win: 'Hiyori wins!',
        lose: 'Aww... I won\'t lose next time!',
        start: 'Here I go! Good luck, everyone!',
      }
    },
    shizuku: {
      name: 'Shizuku Tsukishiro',
      title: 'Calm Literature Club President',
      bio: 'A master of defense who calculates probabilities to avoid dealing in. Sees all behind her glasses.',
      lines: {
        riichi: 'Declaring Riichi.',
        tsumo: 'Tsumo. Just as calculated.',
        ron: 'Ron. I was waiting for that tile.',
        pon: 'Pon.',
        chi: 'Chee.',
        kan: 'Kan.',
        nuki: 'Pei.',
        yakuman: 'Could this be... a Yakuman...?',
        win: 'A natural outcome.',
        lose: '...I miscalculated.',
        start: 'I look forward to our match.',
      }
    },
    luna: {
      name: 'Luna Amane',
      title: 'Moonlit Top Idol',
      bio: 'The star both on stage and at the table. Riichi Ippatsu Tsumo is her signature flourish.',
      lines: {
        riichi: 'Riichi☆ Casting a moonlit spell!',
        tsumo: 'Tsumo♪ Luna takes the round!',
        ron: 'Ron! Sparkle☆',
        pon: 'Pon♪',
        chi: 'Chee♪',
        kan: 'Kan☆',
        nuki: 'Pei☆',
        yakuman: 'Yakuman...! The spotlight belongs to Luna tonight!',
        win: 'Encore will have to wait for next time♪',
        lose: 'My dear fans, I am so sorry...',
        start: 'Welcome to Luna\'s stage tonight☆',
      }
    },
    karen: {
      name: 'Karen Kureha',
      title: 'Passionate Crimson Gambler',
      bio: 'Hoards Dora and pushes aggressively! A fiery, competitive thrill-seeker who hates losing.',
      lines: {
        riichi: 'Riichi! Don\'t you dare run away!',
        tsumo: 'Tsumo! Now we\'re fired up!',
        ron: 'Ron! Gotcha!',
        pon: 'Pon!',
        chi: 'Chee!',
        kan: 'Kan!',
        nuki: 'Pei!',
        yakuman: 'YAKUMAN!! Burn to ashes!',
        win: 'I\'m the absolute strongest!',
        lose: 'Ugh... you won\'t get away with this!',
        start: 'Come at me with everything you\'ve got!',
      }
    },
    myao: {
      name: 'Myao Nekomya',
      title: 'Whimsical Cat-Eared Gamer',
      bio: 'A mysterious feline girl blessed with incredible opening hands. Ends sentences with "meow".',
      lines: {
        riichi: 'Riichi, meow!',
        tsumo: 'Tsumo, meow~♪',
        ron: 'Ron, meow!',
        pon: 'Pon, meow!',
        chi: 'Chee, meow!',
        kan: 'Kan, meow!',
        nuki: 'Pei, meow!',
        yakuman: 'Meow-meow-meow?! Yakuman, meow!!',
        win: 'Myao wins, meow♪',
        lose: 'Mrow... getting sleepy, meow...',
        start: 'Let\'s play, meow~',
      }
    },
    nono: {
      name: 'Nono Midorikawa',
      title: 'Shy Library Committee Girl',
      bio: 'A timid girl who dreams of All Green (Ryuuiisou). Beneath her quiet demeanor lies superb tile efficiency.',
      lines: {
        riichi: 'R-Riichi...!',
        tsumo: 'Tsumo... I did it...',
        ron: 'U-Um... Ron...',
        pon: 'P-Pon...',
        chi: 'Ch-Chee...',
        kan: 'K-Kan...',
        nuki: 'P-Pei...',
        yakuman: 'E-Ehh?! A Yakuman...?!',
        win: 'I-I actually won...!',
        lose: 'I\'m so sorry...',
        start: 'P-Please go easy on me...',
      }
    },
    reika: {
      name: 'Reika Kongoin',
      title: 'High-Value Aristocratic Lady',
      bio: 'Disdains cheap hands. An heiress who strives to win with Baiman hands and above.',
      lines: {
        riichi: 'Riichi it is!',
        tsumo: 'Tsumo. Ohohoho!',
        ron: 'Ron! Pardon me, my dear♪',
        pon: 'Pon, if you please.',
        chi: 'Chee, if you please.',
        kan: 'Kan it is!',
        nuki: 'Pei, if you please.',
        yakuman: 'Yakuman! This is the true Kongoin mahjong!',
        win: 'A well-deserved victory♪',
        lose: 'I-Impossible... Me...?!',
        start: 'Greetings. Pray, entertain me well.',
      }
    },
    airi: {
      name: 'Airi Yukishiro',
      title: 'Cool-Headed Ice Queen',
      bio: 'Cool expression, but warm at heart. Her deal-in rate is astonishingly low in the single digits.',
      lines: {
        riichi: 'Riichi.',
        tsumo: 'Tsumo. ...Heh.',
        ron: 'Ron. Freeze.',
        pon: 'Pon.',
        chi: 'Chee.',
        kan: 'Kan.',
        nuki: 'Pei.',
        yakuman: '...Yakuman. Even I am slightly surprised.',
        win: '...Victory.',
        lose: '...Next time, I will not lose.',
        start: '...Ready when you are.',
      }
    },
    mahiru: {
      name: 'Mahiru Yoruyoi',
      title: 'Gothic Maiden of the Abyss',
      bio: 'Self-proclaimed Player of the Deep Abyss. Her Riichi declarations are theatrically grand.',
      lines: {
        riichi: 'Dark pact sealed... Riichi!',
        tsumo: 'Tsumo... Destiny lies in my grasp.',
        ron: 'Ron! Fall into the abyss!',
        pon: 'Pon...',
        chi: 'Chee...',
        kan: 'Abyssal Kan!',
        nuki: 'Pei... sealed away.',
        yakuman: 'Fuhahaha! Behold the forbidden Yakuman!',
        win: 'Darkness triumphs...!',
        lose: 'Gah... the light is blinding...',
        start: 'I praise your courage to face the abyss with me.',
      }
    },
    natsu: {
      name: 'Natsu Hinata',
      title: 'Sunny Track & Field Ace',
      bio: 'Win one turn faster! An athletic girl who lives for pure speed.',
      lines: {
        riichi: 'Riichi! Full sprint ahead!',
        tsumo: 'Tsumo! Crossed the finish line!',
        ron: 'Ron! Overtook you!',
        pon: 'Pon!',
        chi: 'Chee!',
        kan: 'Kan!',
        nuki: 'Pei!',
        yakuman: 'YAKUMAAAN!! That\'s a new personal best!',
        win: '1st place finish!',
        lose: 'Won\'t lose next race!',
        start: 'On your marks, get set, GO!',
      }
    },
    mira: {
      name: 'Mira Hoshino',
      title: 'Miracle-Calling Star Songstress',
      bio: 'A legendary singer rumored to bring Yakuman into existence whenever she sits at the table.',
      lines: {
        riichi: 'Riichi☆ Wishing upon a star!',
        tsumo: 'Tsumo! The star answered my wish!',
        ron: 'Ron☆ Shining bright~!',
        pon: 'Pon☆',
        chi: 'Chee☆',
        kan: 'Kan☆',
        nuki: 'Pei☆',
        yakuman: 'Yakuman☆ This is the brilliance of a miracle!!',
        win: 'Thank you, everyone☆',
        lose: 'I missed the shooting star...',
        start: 'Let our miraculous concert begin☆',
      }
    },
    yukari: {
      name: 'Yukari Fujisaki',
      title: 'Gentle Student Council President',
      bio: 'Assembles massive hands behind an easygoing smile. Never make her genuinely upset.',
      lines: {
        riichi: 'Oh my, calling Riichi.',
        tsumo: 'Tsumo♪ Ufufu.',
        ron: 'Ron♪ Forgive me.',
        pon: 'Pon♪',
        chi: 'Chee♪',
        kan: 'Kan it is.',
        nuki: 'Pei it is.',
        yakuman: 'My goodness... a Yakuman♪ Ufufufu.',
        win: 'Everyone played so well♪',
        lose: 'Oh dear, I lost.',
        start: 'Let us all enjoy a friendly match♪',
      }
    }
  };

  const SKILLS_EN = {
    speed: { name: 'Speed Star', desc: 'Draw tiles that advance your hand faster' },
    defense: { name: 'Iron Wall', desc: 'Shows tile danger levels when someone calls Riichi' },
    ippatsu: { name: 'Ippatsu Magic', desc: 'Boosts Ippatsu Tsumo rate right after calling Riichi' },
    dora: { name: 'Dragon Heart', desc: 'Increases chance of drawing Dora tiles' },
    haipai: { name: 'Lucky Deal', desc: 'Begins round with a more favorable starting hand' },
    yakuman: { name: 'Child of Yakuman', desc: 'Chance to receive Yakuman setups even in Standard Mode' },
  };

  const TITLES_EN = {
    hiyori: ['Pleased to meet you!', 'Heartbeat Stage', 'Festival Promise'],
    shizuku: ['After-School Reading', 'Azure Serenade', 'Prayer Under the Moon'],
    luna: ['Moonlit Idol', 'Midnight Dress', 'Queen of the Dark'],
    karen: ['Crimson Gambler', 'Burning Heart', 'Hotter Than Fireworks'],
    myao: ['Kitty Gamer', 'Catwalk', 'Welcome Home, Meow!'],
    nono: ['Library Secret', 'Green Melody', 'Verdant Shrine Maiden'],
    reika: ['Greetings!', 'Golden Stage', 'Jet-Black Heiress'],
    airi: ['Frozen Council', 'Diamond Dust', 'Snow Princess'],
    mahiru: ['Maiden of the Abyss', 'Bloody Rose', 'Maid of Darkness'],
    natsu: ['Full Sprint', 'Sunshine Stage', 'Sunflower Yukata'],
    mira: ['Star Songstress', 'Prism of Miracles', 'Milky Way Wish'],
    yukari: ["President's Smile", 'Lavender Waltz', 'Aster Shrine Maiden'],
  };

  const OUTFITS_EN = {
    sailor: 'Sailor Uniform',
    blazer: 'Blazer',
    idol: 'Stage Costume',
    hoodie: 'Hoodie',
    gothic: 'Gothic Dress',
    dress: 'Dress',
    miko: 'Shrine Maiden',
    yukata: 'Yukata',
    maid: 'Maid Uniform'
  };

  const I18n = {
    lang: 'en',
    listeners: [],

    /**
     * 言語の自動検出（デフォルト英語、日本語環境のみ日本語）
     */
    detectLanguage() {
      try {
        const list = navigator.languages || [navigator.language || ''];
        for (const l of list) {
          if (!l) continue;
          if (/^ja\b/i.test(l)) return 'ja';
        }
      } catch (e) { /* ignore */ }
      return 'en';
    },

    init(savedLang) {
      if (savedLang === 'ja' || savedLang === 'en') {
        this.lang = savedLang;
      } else {
        this.lang = this.detectLanguage();
      }
      document.documentElement.lang = this.lang;
      this.updateDOM();
    },

    setLanguage(lang) {
      this.lang = lang === 'ja' ? 'ja' : 'en';
      document.documentElement.lang = this.lang;
      this.updateDOM();
      for (const fn of this.listeners) {
        try { fn(this.lang); } catch (e) { console.error(e); }
      }
    },

    onChange(fn) {
      this.listeners.push(fn);
    },

    t(key, params) {
      const table = DICT[this.lang] || DICT.en;
      let text = table[key];
      if (text === undefined) {
        text = DICT.en[key] !== undefined ? DICT.en[key] : key;
      }
      if (params && typeof text === 'string') {
        for (const k of Object.keys(params)) {
          text = text.replaceAll('{' + k + '}', params[k]);
        }
      }
      return text;
    },

    getChar(charId) {
      if (this.lang === 'en' && CHARS_EN[charId]) {
        return { id: charId, ...CHARS_EN[charId] };
      }
      return null;
    },

    getSkill(skillId) {
      if (this.lang === 'en' && SKILLS_EN[skillId]) {
        return SKILLS_EN[skillId];
      }
      return null;
    },

    getCardTitle(charId, variant) {
      if (this.lang === 'en' && TITLES_EN[charId] && TITLES_EN[charId][variant]) {
        return TITLES_EN[charId][variant];
      }
      return null;
    },

    getOutfitName(outfitKey) {
      if (this.lang === 'en' && OUTFITS_EN[outfitKey]) {
        return OUTFITS_EN[outfitKey];
      }
      return null;
    },

    yakuName(name) {
      if (this.lang !== 'en') return name;
      // 役名の英訳マッピング
      const map = {
        '立直': this.t('yaku_riichi'),
        'ダブル立直': this.t('yaku_dRiichi'),
        '一発': this.t('yaku_ippatsu'),
        '門前清自摸和': this.t('yaku_tsumo'),
        '平和': this.t('yaku_pinfu'),
        '断么九': this.t('yaku_tanyao'),
        '一盃口': this.t('yaku_iipeikou'),
        '役牌 白': this.t('yaku_haku'),
        '役牌 發': this.t('yaku_hatsu'),
        '役牌 中': this.t('yaku_chun'),
        '場風牌': this.t('yaku_bakaze'),
        '自風牌': this.t('yaku_jikaze'),
        '海底摸月': this.t('yaku_haitei'),
        '河底撈魚': this.t('yaku_houtei'),
        '嶺上開花': this.t('yaku_rinshan'),
        '槍槓': this.t('yaku_chankan'),
        '七対子': this.t('yaku_chiitoi'),
        '三色同順': this.t('yaku_sanshoku'),
        '一気通貫': this.t('yaku_ittsu'),
        '混全帯么九': this.t('yaku_chanta'),
        '対々和': this.t('yaku_toitoi'),
        '三暗刻': this.t('yaku_sanankou'),
        '三色同刻': this.t('yaku_sanshokuDoukou'),
        '三槓子': this.t('yaku_sankantsu'),
        '小三元': this.t('yaku_shousangen'),
        '混老頭': this.t('yaku_honroutou'),
        '二盃口': this.t('yaku_ryanpeikou'),
        '混一色': this.t('yaku_honitsu'),
        '純全帯么九': this.t('yaku_junchan'),
        '清一色': this.t('yaku_chinitsu'),
        'ドラ': this.t('yaku_dora'),
        '赤ドラ': this.t('yaku_red'),
        '裏ドラ': this.t('yaku_ura'),
        '抜きドラ': this.t('yaku_nuki'),
        '天和': this.t('ym_tenhou'),
        '地和': this.t('ym_chiihou'),
        '国士無双': this.t('ym_kokushi'),
        '国士無双十三面待ち': this.t('ym_kokushi13'),
        '四暗刻': this.t('ym_suuankou'),
        '四暗刻単騎': this.t('ym_suuankouTanki'),
        '大三元': this.t('ym_daisangen'),
        '小四喜': this.t('ym_shousuushi'),
        '大四喜': this.t('ym_daisuushi'),
        '字一色': this.t('ym_tsuuiisou'),
        '緑一色': this.t('ym_ryuuiisou'),
        '清老頭': this.t('ym_chinroutou'),
        '九蓮宝燈': this.t('ym_chuuren'),
        '純正九蓮宝燈': this.t('ym_chuurenPure'),
        '四槓子': this.t('ym_suukantsu'),
        '満貫': this.t('limit_mangan'),
        '跳満': this.t('limit_haneman'),
        '倍満': this.t('limit_baiman'),
        '三倍満': this.t('limit_sanbaiman'),
        '数え役満': this.t('limit_kazoe'),
        '役満': this.t('limit_yakuman'),
        'ダブル役満': this.t('limit_double_yakuman'),
        'トリプル役満': this.t('limit_triple_yakuman'),
      };
      return map[name] || name;
    },

    updateDOM() {
      // document title
      document.title = this.t('app_title');

      // data-i18n
      document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        el.innerHTML = this.t(key);
      });

      // data-i18n-title
      document.querySelectorAll('[data-i18n-title]').forEach(el => {
        const key = el.getAttribute('data-i18n-title');
        el.setAttribute('title', this.t(key));
      });
    }
  };

  root.I18n = I18n;
})(window);
