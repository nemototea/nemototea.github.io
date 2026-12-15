# nemototea.github.io

このリポジトリは、[nemotea](https://nemototea.github.io/) の公式ウェブサイトのソースコードです。

## サイト概要
- お茶や音楽、テクノロジーに関する情報発信サイト
- トップの作業部屋と下層8ページの模型を探索できるポートフォリオ。Three.jsは3D表示を開いたときに読み込みます。
- Podcastや各種アプリ、エフェクト、音楽作品も掲載

## ディレクトリ構成
- `index.html` : トップページ
- [assets/studio/](assets/studio/README.md) : 作業部屋と下層の模型の操作・静止画の更新手順
- `profile/` : サイト・運営者情報
- `contact/` : お問い合わせ
- `podcast/` : ポッドキャスト
- `works/` : 制作物とアプリの詳細
- `music-lab/` : 波形・倍音・音階・音程・和音の実験室

## ローカルでの確認

サーバーなしで見る場合は [index.html](index.html) をブラウザで開きます。`file://` ではフォルダを直接開くとファイル一覧が表示されるため、ページ間のリンクには `index.html` まで記載します。`assets/js/page-links.js` が HTTP・HTTPS 配信時にサイト内リンクを `/works/` のような短い形式に整えます。

ルートで `python3 -m http.server 4177 --bind 127.0.0.1` を実行し、[トップページ](http://127.0.0.1:4177/) を開きます。GitHub Pages 用の静的ファイルをそのまま配信できます。

## フォントの更新

[Zen Kaku Gothic New](assets/fonts/Zen-Kaku-Gothic-New-LICENSE.txt) と [JetBrains Mono](assets/fonts/JetBrains-Mono-LICENSE.txt) は OFL のもとで同梱しています。日本語は本文・UIで使う文字を抽出しています。新しい漢字を追加した場合、次の手順で日本語フォントを再生成できます。通常の表示やデプロイには不要です。

Python 3.11 以上（動作確認は 3.13）と npm を用意し、リポジトリのルートで実行します。Zen Kaku Gothic New の日本語・欧文の計 6 ファイルを更新します。

```sh
work=$(mktemp -d)
python3 -m venv "$work/venv"
"$work/venv/bin/pip" install fonttools==4.69.1 brotli==1.2.1
npm install --prefix "$work" --ignore-scripts @fontsource/zen-kaku-gothic-new@5.3.2
"$work/venv/bin/python" scripts/subset-fonts.py "$work/node_modules"
```

---

ご質問・ご要望は [contact](https://nemototea.github.io/contact/) よりご連絡ください。
