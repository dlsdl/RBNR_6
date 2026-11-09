// g4/iblp.js —— 第4层 · iblp（果报2次后解锁，占位）
import { addTab } from '../../ui/tabs.js'

addTab({
  id: 'iblp', title: 'iblp', parent: 'g4', order: 4,
  show: (s) => s.gb.count >= 2,
  mount(root) {
    root.insertAdjacentHTML('beforeend',
      '<h2>iblp</h2><div class="tab-quote">iblp（果报2次后解锁）</div><div class="tab-hint">*** 后续内容仍在开发中 ***</div>')
    return () => {}
  }
})
