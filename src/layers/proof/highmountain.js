// proof/highmountain.js —— 第7层 · 高阶山脉子选项卡（果报 3 次后解锁，占位）
import { addTab } from '../../ui/tabs.js'

addTab({
  id: 'highmountain', title: '高阶山脉', parent: 'g7', order: 7,
  show: (s) => s.gb.count >= 3,
  mount(root) {
    root.insertAdjacentHTML('beforeend',
      '<h2>高阶山脉</h2><div class="tab-quote">高阶山脉（果报3次后解锁）</div><div class="tab-hint">*** 后续内容仍在开发中 ***</div>')
    return () => {}
  }
})
