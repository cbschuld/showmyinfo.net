import { toast } from '../shell'
export async function copy(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    toast('Copied to clipboard')
  } catch {
    toast('Copy failed. Select the text manually.')
  }
}
export function browserInfo(ua: string) {
  const match = /(EdgA?|EdgiOS|Firefox|FxiOS|OPR|CriOS|Chrome|Version)\/([.\d]+)/g
  const versions = Array.from(ua.matchAll(match))
  const browsers = [
    ['Edg', 'Edge', 'Settings → About Microsoft Edge'],
    ['OPR', 'Opera', 'Menu → Update & Recovery'],
    ['Firefox', 'Firefox', 'Help → About Firefox'],
    ['FxiOS', 'Firefox', 'Open the App Store to check for updates'],
    ['CriOS', 'Chrome', 'Open the App Store to check for updates'],
    ['Chrome', 'Chrome', 'Help → About Google Chrome'],
    ['Version', 'Safari', 'System Settings → General → Software Update']
  ]
  for (const [token, name, help] of browsers) {
    const item = versions.find((m) => m[1]?.startsWith(token!))
    if (item)
      return {
        browser: name + ' ' + item[2],
        help: /Android/.test(ua)
          ? 'Check Google Play for updates'
          : /iPhone|iPad/.test(ua) && token === 'Version'
            ? 'Settings → General → Software Update'
            : help
      }
  }
  return { browser: 'Unknown browser', help: 'Use the browser About screen or system update settings' }
}
export function storageTest() {
  const key = 'smi-' + crypto.randomUUID()
  function test(kind: 'localStorage' | 'sessionStorage') {
    try {
      const s = window[kind]
      s.setItem(key, '1')
      const ok = s.getItem(key) === '1'
      s.removeItem(key)
      return ok ? 'Available' : 'Blocked'
    } catch {
      return 'Unavailable'
    }
  }
  let cookie = false
  try {
    document.cookie = key + '=1; SameSite=Strict; Max-Age=20'
    cookie = document.cookie.split('; ').includes(key + '=1')
    document.cookie = key + '=; Max-Age=0'
  } catch {
    /* blocked */
  }
  return {
    'First-party cookies': cookie ? 'Available' : 'Blocked',
    'Local storage': test('localStorage'),
    'Session storage': test('sessionStorage')
  }
}
export async function networkTest(speed: boolean): Promise<Record<string, string>> {
  const get = (url: string) =>
    fetch(url, {
      cache: 'no-store',
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      signal: AbortSignal.timeout(12000)
    })
  if (!speed) {
    async function probe(host: string) {
      try {
        const r = await get('https://' + host + '.ipify.org?format=json')
        if (r.ok) {
          const { ip } = await r.json()
          if (typeof ip === 'string' && (host === 'api6' ? ip.includes(':') : /^\d+(\.\d+){3}$/.test(ip)))
            return 'Reachable'
        }
      } catch {
        /* No usable response. */
      }
      return 'Unavailable or blocked'
    }
    const [v4, v6] = await Promise.all([probe('api'), probe('api6')])
    return { IPv4: v4, IPv6: v6 }
  }
  async function measure(bytes: number) {
    const start = performance.now()
    const response = await get('https://speed.cloudflare.com/__down?bytes=' + bytes)
    if (!response.ok || (await response.arrayBuffer()).byteLength !== bytes) throw Error('Incomplete sample')
    return performance.now() - start
  }
  const times = []
  for (let i = 0; i < 3; i++) times.push(await measure(1))
  const duration = await measure(5000000)
  return {
    'Median round trip': Math.round(times.sort((a, b) => a - b)[1]!) + ' ms',
    'Sample download': (40000 / duration).toFixed(1) + ' Mbps'
  }
}
