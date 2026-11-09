// g4/index.js —— 第4层 · 序数（组选项卡 + 子选项卡装配）
import { addTab } from '../../ui/tabs.js'
import './core.js'
import './cycle.js'
import './prss.js'
import './bms.js'
import './iblp.js'
import './fos.js'

addTab({ id: 'g4', title: '???', order: 5, show: (s) => s.unlock.singularity, mount: () => () => {} })
