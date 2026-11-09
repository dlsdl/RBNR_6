// proof/sin.js —— 第7层 · 原罪子选项卡（果报 2 次后解锁，占位）
import { addTab } from '../../ui/tabs.js'

addTab({
  id: 'sin', title: '原罪', parent: 'g7', order: 4,
  show: (s) => s.gb.count >= 2,
  mount(root) {
    root.insertAdjacentHTML('beforeend',
      '<h2>原罪</h2><div class="tab-quote">原罪（果报2次后解锁）</div><div class="tab-hint">*** 后续内容仍在开发中 ***</div>')
    return () => {}
  }
})
