# 雀姫☆スターライト（JANKI STARLIGHT）

アイドル風のキャラクターと卓を囲む 3D 麻雀です。ブラウザで動きます（three.js）。

**ブラウザで遊ぶ**：https://harukaappscreate.github.io/janki-starlight/

<p align="center">
  <img src="assets/chars/mira_1.png" width="30%" alt="character">
  <img src="assets/chars/yukari_1.png" width="30%" alt="character">
  <img src="assets/chars/airi_1.png" width="30%" alt="character">
</p>

> 無保証です。自己責任でお使いください。

## 中身

- 4 人打ち／3 人打ち（北抜き）、東風戦／半荘戦。
- ルールは「通常」と、役満が出やすいお祭りモード「役満フィーバー」。
- キャラクター 12 人。カード 36 枚を集めるカードアルバムとガチャ。ガチャはゲーム内のコインだけで遊べて、お金はかかりません。
- 向聴数と待ち牌を表示する補助、役の一覧。
- 日本語／英語（ボイスも両方）。PC とスマホのブラウザ向けです。
- セーブはブラウザの中（localStorage）だけに保存します。セーブデータを外部へ送ることはありません。

## 手元で動かす

ボイスなどのファイルを読み込むので、ローカルサーバーで開いてください。

```sh
python3 -m http.server 8765
```

ブラウザで http://localhost:8765/ を開きます。

## AI で作りました

- 企画・指示・確認：haruka_apps
- プログラム：AI アシスタント
- イラスト：画像生成 AI
- ボイス：ElevenLabs の音声合成
- BGM・効果音：Web Audio API でその場で作るオリジナル

詳しくは `THIRD_PARTY_NOTICES.md` を見てください。

## ライセンス

MIT License（Copyright (c) 2026 haruka_apps、`LICENSE`）。同梱の three.js r186（`vendor/three.bundle.min.js`）は MIT（`THIRD_PARTY_NOTICES.md`）。
フォントは Google Fonts から読み込みます（SIL Open Font License 1.1）。

---

## English

A 3D mahjong game with idol-style characters. Runs in the browser (three.js).

**Play in your browser**: https://harukaappscreate.github.io/janki-starlight/

- 4-player or 3-player (north dora), East-only or half game.
- Rules: Standard, or "Yakuman Fever", a party mode where yakuman come easily.
- 12 characters, 36 cards, card album and gacha. The gacha uses in-game coins only; there is no real money.
- Assist display (shanten and waiting tiles) and a yaku list.
- Japanese / English, including voices. Saves stay in your browser (localStorage) and are never sent anywhere.

To run it locally, serve the folder (for example `python3 -m http.server 8765`) and open http://localhost:8765/.

**Made with AI**: planning, direction and checking by haruka_apps; code with an AI assistant; illustrations with image generation AI; voices with ElevenLabs; music and sound effects generated in the browser with the Web Audio API.

License: MIT (Copyright (c) 2026 haruka_apps, see `LICENSE`). The bundled three.js r186 is under the MIT License (see `THIRD_PARTY_NOTICES.md`). No warranty; use at your own risk.
