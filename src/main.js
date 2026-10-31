// main.js —— 启动入口
import './styles/main.css'
import './layers/index.js'
import './ui/settings.js'
import './ui/achievements.js'
import './ui/misc.js'
import './ui/stats.js'
import './ui/timefrag.js'
import './ui/help.js'
import './ui/about.js'
if (import.meta.env.DEV) import('./ui/devtest.js')
import { start } from './core/engine.js'
import { mountShell } from './ui/shell.js'

start()
mountShell(document.getElementById('app'))

// 调试钩子（控制台用）
import { getState, takeOfflineSummary } from './core/engine.js'
import * as N from './core/bignum.js'
import { emit, EVT } from './core/events.js'
import { fmtTime } from './core/format.js'
window.RBNR = { getState, N }

const offline = takeOfflineSummary()
if (offline > 10) {
  emit(EVT.TOAST, { text: `欢迎回来！离线 ${fmtTime(offline)}，已按当前产能结算收益。` })
}

