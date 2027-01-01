// prss.js —— 第4层 · prss 子选项卡：序数以 prss 记号表示，U4-1~U4-10 升级
// 序数价格按“该序数在当前底数下的序数值”收取（ω² 在底数10 = 100、底数9 = 81）。
import { M, mpow, mmul, madd, mlog, mlog10, mtetr, fmtM } from '../../core/metanum.js'
import { registerMany, owned } from '../../core/ordbuy.js'
import { addTab } from '../../ui/tabs.js'
import { mountOrdBuyables } from '../../ui/ordbuyables.js'
import { el } from '../../ui/dom.js'
import { emit, EVT } from '../../core/events.js'
import { ordinalText, ordinalCNF, baseOf, addOrdMult, addOrdExp, cnfText, NOTATION_LIMIT } from '../../core/ordinal.js'

// 各底数下的序数值
function v(s, spec) {
  const b = baseOf(s)
  const B = M(b)
  switch (spec) {
    case 'omega': return B
    case 'omega3': return mpow(B, 3)
    case 'omega6': return mpow(B, 6)
    case 'omegaW4': return mpow(B, maddB(B, 4))
    case 'omegaWx2p4': return mpow(B, maddB(mmul(B, 2), 4))
    case 'omegaWx2p1': return mpow(B, maddB(mmul(B, 2), 1))
    case 'omega2x2': return mmul(mpow(B, 2), 2)
    case 'omega2x3': return mmul(mpow(B, 2), 3)
    case 'omega3x2': return mmul(mpow(B, 3), 2)
    case 'omega5x2': return mmul(mpow(B, 5), 2)
    case 'omegaWp2': return mpow(B, maddB(B, 2))
    case 'omegaW': return mpow(B, B)
    case 'omegaWW': return mpow(B, mpow(B, B))
    case 'eps0': return mtetr(b, b)
    case 'omegaW2': return mpow(B, mpow(B, 2))
    case 'omegaWomegaX2': return mpow(B, mmul(mpow(B, B), 2))
    default: return M(1)
  }
}
// MetaNum 加法小工具（避免为简单常量引入额外依赖）
function maddB(a, n) { return a.add(n) }

const ORD = {
  omega: 'ω', omega3: 'ω³', omega6: 'ω⁶', omegaW4: 'ω^(ω+4)',
  omegaWx2p4: 'ω^(ω×2+4)', omegaWx2p1: 'ω^(ω×2+1)',
  omega2x3: 'ω²×3', omega3x2: 'ω³×2', omega5x2: 'ω⁵×2',
  omegaWp2: 'ω^(ω+2)', omegaW: 'ω^ω', omegaWW: 'ω^ω^ω', eps0: 'ε₀',
  omegaW2: 'ω^(ω²)', omegaWomegaX2: 'ω^(ω^ω×2)'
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
    priceText: (s) => [ORD.omega3, ORD.omega6, ORD.omegaW4, ORD.omegaWx2p1][s.up['U4-2'] || 0],
    price: (s) => v(s, ['omega3', 'omega6', 'omegaW4', 'omegaWx2p1'][s.up['U4-2'] || 0]),
    unlocked: (s) => s.ord.broken
  },
  {
    id: 'U4-3', title: 'U4-3', curr: () => 'ord', max: () => 4,
    desc: '序数值倍增序数值增加速度（共 4 级）：×(1+logₐ(max(1,序数值)))^等级。',
    priceText: (s) => [ORD.omega2x3, ORD.omega5x2, ORD.omegaWp2, ORD.omegaWx2p4][s.up['U4-3'] || 0],
    price: (s) => v(s, ['omega2x3', 'omega5x2', 'omegaWp2', 'omegaWx2p4'][s.up['U4-3'] || 0]),
    unlocked: (s) => s.ord.broken
  },
  {
    id: 'U4-4', title: 'U4-4', curr: () => 'ord', max: () => 9,
    desc: '基础每秒获得序数值 ×(1+该升级等级)（共 9 级）。',
    priceText: (s) => cnfText(u4BasePrice(s), baseOf(s)),
    price: (s) => u4BasePrice(s),
    unlocked: (s) => s.ord.broken
  },
  {
    id: 'U4-5', title: 'U4-5', curr: () => 'ord', max: () => 1, bold: true,
    desc: '<b>解锁数论研究3（增长层级）。</b>',
    priceText: () => ORD.omega3x2,
    price: (s) => v(s, 'omega3x2'),
    unlocked: (s) => s.ord.broken,
    onBuy: (s) => { if (!s.unlock.nt3) { s.unlock.nt3 = true; emit(EVT.UNLOCK, { name: '数论研究3' }) } }
  },
  {
    id: 'U4-6', title: 'U4-6', curr: () => 'ord', max: () => 1, bold: true,
    desc: '<b>解锁九头蛇层级（第5层）。</b>',
    priceText: () => ORD.omegaW,
    price: (s) => v(s, 'omegaW'),
    unlocked: (s) => s.ord.broken,
    onBuy: (s) => { if (!s.unlock.hydra) { s.unlock.hydra = true; emit(EVT.UNLOCK, { name: '九头蛇层' }) } }
  },
  {
    id: 'U4-7', title: 'U4-7', curr: () => 'ord', max: () => 1, bold: true,
    desc: '<b>解锁非递归层级（第6层）。</b>',
    priceText: () => ORD.omegaWW,
    price: (s) => v(s, 'omegaWW'),
    unlocked: (s) => s.ord.broken,
    onBuy: (s) => { if (!s.unlock.nonrec) { s.unlock.nonrec = true; emit(EVT.UNLOCK, { name: '非递归层' }) } }
  },
  {
    id: 'U4-8', title: 'U4-8', curr: () => 'ord', max: () => 1, bold: true,
    desc: '<b>解锁证明论层级（第7层）。</b>需要序数 ε₀（只能在底数降到 4 后达到）。',
    priceText: () => ORD.eps0,
    price: (s) => v(s, 'eps0'),
    unlocked: (s) => s.ord.broken,
    onBuy: (s) => { if (!s.unlock.proof) { s.unlock.proof = true; emit(EVT.UNLOCK, { name: '证明论层' }) } }
  },
  {
    id: 'U4-9', title: 'U4-9', curr: () => 'ord', max: () => 35,
    desc: '序数值增加速度 ×(1+等级/100)^100（最多 35 级）。',
    priceText: (s) => cnfText(u4LatePrice(s, 'U4-9'), baseOf(s)),
    geo: {
      base: (s) => v(s, 'omegaWomegaX2'),
      rate: (s) => Math.pow(baseOf(s), baseOf(s) ** 2)
    },
    unlocked: (s) => s.ord.broken
  },
  {
    id: 'U4-10', title: 'U4-10', curr: () => 'ord', max: () => 35,
    desc: '序数值增加速度 ^(1+等级/100)（最多 35 级）。',
    priceText: (s) => cnfText(u4LatePrice(s, 'U4-10'), baseOf(s)),
    geo: {
      base: (s) => v(s, 'omegaWomegaX2'),
      rate: (s) => Math.pow(baseOf(s), baseOf(s) ** 2)
    },
    unlocked: (s) => s.ord.broken
  }
]

