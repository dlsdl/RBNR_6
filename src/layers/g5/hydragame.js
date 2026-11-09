// hydragame.js —— 第5层 · 砍蛇游戏
// 九头蛇长度逐级增长（击败第 n 个所需砍伐次数按 Hardy 式层级暴涨）；
// 击败第 n 个解锁第 n+1 个。普通模式自动按最优解砍，挑战模式按最劣解砍（速率减半）。
// 策划案基准：第4个九头蛇需 2.656e13597 次，第5个需 EE7e13596 次。
import { M, MZERO, MONE, mpow, mmul, madd, mdiv, fmtM } from '../../core/metanum.js'
import { registerMany, buy as ordBuy } from '../../core/ordbuy.js'
import { addProducer, addAutoBuyer, getState } from '../../core/engine.js'
import { getState as getS } from '../../core/engine.js'
import { addTab } from '../../ui/tabs.js'
import { mountOrdBuyables } from '../../ui/ordbuyables.js'
import { el, clear } from '../../ui/dom.js'
import { emit, EVT } from '../../core/events.js'

// 击败第 n 个九头蛇所需砍伐次数（1~3 为小值，4/5 采用策划案数值，之后每级多2层 10^）
const NEEDED_4 = M('2.656E13597')
const NEEDED_5 = (() => { const v = mpow(M(10), M('7e13596')); return mpow(M(10), v) })()
export function chopsNeeded(n) {
  if (n <= 1) return M(1)
  if (n === 2) return M(3)
  if (n === 3) return M(37)
  if (n === 4) return NEEDED_4
  if (n === 5) return NEEDED_5
  let v = M('7e13596')
  for (let i = 0; i < n - 4; i++) v = mpow(M(10), mpow(M(10), v))
  return v
}

// 九头蛇结构示意：用 CSS 节点 + 连线绘制（不再用等宽文本）
function buildHydraTree(n) {
  const wrap = el('div', 'hydra-tree')
  const depth = Math.min(Math.max(1, n), 6)
  // 自上而下排列，最底部为根节点
  for (let i = depth; i >= 1; i--) {
    const row = el('div', 'hydra-level')
    if (i === 1) {
      row.appendChild(el('div', 'hydra-node root', '根'))
    } else {
      row.appendChild(el('div', 'hydra-node', `节${i}`))
      if (i % 2 === 0) row.appendChild(el('div', 'hydra-branch'))
      if (i % 3 === 0) row.appendChild(el('div', 'hydra-branch'))
    }
    wrap.appendChild(row)
    if (i > 1) wrap.appendChild(el('div', 'hydra-link'))
  }
  return wrap
}

// ---- 自动砍头机升级（九头蛇的头定价，策划案 U5H-1~10） ----
const DEFS = [
  { id: 'U5H-1', title: 'U5H-1', curr: () => 'hd', max: () => Infinity, desc: '每秒 +1 自动砍次数。', geo: { base: () => M(1), rate: 2 }, unlocked: (s) => s.he.autoChop },
  { id: 'U5H-2', title: 'U5H-2', curr: () => 'hd', max: () => 1, desc: '每秒自动砍次数 ×累计砍次数^0.5。', priceText: () => '1e3', price: () => M('1e3'), unlocked: (s) => s.he.autoChop },
  { id: 'U5H-3', title: 'U5H-3', curr: () => 'hd', max: () => 1, desc: 'U5H-2 的指数变成 0.8。', priceText: () => '2e6', price: () => M('2e6'), unlocked: (s) => s.he.autoChop },
  { id: 'U5H-4', title: 'U5H-4', curr: () => 'hd', max: () => 1, desc: 'U5H-2 的指数变成 0.9。', priceText: () => '5e15', price: () => M('5e15'), unlocked: (s) => s.he.autoChop },
  { id: 'U5H-5', title: 'U5H-5', curr: () => 'hd', max: () => 1, desc: '自动购买 U5H-1。', priceText: () => '9e15', price: () => M('9e15'), unlocked: (s) => s.he.autoChop },
  { id: 'U5H-6', title: 'U5H-6', curr: () => 'hd', max: () => 1, desc: 'U5H-2 的指数变成 0.95。', priceText: () => '1e32', price: () => M('1e32'), unlocked: (s) => s.he.autoChop },
  { id: 'U5H-7', title: 'U5H-7', curr: () => 'hd', max: () => 1, desc: 'U5H-2 的指数变成 0.98。', priceText: () => '2e62', price: () => M('2e62'), unlocked: (s) => s.he.autoChop },
  { id: 'U5H-8', title: 'U5H-8', curr: () => 'hd', max: () => 1, desc: 'U5H-2 的指数变成 0.99。', priceText: () => '5e152', price: () => M('5e152'), unlocked: (s) => s.he.autoChop },
  { id: 'U5H-9', title: 'U5H-9', curr: () => 'hd', max: () => 1, desc: '九头蛇能量加成每秒自动砍次数 ×(1+九头蛇能量)。', priceText: () => '1e303', price: () => M('1e303'), unlocked: (s) => s.he.autoChop },
  { id: 'U5H-10', title: 'U5H-10', curr: () => 'hd', max: () => 1, desc: 'U5H-2 的指数变成 1。', priceText: () => '1e2250', price: () => M('1e2250'), unlocked: (s) => s.he.autoChop }
]
registerMany(DEFS)

const EXP_BY_UP = { 'U5H-3': 0.8, 'U5H-4': 0.9, 'U5H-6': 0.95, 'U5H-7': 0.98, 'U5H-8': 0.99, 'U5H-10': 1 }
const EXP_ORDER = ['U5H-10', 'U5H-8', 'U5H-7', 'U5H-6', 'U5H-4', 'U5H-3']
function u5hExp(s) {
  for (const id of EXP_ORDER) if ((s.up[id] || 0) > 0) return EXP_BY_UP[id]
  return 0.5
}

