// g5/engine.js —— 第5层 · 九头蛇引擎子选项卡（含 U5 升级）
import { M, MZERO, MONE, mpow, mmul, madd, mdiv, mlog, mmin, fmtM } from '../../core/metanum.js'
import { registerMany } from '../../core/ordbuy.js'
import { addTab } from '../../ui/tabs.js'
import { mountOrdBuyables } from '../../ui/ordbuyables.js'
import { el } from '../../ui/dom.js'
import { emit, EVT } from '../../core/events.js'
import { baseOf, ordV, addOrdMult, addOrdExp, hydraCumOrd } from '../../core/ordinal.js'
import { getState as getS } from '../../core/engine.js'
import {
  HE_NAME, HC, engineDefs, ENGINE_BONUS, engineGain, transIndex, ascIndex, beyondIndex, rebirthIndex, doEngineReset
} from './core.js'

// ---- U5 升级 ----
const DEFS = [
  { id: 'U5-1', title: 'U5-1', curr: () => 'he', max: () => 1, desc: '累计九头蛇能量提升序数值增加速度 ×(1+log2(能量+1))²。', priceText: () => '1', price: HC(1), unlocked: (s) => s.unlock.hydra },
  { id: 'U5-2', title: 'U5-2', curr: () => 'he', max: () => 1, desc: '九头蛇重置时保留序数升级。', priceText: () => '10', price: HC(10), unlocked: (s) => s.unlock.hydra },
  { id: 'U5-3', title: 'U5-3', curr: () => 'he', max: () => 1, desc: '九头蛇重置时保留数论研究3升级。', priceText: () => '100', price: HC(100), unlocked: (s) => s.unlock.hydra },
  { id: 'U5-4', title: 'U5-4', curr: () => 'he', max: () => 1, desc: '每秒获得重置时能获得的九头蛇能量的 1%。', priceText: () => '1e5', price: HC('1e5'), unlocked: (s) => s.unlock.hydra },
  { id: 'U5-5', title: 'U5-5', curr: () => 'he', max: () => 1, desc: '<b>解锁转生。</b>', priceText: () => '1e3', price: HC(1000), unlocked: (s) => s.unlock.hydra },
  { id: 'U5-6', title: 'U5-6', curr: () => 'he', max: () => 1, desc: '<b>解锁飞升。</b>', priceText: () => '1e6', price: HC('1e6'), unlocked: (s) => s.unlock.hydra },
  { id: 'U5-7', title: 'U5-7', curr: () => 'he', max: () => 1, desc: '<b>解锁超越。</b>', priceText: () => '1e9', price: HC('1e9'), unlocked: (s) => s.unlock.hydra },
  { id: 'U5-8', title: 'U5-8', curr: () => 'he', max: () => 1, desc: '<b>解锁轮回。</b>', priceText: () => '1e12', price: HC('1e12'), unlocked: (s) => s.unlock.hydra },
  { id: 'U5-9', title: 'U5-9', curr: () => 'he', max: () => 1, desc: '每秒自动获得重置时能获得转生值。', priceText: () => '1e7', price: HC('1e7'), unlocked: (s) => s.unlock.hydra },
  { id: 'U5-10', title: 'U5-10', curr: () => 'he', max: () => 1, desc: '每秒自动获得重置时能获得飞升值。', priceText: () => '1e10', price: HC('1e10'), unlocked: (s) => s.unlock.hydra },
  { id: 'U5-11', title: 'U5-11', curr: () => 'he', max: () => 1, desc: '每秒自动获得重置时能获得超越值。', priceText: () => '1e13', price: HC('1e13'), unlocked: (s) => s.unlock.hydra },
  { id: 'U5-12', title: 'U5-12', curr: () => 'he', max: () => 1, desc: '每秒自动获得重置时能获得轮回值。', priceText: () => '1e14', price: HC('1e14'), unlocked: (s) => s.unlock.hydra },
  { id: 'U5-13', title: 'U5-13', curr: () => 'he', max: () => 1, bold: true, desc: '<b>解锁数论研究4（增长模式）。</b>', priceText: () => '1e11', price: HC('1e11'), unlocked: (s) => s.unlock.hydra, onBuy: (s) => { if (!s.unlock.nt4) { s.unlock.nt4 = true; emit(EVT.UNLOCK, { name: '数论研究4' }) } } },
  { id: 'U5-14', title: 'U5-14', curr: () => 'he', max: () => 1, desc: '序数底数减少 1。', priceText: () => '1e4', price: HC('1e4'), unlocked: (s) => s.unlock.hydra },
  { id: 'U5-15', title: 'U5-15', curr: () => 'he', max: () => 1, desc: '序数底数再次减少 1（最低到 4）。', priceText: () => '1e8', price: HC('1e8'), unlocked: (s) => s.unlock.hydra, canBuy: (s) => (s.up['U5-14'] || 0) > 0 },
  { id: 'U5-16', title: 'U5-16', curr: () => 'he', max: () => 1, bold: true, desc: '<b>解锁砍蛇游戏。</b>', priceText: () => '1e15', price: HC('1e15'), unlocked: (s) => s.unlock.hydra, onBuy: (s) => { if (!s.unlock.hydraGame) { s.unlock.hydraGame = true; emit(EVT.UNLOCK, { name: '砍蛇游戏' }) } } }
]
registerMany(DEFS)
registerMany(DEFS)

