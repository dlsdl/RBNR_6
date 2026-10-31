// addition.js —— 第1层 · 加法：嗜数成癖（U1-1~U1-8、加法运算、加法重置）
import { d, ONE } from '../core/bignum.js'
import { registerMany, owned } from '../core/registry.js'
import { addContributor } from '../core/derived.js'
import { registerReset, previewAdd, rawResetGain, effectiveResetGain } from '../core/resets.js'
import { addTab } from '../ui/tabs.js'
import { mountBuyables } from '../ui/purchasable.js'
import { el } from '../ui/dom.js'
import { activateApples } from './apples.js'
import { emit, EVT } from '../core/events.js'

export const APPLE_BONUS = 0.03

export const U1 = [
  {
    id: 'U1-1', layer: 1, row: 1, col: 1,
    title: 'U1-1',
    desc: 'U1 系列升级购买数量同样作用于 U0-2 的效果（倍率：U<sub>0</sub>+U<sub>1</sub>+1）。',
    curr: () => 'ae',
    cost: () => d(1),
    max: () => 1
  },
  {
    id: 'U1-2', layer: 1, row: 1, col: 2,
    title: 'U1-2',
    desc: '数值的生成速度提高到原来的 4 倍。',
    curr: () => 'ae',
    cost: () => d(5),
    max: () => 1
  },
  {
    id: 'U1-3', layer: 1, row: 1, col: 3,
    title: 'U1-3',
    desc: 'U0-3 的最多购买次数增加 1 次。',
    curr: () => 'ae',
    cost: (s) => s.u21.choices.includes('U1-3') ? d(1) : d(25),
    max: (s) => (s.dil.active && s.dil.asc['u1-4']) ? 1000 : 50
  },
  {
    id: 'U1-4', layer: 1, row: 1, col: 4,
    title: 'U1-4',
    desc: (s, der) => {
      const e = computeAddExp(s, der || { comp: { addExpExtra: 0 } })
      return `后继运算被升级为加法运算（每秒生成 floor(加法能量^${Number(e.toFixed(3))}+1) 数值），并解锁苹果。`
    },
    curr: () => 'ae',
    cost: (s) => s.u21.choices.includes('U1-4') ? d(1) : d(125),
    max: () => 1,
    onBuy: (s) => activateApples(s)
  },
  {
    id: 'U1-5', layer: 1, row: 2, col: 1,
    title: 'U1-5',
    desc: '在每次加法重置后保留 U0-1 / U0-2 / U0-4 升级。',
    curr: () => 'ae',
    cost: (s) => s.u21.choices.includes('U1-5') ? d(1) : d(625),
    max: () => 1
  },
  {
    id: 'U1-6', layer: 1, row: 2, col: 2,
    title: 'U1-6',
    desc: '每生效 3 个加法运算，加法运算的指数额外 +0.01；全部 15 组组成后指数提升至 0.75。',
    curr: () => 'ae',
    cost: (s) => s.u21.choices.includes('U1-6') ? d(1) : d(3125),
    max: () => 1
  },
  {
    id: 'U1-7', layer: 1, row: 2, col: 3,
    title: 'U1-7',
    desc: '加法重置时保留免费的 x 个 U0-3（算在上限之内）。',
    curr: () => 'ae',
    cost: (s, bought) => d(10 + bought),
    max: (s) => (s.dil.active && s.dil.asc['u1-4']) ? 1000 : owned(s, 'U1-3') + 50
  },
  {
    id: 'U1-8', layer: 1, row: 2, col: 4, bold: true,
    title: 'U1-8',
    desc: '<b>解锁乘法层。</b>',
    curr: () => 'ae',
    cost: () => d('1e9'),
    max: () => 1,
    onBuy: (s) => {
      s.unlock.mult = true
      emit(EVT.TOAST, { text: '解锁：乘法层（第一次乘法重置后解锁乘法升级）' })
    }
  }
]
registerMany(U1)

// 苹果等式当前生效数量（已组成但未生效的不计）
export function appleDone(s) { return s.apples.active || 0 }

// 加法运算指数：0.25 起步；生效苹果 0.03/组；U1-6 每 3 组 +0.01；其余来自挑战/升层/指数层
export function computeAddExp(s, der) {
  const done = appleDone(s)
  let e = 0.25 + APPLE_BONUS * done
  if (owned(s, 'U1-6') > 0) e += 0.01 * Math.floor(done / 3)
  if (owned(s, 'U3-2') > 0) e += 0.25
  e += der.comp.addExpExtra
  return e
}

addContributor((der, s) => {
  if (owned(s, 'U1-2') > 0) der.comp.numMultExtra = der.comp.numMultExtra.mul(4)
  // 加法运算（挑战1中 U1-4 失效；对数膨胀中 U1-4 已被重置）
  const addOn = owned(s, 'U1-4') > 0 && s.ch.active !== 0 && !s.dil.active
  der.comp.addMode = addOn
  if (addOn) der.addExp = computeAddExp(s, der)
}, 48)

// ---- 加法重置 ----
registerReset('add', (s, der) => {
  const base = previewAdd(s)
  if (base.lt(1)) return
  const gain = effectiveResetGain(s, der, 'add')
  s.res.ae = d(s.res.ae).add(gain)
  // run.ae 是乘法重置周期内累计的加法能量（乘法预览/公式用），加法重置产出也必须计入
  s.res.run.ae = d(s.res.run.ae).add(gain)
  s.res.total.ae = d(s.res.total.ae).add(gain)
  s.stats.reset.add++
  s.unlock.addUp = true

  // 清除第 0 层
  s.res.number = ONE
  s.res.run.number = ONE
  const keep = { 'U0-4': 1 } // 加粗升级永不重置
  if (owned(s, 'U1-5') > 0) { keep['U0-1'] = 1; keep['U0-2'] = 1 }
  keep['U0-3'] = Math.min(owned(s, 'U0-3'), owned(s, 'U1-7'))
  if ((s.up['Uqol11'] || 0) > 0) { keep['U0-1'] = 1; keep['U0-2'] = 1 }
  if ((s.up['Uqol12'] || 0) > 0) keep['U0-3'] = Math.max(keep['U0-3'] || 0, 10)
  if ((s.up['Uqol42'] || 0) > 0) {
    keep['U0-3'] = Math.max(keep['U0-3'] || 0, 50 + (s.up['U1-3'] || 0))
  }
  for (const id of ['U0-1', 'U0-2', 'U0-3', 'U0-4']) s.up[id] = keep[id] || 0
  s.stats.buyCountInCh3 = 0
})

// ---- 选项卡 ----
addTab({
  id: 'g1', title: '加法', order: 2,
  show: (s) => s.unlock.add,
  mount: () => () => {}
})
addTab({
  id: 'U1', title: '加法升级', parent: 'g1', order: 0,
  show: (s) => s.unlock.add,
  mount(root, s) {
    root.insertAdjacentHTML('beforeend',
      '<h2>第1层 · 加法：嗜数成癖</h2><div class="tab-quote">通往更大数字的小径上麻烦很多——塞比斯·塞比安（Sbiis Saibian）</div>')
    if (!s.unlock.addUp) {
      root.appendChild(el('div', 'tab-hint',
        '首次加法重置后解锁加法升级。加法能量公式：floor(本次重置内累计数值 / 1000)。统计组建议：第一次至少攒到 6 加法能量。'))
    }
    const update = mountBuyables(root, U1, { cols: 4 })
    return (s2, d2) => update(s2, d2)
  }
})
