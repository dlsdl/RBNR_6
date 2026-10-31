// save.js —— 序列化 / pako 压缩 / localStorage / 导入导出 / 离线入口
import { deflate, inflate } from 'pako'
import { Decimal, d } from './bignum.js'
import { MetaNum } from './metanum.js'
import { defaultState } from './state.js'
import { SAVE_KEY, SAVE_VERSION, OFFLINE_CAP } from './constants.js'

// 压缩存档标记：pako 压缩 + base64；无此标记的字符串按旧版明文 JSON 解析
const SAVE_HEAD = 'pako:'

// Decimal 自带 toJSON()，会先于 JSON.stringify 的 replacer 生效，
// 因此先手动深度遍历包装成 { $D: '...' }；MetaNum 同理包装为 { $M: '...' }
function wrap(v) {
  if (v instanceof Decimal) return { $D: v.toString() }
  if (v instanceof MetaNum) return { $M: v.toString() }
  if (Array.isArray(v)) return v.map(wrap)
  if (v && typeof v === 'object') {
    const o = {}
    for (const k of Object.keys(v)) o[k] = wrap(v[k])
    return o
  }
  return v
}

function reviver(k, v) {
  if (v && typeof v === 'object' && typeof v.$D === 'string') {
    try { return d(v.$D) } catch { return v }
  }
  if (v && typeof v === 'object' && typeof v.$M === 'string') {
    try { return new MetaNum(v.$M) } catch { return v }
  }
  return v
}

export function serialize(state) {
  return JSON.stringify(wrap(state))
}

export function deserialize(text) {
  return JSON.parse(text, reviver)
}

// 任意切片的 Decimal 安全编码 / 解码（对数膨胀快照用）
export function encode(v) { return JSON.stringify(wrap(v)) }
export function decode(text) { return JSON.parse(text, reviver) }

// 字节 <-> base64（分块调用 fromCharCode，避免大存档超出参数上限）
function toBase64(bytes) {
  let bin = ''
  const CHUNK = 0x8000
  for (let i = 0; i < bytes.length; i += CHUNK) {
    bin += String.fromCharCode.apply(null, bytes.subarray(i, i + CHUNK))
  }
  return btoa(bin)
}
function fromBase64(text) {
  const bin = atob(text)
  const bytes = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
  return bytes
}

// 压缩存档：SAVE_HEAD + base64(pako deflate(JSON))
function pack(state) {
  return SAVE_HEAD + toBase64(deflate(serialize(state)))
}
// 解压存档；无标记视为旧版明文 JSON，原样返回
function unpack(text) {
  if (!text.startsWith(SAVE_HEAD)) return text
  return new TextDecoder().decode(inflate(fromBase64(text.slice(SAVE_HEAD.length))))
}

// 用默认值补齐存档中缺失的键（开发期结构演进时保持健壮）
// 注意：base 中的空映射（up/ach/board.ms 等）会动态生长，存档里多出的键必须原样保留
function hydrate(obj, base) {
  if (Array.isArray(base)) return Array.isArray(obj) ? obj : base
  // Decimal / MetaNum 视为叶子值；两者类型不匹配时按字符串迁移（旧存档兼容）
  if (base instanceof MetaNum) {
    if (obj === undefined || obj === null) return base
    if (obj instanceof MetaNum) return obj
    const raw = obj instanceof Decimal ? obj.toString() : obj
    if (typeof raw === 'number' || typeof raw === 'string') {
      try { return new MetaNum(raw) } catch { return base }
    }
    return base
  }
  if (base instanceof Decimal) {
    if (obj === undefined || obj === null) return base
    if (obj instanceof Decimal) return obj
    const raw = obj instanceof MetaNum ? obj.toString() : obj
    if (typeof raw === 'number' || typeof raw === 'string') {
      try { return d(raw) } catch { return base }
    }
    return base
  }
  if (base && typeof base === 'object' && !(base instanceof Decimal)) {
    if (!obj || typeof obj !== 'object') return base
    const out = Object.create(Object.getPrototypeOf(base))
    for (const k of Object.keys(base)) {
      out[k] = k in obj ? hydrate(obj[k], base[k]) : base[k]
    }
    // 保留存档中存在、默认态中还没有的键（购买 id / 成就 / 里程碑等）
    for (const k of Object.keys(obj)) {
      if (!(k in out)) out[k] = obj[k]
    }
    return out
  }
  return obj === undefined ? base : obj
}

// 旧存档迁移：hydrate 会保留默认态没有的键，需显式清掉已废弃的 newsViewed
function migrate(state) {
  delete state.stats.newsViewed
  return state
}

// 硬重置 / 导入存档后的 reload 会触发 beforeunload，用此开关阻止内存态回写覆盖
let suppress = false
export function suppressAutosave() { suppress = true }

export function saveGame(state) {
  if (suppress) return false
  state.meta.lastTick = Date.now()
  state.meta.saveCount++
  try {
    localStorage.setItem(SAVE_KEY, pack(state))
    return true
  } catch (e) {
    console.error('[save] 写入失败', e)
    return false
  }
}

export function loadGame() {
  const text = localStorage.getItem(SAVE_KEY)
  if (!text) return null
  try {
    const parsed = deserialize(unpack(text))
    return migrate(hydrate(parsed, defaultState()))
  } catch (e) {
    console.error('[save] 读取失败', e)
    return null
  }
}

export function hasSave() {
  return !!localStorage.getItem(SAVE_KEY)
}

export function wipeSave() {
  localStorage.removeItem(SAVE_KEY)
}

export function exportSave(state) {
  return pack(state)
}

export function importSave(text) {
  const t = text.trim()
  let json
  if (t.startsWith(SAVE_HEAD) || t.startsWith('{')) {
    json = unpack(t) // 新版压缩串 / 明文 JSON
  } else {
    json = decodeURIComponent(escape(atob(t))) // 旧版导出：base64(UTF-8 JSON)
  }
  const parsed = deserialize(json)
  return migrate(hydrate(parsed, defaultState()))
}

// 离线秒数（clamp 到 OFFLINE_CAP）
export function offlineSeconds(state) {
  const elapsed = (Date.now() - state.meta.lastTick) / 1000
  if (!isFinite(elapsed) || elapsed <= 0) return 0
  return Math.min(elapsed, OFFLINE_CAP)
}
