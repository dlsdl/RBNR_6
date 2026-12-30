// nonrec/upgrades.js —— 第6层 · 非递归升级子选项卡（U6-1~8）
import { M, fmtM } from '../../core/metanum.js'
import { registerMany } from '../../core/ordbuy.js'
import { addTab } from '../../ui/tabs.js'
import { mountOrdBuyables } from '../../ui/ordbuyables.js'
import { el } from '../../ui/dom.js'
import { NE_NAME } from './core.js'

const U6_DEFS = [
  { id: 'U6-1', title: 'U6-1', curr: () => 'ne', max: () => 1, desc: '序数值获取速度 ×4。', priceText: () => '1', price: () => M(1), unlocked: (s) => s.unlock.nonrec },
  { id: 'U6-2', title: 'U6-2', curr: () => 'ne', max: () => 1, desc: '自动砍头机的速度 ×10。', priceText: () => '3', price: () => M(3), unlocked: (s) => s.unlock.nonrec },
  { id: 'U6-3', title: 'U6-3', curr: () => 'ne', max: () => 1, desc: '九头蛇能量获取 ×4。', priceText: () => '9', price: () => M(9), unlocked: (s) => s.unlock.nonrec },
  { id: 'U6-4', title: 'U6-4', curr: () => 'ne', max: () => 1, desc: 'U5-1 的指数 +1。', priceText: () => '27', price: () => M(27), unlocked: (s) => s.unlock.nonrec },
  { id: 'U6-5', title: 'U6-5', curr: () => 'ne', max: () => 1, desc: '九头蛇溶液公式中序数值的指数变为 1/8。', priceText: () => '1e3', price: () => M('1e3'), unlocked: (s) => s.unlock.nonrec },
  { id: 'U6-6', title: 'U6-6', curr: () => 'ne', max: () => 1, desc: '序数值获取速度 ×(累计非递归能量+1)。', priceText: () => '1e6', price: () => M('1e6'), unlocked: (s) => s.unlock.nonrec },
  { id: 'U6-7', title: 'U6-7', curr: () => 'ne', max: () => 1, desc: '九头蛇溶液公式中序数值的指数变为 1/4。', priceText: () => '1e9', price: () => M('1e9'), unlocked: (s) => s.unlock.nonrec },
  { id: 'U6-8', title: 'U6-8', curr: () => 'ne', max: () => 1, desc: '九头蛇能量获取 ×(累计非递归能量+1)。', priceText: () => '1e12', price: () => M('1e12'), unlocked: (s) => s.unlock.nonrec }
]
registerMany(U6_DEFS)

addTab({
  id: 'nonrec-ups', title: '非递归升级', parent: 'g6', order: 1, show: (s) => s.unlock.nonrec,
  mount(root) {
    root.insertAdjacentHTML('beforeend',
      '<h2>非递归升级</h2><div class="tab-quote">新的理念，等于新的世界。——《逐光:启航》</div>')
    const info = el('div', 'kv', '')
    root.appendChild(info)
    const update = mountOrdBuyables(root, U6_DEFS, { cols: 4 })
    return (s) => {
      info.innerHTML = `${NE_NAME(s)}：<b>${fmtM(s.ne.energy)}</b> ｜ 累计非递归能量：<b>${fmtM(s.ne.total || 0)}</b> ｜ 非递归重置次数：<b>${s.ne.resets}</b> ｜ 非递归理论：<b>${fmtM(s.ne.theo)}</b>`
      update(s)
    }
  }
})
