# 占卜小工具

用手機瀏覽器就能玩的占卜小工具：<https://kylelin2000.github.io/divination/>

每個工具一個資料夾，程式都在各自的 `index.html`（卜卦的卦爻辭另放在 `iching/texts.js`，塔羅牌的牌義與解說另放在 `tarot/cards.js`、`tarot/learn.js`，牌面圖在 `tarot/cards/`），沒有外部套件，也不需要建置。文章由 GitHub Pages 另外產生，寫法見下方「文章」。

## 占星骰子（`astro-dice/`）

一次擲出三顆十二面骰：行星、星座、宮位。

- 結果附關鍵字提示，以現代占星的常見說法為主，各派看法不同，僅供參考。
- 亂數來自 `crypto.getRandomValues`，每一面的機率都是 1/12。
- 完成後按「複製提問，拿去問 AI」，貼到 ChatGPT、Gemini、Claude 等對話，在最後補上問題和目前的情況即可；網站不會自動開啟或傳送。
- 測試：`node astro-dice/test.mjs`

## 周易卜卦（`iching/`）

三枚銅錢擲六次，由下往上得出六爻；老陰、老陽為動爻，陰陽互換後得到變卦。

- 字為陰算 2、人頭為陽算 3，總和 6 老陰、7 少陽、8 少陰、9 老陽，機率為 1/8、3/8、3/8、1/8。
- 結果附卦名、關鍵字、本卦與變卦的卦辭，以及動爻爻辭；乾、坤六爻全動時加上用九、用六。
- 「主要看這裡」依動爻數決定以哪一條為主，採朱熹《易學啟蒙》的斷法。
- 完成後按「複製提問，拿去問 AI」，貼到 ChatGPT、Gemini、Claude 等對話，在最後補上問題和目前的情況即可；網站不會自動開啟或傳送。
- 卦爻辭原文以[維基文庫](https://zh.wikisource.org/wiki/周易)為底本，與曾老師教室的文章逐條比對，異文依通行本；白話為自行撰寫的簡要意譯，僅供參考。
- 卦名與關鍵字參考[曾老師教室](https://www.i-ching.asia/)的逐卦解說核對，關鍵字為自行摘寫。
- 測試：`node iching/test.mjs`

## 塔羅牌（`tarot/`）

從七十八張牌中抽一張，或抽三張分別代表現況、阻礙、建議；點翻開的牌可以放大。

- 抽過的牌不放回，正位、逆位各半；亂數來自 `crypto.getRandomValues`，每張牌的機率相同。
- 每張牌的正位、逆位各附三個關鍵字與一句說明，為自行撰寫，各家說法不同，僅供參考。
- 「這張牌怎麼看」分兩步說明：看圖、拆結構（花色＋數字）。
- 「牌卡圖鑑」可以不抽牌直接瀏覽全部的牌，可以切換「依牌組」或「依星座」排列。
- 圖鑑的「從占星看」說明每張牌對應的行星、星座或元素，採黃金黎明會的系統（小牌二到十對應黃道的三十六個十度區間），已和 [tarot-card-data](https://www.npmjs.com/package/tarot-card-data) 逐張比對；連到牌義的說明為自行撰寫。
- 解說為自行撰寫，花色與數字採現代常見的入門說法，各家不同。
- 完成後按「複製提問，拿去問 AI」，貼到 ChatGPT、Gemini、Claude 等對話，在最後補上問題和目前的情況即可；網站不會自動開啟或傳送。
- 牌面是 1909 年偉特牌（Rider–Waite–Smith，Pamela Colman Smith 繪），掃描來自 Wikimedia Commons 的 [Geldard 分類](https://commons.wikimedia.org/wiki/Category:Rider-Waite-Smith_tarot_deck_(Geldard))，牌背是[玫瑰與百合](https://commons.wikimedia.org/wiki/File:Waite–Smith_Tarot_Roses_and_Lilies_cropped.jpg)，皆標示為公有領域；經 [mixvlad/TarotCards](https://github.com/mixvlad/TarotCards/tree/1017b5b692d0466567d530cf627d2bafc848ca62) 取得，縮為寬 400 像素的 WebP。圖檔不在 MIT 授權範圍內。
- 測試：`node tarot/test.mjs`

## 文章（`/blog/`）

在 `_posts/` 新增一個 Markdown 檔，推上 `main` 後，GitHub Pages 會用內建的 Jekyll 產生文章頁並更新[文章列表](https://kylelin2000.github.io/divination/blog/)，通常幾分鐘內上線。

檔名是 `年-月-日-英文名稱.md`，英文名稱會成為網址，例如 `_posts/2026-12-28-moving-lines.md` 的網址是 `/blog/moving-lines/`。檔案開頭寫標題：

```markdown
---
title: "動爻怎麼看"
description: "列表和分享預覽顯示的簡介，可以省略，會改用第一段。"
tool: iching
---

第一段文字。

## 小標題
```

- 日期用台灣日期；寫未來的日期，文章不會顯示，到了那天也要再推送一次才會出現。
- repo 是公開的，還沒寫完的草稿和修改紀錄別人也看得到。
- `tool` 填工具的資料夾名稱（`astro-dice`、`iching`、`tarot`），文章會用該工具的顏色，結尾自動加上工具卡片；和工具無關的文章可以省略。名稱和卡片文字在 `_data/tools.yml`。
- 用 `> ` 開頭的一行會框起來當重點，一篇一句就好。
- 同一天發兩篇以上，在開頭加上時間，例如 `date: 2026-12-28 21:30 +0800`，列表才會依時間排序。時間不要寫成未來的。
- 文末會自動註明與 AI 共創；完全自己寫的文章，在開頭加上 `ai: false` 就不會顯示。
- 圖片放在 `images/`，寫成 `![圖片說明]({{ '/images/檔名.webp' | relative_url }})`。
- `http` 開頭的連結會自動開新分頁。
- 版型在 `_layouts/`，列表頁是 `blog.html`。文章不用版號。

## 隱私

- 不用註冊，也不需要輸入你的問題。
- 不使用 cookie，沒有廣告，也沒有追蹤工具。
- 占卜結果不會儲存或傳送，關掉頁面就消失。
- 網站放在 GitHub Pages，[GitHub 會因安全需要記錄訪客的 IP 位址](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages)。
- 貼給 AI 的內容，會依那家 AI 的隱私規定處理。

## 版號

每個工具各有版號，寫在該工具 `index.html` 最下方的「版本」那一行，用台灣日期：`2026.12.23`；同一天再次更新依序加 `-2`、`-3`。

- 使用者看得到或會影響結果的改動，都要更新該工具的版號；只改測試或 README 不用。
- 以推上 `main` 為準，一次推送只加一次。
- 推送前執行 `node check-version.mjs`，會和遠端 `main` 比對，指出忘了更新或寫錯的版號。

## 本機預覽

`python3 -m http.server 8000`，再打開 <http://localhost:8000>

授權：[MIT](LICENSE)
