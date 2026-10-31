// exponent.js —— 第3层 · 指数：步履维艰（U3-1~U3-16、指数重置、软上限）
import { d, ONE, ZERO } from '../core/bignum.js'
import { registerMany, owned } from '../core/registry.js'
import { addContributor } from '../core/derived.js'
import { registerReset, previewExp, previewMult, effectiveResetGain, addExpGainModifier } from '../core/resets.js'
import { addTab } from '../ui/tabs.js'
import { mountBuyables } from '../ui/purchasable.js'
import { el } from '../ui/dom.js'
import { emit, EVT } from '../core/events.js'
import { PRIMES } from '../core/constants.js'
import { resetApples } from './apples.js'
import { resetNt1 } from './research/nt1.js'
import { mountQol } from './qol.js'
import { addPostTick } from '../core/engine.js'
import { fmt } from '../core/format.js'

export const U3 = [
  { id: 'U3-1', title: 'U3-1', desc: '乘法能量获取数量 ×10 后再整体变为 1.1 次方。', curr: () => 'ee', cost: () => d(1), max: () => 1 },
  { id: 'U3-2', title: 'U3-2', desc: '后继 / 加法运算指数 +0.25。', curr: () => 'ee', cost: () => d(1), max: () => 1 },
  { id: 'U3-3', title: 'U3-3', desc: '因数能量获取指数 +0.04 每级。', curr: () => 'ee', cost: (s, b) => d(2).mul(d(10).pow(b)), geo: { base: 2, rate: 10 }, max: () => 1000 },
  { id: 'U3-4', title: 'U3-4', desc: '解锁棋盘；基于本次指数重置中经过的时间t（秒），指数能量获取×(1+t/10)。', curr: () => 'ee', cost: () => d(150), max: () => 1, onBuy: (s) => { s.unlock.board = true } },
  { id: 'U3-5', title: 'U3-5', desc: '数值获取数量变为原来的 1.3 次方。', curr: () => 'ee', cost: () => d(1), max: () => 1 },
  { id: 'U3-6', title: 'U3-6', desc: '加法能量获取数量变为原来的 1.2 次方。', curr: () => 'ee', cost: () => d(1), max: () => 1 },
  { id: 'U3-7', title: 'U3-7', desc: '数值获取指数 +0.03 每级。', curr: () => 'ee', cost: (s, b) => d(3).mul(d(10).pow(b)), geo: { base: 3, rate: 10 }, max: () => 1000 },
  { id: 'U3-8', title: 'U3-8', desc: '解锁对数运算。', curr: () => 'ee', cost: () => d('1e6'), max: () => 1, onBuy: (s) => { s.unlock.log = true } },
  { id: 'U3-9', title: 'U3-9', desc: '每秒获得 1% 重置时能获得的乘法能量。', curr: () => 'ee', cost: () => d(100), max: () => 1 },
  { id: 'U3-10', title: 'U3-10', desc: '改进指数能量获取公式：log2(x)^0.5/32 → log2(x)^0.6/16。', curr: () => 'ee', cost: () => d(10000), max: () => 1 },
  { id: 'U3-11', title: 'U3-11', desc: '加法能量获取指数 +0.02 每级。', curr: () => 'ee', cost: (s, b) => d(5).mul(d(10).pow(b)), geo: { base: 5, rate: 10 }, max: () => 1000 },
  { id: 'U3-12', title: 'U3-12', desc: '解锁对数膨胀。', curr: () => 'ee', cost: () => d('1e15'), max: () => 1, onBuy: (s) => { s.unlock.dilation = true } },
  { id: 'U3-13', title: 'U3-13', desc: '因数能量增加加法和乘法能量获取，只是效果倍率降低。', curr: () => 'ee', cost: () => d('2.5e9'), max: () => 1 },
  { id: 'U3-14', title: 'U3-14', desc: '再次改进指数能量获取公式：→ log2(x)^0.75。', curr: () => 'ee', cost: () => d('1e11'), max: () => 1 },
  { id: 'U3-15', title: 'U3-15', desc: '乘法能量获取指数 +0.01 每级。', curr: () => 'ee', cost: (s, b) => d(7).mul(d(10).pow(b)), geo: { base: 7, rate: 10 }, max: () => 1000 },
  {
    id: 'U3-16', bold: true, title: 'U3-16',
    desc: '<b>解锁奇点生成器。</b>',
    curr: () => 'ee', cost: () => d('1e2466'), max: () => 1,
    onBuy: (s) => { s.unlock.singularity = true; emit(EVT.TOAST, { text: '“???”出现了……' }) }
  }
]
registerMany(U3)

