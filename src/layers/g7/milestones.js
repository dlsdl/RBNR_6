// proof/milestones.js —— 第7层 · 证明论里程碑与生活质量水晶子选项卡
import { M } from '../../core/metanum.js'
import { registerMany } from '../../core/ordbuy.js'
import { registerWatcher } from '../../core/watchers.js'
import { addTab } from '../../ui/tabs.js'
import { mountOrdBuyables } from '../../ui/ordbuyables.js'
import { el } from '../../ui/dom.js'
import { emit, EVT } from '../../core/events.js'

// ---- 里程碑 M7-1~5（M7-2~5 在第1次果报后显示） ----
export const M7 = [
  ['M7-1', 1, '每次证明论重置获得 3 生活质量水晶，解锁果报（序数-循环选项卡）。'],
  ['M7-2', 2, '每次证明论重置之后获得 2 次非递归重置次数。'],
  ['M7-3', 4, '每次证明论重置之后获得 3600 时间碎片。'],
  ['M7-4', 6, '每次证明论重置之后获得 4 次非递归重置次数。'],
  ['M7-5', 8, '解锁花园。']
]
for (const [id, req, eff] of M7) {
  registerWatcher({
    id, done: (s) => s.pe.parse.reduce((a, b) => a + b, 0) >= req,
    test: (s) => s.pe.parse.reduce((a, b) => a + b, 0) >= req,
    fire: (s) => {
      if (id === 'M7-5') {
        if (!s.unlock.garden) {
          s.unlock.garden = true
          emit(EVT.UNLOCK, { name: '花园' })
        }
      }
    }, toast: `证明论里程碑 ${id}：${eff}`, cls: 'ms'
  })
}
// 载入旧档时若里程碑已达成但 unlock 未置位，则补开花园
registerWatcher({
  id: 'M7-garden-repair', done: (s) => !!s.unlock.garden,
  test: (s) => s.pe.parse.reduce((a, b) => a + b, 0) >= 8,
  fire: (s) => { s.unlock.garden = true }
})

// ---- 生活质量水晶升级 Uqol71~76 ----
const CRY_DEFS = [1, 2, 3, 4, 5, 6].map((i) => ({
  id: `Uqol7${i}`, title: `Uqol7${i}`, curr: () => 'cry', max: () => 1,
  desc: `立即获取并保留非递归挑战${i}的 5 次完成次数。`,
  price: () => M(1), priceText: () => '1', unlocked: (s) => s.unlock.proof,
  onBuy: (s) => { s.ne.ch[i - 1] = 5 }
}))
registerMany(CRY_DEFS)

addTab({
  id: 'proof-ms', title: '证明论里程碑', parent: 'g7', order: 1,
  show: (s) => s.unlock.proof,
  mount(root) {
    root.insertAdjacentHTML('beforeend',
      '<h2>证明论里程碑</h2><div class="tab-quote">人类对数字的探求绝非无所求的，每一步都使我们离绝对无穷更近。——鲁迪·拉克</div>')
    const info = el('div', 'kv', '')
    root.appendChild(info)
    root.appendChild(el('h3', '', '证明论里程碑'))
    const msGrid = el('div', 'ch-grid')
    const msRefs = M7.map(([id, req, eff], i) => {
      const card = el('div', 'ch-card')
      card.innerHTML = `<div class="buy-title">${id} · 解析成功 ${req} 次</div><div class="ch-record">${eff}</div>`
      msGrid.appendChild(card)
      return { i, id, req, card }
    })
    root.appendChild(msGrid)
    root.appendChild(el('h3', '', '生活质量水晶升级'))
    const cryUpdate = mountOrdBuyables(root, CRY_DEFS, { cols: 4 })
    return (s) => {
      const total = s.pe.parse.reduce((a, x) => a + x, 0)
      info.innerHTML = `生活质量水晶：<b>${s.pe.crystals}</b> ｜ 累计解析成功 ${total} 次 ｜ 时间碎片：${Math.floor(s.tf.count)}`
      for (const r of msRefs) {
        r.card.style.display = (r.i > 0 && s.gb.count < 1) ? 'none' : ''
        r.card.classList.toggle('done', total >= r.req)
      }
      cryUpdate(s)
    }
  }
})
