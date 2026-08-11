# Seam evidence

## Moveworks surface

- source_url: https://marketplace.moveworks.com/explore
  - what was observed: `ServiceNow` was displayed as a Moveworks marketplace System filter value. After URL deduplication and detail-page extraction, 101 captured Moveworks listings displayed `ServiceNow` in `required_systems`.
  - date visible on page: NOT_FOUND
  - captured_at: 2026-08-10T23:43:40.000Z

- source_url: https://marketplace.moveworks.com/explore
  - what was observed: The surface displayed `AI Agent Marketplace`, `Home`, `Explore`, `My Workspace`, and a `Get a demo` link to `www.moveworks.com`. No ServiceNow branding or ServiceNow account navigation was displayed in the inspected marketplace header.
  - date visible on page: NOT_FOUND
  - captured_at: 2026-08-10T23:43:40.000Z

- source_url: https://developer.moveworks.com/marketplace/browse/
  - what was observed: The requested developer marketplace URL redirected to https://marketplace.moveworks.com/explore.
  - date visible on page: NOT_FOUND
  - captured_at: 2026-08-10T22:44:00.000Z

- source_url: https://docs.moveworks.com/agent-studio/
  - what was observed: The requested Agent Studio documentation URL redirected to https://docs.moveworks.com/agent-studio/overview.
  - date visible on page: NOT_FOUND
  - captured_at: 2026-08-10T22:44:00.000Z

## ServiceNow surface

- source_url: https://store.servicenow.com/store/ai-marketplace
  - what was observed: The ServiceNow landing page displayed separate sections labeled `ServiceNow AI Agents` and `AI Agents by ServiceNow Partners`, with links to the `ServiceNow Otto` and `AI Agents (3rd party)` catalog branches. No Moveworks name or card was displayed on the landing page.
  - date visible on page: NOT_FOUND
  - captured_at: 2026-08-10T23:32:00.000Z

- source_url: https://store.servicenow.com/store/apps?g=servicenow_otto
  - what was observed: The `ServiceNow Otto` branch exposed 196 unique listing URLs. None of the 196 captured listing rows displayed Moveworks as the listing name or publisher.
  - date visible on page: NOT_FOUND
  - captured_at: 2026-08-10T23:43:00.000Z

- source_url: https://store.servicenow.com/store/apps?g=ai_agents
  - what was observed: The `AI Agents (3rd party)` branch exposed 93 unique listing URLs. None of the 93 captured listing rows displayed Moveworks as the listing name or publisher.
  - date visible on page: NOT_FOUND
  - captured_at: 2026-08-10T23:31:00.000Z

- source_url: https://store.servicenow.com/store
  - what was observed: The Store displayed ServiceNow branding, a ServiceNow `Sign In` control, and navigation labeled `AI Agent Marketplace`. No Moveworks branding or Moveworks account navigation was displayed on the inspected Store pages.
  - date visible on page: NOT_FOUND
  - captured_at: 2026-08-10T23:32:00.000Z
