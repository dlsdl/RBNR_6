// g3/index.js —— 第3层 · 指数（组选项卡 + 子选项卡装配）
import { addTab } from '../../ui/tabs.js'
import './core.js'
import './upgrades.js'
import './board.js'
import './logarithm.js'
import './dilation.js'

addTab({ id: 'g3', title: '指数', order: 4, show: (s) => s.unlock.exp, mount: () => () => {} })
