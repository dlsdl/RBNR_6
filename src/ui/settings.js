// settings.js —— 选项卡：设置（存档、导入导出、显示彩蛋）
import { el } from './dom.js'
import { addTab } from './tabs.js'
import { saveGame, exportSave, importSave, wipeSave, suppressAutosave } from '../core/save.js'
import { getState } from '../core/engine.js'
import { emit, EVT } from '../core/events.js'

function row(labelText, control) {
  const r = el('div', 'set-row')
  r.appendChild(el('label', 'set-label', labelText))
  r.appendChild(control)
  return r
}
function checkbox(obj, key, onChange) {
  const c = document.createElement('input')
  c.type = 'checkbox'
  c.checked = !!obj[key]
  c.addEventListener('change', () => { obj[key] = c.checked; onChange && onChange() })
  return c
}

function mount(root) {
  const s = getState()
  const st = s.meta.settings

  root.appendChild(el('h2', '', '设置'))

  root.appendChild(row('自动保存（每 15 秒）', checkbox(st, 'autosave')))
  root.appendChild(row('模糊模式（惊喜）', checkbox(st, 'blur')))
  root.appendChild(row('颜色反转', checkbox(st, 'invert')))

  const sel = document.createElement('select')
  for (const [v, label] of [['simple', '简单版挑战描述'], ['detailed', '详细版挑战描述']]) {
    const o = document.createElement('option')
    o.value = v
    o.textContent = label
    if (st.challengeDesc === v) o.selected = true
    sel.appendChild(o)
  }
  sel.addEventListener('change', () => { st.challengeDesc = sel.value })
  root.appendChild(row('挑战描述', sel))

  const newsBtn = el('button', 'btn', '重新开启滚动新闻')
  newsBtn.addEventListener('click', () => { s.meta.news.enabled = true })
  root.appendChild(newsBtn)

  root.appendChild(el('h3', '', '存档'))
  const saveBtn = el('button', 'btn', '手动保存')
  saveBtn.addEventListener('click', () => {
    saveGame(s)
    emit(EVT.TOAST, { text: '已保存' })
  })
  root.appendChild(saveBtn)

  const ta = el('textarea', 'save-area')
  ta.placeholder = '导出的存档字符串将显示在这里……'
  const expBtn = el('button', 'btn', '导出存档')
  expBtn.addEventListener('click', () => { ta.value = exportSave(s) })
  root.appendChild(expBtn)
  root.appendChild(ta)

  const impBtn = el('button', 'btn', '导入存档')
  impBtn.addEventListener('click', () => {
    try {
      const imported = importSave(ta.value)
      saveGame(imported)
      suppressAutosave()
      location.reload()
    } catch (e) {
      emit(EVT.TOAST, { text: '存档字符串无效' })
    }
  })
  root.appendChild(impBtn)

  const wipeBtn = el('button', 'btn btn-danger', '硬重置（删除存档）')
  wipeBtn.addEventListener('click', () => {
    if (confirm('确定删除全部存档？此操作不可撤销。')) {
      suppressAutosave()
      wipeSave()
      location.reload()
    }
  })
  root.appendChild(wipeBtn)

  return () => {}
}

addTab({ id: 'settings', title: '设置', parent: 'misc', order: 3, mount })
