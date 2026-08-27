# Crawl run blocked at pre-flight

Attempted: 2026-08-27

The 20-site marketplace crawl did not start. The mandatory pre-flight check
(load `https://example.com` in a real browser and screenshot it) failed, so per
the run's hard rules the run was stopped rather than downgraded to a fetcher or
completed from prior knowledge. **No `schemas/*.json` files were written.**

## What failed

Outbound HTTPS from this session goes through the agent egress proxy at
`127.0.0.1:39567`. That gateway answered **403 to CONNECT** for every host
tried, including the pre-flight control host.

Hosts confirmed denied (browser navigation, `net::ERR_TUNNEL_CONNECTION_FAILED`,
each with a matching `connect_rejected` entry in the proxy log):

| Host | Gateway response |
| --- | --- |
| `example.com:443` | 403 to CONNECT |
| `console.cloud.google.com:443` | 403 to CONNECT |
| `marketplace.microsoft.com:443` | 403 to CONNECT |
| `aws.amazon.com:443` | 403 to CONNECT |
| `n8n.io:443` | 403 to CONNECT |
| `www.g2.com:443` | 403 to CONNECT |
| `www.capterra.com:443` | 403 to CONNECT |
| `store.servicenow.com:443` | 403 to CONNECT |

A 403 from this proxy means the destination is outside the organization's
egress policy for this session. `/root/.ccr/README.md` states these must be
reported rather than retried or routed around, so no workaround was attempted.

## What is *not* the problem

The browser stack is installed and working. `scripts/check-browser-local.js`
launches Chromium **141.0.7390.37** through Playwright, executes client-side JS,
and writes both a rendered-DOM file and a screenshot:

- `evidence/_browsercheck/local-render-proof.html`
- `evidence/_browsercheck/local-render-proof.png`

So the blocker is network policy alone. Granting egress to the 19 target
domains is sufficient to run the crawl as specified.

## Evidence

- `evidence/_browsercheck/agent-proxy-status.json` — proxy state plus the
  `connect_rejected` entries naming each denied host.
- `evidence/_browsercheck/local-render-proof.{html,png}` — browser render proof.

## Scripts committed

- `scripts/browser.js` — Playwright harness (real Chromium, proxy-routed,
  full-page screenshot + post-JS DOM capture per page).
- `scripts/check-browser.js` — the pre-flight control-host check.
- `scripts/check-browser-local.js` — browser-stack proof, no network.
- `scripts/reachability.js` — per-target navigation probe.

None of these produce schema content; they only drive a browser and save what
it rendered.

## Note on the pre-existing files in this repo

`listings.csv`, `facet_inventory.csv`, `gaps.md`, and `seam_evidence.md` were
already committed before this session (timestamps 2026-08-10, covering
Moveworks and the ServiceNow Store). They are unrelated to this run and were
left untouched. Nothing in this run verified them.
