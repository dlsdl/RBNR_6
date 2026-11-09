// g6/index.js —— 第6层 · 非递归（组选项卡 + 子选项卡装配）
import { addTab } from '../../ui/tabs.js'
import './core.js'
import './milestones.js'
import './upgrades.js'
import './tree.js'
import './challenges.js'
import './unocf.js'
import './nonrecbms.js'
import './stable.js'

addTab({ id: 'g6', title: '非递归', order: 7, show: (s) => s.unlock.nonrec, mount: () => () => {} })
