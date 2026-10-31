// constants.js —— 全局常量
import { d } from './bignum.js'

export const TICK_DT = 0.05            // 20 tick / 秒
export const SAVE_KEY = 'rbnr-save'
export const SAVE_VERSION = 1
export const AUTOSAVE_INTERVAL = 15    // 秒
export const WATCHER_INTERVAL = 0.5    // 秒
export const OFFLINE_CAP = 24 * 3600  // 离线收益上限（秒）

// 8 个质因数：index 从 1 开始（p_1=2 …… p_8=19）
export const PRIMES = [2, 3, 5, 7, 11, 13, 17, 19]

// 四重软上限（指数 e = log10(获取量)）
// 阈值资源量分别为 2^256、2^(2^16)、2^(2^32)、2^(2^64)，每重把超出部分的倍数开平方
const L10_2 = Math.log10(2)
export const SOFTCAP_STARTS = [
  256 * L10_2,                  // 2^256
  65536 * L10_2,                // 2^(2^16)
  4294967296 * L10_2,           // 2^(2^32)
  18446744073709551616 * L10_2  // 2^(2^64)
]

export const EXP_REQ_ME = d('1.8e308')   // 指数重置所需乘法能量
export const MULT_REQ_AE = d('1.8e308')  // U2-12 / 挑战4 相关

// 时间碎片：4 个生成器的冷却（秒）与产量，4 个转化器每秒消耗与全局时间加速倍率
export const TF_GEN_COOLDOWN = [3600, 4 * 3600, 24 * 3600, 168 * 3600]
export const TF_GEN_YIELD = [600, 2000, 10000, 60000]
export const TF_CONV_RATE = [1, 3, 7, 15]
export const TF_CONV_MULT = [2, 4, 8, 16]

// 各资源中文显示名（0~7 层；m=true 表示 MetaNum 资源）
export const RES_META = [
  { key: 'number', name: '数值' },
  { key: 'ae', name: '加法能量' },
  { key: 'me', name: '乘法能量' },
  { key: 'ee', name: '指数能量' },
  { key: 'ord', name: '序数值', m: true },
  { key: 'he', name: '九头蛇能量', m: true },
  { key: 'ne', name: '非递归能量', m: true },
  { key: 'pe', name: '证明论能量', m: true }
]
