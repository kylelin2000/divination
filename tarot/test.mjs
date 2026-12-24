// 執行：node tarot/test.mjs
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const read = name => readFileSync(new URL(name, import.meta.url), 'utf8');
const logic = read('cards.js') + read('learn.js') + read('index.html').match(/<script id="logic">([\s\S]*?)<\/script>/)[1];
const { CARDS, SPREADS, SUITS, RANKS, PLACES, LOOKS, below, draw, summary, explain, steps, ask, together, prompt, PLANETS, SIGNS, SUIT_ELEMENT, STAR_OF, STAR_GROUPS, astrology } =
  new Function(logic + '; return { CARDS, SPREADS, SUITS, RANKS, PLACES, LOOKS, below, draw, summary, explain, steps, ask, together, prompt, PLANETS, SIGNS, SUIT_ELEMENT, STAR_OF, STAR_GROUPS, astrology };')();

// 78 張，順序要和圖檔編號一致：大牌 22 張，再來四個花色各 14 張
const NUMBERS = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '侍者', '騎士', '王后', '國王'];
const MAJOR = '愚者 魔術師 女祭司 皇后 皇帝 教皇 戀人 戰車 力量 隱者 命運之輪 正義 吊人 死神 節制 惡魔 高塔 星星 月亮 太陽 審判 世界'.split(' ');
assert.deepEqual(CARDS.map(c => c.name),
  [...MAJOR, ...['權杖', '聖杯', '寶劍', '錢幣'].flatMap(suit => NUMBERS.map(rank => suit + rank))]);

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

// 解說：每張牌都有畫面線索與連結，畫面裡要提到該花色的東西，避免行序錯位；花色、數字、位置都有對應的說明
assert.equal(LOOKS.split('\n').filter(Boolean).length, 78);
for (const c of CARDS) for (const s of [c.look, c.why]) assert.match(s, /^[\u4e00-\u9fff，、；。]+。$/, c.name);
assert.equal(new Set(CARDS.map(c => c.look)).size, 78);
assert.deepEqual(Object.keys(RANKS), NUMBERS);
assert.deepEqual(CARDS.slice(22).map(c => c.suit + c.rank), CARDS.slice(22).map(c => c.name));
CARDS.slice(22).forEach(c => assert.ok(SUITS[c.suit] && RANKS[c.rank], c.name));
const ITEM = { 權杖: /權杖|木棒/, 聖杯: /杯/, 寶劍: /劍/, 錢幣: /錢幣|拱門/ };
for (const c of CARDS.slice(22)) assert.match(c.look, ITEM[c.suit], c.name);
for (const place of Object.values(SPREADS).flat()) assert.equal(PLACES[place].ask.split('…').length, 2);
assert.equal(explain(find('錢幣二'))[1][1].startsWith('錢幣談工作、金錢、身體與日常；「二」是兩者之間的平衡與選擇。'), true);
assert.equal(explain(find('星星'))[1][1].startsWith('大牌第 17 號，'), true);
const pick = (name, place, reversed = false) => ({ place, reversed, card: find(name), ...find(name)[reversed ? 'reversed' : 'upright'] });
assert.deepEqual(steps(pick('星星', '建議', true)).map(s => s[0]), ['看圖', '拆結構', '看正逆位', '放回問題']);
assert.match(steps(pick('星星', '建議', true))[2][1], /^正位是「希望、療癒、信心」。逆位是同一股力量/);
assert.equal(ask(pick('錢幣二', '現況', true)), '你現在的處境裡，哪裡看得到「失衡、忙亂、透支」？');

// 占星對應：小牌二到十從牡羊座開始，行星照火星、太陽、金星、水星、月亮、土星、木星循環，花色跟著元素走
const CYCLE = '火星 太陽 金星 水星 月亮 土星 木星'.split(' '), bySuit = Object.keys(SUIT_ELEMENT);
for (let i = 0; i < 36; i++) {
  const sign = Math.floor(i / 3), { planet, sign: got } = astrology(find(bySuit[sign % 4] + NUMBERS[1 + i % 9]));
  assert.deepEqual([planet, got], [CYCLE[i % 7], Object.keys(SIGNS)[sign]]);
}
assert.deepEqual(CARDS.slice(0, 22).map(c => STAR_OF[c.name].stars.join()),
  '風 水星 月亮 金星 牡羊座 金牛座 雙子座 巨蟹座 獅子座 處女座 木星 天秤座 水 天蠍座 射手座 摩羯座 火星 水瓶座 雙魚座 太陽 火 土星'.split(' '));
