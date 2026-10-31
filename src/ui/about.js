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
  
}

addTab({ id: 'about', title: '关于游戏', parent: 'misc', order: 4, mount })
