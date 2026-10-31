// proof/prooford.js —— 第7层 · 证明论序数子选项卡（果报 2 次后解锁，占位）
import { addTab } from '../../ui/tabs.js'

addTab({
  id: 'proof-ord', title: '证明论序数', parent: 'g7', order: 5,
  show: (s) => s.gb.count >= 2,
  mount(root) {
    root.insertAdjacentHTML('beforeend',
      '<h2>证明论序数</h2><div class="tab-quote">证明论序数（果报2次后解锁）</div><div class="tab-hint">*** 后续内容仍在开发中 ***</div>')
    return () => {}
  }
})