// ---- 选项卡 ----
// 组选项卡在 g5/index.js 注册

addTab({
  id: 'hydra', title: '九头蛇引擎', parent: 'g5', order: 0, show: (s) => s.unlock.hydra,
  mount(root) {
    root.insertAdjacentHTML('beforeend',
      '<h2>九头蛇引擎</h2><div class="tab-quote">我们必须想象赫拉克勒斯是幸福的。——用户1986Ω</div>')
    const info = el('div', 'kv', '')
    root.appendChild(info)
    root.appendChild(el('h3', '', '引擎重置'))
    const engGrid = el('div', 'buy-grid')
    engGrid.style.setProperty('--cols', '4')
    const engRefs = engineDefs.map((e, i) => {
      const card = el('div', 'buy-card')
      const title = el('div', 'buy-title', e.label)
      const desc = el('div', 'buy-desc', '')
      const btn = el('button', 'buy-cost', '')
      btn.addEventListener('click', () => { const s = getS(); if ((s.up[e.unlock] || 0) > 0) doEngineReset(s, e.key) })
      card.append(title, desc, btn)
      engGrid.appendChild(card)
      return { e, i, card, desc, btn }
    })
    root.appendChild(engGrid)
    root.appendChild(el('h3', '', '九头蛇升级'))
    const update = mountOrdBuyables(root, DEFS, { cols: 4 })
    return (s) => {
      const b = baseOf(s)
      // 引擎四值对序数值/引擎获取的加成公式（全部用 format-metanum 显示）
      const transMult = transIndex(s)
      const ascExp = ascIndex(s)
      const beyondMult = beyondIndex(s)
      const rebirthExp = rebirthIndex(s)
      info.innerHTML = `${HE_NAME(s)}：<b>${fmtM(s.he.energy)}</b>（累计 ${fmtM(s.he.total)}）<br/>`
        + `本次九头蛇重置累计序数值：<b>${fmtM(hydraCumOrd(s))}</b> ｜ 九头蛇重置需求：序数 ω^ω = <b>${fmtM(ordV.omegaOmega(b))}</b>（底数 ${b}）<br/>`
        + `<b>引擎加成：</b>序数值增加速度 ×转生乘数 ${fmtM(transMult)}、^飞升指数 ${fmtM(ascExp)}<br/>`
        + `转生值/飞升值获取数量 ×超越乘数 ${fmtM(beyondMult)}、^轮回指数 ${fmtM(rebirthExp)}`
      for (const r of engRefs) {
        const unlocked = (s.up[r.e.unlock] || 0) > 0
        r.card.style.display = unlocked ? '' : 'none'
        if (!unlocked) continue
        const auto = (s.up[r.e.auto] || 0) > 0
        const gain = engineGain(s, r.e.key)
        const srcName = r.i === 0 ? HE_NAME(s) : `${engineDefs[r.i - 1].label}值`
        const cur = fmtM(s.he[r.e.key])
        const bonus = ENGINE_BONUS[r.e.key](s)
        r.desc.innerHTML = (auto
          ? `自动获得中（+${fmtM(gain)}/秒），不再重置任何东西。当前 ${r.e.label}值：<b>${cur}</b>。`
          : `将 1000 ${srcName} 转化为 1 ${r.e.label}值。<br />当前 ${r.e.label}值：<b>${cur}</b>。`)
          + `<br/>${bonus}`
        r.btn.disabled = auto || gain.lte(0)
        r.btn.textContent = auto ? '自动中' : `${r.e.label}（+${fmtM(gain)}）`
      }
      update(s)
    }
  }
})

// 砍蛇游戏 / 稀释 子选项卡分别在 hydragame.js / dilute.js 注册
