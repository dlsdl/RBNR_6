// research/nt4.js —— 研究4 · 增长模式（第5层解锁，U5-13）
// x₄ 每秒增加 a×f(九头蛇引擎4种重置的值相乘)，f(x)=log₁₀(x+10)^b
// τ₄ = g(x₄)，g(x)=log₁₀(x+10)^c
// 加成：序数增加速度 ×τ₄，U5-4（每秒获得九头蛇能量）倍率 ×τ₄
import { M, MZERO, MONE, mpow, mmul, madd, mdiv, mmax, fmtM, mlog10, mlog } from '../../core/metanum.js'
import { registerMany, CURRENCIES } from '../../core/ordbuy.js'
import { addProducer } from '../../core/engine.js'
import { addOrdMult } from '../../core/ordinal.js'
import { registerPage } from './pages.js'
import { mountOrdBuyables } from '../../ui/ordbuyables.js'
import { el } from '../../ui/dom.js'
import { nt4Mult } from '../dilute.js'

// 引擎四值乘积（MetaNum，不会溢出为 Infinity）
function engineProduct(s) {
  return mmul(mmul(M(s.he.trans), M(s.he.asc)), mmul(M(s.he.beyond), M(s.he.rebirth)))
}

// f / g 的底（NT4-U1/U6：log₁₀ → log₂）
function fLogBase(s, prod) {
  const x = madd(prod, 10)
  return s.up['NT4-U1'] > 0 ? mlog(x, 2) : mlog10(x)
}
function gLogBase(s, x) {
  const xm = madd(M(x), 10)
  return s.up['NT4-U6'] > 0 ? mlog(xm, 2) : mlog10(xm)
}

// 价格对应的资源（x₄ / τ₄）只作为需求，不消耗任何东西
CURRENCIES.x4 = { name: 'x₄', get: (s) => s.nt4.x, set: () => {} }
CURRENCIES.tau4 = { name: 'τ₄', get: (s) => tau4(s), set: () => {} }

// b：基础 1；NT4-U3 基于转生值
function bVal(s) {
  if (s.up['NT4-U3'] > 0 && s.he.trans.gt(0)) {
    return madd(MONE, mdiv(mlog10(madd(s.he.trans, 1)), 10))
  }
  return MONE
}
// c：基础 1；NT4-U4 基于超越值
function cVal(s) {
  if (s.up['NT4-U4'] > 0 && s.he.beyond.gt(0)) {
    return madd(MONE, mdiv(mlog10(madd(s.he.beyond, 1)), 10))
  }
  return MONE
}

export function tau4(s) {
  if (!s.unlock.nt4) return MONE
  // 全程 MetaNum：x₄ 很大时不会变成 Infinity
  const g = mpow(gLogBase(s, s.nt4.x), cVal(s))
  return mmax(M(1), g)
}

// 速度贡献（溶剂4 会把效果 ^(1-0.2×等级)）
addOrdMult((s) => {
  if (!s.unlock.nt4) return M(1)
  const t = tau4(s)
  const ex = nt4Mult(s)
  return ex === 1 ? t : mpow(t, ex)
})

// U5-4 倍率 ×τ₄（hydra.js 的 U5-4 生产器调用；返回 MetaNum）
export function u54Mult(s) {
  if (!s.unlock.nt4) return MONE
  return mpow(tau4(s), nt4Mult(s))
}

