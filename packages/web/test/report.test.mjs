import test from 'node:test'
import assert from 'node:assert/strict'
import { formatReport, defaultFields } from '../src/lib/report.ts'
const data = {
  Browser: 'Sample browser',
  'Public IP': '192.0.2.1',
  'Approximate location': 'Phoenix',
  Fingerprint: 'private',
  Headers: 'private'
}
test('report is an allowlist, including when new fields are added', () => {
  const report = formatReport(data, defaultFields)
  assert.match(report, /Sample browser/)
  assert.doesNotMatch(report, /192|Phoenix|private/)
})
test('only selected values appear in the report', () => {
  const report = formatReport(data, ['Public IP'])
  assert.match(report, /192.0.2.1/)
  assert.doesNotMatch(report, /browser|Phoenix|private/)
})
