// g6/stable.js —— 第6层 · 稳定序数（果报3次后解锁，占位）
import { addTab } from '../../ui/tabs.js'

addTab({
  id: 'stable', title: '稳定序数', parent: 'g6', order: 6,
  show: (s) => s.gb.count >= 3,
  mount(root) {
    root.insertAdjacentHTML('beforeend',
      '<h2>稳定序数</h2><div class="tab-quote">稳定序数（果报3次后解锁）</div><div class="tab-hint">*** 后续内容仍在开发中 ***</div>')
    return () => {}
  }
})
