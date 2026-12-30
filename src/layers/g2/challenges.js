// challenges.js —— 乘法挑战：退化 / 除法 / 燃烧 / 逆转
import { d, max as nmax, floor, log10, sqrt } from '../../core/bignum.js'
import { owned } from '../../core/registry.js'
import { addContributor } from '../../core/derived.js'
import { addPostTick, requestReset, getDerived } from '../../core/engine.js'
import { effectiveResetGain } from '../../core/resets.js'
import { addTab } from '../../ui/tabs.js'
import { el } from '../../ui/dom.js'
import { fmt } from '../../core/format.js'

export const CHALLENGES = [
  {
    id: 0, name: '挑战1 · 退化',
    simple: '升级 U1-4 失效。',
    detailed: '你永远无法将后继运算升级成加法运算。',
    reward: '根据挑战中最高数值 x，提高加法运算中的指数：+min(lg(max(floor(x-1000),1))×0.001, 1)。'
  },
  {
    id: 1, name: '挑战2 · 除法',
    simple: '大幅减少数值、加法能量和因数效果。',
    detailed: '数值和加法能量产量 ÷1e6，因数能量效果公式变为 ×cap^(1-0.9999^sec)。',
    reward: '根据挑战中最高数值 x 与当前拥有的加法能量 y，数值获取 ×log10(y+1)^(log10(x+1)^0.6)。'
  },
  {
    id: 2, name: '挑战3 · 燃烧',
    simple: '基于已有数值除以数值生产速度。',
    detailed: '数值生产速度除以当前数值的 1 次方（除数 = 数值），仅当数值 > 1。',
    reward: '根据挑战中最高数值 x，数值获取速度 ×x^0.2。'
  },
  {
    id: 3, name: '挑战4 · 逆转',
    simple: '提升乘法重置难度，禁用 U2-7、挑战3效果。',
    detailed: '乘法重置需要 1e200 加法能量，公式变为 (x/1e200)^(1/200)。禁用 U2-7 与挑战3效果。',
    reward: '获得最大化购买U2-3、U2-7、U2-11、质因数与NT1-B系列购买项的能力；根据挑战中最高重置可获乘法能量x，乘法能量获取速度×(x+1)^64（本效果在挑战4中无效）。'
  }
]

// ---- 挑战奖励的具体数值（供推导与页面共用）----
// 挑战1：加法运算指数加成（受膨胀升层 u1-5/u1-6 影响）
export function ch1ExpBonus(s, rec = s.ch.record[0]) {
  if (!rec.gt(1)) return 0
  let b = log10(nmax(floor(rec.sub(1000)), 10)).mul(0.001)
  if (!b.gt(0)) return 0
  if (!s.dil.asc['u1-6']) {
    if (s.dil.asc['u1-5'] && b.gt(1)) b = d(1).add(b.pow(0.01)) // 硬上限改软上限
    else b = d(1).min(b)                                         // 硬上限 1
  } // u1-6：软上限延后至 1
  return b.min(10).toNumber()
}
// 挑战2：数值乘数
export function ch2NumberMult(s, rec = s.ch.record[1], y = d(s.res.ae)) {
  if (!rec.gt(1) || !y.gt(0)) return d(1)
  return log10(y.add(1)).pow(log10(rec.add(1)).pow(0.6))
}
// 挑战3：数值乘数
export function ch3NumberMult(s, rec = s.ch.record[2]) {
  return rec.gt(1) ? rec.pow(0.2) : d(1)
}
// 挑战4：乘法能量乘数
export function ch4MeMult(s, rec = s.ch.record[3]) {
  return rec.gte(1) ? rec.add(1).pow(64) : d(1)
}

// ---- 挑战奖励与惩罚 ----
addContributor((der, s) => {
  const inCh = s.ch.active
  if (inCh === null) {
    // 挑战1奖励：加法指数
    const b = ch1ExpBonus(s)
    if (b > 0) der.comp.addExpExtra += b
    // 挑战2奖励：x=挑战中最高数值，y=当前拥有的加法能量
    der.comp.numMultExtra = der.comp.numMultExtra.mul(ch2NumberMult(s))
    // 挑战3奖励
    der.comp.numMultExtra = der.comp.numMultExtra.mul(ch3NumberMult(s))
    // 挑战4奖励
    der.comp.meMult = der.comp.meMult.mul(ch4MeMult(s))
    return
  }

  // 挑战内惩罚
  if (inCh === 1) {
    der.comp.numMultExtra = der.comp.numMultExtra.div('1e6')
    der.comp.aeMult = der.comp.aeMult.div('1e6')
  }
}, 46)

