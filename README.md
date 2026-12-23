# 占卜小工具

用手機瀏覽器就能玩的占卜小工具：<https://kylelin2000.github.io/divination/>

每個工具一個資料夾，整個程式都在各自的 `index.html`，沒有外部套件，也不需要建置。

## 占星骰子（`astro-dice/`）

一次擲出三顆十二面骰：行星、星座、宮位。

- 結果附關鍵字提示，以現代占星的常見說法為主，各派看法不同，僅供參考。
- 亂數來自 `crypto.getRandomValues`，每一面的機率都是 1/12。
- 測試：`node astro-dice/test.mjs`

## 本機預覽

`python3 -m http.server 8000`，再打開 <http://localhost:8000>

授權：[MIT](LICENSE)