// 每秒自动砍次数（全程 MetaNum，累计砍伐很大时不会溢出）
export function chopRate(s) {
  if (!s.unlock.hydraGame) return MZERO
  let rate = M(1 + (s.up['U5H-1'] || 0))
  if ((s.up['U5H-2'] || 0) > 0) {
    rate = mmul(rate, mpow(M(s.he.chopsTotal), u5hExp(s)))
  }
  if ((s.up['U5H-9'] || 0) > 0) {
    rate = mmul(rate, madd(MONE, s.he.energy))
  }
  if (s.he.mode === 'challenge') rate = mmul(rate, 0.5)
  if (s.he.dil.active && (s.he.dil.solvents[8] || 0) > 0) rate = mdiv(rate, 1000)
  return rate
}

// ---- 砍伐推进 ----
addProducer((s, _d, dt) => {
  if (!s.unlock.hydraGame || !s.he.autoChop) return
  const rate = chopRate(s)
  if (rate.lte(0)) return
  const add = mmul(rate, dt)
  s.he.chops = madd(s.he.chops, add)
  s.he.chopsTotal = madd(s.he.chopsTotal, add)
  s.he.heads = madd(s.he.heads, add)
  checkDefeat(s)
})

// 手动砍一刀
export function chopOnce(s) {
  if (!s.unlock.hydraGame) return
  s.he.chops = madd(s.he.chops, 1)
  s.he.chopsTotal = madd(s.he.chopsTotal, 1)
  s.he.heads = madd(s.he.heads, 1)
  checkDefeat(s)
}

function checkDefeat(s) {
  const need = chopsNeeded(s.he.hydra)
  if (s.he.chops.gte(need)) {
    s.he.hydra++
    s.he.chops = MZERO
    emit(EVT.TOAST, { text: `击败了第 ${s.he.hydra - 1} 个九头蛇！（共砍 ${fmtM(need)} 次）解锁第 ${s.he.hydra} 个。`, cls: 'ms' })
    // 击败第 3 个后解锁自动砍头机（下一次九头蛇编号为 4）
    if (s.he.hydra === 4 && !s.he.autoChop) {
      s.he.autoChop = true
      emit(EVT.UNLOCK, { name: '自动砍头机' })
    }
    // 击败第 4 个后解锁稀释（下一次九头蛇编号为 5）
    if (s.he.hydra === 5 && !s.unlock.dilute) {
      s.unlock.dilute = true
      emit(EVT.UNLOCK, { name: '稀释' })
    }
  }
}

// 自动购买 U5H-1（U5H-5）
addAutoBuyer((s) => {
  if (!s.unlock.hydraGame) return
  if ((s.up['U5H-5'] || 0) > 0) ordBuy('U5H-1', 'max')
}, false)

// ---- 选项卡 ----
export function mountHydraGame(root) {
  root.insertAdjacentHTML('beforeend',
    '<h2>砍蛇游戏</h2><div class="tab-quote">九头蛇游戏的规则：andrejbauer/hydra。每手动或自动砍 1 次获得 1 个九头蛇的头。</div>')
  const info = el('div', 'kv', '')
  const chopBtn = el('button', 'special-btn', '砍一刀（+1 九头蛇的头）')
  chopBtn.addEventListener('click', () => chopOnce(getS()))
  const modeBtn = el('button', 'btn', '切换为挑战模式（最劣解）')
  modeBtn.addEventListener('click', () => {
    const s = getS()
    s.he.mode = s.he.mode === 'challenge' ? 'normal' : 'challenge'
  })
  const treeBox = el('div', 'hydra-tree-box')
  root.append(info, chopBtn, modeBtn, treeBox)
  root.appendChild(el('h3', '', '自动砍头机升级'))
  const update = mountOrdBuyables(root, DEFS, { cols: 4 })
  let treeKey = ''
  return (s) => {
    const need = chopsNeeded(s.he.hydra)
    info.innerHTML = `当前：第 <b>${s.he.hydra}</b> 个九头蛇 ｜ 模式：<b>${s.he.mode === 'challenge' ? '挑战（最劣解）' : '普通（最优解）'}</b><br/>`
      + `九头蛇的头：<b>${fmtM(s.he.heads)}</b> ｜ 本次已砍：${fmtM(s.he.chops)} / <b>${fmtM(need)}</b><br/>`
      + `累计砍伐：${fmtM(s.he.chopsTotal)} ｜ 自动砍头机：${s.he.autoChop ? `<b>+${fmtM(chopRate(s))}</b>/秒` : '击败第 3 个九头蛇后解锁'}`
    modeBtn.textContent = s.he.mode === 'challenge' ? '切换为普通模式（最优解）' : '切换为挑战模式（最劣解）'
    // 结构示意只在九头蛇编号变化时重建（避免每帧 DOM 抖动）
    const key = `${Math.min(s.he.hydra, 6)}|${s.he.hydra > 6 ? 'big' : ''}`
    if (key !== treeKey) {
      treeKey = key
      clear(treeBox)
      if (s.he.hydra > 6) treeBox.appendChild(el('div', 'tab-hint', `第 ${s.he.hydra} 个九头蛇结构过于庞大，以下为截断示意：`))
      treeBox.appendChild(buildHydraTree(s.he.hydra))
    }
    update(s)
  }
}

addTab({ id: 'hydragame', title: '砍蛇游戏', parent: 'g5', order: 1, show: (s) => s.unlock.hydraGame, mount: mountHydraGame })
