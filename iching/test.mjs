// 執行：node iching/test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('index.html', import.meta.url), 'utf8');
const texts = readFileSync(new URL('texts.js', import.meta.url), 'utf8');
const logic = texts + html.match(/<script id="logic">([\s\S]*?)<\/script>/)[1];
const { HEXAGRAMS, YAO, toss, sum, divine, prompt } =
  new Function(logic + '; return { HEXAGRAMS, YAO, toss, sum, divine, prompt };')();

// 64 卦：陰陽組合與卦名都不重複，關鍵字都是三個兩字詞
assert.equal(HEXAGRAMS.length, 64);
assert.equal(new Set(HEXAGRAMS.map(h => h.bits)).size, 64);
assert.equal(new Set(HEXAGRAMS.map(h => h.name)).size, 64);
for (const h of HEXAGRAMS) {
  assert.match(h.bits, /^[01]{6}$/);
  assert.match(h.words, /^[^、]{2}、[^、]{2}、[^、]{2}$/, h.name);
}

// 通行本卦序兩兩一組：後卦是前卦上下顛倒；顛倒後不變的，則陰陽全反
for (let i = 0; i < 64; i += 2) {
  const a = HEXAGRAMS[i].bits, turned = [...a].reverse().join('');
  const pair = turned === a ? [...a].map(b => 1 - b).join('') : turned;
  assert.equal(HEXAGRAMS[i + 1].bits, pair, HEXAGRAMS[i].name);
}

// 卦辭與爻辭：每卦六爻，乾、坤多一條；爻題的九、六要和卦象的陰陽相符
HEXAGRAMS.forEach((h, i) => {
  assert.match(h.id[0], /^\d+$/);
  const titles = [...h.bits].map((b, k) => {
    const n = b === '1' ? '九' : '六';
    return k === 0 ? `初${n}` : k === 5 ? `上${n}` : n + '二三四五'[k - 1];
  });
  if (i < 2) titles.push(['用九', '用六'][i]);
  assert.deepEqual(h.lines.map(l => l[0].split('：')[0]), titles, h.name);
  for (const l of [h.judgment, ...h.lines]) {
    assert.equal(l.length, 2, h.name);
    for (const s of l) assert.match(s, /^[\u3400-\u9fff，。；：、？「」]+[。？]$/, h.name);
  }
});
assert.equal(new Set(HEXAGRAMS.map(h => h.id[0])).size, 64);

// 動爻爻辭；六爻全動時，乾、坤加上用九、用六
const moving = sums => divine(sums).moving.map(l => l[0].split('：')[0]).join('');
assert.equal(moving([7, 7, 9, 8, 8, 6]), '九三上六');
assert.equal(moving([7, 7, 7, 7, 7, 7]), '');
assert.equal(moving([9, 9, 9, 9, 9, 9]), '初九九二九三九四九五上九用九');
assert.equal(moving([6, 6, 6, 6, 6, 7]).includes('用'), false);
assert.equal(moving([9, 6, 9, 6, 9, 6]), '初九六二九三六四九五上六');

// 主要看哪幾條：0 到 6 個動爻，各取來源與爻題（卦辭則取開頭兩字）
const focus = sums => divine(sums).focus.items.map(([label, p]) => `${label} ${p[0].slice(0, 2)}`);
assert.deepEqual(focus([7, 7, 7, 8, 8, 8]), ['本卦地天泰・卦辭 小往']);
assert.deepEqual(focus([7, 7, 9, 8, 8, 8]), ['本卦地天泰・爻辭 九三']);
assert.deepEqual(focus([9, 7, 7, 8, 6, 8]), ['本卦地天泰・爻辭 六五', '本卦地天泰・爻辭 初九']);
assert.deepEqual(focus([9, 9, 9, 8, 8, 8]), ['本卦地天泰・卦辭 小往', '變卦坤為地・卦辭 元亨']);
assert.deepEqual(focus([9, 7, 9, 6, 8, 6]), ['變卦火水未濟・爻辭 九二', '變卦火水未濟・爻辭 六五']);
assert.deepEqual(focus([9, 9, 9, 6, 8, 6]), ['變卦火地晉・爻辭 六五']);
assert.deepEqual(focus([9, 9, 9, 6, 6, 6]), ['變卦天地否・卦辭 否之']);
assert.deepEqual(focus([9, 9, 9, 9, 9, 9]), ['本卦乾為天・爻辭 用九']);
assert.deepEqual(focus([6, 6, 6, 6, 6, 6]), ['本卦坤為地・爻辭 用六']);
// 說明裡點名的那一爻，就是排第一的那條
for (const s of [[9, 7, 7, 8, 6, 8], [9, 7, 9, 6, 8, 6], [9, 9, 9, 6, 8, 6]]) {
  const { why, items } = divine(s).focus;
  assert.ok(why.includes(items[0][1][0].slice(0, 2)), why);
}

// 可複製的文字
assert.equal(divine([7, 7, 9, 8, 8, 6]).text, '本卦地天泰，變卦山澤損，變爻九三、上六');
assert.equal(divine([7, 7, 7, 7, 7, 7]).text, '本卦乾為天，六爻皆靜，無變卦');

// 本卦與變卦（初爻在前）
const names = sums => { const { from, to } = divine(sums); return [from.name, to && to.name]; };
assert.deepEqual(names([7, 7, 9, 8, 8, 8]), ['地天泰', '地澤臨']);
assert.deepEqual(names([7, 8, 8, 8, 7, 8]), ['水雷屯', null]);
assert.deepEqual(names([7, 7, 7, 7, 7, 7]), ['乾為天', null]);
assert.deepEqual(names([6, 6, 6, 6, 6, 6]), ['坤為地', '乾為天']);
assert.deepEqual(names([9, 6, 9, 6, 9, 6]), ['水火既濟', '火水未濟']);

// 擲 8 萬次：老陰、少陽、少陰、老陽為 1:3:3:1，容許超過 4 個標準差
const count = { 6: 0, 7: 0, 8: 0, 9: 0 };
for (let n = 0; n < 80000; n++) count[sum(toss())]++;
console.log(Object.entries(count).map(([n, c]) => `${YAO[n].name} ${c}`).join('  '));
for (const [n, expected, slack] of [[6, 10000, 450], [7, 30000, 650], [8, 30000, 650], [9, 10000, 450]])
  assert.ok(Math.abs(count[n] - expected) <= slack, '分布異常');
// 給 AI 的文字：卦、主要看的爻辭原文，最後留給使用者寫問題
const ai = prompt(divine([7, 7, 9, 8, 8, 8]));
assert.match(ai, /\n\n本卦地天泰，變卦地澤臨，變爻九三\n主要看的部分（依朱熹《易學啟蒙》），一個動爻：看本卦九三的爻辭\n本卦地天泰・爻辭「九三：[^」]+」\n\n請用兩三句話/);
assert.ok(ai.endsWith('\n\n我的問題：\n目前的情況：'));
console.log('全部通過');
