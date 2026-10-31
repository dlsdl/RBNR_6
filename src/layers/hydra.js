// hydra.js —— 第5层 · 九头蛇：九头蛇重置 / 九头蛇引擎（转生·飞升·超越·轮回）/ U5-1~U5-16
// 重置需求：序数 ω^ω（序数值 = 底数^底数）；公式 floor(序数值^(1/底数) - 底数 + 1)。
// 重置第4层除循环之外的内容和数论研究3（U5-3 保留序数升级，M6-6 保留数论研究3）。
import { M, MZERO, MONE, mmin,mpow, mmul, madd, msub, mdiv, mfloor, mlog, fmtM, mgte, mlt, mToNum } from '../core/metanum.js'
import { registerMany, owned } from '../core/ordbuy.js'
import { addProducer, addAutoBuyer, getState } from '../core/engine.js'
import { addTab } from '../ui/tabs.js'
import { mountOrdBuyables } from '../ui/ordbuyables.js'
import { addResetBtn } from '../ui/resetbtns.js'
import { el } from '../ui/dom.js'
import { emit, EVT } from '../core/events.js'
import { registerWatcher } from '../core/watchers.js'
import { baseOf, addOrdMult, addOrdExp, ordV, BOLD_UPS } from '../core/ordinal.js'
import { mountHydraGame } from './hydragame.js'
import { getState as getS } from '../core/engine.js'
import { mountDilution, heCostMult, dilBlocksHe, dilBlocksEngine } from './dilute.js'
import { u54Mult } from './research/nt4.js'
import { heGainMult } from './nonrec/core.js'

export const HE_NAME = (s) => (s.he.charged ? '充能九头蛇能量' : '九头蛇能量')

// 稀释溶剂2：九头蛇升级成本 ^(1.15^等级)
const HC = (v) => (s) => mmul(M(v), heCostMult(s))

// ---- 九头蛇重置 ----
export function hydraPreview(s) {
  const b = baseOf(s)
  const inner = s.ord.value.root(b)
  const g = mfloor(msub(inner, b)).add(1)
  return g.gt(0) ? g : MZERO
}

export function canHydraReset(s) {
  return s.unlock.hydra && !s.he.dil.active && s.ord.value.gte(ordV.omegaOmega(baseOf(s)))
}

export function doHydraReset(s) {
  if (!canHydraReset(s) || dilBlocksHe(s)) return
  const gain = mmul(hydraPreview(s), heGainMult(s))
  s.he.energy = madd(s.he.energy, gain)
  s.he.total = madd(s.he.total, gain)
  s.ord.value = MZERO
  // 重置第4层除循环之外的内容：prss 升级（U5-3 保留全部；加粗解锁性升级永不重置）
  if ((s.up['U5-2'] || 0) === 0) {
    for (const id of Object.keys(s.up)) if (/^U4-/.test(id) && !BOLD_UPS.has(id)) s.up[id] = 0
  }
  // 数论研究3（M6-6：非递归重置 6 次后保留；U4-4 加粗 ⇒ 解锁保持）
  if ((s.up['U5-3'] || 0) === 0 && s.ne.resets < 6) {
    s.nt3 = { x: M(11), x31: MONE, x32: MONE, x33: MONE, t31: MONE, t32: MONE, t33: MONE }
    for (const id of Object.keys(s.up)) if (/^NT3-/.test(id)) s.up[id] = 0
    if (!(s.up['U4-4'] > 0)) s.unlock.nt3 = false
  }
  emit(EVT.TOAST, { text: `九头蛇重置：获得 ${fmtM(gain)} ${HE_NAME(s)}。` })
}

// ---- 九头蛇引擎 ----
const engineDefs = [
  { key: 'trans', label: '转生', unlock: 'U5-5', auto: 'U5-9', src: '能量' },
  { key: 'asc', label: '飞升', unlock: 'U5-6', auto: 'U5-10', src: '转生值' },
  { key: 'beyond', label: '超越', unlock: 'U5-7', auto: 'U5-11', src: '飞升值' },
  { key: 'rebirth', label: '轮回', unlock: 'U5-8', auto: 'U5-12', src: '超越值' }
]

