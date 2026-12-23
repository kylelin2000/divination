# 占卜小工具

用手機瀏覽器就能玩的占卜小工具：<https://kylelin2000.github.io/divination/>

每個工具一個資料夾，程式都在各自的 `index.html`（卜卦的卦爻辭另放在 `iching/texts.js`），沒有外部套件，也不需要建置。

## 占星骰子（`astro-dice/`）

一次擲出三顆十二面骰：行星、星座、宮位。

- 結果附關鍵字提示，以現代占星的常見說法為主，各派看法不同，僅供參考。
- 亂數來自 `crypto.getRandomValues`，每一面的機率都是 1/12。
- 測試：`node astro-dice/test.mjs`

## 周易卜卦（`iching/`）

三枚銅錢擲六次，由下往上得出六爻；老陰、老陽為動爻，陰陽互換後得到變卦。

- 字為陰算 2、人頭為陽算 3，總和 6 老陰、7 少陽、8 少陰、9 老陽，機率為 1/8、3/8、3/8、1/8。
- 結果附卦名、關鍵字、本卦與變卦的卦辭，以及動爻爻辭；乾、坤六爻全動時加上用九、用六。
- 卦爻辭原文以[維基文庫](https://zh.wikisource.org/wiki/周易)為底本，與曾老師教室的文章逐條比對，異文依通行本；白話為自行撰寫的簡要意譯，僅供參考。
- 卦名與關鍵字參考[曾老師教室](https://www.i-ching.asia/)的逐卦解說核對，關鍵字為自行摘寫。
- 測試：`node iching/test.mjs`

## 本機預覽

`python3 -m http.server 8000`，再打開 <http://localhost:8000>

授權：[MIT](LICENSE)
