# 都道府県プロフィールクイズ

HTML・CSS・JavaScript・JSONを学ぶためのサンプル。47都道府県から10問を重複なしで出題します。外部ライブラリ・画像素材不要。

## 起動方法
1. ZIPを展開し、VS Codeで prefecture-profile-quiz フォルダを開く。
2. Live Server拡張機能を使い、index.htmlを右クリックして Open with Live Server を選択。
3. またはPythonがある場合、フォルダ内で `python -m http.server 8000` を実行し、ブラウザで http://localhost:8000/ を開く。
※ HTMLをダブルクリックするだけではfetchによるJSON読み込みが失敗する場合があります。

## GitHub Pagesへの公開
リポジトリのルートに index.html、css、js をアップロードし、Settings → Pages → Deploy from a branch → main → /(root) → Save。公開URLから確認してください。

## ファイルの役割
- index.html：画面の構造
- css/style.css：レイアウト、カード反転、レスポンシブ対応
- js/quiz.js：出題、検索、採点、ハイスコア、X共有
- js/slide.js：ルール表示の開閉（簡易版）
- js/prefecture.json：47都道府県のプロフィール

## 改造のヒント
- 背景色：style.cssのbody
- 出題数：quiz.jsのQUIZ_COUNT（ルール文・最高点の上限も合わせて変更）
- カード速度：style.cssのtransition
- ヒント：prefecture.jsonのhints（各項目10個を維持）

地方区分は学習用の一例。名物や観光地は代表例であり、唯一の産地や所在地を意味しません。データは一般知識に基づくサンプルで、外部資料との全件照合は未実施です。公開教材にする際は自治体公式情報などで確認してください。
ハイスコアは端末・ブラウザごとに保存され、共有ランキングではありません。X共有は外部サービスの仕様に依存します。