// 引擎指数：1+log₂(值+1)/10，再开 0.5 / 0.25 次方（全程 MetaNum）
function ascIndex(s) {
  if (s.he.asc.lte(0)) return MONE
  return mmin(2, mpow(madd(MONE, mdiv(mlog(madd(s.he.asc, 1), 2), 10)), 0.5))
}
function rebirthIndex(s) {
  if (s.he.rebirth.lte(0)) return MONE
  return mmin(2, mpow(madd(MONE, mdiv(mlog(madd(s.he.rebirth, 1), 2), 10)), 0.25))
}

// 引擎重置值对其它资源的加成公式（实时数值，供页面显示）
const ENGINE_BONUS = {
  trans: (s) => {
    const v = s.he.trans
    return `加成：转生乘数 =(转生值+1)= ${fmtM(madd(v, 1))}，序数值增加速度 ×该乘数。`
  },
  asc: (s) => {
    return `加成：飞升指数 = 1+log₂(飞升值+1)/10 ^0.5 = ${fmtM(ascIndex(s))}，序数值增加速度 ^该指数。`
  },
  beyond: (s) => {
    const v = s.he.beyond
    const mult = mpow(madd(v, 1), 0.5)
    return `加成：超越乘数 = 超越值+1 = ${fmtM(madd(v, 1))}，转生值/飞升值获取数量 ×超越乘数^0.5（= ${fmtM(mult)}）。`
  },
  rebirth: (s) => {
    const v = s.he.rebirth
    return `加成：轮回指数 = 1+log₂(轮回值+1)/10 ^0.25 = ${fmtM(rebirthIndex(s))}，转生值/飞升值获取数量 ^轮回指数^0.25。`
  }
}

// 转生值/飞升值获取：受超越乘数 (超越值+1)^0.5 与轮回指数 (log10(轮回值+1)/10)^0.25 影响
// M6-3：各种值 ×(1+非递归重置次数)；NT4-U5/U7：前2/后2种重置的值获取 ×log₁₀(九头蛇能量+1)
function engineGain(s, key) {
  if (dilBlocksEngine(s)) return MZERO // 溶剂7：天堂已满
  let mult = MONE, exp = MONE
  if (s.he.beyond.gt(0) && (key === 'trans' || key === 'asc')) mult = mpow(madd(s.he.beyond, 1), 0.5)
  if (s.he.rebirth.gt(0) && (key === 'trans' || key === 'asc')) exp = rebirthIndex(s)
  if (s.ne && s.ne.resets >= 3) mult = mmul(mult, 1 + s.ne.resets)
  const heLog = mgte(mlog(madd(s.he.energy, 1)), 1) ? mlog(madd(s.he.energy, 1), 10) : MONE
  if (s.up['NT4-U5'] > 0 && (key === 'trans' || key === 'asc')) mult = mmul(mult, heLog)
  if (s.up['NT4-U7'] > 0 && (key === 'beyond' || key === 'rebirth')) mult = mmul(mult, heLog)
  const src = key === 'trans' ? s.he.energy
    : key === 'asc' ? s.he.trans
      : key === 'beyond' ? s.he.asc
        : s.he.beyond
  const base = mfloor(mdiv(src, 1000))
  if (base.lte(0)) return MZERO
  return mfloor(mmul(base, mpow(mult, exp)))
}

function doEngineReset(s, key) {
  const gain = engineGain(s, key)
  if (gain.lte(0)) return
  s.he[key] = madd(s.he[key], gain)
  if (key === 'trans') s.he.energy = MZERO
  else if (key === 'asc') { s.he.trans = MZERO; s.he.energy = MZERO }
  else if (key === 'beyond') { s.he.asc = MZERO; s.he.trans = MZERO; s.he.energy = MZERO }
  else { s.he.beyond = MZERO; s.he.asc = MZERO; s.he.trans = MZERO; s.he.energy = MZERO }
}

// 自动引擎（U5-9~12：自动获得且不再重置）
addProducer((s, _d, dt) => {
  if (!s.unlock.hydra) return
  const autoMap = { trans: 'U5-9', asc: 'U5-10', beyond: 'U5-11', rebirth: 'U5-12' }
  for (const [key, id] of Object.entries(autoMap)) {
    if (s.up[id] > 0) {
      const per = engineGain(s, key)
      if (per.gt(0)) s.he[key] = madd(s.he[key], mmul(per, dt))
    }
  }
})

