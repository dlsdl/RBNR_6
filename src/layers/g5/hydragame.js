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
import { makeChain, cloneNode, cutLeaf, countLeaves, firstLeafPath } from './hydratree.js'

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

// 第 n 个九头蛇：树根上方一条长度为 n 的链（自动砍头机解锁后仅作展示）
function buildHydraTree(n) {
  const wrap = el('div', 'hydra-tree')
  const depth = Math.min(Math.max(1, n), 4)
  const truncated = n > 4
  // 自上而下排列，最底部为根节点
  for (let i = depth+1; i >= 1; i--) {
    const row = el('div', 'hydra-level')
    if (i === 1) {
      row.appendChild(el('div', 'hydra-node root', '根'))
    } else {
      const top = i === depth+1
      const label = top ? (truncated ? '…' : '头') : '节'
      row.appendChild(el('div', 'hydra-node' + (top && !truncated ? ' leaf-display' : ''), label))
    }
    wrap.appendChild(row)
    if (i > 1) wrap.appendChild(el('div', 'hydra-link'))
  }
  return wrap
}

// 可手动游玩的九头蛇树：叶节点（头）可点击，子节点从左到右按固定顺序排列
function buildSubtree(node, isRoot, path, onCut) {
  const sub = el('div', 'hydra-subtree')
  if (isRoot) {
    sub.appendChild(el('div', 'hydra-node root', '根'))
  } else if (node.children.length === 0) {
    const btn = el('button', 'hydra-node leaf', '头')
    btn.type = 'button'
    btn.title = '点击砍掉这个头'
    btn.addEventListener('click', () => onCut(path.slice()))
    sub.appendChild(btn)
  } else {
    sub.appendChild(el('div', 'hydra-node', '节'))
  }
  if (node.children.length > 0) {
    sub.appendChild(el('div', 'hydra-link'))
    const row = el('div', 'hydra-children')
    node.children.forEach((ch, i) => {
      const wrap = el('div', 'hydra-child')
      wrap.appendChild(buildSubtree(ch, false, [...path, i], onCut))
      row.appendChild(wrap)
    })
    sub.appendChild(row)
  }
  return sub
}

function buildPlayableTree(g, onCut) {
  const wrap = el('div', 'hydra-tree')
  wrap.appendChild(buildSubtree(g.root, true, [], onCut))
  return wrap
}

// 第 1~3 个九头蛇：可手动游玩的树状态（第 4 个起仅展示）
function ensureTree(s) {
  let g = s.he.hydraTree
  if (!g || g.n !== s.he.hydra || !g.root) {
    g = { n: s.he.hydra, turn: 1, root: makeChain(s.he.hydra) }
    s.he.hydraTree = g
  }
  return g
}

// ---- 自动砍头机升级（九头蛇的头定价，策划案 U5H-1~10） ----
const DEFS = [
  { id: 'U5H-1', title: 'U5H-1', curr: () => 'hd', max: () => Infinity, desc: '每秒 +1 自动砍次数。', geo: { base: () => M(1), rate: 2 }, unlocked: (s) => s.he.autoChop },
  { id: 'U5H-2', title: 'U5H-2', curr: () => 'hd', max: () => 1, desc: '每秒自动砍次数 ×累计砍次数^0.5。', priceText: () => '1e3', price: () => M('1e3'), unlocked: (s) => s.he.autoChop },
  { id: 'U5H-3', title: 'U5H-3', curr: () => 'hd', max: () => 1, desc: 'U5H-2 的指数变成 0.8。', priceText: () => '1e6', price: () => M('1e6'), unlocked: (s) => s.he.autoChop },
  { id: 'U5H-4', title: 'U5H-4', curr: () => 'hd', max: () => 1, desc: 'U5H-2 的指数变成 0.9。', priceText: () => '1e15', price: () => M('1e15'), unlocked: (s) => s.he.autoChop },
  { id: 'U5H-5', title: 'U5H-5', curr: () => 'hd', max: () => 1, desc: '自动购买 U5H-1。', priceText: () => '1e20', price: () => M('1e20'), unlocked: (s) => s.he.autoChop },
  { id: 'U5H-6', title: 'U5H-6', curr: () => 'hd', max: () => 1, desc: 'U5H-2 的指数变成 0.95。', priceText: () => '1e30', price: () => M('1e30'), unlocked: (s) => s.he.autoChop },
  { id: 'U5H-7', title: 'U5H-7', curr: () => 'hd', max: () => 1, desc: 'U5H-2 的指数变成 0.98。', priceText: () => '1e60', price: () => M('1e60'), unlocked: (s) => s.he.autoChop },
  { id: 'U5H-8', title: 'U5H-8', curr: () => 'hd', max: () => 1, desc: 'U5H-2 的指数变成 0.99。', priceText: () => '1e150', price: () => M('1e150'), unlocked: (s) => s.he.autoChop },
  { id: 'U5H-9', title: 'U5H-9', curr: () => 'hd', max: () => 1, desc: '九头蛇能量加成每秒自动砍次数 ×(1+九头蛇能量)。', priceText: () => '1e300', price: () => M('1e300'), unlocked: (s) => s.he.autoChop },
  { id: 'U5H-10', title: 'U5H-10', curr: () => 'hd', max: () => 1, desc: 'U5H-2 的指数变成 1。', priceText: () => '1e2000', price: () => M('1e2000'), unlocked: (s) => s.he.autoChop }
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
  if (s.up['U6-2'] > 0) rate = mmul(rate, 10) // U6-2：自动砍头机的速度 ×10
  if (s.he.mode === 'challenge') rate = mmul(rate, 0.5)
  if (s.he.dil.active && (s.he.dil.solvents[8] || 0) > 0) rate = mdiv(rate, 1000)
  return rate
}

