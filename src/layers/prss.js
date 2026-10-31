// prss.js —— 第4层 · prss 子选项卡：序数以 prss 记号表示，U4-1~U4-10 升级
// 序数价格按“该序数在当前底数下的序数值”收取（ω² 在底数10 = 100、底数9 = 81）。
import { M, mpow, mtetr, mmul, mlog, madd, fmtM } from '../core/metanum.js'
import { registerMany, owned } from '../core/ordbuy.js'
import { addTab } from '../ui/tabs.js'
import { mountOrdBuyables } from '../ui/ordbuyables.js'
import { el } from '../ui/dom.js'
import { emit, EVT } from '../core/events.js'
import { ordinalText, ordinalCNF, baseOf, addOrdMult, addOrdExp, cnfText, NOTATION_LIMIT } from '../core/ordinal.js'

// 各底数下的序数值
function v(s, spec) {
  const b = baseOf(s)
  switch (spec) {
    case 'omega': return M(b)
    case 'omega3': return mpow(M(b), 3)
    case 'omega6': return mpow(M(b), 6)
    case 'omegaW4': return mpow(M(b), madd(M(b), 4))
    case 'omegaWx2p4': return mpow(M(b), madd(mmul(M(b), 2), 4))
    case 'omega2x2': return mmul(mpow(M(b), 2), 2)
    case 'omega2x4': return mmul(mpow(M(b), 2), 4)
    case 'omega5x2': return mmul(mpow(M(b), 5), 2)
    case 'omegaWp2': return mpow(M(b), madd(M(b), 2))
    case 'omegaWx2p1': return mpow(M(b), madd(mmul(M(b), 2), 1))
    case 'omegaW': return mpow(M(b), M(b))
    case 'omegaWW': return mpow(M(b), mpow(M(b), M(b)))
    case 'eps0': return mtetr(b, b)
    case 'omegaW2': return mpow(M(b), mpow(M(b), 2))
    case 'omegaW2p2': return mpow(M(b), madd(mpow(M(b), 2), 2))
    case 'omegaWW2': return mpow(M(b), mpow(M(b), mpow(M(b), 2)))
    default: return M(1)
  }
}



const ORD = {
  omega: 'ω', omega3: 'ω³', omega6: 'ω⁶', omegaW4: 'ω^(ω+4)', omegaWx2p4: 'ω^(ω²+3)',
  omega2x3: 'ω²×3', omega5x2: 'ω⁵×2', omegaWp2: 'ω^(ω+2)', omegaWx2p1: 'ω^(ω²+1)',
  omegaW: 'ω^ω', omegaWW: 'ω^ω^ω', eps0: 'ε₀',
  omegaW2: 'ω^ω²', omegaW2p2: 'ω^(ω²+2)', omegaWW2: 'ω^(ω^ω²)'
}

