// g5/awaken.js —— 第5层 · 苏醒（果报3次后解锁，占位）
import { addTab } from '../../ui/tabs.js'

addTab({
  id: 'awaken', title: '苏醒', parent: 'g5', order: 5,
  show: (s) => s.gb.count >= 3,
  mount(root) {
    root.insertAdjacentHTML('beforeend',
      '<h2>苏醒</h2><div class="tab-quote">苏醒（果报3次后解锁）</div><div class="tab-hint">*** 后续内容仍在开发中 ***</div>')
    return () => {}
  }
})
