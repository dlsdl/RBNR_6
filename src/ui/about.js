// about.js —— 杂项子选项卡：关于游戏
import { el } from './dom.js'
import { addTab } from './tabs.js'
import pkg from '../../package.json'

function mount(root) {
  root.appendChild(el('h2', '', '关于游戏'))
  root.appendChild(el('div', 'tab-quote', pkg.description))
  root.appendChild(el('div', '', '游戏名称：大数之路 RBNR^6 （因为已经重制了5次，这是第6次）'))
  root.appendChild(el('div', '', '作者：dlsdl'))
  root.appendChild(el('div', '', '本项目使用了Vue、Vite、pako.js、break_eternity.js、metanum.js'))

  // 当前年份（2027 年）已过去百分比进度条（保留两位小数）
  const start2027 = new Date(2027, 0, 1, 0, 0, 0, 0).getTime()
  const start2028 = new Date(2028, 0, 1, 0, 0, 0, 0).getTime()
  const label = el('div', 'kv year-progress-label', '')
  const bar = el('div', 'year-progress')
  const fill = el('div', 'year-progress-fill')
  bar.appendChild(fill)
  root.append(label, bar)

  return function update() {
    const now = Date.now()
    const frac = Math.max(0, Math.min(1, (now - start2027) / (start2028 - start2027)))
    const pct = frac * 100
    label.innerHTML = `2027 年已过去：<b>${pct.toFixed(2)}%</b>`
    fill.style.width = `${pct.toFixed(4)}%`
  }
}

addTab({ id: 'about', title: '关于游戏', parent: 'misc', order: 4, mount })
