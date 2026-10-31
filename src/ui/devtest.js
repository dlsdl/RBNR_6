// devtest.js —— 选项卡：测试（仅 npm run dev 时出现）
// 跳进度 + 直接改主要资源，便于快速验证第 0~7 层任意阶段
import { el, setText } from './dom.js'
import { addTab } from './tabs.js'
import { getState } from '../core/engine.js'
import { d } from '../core/bignum.js'
import { M, fmtM } from '../core/metanum.js'
import { fmt } from '../core/format.js'
import { breakInfinity } from '../layers/ordinal.js'
import { NOTATION_LIMIT } from '../core/ordinal.js'
import { emit, EVT } from '../core/events.js'

const DEV = import.meta.env.DEV

// 第0~3层资源（Decimal）
const DEC_ROWS = [
  { name: '数值', key: 'number' },
  { name: '加法能量', key: 'ae' },
  { name: '乘法能量', key: 'me' },
  { name: '指数能量', key: 'ee' }
]
// 第4~7层资源（MetaNum）
const M_ROWS = [
  { name: '序数值', get: (s) => s.ord.value, set: (s, v) => { s.ord.value = v } },
  { name: '九头蛇能量', get: (s) => s.he.energy, set: (s, v) => { s.he.energy = v } },
  { name: '非递归能量', get: (s) => s.ne.energy, set: (s, v) => { s.ne.energy = v } },
  { name: '证明论能量', get: (s) => s.pe.energy, set: (s, v) => { s.pe.energy = v } }
]

function mount(root) {
  root.insertAdjacentHTML('beforeend',
    '<h2>测试</h2><div class="tab-hint">开发专用（仅 npm run dev 可见）：跳转进度、直接修改主要资源。仅影响内存态，不自动保存之外的额外存档。</div>')

  // ---- 进度切换 ----
  root.appendChild(el('h3', '', '进度'))
  const breakBtn = el('button', 'btn', '切换进度至打破无限后')
  breakBtn.addEventListener('click', () => {
    const s = getState()
    if (s.ord.broken) {
      emit(EVT.TOAST, { text: '已经打破过无限了。' })
      return
    }
    s.ord.inf = 10
    for (let i = 60; i <= 69; i++) s.ord.days['Uqol' + i] = true
    s.ord.sing = true
    s.unlock.singularity = true
    breakInfinity(s)
    emit(EVT.TOAST, { text: '已切换至打破无限后的进度。', cls: 'ms' })
  })
  root.appendChild(breakBtn)

  const gbBtn = el('button', 'btn', '切换进度至能进行第一次果报')
  gbBtn.addEventListener('click', () => {
    const s = getState()
    // 打破无限 + 序数世界
    s.ord.inf = 10
    for (let i = 60; i <= 69; i++) s.ord.days['Uqol' + i] = true
    s.unlock.singularity = true
    s.ord.sing = true
    s.ord.broken = true
    s.ord.frozen = true
    s.ord.singOmega = true
    // 果报前置：证明论已解锁、证明 prss 良序性的 5 个引理、到达记号极限
    s.unlock.proof = true
    s.unlock.nt5 = true
    s.nt5.lem = [true, true, true, true, true]
    s.gb.unlocked = true
    s.gb.count = 0
    s.ord.value = NOTATION_LIMIT
    s.ord.total = NOTATION_LIMIT
    emit(EVT.TOAST, { text: '已切换至可进行第一次果报的进度（序数已达记号极限，5 引理已证明）。', cls: 'ms' })
  })
  root.appendChild(gbBtn)

  // ---- 资源修改 ----
  root.appendChild(el('h3', '', '资源修改'))
  const grid = el('div', 'devtest-grid')
  root.appendChild(grid)

  const editors = []
  const mkRow = (name, cur, onApply) => {
    const cell = el('div', 'devtest-cell')
    const label = el('div', 'stat-name', name)
    const curEl = el('div', 'devtest-cur', '')
    const input = document.createElement('input')
    input.type = 'text'
    input.className = 'devtest-input'
    input.placeholder = '如 1e100'
    const btn = el('button', 'btn', '设置')
    btn.addEventListener('click', () => {
      try {
        onApply(input.value.trim())
        emit(EVT.TOAST, { text: `${name} 已修改。` })
      } catch {
        emit(EVT.TOAST, { text: '无法解析该数值。' })
      }
    })
    const row = el('div', 'devtest-row')
    row.append(input, btn)
    cell.append(label, curEl, row)
    grid.appendChild(cell)
    editors.push({ cur, curEl })
  }

  for (const r of DEC_ROWS) {
    mkRow(r.name, (s) => fmt(s.res[r.key]), (text) => {
      const v = d(text)
      // break_eternity 的判定方法是 isNan（不是 isNaN）
      if (!v.isFinite() || v.isNan()) throw new Error('nan')
      const s = getState()
      s.res[r.key] = v
    })
  }
  for (const r of M_ROWS) {
    mkRow(r.name, (s) => fmtM(r.get(s)), (text) => {
      const v = M(text)
      if (v.isNaN()) throw new Error('nan')
      const s = getState()
      r.set(s, v)
    })
  }

  return function update(s) {
    for (const e of editors) setText(e.curEl, e.cur(s))
  }
}

addTab({ id: 'devtest', title: '测试', parent: 'misc', order: 7, show: () => DEV, mount })
