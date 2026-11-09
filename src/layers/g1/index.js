// g1/index.js —— 第1层 · 加法（组选项卡 + 子选项卡装配）
import { addTab } from '../../ui/tabs.js'
import './core.js'
import './upgrades.js'
import './apples.js'

addTab({ id: 'g1', title: '加法', order: 2, show: (s) => s.unlock.add, mount: () => () => {} })
