// multiplication.js —— 第2层 · 乘法：知难而上（U2-1~U2-12、乘法重置）
import { d, ONE, ZERO } from '../core/bignum.js'
import { registerMany, owned } from '../core/registry.js'
import { addContributor } from '../core/derived.js'
import { addAutoBuyer as regAutoBuyer, requestReset, getState as getState0, buy } from '../core/engine.js'
import { registerReset, previewMult, previewAdd, effectiveResetGain } from '../core/resets.js'
import { addTab } from '../ui/tabs.js'
import { mountBuyables } from '../ui/purchasable.js'
import { el } from '../ui/dom.js'
import { emit, EVT } from '../core/events.js'
import { resetApples } from './apples.js'
import { resetPrimes } from './primes.js'

const DISCOUNT_CHOICES = ['U1-3', 'U1-4', 'U1-5', 'U1-6']

export const U2 = [
  {
    id: 'U2-1', layer: 2, row: 1, col: 1,
    title: 'U2-1',
    desc: '选择 U1-3 / U1-4 / U1-5 / U1-6 其中之一，将其价格降低到 1 加法能量。改变选择将进行一次乘法重置。',
    curr: () => 'me',
    cost: () => d(1),
    max: () => 1
  },
  {
    id: 'U2-2', layer: 2, row: 1, col: 2,
    title: 'U2-2',
    desc: '每次乘法重置后保留第 1、2 列的后继与加法升级，以及苹果选项卡的全部内容。',
    curr: () => 'me',
    cost: () => d(1),
    max: () => 1
  },
  {
    id: 'U2-3', layer: 2, row: 1, col: 3,
    title: 'U2-3',
    desc: '使加法能量获取倍率 +x^1.5（x 为该升级等级）。',
    curr: () => 'me',
    cost: (s, bought) => d(2).pow(bought + 1),
    geo: { base: 2, rate: 2 },
    max: () => 100
  },
  {
    id: 'U2-4', layer: 2, row: 1, col: 4,
    title: 'U2-4',
    desc: '解锁质因数，免费获得 1 个质因数 2，并解锁 U0-3、U1-3、U1-7 的自动购买。',
    curr: () => 'me',
    cost: () => d(2),
    max: () => 1,
    onBuy: (s) => {
      // 免费质因数 2 独立标记，不计入购买数、不抬高 p2 价格
      s.primes.free2 = true
    }
  },
  {
    id: 'U2-5', layer: 2, row: 2, col: 1,
    title: 'U2-5',
    desc: 'U2 系列升级购买数量同样作用于 U0-2 的效果，并将它 ^2（倍率：(U<sub>0</sub>+U<sub>1</sub>+U<sub>2</sub>)<sup>2</sup>+1）。',
    curr: () => 'me',
    cost: () => d(3),
    max: () => 1
  },
  {
    id: 'U2-6', layer: 2, row: 2, col: 2,
    title: 'U2-6',
    desc: '每 2 个质因数 p<sub>n</sub> 免费赠送 1 个质因数 p<sub>n-1</sub>。',
    curr: () => 'me',
    cost: () => d(101),
    max: () => 1
  },
  {
    id: 'U2-7', layer: 2, row: 2, col: 3,
    title: 'U2-7',
    desc: '每级使乘法能量获取量 ×2。',
    curr: () => 'me',
    cost: (s, bought) => d(10).pow(bought + 1),
    geo: { base: 10, rate: 10 },
    max: () => 1000
  },
  {
    id: 'U2-8', layer: 2, row: 2, col: 4,
    title: 'U2-8',
    desc: '解锁乘法挑战；乘法重置后保留 U1-4（后继升级为加法运算）。',
    curr: () => 'me',
    cost: () => d('1e6'),
    max: () => 1
  },
  {
    id: 'U2-9', layer: 2, row: 3, col: 1,
    title: 'U2-9',
    desc: '每秒获取重置时能获得的加法能量的 1%。',
    curr: () => 'me',
    cost: () => d(10000),
    max: () => 1
  },
  {
    id: 'U2-10', layer: 2, row: 3, col: 2,
    title: 'U2-10',
    desc: '乘法能量获取变为原来的1.25次方。',
    curr: () => 'me',
    cost: () => d('1e21'),
    max: () => 1
  },
  {
    id: 'U2-11', layer: 2, row: 3, col: 3,
    title: 'U2-11',
    desc: '质因数倍率增长速度变得更快：q → 0.99-0.0099x（x 为该升级等级）。',
    curr: () => 'me',
    cost: (s, bought) => d(20).pow(bought + 1),
    geo: { base: 20, rate: 20 },
    max: () => 100
  },
  {
    id: 'U2-12', layer: 2, row: 3, col: 4, bold: true,
    title: 'U2-12',
    desc: '<b>解锁指数层。</b>',
    curr: () => 'me',
    cost: () => d('1.8e308'),
    max: () => 1,
    onBuy: (s) => {
      s.unlock.exp = true
      emit(EVT.TOAST, { text: '解锁：指数层（乘法能量超过 1.8e308 后可进行指数重置）' })
    }
  }
]
registerMany(U2)
// 挑战4 通关奖励：乘法购买项获得“购买最大”能力
// 挑战4奖励：仅 U2-3、U2-7、U2-11 可最大化购买
for (const id of ['U2-3', 'U2-7', 'U2-11']) {
  const def = U2.find((u) => u.id === id)
  def.allowMax = (s) => !!s.ch.completed[3]
}

