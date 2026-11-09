// g6/nonrecbms.js —— 第6层 · 非递归BMS（果报2次后解锁，占位）
import { addTab } from '../../ui/tabs.js'

addTab({
  id: 'nonrecbms', title: '非递归BMS', parent: 'g6', order: 5,
  show: (s) => s.gb.count >= 2,
  mount(root) {
    root.insertAdjacentHTML('beforeend',
      '<h2>非递归BMS</h2><div class="tab-quote">非递归BMS（果报2次后解锁）</div><div class="tab-hint">*** 后续内容仍在开发中 ***</div>')
    return () => {}
  }
})
