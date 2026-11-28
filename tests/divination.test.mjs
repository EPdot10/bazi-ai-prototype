import assert from 'node:assert/strict';
import test from 'node:test';
import { liuRenSteps } from '../lib/xiaoliuren.ts';
import { branchRelations, taiSui, yearGanZhi } from '../lib/zodiac.ts';

test('xiao liu ren: 三月初五辰时 lands on 小吉', () => {
  const r = liuRenSteps(3, 5, '辰');
  assert.deepEqual(r.steps.map((s) => s.palace), ['速喜', '大安', '小吉']);
});

test('xiao liu ren: 八月十七辰时 lands on 赤口', () => {
  const r = liuRenSteps(8, 17, '辰');
  assert.deepEqual(r.steps.map((s) => s.palace), ['留连', '空亡', '赤口']);
});

test('zodiac relations', () => {
  assert.equal(yearGanZhi(2026), '丙午');
  assert.equal(yearGanZhi(2027), '丁未');
  assert.deepEqual(branchRelations('子', '午'), ['chong']);
  assert.deepEqual(branchRelations('子', '丑'), ['liuhe']);
  assert.ok(branchRelations('寅', '巳').includes('xing'));
  assert.ok(branchRelations('寅', '巳').includes('hai'));
  assert.deepEqual(taiSui('子', '午'), ['chong']);
  assert.deepEqual(taiSui('午', '午'), ['zhi', 'xing']);
  assert.deepEqual(taiSui('戌', '午'), ['he']);
});
