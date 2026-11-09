// g0/index.js —— 第0层 · 后继（组选项卡 + 子选项卡装配）
import { addTab } from '../../ui/tabs.js'
import './core.js'
import './upgrades.js'

addTab({ id: 'g0', title: '后继', order: 1, mount: () => () => {} })
