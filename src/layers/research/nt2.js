// research/nt2.js —— 研究2 · 有理逼近（τ2 = τ2A × τ2B）
// τ2A = 1-log10(|√2-a_n|)/100，a1=1，a_(n+1)=(a_n+2)/(a_n+1)
// τ2B = 1-log10(|φ-F_(m+1)/F_m|)/100（M-CB-7 解锁）
import { d, ONE, ZERO } from '../../core/bignum.js'
import { registerMany, owned } from '../../core/registry.js'
import { addContributor } from '../../core/derived.js'
import { addProducer } from '../../core/engine.js'
import { registerWatcher } from '../../core/watchers.js'
import { registerPage } from './pages.js'
import { mountBuyables } from '../../ui/purchasable.js'
import { el } from '../../ui/dom.js'
import { fmt } from '../../core/format.js'

const SQRT2 = d(2).sqrt()
const SQRT5 = d(5).sqrt()
const PHI = ONE.add(SQRT5).div(2)
const R_SQRT2 = d(3).sub(d(2).mul(SQRT2)) // 3-2√2（√2 Pell 逼近的衰减因子）

export const DEFS = [
  { id: 'NT2-B1', title: 'NT2-B1', desc: 'x₂₁ 增加 1。', curr: () => 'number', cost: (s, b) => d(2).pow(d(2).pow(b+16)), max: () => 1e100, unlocked: (s) => s.unlock.nt2 },
  { id: 'NT2-B2', title: 'NT2-B2', desc: 'x₂₂ +0.2。', curr: () => 'ee', cost: (s, b) => d(10).pow((b+1)*(b+1)), max: () => 1e100, unlocked: (s) => s.unlock.nt2 },
  { id: 'NT2-B3', title: 'NT2-B3', desc: 'y₂₁ 增加 1。', curr: () => 'ee', cost: (s, b) => d(10000).mul(d(100).pow(b)), geo: { base: '1e4', rate: 100 }, max: () => 1e100, unlocked: (s) => s.unlock.nt2 },
  { id: 'NT2-B4', title: 'NT2-B4', desc: 'y₂₂ +0.16。', curr: () => 'ee', cost: (s, b) => d(10).pow(9*(b+1)*(b+1)), max: () => 1e100, unlocked: (s) => s.unlock.nt2 },
  { id: 'NT2-U1', title: 'NT2-U1', desc: 'm 的增加倍率 ×y^0.5。', curr: () => 'ee', cost: () => d('1e12'), max: () => 1, unlocked: (s) => s.unlock.nt2 },
  { id: 'NT2-U2', title: 'NT2-U2', desc: 'm 的增加倍率再次 ×y^0.5。', curr: () => 'ee', cost: () => d('1e18'), max: () => 1, unlocked: (s) => s.unlock.nt2 },
  { id: 'NT2-U3', title: 'NT2-U3', desc: '麦粒底数 ×(1+log(m)/10)。', curr: () => 'ee', cost: () => d('1e30'), max: () => 1, unlocked: (s) => s.unlock.nt2 },
  { id: 'NT2-U4', title: 'NT2-U4', desc: 'm 降低对数膨胀层数 -(1+log(m)/100)，最大 -0.5。', curr: () => 'ee', cost: () => d('1e50'), max: () => 1, unlocked: (s) => s.unlock.nt2 }
]
registerMany(DEFS)

// √2 逼近误差的 log10：小 n 用 Pell 递推精确值，大 n（>20）用渐近式
// 精确值在 n≈21 后会被双精度舍入为 0（直接 log10 会得到 NaN），因此直接返回对数
const EXACT_LIMIT = 20
function sqrt2LogError(index) {
  if (index.lte(0)) return SQRT2.sub(1).log10()
  if (index.lte(EXACT_LIMIT)) {
    // p/q：p'=p+2q, q'=p+q，从 p=q=1 起
    let p = ONE, q = ONE
    const n = index.floor().toNumber()
    for (let i = 1; i < n; i++) {
      const np = p.add(q.mul(2))
      const nq = p.add(q)
      p = np; q = nq
    }
    const err = p.div(q).sub(SQRT2).abs()
    if (err.gt(0)) return err.log10()
  }
  // log10(2√2·(3-2√2)^index)
  return d(2).mul(SQRT2).log10().add(index.mul(R_SQRT2.log10()))
}

// φ 逼近误差的 log10：小 m 用 Fibonacci 精确值，大 m（>20）用渐近式 √5·φ^{-(2m+1)}
function phiLogError(m) {
  if (m.lte(0)) return PHI.log10()
  if (m.lte(EXACT_LIMIT)) {
    let a = ZERO, b = ONE // F0, F1
    const k = m.floor().toNumber()
    for (let i = 0; i < k; i++) { const t = a.add(b); a = b; b = t }
    // a=F_m, b=F_(m+1)
    if (a.eq(0)) return PHI.log10()
    const err = b.div(a).sub(PHI).abs()
    if (err.gt(0)) return err.log10()
  }
  return SQRT5.log10().add(d(2).mul(m).add(1).neg().mul(PHI.log10()))
}

