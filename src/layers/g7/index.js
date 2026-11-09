// g7/index.js —— 第7层 · 证明论（组选项卡 + 子选项卡装配）
import { addTab } from '../../ui/tabs.js'
import './core.js'
import './parse.js'
import './milestones.js'
import './garden.js'
import './oracle.js'
import './sin.js'
import './prooford.js'
import './acid.js'
import './highmountain.js'

addTab({ id: 'g7', title: '证明论', order: 8, show: (s) => s.unlock.proof, mount: () => () => {} })
