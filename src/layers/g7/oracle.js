// proof/oracle.js —— 第7层 · 神谕（果报1次后解锁，花园等级10开放天命）
import { M, MZERO, MONE, madd, mmul, mpow, mlog10, mToNum, fmtM } from '../../core/metanum.js'
import { addProducer } from '../../core/engine.js'
import { addTab } from '../../ui/tabs.js'
import { el } from '../../ui/dom.js'
import { getState } from '../../core/engine.js'
import { destinyRepulsion, destinyEfficiencyBonus, oracleSpeedMult } from '../g6/nonrecbms.js'

export const DESTINY = [
  { name: '空之命', short: '空', color: '#6aa6ff', desc: '压缩九头蛇能量乘数 +0.075' },
  { name: '时之命', short: '时', color: '#b18cff', desc: '证明论能量乘数 +0.075' },
  { name: '生之命', short: '生', color: '#7ad682', desc: '想法和熵乘数 +0.075' },
  { name: '死之命', short: '死', color: '#ff7a7a', desc: '花园本地速度乘数 +0.075' },
  { name: '理之命', short: '理', color: '#e8c766', desc: '周围的 4 个天命效果 ×1.8' }
]
const BASE = 0.075

export function gridSize(s) {
  return 5 + (s.gb.count >= 2 ? 1 : 0) + (s.gb.count >= 3 ? 1 : 0)
}

function cellMult(s, idx, type) {
  const n = gridSize(s)
  const row = Math.floor(idx / n), col = idx % n
  let mult = 1
  const around = [[row - 1, col], [row + 1, col], [row, col - 1], [row, col + 1]]
  for (const [r, c] of around) {
    if (r < 0 || c < 0 || r >= n || c >= n) continue
    const t = s.oracle.cells[r * n + c]
    if (!t) continue
    if (t === type) mult *= 1.5
    else mult *= destinyRepulsion(s) // 相邻不同天命排斥（U6N-1 可将其从 0.5 提升至最高 1）
    if (t === 5) mult *= 1.8
  }
  return mult
}

// 天命效率：累计证明论能量 +50×log10(log10(PE+1)+1)%；U6N-3 额外 +10×log10(推演进度+1)%（上限 +2000%）
function efficiency(s, type = 0) {
  let pe = mToNum(s.pe.total || MZERO)
  if (!isFinite(pe)) pe = 1e300
  const base = pe > 0 ? 0.5 * Math.log10(Math.log10(pe + 1) + 1) : 0
  return base + destinyEfficiencyBonus(s, type)
}

// 某一类天命的当前总加成（0~4 类；5 为理之命本身不产出）
export function oracleBonus(s, type) {
  if (!s.gb || s.gb.count < 1 || s.garden.level < 10) return 0
  let sum = 0
  const n = gridSize(s)
  for (let i = 0; i < n * n; i++) {
    if (s.oracle.cells[i] !== type) continue
    sum += BASE * (1 + efficiency(s, type)) * cellMult(s, i, type)
  }
  return sum
}

export function addWish(s, amount) {
  s.oracle.wish = Math.min(1000, s.oracle.wish + amount)
}

// 神谕等级：进度需求 2^等级
addProducer((s, _d, dt) => {
  if (!s.gb || s.gb.count < 1) return
  const pe = madd(s.pe.total || MZERO, 1)
  const ins = madd(s.garden.insp, 1)
  let rate = mmul(0.1, mmul(madd(MONE, mlog10(pe)), madd(MONE, mlog10(ins))))
  rate = mmul(rate, oracleSpeedMult(s)) // U6N-5：非递归BMS推演进度加成神谕进度获取速度
  s.oracle.prog = mToNum(madd(M(Number(s.oracle.prog)), mmul(rate, dt)))
  let guard = 0
  while (s.oracle.prog >= Math.pow(2, s.oracle.level) && guard++ < 100) {
    s.oracle.prog -= Math.pow(2, s.oracle.level)
    s.oracle.level++
    s.oracle.bits++
  }
})

