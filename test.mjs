// 執行：node test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('index.html', import.meta.url), 'utf8');
const logic = html.match(/<script id="logic">([\s\S]*?)<\/script>/)[1];
const { DICE, FACES, roll, facing, rot, angles, mul, transpose } =
  new Function(logic + '; return { DICE, FACES, roll, facing, rot, angles, mul, transpose };')();

// 36 個項目：名稱與順序
const expected = {
  行星: '太陽、月亮、水星、金星、火星、木星、土星、天王星、海王星、冥王星、北交點、南交點',
  星座: '牡羊座、金牛座、雙子座、巨蟹座、獅子座、處女座、天秤座、天蠍座、射手座、摩羯座、水瓶座、雙魚座',
  宮位: '1宮、2宮、3宮、4宮、5宮、6宮、7宮、8宮、9宮、10宮、11宮、12宮',
};
assert.deepEqual(Object.fromEntries(DICE.map(d => [d.label, d.faces.map(f => f[0]).join('、')])), expected);
const paths = DICE.slice(0, 2).flatMap(d => d.faces.map(f => f[1]));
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
console.log('全部通過');
