// timefrag.js —— 杂项子选项卡：时间碎片（生成器 / 转化器）
import { el, setText, addClasses } from './dom.js'
import { addTab } from './tabs.js'
import { getState } from '../core/engine.js'
import { emit, EVT } from '../core/events.js'
import { fmtTime } from '../core/format.js'
import { TF_GEN_COOLDOWN, TF_GEN_YIELD, TF_CONV_RATE, TF_CONV_MULT } from '../core/constants.js'

const ROMAN = ['I', 'II', 'III', 'IV']
const num = (n) => Math.floor(n).toLocaleString('en-US')

function mount(root) {
  root.insertAdjacentHTML('beforeend',
    `<h2>时间碎片</h2><div class="tab-quote">时间从不等人，但碎片可以。</div>`)
  const total = el('div', 'tf-total', '时间碎片：0')
  const status = el('div', 'tf-status', '全局时间加速：未开启')
  root.append(total, status)

  root.appendChild(el('h3', '', '碎片生成器'))
  const genGrid = el('div', 'tf-grid')
  const gens = TF_GEN_COOLDOWN.map((cd, i) => {
    const card = el('div', 'tf-card')
    card.appendChild(el('div', 'tf-title', `碎片生成器 ${ROMAN[i]}`))
    card.appendChild(el('div', 'tf-desc',
      `冷却 ${fmtTime(cd)} · 每次产出 ${TF_GEN_YIELD[i].toLocaleString('en-US')} 碎片`))
    const st = el('div', 'tf-state', '')
    const btn = el('button', 'btn tf-btn', '收取')
    btn.addEventListener('click', () => {
      const s = getState()
      if (Date.now() < s.tf.genReady[i]) return
      s.tf.genReady[i] = Date.now() + TF_GEN_COOLDOWN[i] * 1000
      s.tf.count += TF_GEN_YIELD[i]
      s.tf.discount = Math.min(50, (s.tf.discount || 0) + [1, 5, 25, 125][i])
      emit(EVT.TOAST, { text: `获得 ${TF_GEN_YIELD[i].toLocaleString('en-US')} 时间碎片` })
      update(s)
    })
    card.append(st, btn)
    genGrid.appendChild(card)
    return { i, st, btn }
  })
  root.appendChild(genGrid)

  root.appendChild(el('h3', '', '碎片转化器'))
  const convGrid = el('div', 'tf-grid')
  const convs = TF_CONV_RATE.map((rate, i) => {
    const card = el('div', 'tf-card')
    card.appendChild(el('div', 'tf-title', `碎片转化器 ${ROMAN[i]}`))
    card.appendChild(el('div', 'tf-desc',
      `每秒消耗 ${rate} 碎片，全局时间加速 ×${TF_CONV_MULT[i]}`))
    const btn = el('button', 'btn tf-btn', '开启')
    btn.addEventListener('click', () => {
      const s = getState()
      if (s.tf.conv === i) {
        s.tf.conv = null
        emit(EVT.TOAST, { text: '已关闭时间加速' })
      } else {
        if (s.tf.count <= 0) {
          emit(EVT.TOAST, { text: '时间碎片不足，请先收取生成器产出' })
          return
        }
        s.tf.conv = i
        emit(EVT.TOAST, { text: `已开启全局时间加速 ×${TF_CONV_MULT[i]}` })
      }
      update(s)
    })
    card.appendChild(btn)
    convGrid.appendChild(card)
    return { card, btn }
  })
  root.appendChild(convGrid)

  function update(s) {
    const tf = s.tf
    setText(total, `时间碎片：${num(tf.count)}`)
    setText(status, tf.conv === null
      ? '全局时间加速：未开启'
      : `全局时间加速：×${TF_CONV_MULT[tf.conv]}（每秒消耗 ${TF_CONV_RATE[tf.conv]} 碎片）`)

    const now = Date.now()
    for (const g of gens) {
      const left = Math.max(0, tf.genReady[g.i] - now)
      const ready = left <= 0
      setText(g.st, ready ? '已就绪' : `冷却中：${fmtTime(left / 1000)}`)
      g.btn.disabled = !ready
    }
    convs.forEach((c, i) => {
      addClasses(c.card, { active: tf.conv === i })
      setText(c.btn, tf.conv === i ? '关闭' : '开启')
    })
  }

  return update
}

addTab({ id: 'timefrag', title: '时间碎片', parent: 'misc', order: 6, mount })
