# ShowMyInfo release notes

## 2026-12-14

[Production deployment](https://a361ff7b.showmyinfo.pages.dev) · [Live site](https://showmyinfo.net/)

- Added 15 static entry pages with dedicated URLs, guides, canonical links, structured data and a generated sitemap.
- Added a selectable support report with preview, clipboard, text download and print options. Default reports omit IP, location, raw headers and fingerprints.
- Separated basic device information from the network lookup. Moved advanced fingerprint checks and full JSON export behind an explicit user action.
- Added browser and display diagnostics, responsive breakpoints, timezone and clock comparison, storage checks, keyboard and pointer tests, local camera and microphone previews, and opt-in network tests.
- Added a searchable tool menu, locally hosted fonts, responsive layouts, and system, light and dark themes.

The web build, workspace type checks and two report privacy tests passed. Verified all 15 live routes, the sitemap, IP lookup and default report in Chromium. Media tests used simulated devices and external connectivity tests used mocked responses during local checks. The existing API Worker was unchanged.
