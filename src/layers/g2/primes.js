// primes.js —— 质因数：2,3,5,7,11,13,17,19
// 价格 p_n^(n+2x)；因数能量 cap=Π p_n^c_n 随本次乘法重置内时间趋近：×cap^(1-q^sec)
import { d, ONE, ZERO } from '../../core/bignum.js'
import { PRIMES } from '../../core/constants.js'
import { register, owned } from '../../core/registry.js'
import { addContributor } from '../../core/derived.js'
import { addTab } from '../../ui/tabs.js'
import { mountBuyables } from '../../ui/purchasable.js'
import { el } from '../../ui/dom.js'
import { fmt } from '../../core/format.js'

export const PRIME_DEFS = PRIMES.map((p, i) => {
  const n = i + 1
  return {
    id: `p${p}`,
    title: `质因数 ${p}`,
    desc: `p<sub>${n}</sub>=${p}。购买价格 ${p}^(${n}+2x)。`,
    curr: () => 'me',
    cost: (s, bought) => d(p).pow(n + 2 * bought),
    max: () => 1e100,
    unlocked: (s) => owned(s, 'U2-4') > 0,
    // 自动最大购买反函数：第 b 个单价 p^(n+2b) ≤ M → b ≤ (log_p M - n)/2，可买数量 = floor(b)+1
    invMax: (s, money) => {
      const kmax = d(money).log(p).sub(n).div(2).floor()
      return kmax.lt(0) ? 0 : kmax.add(1).toNumber()
    },
    // 挑战4通关后可最大化购买质因数
    allowMax: (s) => !!s.ch.completed[3],
    // 已购买数量（花钱）+ 免费数量（U2-4/U2-6 赠送），免费不影响价格
    lvlText: (s) => {
      const idx = PRIMES.indexOf(p)
      const boughtN = owned(s, `p${p}`)
      const freeN = effectivePrimeCounts(s)[idx] - boughtN
      return `已购 ${boughtN} + 免费 ${freeN}`
    }
  }
})
PRIME_DEFS.forEach(register)

export function primeId(index) { return `p${PRIMES[index]}` }

// 有效数量 = 购买数 + 免费数（U2-4 赠送 p2；U2-6 每 2 个 p_(n+1) 赠 1 个 p_n；升层 u2-6 反向）
export function effectivePrimeCounts(s) {
  const bought = PRIMES.map((p) => owned(s, `p${p}`))
  const eff = bought.slice()
  // U2-4：免费 1 个质因数 2（独立于购买数，不抬价；U2-4 被重置后失效）
  if (s.primes.free2 && owned(s, 'U2-4') > 0) eff[0] += 1
  // U2-6：每购买 2 个 p_(n+1) 赠 1 个 p_n（自顶向下）
  for (let i = PRIMES.length - 1; i >= 1; i--) {
    if (owned(s, 'U2-6') > 0) eff[i - 1] += Math.floor(bought[i] / 2)
  }
  // 升层 u2-6：每购买 10 个 p_n 赠 1 个 p_(n+1)（自底向上）
  if (s.dil.asc['u2-6']) {
    for (let i = 0; i < PRIMES.length - 1; i++) {
      eff[i + 1] += Math.floor(bought[i] / 10)
    }
  }
  return eff
}

export function primeCap(s) {
  const eff = effectivePrimeCounts(s)
  let cap = ONE
  eff.forEach((c, i) => { if (c > 0) cap = cap.mul(d(PRIMES[i]).pow(c)) })
  return cap
}

// 质因数推导：写入 der.prime 并乘入数值倍率
addContributor((der, s) => {
  if (owned(s, 'U2-4') === 0) return
  let q = 0.99
  if (owned(s, 'U2-11') > 0) {
    // 100 级时浮点误差可能给出 -1e-16，负底数的分数次幂会得 NaN，必须钳制到 0
    q = Math.max(0, 0.99 - 0.0099 * Math.min(owned(s, 'U2-11'), 100))
  }
  // 挑战2：因数增长显著变慢
  if (s.ch.active === 1) q = 0.9999
  // τ2：质因数速度 ×τ2、效果 ^(1+log10(τ2+1)/4)（研究2 解锁后）
  const tau2 = der.tau2 || ONE
  let sec = d(s.primes.sec).mul(tau2)
  // U3-3：质因数指数+0.04每级
  let exponent = tau2.max(1).log(10).div(4).add(1).mul(owned(s,'U3-3') > 0 ? d(1).add(d(0.04).mul(owned(s,'U3-3'))) : ONE)
  let timeExponent = ONE.sub(d(q).pow(sec))
  const cap = primeCap(s).pow(exponent)
  const eff = cap.pow(timeExponent)
  der.prime.cap = cap
  der.prime.q = q
  der.prime.eff = eff
  der.comp.numMultExtra = der.comp.numMultExtra.mul(eff)
  // U3-13：因数能量同时增加加法、乘法能量获取，只是效果倍率降低
  if (owned(s, 'U3-13') > 0) {
    der.comp.aeMult = der.comp.aeMult.mul(eff.pow(1/16))
    der.comp.meMult = der.comp.meMult.mul(eff.pow(1/256))
  }
}, 55)

// 选项卡
addTab({
  id: 'primes', title: '质因数', parent: 'g2', order: 1,
  show: (s) => owned(s, 'U2-4') > 0,
  mount(root) {
    root.insertAdjacentHTML('beforeend',
      '<h2>质因数</h2><div class="tab-quote">这就是为什么它们被称为课程（lessons），因为它们每天都在减少（lessen）。——Lewis Carroll</div>')
    const info = el('div', 'kv', '')
    root.appendChild(info)
    const update = mountBuyables(root, PRIME_DEFS, { cols: 4 })
    return (s, der) => {
      info.innerHTML = `<div class="tab-text">因数能量（上限）：${fmt(der.prime.cap)} ｜ 当前倍率 ×${fmt(der.prime.eff)}（q=${der.prime.q}，随时间趋近上限）</div>`
      update(s, der)
    }
  }
})

// 乘法重置：质因数购买次数属于第2层、予以保留；仅清零趋近计时（Qol35/45 可保时间）
export function resetPrimes(s, keepSec) {
  if (!keepSec) s.primes.sec = ZERO
}