assert.deepEqual(Object.entries(STAR_OF).filter(([, s]) => s.modern).map(([n, s]) => n + s.modern), ['愚者天王星', '吊人海王星', '審判冥王星']);
assert.equal(Object.keys(STAR_OF).length, 58);
for (const c of CARDS) assert.match(astrology(c).why, /^[\u4e00-\u9fff，、；。「」]+。$/, c.name);
assert.equal(astrology(find('權杖六')).title, '木星在獅子座');
assert.equal(astrology(find('權杖六')).words, '木星是擴張、幸運、信念；獅子座是自信、慷慨、驕傲。');
assert.equal(astrology(find('聖杯王后')).why, '聖杯屬水，巨蟹座、天蠍座、雙魚座都在這個花色裡。人物牌對應哪個星座，各家說法不同，這裡只看元素。');
// 依星座排列：每張牌剛好出現一次，每個星座四張，獅子座照段落排
assert.equal(new Set(STAR_GROUPS.flatMap(g => g[2])).size, 78);
assert.deepEqual(STAR_GROUPS.map(g => g[2].length), [...Array(12).fill(4), 7, 6, 5, 6, 6]);
assert.deepEqual(STAR_GROUPS[4][2].map(c => c.name), ['力量', '權杖五', '權杖六', '權杖七']);
// 關鍵字和占星骰子一致
const dice = read('../astro-dice/index.html');
for (const [name, words] of Object.entries({ ...PLANETS, ...SIGNS })) assert.ok(dice.includes(`['${name}', '${words}'`), name);

// 三張一起看：每種提示各一例，取冒號前面
const seen3 = (...cards) => together(cards.map(([n, r]) => pick(n, '現況', r))).map(s => s.split('：')[0]);
assert.deepEqual(seen3(['愚者'], ['星星'], ['世界']), ['三張都是大牌', '三張都是正位']);
assert.deepEqual(seen3(['愚者'], ['星星', true], ['聖杯一']), ['有兩張大牌，「愚者」、「星星」', '只有「星星」是逆位']);
assert.deepEqual(seen3(['聖杯三', true], ['聖杯五', true], ['星星']), ['只有「星星」是大牌', '兩張聖杯', '有兩張逆位，「聖杯三」、「聖杯五」']);
assert.deepEqual(seen3(['聖杯三', true], ['寶劍三', true], ['錢幣三', true]), ['沒有大牌', '三張「三」', '三張都是逆位']);
assert.deepEqual(seen3(['權杖王后'], ['寶劍王后'], ['權杖二']), ['沒有大牌', '兩張權杖', '兩張人物牌，「權杖王后」、「寶劍王后」', '三張都是正位']);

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
// 給 AI 的文字：一張牌一行附關鍵字，最後留給使用者寫問題和情況
const drawn = (place, name, way) => ({ ...pick(name, place, way === '逆位'), ...fixed(place, name, way) });
assert.match(prompt([drawn('現況', '惡魔', '逆位'), drawn('阻礙', '錢幣騎士', '逆位'), drawn('建議', '星星', '正位')]),
  /抽了三張牌，.+\n\n現況：惡魔（逆位），鬆綁、覺察、掙脫\n阻礙：錢幣騎士（逆位），停滯、死板、懶散\n建議：星星（正位），希望、療癒、信心\n\n請以.+每張牌用兩三句話/);
assert.match(prompt([drawn('', '星星', '正位')]), /抽了一張牌，.+\n\n星星（正位），希望、療癒、信心\n\n請以.+用一小段話說明這張牌，[^]+\n\n我的問題：\n目前的情況：$/);
console.log('全部通過');
