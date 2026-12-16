// achievements.js —— 第 -1 层 · 成就：多元并呈（80 正常 + 8 隐藏）
import { d, slog, gte } from '../core/bignum.js'
import { M } from '../core/metanum.js'
import { owned } from '../core/registry.js'
import { baseOf, ordV } from '../core/ordinal.js'

const QOL_ROWS_1_4 = [
  'Uqol11', 'Uqol12', 'Uqol13', 'Uqol14', 'Uqol15',
  'Uqol21', 'Uqol22', 'Uqol23', 'Uqol24', 'Uqol25',
  'Uqol31', 'Uqol32', 'Uqol33', 'Uqol34', 'Uqol35',
  'Uqol41', 'Uqol42', 'Uqol43', 'Uqol44', 'Uqol45'
]

const has = (s, id) => owned(s, id) > 0

export const ACH_DATA = [
  // ---- 第 0~1 层 ----
  { id: 0, title: '道↓理↑生一', desc: '数值到达1', check: (s) => gte(s.res.total.number, 1) },
  { id: 1, title: '现在挂机NaN秒就可以通关', desc: '开始自动获得数值', check: (s, der) => der.gain.number.gt(0) },
  { id: 2, title: '后继的重复是加法', desc: '进行一次加法重置', check: (s) => s.stats.reset.add >= 1 },
  { id: 3, title: '只有重置才有用的购买项算啥好购买项', desc: '购买 U1-7', check: (s) => has(s, 'U1-7') },
  { id: 4, title: '是的，后继运算的重复是加法运算', desc: '解锁苹果', check: (s) => has(s, 'U1-4') },
  { id: 5, title: '加法的重复是乘法', desc: '进行一次乘法重置', check: (s) => s.stats.reset.mult >= 1 },
  { id: 6, title: '免费但不完全免费', desc: '购买 U2-1', check: (s) => has(s, 'U2-1') },
  { id: 7, title: '1/2全力出击', desc: 'U1-1 计入 14 个升级', check: (s) => has(s, 'U1-1') && derCount(s) >= 12 },
  { id: 8, title: '全力出只因', desc: 'U1-1 计入 20 个升级', check: (s) => has(s, 'U1-1') && derCount(s) >= 20 },
  { id: 9, title: '质因数分解', desc: '购买至少一次质因数', check: (s) => has(s, 'p2') },
  { id: 10, title: '获得一亿资源可以得到什么？微不足道罢了。', desc: '获得 100,000,000 数值', check: (s) => gte(s.res.total.number, 1e8) },
  { id: 11, title: '欧拉函数', desc: '解锁数论研究', check: (s) => s.unlock.nt1 },
  { id: 12, title: '免费', desc: '购买 U2-6', check: (s) => has(s, 'U2-6') },
  { id: 13, title: '终于不用点加法升级了', desc: '购买 U2-7', check: (s) => has(s, 'U2-7') },
  { id: 14, title: 'TS181，和AD一样在第二层重置', desc: '解锁 U2-9', check: (s) => has(s, 'U2-9') },
  { id: 15, title: '这里有质因数23吗', desc: '购买一次质因数 19', check: (s) => has(s, 'p19') },
  // ---- 第 2 层末 ~ 第 3 层 ----
  { id: 16, title: '软上限纪元', desc: '触发软上限', check: (s) => s.unlock.softcapOnce },
  { id: 17, title: '挑战纪元', desc: '购买 U2-8', check: (s) => has(s, 'U2-8') },
  { id: 18, title: '(d^2/dx^2) x', desc: '购买 NT1-U1', check: (s) => has(s, 'NT1-U1') },
  { id: 19, title: '乘法的重复是指数', desc: '进行一次指数重置', check: (s) => s.stats.reset.exp >= 1 },
  { id: 20, title: '2指数能量', desc: '获得 1e1233 乘法能量', check: (s) => gte(s.res.total.me, '1e1233') },
  { id: 21, title: '那很快了', desc: '在 1 分钟内进行指数重置', check: (s) => gapLast(s) > 0 && gapLast(s) <= 60 },
  { id: 22, title: '前四行集齐了/打call', desc: '购买前四行 QoL 升级', check: (s) => QOL_ROWS_1_4.every((id) => has(s, id)) },
  { id: 23, title: '那很很很快了', desc: '在 1 秒内进行指数重置', check: (s) => gapLast(s) > 0 && gapLast(s) <= 1 },
  // ---- 指数层 ----
  { id: 24, title: '终于不用点乘法重置了', desc: '解锁 U3-9', check: (s) => has(s, 'U3-9') },
  { id: 25, title: '√2 not in Q', desc: '解锁数论研究2', check: (s) => s.unlock.nt2 },
  { id: 26, title: '棋盘学大变（×）', desc: '解锁棋盘', check: (s) => s.unlock.board },
  { id: 27, title: '需要用1MiB才能存下这个数字，但是我们用的是10^x', desc: '获得 e1,048,575 数值', check: (s) => gte(s.res.total.number, '1e1048575') },
  { id: 28, title: '你不是说好了每格两倍吗，怎么变成三倍了/发怒/发怒', desc: '获得 M-CB-1 里程碑', check: (s) => !!s.board.ms['M-CB-1'] },
  { id: 29, title: '急急急', desc: '解锁 U3-8', check: (s) => has(s, 'U3-8') },
  { id: 30, title: '天文学大变', desc: '雇佣一名天文学家', check: (s) => s.stats.astronomerHired >= 1 },
  { id: 31, title: '指数指数时代', desc: '获得超过 e6.871e10 数字', check: (s) => gte(s.res.total.number, '1e68710000000') },
  { id: 32, title: '全力推进...好吧并不是很全', desc: '解锁 U3-13', check: (s) => has(s, 'U3-13') },
  { id: 33, title: 'Dilate', desc: '解锁对数膨胀', check: (s) => s.unlock.dilation },
  { id: 34, title: 'Restart', desc: '进入对数膨胀', check: (s) => s.stats.enterDil >= 1 },
  { id: 35, title: '膨胀中的乘法', desc: '在对数膨胀中购买 u1-8', check: (s) => !!s.dil.asc['u1-8'] },
  { id: 36, title: '膨胀中的挑战', desc: '在对数膨胀中购买 u2-8', check: (s) => !!s.dil.asc['u2-8'] },
  { id: 37, title: '1/x', desc: '解锁奇点生成器', check: (s) => s.unlock.singularity },
  { id: 38, title: '10^^4', desc: '获得 ee1.000e10 数值', check: (s) => gte(slog(s.res.total.number), 4) },
  { id: 39, title: '10^^100', desc: '获得 1.000F100 数值', check: (s) => gte(slog(s.res.total.number), 100) },
  // ---- 第 4~5 层（果报前）----
  { id: 40, title: '虚假之天', desc: '购买 3 个升级天', check: (s) => daysCount(s) >= 3 },
  { id: 41, title: '六天创世', desc: '购买 6 个升级天', check: (s) => daysCount(s) >= 6 },
  { id: 42, title: '九天神洛', desc: '购买 9 个升级天', check: (s) => daysCount(s) >= 9 },
  { id: 43, title: '超越real.无限', desc: '打破无限，开始每秒获得序数', check: (s) => !!s.ord.broken },
  { id: 44, title: '加速', desc: '序数到达 ω^4', check: (s) => s.ord.value.gte(ordV.omegaPow(baseOf(s), 4)) },
  { id: 45, title: '第一次相遇', desc: '解锁数论研究3', check: (s) => !!s.unlock.nt3 },
  { id: 46, title: '降低底数', desc: '底数减少至 8', check: (s) => baseOf(s) <= 8 },
  { id: 47, title: 'LAO', desc: '序数到达 ω^ω', check: (s) => s.ord.value.gte(ordV.omegaOmega(baseOf(s))) },
  { id: 48, title: '十', desc: '获得 10 九头蛇能量', check: (s) => s.he.total.gte(M(10)) },
  { id: 49, title: '新的转生层级', desc: '进行一次转生', check: (s) => s.he.trans.gt(0) },
  { id: 50, title: '四大皆空', desc: '进行一次飞升', check: (s) => s.he.asc.gt(0) },
  { id: 51, title: '越过高墙', desc: '底数减少至 4', check: (s) => baseOf(s) <= 4 },
  { id: 52, title: '赫拉克勒斯之战', desc: '击败第 1 个九头蛇', check: (s) => s.he.hydra >= 2 },
  { id: 53, title: 'Optimal_hydra(4)', desc: '击败第 4 个九头蛇', check: (s) => s.he.hydra >= 5 },
  { id: 54, title: '膨胀的反面', desc: '进入稀释', check: (s) => !!s.he.dil.active || (s.he.dil.enteredAt || 0) > 0 },
  { id: 55, title: '溶液升级的抉择', desc: '获得 10000 九头蛇溶液', check: (s) => s.he.dil.solution.gte(M(10000)) },
  // ---- 第 6 层 · 非递归 ----
  { id: 56, title: '折叠纪元', desc: '进行 1 次非递归重置', check: (s) => s.ne.resets >= 1 },
  { id: 57, title: '天堑的一公里', desc: '进行 10 次非递归重置', check: (s) => s.ne.resets >= 10 },
  { id: 58, title: '新的升级', desc: '购买前 4 个非递归升级', check: (s) => ['U6-1', 'U6-2', 'U6-3', 'U6-4'].every((id) => has(s, id)) },
  { id: 59, title: '多行研究', desc: '购买 NRT8-1', check: (s) => !!s.ne.tree['NRT8-1'] },
  { id: 60, title: '第二次挑战纪元', desc: '完成 1 次非递归挑战 1', check: (s) => (s.ne.ch[0] || 0) >= 1 },
  { id: 61, title: '大清算', desc: '完成 1 次非递归挑战 6', check: (s) => (s.ne.ch[5] || 0) >= 1 },
  { id: 62, title: '显然易证', desc: '进行 1 次证明论重置', check: (s) => (s.stats.reset.proof || 0) >= 1 },
  { id: 63, title: '征服一阶算术', desc: '证明 prss 的良序性', check: (s) => !!s.nt5 && s.nt5.lem.every(Boolean) },
  // ---- 第 7 层 · 证明论 / 果报 ----
  { id: 64, title: '横压一世', desc: '进行第一次果报', check: (s) => s.gb.count >= 1 },
  { id: 65, title: '反物质维度？', desc: '购买第二 BMS 维度', check: (s) => (s.bms.dims[1] || 0) >= 1 },
  { id: 66, title: '火箭速度', desc: '第一次果报后进行一次九头蛇重置', check: (s) => s.gb.count >= 1 && s.he.total.gt(0) },
  { id: 67, title: '光的速度', desc: '第一次果报后进行一次非递归重置', check: (s) => s.gb.count >= 1 && s.ne.resets >= 1 },
  { id: 68, title: '解析的旅程', desc: '进行 4 次证明论重置', check: (s) => (s.stats.reset.proof || 0) >= 4 },
  { id: 69, title: '大数花园？', desc: '开始获得想法', check: (s) => s.garden.totalIdeas.gt(0) },
  { id: 70, title: '我知道了！', desc: '获得灵感', check: (s) => s.garden.insp.gt(0) },
  { id: 71, title: '花园升级', desc: '花园等级到达 6', check: (s) => s.garden.level >= 6 },
  { id: 72, title: '降临', desc: '获得 1 神谕比特', check: (s) => s.oracle.level >= 1 },
  { id: 73, title: '天命', desc: '获得 10 神谕比特', check: (s) => s.oracle.level >= 10 },
  { id: 74, title: '再次进军九头蛇', desc: '获得充能九头蛇能量', check: (s) => (s.he.modeResets || 0) >= 1 },
  { id: 75, title: '欢迎打扰', desc: '合成 1 个 pω(ω)', check: (s) => (s.hm.pw || 0) >= 1 },
  { id: 76, title: '果糕OCF', desc: '开启 UNOCF 推演', check: (s) => !!s.unocf.started },
  { id: 77, title: '果糕大基数', desc: 'UNOCF 推演 2^64 次', check: (s) => s.unocf.count.gte(M('18446744073709551616')) },
  { id: 78, title: '跳出轮回', desc: '购买 1 次 NT5-B5', check: (s) => has(s, 'NT5-B5') },
  { id: 79, title: '征服二阶算术', desc: '证明 BMS 的良序性', check: (s) => !!s.nt5 && s.nt5.bmsLem.every(Boolean) },
  // ---- 隐藏成就 ----
  { id: -1, title: '大数理论', desc: '在解锁之前，翻到数论研究 9', hidden: true, check: (s) => !s.unlock.nt1 && !!s.stats.ntPeek9 },
  { id: -2, title: 'Literal', desc: '按字面意思操作', hidden: true, check: () => false }, // TODO 第二阶段
  { id: -3, title: "I'll happily smith some temporary runes for you.", desc: '获得 2 天的加速时间', hidden: true, check: (s) => s.stats.accelTime.gte(172800) },
  { id: -4, title: 'ψ(Ω^ψ(Ω^7))', desc: '获得 10 天的加速时间', hidden: true, check: (s) => s.stats.accelTime.gte(864000) },
  { id: -5, title: 'Stack overflow', desc: '在自动机里产生 Range error: maximum call stack exceeded', hidden: true, check: () => false }, // TODO
  { id: -6, title: '666拜谢被反转了', desc: '在启用颜色反转时点击拜谢', hidden: true, check: () => false }, // TODO 第二阶段
  { id: -7, title: '我刚才是不是看错了', desc: '在模糊下购买研究树112右边的研究', hidden: true, check: () => false }, // TODO
  { id: -8, title: 'φ(1,0,w,0)', desc: '', hidden: true, check: () => false }
]

function derCount(s) {
  const c = (ids) => ids.filter((id) => owned(s, id) > 0).length
  const U0 = ['U0-1', 'U0-2', 'U0-3', 'U0-4']
  const U1 = ['U1-1', 'U1-2', 'U1-3', 'U1-4', 'U1-5', 'U1-6', 'U1-7', 'U1-8']
  const U2 = ['U2-1', 'U2-2', 'U2-3', 'U2-4', 'U2-5', 'U2-6', 'U2-7', 'U2-8', 'U2-9', 'U2-10', 'U2-11', 'U2-12']
  return c(U0) + c(U1) + c(U2)
}

function gapLast(s) {
  const a = s.stats.expAt
  if (a.length < 2) return 0
  return a[a.length - 1] - a[a.length - 2]
}

function daysCount(s) {
  const d_ = s.ord && s.ord.days
  if (!d_) return 0
  return Object.keys(d_).filter((k) => d_[k]).length
}
