// successor.js —— 第0层 · 后继：众里寻数（U0-1~U0-4）
import { d, ONE } from '../core/bignum.js'
import { registerMany, owned } from '../core/registry.js'
import { addContributor } from '../core/derived.js'
import { addTab } from '../ui/tabs.js'
import { mountBuyables } from '../ui/purchasable.js'
import { emit, EVT } from '../core/events.js'

export const U0_IDS = ['U0-1', 'U0-2', 'U0-3', 'U0-4']

export const U0 = [
  {
    id: 'U0-1', layer: 0, row: 1, col: 1,
    title: 'U0-1',
    desc: '每秒生成 1 数值。',
    curr: () => 'number',
    cost: () => d(1),
    max: () => 1,
    unlocked: (s) => true
  },
  {
    id: 'U0-2', layer: 0, row: 1, col: 2,
    title: 'U0-2',
    desc: '数值生成倍率 ×(已购买的 U0 系列升级种类数 +1)（可多次购买的升级只计数 1 次）。',
    curr: () => 'number',
    cost: () => d(100),
    max: () => 1
  },
  {
    id: 'U0-3', layer: 0, row: 1, col: 3,
    title: 'U0-3',
    desc: '数值生成倍率 ×(该升级已购买数量 +1)。',
    curr: () => 'number',
    cost: (s, bought) => d(10 + 10 * bought), // 10+10x
    max: (s) => (s.dil.active && s.dil.asc['u0-1']) ? 1000 : 50 + (s.up['U1-3'] || 0)
  },
  {
    id: 'U0-4', layer: 0, row: 1, col: 4, bold: true,
    title: 'U0-4',
    desc: '<b>解锁加法层。</b>',
    curr: () => 'number',
    cost: () => d(1000),
    max: () => 1,
    onBuy: (s) => {
      if (!s.unlock.add) {
        s.unlock.add = true
        emit(EVT.UNLOCK, { name: '加法层' })
        emit(EVT.TOAST, { text: '解锁：加法层（第一次加法重置后解锁加法升级）' })
      }
    }
  }
]

registerMany(U0)

// 数值生产组件：填充 U0 计数（U0-3 单独作为叠乘因子，不计入"升级种类"）
addContributor((der, s) => {
  der.comp.counts.u0 = U0_IDS.filter((id) => owned(s, id) > 0).length
  if (owned(s, 'U0-1') > 0) der.comp.baseSucc = ONE
}, 40)

// 选项卡
addTab({
  id: 'g0', title: '后继', order: 1,
  mount: () => () => {}
})
addTab({
  id: 'U0', title: '后继升级', parent: 'g0', order: 0,
  show: (s) => true,
  mount(root) {
    root.insertAdjacentHTML('beforeend',
      '<h2>第0层 · 后继：众里寻数</h2><div class="tab-quote">在有了所有这些定义之后，我们终于可以写下算术运算的定义，例如，1+1=2。——伯特兰·阿瑟·威廉·罗素</div>')
    return mountBuyables(root, U0, { cols: 4 })
  }
})
