# Marketplace Research Quality-Control Prompt

Perform a quality-control reconciliation between the marketplace research already in this workspace and this private GitHub repository:

https://github.com/christianm13/agent-marketplace-research

This is a comparison and gap-analysis task, not a general summary.

First, locate and identify the existing research in this workspace. Report which files you are treating as the existing research before comparing anything.

Use these repository files as the structured comparison dataset:
- `listings.csv`
- `facet_inventory.csv`
- `seam_evidence.md`
- `gaps.md`

`MARKETPLACE_COMPARISON_EXPORT.txt` is only a consolidated copy of those files. Do not count it as an additional dataset or duplicate its rows.

## Tasks

1. Validate the GitHub dataset independently.
   - Confirm its column schema.
   - Count listings by `source_surface`.
   - Check for duplicate `listing_url` values.
   - Count facet rows by surface.
   - Calculate `NOT_FOUND` rates.

2. Reconcile listing coverage against the existing research.
   - Match primarily by canonical listing URL.
   - Use normalized listing name and publisher only as secondary matching signals.
   - Identify listings found in both datasets.
   - Identify listings found only in the GitHub dataset.
   - Identify listings found only in the existing research.
   - Flag possible duplicates, renamed listings, redirects, and stale URLs.

3. Compare marketplace taxonomy.
   - Compare every facet name and facet value.
   - Preserve the marketplace's verbatim labels.
   - Identify categories, filters, or navigation branches missed by either research effort.

4. Compare field-level findings for matched listings.
   - Report conflicting values.
   - Distinguish true contradictions from `NOT_FOUND`, `not_stated`, `unknown`, formatting differences, and capture-date differences.
   - Do not treat missing data as a contradiction.

5. Pay special attention to ServiceNow coverage.
   - Check both `AI Agents (3rd party)` and `ServiceNow Otto`.
   - Verify whether the existing research included both branches.
   - Check first-party versus partner coverage separately.

6. Review `gaps.md` before labeling anything as a research failure.
   - Account for blocked `robots.txt` pages, login walls, and failed listing pages.
   - Do not claim a missing listing was successfully accessible unless you verify it.

7. If browsing is available, verify only material discrepancies against current public pages.
   - Do not log in or access gated flows.
   - Record the verification URL and timestamp.
   - Distinguish current website changes from errors in the earlier research.

## Reported baseline to verify, not assume

- 1,096 listing rows total
- 807 Moveworks listings
- 289 ServiceNow Store listings
- 204 Moveworks facet rows
- 63 ServiceNow facet rows
- Zero duplicate listing URLs
- ServiceNow comprises 93 third-party listings and 196 ServiceNow Otto listings

## Outputs

Create `qc_summary.md` containing:
- Executive result
- Dataset validation
- Coverage comparison
- Taxonomy differences
- Material field conflicts
- Likely causes of discrepancies
- Recommended corrections

Create `discrepancies.csv` with these columns:

`discrepancy_type,source_surface,listing_url,listing_name,existing_research_value,github_dataset_value,field_name,verification_url,verification_result,confidence,recommended_action`

Create `missing_listings.csv` with these columns:

`source_surface,listing_url,listing_name,present_in_existing_research,present_in_github_dataset,current_page_status,notes`

## Rules

- Do not modify or overwrite either source dataset.
- Do not infer missing facts.
- Preserve verbatim marketplace labels.
- Separate verified errors from possible differences.
- Cite the exact supporting file, row, or URL for every material discrepancy.
- Lead with the most consequential omissions or contradictions, not minor formatting differences.
