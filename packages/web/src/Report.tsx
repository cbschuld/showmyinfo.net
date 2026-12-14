import { formatReport, defaultFields } from './lib/report'
import { useState } from 'preact/hooks'
import { copy } from './lib/tools'
import { serverInfo } from './lib/store'
export function Report({ basic }: { basic: Record<string, string> }) {
  const [chosen, setChosen] = useState(defaultFields.filter((name) => name in basic))
  const server = serverInfo.value
  const fields: Record<string, string> = { ...basic }
  if (server) {
    fields['Public IP'] = server.network.ip
    const location = [server.geo.city, server.geo.region, server.geo.country].filter(Boolean).join(', ')
    if (location) fields['Approximate location'] = location
  }
  const report = formatReport(fields, chosen)
  function download() {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([report], { type: 'text/plain;charset=utf-8' }))
    a.download = 'support-report.txt'
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  }
  return (
    <div class="report">
      <div class="row">
        {Object.keys(fields).map((key) => (
          <label key={key}>
            <input
              type="checkbox"
              checked={chosen.includes(key)}
              onChange={() => setChosen(chosen.includes(key) ? chosen.filter((k) => k !== key) : [...chosen, key])}
            />
            {key}
          </label>
        ))}
      </div>
      <pre class="panel">{report}</pre>
      <div class="row">
        <button class="primary" onClick={() => copy(report)}>
          Copy support report
        </button>
        <button onClick={download}>Download text</button>
        <button onClick={() => window.print()}>Print</button>
      </div>
    </div>
  )
}