// ---- 指数层乘区 ----
addContributor((der, s) => {
  if (!s.unlock.expUp) return
  // U3-1：乘法能量获取数量 ×10 后再整体 ^1.1：最终量 = (gain×10)^1.1
  if (owned(s, 'U3-1') > 0) {
    der.comp.mePow = der.comp.mePow.mul(1.1)
    der.comp.meMult = der.comp.meMult.mul(10)
  }
  // U3-2：后继模式下运算指数 1→1.25（加法模式的 +0.25 见 addition.computeAddExp）
  if (owned(s, 'U3-2') > 0 && !der.comp.addMode) der.comp.numPow = der.comp.numPow.mul(1.25)
  // U3-5：数值获取数量变为原来的 2 次方（最终速率 ^2）
  if (owned(s, 'U3-5') > 0) der.comp.numPow = der.comp.numPow.mul(1.3)
  // U3-6：加法能量获取数量变为原来的 1.4 次方
  if (owned(s, 'U3-6') > 0) der.comp.aePow = der.comp.aePow.mul(1.2)
  // U3-7~15：可重复购买升级的获取指数，U3-3见primes.js
  if (owned(s, 'U3-7') > 0) der.comp.numPow = der.comp.numPow.mul(d(1).add(d(0.03).mul(owned(s, 'U3-7'))))
  if (owned(s, 'U3-11') > 0) der.comp.aePow = der.comp.aePow.mul(d(1).add(d(0.02).mul(owned(s, 'U3-11'))))
  if (owned(s, 'U3-15') > 0) der.comp.mePow = der.comp.mePow.mul(d(1).add(d(0.01).mul(owned(s, 'U3-15'))))
  // 首次指数重置战利品：数值获取 ^1.03
  if (s.unlock.firstExpTrophy) der.comp.numPow = der.comp.numPow.mul(1.03)
  // 累计指数能量：^min(1+0.001x,2)
  der.comp.numPow = der.comp.numPow.mul(d(1).add(s.res.total.ee.mul(0.001).min(1)))
}, 60)

// U3-4：指数能量获取 ×(1+t/10)，t=本次指数重置经过的秒数
addExpGainModifier((s) => {
  if (owned(s, 'U3-4') === 0) return 1
  const start = s.stats.expCycleStart || (Date.now() / 1000)
  const t = Math.max(0, Date.now() / 1000 - start)
  return d(1).add(d(t).div(10))
})

// 被动乘法能量 U3-9（对数膨胀中禁用）；与乘法重置同一公式，按重置收益的百分比每秒产出
addContributor((der, s) => {
  if (owned(s, 'U3-9') > 0 && !s.dil.active) {
    const frac = s.dil.ms['M-LD-4'] ? 1 : 0.01
    der.comp.mePassive += frac
  }
}, 72)

// ---- 指数重置 ----
const U2_SINGLE = ['U2-1', 'U2-2', 'U2-4', 'U2-5', 'U2-6', 'U2-8', 'U2-9', 'U2-10', 'U2-12']
const U2_ROW1_SINGLE = ['U2-1', 'U2-2', 'U2-4']
const U1_SINGLE = ['U1-1', 'U1-2', 'U1-4', 'U1-5', 'U1-6']
const U0_ALL = ['U0-1', 'U0-2', 'U0-3', 'U0-4']
const U1_ALL = ['U1-1', 'U1-2', 'U1-3', 'U1-4', 'U1-5', 'U1-6', 'U1-7', 'U1-8']

