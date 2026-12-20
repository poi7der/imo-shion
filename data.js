// 春紫苑 ギャラリーデータ
// 写真の追加はこのファイルと images/ フォルダで行います。
//
// links: 外部リンク（空文字のものは表示されません）
//   poipiku … 成人向けはこちら（ポイピク）のURL
//   x       … XのURL
//
// characters: キャラクター一覧
//   id     … URLに使う英数字のID（例: "alice"）
//   name   … 表示名
//   cover  … 一覧で使う代表写真（省略時は最初の写真）
//   photos … 写真一覧。src は images/ からの相対パス、prompt は生成プロンプト（省略可）

window.GALLERY = {
  links: {
    poipiku: "https://poipiku.com/15197574/",
    x: ""
  },
  characters: [
    // {
    //   id: "sample",
    //   name: "サンプル",
    //   cover: "images/sample/001.jpg",
    //   photos: [
    //     { src: "images/sample/001.jpg", prompt: "生成プロンプトをここに" }
    //   ]
    // }
  ]
};
