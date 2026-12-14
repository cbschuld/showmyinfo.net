import { useEffect, useState } from 'preact/hooks'
import pages from './pages.json'
import { serverInfo, clientInfo } from './lib/store'
import { fetchServerInfo } from './lib/api'
import { browserInfo, copy, storageTest, networkTest } from './lib/tools'
import { MediaTest, InputTest } from './Devices'
import { Report } from './Report'
import { Advanced } from './Advanced'

const mode = pages.find(([path]) => location.pathname === '/' + path)?.[2] ?? 'home'
const { browser, help } = browserInfo(navigator.userAgent)
function Rows({ fields }: { fields: Record<string, string> }) {
  return (
    <>
      {Object.entries(fields).map(([name, value]) => (
        <div class="line" key={name}>
          <span>{name}</span>
          <code>{value}</code>
          <button aria-label={'Copy ' + name} onClick={() => copy(value)}>
            Copy
          </button>
        </div>
      ))}
    </>
  )
}
function NetworkTest() {
  const [results, setResults] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState(false)
  const speed = mode === 'speed'
  async function test() {
    setBusy(true)
    setResults({})
    try {
      setResults(await networkTest(speed))
    } catch {
      setResults({ Result: 'Test unavailable. Check your connection or try again.' })
    } finally {
      setBusy(false)
    }
  }
  return (
    <>
      <p>
        {speed
          ? 'Starting downloads about 5 MB from speed.cloudflare.com.'
          : 'Starting sends requests to api.ipify.org and api6.ipify.org.'}{' '}
        The provider will see your IP address.
      </p>
      <button class="primary" disabled={busy} onClick={test}>
        {busy ? 'Testing…' : 'Start test'}
      </button>
      <div aria-live="polite">
        <Rows fields={results} />
      </div>
    </>
  )
}
function Details() {
  const [status, setStatus] = useState('')
  async function load() {
    setStatus('Checking…')
    try {
      const { collectClientInfo } = await import('./lib/fingerprint')
      clientInfo.value = await collectClientInfo()
      setStatus('')
    } catch {
      setStatus('Some checks were blocked. Basic information is still available.')
    }
  }
  return (
    <details>
      <summary>Advanced device diagnostics</summary>
      {clientInfo.value ? (
        <Advanced />
      ) : (
        <>
          <p>
            Run additional local checks for fonts, browser fingerprints, WebRTC, device features and permissions. Full
            results may identify your device.
          </p>
          <button onClick={load} disabled={status === 'Checking…'}>
            Run advanced checks
          </button>{' '}
          <span role="status">{status}</span>
        </>
      )}
    </details>
  )
}
export function App() {
  const [, refresh] = useState(0)
  const [error, setError] = useState('')
  const [offset, setOffset] = useState('')
  const [storage, setStorage] = useState<Record<string, string>>({})
  async function load() {
    setError('')
    const start = Date.now()
    try {
      const server = await fetchServerInfo()
      serverInfo.value = server
      setOffset(Math.round(Date.parse(server.timestamp) - (start + Date.now()) / 2) + ' ms')
    } catch {
      setError('Network information unavailable.')
    }
  }
  useEffect(() => {
    if (['home', 'ip', 'support', 'clock'].includes(mode)) void load()
    const update = () => refresh((i) => i + 1)
    window.addEventListener('resize', update)
    const timer = mode === 'clock' ? window.setInterval(update, 1000) : undefined
    return () => {
      window.removeEventListener('resize', update)
      clearInterval(timer)
    }
  }, [])
  const server = serverInfo.value
  const notice = error ? (
    <p role="status">
      {error} <button onClick={load}>Retry</button>
    </p>
  ) : null
  const screenSize = screen.width + ' × ' + screen.height
  const viewport = innerWidth + ' × ' + innerHeight
  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone
  const ratio = String(devicePixelRatio)
  const basic = {
    Browser: browser,
    Platform: navigator.platform || 'Unknown',
    Screen: screenSize,
    Viewport: viewport,
    'Pixel ratio': ratio,
    Language: navigator.language,
    Timezone: timezone,
    Cookies: navigator.cookieEnabled ? 'Enabled' : 'Disabled',
    JavaScript: 'Enabled'
  }
  switch (mode) {
    case 'support':
      return (
        <>
          {notice}
          <Report basic={basic} />
        </>
      )
    case 'agent':
      return <Rows fields={{ 'User agent': navigator.userAgent }} />
    case 'browser':
      return (
        <>
          <Rows
            fields={{
              Browser: browser,
              Platform: basic.Platform,
              Language: basic.Language,
              'User agent': navigator.userAgent
            }}
          />
          <p>{help}</p>
        </>
      )
    case 'screen':
      return (
        <Rows
          fields={{
            Screen: screenSize,
            Available: screen.availWidth + ' × ' + screen.availHeight,
            'Pixel ratio': ratio,
            Depth: screen.colorDepth + ' bits',
            Viewport: viewport
          }}
        />
      )
    case 'viewport':
      return (
        <>
          <div class="panel">
            <output class="value">{viewport} px</output>
          </div>
          <Rows
            fields={Object.fromEntries(
              [480, 640, 768, 1024, 1280, 1536].map((width) => [
                'min-width ' + width + 'px',
                matchMedia('(min-width:' + width + 'px)').matches ? 'Active' : 'Inactive'
              ])
            )}
          />
        </>
      )
    case 'clock':
      return (
        <>
          {notice}
          <Rows
            fields={{
              Timezone: timezone,
              Local: new Date().toLocaleString(),
              UTC: new Date().toISOString(),
              'Server minus device': offset || 'Unavailable'
            }}
          />
          <button onClick={load}>Compare again</button>
        </>
      )
    case 'storage':
      return (
        <>
          <button class="primary" onClick={() => setStorage(storageTest())}>
            Run storage test
          </button>
          <Rows fields={storage} />
        </>
      )
    case 'keyboard':
    case 'mouse':
      return <InputTest keyboard={mode === 'keyboard'} />
    case 'audio':
    case 'video':
      return <MediaTest video={mode === 'video'} />
    case 'speed':
    case 'ipv6':
      return <NetworkTest />
    default:
      return (
        <>
          <div class="panel">
            <h3>Public IP address</h3>
            {notice ||
              (!server ? (
                <span role="status">Checking connection…</span>
              ) : (
                <div class="bar">
                  <output class="value">{server.network.ip}</output>
                  <button onClick={() => copy(server.network.ip)}>Copy IP</button>
                </div>
              ))}
            {server && (
              <span>
                {[server.network.asnOrganization, server.geo.city, server.geo.country].filter(Boolean).join(' · ')}
              </span>
            )}
          </div>
          {mode === 'home' ? (
            <>
              <div class="row">
                <a class="button primary" href="/support">
                  Build support report ↗
                </a>
                <a class="button" href="/viewport-size">
                  Test viewport
                </a>
              </div>
              <Rows fields={{ Browser: browser, Screen: screenSize, Viewport: viewport, Timezone: timezone }} />
              <Details />
            </>
          ) : (
            <>
              {server && (
                <Rows
                  fields={{
                    Network: server.network.asnOrganization ?? 'Unknown',
                    ASN: String(server.network.asn ?? 'Unknown'),
                    Region: server.geo.region ?? 'Unknown',
                    Protocol: server.tls.protocol ?? 'Unknown'
                  }}
                />
              )}
              <a class="button" href="/ipv6-test">
                Test IPv4 and IPv6
              </a>
            </>
          )}
        </>
      )
  }
}
