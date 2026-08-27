# Marketplace schema extraction — run blocked

**Date:** 2026-08-27
**Outcome:** No crawl performed. No schema files written.

## Verdict

The mandatory pre-flight browser check (navigate to `https://example.com`,
screenshot, print result) failed. Per the task's Hard Rule 2 the run stopped
at that point.

## Precise cause

The failure is network egress, not the browser.

### The browser works

Chromium 141.0.7390.37 (`/opt/pw-browsers/chromium`, driven by Playwright
1.56.1) launches, renders, and executes client-side JS. Verified against a
local page whose `<h1>` reads `pending` in source and
`CLIENT-SIDE JS EXECUTED` only after script execution.

- Script: `tools/local-render-check.mjs`
- Evidence: `evidence/_local-render-check.png`

### The network is denied

All outbound HTTPS traverses this session's agent proxy
(`HTTPS_PROXY=http://127.0.0.1:34843`), which tunnels to a policy-enforcing
egress gateway. That gateway answers `403` to `CONNECT` for every target
domain in this task.

`https://example.com` failed with `net::ERR_TUNNEL_CONNECTION_FAILED`.
Scope was then confirmed by probing 13 hosts in the browser
(`tools/probe.mjs`); every one was denied:

| Host | Gateway response |
| --- | --- |
| example.com:443 | 403 to CONNECT |
| console.cloud.google.com:443 | 403 to CONNECT |
| marketplace.microsoft.com:443 | 403 to CONNECT |
| aws.amazon.com:443 | 403 to CONNECT |
| www.salesforce.com:443 | 403 to CONNECT |
| store.servicenow.com:443 | 403 to CONNECT |
| marketplace.atlassian.com:443 | 403 to CONNECT |
| n8n.io:443 | 403 to CONNECT |
| zapier.com:443 | 403 to CONNECT |
| www.make.com:443 | 403 to CONNECT |
| www.g2.com:443 | 403 to CONNECT |
| www.capterra.com:443 | 403 to CONNECT |
| github.com:443 | reached TLS; failed cert verification (not a policy denial) |

That covers the baseline plus 11 of the 19 comparison sites. The remaining
targets are the same class of host.

`github.com` is the sole host that cleared the gateway, failing later at
certificate verification — a fixable trust issue. This indicates the
allowlist is scoped to the session's repository access rather than general
web browsing.

Raw gateway records: `evidence/_proxy-status.json`
(`recentRelayFailures[].kind == "connect_rejected"`).

## What was deliberately not done

- **No fetcher substitution.** No curl, wget, or `fetch` was used for data
  collection. Rule 1.
- **No TLS verification disabled**, no `HTTPS_PROXY` unset, no attempt to
  route around the denial. The agent proxy README states policy denials
  (403/407) must be reported, not retried.
- **No schema files written.** With zero rendered pages, no field could
  carry a legitimate `source_url` / `dom_selector` / `evidence_file` triple.
  Rules 3, 4, and 6.
- **Pre-existing repo data left untouched.** `listings.csv` (1,096 rows),
  `facet_inventory.csv` (267 rows), `gaps.md`, and `seam_evidence.md` from a
  prior run are structurally close to this task's output format. They were
  not reshaped into `schemas/*.json`: those pages were not observed in a
  browser during this run, and converting them would produce exactly the
  unverifiable output Rules 3 and 4 exist to prevent.

## To unblock

The target domains must be permitted by this environment's network policy,
which is set when the environment is created. See
https://code.claude.com/docs/en/claude-code-on-the-web

Re-running `node tools/probe.mjs` will confirm reachability before any
crawl is attempted.

## Files

| Path | Purpose |
| --- | --- |
| `tools/browser-check.mjs` | Hard Rule 2 pre-flight check against example.com |
| `tools/probe.mjs` | Reachability probe across target hosts |
| `tools/local-render-check.mjs` | Proves browser renders + executes JS |
| `evidence/_local-render-check.png` | Screenshot from the local render check |
| `evidence/_proxy-status.json` | Gateway denial records |