registerReset('exp', (s, der) => {
  const rawGain = previewExp(s)
  if (rawGain.lt(1)) return
  const gain = effectiveResetGain(s, der, 'exp')
  s.res.ee = d(s.res.ee).add(gain)
  s.res.total.ee = d(s.res.total.ee).add(gain)
  s.qol.points += 3
  s.stats.reset.exp++
  s.stats.expAt.push(Date.now() / 1000)
  s.stats.expCycleStart = Date.now() / 1000 // 开启新的指数重置周期（U3-4 的 t 归零）
  if (!s.unlock.expUp) {
    s.unlock.expUp = true
    s.unlock.firstExpTrophy = true
    emit(EVT.TOAST, { text: '首次指数重置战利品：数值获取 ^1.03，U2-1 可选择两个升级！' })
  }

  // ---- 保留集合 ----
  const keepU0 = new Set(['U0-4'])
  const keepU1 = new Set(['U1-8'])
  const keepU2 = new Set(['U2-12'])
  const u03Floor = []; const u13Keep = []; const u17Keep = []
  const keepNT = new Set()

  if (s.up['Uqol11']) keepU0.add('U0-1'), keepU0.add('U0-2')
  if (s.up['Uqol12']) u03Floor.push(10)
  // Uqol14/24/34/44 不再保留 NT1-B：它们已改为这些购买项的自动最大购买
  if (s.up['Uqol21']) U1_SINGLE.forEach((id) => keepU1.add(id))
  if (s.up['Uqol22']) u13Keep.push(10)
  if (s.up['Uqol31']) U2_ROW1_SINGLE.forEach((id) => keepU2.add(id))
  if (s.up['Uqol41']) keepU2.add('U2-9')
  if (s.up['Uqol42']) {
    u03Floor.push(50 + (s.up['U1-3'] || 0))
    u13Keep.push(s.up['U1-3'] || 0)
    u17Keep.push(s.up['U1-7'] || 0)
  }
  if (s.up['Uqol51']) U2_SINGLE.forEach((id) => keepU2.add(id))
  if (s.up['Uqol54']) ['NT1-U1', 'NT1-U2', 'NT1-U3', 'NT1-U4'].forEach((id) => keepNT.add(id))

  // 资源清零
  s.res.number = ONE
  s.res.ae = ZERO
  s.res.me = ZERO
  s.res.run.number = ONE
  s.res.run.ae = ZERO
  s.res.run.me = ZERO

  // 升级
  for (const id of U0_ALL) s.up[id] = keepU0.has(id) ? Math.max(s.up[id] || 0, 1) : 0
  if (u03Floor.length) s.up['U0-3'] = Math.max(s.up['U0-3'] || 0, ...u03Floor)
  for (const id of U1_ALL) {
    s.up[id] = keepU1.has(id) ? Math.max(s.up[id] || 0, 1) : 0
  }
  if (u13Keep.length) s.up['U1-3'] = Math.max(s.up['U1-3'] || 0, ...u13Keep)
  if (u17Keep.length) s.up['U1-7'] = Math.max(s.up['U1-7'] || 0, ...u17Keep)
  const U2_ALL = ['U2-1', 'U2-2', 'U2-3', 'U2-4', 'U2-5', 'U2-6', 'U2-7', 'U2-8', 'U2-9', 'U2-10', 'U2-11', 'U2-12']
  for (const id of U2_ALL) {
    if (id === 'U2-11' && s.up['Uqol55']) { s.up[id] = Math.max(s.up[id] || 0, 100); continue }
    s.up[id] = keepU2.has(id) ? Math.max(s.up[id] || 0, 1) : 0
  }

  // Uqol21：乘法重置与指数重置都保留苹果选项卡的全部内容（卡片、等式、购买的苹果卡）
  if (!s.up['Uqol21']) resetApples(s)
  // 质因数
  for (const p of PRIMES) s.up[`p${p}`] = 0
  if (!s.up['Uqol45']) s.primes.sec = ZERO
  // 数论研究1
  resetNt1(s, keepNT)
  // 挑战纪录
  const keepRec = [!!s.up['Uqol13'], !!s.up['Uqol23'], !!s.up['Uqol33']]
  for (let i = 0; i < 3; i++) if (!keepRec[i] && !s.up['Uqol53']) s.ch.record[i] = ZERO
  if (!s.up['Uqol43']) s.ch.record[3] = ZERO
  // Uqol43/Uqol53 的纪录由下方 postTick 实时维护，无需在重置时写入
  s.stats.buyCountInCh3 = 0
})

// Uqol43：挑战4纪录实时 = 当前乘法能量 ^(1/64)
// Uqol53：挑战1/2/3纪录实时 = 当前拥有数值
addPostTick((s) => {
  if (s.up['Uqol43']) s.ch.record[3] = d(s.res.me).pow(1 / 64)
  if (s.up['Uqol53']) {
    const n = d(s.res.number)
    s.ch.record[0] = n
    s.ch.record[1] = n
    s.ch.record[2] = n
  }
})

// 选项卡
addTab({
  id: 'g3', title: '指数', order: 4,
  show: (s) => s.unlock.exp,
  mount: () => () => {}
})
addTab({
  id: 'U3', title: '指数升级', parent: 'g3', order: 0,
  show: (s) => s.unlock.exp,
  mount(root) {
    root.insertAdjacentHTML('beforeend',
      '<h2>第3层 · 指数：步履维艰</h2><div class="tab-quote">人类最大的缺陷就在于我们能理解原子弹爆炸的巨大威力，却无法理解指数。——卡尔·萨根</div>')
    const info = el('div', '', '')
    root.appendChild(info)
    const updateU3 = mountBuyables(root, U3, { cols: 4 })
    // 生活质量升级合并在指数升级下方
    const qol = mountQol(root)
    return (s, der) => {
      const eeTotal = d(s.res.total.ee)
      const eePow = d(1).add(eeTotal.mul(0.001).min(1))
      const trophy = s.unlock.firstExpTrophy ? 1.03 : 1
      info.innerHTML = `指数能量：${fmt(s.res.ee)}（累计 ${fmt(eeTotal)}）| `
        + `生活质量点：${s.qol.points}（每次指数重置获得 3 点）<br/>`
        + `累计指数能量使数值获取 ^${fmt(eePow)}（=1+min(1+0.001×累计指数能量,2)）`
        + (s.unlock.firstExpTrophy ? `，首次指数重置战利品再使数值获取^${fmt(trophy)}` : '')
      updateU3(s, der)
      qol.update(s, der)
    }
  }
})
