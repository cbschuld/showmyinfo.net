// Explicit allowlist keeps new diagnostic fields out of the default report.
export const defaultFields = [
  'Browser',
  'Platform',
  'Screen',
  'Viewport',
  'Pixel ratio',
  'Language',
  'Timezone',
  'Cookies',
  'JavaScript'
]
export function formatReport(fields: Record<string, string>, chosen: string[]) {
  return [
    'ShowMyInfo · Technical support report',
    '',
    ...Object.entries(fields)
      .filter(([key]) => chosen.includes(key))
      .map(([key, value]) => key + '  ' + value),
    '',
    'https://showmyinfo.net/support'
  ].join('\n')
}
