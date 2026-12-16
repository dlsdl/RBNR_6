// research/nt1.js —— 研究1 · 欧拉函数（τ1）
// φ(x)=x·Π(p|x)(1-1/p)；S(x)=Σφ(k) ~ 3/π²·x²；τ1=S(x)
import { d, ONE, ln } from '../../core/bignum.js'
import { registerMany, owned } from '../../core/registry.js'
import { addContributor } from '../../core/derived.js'
import { addProducer } from '../../core/engine.js'
import { registerWatcher } from '../../core/watchers.js'
import { registerPage } from './pages.js'
import { mountBuyables } from '../../ui/purchasable.js'
import { el } from '../../ui/dom.js'
import { fmt } from '../../core/format.js'

const DEFS = [
  { id: 'NT1-B1', title: 'NT1-B1', desc: 'x₁ +1（x 增长率因子）。', curr: () => 'ae', cost: (s, b) => d('1.157e77').mul(d(16).pow(b)), geo: { base: '1.157e77', rate: 16 }, max: () => 1e100, unlocked: (s) => s.unlock.nt1 },
  { id: 'NT1-B2', title: 'NT1-B2', desc: 'x₂ +1（x 增长率因子）。', curr: () => 'me', cost: (s, b) => d('1e10').mul(d(10).pow(b)), geo: { base: '1e10', rate: 10 }, max: () => 1e100, unlocked: (s) => s.unlock.nt1 },
  { id: 'NT1-B3', title: 'NT1-B3', desc: 'y₁ +1（y 增长率因子）。', curr: () => 'me', cost: (s, b) => d('1e12').mul(d(100).pow(b)), geo: { base: '1e12', rate: 100 }, max: () => 1e100, unlocked: (s) => s.unlock.nt1 },
  { id: 'NT1-B4', title: 'NT1-B4', desc: 'z₁ +1（z 增长率因子）。', curr: () => 'me', cost: (s, b) => d('1e14').mul(d(1000).pow(b)), geo: { base: '1e14', rate: 1000 }, max: () => 1e100, unlocked: (s) => s.unlock.nt1 },
  { id: 'NT1-B5', title: 'NT1-B5', desc: 'ts₁ +1（ts 增长率因子）。', curr: () => 'me', cost: (s, b) => d('1e16').mul(d(10000).pow(b)), geo: { base: '1e16', rate: 10000 }, max: () => 1e100, unlocked: (s) => s.unlock.nt1 },
  { id: 'NT1-B6', title: 'NT1-B6', desc: 'x₂ 指数 +0.1（最多 20 个）。', curr: () => 'me', cost: (s, b) => d('1e20').mul(d('1e5').pow(b)), geo: { base: '1e20', rate: 1e5 }, max: () => 20, unlocked: (s) => s.unlock.nt1 },
  { id: 'NT1-B7', title: 'NT1-B7', desc: 'y₁ 指数 +0.1（最多 10 个）。', curr: () => 'me', cost: (s, b) => d('1e24').mul(d('1e6').pow(b)), geo: { base: '1e24', rate: 1e6 }, max: () => 10, unlocked: (s) => s.unlock.nt1 },
  { id: 'NT1-B8', title: 'NT1-B8', desc: '前 5 个 B 系列升级的效果 +100%（乘算）。', curr: () => 'me', cost: (s, b) => d('1e30').mul(d('1e10').pow(b)), geo: { base: '1e30', rate: 1e10 }, max: () => 1e100, unlocked: (s) => s.unlock.nt1 },
  { id: 'NT1-U1', title: 'NT1-U1', desc: 'u₁ = sqrt(乘法能量+1)，计入 x 增长率。', curr: () => 'me', cost: () => d('1e18'), max: () => 1, unlocked: (s) => s.unlock.nt1 },
  { id: 'NT1-U2', title: 'NT1-U2', desc: 'x₂ 指数 +1。', curr: () => 'me', cost: () => d('1e22'), max: () => 1, unlocked: (s) => s.unlock.nt1 },
  { id: 'NT1-U3', title: 'NT1-U3', desc: 'y₁ 指数 +1。', curr: () => 'me', cost: () => d('1e26'), max: () => 1, unlocked: (s) => s.unlock.nt1 },
  { id: 'NT1-U4', title: 'NT1-U4', desc: 'z₁ 指数 +1。', curr: () => 'me', cost: () => d('1e28'), max: () => 1, unlocked: (s) => s.unlock.nt1 }
]
registerMany(DEFS)

// 挑战4通关奖励：NT1-B 系列（B1~B8）可最大化购买
for (const def of DEFS) {
  if (def.id.startsWith('NT1-B')) def.allowMax = (s) => !!s.ch.completed[3]
}

