// g4/fos.js —— 第4层 · FOS（果报3次后解锁，占位）
import { addTab } from '../../ui/tabs.js'

addTab({
  id: 'fos', title: 'FOS', parent: 'g4', order: 5,
  show: (s) => s.gb.count >= 3,
  mount(root) {
    root.insertAdjacentHTML('beforeend',
      '<h2>FOS</h2><div class="tab-quote">FOS（果报3次后解锁）</div><div class="tab-hint">*** 后续内容仍在开发中 ***</div>')
    return () => {}
  }
})