// ---- 乘区推导 ----
addContributor((der, s) => {
  // U2-3：加法能量获取倍率 +x^1.5（x = 该升级等级）
  if (owned(s, 'U2-3') > 0) {
    der.comp.aeMult = der.comp.aeMult.add(d(owned(s, 'U2-3')).pow(1.5))
  }
  // U2-7：每级 ×2；U2-10：整体 ^1.1
  if (owned(s, 'U2-7') > 0 && s.ch.active !== 3) {
    der.comp.meMult = der.comp.meMult.mul(d(2).pow(owned(s, 'U2-7')))
  }
  // U2-10：整体 ^1.25（进入指数乘区）
  if (owned(s, 'U2-10') > 0) {
    der.comp.mePow = der.comp.mePow.mul(1.25)
  }
  // U3-1 等指数层倍率在 exponent 模块继续乘到 comp.aeMult / meMult
}, 52)

// 被动加法能量：U2-9（Qol41 时 100%）；M-LD-4 在膨胀模块
addContributor((der, s) => {
  let frac = 0
  if (owned(s, 'U2-9') > 0) frac = (s.up['Uqol41'] || 0) > 0 ? 1 : 0.01
  if (frac > 0) {
    // 与加法重置同一公式，按重置收益的百分比每秒产出（最终由 production 统一结算）
    der.comp.aePassive += frac
  }
}, 70)
// 注：对数膨胀中仅禁用自动获取乘法能量，U2-9 的自动加法能量照常

// ---- 自动购买：U2-4 解锁 U0-3、U1-3、U1-7（买得起就每 tick 买 1 个）----
regAutoBuyer((s) => {
  if (s.dil.active || owned(s, 'U2-4') === 0) return
  for (const id of ['U0-3', 'U1-3', 'U1-7']) buy(id, 'one')
})

// ---- 乘法重置 ----
const U0_KEEP_BASE = ['U0-4']
const U22_KEEP = {
  U0: ['U0-1', 'U0-2'],
  U1: ['U1-1', 'U1-2', 'U1-5', 'U1-6']
}
const U1_ONETIME = ['U1-1', 'U1-2', 'U1-4', 'U1-5', 'U1-6']

