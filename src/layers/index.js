// layers/index.js —— 各层与全局模块在此导入，副作用即注册
// 0~7 层按 g0~g7 文件夹组织，每层 index.js 负责组选项卡与子选项卡装配
import './g0/index.js'
import './g1/index.js'
import './g2/index.js'
import './g3/index.js'
import './g4/index.js'
import './g5/index.js'
import './g6/index.js'
import './g7/index.js'
import './g8/index.js'
// 数论研究（跨层顶级选项卡）
import './research/research.js'
import './research/nt1.js'
import './research/nt2.js'
import './research/nt3.js'
import './research/nt4.js'
import './research/nt5.js'
// 跨层共享模块
import './common/uptree.js'
import './common/achievements.js'
import './common/production.js' // 数值生产终算器（最后执行）
