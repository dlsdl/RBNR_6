// nonrec/tree.js —— 第6层 · 非递归研究树子选项卡（非递归理论购买 + 研究树）
import { M, madd, fmtM } from '../../core/metanum.js'
import { registerMany } from '../../core/ordbuy.js'
import { getState as getS } from '../../core/engine.js'
import { addTab } from '../../ui/tabs.js'
import { mountOrdBuyables } from '../../ui/ordbuyables.js'
import { el } from '../../ui/dom.js'
import {
  TREE, treeAvailable, buyTreeNode, refundTheo, colBudget, doNonrecReset
} from './core.js'

// ---- 非递归理论 NRT1~3 ----
const THEORY_DEFS = [
  // 价格按策划案：2^(64×次数)、2^(16×次数)、2^次数 → 首价为 1
  { id: 'NRT1', title: 'NRT1', curr: () => 'ord', max: () => Infinity, desc: '获得 1 非递归理论（序数值价格）。', geo: { base: () => M(1), rate: 18446744073709551616 }, unlocked: (s) => s.ne.resets >= 10, onBuy: (s, n) => { s.ne.theo = madd(s.ne.theo, n) } },
  { id: 'NRT2', title: 'NRT2', curr: () => 'he', max: () => Infinity, desc: '获得 1 非递归理论（九头蛇能量价格）。', geo: { base: () => M(1), rate: 65536 }, unlocked: (s) => s.ne.resets >= 10, onBuy: (s, n) => { s.ne.theo = madd(s.ne.theo, n) } },
  { id: 'NRT3', title: 'NRT3', curr: () => 'ne', max: () => Infinity, desc: '获得 1 非递归理论（非递归能量价格）。', geo: { base: () => M(1), rate: 2 }, unlocked: (s) => s.ne.resets >= 10, onBuy: (s, n) => { s.ne.theo = madd(s.ne.theo, n) } }
]
registerMany(THEORY_DEFS)

// 非递归 · 研究树（达到 10 次非递归重置后解锁；先用 3 种资源购买非递归理论，再买树）
addTab({
  id: 'nonrec-tree', title: '非递归研究树', parent: 'g6', order: 2,
  show: (s) => s.unlock.nonrec && s.ne.resets >= 10,
  mount(root) {
    root.insertAdjacentHTML('beforeend',
      '<h2>非递归研究树</h2><div class="tab-quote">新的理念，等于新的世界。——《逐光:启航》</div>')
    // 获得非递归理论（研究树之前）
    root.appendChild(el('h3', '', '获得非递归理论'))
    const theoUpdate = mountOrdBuyables(root, THEORY_DEFS, { cols: 3 })
    // 研究树
    root.appendChild(el('h3', '', '非递归研究树'))
    root.appendChild(el('div', 'tab-hint',
      '购买规则：一开始可以购买第 1 行；第 n 行需要第 n-1 行至少购买 1 个。第 5~7 行是 3 行 3 列，同时只能购买其中 1 列；购买 NRT8-1 后可购买 2 列，购买 NT5-U2 后可购买 3 列。'))
    const theoLine = el('div', 'kv', '')
    const refundBtn = el('button', 'btn', '无奖励非递归重置（重置研究树并退还已花费的非递归理论）')
    refundBtn.addEventListener('click', () => { const s = getS(); refundTheo(s); doNonrecReset(s, false) })
    root.append(theoLine, refundBtn)
    const treeGrid = el('div', 'tree-map')
    const treeRefs = TREE.map((n) => {
      const card = el('div', 'buy-card tree-node')
      card.style.gridColumn = String(n.col)
      card.style.gridRow = String(n.row)
      if (n.row === 1) card.classList.add('tree-root')
      const title = el('div', 'buy-title', n.id)
      const desc = el('div', 'buy-desc', n.desc)
      const btn = el('button', 'buy-cost', '')
      btn.addEventListener('click', () => { const s = getS(); buyTreeNode(s, n) })
      card.append(title, desc, btn)
      treeGrid.appendChild(card)
      return { n, card, btn }
    })
    root.appendChild(treeGrid)
    return (s) => {
      theoLine.innerHTML = `非递归理论：<b>${fmtM(s.ne.theo)}</b> ｜ 第5~7行可同时购买 <b>${colBudget(s)}</b> 列`
      theoUpdate(s)
      for (const r of treeRefs) {
        const has = !!s.ne.tree[r.n.id]
        const avail = treeAvailable(s, r.n)
        r.card.classList.toggle('maxed', has)
        r.card.classList.toggle('afford', avail && s.ne.theo.gte(r.n.cost))
        r.btn.disabled = has || !avail || s.ne.theo.lt(r.n.cost)
        r.btn.textContent = has ? '已购买' : `购买 · ${r.n.cost} 非递归理论`
      }
    }
  }
})
