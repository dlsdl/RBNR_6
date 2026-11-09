// g0/upgrades.js —— 第0层 · 后继升级子选项卡
import { addTab } from '../../ui/tabs.js'
import { mountBuyables } from '../../ui/purchasable.js'
import { U0 } from './core.js'

addTab({
  id: 'U0', title: '后继升级', parent: 'g0', order: 0,
  show: () => true,
  mount(root) {
    root.insertAdjacentHTML('beforeend',
      '<h2>第0层 · 后继：众里寻数</h2><div class="tab-quote">在有了所有这些定义之后，我们终于可以写下算术运算的定义，例如，1+1=2。——伯特兰·阿瑟·威廉·罗素</div>')
    return mountBuyables(root, U0, { cols: 4 })
  }
})
