// proof/milestones.js —— 第7层 · 证明论里程碑与生活质量水晶子选项卡
import { M } from '../../core/metanum.js'
import { registerMany, buy as ordBuy } from '../../core/ordbuy.js'
import { addAutoBuyer } from '../../core/engine.js'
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

// ---- 生活质量水晶升级（每行 6 个，共 5 行 30 个） ----
const cryDef = (id, desc, extra = {}) => ({
  id, title: id, curr: () => 'cry', max: () => 1,
  desc, price: () => M(1), priceText: () => '1',
  unlocked: (s) => s.unlock.proof,
  ...extra
})

// 第1行：Uqol71~76 挑战1~6完成次数
const CRY_7 = [1, 2, 3, 4, 5, 6].map((i) => cryDef(`Uqol7${i}`, `立即获取并保留非递归挑战${i}的 5 次完成次数。`, {
  onBuy: (s) => {
    s.ne.ch[i - 1] = Math.max(s.ne.ch[i - 1] || 0, 5)
    if (s.ne.chActive === i) s.ne.chActive = null
    if (i === 6 && !s.unlock.nt5) { s.unlock.nt5 = true; emit(EVT.UNLOCK, { name: '数论研究5' }) }
  }
}))
// 第2行：Uqol81~86 非递归理论与证明论重置获得非递归次数
const CRY_8_WORD = ['获得', '再次获得', '第三次获得', '第四次获得', '第五次获得']
const CRY_8 = [
  ...CRY_8_WORD.map((w, k) => cryDef(`Uqol8${k + 1}`, `${w}20个额外的非递归理论。`, {
    canBuy: (s) => k === 0 || (s.up[`Uqol8${k}`] || 0) > 0,
    onBuy: (s) => { s.ne.theo = M(s.ne.theo).add(20) }
  })),
  cryDef('Uqol86', '证明论重置时立即获得 10 非递归次数。')
]
// 第3行：Uqol91~96 自动化购买
const CRY_9 = [
  cryDef('Uqol91', '自动化购买数论研究3升级。'),
  cryDef('Uqol92', '自动化购买数论研究4升级。'),
  cryDef('Uqol93', '自动化购买自动砍头机升级。'),
  cryDef('Uqol94', '自动化购买 NRT1。'),
  cryDef('Uqol95', '自动化购买 NRT2。'),
  cryDef('Uqol96', '自动化购买 NRT3。')
]
// 第4行：Uqol101~106 证明论重置保留升级
const CRY_10 = [
  cryDef('Uqol101', '证明论重置时保留 prss 升级 1、3、4。'),
  cryDef('Uqol102', '证明论重置时保留 prss 升级 9、10。'),
  cryDef('Uqol103', '证明论重置时保留九头蛇升级 1~4。'),
  cryDef('Uqol104', '证明论重置时保留溶液升级。'),
  cryDef('Uqol105', '证明论重置时保留非递归升级 1~4。'),
  cryDef('Uqol106', '证明论重置时保留非递归升级 5~8。')
]
// 第5行：Uqol111~116 证明论重置保留底数升级与引擎解锁/自动化
const CRY_11 = [
  cryDef('Uqol111', '证明论重置时保留第 4 层底数升级（U4-2）。'),
  cryDef('Uqol112', '证明论重置时保留第 5 层底数升级（U5-14、U5-15）。'),
  cryDef('Uqol113', '证明论重置时保持解锁转生和自动获取转生值。'),
  cryDef('Uqol114', '证明论重置时保持解锁飞升和自动获取飞升值。'),
  cryDef('Uqol115', '证明论重置时保持解锁超越和自动获取超越值。'),
  cryDef('Uqol116', '证明论重置时保持解锁轮回和自动获取轮回值。')
]
const CRY_DEFS = [...CRY_7, ...CRY_8, ...CRY_9, ...CRY_10, ...CRY_11]
registerMany(CRY_DEFS)

// 自动化购买（Uqol91~96）
const NT3_UPS = ['NT3-B1', 'NT3-B2', 'NT3-B3', 'NT3-B4', 'NT3-B5', 'NT3-U1', 'NT3-U2', 'NT3-U3', 'NT3-U4', 'NT3-U5']
const NT4_UPS = ['NT4-B1', 'NT4-B2', 'NT4-U1', 'NT4-U2', 'NT4-U3', 'NT4-U4', 'NT4-U5', 'NT4-U6', 'NT4-U7', 'NT4-U8']
const U5H_UPS = Array.from({ length: 10 }, (_, i) => `U5H-${i + 1}`)
addAutoBuyer((s) => {
  const owned = (id) => (s.up[id] || 0) > 0
  if (owned('Uqol91') && s.unlock.nt3) for (const id of NT3_UPS) ordBuy(id, 'max')
  if (owned('Uqol92') && s.unlock.nt4) for (const id of NT4_UPS) ordBuy(id, 'max')
  if (owned('Uqol93') && s.unlock.hydraGame) for (const id of U5H_UPS) ordBuy(id, 'max')
  if (s.ne.resets >= 10) {
    if (owned('Uqol94')) ordBuy('NRT1', 'max')
    if (owned('Uqol95')) ordBuy('NRT2', 'max')
    if (owned('Uqol96')) ordBuy('NRT3', 'max')
  }
}, false)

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
    const cryUpdate = mountOrdBuyables(root, CRY_DEFS, { cols: 6, cls: 'cry-grid' })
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
