// 執行：node tarot/test.mjs
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const read = name => readFileSync(new URL(name, import.meta.url), 'utf8');
const logic = read('cards.js') + read('index.html').match(/<script id="logic">([\s\S]*?)<\/script>/)[1];
const { CARDS, SPREADS, below, draw, summary } =
  new Function(logic + '; return { CARDS, SPREADS, below, draw, summary };')();

// 78 張，順序要和圖檔編號一致：大牌 22 張，再來四個花色各 14 張
const RANKS = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '侍者', '騎士', '王后', '國王'];
const MAJOR = '愚者 魔術師 女祭司 皇后 皇帝 教皇 戀人 戰車 力量 隱者 命運之輪 正義 吊人 死神 節制 惡魔 高塔 星星 月亮 太陽 審判 世界'.split(' ');
assert.deepEqual(CARDS.map(c => c.name),
  [...MAJOR, ...['權杖', '聖杯', '寶劍', '錢幣'].flatMap(suit => RANKS.map(rank => suit + rank))]);

// 牌義：關鍵字是三個不重複的兩字詞，說明是一句完整的話
for (const c of CARDS) for (const side of [c.upright, c.reversed]) {
  assert.match(side.words, /^[\u4e00-\u9fff]{2}(、[\u4e00-\u9fff]{2}){2}$/, c.name);
  assert.equal(new Set(side.words.split('、')).size, 3, c.name);
  assert.match(side.text, /^[\u4e00-\u9fff，、；]+。$/, c.name);
}
assert.equal(new Set(CARDS.flatMap(c => [c.upright.text, c.reversed.text])).size, 156);

// 圖檔：78 張牌面加牌背，不多不少，而且都是 WebP
const files = readdirSync(new URL('cards/', import.meta.url)).sort();
assert.deepEqual(files, [...CARDS.map(c => c.image.slice(6)), 'back.webp'].sort());
for (const f of files) assert.equal(readFileSync(new URL(`cards/${f}`, import.meta.url)).toString('latin1', 8, 12), 'WEBP', f);

// 亂數不超出範圍，邊界都抽得到
for (const n of [1, 2, 76, 78]) {
  const seen = new Set(Array.from({ length: 20000 }, () => below(n)));
  assert.deepEqual([seen.size, Math.min(...seen), Math.max(...seen)], [n, 0, n - 1]);
}

// 可複製的文字
const find = name => CARDS.find(c => c.name === name);
const fixed = (place, name, way) => ({ place, card: find(name), title: `${name}（${way}）` });
assert.equal(summary([fixed('', '星星', '正位')]), '星星（正位）');
assert.equal(summary([fixed('現況', '聖杯三', '正位'), fixed('阻礙', '寶劍七', '逆位'), fixed('建議', '星星', '正位')]),
  '現況：聖杯三（正位），阻礙：寶劍七（逆位），建議：星星（正位）');

// 抽牌：張數與位置依牌陣，同一次不重複，牌義與正逆位相符
assert.equal(draw('1').length, 1);
const ROUNDS = 78000, count = [0, 1, 2].map(() => new Map(CARDS.map(c => [c, 0])));
let reversed = 0;
for (let n = 0; n < ROUNDS; n++) {
  const hand = draw('3');
  if (new Set(hand.map(h => h.card)).size !== 3) assert.fail('抽到重複的牌');
  hand.forEach((h, i) => {
    count[i].set(h.card, count[i].get(h.card) + 1);
    reversed += h.reversed;
    if (h.place !== SPREADS[3][i] || h.text !== h.card[h.reversed ? 'reversed' : 'upright'].text
      || h.title !== `${h.card.name}（${h.reversed ? '逆位' : '正位'}）`) assert.fail('牌義或位置不符');
  });
}
// 每個位置每張牌期望 1000 次，容許約 6 個標準差；逆位期望一半
const all = count.flatMap(m => [...m.values()]);
console.log(`每張牌 ${Math.min(...all)}–${Math.max(...all)} 次（期望 1000）  逆位 ${(reversed / ROUNDS / 3 * 100).toFixed(2)}%`);
for (const n of all) assert.ok(Math.abs(n - 1000) <= 190, '分布異常');
assert.ok(Math.abs(reversed - ROUNDS * 1.5) <= 1500, '正逆位分布異常');
console.log('全部通過');
