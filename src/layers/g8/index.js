// g8/index.js —— 第8层 · 基数（大基数宇宙）：逻辑与子选项卡装配
import { addTab } from '../../ui/tabs.js'
import './core.js'
import './items.js'
import './combat.js'
import './crafting.js'
import './world.js'
import './tab_cardinal.js'
import './tab_warehouse.js'
import './tab_crafting.js'
import './tab_world.js'

addTab({ id: 'g8', title: '基数', order: 8.5, show: (s) => s.unlock.cardinal, mount: () => () => {} })