export function tau2(s) {
  const v = s.nt2
  const index = d(v.n).add(1) // n=0 时对应 a1
  const tauA = ONE.sub(sqrt2LogError(index).div(100))
  if (!s.board.ms['M-CB-7']) return { tau: tauA, tauA, tauB: ONE }
  const tauB = ONE.sub(phiLogError(d(v.m)).div(100))
  return { tau: tauA.mul(tauB), tauA, tauB }
}

// NT2-U4：对数膨胀削减（供 dilation 使用），返回 0~0.5
export function dilationCut(s) {
  if (owned(s, 'NT2-U4') === 0) return 0
  const m = d(s.nt2.m)
  if (m.lte(0)) return 0
  return Math.min(1 + log10(m).toNumber() / 100, 0.5)
}

// 增长链
// 各变量每秒速率（页面显示与增长共用同一份计算）
export function nt2Rates(s) {
  const v = s.nt2
  const x21 = owned(s, 'NT2-B1')
  const x22 = 1 + 0.2 * owned(s, 'NT2-B2')
  const y21 = owned(s, 'NT2-B3')
  const y22 = 0.8 + 0.16 * owned(s, 'NT2-B4')

  // n 每秒增加 x21^x22 · y
  const nFactor = d(x21).pow(x22)
  const nRate = nFactor.mul(v.y)

  // y 每秒加 y21^y22（加性）
  const yAdd = y21 > 0 ? d(y21).pow(y22) : ZERO

  // m 在获得 M-CB-7 之前不增加；之后每秒 +1 ×y^(0/0.5/1)
  // NT2-U3 不影响 m 获取：它使麦粒底数 ×(1+log(m)/10)，见 board.wheatBase
  const yPow = 0.5 * (owned(s, 'NT2-U1') > 0 ? 1 : 0) + 0.5 * (owned(s, 'NT2-U2') > 0 ? 1 : 0)
  let mRate = ZERO
  if (s.board && s.board.ms['M-CB-7']) {
    mRate = ONE
    if (yPow > 0) mRate = mRate.mul(d(v.y).pow(yPow))
  }
  return { x21, x22, y21, y22, nFactor, nRate, yAdd, yPow, mRate }
}

addProducer((s, _d, dt) => {
  if (!s.unlock.nt2 || s.ord.frozen) return
  const v = s.nt2
  const { nRate, yAdd, mRate } = nt2Rates(s)
  v.n = d(v.n).add(nRate.mul(dt))
  // y 每秒加 y21^y22
  v.y = d(v.y).add(yAdd.mul(dt))
  v.m = d(v.m).add(mRate.mul(dt))
})

// τ2 写入 derived（在质因数推导 priority55 之前）
addContributor((der, s) => {
  if (!s.unlock.nt2) return
  const { tau, tauA, tauB } = tau2(s)
  der.tau2 = tau
  der.tau2A = tauA
  der.tau2B = tauB
}, 54)

registerWatcher({
  id: 'unlock-nt2',
  done: (s) => s.unlock.nt2,
  test: (s) => d(s.res.total.number).gte('2.004e19728'),
  fire: (s) => { s.unlock.nt2 = true },
  toast: '永久解锁：数论研究2 · 有理逼近'
})

registerPage(2, {
  show: (s) => s.unlock.nt2,
  mount(root) {
    root.insertAdjacentHTML('beforeend', `
      <h2>研究2 · 有理逼近</h2>
      <div class="nt-formula">
        τ₂A = 1-log₁₀(|√2-a<sub>n</sub>|)/100，a₁=1，a<sub>n+1</sub>=(a<sub>n</sub>+2)/(a<sub>n</sub>+1)<br/>
        τ₂B = 1-log₁₀(|φ-F<sub>m+1</sub>/F<sub>m</sub>|)/100（M-CB-7 解锁），<b>τ₂=τ₂A·τ₂B</b><br/>
        效果：质因数效果 ^log10(τ₂+10)，质因数速度 ×τ₂。
      </div>`)
    const info = el('div', 'kv', '')
    root.appendChild(info)
    root.appendChild(el('h3', '', '购买项'))
    const update = mountBuyables(root, DEFS, { cols: 4 })
    return (s, der) => {
      const r = nt2Rates(s)
      const v = s.nt2
      const mActive = !!(s.board && s.board.ms['M-CB-7'])
      info.innerHTML = `τ₂A=${fmt(der.tau2A || 1)} ｜ τ₂B=${fmt(der.tau2B || 1)} ｜ <b>τ₂=${fmt(der.tau2 || 1)}</b><br/>`
        + `n = ${fmt(v.n)} ｜ x₂₁^x₂₂ × y = ${fmt(r.x21)}^${r.x22} × ${fmt(v.y)} = ${fmt(r.nFactor)} × ${fmt(v.y)} = <b>+${fmt(r.nRate)}</b>/秒<br/>`
        + `m = ${fmt(v.m)} ｜ ${mActive ? `y^${r.yPow} = ${fmt(v.y)}^${r.yPow} = <b>+${fmt(r.mRate)}</b>/秒` : '获得棋盘里程碑 M-CB-7 后才开始增加（当前 +0/秒）'}<br/>`
        + `y = ${fmt(v.y)} ｜ y₂₁^y₂₂ = ${fmt(r.y21)}^${r.y22} = <b>+${fmt(r.yAdd)}</b>/秒`
      update(s, der)
    }
  }
})


