// hydratree.js —— 砍蛇游戏的九头蛇树规则（纯逻辑，不依赖 DOM / 状态）
// 九头蛇是一棵有序有根树：根的子节点从左到右顺序固定，叶节点即「头」。
// 第 n 回合砍掉叶子 a 后，若其父节点 b 不是根，则把 b 的子树（不含 a）复制 n 份挂到祖父节点上。

export function makeNode() {
  return { children: [] }
}

export function cloneNode(node) {
  return { children: node.children.map(cloneNode) }
}

// 第 n 个九头蛇：树根上方连接一条长度为 n 的链，共有 n 个非根节点
export function makeChain(n) {
  const root = makeNode()
  let cur = root
  for (let i = 0; i < n; i++) {
    const child = makeNode()
    cur.children.push(child)
    cur = child
  }
  return root
}

export function countLeaves(node, isRoot = true) {
  if (!isRoot && node.children.length === 0) return 1
  let sum = 0
  for (const ch of node.children) sum += countLeaves(ch, false)
  return sum
}

// 最左侧的叶子路径（用于自动/测试）
export function firstLeafPath(node, path = []) {
  if (path.length > 0 && node.children.length === 0) return path
  for (let i = 0; i < node.children.length; i++) {
    const hit = firstLeafPath(node.children[i], [...path, i])
    if (hit) return hit
  }
  return null
}

// 在根节点 root 上执行一回合砍头（原地修改树结构）。
// path 为从根的子节点索引开始、指向目标叶子的路径。
export function cutLeaf(root, path, turn) {
  if (!Array.isArray(path) || path.length === 0) return false
  let parent = root
  for (let d = 0; d < path.length - 1; d++) {
    parent = parent.children[path[d]]
    if (!parent) return false
  }
  const idx = path[path.length - 1]
  const leaf = parent.children[idx]
  if (!leaf || leaf.children.length > 0) return false
  // 砍掉叶子 a
  parent.children.splice(idx, 1)
  // 父节点 b 不是根时：把 b 的子树（已不含 a）复制 turn 份挂到祖父节点上
  if (path.length >= 2) {
    let grand = root
    for (let d = 0; d < path.length - 2; d++) grand = grand.children[path[d]]
    for (let i = 0; i < turn; i++) grand.children.push(cloneNode(parent))
  }
  return true
}
