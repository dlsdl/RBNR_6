// resetbtns.js —— 主界面右上角重置按钮（按解锁显示，显示预览收益）
import { el, setText, show, addClasses } from './dom.js'
import { onTickUI, requestReset } from '../core/engine.js'
import { preview, effectiveResetGain } from '../core/resets.js'
import { fmt } from '../core/format.js'
import { fmtM } from '../core/metanum.js'

// 从右到左：加法重置、乘法重置、指数重置 → DOM 顺序（左→右）为 exp, mult, add
// 打破无限后（第4~7层）0~3 层已冻结，只保留 4~7 层的重置按钮
const BTNS = [
  { type: 'exp', label: '指数重置', show: (s) => s.unlock.exp && !s.ord.broken },
  { type: 'mult', label: '乘法重置', show: (s) => s.unlock.mult && !s.ord.broken },
  { type: 'add', label: '加法重置', show: (s) => s.unlock.add && !s.ord.broken }
]

let resetBar = null
const pendingCustom = [] // 模块加载早于 mountResetBtns 时暂存

export function mountResetBtns(container) {
  resetBar = el('div', 'reset-bar')
  for (const def of pendingCustom.splice(0)) addResetBtn(def)
  const btns = BTNS.map((b) => {
    const btn = el('button', `reset-btn reset-${b.type}`)
    const label = el('span', 'reset-label', b.label)
    const gain = el('span', 'reset-gain', '+0')
    btn.append(label, gain)
    btn.addEventListener('click', () => {
      if (btn.classList.contains('can-reset')) requestReset(b.type)
    })
    resetBar.appendChild(btn)
    return { ...b, btn, gain }
  })
  container.appendChild(resetBar)

  onTickUI((s, der) => {
    for (const b of btns) {
      const vis = b.show(s)
      show(b.btn, vis)
      if (!vis) continue
      const g = effectiveResetGain(s, der, b.type)
      setText(b.gain, `+${fmt(g)}`)
      addClasses(b.btn, { 'can-reset': preview(s, b.type).gte(1) })
    }
  })
}

// 第4层及以后的重置按钮（九头蛇 / 非递归 / 证明论）。
// def = { type, label, cls, show(s), gainText(s)->string, canReset(s)->bool, onClick(s) }
// 插入到重置栏最前面，使层级越高越靠左（与加法<乘法<指数的从右到左顺序一致）。
export function addResetBtn(def) {
  if (!resetBar) { pendingCustom.push(def); return null }
  const btn = el('button', `reset-btn custom-reset ${def.cls || ''}`)
  btn.dataset.order = String(def.order ?? 0)
  const label = el('span', 'reset-label', def.label)
  const gain = el('span', 'reset-gain', '+0')
  btn.append(label, gain)
  btn.addEventListener('click', () => {
    const s = getStateLazy()
    if (s && def.canReset(s)) def.onClick(s)
  })
  insertCustom(btn)
  onTickUI((s) => {
    const vis = def.show(s)
    show(btn, vis)
    if (!vis) return
    setText(gain, def.gainText(s))
    addClasses(btn, { 'can-reset': def.canReset(s) })
  })
  return btn
}

// 按 order 升序从左到右插入（证明论10 < 非递归20 < 九头蛇30），
// 全部排在 0~3 层内置按钮（exp/mult/add）左侧
function insertCustom(btn) {
  const order = Number(btn.dataset.order) || 0
  const customs = [...resetBar.querySelectorAll('.custom-reset')]
  const next = customs.find((b) => (Number(b.dataset.order) || 0) > order)
  if (next) { resetBar.insertBefore(btn, next); return }
  const firstBuiltin = resetBar.querySelector('.reset-btn:not(.custom-reset)')
  resetBar.insertBefore(btn, firstBuiltin || null)
}

import { getState as getStateLazy } from '../core/engine.js'
