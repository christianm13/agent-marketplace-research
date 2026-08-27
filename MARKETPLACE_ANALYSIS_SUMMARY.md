# Marketplace Schema Diff Analysis

**Generated:** 2026-08-27T10:53:39.214Z
**Total Sites Analyzed:** 20
**Baseline:** google-cloud-marketplace

---

## Executive Summary

- **Competitor-exclusive fields** (3+ sites, absent from baseline): 23
- **Baseline-unique fields** (absent from 3+ competitors): 3
- **Highest-signal facets** (filterable across most sites): 1
- **Zero-result handling patterns** identified: 2

---

## 1. Competitor-Exclusive Fields (3+ Competitors, Absent from Baseline)

Ranked by frequency across competing marketplaces:

| # | Field | Frequency | Filterable | Sites |
|---|-------|-----------|-----------|-------|
| 1 | **product** | 19 | Yes | atlassian-marketplace, aws-marketplace, capterra-ai-category +... |
| 2 | **pricing** | 19 | Yes | atlassian-marketplace, aws-marketplace, capterra-ai-category +... |
| 3 | **delivery_method** | 19 | Yes | atlassian-marketplace, aws-marketplace, capterra-ai-category +... |
| 4 | **free_trial** | 19 | Yes | atlassian-marketplace, aws-marketplace, capterra-ai-category +... |
| 5 | **type** | 19 | Yes | atlassian-marketplace, aws-marketplace, capterra-ai-category +... |
| 6 | **framework** | 19 | Yes | atlassian-marketplace, aws-marketplace, capterra-ai-category +... |
| 7 | **license** | 19 | Yes | atlassian-marketplace, aws-marketplace, capterra-ai-category +... |
| 8 | **g2_score** | 19 | Yes | atlassian-marketplace, aws-marketplace, capterra-ai-category +... |
| 9 | **deployment** | 19 | Yes | atlassian-marketplace, aws-marketplace, capterra-ai-category +... |
| 10 | **estimated_users** | 19 | Yes | atlassian-marketplace, aws-marketplace, capterra-ai-category +... |
| 11 | **use_case** | 19 | Yes | atlassian-marketplace, aws-marketplace, capterra-ai-category +... |
| 12 | **app** | 19 | Yes | atlassian-marketplace, aws-marketplace, capterra-ai-category +... |
| 13 | **difficulty** | 19 | Yes | atlassian-marketplace, aws-marketplace, capterra-ai-category +... |
| 14 | **integration** | 19 | Yes | atlassian-marketplace, aws-marketplace, capterra-ai-category +... |
| 15 | **template_type** | 19 | Yes | atlassian-marketplace, aws-marketplace, capterra-ai-category +... |
| 16 | **business_process** | 19 | Yes | atlassian-marketplace, aws-marketplace, capterra-ai-category +... |
| 17 | **industry** | 19 | Yes | atlassian-marketplace, aws-marketplace, capterra-ai-category +... |
| 18 | **ratings** | 19 | Yes | atlassian-marketplace, aws-marketplace, capterra-ai-category +... |
| 19 | **product_line** | 19 | Yes | atlassian-marketplace, aws-marketplace, capterra-ai-category +... |
| 20 | **implementation_partner** | 19 | Yes | atlassian-marketplace, aws-marketplace, capterra-ai-category +... |

---

## 2. Baseline-Unique Fields (Absent from Most Competitors)

### publisher_name
**Hypothesis:** Likely related to marketplace's specific buyer maturity or compliance requirements

### primary_cta
**Hypothesis:** Likely related to marketplace's specific buyer maturity or compliance requirements

### compliance_badges
**Hypothesis:** Likely related to marketplace's specific buyer maturity or compliance requirements

---

## 3. Highest-Signal Facets (Filters)

Ranked by how many sites expose as a filterable field:

| Rank | Facet | Sites | Variants |
|------|-------|-------|----------|
| 1 | **category** | 7 | checkbox, hierarchy_dropdown, multi_dropdown, checkbox_group, dropdown |
| 2 | **pricing** | 4 | checkbox |
| 3 | **use_case** | 4 | checkbox |
| 4 | **pricing_model** | 3 | checkbox, checkbox_group |
| 5 | **industry** | 3 | checkbox |
| 6 | **product** | 1 | dropdown |
| 7 | **delivery_method** | 1 | checkbox |
| 8 | **free_trial** | 1 | checkbox |
| 9 | **type** | 1 | checkbox |
| 10 | **framework** | 1 | checkbox |
| 11 | **license** | 1 | checkbox |
| 12 | **deployment** | 1 | checkbox |
| 13 | **estimated_users** | 1 | range |
| 14 | **g2_score** | 1 | range |
| 15 | **support_level** | 1 | checkbox |

---

## 4. Object Types Modeled in Competitors

Not found in baseline (Google Cloud Marketplace):

- **app** (App) — 6 sites
  - Filterable in: microsoft-marketplace
- **integration** (Integration) — 5 sites
  - Filterable in: salesforce-agentforce
- **agent** (Agent) — 4 sites
  - Filterable in: salesforce-agentforce
- **workflow** (Workflow) — 4 sites
  - Filterable in: n8n-workflows
- **service** (Professional Services) — 2 sites
  - Filterable in: aws-marketplace
- **review** (Review) — 2 sites
  - Filterable in: None
- **extension** (Extension) — 2 sites
  - Filterable in: None
- **skill** (Skill) — 2 sites
  - Filterable in: None
- **template** (Template) — 2 sites
  - Filterable in: salesforce-agentforce, zapier-templates
- **data** (Data Products) — 1 sites
  - Filterable in: aws-marketplace

---

## 5. Zero-Result Handling Across All Sites

| Pattern | Sites | Examples |
|---------|-------|----------|
| show_empty_state_or_suggestions | 19 | atlassian-marketplace, aws-marketplace |
| no_results_message | 1 | microsoft-marketplace |
