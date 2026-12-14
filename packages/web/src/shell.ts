import './shell.css'
export function el<T extends HTMLElement = HTMLElement>(id: string) {
  return document.getElementById(id) as T
}
let timer: number
export function toast(message: string) {
  el('toast').textContent = message
  clearTimeout(timer)
  timer = window.setTimeout(() => (el('toast').textContent = ''), 2600)
}
const theme = el<HTMLSelectElement>('theme')
const system = matchMedia('(prefers-color-scheme: dark)')
try {
  const previous = localStorage.getItem('darkMode')
  theme.value = localStorage.getItem('theme') || (previous === null ? 'system' : previous === 'true' ? 'dark' : 'light')
} catch {
  /* Storage may be disabled. */
}
function apply() {
  const dark = theme.value === 'dark' || (theme.value === 'system' && system.matches)
  document.documentElement.classList.toggle('dark', dark)
}
apply()
theme.onchange = () => {
  apply()
  try {
    localStorage.setItem('theme', theme.value)
  } catch {
    toast('Theme set for this tab')
  }
}
system.addEventListener('change', apply)
const dialog = el<HTMLDialogElement>('palette')
const query = el<HTMLInputElement>('query')
const links = Array.from(dialog.querySelectorAll('a'))
function filter() {
  for (const link of links) link.hidden = !link.textContent?.toLowerCase().includes(query.value.toLowerCase())
}
query.oninput = filter
el('open').onclick = () => {
  query.value = ''
  filter()
  dialog.showModal()
  query.focus()
}
query.onkeydown = (e) => {
  if (e.key === 'Enter') {
    e.preventDefault()
    links.find((a) => !a.hidden)?.click()
  }
}
document.addEventListener('keydown', (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault()
    el('open').click()
  }
})
for (const link of document.querySelectorAll('nav a'))
  if ((link as HTMLAnchorElement).pathname === location.pathname && !link.getAttribute('href')?.startsWith('#'))
    link.setAttribute('aria-current', 'page')