// U5-4：每秒获得重置时能获得的九头蛇能量的 1%（数论研究4 再 ×τ₄；M6-4：非递归重置 4 次后变 100%）
addProducer((s, _d, dt) => {
  if (!s.unlock.hydra || (s.up['U5-4'] || 0) === 0 || dilBlocksHe(s)) return
  const g = hydraPreview(s)
  if (g.gt(0)) {
    const frac = s.ne && s.ne.resets >= 4 ? 1 : 0.01
    const rateSec = mmul(mmul(g, heGainMult(s)), mmul(frac, u54Mult(s)))
    const amt = mmul(rateSec, dt)
    s.he.energy = madd(s.he.energy, amt)
    s.he.total = madd(s.he.total, amt)
    s.res.rate.he = rateSec
  }
})

// ---- 序数速度贡献 ----
addOrdMult((s) => {
  if (!s.unlock.hydra) return M(1)
  let m = M(1)
  if ((s.up['U5-1'] || 0) > 0) {
    let e = 0.5
    if ((s.up['U6-3'] || 0) > 0) e += 0.25 // U6-3：指数 +0.25
    if ((s.up['NT4-U2'] || 0) > 0) e += 0.25 // NT4-U2：指数 +0.25
    m = mmul(mmul(m, mpow(s.he.total, e)), (s.up['U6-2'] || 0) > 0 ? 40 : 4)// U6-2：U5-1 变成 ×10
  }
  if (s.he.trans.gt(0)) m = mmul(m, madd(s.he.trans, 1)) // 转生乘数
  return m
})
addOrdExp((s) => {
  if (!s.unlock.hydra) return 1
  if (s.he.asc.gt(0)) {
    const n = mToNum(ascIndex(s))
    return isFinite(n) ? Math.max(1, n) : 1e300
  }
  return 1
})

