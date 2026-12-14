# ShowMyInfo web

Use the workspace commands from the root README. Run `node --test test/report.test.mjs` in this folder with Node 22.18+ to check the support report privacy defaults.

The Vite plugin in `pages.mjs` creates HTML files, robots.txt and sitemap.xml from `src/pages.json`. Each record supplies a slug, title, tool ID, description and guide. Public build identifiers are optional. Set `GOOGLE_SITE_VERIFICATION` or `BING_SITE_VERIFICATION` for the corresponding verification meta tag. Set `CF_WEB_ANALYTICS_TOKEN` only for manual beacon installation. The build omits analytics by default. Submit `https://showmyinfo.net/sitemap.xml` after deployment.

The home, IP, support and clock tools call the existing info Worker. IP and approximate location are optional fields in support reports. Only the full advanced JSON export includes all diagnostic data. The speed and address family checks contact Cloudflare Speed and ipify respectively after an explicit click. Camera and microphone previews stay on the device.
