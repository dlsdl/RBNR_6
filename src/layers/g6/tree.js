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
    const treeWrap = el('div', 'tree-wrap')
    const treeMap = el('div', 'tree-map')
    const CARD_W = 210, ROW_H = 200, CANVAS_W = 1280
    // 不同行交替使用不同横向间距，让相邻行节点错开，连线自然呈斜线
    const ROW_PITCH = [260, 340, 260, 0, 250, 340, 250, 0, 340, 260, 0, 0]
    const byRow = new Map()
    for (const n of TREE) {
      if (!byRow.has(n.row)) byRow.set(n.row, [])
      byRow.get(n.row).push(n)
    }
    const rowNodes = new Map()
    treeMap.style.width = `${CANVAS_W}px`
    const treeRefs = TREE.map((n) => {
      const list = byRow.get(n.row)
      const i = list.indexOf(n)
      const pitch = ROW_PITCH[n.row - 1] || 280
      const cx = CANVAS_W / 2 + (i - (list.length - 1) / 2) * pitch
      const left = cx - CARD_W / 2, top = 20 + (n.row - 1) * ROW_H
      rowNodes.set(n.id, { n, cx })
      const card = el('div', 'buy-card tree-node')
      card.style.position = 'absolute'
      card.style.width = `${CARD_W}px`
      card.style.left = `${left}px`
      card.style.top = `${top}px`
      const title = el('div', 'buy-title', n.id)
      const desc = el('div', 'buy-desc', n.desc)
      const btn = el('button', 'buy-cost', '')
      btn.addEventListener('click', () => { const s = getS(); buyTreeNode(s, n) })
      card.append(title, desc, btn)
      treeMap.appendChild(card)
      return { n, card, btn }
    })
    const svgNS = 'http://www.w3.org/2000/svg'
    const svg = document.createElementNS(svgNS, 'svg')
    svg.setAttribute('class', 'tree-links')
    treeMap.insertBefore(svg, treeMap.firstChild)
    treeWrap.appendChild(treeMap)
    root.appendChild(treeWrap)

    // 相邻行连接关系：一对多 / 多对一汇成斜线分支，其余就近向上连接
    const pairs = []
    for (let r = 2; r <= 12; r++) {
      const prev = (byRow.get(r - 1) || []).map((n) => rowNodes.get(n.id)).sort((a, b) => a.cx - b.cx)
      const cur = (byRow.get(r) || []).map((n) => rowNodes.get(n.id)).sort((a, b) => a.cx - b.cx)
      if (!prev.length || !cur.length) continue
      if (prev.length === 1) {
        for (const v of cur) pairs.push({ u: prev[0].n, v: v.n })
      } else if (cur.length === 1) {
        const near = [...prev].sort((a, b) => Math.abs(a.cx - cur[0].cx) - Math.abs(b.cx - cur[0].cx) || a.cx - b.cx).slice(0, 3)
        for (const u of near) pairs.push({ u: u.n, v: cur[0].n })
      } else {
        for (const v of cur) {
          const u = [...prev].sort((a, b) => Math.abs(a.cx - v.cx) - Math.abs(b.cx - v.cx) || a.cx - b.cx)[0]
          pairs.push({ u: u.n, v: v.n })
        }
      }
    }

    // 按真实卡片尺寸把连线画在父卡底边与子卡顶边之间（斜线只存在于行间空白带，不穿过其它卡片）
    let lastSig = ''
    let linkItems = []
    const drawLinks = () => {
      const rectOf = (id) => {
        const ref = treeRefs.find((r) => r.n.id === id)
        const card = ref.card
        const w = card.offsetWidth, h = card.offsetHeight
        return { left: card.offsetLeft, right: card.offsetLeft + w, top: card.offsetTop, bottom: card.offsetTop + h, w }
      }
      const sig = treeRefs.map((r) => `${r.card.offsetLeft},${r.card.offsetTop},${r.card.offsetWidth},${r.card.offsetHeight}`).join(';')
      if (sig === lastSig) return
      lastSig = sig
      let maxBottom = 0
      for (const r of treeRefs) maxBottom = Math.max(maxBottom, r.card.offsetTop + r.card.offsetHeight)
      treeMap.style.height = `${maxBottom + 24}px`
      svg.replaceChildren()
      // 同父扇出时源点沿父底边按目标顺序展开；同子汇流时终点沿子顶边按父顺序展开（线段互不交叉）
      const outGroups = new Map(), inGroups = new Map()
      for (const p of pairs) {
        if (!outGroups.has(p.u.id)) outGroups.set(p.u.id, [])
        outGroups.get(p.u.id).push(p)
        if (!inGroups.has(p.v.id)) inGroups.set(p.v.id, [])
        inGroups.get(p.v.id).push(p)
      }
      const posCache = new Map(pairs.map((p) => [p, { sx: 0, tx: 0 }]))
      const spread = (count, start, end, i) => count <= 1 ? (start + end) / 2 : start + (end - start) * (i / (count - 1))
      for (const [id, list] of outGroups) {
        const r = rectOf(id)
        const sorted = [...list].sort((a, b) => rowNodes.get(a.v.id).cx - rowNodes.get(b.v.id).cx)
        sorted.forEach((p, i) => { posCache.get(p).sx = spread(sorted.length, r.left + 24, r.right - 24, i) })
      }
      for (const [id, list] of inGroups) {
        const r = rectOf(id)
        const sorted = [...list].sort((a, b) => rowNodes.get(a.u.id).cx - rowNodes.get(b.u.id).cx)
        sorted.forEach((p, i) => { posCache.get(p).tx = spread(sorted.length, r.left + 24, r.right - 24, i) })
      }
      linkItems = pairs.map((p) => {
        const ru = rectOf(p.u.id), rv = rectOf(p.v.id)
        const line = document.createElementNS(svgNS, 'line')
        line.setAttribute('class', 'tree-link')
        line.setAttribute('x1', String(posCache.get(p).sx))
        line.setAttribute('y1', String(ru.bottom))
        line.setAttribute('x2', String(posCache.get(p).tx))
        line.setAttribute('y2', String(rv.top))
        svg.appendChild(line)
        return { line, uId: p.u.id, vId: p.v.id }
      })
    }
    requestAnimationFrame(() => {
      // 窄屏出现横向滚动时默认居中显示整棵树的中心
      treeWrap.scrollLeft = Math.max(0, (treeWrap.scrollWidth - treeWrap.clientWidth) / 2)
      drawLinks()
    })
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(() => drawLinks())
      for (const r of treeRefs) ro.observe(r.card)
    }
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
      for (const l of linkItems) l.line.classList.toggle('on', !!(s.ne.tree[l.uId] && s.ne.tree[l.vId]))
    }
  }
})