// U4-4：第 n 级价格 ω^(ω×(n+1)×2)
function u4BasePrice(s) {
  const b = baseOf(s)
  const lv = s.up['U4-4'] || 0
  return mpow(M(b), mmul(M(b), lv + 4))
}
// U4-9 / U4-10：基础 ω^(ω^ω×2)，每级 ×ω^(ω²)
function u4LatePrice(s, id) {
  const base = v(s, 'omegaWomegaX2')
  const rate = Math.pow(baseOf(s), baseOf(s) ** 2)
  return mmul(base, mpow(rate, s.up[id] || 0))
}

registerMany(DEFS)

// ---- 速度贡献 ----
// 乘数项：U4-3、U4-4、U4-9
addOrdMult((s) => {
  let m = M(1)
  const l3 = s.up['U4-3'] || 0
  if (l3 > 0) {
    const val = s.ord.value.gt(1) ? s.ord.value : M(1)
    let lg = mlog(val, baseOf(s))
    // MetaNum.log 在 ε₀ 级结构上可能返回 Infinity/NaN，或数值极大导致 JS Math.pow 溢出：
    // 全程用 MetaNum 计算 (1+log)^l3，并在异常时回退为有限对数
    if (lg.isNaN() || lg.isInfinity()) {
      const l10 = mlog10(val)
      lg = (l10.isNaN() || l10.isInfinity()) ? M(0) : l10.div(Math.log10(baseOf(s)))
    }
    const p = mpow(madd(M(1), lg), l3)
    if (!p.isNaN() && !p.isInfinity()) m = mmul(m, p)
  }
  const l4 = s.up['U4-4'] || 0
  if (l4 > 0) m = mmul(m, 1 + l4)
  const l9 = s.gb.count >= 1 ? 0 : (s.up['U4-9'] || 0) // 第1次果报使 U4-9 失效
  if (l9 > 0) m = mmul(m, Math.pow(1 + l9 / 100, 100))
  return m
})
// 指数项：U4-10（第1次果报后失效）
addOrdExp((s) => {
  if (s.gb.count >= 1) return 1
  const l10 = s.up['U4-10'] || 0
  return l10 > 0 ? 1 + l10 / 100 : 1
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
        + `记号极限：ε<sub>0</sub>（<b>${fmtM(NOTATION_LIMIT)}</b>序数值，prss 为 (0,1,2,3,4,…)）<br/>`
        + (s.gb.count >= 2 ? '<b>第2次果报后：U4 类升级除 U4-2 外全部失效（已清零且不可购买）。</b><br/>' : '')
      update(s)
    }
  }
})
