// g5/index.js —— 第5层 · 九头蛇（组选项卡 + 子选项卡装配）
import { addTab } from '../../ui/tabs.js'
import './core.js'
import './engine.js'
import './hydragame.js'
import './dilute.js'
import './hydramode.js'
import './refine.js'
import './awaken.js'

addTab({ id: 'g5', title: '九头蛇', order: 6, show: (s) => s.unlock.hydra, mount: () => () => {} })
