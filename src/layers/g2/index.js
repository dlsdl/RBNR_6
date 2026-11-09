// g2/index.js —— 第2层 · 乘法（组选项卡 + 子选项卡装配）
import { addTab } from '../../ui/tabs.js'
import './core.js'
import './upgrades.js'
import './primes.js'
import './challenges.js'

addTab({ id: 'g2', title: '乘法', order: 3, show: (s) => s.unlock.mult, mount: () => () => {} })