registerReset('mult', (s, der, opts) => {
  const isChallenge = !!(opts && opts.challenge)
  // 乘法能量获取量 = (基础公式 × meMult) ^ mePow（U3-1），再过软上限
  const base = previewMult(s)
  const gain = effectiveResetGain(s, der, 'mult')
  if (!isChallenge && base.lt(1)) return

  if (base.gte(1)) {
    s.res.me = d(s.res.me).add(gain)
    // run.me 是指数重置周期内累计的乘法能量（指数预览/公式用），乘法重置产出也必须计入
    s.res.run.me = d(s.res.run.me).add(gain)
    s.res.total.me = d(s.res.total.me).add(gain)
  }
  s.stats.reset.mult++
  s.unlock.multUp = true

  // 保留规则
  const keepU0 = new Set(U0_KEEP_BASE)
  const keepU1 = new Set(['U1-8'])
  let keepApples = false
  let keepPrimeSec = false

    if (owned(s, 'U2-2') > 0 || (s.up['Uqol51'] || 0) > 0) {
      U22_KEEP.U0.forEach((id) => keepU0.add(id))
      U22_KEEP.U1.forEach((id) => keepU1.add(id))
      keepApples = true
    }
    if (owned(s, 'U2-8') > 0) keepU1.add('U1-4') // U2-8：乘法重置保留 U1-4
    if ((s.up['Uqol21'] || 0) > 0) {
      U1_ONETIME.forEach((id) => keepU1.add(id))
      keepApples = true // Uqol21 同时保留苹果选项卡
    }
    if ((s.up['Uqol35'] || 0) > 0) keepPrimeSec = true
  const qol42 = (s.up['Uqol42'] || 0) > 0

  // 清零资源与累计
  s.res.number = ONE
  s.res.ae = ZERO
  s.res.run.number = ONE
  s.res.run.ae = ZERO

  // 第 0 层
  for (const id of ['U0-1', 'U0-2', 'U0-3', 'U0-4']) {
    s.up[id] = keepU0.has(id) ? Math.max(s.up[id] || 0, 1) : 0
  }
  // 第 1 层
  for (const id of ['U1-1', 'U1-2', 'U1-3', 'U1-4', 'U1-5', 'U1-6', 'U1-7', 'U1-8']) {
    if (keepU1.has(id)) s.up[id] = Math.max(s.up[id] || 0, 1)
    else if (qol42 && !isChallenge && (id === 'U1-3' || id === 'U1-7')) s.up[id] = s.up[id] || 0
    else s.up[id] = 0
  }
  if (!keepApples) resetApples(s)
  resetPrimes(s, keepPrimeSec)
  s.stats.buyCountInCh3 = 0
})

// ---- 选项卡 ----
addTab({
  id: 'g2', title: '乘法', order: 3,
  show: (s) => s.unlock.mult,
  mount: () => () => {}
})
addTab({
  id: 'U2', title: '乘法升级', parent: 'g2', order: 0,
  show: (s) => s.unlock.mult,
  mount(root, s) {
    root.insertAdjacentHTML('beforeend',
      '<h2>第2层 · 乘法：知难而上</h2><div class="tab-quote">你学会了将一个数字乘以它本身，这“确实”是增大数字的一种有效的方法。——Hyp cos</div>')
    if (!s.unlock.multUp) {
      root.appendChild(el('div', 'tab-hint',
        '首次乘法重置后解锁乘法升级。乘法能量公式：floor(max(0, 本次累计加法能量/1e6-1000)^(1/10))。统计组建议：第一次至少 2 乘法能量。'))
    }

    // U2-1 降价选择
    const choiceWrap = el('div', 'panel-section')
    choiceWrap.appendChild(el('b', '', 'U2-1 降价选择（改变选择将触发乘法重置）：'))
    const choiceBtns = DISCOUNT_CHOICES.map((id) => {
      const b = el('button', 'btn choice-btn', id)
      b.addEventListener('click', () => {
        const st = getState0()
        if (owned(st, 'U2-1') === 0) return
        const slots = st.unlock.firstExpTrophy ? 2 : 1
        const cur = st.u21.choices
        if (cur.includes(id)) return
        if (cur.length >= slots) cur.shift()
        cur.push(id)
        // 改变选择进行乘法重置
        requestReset('mult')
      })
      choiceWrap.appendChild(b)
      return { id, b }
    })
    root.appendChild(choiceWrap)

    const update = mountBuyables(root, U2, { cols: 4 })
    return function (s2, d2) {
      for (const { id, b } of choiceBtns) {
        b.classList.toggle('chosen', s2.u21.choices.includes(id))
        b.disabled = owned(s2, 'U2-1') === 0
      }
      update(s2, d2)
    }
  }
})
