// research/nt3.js —— 研究3 · 增长层级（第4层解锁，U4-5）
// x₃ 每秒增加 (x₃₁·t₃₁)^((x₃₂·t₃₂)^(x₃₃·t₃₃))（六数初始均为 1）
// α = sup{β | H_β(B_H) ≤ x₃}（H 为 Hardy 层级，MetaNum.hardy(β, B_H)）
// τ₃ = g_α(B_S)（慢增长层级：把 α 的 CNF 中的 ω 换成 B_S，即 β 的 B_H 数字按 B_S 重解读）
import { M, MZERO, MONE, mpow, mmul, madd, msub, fmtM, mhardy, mToInt } from '../../core/metanum.js'
import { registerMany } from '../../core/ordbuy.js'
import { addProducer } from '../../core/engine.js'
import { addOrdMult } from '../../core/ordinal.js'
import { registerPage } from './pages.js'
import { mountOrdBuyables } from '../../ui/ordbuyables.js'
import { el } from '../../ui/dom.js'
import { baseOf, cnfText as ordCnfText } from '../../core/ordinal.js'

const BETA_CAP = 1e9 // β 搜索上限

// Hardy 底数 B_H（NT3-B5 每级 -1，最多 6 级：10→4）；慢增长底数 B_S（NT3-B4 每级 +10，最多 99 级）
function hhBase(s) { return Math.max(2, 10 - (s.up['NT3-B5'] || 0)) }
function sghBase(s) { return 10 + 10 * (s.up['NT3-B4'] || 0) }

// 最大整数 β 使 hardy(β, B_H) ≤ x（hardy 单调；指数探上界 + 二分，带缓存）
let betaCache = { key: '', beta: 0 }
function findBeta(x, bh) {
  const key = `${bh}|${fmtM(x, 3)}`
  if (betaCache.key === key) return betaCache.beta
  const X = M(x)
  let lo = 0, hi = 1
  const ok = (b) => { try { return mhardy(b, bh).lte(X) } catch { return false } }
  while (hi < BETA_CAP && ok(hi)) { lo = hi; hi *= 2 }
  while (lo < hi) {
    const mid = Math.floor((lo + hi + 1) / 2)
    if (ok(mid)) lo = mid; else hi = mid - 1
  }
  betaCache = { key, beta: lo }
  return lo
}

// β 的 B_H 进制数字（小端序：digits[i] 是 B_H^i 的系数）
function baseDigits(beta, b) {
  const ds = []
  let n = beta
  while (n > 0) { ds.push(n % b); n = Math.floor(n / b) }
  return ds
}

// g_α(B_S)：把 β 的 B_H 数字按 B_S 重解读（Horner：Σ dᵢ·B_Sⁱ，零位也必须乘底数）
function slowEval(digits, bs) {
  let sum = MZERO
  for (let i = digits.length - 1; i >= 0; i--) {
    sum = madd(mmul(sum, bs), digits[i])
  }
  return sum
}

export function tau3(s) {
  if (!s.unlock.nt3) return MONE
  const bh = hhBase(s), bs = sghBase(s)
  const beta = findBeta(s.nt3.x, bh)
  if (beta <= 0) return MONE
  const digits = baseDigits(beta, bh)
  let tau = slowEval(digits, bs)
  if (s.up['NT3-U5'] > 0) tau = slowEval(digits, tau)
  return tau
}

// 速度贡献
addOrdMult((s) => {
  //溶剂中数论研究3失效
  if (!s.unlock.nt3 || s.he.dil.active) return M(1)
  let m = tau3(s)
  if (s.up['NT3-U4'] > 0) m = mmul(mpow(2, msub(10, baseOf(s))), m)
  return m
})

