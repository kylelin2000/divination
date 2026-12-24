// 執行：node test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('index.html', import.meta.url), 'utf8');
const logic = html.match(/<script id="logic">([\s\S]*?)<\/script>/)[1];
const { DICE, FACES, roll, facing, rot, angles, mul, transpose, prompt } =
  new Function(logic + '; return { DICE, FACES, roll, facing, rot, angles, mul, transpose, prompt };')();

// 36 個項目：名稱與順序
const expected = {
  行星: '太陽、月亮、水星、金星、火星、木星、土星、天王星、海王星、冥王星、北交點、南交點',
  星座: '牡羊座、金牛座、雙子座、巨蟹座、獅子座、處女座、天秤座、天蠍座、射手座、摩羯座、水瓶座、雙魚座',
  宮位: '1宮、2宮、3宮、4宮、5宮、6宮、7宮、8宮、9宮、10宮、11宮、12宮',
};
assert.deepEqual(Object.fromEntries(DICE.map(d => [d.label, d.faces.map(f => f[0]).join('、')])), expected);
const keywords = {
  行星: `太陽 自我、目標、活力
月亮 情緒、需求、安全
水星 思考、溝通、資訊
金星 愛情、和諧、價值
火星 行動、競爭、衝突
木星 擴張、幸運、信念
土星 責任、限制、時間
天王星 突破、自由、意外
海王星 夢想、直覺、迷惘
冥王星 轉化、權力、重生
北交點 成長、方向、陌生
南交點 習慣、過去、熟悉`,
  星座: `牡羊座 主動、勇敢、衝動
金牛座 穩定、務實、固執
雙子座 靈活、好奇、多變
巨蟹座 照顧、敏感、依戀
獅子座 自信、慷慨、驕傲
處女座 細心、分析、挑剔
天秤座 平衡、合作、猶豫
天蠍座 深刻、強烈、執著
射手座 樂觀、冒險、直率
摩羯座 自律、進取、嚴苛
水瓶座 創新、獨立、疏離
雙魚座 同理、想像、逃避`,
  宮位: `1宮 自己、外表、開始
2宮 金錢、財物、價值觀
3宮 溝通、學習、手足
4宮 家庭、住所、根源
5宮 戀愛、創作、子女
6宮 工作、健康、日常
7宮 伴侶、合作、對手
8宮 共財、親密、轉化
9宮 遠行、信仰、進修
10宮 事業、名聲、地位
11宮 朋友、社群、願望
12宮 獨處、潛意識、隱藏`,
};
assert.deepEqual(Object.fromEntries(DICE.map(d => [d.label, d.faces.map(f => `${f[0]} ${f[1]}`).join('\n')])), keywords);
const paths = DICE.slice(0, 2).flatMap(d => d.faces.map(f => f[2]));
assert.ok(paths.every(Boolean));
assert.equal(new Set(paths).size, 24);

// 幾何：12 面都不同，且從任一面都能連續轉到任一面
const near = (a, b) => a.flat().every((n, i) => Math.abs(n - b.flat()[i]) < 1e-6);
assert.equal(new Set(FACES.map(m => transpose(m)[2].map(n => n.toFixed(3)).join())).size, 12);
for (let i = 0; i < 12; i++) {
  assert.ok(near(mul(facing(i), FACES[i]), [[1, 0, 0], [0, 1, 0], [0, 0, 1]]));
  for (let j = 0; j < 12; j++) {
    const delta = mul(facing(i), transpose(facing(j)));
    assert.ok(near(mul(rot(...angles(delta)), facing(j)), facing(i)), `${i} -> ${j}`);
  }
}

// 每顆骰子擲 12 萬次。標準差約 96，容許 ±400（超過 4 個標準差）
for (const die of DICE) {
  const count = Array(12).fill(0);
  for (let n = 0; n < 120000; n++) count[roll()]++;
  console.log(die.label, die.faces.map((f, i) => `${f[0]} ${count[i]}`).join('  '));
  assert.ok(count.every(c => Math.abs(c - 10000) <= 400), '分布異常');
}
// 給 AI 的文字：三顆骰子各一行，最後留給使用者寫問題
assert.match(prompt([0, 1, 11]), /\n\n行星（什麼力量）：太陽，自我、目標、活力\n星座（什麼方式）：金牛座，穩定、務實、固執\n宮位（什麼領域）：12宮，獨處、潛意識、隱藏\n\n請以/);
assert.ok(prompt([0, 1, 11]).endsWith('\n\n我的問題：\n目前的情況：'));
console.log('全部通過');
