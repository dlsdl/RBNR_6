// dom.js —— 极简 DOM 构建 helper
export function el(tag, cls, html) {
  const e = document.createElement(tag)
  if (cls) e.className = cls
  if (html !== undefined && html !== null) e.innerHTML = html
  return e
}

export function clear(node) {
  while (node.firstChild) node.removeChild(node.firstChild)
  return node
}

// 批量设置文本（安全，不走 innerHTML）
export function setText(node, text) {
  if (node && node.textContent !== text) node.textContent = text
}

export function show(node, visible) {
  if (node) node.style.display = visible ? '' : 'none'
}

export function addClasses(node, map) {
  for (const [cls, on] of Object.entries(map)) node.classList.toggle(cls, !!on)
}
