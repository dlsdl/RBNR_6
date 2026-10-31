// research/pages.js —— 数论研究分页注册表
// page = { show(s)->bool, mount(root,s)->update(s,d) }
const pages = new Map()

export function registerPage(n, page) { pages.set(n, page) }
export function getPage(n) { return pages.get(n) }