// ---- 砍伐推进 ----
addProducer((s, _d, dt) => {
  if (!s.unlock.hydraGame || !s.he.autoChop || s.he.hydra <= 3) return
  const rate = chopRate(s)
  if (rate.lte(0)) return
  const add = mmul(rate, dt)
  s.he.chops = madd(s.he.chops, add)
  s.he.chopsTotal = madd(s.he.chopsTotal, add)
  s.he.heads = madd(s.he.heads, add)
  checkDefeat(s)
})

function defeatHydra(s, used) {
  const beaten = s.he.hydra
  s.he.hydra = beaten + 1
  s.he.chops = MZERO
  s.he.hydraTree = null
  emit(EVT.TOAST, { text: `击败了第 ${beaten} 个九头蛇！（共砍 ${fmtM(used)} 次）解锁第 ${s.he.hydra} 个。`, cls: 'ms' })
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

// 手动砍掉指定叶子（path 为从根子节点开始的索引路径）；仅在可游玩的第 1~3 个九头蛇生效
export function cutHydraHead(s, path) {
  if (!s.unlock.hydraGame || s.he.hydra > 3) return false
  const g = ensureTree(s)
  const turn = g.turn
  if (!cutLeaf(g.root, path, turn)) return false
  s.he.chops = madd(s.he.chops, 1)
  s.he.chopsTotal = madd(s.he.chopsTotal, 1)
  s.he.heads = madd(s.he.heads, 1)
  g.turn = turn + 1
  g.root = cloneNode(g.root)
  if (g.root.children.length === 0) defeatHydra(s, s.he.chops)
  return true
}

// 手动砍一刀：可游玩模式下砍最左侧的头；展示模式下按原有的 +1 计数
export function chopOnce(s) {
  if (!s.unlock.hydraGame) return
  if (s.he.hydra <= 3) {
    const g = ensureTree(s)
    const path = firstLeafPath(g.root)
    if (path) cutHydraHead(s, path)
    return
  }
  s.he.chops = madd(s.he.chops, 1)
  s.he.chopsTotal = madd(s.he.chopsTotal, 1)
  s.he.heads = madd(s.he.heads, 1)
  checkDefeat(s)
}

function checkDefeat(s) {
  if (s.he.hydra <= 3) return false
  const need = chopsNeeded(s.he.hydra)
  if (s.he.chops.gte(need)) {
    defeatHydra(s, need)
    return true
  }
  return false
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
  const treeBox = el('div', 'hydra-tree-box')
  root.append(info, chopBtn, treeBox)
  root.appendChild(el('h3', '', '自动砍头机升级'))
  const buyUpdate = mountOrdBuyables(root, DEFS, { cols: 4 })
  let treeKey = ''
  let renderedRoot = null
  const refresh = (s) => {
    const manual = s.he.hydra <= 3
    const need = chopsNeeded(s.he.hydra)
    chopBtn.style.display = manual ? 'none' : ''
    if (manual) {
      const g = ensureTree(s)
      const leaves = countLeaves(g.root)
      info.innerHTML = `当前：第 <b>${s.he.hydra}</b> 个九头蛇 ｜ 剩余头数：<b>${leaves}</b> ｜ 当前回合：<b>${g.turn}</b> ｜ 模式：<b>${s.he.mode === 'challenge' ? '挑战（最劣解）' : '普通（最优解）'}</b><br/>`
        + `九头蛇的头：<b>${fmtM(s.he.heads)}</b> ｜ 本次已砍：${fmtM(s.he.chops)}<br/>`
        + `累计砍伐：${fmtM(s.he.chopsTotal)} ｜ 自动砍头机：击败第 3 个九头蛇后解锁<br/>`
        + '点击树上任意一个「头」（叶子节点）砍掉它；若其父节点不是根，父节点的子树会复制当前回合数份并挂到祖父节点上。'
      if (treeKey !== `manual|${s.he.hydra}` || renderedRoot !== g.root) {
        treeKey = `manual|${s.he.hydra}`
        renderedRoot = g.root
        clear(treeBox)
        treeBox.appendChild(buildPlayableTree(g, (path) => {
          if (cutHydraHead(getS(), path)) refresh(getS())
        }))
      }
    } else {
      info.innerHTML = `当前：第 <b>${s.he.hydra}</b> 个九头蛇 ｜ 模式：<b>${s.he.mode === 'challenge' ? '挑战（最劣解）' : '普通（最优解）'}</b><br/>`
        + `九头蛇的头：<b>${fmtM(s.he.heads)}</b> ｜ 本次已砍：${fmtM(s.he.chops)} / <b>${fmtM(need)}</b><br/>`
        + `累计砍伐：${fmtM(s.he.chopsTotal)} ｜ 自动砍头机：${s.he.autoChop ? `<b>+${fmtM(chopRate(s))}</b>/秒` : '击败第 3 个九头蛇后解锁'}`
      const key = `display|${s.he.hydra}`
      if (key !== treeKey) {
        treeKey = key
        renderedRoot = null
        clear(treeBox)
        if (s.he.hydra > 4) treeBox.appendChild(el('div', 'tab-hint', `第 ${s.he.hydra} 个九头蛇结构过于庞大，以下为截断示意：`))
        treeBox.appendChild(buildHydraTree(s.he.hydra))
      }
    }
    buyUpdate(s)
  }
  return refresh
}

addTab({ id: 'hydragame', title: '砍蛇游戏', parent: 'g5', order: 1, show: (s) => s.unlock.hydraGame, mount: mountHydraGame })