// ---- U5 升级 ----
const DEFS = [
  { id: 'U5-1', title: 'U5-1', curr: () => 'he', max: () => 1, desc: '累计九头蛇能量提升序数值增加速度 ×4×能量^0.5。', priceText: () => '1', price: HC(1), unlocked: (s) => s.unlock.hydra },
  { id: 'U5-2', title: 'U5-2', curr: () => 'he', max: () => 1, desc: '九头蛇重置时保留序数升级。', priceText: () => '10', price: HC(10), unlocked: (s) => s.unlock.hydra },
  { id: 'U5-3', title: 'U5-3', curr: () => 'he', max: () => 1, desc: '九头蛇重置时保留数论研究3升级。', priceText: () => '100', price: HC(100), unlocked: (s) => s.unlock.hydra },
  { id: 'U5-4', title: 'U5-4', curr: () => 'he', max: () => 1, desc: '每秒获得重置时能获得的九头蛇能量的 1%。', priceText: () => '1e5', price: HC('1e5'), unlocked: (s) => s.unlock.hydra },
  { id: 'U5-5', title: 'U5-5', curr: () => 'he', max: () => 1, desc: '<b>解锁转生。</b>', priceText: () => '1e3', price: HC(1000), unlocked: (s) => s.unlock.hydra },
  { id: 'U5-6', title: 'U5-6', curr: () => 'he', max: () => 1, desc: '<b>解锁飞升。</b>', priceText: () => '1e6', price: HC('1e6'), unlocked: (s) => s.unlock.hydra },
  { id: 'U5-7', title: 'U5-7', curr: () => 'he', max: () => 1, desc: '<b>解锁超越。</b>', priceText: () => '1e9', price: HC('1e9'), unlocked: (s) => s.unlock.hydra },
  { id: 'U5-8', title: 'U5-8', curr: () => 'he', max: () => 1, desc: '<b>解锁轮回。</b>', priceText: () => '1e12', price: HC('1e12'), unlocked: (s) => s.unlock.hydra },
  { id: 'U5-9', title: 'U5-9', curr: () => 'he', max: () => 1, desc: '每秒自动获得重置时能获得转生值。', priceText: () => '1e7', price: HC('1e7'), unlocked: (s) => s.unlock.hydra },
  { id: 'U5-10', title: 'U5-10', curr: () => 'he', max: () => 1, desc: '每秒自动获得重置时能获得飞升值。', priceText: () => '1e10', price: HC('1e10'), unlocked: (s) => s.unlock.hydra },
  { id: 'U5-11', title: 'U5-11', curr: () => 'he', max: () => 1, desc: '每秒自动获得重置时能获得超越值。', priceText: () => '1e14', price: HC('1e14'), unlocked: (s) => s.unlock.hydra },
  { id: 'U5-12', title: 'U5-12', curr: () => 'he', max: () => 1, desc: '每秒自动获得重置时能获得轮回值。', priceText: () => '1e17', price: HC('1e17'), unlocked: (s) => s.unlock.hydra },
  { id: 'U5-13', title: 'U5-13', curr: () => 'he', max: () => 1, bold: true, desc: '<b>解锁数论研究4（增长模式）。</b>', priceText: () => '1e15', price: HC('1e15'), unlocked: (s) => s.unlock.hydra, onBuy: (s) => { if (!s.unlock.nt4) { s.unlock.nt4 = true; emit(EVT.UNLOCK, { name: '数论研究4' }) } } },
  { id: 'U5-14', title: 'U5-14', curr: () => 'he', max: () => 1, desc: '序数底数减少 1。', priceText: () => '1e4', price: HC('1e4'), unlocked: (s) => s.unlock.hydra },
  { id: 'U5-15', title: 'U5-15', curr: () => 'he', max: () => 1, desc: '序数底数再次减少 1（最低到 4）。', priceText: () => '1e8', price: HC('1e8'), unlocked: (s) => s.unlock.hydra, canBuy: (s) => (s.up['U5-14'] || 0) > 0 },
  { id: 'U5-16', title: 'U5-16', curr: () => 'he', max: () => 1, bold: true, desc: '<b>解锁砍蛇游戏。</b>', priceText: () => '1e20', price: HC('1e20'), unlocked: (s) => s.unlock.hydra, onBuy: (s) => { if (!s.unlock.hydraGame) { s.unlock.hydraGame = true; emit(EVT.UNLOCK, { name: '砍蛇游戏' }) } } }
]
registerMany(DEFS)

// ---- 重置按钮（插入重置栏最前 = 最左） ----
addResetBtn({
  type: 'hydra', label: '九头蛇重置', cls: 'reset-hydra', order: 30,
  show: (s) => s.unlock.hydra,
  gainText: (s) => `+${fmtM(hydraPreview(s))}`,
  canReset: (s) => canHydraReset(s) && hydraPreview(s).gte(1),
  onClick: (s) => doHydraReset(s)
})

// ---- 选项卡 ----
addTab({ id: 'g5', title: '九头蛇', order: 6, show: (s) => s.unlock.hydra, mount: () => () => {} })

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
      const transMult = madd(s.he.trans, 1)
      const ascExp = ascIndex(s)
      const beyondMult = mpow(madd(s.he.beyond, 1), 0.5)
      const rebirthExp = rebirthIndex(s)
      info.innerHTML = `${HE_NAME(s)}：<b>${fmtM(s.he.energy)}</b>（累计 ${fmtM(s.he.total)}）<br/>`
        + `九头蛇重置需求：序数 ω^ω = <b>${fmtM(ordV.omegaOmega(b))}</b>（底数 ${b}）<br/>`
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
          : `将 1000 ${srcName} 转化为 1 ${r.e.label}值。当前 ${r.e.label}值：<b>${cur}</b>。`)
          + `<br/>${bonus}`
        r.btn.disabled = auto || gain.lte(0)
        r.btn.textContent = auto ? '自动中' : `${r.e.label}（+${fmtM(gain)}）`
      }
      update(s)
    }
  }
})

// 砍蛇游戏 / 稀释 子选项卡
addTab({ id: 'hydragame', title: '砍蛇游戏', parent: 'g5', order: 1, show: (s) => s.unlock.hydraGame, mount: mountHydraGame })
addTab({ id: 'dilute', title: '稀释', parent: 'g5', order: 2, show: (s) => s.unlock.dilute, mount: mountDilution })
