// 執行：node iching/test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('index.html', import.meta.url), 'utf8');
const logic = html.match(/<script id="logic">([\s\S]*?)<\/script>/)[1];
const { HEXAGRAMS, YAO, toss, sum, divine } =
  new Function(logic + '; return { HEXAGRAMS, YAO, toss, sum, divine };')();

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
console.log('全部通過');
