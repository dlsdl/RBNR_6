// proof/core.js —— 第7层 · 证明论：证明论重置 / 解析成功判定（共享核心）
// 重置需求：序数 ε₀（序数值 = 底数↑↑底数，只能底数4后达到）；
// 公式 floor(10^(slog_底数(序数值) - 4))。重置第4~6层除循环之外的内容和数论研究3~4。
import { M, MZERO, MONE, mpow, mmul, madd, msub, mfloor, mslog, fmtM } from '../../core/metanum.js'
import { addResetBtn } from '../../ui/resetbtns.js'
import { baseOf, ordV, BOLD_UPS, peCumOrd } from '../../core/ordinal.js'
import { emit, EVT } from '../../core/events.js'
import { resetBms } from '../g4/bms.js'
import { resetHydraMode } from '../g5/hydramode.js'
import { resetUnocf } from '../g6/unocf.js'
import { addWish, oracleBonus } from './oracle.js'

export const PE_NAME = '证明论能量'
export const SYSTEMS = ['PA', 'KP', 'Π₁-CA₀', 'Π₂-CA₀', 'Z2', 'Zω', 'ZFC']
export const SYS_EFF = [
  '九头蛇能量获取 ×1e10^成功次数',
  '非递归能量获取 ×1e8^成功次数',
  '非递归重置次数获取 ×2^成功次数',
  '推演能量获取 ^1.1^成功次数',
  '九头蛇溶液获取 ^1.05^成功次数',
  '序数值获取 ×1e12^成功次数',
  '序数值获取 ^1.1^成功次数'
]

// ---- 重置 ----
export function proofPreview(s) {
  const b = baseOf(s)
  const v = peCumOrd(s)
  if (v.lt(M(2))) return MZERO
  const sl = mslog(v, b)
  const g = mfloor(mpow(M(10), msub(sl, 4))).add(1)
  return g.gt(0) ? g : MZERO
}

export function canProofReset(s) {
  return s.unlock.proof && !s.he.dil.active && peCumOrd(s).gte(ordV.epsilon0(baseOf(s)))
}

export function doProofReset(s) {
  if (!canProofReset(s)) return
  s.stats.reset.proof = (s.stats.reset.proof || 0) + 1
  const gain = mmul(proofPreview(s), madd(MONE, oracleBonus(s, 2))) // 时之命：证明论能量乘数
  s.pe.energy = madd(s.pe.energy, gain)
  s.pe.total = madd(s.pe.total || MZERO, gain)
  // 尝试解析当前系统
  tryParse(s)
  // 重置第4~6层除循环之外的内容（加粗解锁性升级与生活质量水晶不重置）
  if (s.he.dil.active) { s.he.dil.active = false; s.he.dil.snap = null }
  const keepTree = !!s.ne.tree['NRT12-1']
  const keepUps = new Set(BOLD_UPS)
  const CRY_KEEP = [
    ['Uqol101', ['U4-1', 'U4-3', 'U4-4']],
    ['Uqol102', ['U4-9', 'U4-10']],
    ['Uqol103', ['U5-1', 'U5-2', 'U5-3', 'U5-4']],
    ['Uqol104', ['U5D-1', 'U5D-2', 'U5D-3', 'U5D-4']],
    ['Uqol105', ['U6-1', 'U6-2', 'U6-3', 'U6-4']],
    ['Uqol106', ['U6-5', 'U6-6', 'U6-7', 'U6-8']],
    ['Uqol111', ['U4-2']],
    ['Uqol112', ['U5-14', 'U5-15']],
    ['Uqol113', ['U5-5', 'U5-9']],
    ['Uqol114', ['U5-6', 'U5-10']],
    ['Uqol115', ['U5-7', 'U5-11']],
    ['Uqol116', ['U5-8', 'U5-12']]
  ]
  for (const [qid, ids] of CRY_KEEP) if ((s.up[qid] || 0) > 0) for (const id of ids) keepUps.add(id)
  for (const id of Object.keys(s.up)) {
    if (/^(U[4-6]-|U5H-|U5D-|NT[34]-)/.test(id) && !keepUps.has(id)) s.up[id] = 0
  }
  s.ord.value = MZERO
  s.ord.hydraGain = MZERO
  s.ord.neGain = MZERO
  s.ord.peGain = MZERO
  s.he.energy = MZERO
  s.he.total = MZERO
  s.he.trans = MZERO; s.he.asc = MZERO; s.he.beyond = MZERO; s.he.rebirth = MZERO
  s.he.heads = MZERO; s.he.chops = MZERO; s.he.chopsTotal = MZERO
  s.he.hydra = 1; s.he.autoChop = false; s.he.hydraTree = null
  s.ne.energy = MZERO
  s.nt3 = { x: M(11), x31: MONE, x32: MONE, x33: MONE, t31: MONE, t32: MONE, t33: MONE }
  s.nt4 = { x: MZERO, a: MZERO, b: MONE, c: MONE }
  if (!(s.up['U4-5'] > 0)) s.unlock.nt3 = false
  if (!(s.up['U5-13'] > 0)) s.unlock.nt4 = false
  if (!keepTree) { s.ne.tree = Object.create(null); s.ne.theo = MZERO }
  // 第4~6层的果报后系统重置
  resetBms(s)
  resetHydraMode(s)
  resetUnocf(s)
  // M7-2 / M7-3 / M7-4（第1次果报后生效）
  const parses = s.pe.parse.reduce((a, b) => a + b, 0)
  const pi1 = Math.pow(2, s.pe.parse[2])
  if (s.gb.count >= 1) {
    if (parses >= 2) s.ne.resets += Math.max(2, Math.floor(2 * pi1))
    if (parses >= 4) s.tf.count += 3600
    if (parses >= 6) s.ne.resets += Math.max(4, Math.floor(4 * pi1))
  }
  // Uqol86：证明论重置时立即获得 10 非递归次数（同样受系统3非递归次数获取加成）
  if ((s.up['Uqol86'] || 0) > 0) s.ne.resets += Math.max(10, Math.floor(10 * pi1))
  // M7-1：每次证明论重置获得 3 生活质量水晶
  if (parses >= 1) s.pe.crystals += 3
  // 愿力：每次证明论重置 +10
  addWish(s, 10)
  emit(EVT.TOAST, { text: `证明论重置：获得 ${fmtM(gain)} ${PE_NAME}。` })
}

export function tryParse(s) {
  const i = s.pe.parseIdx
  if (s.pe.parse[i] >= 10) return
  const rate = (100 - 10 * s.pe.parse[i]) / 100
  if (Math.random() < rate) {
    s.pe.parse[i]++
    const total = s.pe.parse.reduce((a, b) => a + b, 0)
    emit(EVT.TOAST, { text: `解析成功：${SYSTEMS[i]}（第 ${s.pe.parse[i]} 次）`, cls: 'ms' })
    if (total >= 1 && !s.gb.unlocked) {
      s.gb.unlocked = true
      emit(EVT.UNLOCK, { name: '果报' })
    }
  }
}

// ---- 重置按钮 ----
addResetBtn({
  type: 'proof', label: '证明论重置', cls: 'reset-proof', order: 10,
  show: (s) => s.unlock.proof,
  gainText: (s) => `+${fmtM(proofPreview(s))}`,
  canReset: (s) => canProofReset(s) && proofPreview(s).gte(1),
  onClick: (s) => doProofReset(s)
})

// 组选项卡在 index.js 注册