const DEFS = [
  {
    id: 'U4-1', title: 'U4-1', curr: () => 'ord', max: () => 9,
    desc: '基础每秒获得序数值 +1（共 9 级）。',
    priceText: (s) => `ω×${owned(s, 'U4-1') + 1}`,
    priceOverride: (s) => `ω×${owned(s, 'U4-1') + 1}`,
    price: (s) => mmul(M(baseOf(s)), (s.up['U4-1'] || 0) + 1),
    unlocked: (s) => s.ord.broken
  },
  {
    id: 'U4-2', title: 'U4-2', curr: () => 'ord', max: () => 4,
    desc: '底数减少 1（共 4 级，10→6）。',
    priceText: (s) => [ORD.omega3, ORD.omega6, ORD.omegaW4, ORD.omegaWx2p4][s.up['U4-2'] || 0],
    price: (s) => v(s, ['omega3', 'omega6', 'omegaW4', 'omegaWx2p4'][s.up['U4-2'] || 0]),
    unlocked: (s) => s.ord.broken
  },
  {
    id: 'U4-3', title: 'U4-3', curr: () => 'ord', max: () => 4,
    desc: '序数值倍增序数值增加速度（共 4 级）：×(1+logₐ底数(max(1,序数值)))^等级。',
    priceText: (s) => [ORD.omega2x2, ORD.omega5x2, ORD.omegaWp2, ORD.omegaWx2p1][s.up['U4-3'] || 0],
    price: (s) => v(s, ['omega2x2', 'omega5x2', 'omegaWp2', 'omegaWx2p1'][s.up['U4-3'] || 0]),
    unlocked: (s) => s.ord.broken
  },
  {
    id: 'U4-4', title: 'U4-4', curr: () => 'ord', max: () => 1, bold: true,
    desc: '<b>解锁数论研究3（增长层级）。</b>',
    priceText: () => ORD.omega2x4,
    price: (s) => v(s, 'omega2x4'),
    unlocked: (s) => s.ord.broken,
    onBuy: (s) => { if (!s.unlock.nt3) { s.unlock.nt3 = true; emit(EVT.UNLOCK, { name: '数论研究3' }) } }
  },
  {
    id: 'U4-5', title: 'U4-5', curr: () => 'ord', max: () => 1, bold: true,
    desc: '<b>解锁九头蛇层级（第5层）。</b>',
    priceText: () => ORD.omegaW,
    price: (s) => v(s, 'omegaW'),
    unlocked: (s) => s.ord.broken,
    onBuy: (s) => { if (!s.unlock.hydra) { s.unlock.hydra = true; emit(EVT.UNLOCK, { name: '九头蛇层' }) } }
  },
  {
    id: 'U4-6', title: 'U4-6', curr: () => 'ord', max: () => 1, bold: true,
    desc: '<b>解锁非递归层级（第6层）。</b>',
    priceText: () => ORD.omegaWW,
    price: (s) => v(s, 'omegaWW'),
    unlocked: (s) => s.ord.broken,
    onBuy: (s) => { if (!s.unlock.nonrec) { s.unlock.nonrec = true; emit(EVT.UNLOCK, { name: '非递归层' }) } }
  },
  {
    id: 'U4-7', title: 'U4-7', curr: () => 'ord', max: () => 1, bold: true,
    desc: '<b>解锁证明论层级（第7层）。</b>需要序数 ε₀（只能在底数降到 4 后达到）。',
    priceText: () => ORD.eps0,
    price: (s) => v(s, 'eps0'),
    unlocked: (s) => s.ord.broken,
    onBuy: (s) => { if (!s.unlock.proof) { s.unlock.proof = true; emit(EVT.UNLOCK, { name: '证明论层' }) } }
  },
  {
    id: 'U4-8', title: 'U4-8', curr: () => 'ord', max: () => 100,
    desc: '序数值增加速度 ×(1+等级/100)^30（最多 100 级）。',
    // 价格实时更新：ω^ω² 每级 ×ω^ω（序数值 ×底数^底数）
    priceText: (s) => cnfText(mmul(v(s, 'omegaW2'), mpow(M(baseOf(s)), M(baseOf(s)) * (s.up['U4-8'] || 0))), baseOf(s)),
    geo: { base: (s) => v(s, 'omegaW2'), rate: (s) => baseOf(s) ** baseOf(s) },
    unlocked: (s) => s.ord.broken
  },
  {
    id: 'U4-9', title: 'U4-9', curr: () => 'ord', max: () => 100,
    desc: '序数值增加速度 ^(1+等级/100)（指数项，最多 100 级）。',
    priceText: (s) => cnfText(mmul(v(s, 'omegaW2p2'), mpow(M(baseOf(s)), M(baseOf(s)) * (s.up['U4-9'] || 0))), baseOf(s)),
    geo: { base: (s) => v(s, 'omegaW2p2'), rate: (s) => baseOf(s) ** baseOf(s) },
    unlocked: (s) => s.ord.broken
  },
  {
    id: 'U4-10', title: 'U4-10', curr: () => 'ord', max: () => 1,
    desc: '序数值倍增序数值增加指数：^(1+log₁₀(log₁₀(序数值+1)+1))。',
    priceText: () => ORD.omegaWW2,
    price: (s) => v(s, 'omegaWW2'),
    unlocked: (s) => s.ord.broken
  }
]
registerMany(DEFS)

// ---- 速度贡献 ----
// 乘数项：U4-3、U4-8
addOrdMult((s) => {
  let m = M(1)
  const l3 = s.up['U4-3'] || 0
  if (l3 > 0) {
    const val = s.ord.value.gt(1) ? s.ord.value : M(1)
    const lg = mlog(val, baseOf(s)).toNumber()
    m = mmul(m, Math.pow(1 + lg, l3))
  }
  const l8 = s.up['U4-8'] || 0
  if (l8 > 0) m = mmul(m, Math.pow(1 + l8 / 100, 30))
  return m
})
// 指数项：U4-9、U4-10（指数之间相乘）
addOrdExp((s) => {
  let e = 1
  const l9 = s.up['U4-9'] || 0
  if (l9 > 0) e *= 1 + l9 / 100
  if (s.up['U4-10'] > 0) {
    const inner = Math.log10(s.ord.value.add(1).toNumber() + 1) + 1
    if (inner > 0) e *= 1 + Math.log10(inner)
  }
  return e
})

// ---- 选项卡 ----
addTab({
  id: 'prss', title: 'prss', parent: 'g4', order: 2,
  show: (s) => s.ord.broken,
  mount(root) {
    root.insertAdjacentHTML('beforeend',
      '<h2>prss</h2>')
    const info = el('div', 'kv', '')
    root.appendChild(info)
    root.appendChild(el('h3', '', 'prss 升级'))
    const update = mountOrdBuyables(root, DEFS, { cols: 4 })
    return (s) => {
      info.innerHTML = `你有<b>${ordinalCNF(s)}</b>序数<br/>`
        + `底数：<b>${baseOf(s)}</b>（决定序数到达基本列第几项时进位）<br/>`
        + `prss 表示：<b>${ordinalText(s)}</b><br/>`
        + `记号极限：ε<sub>0</sub>（<b>${fmtM(NOTATION_LIMIT)}</b>序数值，prss 为 (0,1,2,3,…)）<br/>`
      update(s)
    }
  }
})
