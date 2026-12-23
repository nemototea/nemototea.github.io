# nemotea の家と下層ページ

リポジトリのルートで `python3 -m http.server 4177 --bind 127.0.0.1` を実行し、[トップページ](http://127.0.0.1:4177/) を開く。ビルド不要。既存の作品画像や記事を相対パスで参照するため、単体で別の場所に移す場合は注意。

- ルートの `index.html` と `style.css` は通常ページと部屋の操作画面。トップの Works から作品一覧へ直接移動できる。
- `portfolio.js` は画面遷移と入力。トップでは部屋に入ったときに Three.js と模型を読み込む。WebGL 2 がない場合も静止画からパソコンや小物を操作できる。
- `model.js` に部屋の形状・色・画面のドット絵を定義。画面遷移時の最初の構図を変えたら、下記の静止画も更新する。

## 操作の確認

ドラッグまたは矢印キーで回転、ホイール・ピンチ・±でズーム、Shift＋ドラッグ・2本指・WASDで平行移動、0でリセット。縦長のスマホでは1本指の左右スワイプで部屋を移動し、上下で見下ろす角度を変える。TabとEnterで対象を選択。Escまたはブラウザの戻るで一段戻る。

部屋では当たり判定を物の動きから分離している。近づけたポインターやTabで小物が反応し、クリック・タップ・Enterで操作できる。レコードは回転のみ。ベースを選ぶと同じ形状を取り出して回転・拡大できる。形状は[Bacchus WOOD LINE ASH4 NA/OIL](https://www.bacchusdo.com/product/08wla4na.htm)のメイプル指板の個体を参考にした概形。実物のスキャンではない。

### 家の中を歩く

- トップのPCを押すと、画面の向きにかかわらず書斎から始まる。上部のボタンで [全景](http://127.0.0.1:4177/#room/all)・[書斎](http://127.0.0.1:4177/#room/study)・[居間](http://127.0.0.1:4177/#room/living)・[アトリエ](http://127.0.0.1:4177/#room/atelier) を切り替える。視点の変更にはブラウザの履歴を追加しない。
- `#room` を直接開くと、通常は横長なら全景、縦長なら居間から始まる。写真や手紙を持ち込んだ場合などは対象の近くから始まる。
- `house.js` は床、壁、居間、車庫、道路を作る。`atelier.js` はアトリエと絵本の見開き3枚を描く。原稿に触れると次の絵が現れ、居間のテレビとラグの絵本にも同じ絵が届く。絵本を触ると読み聞かせが始まる。テレビはドライブ、絵本、ドット絵の3チャンネルで、外部動画は読み込まない。
- `family.js` は家族4人の移動と姿勢を、`fiat.js` は乗用玩具の車体とコース上の位置を管理する。車か上部の車の絵を押すと、子どもの乗車と一周をカメラで追う。追跡中は再度押すと一時停止・再開。ほかの部屋を選ぶと追跡を終了する。端末で「視差効果を減らす」を有効にしている場合は自律移動が止まり、ボタン操作で乗車、コースの4分の1ずつの移動、降車を順に確認できる。

### 部屋の中で作品を開く

- 書斎のソファ横にある赤い電話を選ぶと [Contact](http://127.0.0.1:4177/contact/) に移動する。ブラウザの「戻る」で部屋へ戻れる。WebGLが使えない場合も静止画の「赤い電話」から移動できる。
- `#room/computer` から、ちゃすきー、Harbor、OneLine、Musicalc、Sound Lab を開く。各作品には `#room/chaskey`、`#room/harbor`、`#room/oneline`、`#room/musicalc`、`#room/lab` でも入れる。ちゃすきーの「サイトへ」は別タブで開く。残りの4作品のデモはモニター内で操作できる。×でデスクトップ、「部屋に戻る」で元の視点に戻る。OneLine の試し書きはメモリ上だけに残り、デモを閉じると消える。
- 茶箱は `#room/tea`、棚のラジオは `#room/podcast`、足元のエフェクターケースは `#room/effects`。ケースが開いて全台が並び、模型か一覧で選んだ1台にカメラが寄る。Escか「ケース」で全体に戻る。ラジオのキー、ペダル、つまみの当たり判定は3Dモデルの位置を画面に投影している。
- エフェクターを追加するときは `pedals.js` の `pedalRack` に1件足す。名前、紹介文、写真、つまみの役割、実寸（mm）、模型を作る関数を指定すると、一覧、ケース内の並び、カメラ位置に反映される。台数が増えるとケースに収まるように縮小する。
- `reader.js` と `reader.css` は画面と手帖、`props.js` はラジオと電話、`pedals.js` はエフェクターとケース、`desktop/` は壁紙とアイコン、`demos.js` と `demos.css` は4作品の小さなデモを担当する。アプリ紹介の共有には通常の URL も使用できる。

### 部屋とページを行き来する仕掛け

- `../js/world.js` と `../css/world.css` はページ間の状態とトランジションを共有する。各 HTML の先頭で View Transitions を有効にし、通常のリンクと履歴を使って移動する。HTTP で同じタブ内を移動すると、`sessionStorage` の `nemotea:room:1` に保存した変化が引き継がれる。タブを閉じて別の新しいタブで開くと初期状態から遊べる。
- `magic.js` が敷物や机に届く紙、`window.js` が窓の天気と風景、`secrets.js` が地下と舞台裏を担当する。`model.js` が人物と車の当たり判定を毎フレーム更新する。
- じゅうたんの端をめくってはしごを押すと `#room/basement` へ降りられる。宝箱の封書が `underfloor/` への入口。読書中の人物からは About に移動できる。
- 床下写真館の[あひるの手帖](../../underfloor/index.html#notebook)に遊び方と答えをまとめている。仕掛けを変えたときは該当する項目も見直す。各項目の ID 付き URL を開くとその行が開く。
- 地下室の棚の引き出しとヘッダーの `data-drawer` が対応する。舞台裏の小さな看板はヘッダーの Podcast とフッターの GitHub に連動する。
- Works の整理箱は、同じタブで最後に選んだ作品を手前に出す。作品一覧の `data-work`、作品ページの `data-work-page`、`objects/works.js` のキーが対応する。Podcast の配信先と書斎のラジオの選局も同じタブで共有する。どちらも `#explore-N` 付きの直リンクを優先する。
- `../js/family-traces.js` が読み聞かせとドライブの余韻を管理する。最後の読み聞かせから約20秒は About に落書きが、走行から約1分はページの余白にタイヤ跡が残る。アトリエの絵の仕上がりは3段階で、ブラウザの `localStorage` に段階だけを記録する。

<details>
<summary>隠し要素の動作確認（ネタバレ）</summary>

- トップの「Development」のピリオドを落とし、部屋の赤い玉を転がす。茶箱のあひるが出ている間にもう一度玉に触れて帰る。
- 湯気をかき混ぜるかタップする。部屋の窓に雨が降り、約30秒後に虹が出る。
- 雨のあとは床の鉢植えを揺らし、現れた鍵で舞台裏に入る。看板の傾きは表のページに反映される。図面にはトップでの直近のポインターの軌跡が残る。この座標は保存・送信しない。
- 右下の角をめくると、そのページの紙が居間の小さな机に届く。紙を選ぶと元のページへ戻る。
- Works の写真の角をはがし「部屋へ持ち帰る」を選ぶ。写真を窓へ飛ばすと作品ごとに景色が変わる。各作品の `data-print` が写真と窓の風景を指定する。ちゃすきーは茶畑の `tea`。
- トップの PC の右にあるデスクライト、または部屋のデスクライトを選ぶ。手動で選んだ昼夜は同じタブでトップ・部屋・下層に引き継ぐ。
- PC の OneLine のデモに「雪」「旅行」「あひる」「夢」「お茶」などを記録して部屋へ戻る。入力文は保存・送信しない。キーワードの効果は部屋を出るか、ページを再読み込み・再訪した時点で解除される。手動の照明や湯気から作った雨は別に管理する。
- PC のあひるを押して Web を開く。小さなトップページの PC を押すたびに、外側のモニターの中で次の PC に近づく。画面下の左矢印か Esc で一つ前の画面へ。「この部屋へ」でその階層を探索できる。
  `screen.js` が外枠を保持し、同じ WebGL キャンバスで内側を描く。`#room/browser` が入口、`#room/browser/1` 〜 `#room/browser/5` が各階層への直通 URL。

</details>

## 下層ページ

Contactの連絡先は `contact/index.html` の `.directory` で管理する。5つのリンクの順番とダイヤルの1〜5が対応し、リンク先・名前・アカウント名・`data-note` を3Dの表示にも使う。受話器を上げたら数字をタップ、ダイヤルをドラッグ、または数字キーで切り替える。受話器を押すと2Dへ戻る。書斎とContactの電話は `objects/communication.js` の `buildRedPhone` を共有する。形状を変更したら `render-objects.cjs contact` と `render-room.cjs` で両方の静止画を更新する。

`explore.js` がページ冒頭の WebP をボタンに変え、操作時に `stage.js` と `objects/` の該当モデルを読む。通常の URL で本文、末尾の `#explore-1` から番号順に模型の各場面が開く。例えば [急須で一煎目を仕上げる場面](http://127.0.0.1:4177/profile/nbc-2026/#explore-3) からは解説の該当章へ移動できる。

ドラッグで向きを変え、ホイールで拡大縮小する。物をタップするか左右キーで場面を進める。上にスワイプするか「ひっくり返す」で `underside.js` の裏側が現れる。模型に触れると次のページへ、三日月に触れると夜の作業部屋へつながる。WebGL 2 がない環境では、正面の静止画と各場面の解説・リンクが利用できる。

模型を変更したときだけ、リポジトリのルートで下層ページの静止画を再生成する。macOS 以外では環境変数 `CHROME_PATH` に Chrome または Chromium の実行ファイルを指定する。

```sh
work=$(mktemp -d)
npm install --prefix "$work" --ignore-scripts playwright-core@1.64.1
NODE_PATH="$work/node_modules" node scripts/render-objects.cjs
NODE_PATH="$work/node_modules" node scripts/render-foyer.cjs
NODE_PATH="$work/node_modules" node scripts/render-room.cjs
NODE_PATH="$work/node_modules" node scripts/render-room.cjs --desk
```

`render-room.cjs` は部屋の静止画と床下写真館の4枚を更新する。`--desk` を付けるとトップのランプ2枚と夜のPCだけを更新する。下層の模型を一部だけ生成する場合は、`render-objects.cjs` の後に `works harbor oneline about nbc contact podcast lab` から対象の名前を指定する。初期位置を変える場合は `explore.js` のカメラと描き出しスクリプトの両方を合わせる。

`render-foyer.cjs` は通常ページの挿絵で動く部分だけを同じ模型から書き出す。対象は `hero lamp works about contact podcast`。必要な名前だけを引数に渡せる。`foyer.js` の `foyerStrip` で静止画上の位置とコマ数を指定する。3Dを開く前の挿絵に Three.js は不要。

## 素材

Three.js 0.180.0（MIT、RoundedBoxGeometry と mergeGeometries を含む配信用IIFE）とライセンスを `vendor/` に同梱。フォントはサイト共通の `assets/css/fonts.css` を利用。

静止画の再生成は、部屋を一度開いた後、ブラウザの開発者コンソールで以下を実行する。画面内の時計は出力時の日本時間を示す。

```js
function exportImage(cover) {
  const c = document.createElement('canvas')
  const m = makeStudio(THREE, c, cover)
  if (cover) m.render(1560, 1200)
  else {
    m.update({ reveal: 1, egg: 0, time: 0, dark: false, motion: false })
    m.render(1520, 1060, { x: 7.025, y: 2.24, z: 2.18, angle: .32, pitch: .48, size: 18.5 })
  }
  const a = document.createElement('a')
  a.href = c.toDataURL('image/webp', .93)
  a.download = cover ? 'hero.webp' : 'room.webp'
  a.click()
}
exportImage(true)
exportImage(false)
```