// ---- 购买项 ----
// 价格对应 x₄ / τ₄ 的升级只要求数量，不消耗（CURRENCIES 的 set 为空操作）
const DEFS = [
  { id: 'NT4-B1', title: 'NT4-B1', curr: () => 'he', max: () => Infinity, desc: 'a 的值 +1。', geo: { base: () => M(10), rate: 10 }, unlocked: (s) => s.unlock.nt4 },
  { id: 'NT4-B2', title: 'NT4-B2', curr: () => 'x4', max: () => Infinity, desc: 'a 变成 a^(1+等级/20)。需要 100×1e5^等级 的 x₄（不消耗）。', price: (s, b) => mmul(M(100), mpow(M('1e5'), b)), unlocked: (s) => s.unlock.nt4 },
  { id: 'NT4-U1', title: 'NT4-U1', curr: () => 'tau4', max: () => 1, desc: 'f(x) 公式中的 log₁₀ 变成 log₂。需要 1e3 τ₄（不消耗）。', price: () => M('1e3'), unlocked: (s) => s.unlock.nt4 },
  { id: 'NT4-U2', title: 'NT4-U2', curr: () => 'tau4', max: () => 1, desc: 'U5-2 的指数 +0.25。需要 1e4 τ₄（不消耗）。', price: () => M('1e4'), unlocked: (s) => s.unlock.nt4 },
  { id: 'NT4-U3', title: 'NT4-U3', curr: () => 'tau4', max: () => 1, desc: 'b 的值基于转生值 +log₁₀(转生值+1)/10。需要 1e5 τ₄（不消耗）。', price: () => M('1e5'), unlocked: (s) => s.unlock.nt4 },
  { id: 'NT4-U4', title: 'NT4-U4', curr: () => 'tau4', max: () => 1, desc: 'c 的值基于超越值 +log₁₀(超越值+1)/10。需要 1e6 τ₄（不消耗）。', price: () => M('1e6'), unlocked: (s) => s.unlock.nt4 },
  { id: 'NT4-U5', title: 'NT4-U5', curr: () => 'tau4', max: () => 1, desc: '九头蛇能量加成前2种重置的值获取 ×log₁₀(九头蛇能量+1)。需要 1e7 τ₄（不消耗）。', price: () => M('1e7'), unlocked: (s) => s.unlock.nt4 },
  { id: 'NT4-U6', title: 'NT4-U6', curr: () => 'tau4', max: () => 1, desc: 'g(x) 公式中的 log₁₀ 变成 log₂。需要 1e8 τ₄（不消耗）。', price: () => M('1e8'), unlocked: (s) => s.unlock.nt4 },
  { id: 'NT4-U7', title: 'NT4-U7', curr: () => 'tau4', max: () => 1, desc: '九头蛇能量加成后2种重置的值获取 ×log₁₀(九头蛇能量+1)。需要 1e9 τ₄（不消耗）。', price: () => M('1e9'), unlocked: (s) => s.unlock.nt4 },
  { id: 'NT4-U8', title: 'NT4-U8', curr: () => 'tau4', max: () => 1, desc: '九头蛇能量获取 ×10。需要 1e10 τ₄（不消耗）。', price: () => M('1e10'), unlocked: (s) => s.unlock.nt4 }
]
registerMany(DEFS)

// ---- 增长链 ----
export function nt4Rates(s) {
  const a = madd(MONE, M(s.up['NT4-B1'] || 0))
  const aPow = madd(MONE, M((s.up['NT4-B2'] || 0) / 20))
  const aEff = mpow(a, aPow)
  const b = bVal(s)
  const c = cVal(s)
  const prod = engineProduct(s)
  // f = log(prod+10)^b（全程 MetaNum）
  const f = mpow(fLogBase(s, prod), b)
  const rate = mmul(aEff, f)
  return { a, aEff, b, c, prod, f, rate }
}

addProducer((s, _d, dt) => {
  if (!s.unlock.nt4) return
  const r = nt4Rates(s)
  s.nt4.a = r.a
  s.nt4.b = r.b
  s.nt4.c = r.c
  s.nt4.x = madd(s.nt4.x, mmul(r.rate, dt))
})

// ---- 页面 ----
registerPage(4, {
  show: (s) => s.unlock.nt4,
  mount(root) {
    root.insertAdjacentHTML('beforeend', `
      <h2>研究4 · 增长模式</h2>
      <div class="nt-formula">
        x₄ 每秒增加 a×f(九头蛇引擎4种重置的值相乘)，f(x)=log₁₀(x+10)^b<br/>
        <b>τ₄ = g(x₄)</b>，g(x)=log₁₀(x+10)^c<br/>
        加成：序数增加速度 ×τ₄，U5-4（每秒获得九头蛇能量）倍率 ×τ₄。
      </div>`)
    const info = el('div', 'kv', '')
    root.appendChild(info)
    root.appendChild(el('h3', '', '购买项'))
    const update = mountOrdBuyables(root, DEFS, { cols: 4 })
    return (s) => {
      const r = nt4Rates(s)
      info.innerHTML = `x₄ = <b>${fmtM(s.nt4.x)}</b>（+${fmtM(r.rate)}/秒）｜ a=${fmtM(r.a)} b=${fmtM(r.b)} c=${fmtM(r.c)}<br/>`
        + `引擎值乘积 = ${fmtM(r.prod)} ｜ f = ${fmtM(r.f)} ｜ <b>τ₄ = ${fmtM(tau4(s))}</b>`
      update(s)
    }
  }
})