// ---- 购买项 ----
const DEFS = [
  { id: 'NT3-B1', title: 'NT3-B1', curr: () => 'ord', max: () => Infinity, desc: 'x₃₁ 的值 +1。', priceText: () => 'ω⁴', geo: { base: (s) => mpow(M(baseOf(s)), 4), rate: 2 }, unlocked: (s) => s.unlock.nt3 },
  { id: 'NT3-B2', title: 'NT3-B2', curr: () => 'ord', max: () => Infinity, desc: 'x₃₂ 的值 +0.1。', priceText: () => 'ω^ω²', price: (s, b) => mpow(M(baseOf(s)), mmul(mpow(M(baseOf(s)), 2), Math.pow(2, b))), unlocked: (s) => s.unlock.nt3 },
  { id: 'NT3-B3', title: 'NT3-B3', curr: () => 'ord', max: () => Infinity, desc: 'x₃₃ 的值 +0.01。', priceText: () => 'ω^ω^ω', price: (s, b) => mpow(M(baseOf(s)), mpow(M(baseOf(s)), mmul(M(baseOf(s)), Math.pow(2, b)))), unlocked: (s) => s.unlock.nt3 },
  { id: 'NT3-B4', title: 'NT3-B4', curr: () => 'ord', max: () => 99, desc: 'SGH 底数 B_S +10。', priceText: () => 'ω⁶', geo: { base: (s) => mpow(M(baseOf(s)), 6), rate: 3 }, unlocked: (s) => s.unlock.nt3 },
  { id: 'NT3-B5', title: 'NT3-B5', curr: () => 'ord', max: () => 6, desc: 'HH 底数 B_H -1（10→4）。', priceText: () => 'ω^ω', price: (s, b) => mpow(mpow(M(baseOf(s)), M(baseOf(s))), Math.pow(2, b)*0.8), unlocked: (s) => s.unlock.nt3 },
  { id: 'NT3-U1', title: 'NT3-U1', curr: () => 'ord', max: () => 1, desc: '生产 1 t₃₁ 每秒。', priceText: () => 'ω^(ω×3)', price: (s) => mpow(M(baseOf(s)), mmul(M(baseOf(s)), 3)), unlocked: (s) => s.unlock.nt3 },
  { id: 'NT3-U2', title: 'NT3-U2', curr: () => 'ord', max: () => 1, desc: '生产 0.1 t₃₂ 每秒。', priceText: () => 'ω^(ω³)', price: (s) => mpow(M(baseOf(s)), mpow(M(baseOf(s)), 3)), unlocked: (s) => s.unlock.nt3 },
  { id: 'NT3-U3', title: 'NT3-U3', curr: () => 'ord', max: () => 1, desc: '生产 0.01 t₃₃ 每秒。', priceText: () => 'ω^(ω^ω+1)', price: (s) => mpow(M(baseOf(s)), madd(mpow(M(baseOf(s)), M(baseOf(s))), 1)), unlocked: (s) => s.unlock.nt3 },
  { id: 'NT3-U4', title: 'NT3-U4', curr: () => 'ord', max: () => 1, desc: '序数增长速度乘以2^(10-底数)。', priceText: () => 'ω^(ω×2)', price: (s) => mpow(M(baseOf(s)), mmul(M(baseOf(s)), 2)), unlocked: (s) => s.unlock.nt3 },
  { id: 'NT3-U5', title: 'NT3-U5', curr: () => 'ord', max: () => 1, desc: 'τ₃ 公式 g_α(B_S) 变成 g_α(g_α(B_S))。', priceText: () => 'ω^(ω×4+1)', price: (s) => mpow(M(baseOf(s)), madd(mmul(M(baseOf(s)), 4), 1)), unlocked: (s) => s.unlock.nt3 }
]
registerMany(DEFS)

// ---- 增长链 ----
export function nt3Rates(s) {
  const v = s.nt3
  const x31 = M(1 + (s.up['NT3-B1'] || 0))
  const x32 = M(1 + 0.1 * (s.up['NT3-B2'] || 0))
  const x33 = M(1 + 0.01 * (s.up['NT3-B3'] || 0))
  const t31 = M(v.t31), t32 = M(v.t32), t33 = M(v.t33)
  // 全程 MetaNum：x₃ 很大时不会出现 Infinity/NaN
  const inner = mpow(mmul(x32, t32), mmul(x33, t33))
  const rate = mpow(mmul(x31, t31), inner)
  const dt31 = s.up['NT3-U1'] > 0 ? 1 : 0
  const dt32 = s.up['NT3-U2'] > 0 ? 0.1 : 0
  const dt33 = s.up['NT3-U3'] > 0 ? 0.01 : 0
  return { x31, x32, x33, t31, t32, t33, rate, dt31, dt32, dt33 }
}

addProducer((s, _d, dt) => {
  if (!s.unlock.nt3) return
  const r = nt3Rates(s)
  if (r.rate.gt(0)) s.nt3.x = madd(s.nt3.x, mmul(r.rate, dt))
  if (r.dt31) s.nt3.t31 = madd(s.nt3.t31, dt * r.dt31)
  if (r.dt32) s.nt3.t32 = madd(s.nt3.t32, dt * r.dt32)
  if (r.dt33) s.nt3.t33 = madd(s.nt3.t33, dt * r.dt33)
})

// ---- 页面 ----
registerPage(3, {
  show: (s) => s.unlock.nt3,
  mount(root) {
    root.insertAdjacentHTML('beforeend', `
      <h2>研究3 · 增长层级</h2>
      <div class="nt-formula">
        x₃ 每秒增加 (x₃₁·t₃₁)^((x₃₂·t₃₂)^(x₃₃·t₃₃))<br/>
        α = sup{β | H_β(B_H) ≤ x₃}（H 为 Hardy 层级）<br/>
        <b>τ₃ = g_α(B_S)</b>（慢速增长层级）<br/>
        加成：序数增加速度 ×τ₃。
      </div>`)
    const info = el('div', 'kv', '')
    root.appendChild(info)
    root.appendChild(el('h3', '', '购买项'))
    const update = mountOrdBuyables(root, DEFS, { cols: 4 })
    return (s) => {
      const r = nt3Rates(s)
      const bh = hhBase(s), bs = sghBase(s)
      const beta = findBeta(s.nt3.x, bh)
      info.innerHTML = `x₃ = <b>${fmtM(s.nt3.x)}</b>（+${fmtM(r.rate)}/秒）｜ B_H = <b>${bh}</b>，B_S = <b>${bs}</b><br/>`
        + `α = <b>${ordCnfText(beta, bh)}</b>（β = ${beta.toLocaleString('en-US')}）｜ <b>τ₃ = ${fmtM(tau3(s))}</b><br/>`
        + `t₃₁=${fmtM(r.t31)} t₃₂=${fmtM(r.t32)} t₃₃=${fmtM(r.t33)}`
      update(s)
    }
  }
})
