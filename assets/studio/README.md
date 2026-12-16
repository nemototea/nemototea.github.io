# nemotea の作業部屋と下層ページ

リポジトリのルートで `python3 -m http.server 4177 --bind 127.0.0.1` を実行し、[トップページ](http://127.0.0.1:4177/) を開く。ビルド不要。既存の作品画像や記事を相対パスで参照するため、単体で別の場所に移す場合は注意。

- ルートの `index.html` と `style.css` は通常ページと部屋の操作画面。トップの Works から作品一覧へ直接移動できる。
- `portfolio.js` は画面遷移と入力。トップでは部屋に入ったときに Three.js と模型を読み込む。WebGL 2 がない場合も静止画からパソコンや小物を操作できる。
- `model.js` に部屋の形状・色・画面のドット絵を定義。画面遷移時の最初の構図を変えたら、下記の静止画も更新する。

## 操作の確認

ドラッグまたは矢印キーで回転、ホイール・ピンチ・±でズーム、Shift＋ドラッグ・2本指・WASDで平行移動、0でリセット。スマホは拡大時に1本指でも平行移動。TabとEnterで対象を選択。Escまたはブラウザの戻るで一段戻る。

部屋では当たり判定を物の動きから分離している。近づけたポインターやTabで小物が反応し、クリック・タップ・Enterで操作できる。レコードは回転のみ。ベースを選ぶと同じ形状を取り出して回転・拡大できる。形状は[Bacchus WOOD LINE ASH4 NA/OIL](https://www.bacchusdo.com/product/08wla4na.htm)のメイプル指板の個体を参考にした概形。実物のスキャンではない。

### 部屋の中で作品を開く

- `#room/computer` から Harbor、OneLine、Musicalc、Sound Lab を開く。紹介とデモはモニターの枠内に収まる。各作品には `#room/harbor`、`#room/oneline`、`#room/musicalc`、`#room/lab` でも入れる。×でデスクトップ、「部屋に戻る」で元の視点に戻る。OneLine の試し書きはメモリ上だけに残り、デモを閉じると消える。
- 茶箱は `#room/tea`、棚のラジオは `#room/podcast`、足元のエフェクターは `#room/effects`。ラジオのキーとペダルのつまみは3Dモデルの位置を画面に投影している。
- `reader.js` と `reader.css` は画面と手帖、`props.js` はラジオとペダル、`desktop/` は壁紙とアイコン、`demos.js` と `demos.css` は4作品の小さなデモを担当する。アプリ紹介の共有には通常の URL も使用できる。

## 下層ページ

`explore.js` がページ冒頭の WebP をボタンに変え、操作時に `stage.js` と `objects/` の該当モデルを読む。通常の URL で本文、末尾の `#explore-1` から番号順に模型の各場面が開く。例えば [急須で一煎目を仕上げる場面](http://127.0.0.1:4177/profile/nbc-2026/#explore-3) からは解説の該当章へ移動できる。

ドラッグで向きを変え、ホイールで拡大縮小する。物をタップするか左右キーで場面を進める。上にスワイプするか「ひっくり返す」で `underside.js` の裏側が現れる。模型に触れると次のページへ、三日月に触れると夜の作業部屋へつながる。WebGL 2 がない環境では、正面の静止画と各場面の解説・リンクが利用できる。

模型を変更したときだけ、リポジトリのルートで下層ページの静止画を再生成する。macOS 以外では環境変数 `CHROME_PATH` に Chrome または Chromium の実行ファイルを指定する。

```sh
work=$(mktemp -d)
npm install --prefix "$work" --ignore-scripts playwright-core@1.64.1
NODE_PATH="$work/node_modules" node scripts/render-objects.cjs
```

一部だけ生成する場合は、スクリプト名の後に `works harbor oneline about nbc contact podcast lab` から対象の名前を指定する。初期位置を変える場合は `explore.js` のカメラと描き出しスクリプトの両方を合わせる。

## 素材

Three.js 0.180.0（MIT、RoundedBoxGeometry と mergeGeometries を含む配信用IIFE）とライセンスを `vendor/` に同梱。フォントはサイト共通の `assets/css/fonts.css` を利用。

静止画の再生成は、部屋を一度開いた後、ブラウザの開発者コンソールで以下を実行する。画面内の時計は出力時の日本時間を示す。

```js
function exportImage(cover) {
  const c = document.createElement('canvas')
  const m = makeStudio(THREE, c, cover)
  if (cover) m.render(1560, 1200)
  else {
    m.update({ reveal: 1, egg: 0, time: 0, dark: false })
    m.render(1520, 1060, { x: 0, y: 2.34, z: 0, angle: .53, pitch: .47, size: 10.45 })
  }
  const a = document.createElement('a')
  a.href = c.toDataURL('image/webp', .93)
  a.download = cover ? 'hero.webp' : 'room.webp'
  a.click()
}
exportImage(true)
exportImage(false)
```