// 当前各级数增长率
export function nt1Rates(s) {
  const v = s.nt1
  const b8 = d(2).pow(owned(s, 'NT1-B8'))
  const x1 = d(owned(s, 'NT1-B1')).mul(b8)
  const x2 = d(1 + owned(s, 'NT1-B2')).pow(1 + 0.1 * owned(s, 'NT1-B6') + 1 * owned(s, 'NT1-U2')).mul(b8) //初始为 1
  const y1 = d(owned(s, 'NT1-B3')).pow(1 + 0.1 * owned(s, 'NT1-B7') + 1 * owned(s, 'NT1-U3')).mul(b8)
  const z1 = d(owned(s, 'NT1-B4')).pow(1 + 1 * owned(s, 'NT1-U4')).mul(b8)
  const ts1 = d(owned(s, 'NT1-B5')).mul(b8)
  let u1 = owned(s, 'NT1-U1') > 0 ? d(s.res.me).add(1).root(2).floor() : ONE
  // u2-9 升层：x 获取速度中的 u1 变成 1.1 次方
  if (s.dil.active && s.dil.asc['u2-9']) u1 = u1.pow(1.1)
  let rx = x1.mul(x2).mul(u1).mul(v.y).mul(v.z).mul(v.ts)
  let ry = y1.mul(v.z).mul(v.ts)
  // 对数膨胀升层 u2-5：x、y 增长率指数 →1.05
  if (s.dil.active && s.dil.asc['u2-5']) { rx = rx.pow(1.05); ry = ry.pow(1.05) }
  const rz = z1.mul(v.ts)
  const rts = ts1
  return { rx, ry, rz, rts, x1, x2, y1, z1, ts1, u1 }
}

// 研究链增长：x、y、z、ts 全部为加性增长（每秒 += 增量），不是乘
addProducer((s, _d, dt) => {
  if (!s.unlock.nt1 || s.ord.frozen) return
  const v = s.nt1
  const { rx, ry, rz, rts } = nt1Rates(s)
  v.x = d(v.x).add(rx.mul(dt))
  v.y = d(v.y).add(ry.mul(dt))
  v.z = d(v.z).add(rz.mul(dt))
  v.ts = d(v.ts).add(rts.mul(dt))
})

// 指数重置：研究链归 1，购买项按保留集合清除
export function resetNt1(s, keepIds = new Set()) {
  s.nt1.x = ONE; s.nt1.y = ONE; s.nt1.z = ONE; s.nt1.ts = ONE
  for (const def of DEFS) {
    if (!keepIds.has(def.id)) s.up[def.id] = 0
  }
}

// τ1 乘区
addContributor((der, s) => {
  if (!s.unlock.nt1) return
  const tau1 = d(s.nt1.x).pow(2).mul(3 / (Math.PI * Math.PI)).max(1)
  der.tau1 = tau1
  der.comp.numMultExtra = der.comp.numMultExtra.mul(tau1)
}, 60)

// 永久解锁
registerWatcher({
  id: 'unlock-nt1',
  done: (s) => s.unlock.nt1,
  test: (s) => d(s.res.total.number).gte('1.157e77'),
  fire: (s) => { s.unlock.nt1 = true },
  toast: '永久解锁：数论研究1 · 欧拉函数'
})

// 研究页
registerPage(1, {
  show: (s) => s.unlock.nt1,
  mount(root, s) {
    root.insertAdjacentHTML('beforeend', `
      <h2>研究1 · 欧拉函数</h2>
      <div class="nt-formula">
        φ(x)：1~x 中与 x 互素的数的个数（φ(12)=4）<br/>
        φ(x)=x×Π(p|x)(1-1/p)，S(x)=Σφ(k) ~ 3/π²·x²，<b>τ₁=S(x)</b>：数值生成倍率 ×τ₁
      </div>`)
    const info = el('div', 'kv', '')
    root.appendChild(info)
    root.appendChild(el('h3', '', '购买项'))
    const update = mountBuyables(root, DEFS, { cols: 4 })
    return (s2, der) => {
      const r = nt1Rates(s2)
      const v = s2.nt1
      info.innerHTML = `
        <b>τ₁ = ${fmt(der.tau1)}</b>（数值生成倍率 ×τ₁）<br/>
        x = ${fmt(v.x)} ｜ x₁×x₂×u₁×y×z×ts = ${fmt(r.x1)}×${fmt(r.x2)}×${fmt(r.u1)}×${fmt(v.y)}×${fmt(v.z)}×${fmt(v.ts)} = <b>+${fmt(r.rx)}</b>/秒<br/>
        y = ${fmt(v.y)} ｜ y₁×z×ts = ${fmt(r.y1)}×${fmt(v.z)}×${fmt(v.ts)} = <b>+${fmt(r.ry)}</b>/秒<br/>
        z = ${fmt(v.z)} ｜ z₁×ts = ${fmt(r.z1)}×${fmt(v.ts)} = <b>+${fmt(r.rz)}</b>/秒<br/>
        ts = ${fmt(v.ts)} ｜ ts₁ = <b>+${fmt(r.rts)}</b>/秒`
      update(s2, der)
    }
  }
})
