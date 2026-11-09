// proof/acid.js —— 第7层 · 酸化子选项卡（果报 3 次后解锁，占位）
import { addTab } from '../../ui/tabs.js'

addTab({
  id: 'acid', title: '酸化', parent: 'g7', order: 6,
  show: (s) => s.gb.count >= 3,
  mount(root) {
    root.insertAdjacentHTML('beforeend',
      '<h2>酸化</h2><div class="tab-quote">酸化（果报3次后解锁）</div><div class="tab-hint">*** 后续内容仍在开发中 ***</div>')
    return () => {}
  }
})
