# Gaps

Captured at: 2026-08-10T23:46:30.000Z

## Listing totals

- Moveworks: 809 unique listing URLs discovered; 807 captured. The browse page displayed 934 results, while the loaded card links reduced to 809 unique listing URLs after the required URL deduplication.
- ServiceNow Store: 289 unique listing URLs discovered and 289 captured. This total comprises 93 listings under `AI Agents (3rd party)` and 196 listings under `ServiceNow Otto`, the two catalog branches linked from the ServiceNow AI Agent Marketplace landing page.

## Fields where NOT_FOUND exceeds 30 percent

- `curation_markers`: 100.00%
- `price_detail`: 100.00%
- `permissions_model`: 99.91%
- `actions_exposed`: 99.73%
- `config_steps_shown`: 99.36%
- `certification_or_badge`: 73.63%
- `function_category`: 73.63%
- `listing_last_updated`: 73.63%
- `publisher_name`: 73.63%
- `publisher_type`: 73.63%
- `scope`: 73.63%
- `solution_shape`: 73.63%
- `transacting_party`: 73.63%
- `usage_or_popularity`: 73.63%
- `prerequisites`: 73.36%
- `install_cta_text`: 41.24%

## Login walls and gated flows

- https://partnerportal.service-now.com/partnerhome redirected to a ServiceNow ID sign-in page at `partnerportal.servicenow.com/auth_redirect.do`. The public Build Partner page links to this portal for partner resources. No login was attempted. Exact partner-only Store submission requirements and non-public commercial terms were therefore not accessed.

## Blocked, failed, or rate-limited pages

- https://marketplace.moveworks.com/robots.txt — direct Browser navigation was blocked with `ERR_BLOCKED_BY_CLIENT`; the public marketplace remained accessible.
- https://store.servicenow.com/robots.txt — direct Browser navigation was blocked with `ERR_BLOCKED_BY_CLIENT`; the public Store remained accessible.
- https://marketplace.moveworks.com/plugins/workday-clarify-training-information — no displayed `main h1` loaded before the page timeout on the initial attempt or the final retry; no row was forced into `listings.csv`.
- https://marketplace.moveworks.com/plugins/salesforce-identify-scoping-stage — no displayed `main h1` loaded before the page timeout on the initial attempt or the final retry; no row was forced into `listings.csv`.
- No CAPTCHA or rate-limit response was encountered on either marketplace.
