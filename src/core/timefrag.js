// timefrag.js —— 时间碎片转化器结算
import { TF_CONV_RATE, TF_CONV_MULT } from './constants.js'

// 每个 tick 按真实时间消耗碎片，返回本 tick 的全局时间加速倍率（1=无加速）
// 碎片不足以支付本 tick 时清空并停止加速
export function applyTimeFrag(s, realDt) {
  const tf = s.tf
  if (!tf || tf.conv === null) return 1
  const idx = tf.conv
  if (idx < 0 || idx >= TF_CONV_RATE.length) { tf.conv = null; return 1 }
  const cost = TF_CONV_RATE[idx] * realDt
  if (tf.count >= cost) {
    tf.count -= cost
    return TF_CONV_MULT[idx]
  }
  tf.count = 0
  tf.conv = null
  return 1
}
