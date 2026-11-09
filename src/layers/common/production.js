// production.js —— 数值生产终算器（最后执行）
// 四类资源的统一最终获取量公式：(基础获取量 × 所有乘数) ^ (所有指数)，再过软上限。
import { d, floor } from '../../core/bignum.js'
import { addContributor, groupedGain } from '../../core/derived.js'
import { previewAdd, previewMult, previewExpBase, expMult } from '../../core/resets.js'

addContributor((der, s) => {
  const c = der.comp
  const gm = d(c.globalMult)
  const gp = d(c.globalPow)

  // 数值
  const base = c.addMode
    // 加法运算使用当前重置中累计的加法能量
    ? floor(s.res.run.ae.pow(der.addExp).add(1)).add(c.baseSucc)
    : c.baseSucc
  const numMult = c.multNum.mul(c.numMultExtra).mul(gm)
  const numPow = c.numPow.mul(gp)
  der.gain.number = groupedGain(base, numMult, numPow)
  der.mults.number = numMult
  der.opMode = c.addMode ? 'add' : 'succ'

  // 加法能量：基础 = 一次加法重置的原始收益；被动收益按该收益的百分比叠加
  const aeMult = c.aeMult.mul(gm)
  const aePow = c.aePow.mul(gp)
  der.gain.ae = groupedGain(previewAdd(s), aeMult, aePow).mul(c.aePassive)
  der.mults.ae = aeMult

  // 乘法能量：基础 = 一次乘法重置的原始收益
  const meMult = c.meMult.mul(gm)
  const mePow = c.mePow.mul(gp)
  der.gain.me = groupedGain(previewMult(s), meMult, mePow).mul(c.mePassive)
  der.mults.me = meMult

  // 指数能量：基础 = 对数公式部分，乘数 = M-CB-4 / 膨胀纪录 / 各层注册倍率
  const eeMult = expMult(s).mul(gm)
  const eePow = c.eePow.mul(gp)
  der.gain.ee = floor(groupedGain(previewExpBase(s), eeMult, eePow)).mul(c.eePassive)
  der.mults.ee = eeMult
}, 99)