function placeDestiny(s, type, idx) {
  if (type < 1 || type > 5) return
  if (s.oracle.cells[idx]) return
  if (s.garden.level < 10) return
  const count = s.oracle.cells.filter((x) => x === type).length
  const cost = count <= 5 ? 1 : Math.pow(3, count - 5)
  if (s.oracle.bits < cost) return
  s.oracle.bits -= cost
  s.oracle.spent += cost
  s.oracle.cells[idx] = type
}

function resetDestiny(s) {
  const cost = Math.max(0, Math.min(50, 20 + s.oracle.resets) - (s.tf.discount || 0))
  if (s.oracle.wish < cost) return
  s.oracle.wish -= cost
  s.oracle.bits += s.oracle.spent
  s.oracle.spent = 0
  s.oracle.cells.fill(0)
  s.oracle.resets++
}

addTab({
  id: 'oracle', title: '神谕', parent: 'g7', order: 3,
  show: (s) => s.gb.count >= 1,
  mount(root) {
    root.insertAdjacentHTML('beforeend',
      '<h2>神谕</h2><div class="tab-quote">使用神谕比特购买天命放进格子中。</div>')
    const info = el('div', 'kv', '')
    root.appendChild(info)
    root.appendChild(el('h3', '', '天命'))
    let selected = 1
    const types = el('div', 'buy-row')
    const typeRefs = DESTINY.map((d, i) => {
      const b = el('button', 'btn', d.short)
      b.style.borderColor = d.color
      b.title = `${d.name}：${d.desc}`
      b.addEventListener('click', () => { selected = i + 1 })
      types.appendChild(b)
      return { b, i }
    })
    root.appendChild(types)
    const grid = el('div', 'ch-grid')
    grid.style.gridTemplateColumns = 'repeat(5, minmax(0, 1fr))'
    const cells = []
    for (let i = 0; i < 49; i++) {
      const b = el('button', 'btn mini', '')
      b.style.minHeight = '38px'
      b.addEventListener('click', () => { placeDestiny(getState(), selected, i) })
      grid.appendChild(b)
      cells.push(b)
    }
    root.appendChild(grid)
    const effectInfo = el('div', 'kv', '')
    root.appendChild(effectInfo)
    const resetBtn = el('button', 'btn', '重置天命')
    resetBtn.addEventListener('click', () => resetDestiny(getState()))
    root.appendChild(resetBtn)

    return (s) => {
      const size = gridSize(s)
      const need = Math.pow(2, s.oracle.level)
      const open = s.garden.level >= 10
      info.innerHTML = `神谕等级：<b>${s.oracle.level}</b> ｜ 进度：${(s.oracle.prog / need * 100).toFixed(1)}%（需求 ${need}）<br/>`
        + `神谕比特：<b>${s.oracle.bits}</b> ｜ 愿力：<b>${s.oracle.wish.toFixed(1)}/1000</b> ｜ 天命效率 +${(efficiency(s) * 100).toFixed(1)}%<br/>`
        + (open ? '' : '<span class="tab-hint">神谕天命需要花园等级 10 开放。</span>')
      grid.style.gridTemplateColumns = `repeat(${size}, minmax(0, 1fr))`
      for (let i = 0; i < cells.length; i++) {
        const inGrid = i < size * size
        cells[i].style.display = inGrid ? '' : 'none'
        if (!inGrid) continue
        const t = s.oracle.cells[i]
        const d = DESTINY[t - 1]
        cells[i].textContent = d ? d.short : '·'
        cells[i].style.color = d ? d.color : 'var(--dim)'
        cells[i].disabled = !open
      }
      for (const r of typeRefs) {
        r.b.style.outline = selected === r.i + 1 ? '2px solid var(--cyan)' : ''
        r.b.disabled = !open
      }
      effectInfo.innerHTML = DESTINY.slice(0, 4).map((d, i) =>
        `${d.name}：+${oracleBonus(s, i + 1).toFixed(4)}`).join(' ｜ ')
      const cost = Math.max(0, Math.min(50, 20 + s.oracle.resets) - (s.tf.discount || 0))
      resetBtn.textContent = `重置天命（${cost} 愿力，返还 ${s.oracle.spent} 比特）`
      resetBtn.disabled = s.oracle.wish < cost || s.oracle.spent <= 0
    }
  }
})
