# ShowMyInfo

[ShowMyInfo](https://showmyinfo.net/) displays your public IP, browser and device details. It also provides 15 dedicated pages for troubleshooting and sharing selected information with support.

[Release notes](CHANGELOG.md) · [Web development notes](packages/web/README.md) · [All tools](https://showmyinfo.net/#tools)

## Sending a support report

1. Open the [support report](https://showmyinfo.net/support) in the browser where the issue occurred.
2. Review the preview and select the fields relevant to the issue. Public IP and approximate location start unchecked.
3. Copy the report into your support ticket, download it as text, or print it.

The report uses an explicit field list. The separate advanced JSON export can include request headers, coordinates and device fingerprints. Review it carefully before sharing.

## Diagnostic tools

- [Browser version](https://showmyinfo.net/what-browser-am-i-using), [screen resolution](https://showmyinfo.net/what-is-my-screen-resolution) and [viewport size](https://showmyinfo.net/viewport-size) help reproduce layout problems.
- [Camera](https://showmyinfo.net/webcam-test) and [microphone](https://showmyinfo.net/microphone-test) previews run locally after you start the test and grant access.
- [IPv4 and IPv6](https://showmyinfo.net/ipv6-test) and [download speed](https://showmyinfo.net/speed-test) tests contact ipify and Cloudflare Speed respectively when started. These services see your public IP.
- The [homepage](https://showmyinfo.net/) offers optional advanced checks for browser features, fonts, WebRTC and fingerprints. Basic device information remains available if the network lookup fails.

## Development

Use Node 22.18 or newer and the pnpm version pinned in `package.json`. The Preact and Vite frontend lives in `packages/web`. The Cloudflare Worker in `packages/worker` provides network details. Both consume TypeScript types from `packages/shared`.

```sh
pnpm install --frozen-lockfile
pnpm --filter @showmyinfo/shared build
pnpm dev
```

The frontend runs at http://localhost:3000 and the Worker at http://localhost:8787. From the repository root, check the types, report privacy defaults and web build with these commands.

```sh
pnpm -r typecheck
node --test packages/web/test/report.test.mjs
pnpm --filter @showmyinfo/web build
```

## Production

GitHub uses `master`. Cloudflare Pages project `showmyinfo` uses `main` for production. The web deploy script explicitly sets that branch. With Wrangler authenticated, run these commands from the repository root.

```sh
pnpm --filter @showmyinfo/shared build
pnpm --filter @showmyinfo/web build
pnpm --filter @showmyinfo/web deploy
```

Verify the [sitemap](https://showmyinfo.net/sitemap.xml), public IP lookup and report preview. Deploy the Worker separately with `pnpm --filter @showmyinfo/worker deploy` when the API changes. See the [web README](packages/web/README.md) for build-time verification and analytics settings.