// 挑战3：数值生产速度除以当前数值（在最终产量上结算）
addContributor((der, s) => {
  if (s.ch.active === 2 && d(s.res.number).gt(1)) {
    der.gain.number = der.gain.number.div(d(s.res.number))
  }
}, 100)

// 挑战纪录
addPostTick((s) => {
  const i = s.ch.active
  if (i === null) return
  if (i < 3) {
    if (d(s.res.number).gt(s.ch.record[i])) s.ch.record[i] = d(s.res.number)
  } else {
    // 挑战4的乘法能量同样过软上限：纪录与完成判定都使用软上限后的实际获取量
    const g = effectiveResetGain(s, getDerived(), 'mult')
    if (g.gt(s.ch.record[3])) s.ch.record[3] = g
    if (g.gte(1)) s.ch.completed[3] = true
  }
})

export function enterChallenge(i) {
  const s = stateLazy()
  if (owned(s, 'U2-8') === 0) return
  s.ch.active = i
  s.stats.buyCountInCh3 = 0
  requestReset('mult', { challenge: true })
}
export function exitChallenge() {
  stateLazy().ch.active = null
}

// ---- 选项卡 ----
addTab({
  id: 'challenges', title: '乘法挑战', parent: 'g2', order: 2,
  show: (s) => owned(s, 'U2-8') > 0,
  mount(root) {
    root.insertAdjacentHTML('beforeend',
      '<h2>乘法挑战</h2><div class="tab-quote">从游戏设计的角度来说，挑战是玩家在游戏过程中需要面对的考验</div><div class="tab-text">进入任何挑战都将导致一次乘法重置（只保留加粗升级），进行任何重置不会自动退出挑战。</div>')
    const grid = el('div', 'ch-grid')
    const refs = CHALLENGES.map((c) => {
      const card = el('div', 'ch-card')
      const title = el('div', 'buy-title', c.name)
      const desc = el('div', 'ch-desc', '')
      const rec = el('div', 'ch-record', '')
      const reward = el('div', 'ch-record', '')
      const actions = el('div', 'ch-actions')
      const enter = el('button', 'btn ch-btn', '进入挑战')
      const exit = el('button', 'btn', '退出挑战')
      enter.addEventListener('click', () => enterChallenge(c.id))
      exit.addEventListener('click', () => exitChallenge())
      actions.append(enter, exit)
      card.append(title, desc, rec, reward, actions)
      grid.appendChild(card)
      return { c, card, desc, rec, reward, enter, exit }
    })
    root.appendChild(grid)

    return function (s) {
      const mode = s.meta.settings.challengeDesc
      const der = getDerived()
      for (const r of refs) {
        r.desc.innerHTML = (mode === 'detailed' ? r.c.detailed : r.c.simple)
          + '<br><span class="kv">奖励：' + r.c.reward + '</span>'
        const label = r.c.id === 3 ? '最高可获乘法能量' : '最高数值'
        r.rec.textContent = `纪录（${label}）：${fmt(s.ch.record[r.c.id])}`
        // 具体奖励乘数
        if (r.c.id === 0) {
          const b = ch1ExpBonus(s)
          let txt = `奖励乘数：加法指数 +${Number(b.toFixed(3))}`
          r.reward.textContent = txt
        } else if (r.c.id === 1) {
          r.reward.textContent = `奖励乘数：数值×${fmt(ch2NumberMult(s))}`
        } else if (r.c.id === 2) {
          r.reward.textContent = `奖励乘数：数值×${fmt(ch3NumberMult(s))}`
        } else {
          r.reward.textContent = `奖励乘数：乘法能量×${fmt(ch4MeMult(s))}`
        }
        const active = s.ch.active === r.c.id
        r.card.classList.toggle('active', active)
        r.card.classList.toggle('done', !!s.ch.completed[r.c.id])
        r.enter.textContent = active ? '挑战进行中（再次进入将刷新重置）' : '进入挑战'
      }
    }
  }
})

import { getState as stateLazy } from '../../core/engine.js'
