// g1/upgrades.js —— 第1层 · 加法升级子选项卡
import { mountBuyables } from '../../ui/purchasable.js'
import { el } from '../../ui/dom.js'
import { addTab } from '../../ui/tabs.js'
import { U1 } from './core.js'

addTab({
  id: 'U1', title: '加法升级', parent: 'g1', order: 0,
  show: (s) => s.unlock.add,
  mount(root, s) {
    root.insertAdjacentHTML('beforeend',
      '<h2>第1层 · 加法：嗜数成癖</h2><div class="tab-quote">通往更大数字的小径上麻烦很多——塞比斯·塞比安（Sbiis Saibian）</div>')
    if (!s.unlock.addUp) {
      root.appendChild(el('div', 'tab-hint',
        '首次加法重置后解锁加法升级。加法能量公式：floor(本次重置内累计数值 / 1000)。统计组建议：第一次至少攒到 6 加法能量。'))
    }
    const update = mountBuyables(root, U1, { cols: 4 })
    return (s2, d2) => update(s2, d2)
  }
})
