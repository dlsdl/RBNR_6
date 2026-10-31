// proof/oracle.js —— 第7层 · 神谕子选项卡（果报 1 次后解锁，占位）
import { addTab } from '../../ui/tabs.js'

addTab({
  id: 'oracle', title: '神谕', parent: 'g7', order: 3,
  show: (s) => s.gb.count >= 1,
  mount(root) {
    root.insertAdjacentHTML('beforeend',
      '<h2>神谕</h2><div class="tab-quote">神谕（果报1次后解锁）</div><div class="tab-hint">*** 后续内容仍在开发中 ***</div>')
    return () => {}
  }
})
