// proof/garden.js —— 第7层 · 花园子选项卡（果报 1 次后解锁）
import { addTab } from '../../ui/tabs.js'

addTab({
  id: 'garden', title: '花园', parent: 'g7', order: 2,
  show: (s) => s.gb.count >= 1,
  mount(root) {
    root.insertAdjacentHTML('beforeend',
      '<h2>花园</h2><div class="tab-quote">花园价格每次购买乘数：1+0.1×果报次数。</div><div class="tab-hint">后续内容仍在开发中。</div>')
    return () => {}
  }
})
