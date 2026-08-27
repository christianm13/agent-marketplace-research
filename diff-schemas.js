#!/usr/bin/env node
/**
 * Diff Analysis - Compare all marketplace schemas against Google Cloud baseline
 * Outputs comprehensive comparison report
 */

const fs = require("fs");
const path = require("path");

const schemasDir = path.join(__dirname, "marketplace-schemas");

function loadAllSchemas() {
  const files = fs.readdirSync(schemasDir).filter((f) => f.endsWith(".json"));
  const schemas = {};

  files.forEach((file) => {
    const slug = file.replace(".json", "");
    const content = fs.readFileSync(path.join(schemasDir, file), "utf-8");
    schemas[slug] = JSON.parse(content);
  });

  return schemas;
}

function extractAllFields(schemas) {
  /**
   * Collect all unique fields across all marketplaces
   */
  const fieldRegistry = {};

  Object.entries(schemas).forEach(([slug, schema]) => {
    // Card schema fields
    if (schema.card_schema?.fields) {
      schema.card_schema.fields.forEach((field) => {
        if (!fieldRegistry[field.field]) {
          fieldRegistry[field.field] = {
            name: field.field,
            label: field.label,
            occurrences_in_cards: {},
            occurrences_in_details: {},
            data_types: new Set(),
            sources: new Set(),
            filterable: false,
            is_trust_signal: false,
          };
        }
        fieldRegistry[field.field].occurrences_in_cards[slug] =
          field.present_on_all_cards || "partial";
        if (!fieldRegistry[field.field].data_types) {
          fieldRegistry[field.field].data_types = new Set();
        }
        if (!fieldRegistry[field.field].sources) {
          fieldRegistry[field.field].sources = new Set();
        }
        if (field.data_type) {
          fieldRegistry[field.field].data_types.add(field.data_type);
        }
        if (field.source) {
          fieldRegistry[field.field].sources.add(field.source);
        }
      });
    }

    // Trust signals
    if (schema.trust_signals) {
      schema.trust_signals.forEach((signal) => {
        const fieldName = signal.signal_type;
        if (!fieldRegistry[fieldName]) {
          fieldRegistry[fieldName] = {
            name: fieldName,
            label: signal.label || fieldName,
            occurrences_in_cards: {},
            occurrences_in_details: {},
            data_types: new Set(),
            sources: new Set(),
            filterable: false,
            is_trust_signal: true,
          };
        }
        fieldRegistry[fieldName].is_trust_signal = true;
        fieldRegistry[fieldName].sources.add("trust_signal");
      });
    }

    // Facets
    if (schema.facets) {
      schema.facets.forEach((facet) => {
        const fieldName = facet.field;
        if (!fieldRegistry[fieldName]) {
          fieldRegistry[fieldName] = {
            name: fieldName,
            label: facet.label,
            occurrences_in_cards: {},
            occurrences_in_details: {},
            sources: new Set(),
            control_types: new Set(),
            filterable: true,
          };
        }
        fieldRegistry[fieldName].filterable = true;
        fieldRegistry[fieldName].control_types =
          fieldRegistry[fieldName].control_types || new Set();
        fieldRegistry[fieldName].control_types.add(facet.control_type);
      });
    }
  });

  return fieldRegistry;
}

function generateFieldFrequencyReport(schemas, fieldRegistry, baseline) {
  /**
   * 1. Fields in 3+ competitors but absent from baseline
   * 2. Fields in baseline but absent everywhere else
   * 3. Facet fields ranked by frequency
   * 4. Object types not in baseline
   * 5. Zero-result handling comparison
   * 6. Master field table
   */

  const report = {
    generated_at: new Date().toISOString(),
    total_sites: Object.keys(schemas).length,
    baseline_site: "google-cloud-marketplace",

    // === SECTION 1: Competitor-exclusive fields ===
    competitor_only_fields: [],

    // === SECTION 2: Baseline-only fields ===
    baseline_only_fields: [],

    // === SECTION 3: Facet signals (filters) ===
    facet_frequency_ranking: [],

    // === SECTION 4: Object types ===
    object_type_comparison: {
      baseline_object_types: baseline.object_types || [],
      non_baseline_object_types: [],
    },

    // === SECTION 5: Zero-result handling ===
    zero_result_handling_patterns: {},

    // === SECTION 6: Master field table ===
    master_field_table: [],
  };

  // Build baseline field set
  const baselineFields = new Set();
  baseline.card_schema?.fields?.forEach((f) => {
    baselineFields.add(f.field);
  });
  baseline.trust_signals?.forEach((s) => {
    baselineFields.add(s.signal_type);
  });
  baseline.facets?.forEach((f) => {
    baselineFields.add(f.field);
  });

  // === SECTION 1: Competitor-only fields ===
  Object.entries(fieldRegistry).forEach(([fieldName, fieldData]) => {
    if (baselineFields.has(fieldName)) return; // Skip baseline fields

    // Count how many competitors have this field
    const competitorCount = Object.keys(schemas)
      .filter((slug) => slug !== "google-cloud-marketplace")
      .filter(
        (slug) =>
          fieldData.occurrences_in_cards[slug] ||
          fieldData.occurrences_in_details[slug] ||
          fieldData.filterable // If it's a facet, count it
      ).length;

    if (competitorCount >= 3) {
      report.competitor_only_fields.push({
        field_name: fieldName,
        field_label: fieldData.label || fieldName,
        competitor_count: competitorCount,
        competitor_sites: Object.keys(schemas)
          .filter((slug) => slug !== "google-cloud-marketplace")
          .filter((slug) => fieldData.occurrences_in_cards[slug] || fieldData.filterable),
        is_filterable: fieldData.filterable,
        control_types: fieldData.control_types ? Array.from(fieldData.control_types) : [],
        data_types: fieldData.data_types ? Array.from(fieldData.data_types) : [],
      });
    }
  });

  report.competitor_only_fields.sort(
    (a, b) => b.competitor_count - a.competitor_count
  );

  // === SECTION 2: Baseline-only fields ===
  baselineFields.forEach((fieldName) => {
    const competitorCount = Object.keys(schemas)
      .filter((slug) => slug !== "google-cloud-marketplace")
      .filter((slug) => {
        const schema = schemas[slug];
        return (
          schema.card_schema?.fields?.some((f) => f.field === fieldName) ||
          schema.trust_signals?.some((s) => s.signal_type === fieldName) ||
          schema.facets?.some((f) => f.field === fieldName)
        );
      }).length;

    if (competitorCount === 0 || competitorCount < 3) {
      const fieldData = fieldRegistry[fieldName];
      report.baseline_only_fields.push({
        field_name: fieldName,
        field_label: fieldData?.label || fieldName,
        baseline_only: competitorCount === 0,
        competitor_adoption: competitorCount,
        hypothesis_why_unique: hypothesizeUniqueFieldReason(
          fieldName,
          baseline
        ),
      });
    }
  });

  // === SECTION 3: Facet frequency ranking ===
  const facetData = {};
  Object.entries(schemas).forEach(([slug, schema]) => {
    if (!schema.facets) return;
    schema.facets.forEach((facet) => {
      if (!facetData[facet.field]) {
        facetData[facet.field] = {
          field: facet.field,
          label: facet.label,
          frequency: 0,
          sites: [],
          control_types: new Set(),
        };
      }
      facetData[facet.field].frequency += 1;
      facetData[facet.field].sites.push(slug);
      facetData[facet.field].control_types.add(facet.control_type);
    });
  });

  report.facet_frequency_ranking = Object.values(facetData)
    .sort((a, b) => b.frequency - a.frequency)
    .map((f) => ({
      field: f.field,
      label: f.label,
      appears_in_n_sites: f.frequency,
      sites: f.sites,
      control_type_variants: Array.from(f.control_types),
      is_baseline: f.sites.includes("google-cloud-marketplace"),
    }));

  // === SECTION 4: Object types ===
  const objectTypeMap = {};
  Object.entries(schemas).forEach(([slug, schema]) => {
    if (!schema.object_types) return;
    schema.object_types.forEach((objType) => {
      const key = objType.field;
      if (!objectTypeMap[key]) {
        objectTypeMap[key] = {
          field: objType.field,
          label: objType.label,
          sites: new Set(),
          filterable_in_sites: new Set(),
        };
      }
      objectTypeMap[key].sites.add(slug);
      if (objType.independently_filterable) {
        objectTypeMap[key].filterable_in_sites.add(slug);
      }
    });
  });

  report.object_type_comparison.non_baseline_object_types = Object.values(
    objectTypeMap
  )
    .filter((o) => !o.sites.has("google-cloud-marketplace"))
    .map((o) => ({
      field: o.field,
      label: o.label,
      frequency: o.sites.size,
      sites: Array.from(o.sites),
      independently_filterable_in: Array.from(o.filterable_in_sites),
    }))
    .sort((a, b) => b.frequency - a.frequency);

  // === SECTION 5: Zero-result handling ===
  const zeroResultPatterns = {};
  Object.entries(schemas).forEach(([slug, schema]) => {
    if (!schema.search_behavior?.zbrqx) return;
    const handling =
      schema.search_behavior.zbrqx.zero_result_handling ||
      "not_specified";
    if (!zeroResultPatterns[handling]) {
      zeroResultPatterns[handling] = [];
    }
    zeroResultPatterns[handling].push(slug);
  });

  report.zero_result_handling_patterns = Object.entries(zeroResultPatterns)
    .map(([pattern, sites]) => ({
      handling_pattern: pattern,
      site_count: sites.length,
      sites: sites,
    }))
    .sort((a, b) => b.site_count - a.site_count);

  // === SECTION 6: Master field table ===
  const fieldTable = [];
  Object.entries(fieldRegistry).forEach(([fieldName, fieldData]) => {
    const inBaseline = baselineFields.has(fieldName);
    const competitorCount = Object.keys(schemas)
      .filter((slug) => slug !== "google-cloud-marketplace")
      .filter(
        (slug) =>
          fieldData.occurrences_in_cards[slug] ||
          fieldData.occurrences_in_details[slug] ||
          (fieldData.filterable && schemas[slug].facets?.some((f) => f.field === fieldName))
      ).length;

    fieldTable.push({
      field_name: fieldName,
      in_baseline: inBaseline,
      competitor_frequency: competitorCount,
      filterable: fieldData.filterable || false,
      is_trust_signal: fieldData.is_trust_signal || false,
      primary_source: fieldData.sources && fieldData.sources.size > 0 ? Array.from(fieldData.sources)[0] : "unknown",
      data_types: fieldData.data_types ? Array.from(fieldData.data_types) : [],
      signal_type: fieldData.is_trust_signal ? fieldData.name : null,
    });
  });

  report.master_field_table = fieldTable.sort(
    (a, b) => b.competitor_frequency - a.competitor_frequency
  );

  return report;
}

function hypothesizeUniqueFieldReason(fieldName, baseline) {
  /**
   * Provide hypotheses for why fields appear only in baseline
   */
  const hypotheses = {
    rating: "GCP focuses on software quality/maturity",
    certification:
      "GCP emphasizes security/compliance for enterprise buyers",
    publisher_tenure:
      "GCP highlights established vendors",
    sla_terms:
      "GCP is B2B enterprise-focused",
    "data_residency":
      "GCP emphasizes data governance",
    "security_compliance":
      "GCP targets regulated industries",
  };

  return (
    hypotheses[fieldName] ||
    "Likely related to marketplace's specific buyer maturity or compliance requirements"
  );
}

async function generateDiffReport() {
  console.log(`\n📊 Loading ${19} marketplace schemas...`);
  const schemas = loadAllSchemas();
  const baseline = schemas["google-cloud-marketplace"];

  if (!baseline) {
    console.error(
      "❌ Baseline schema (google-cloud-marketplace) not found!"
    );
    process.exit(1);
  }

  console.log(`📈 Extracting field registry...`);
  const fieldRegistry = extractAllFields(schemas);

  console.log(`🔍 Generating diff report...`);
  const report = generateFieldFrequencyReport(schemas, fieldRegistry, baseline);

  // Write report
  const reportFile = path.join(
    __dirname,
    "marketplace-diff-analysis.json"
  );
  fs.writeFileSync(reportFile, JSON.stringify(report, null, 2));
  console.log(`\n✅ Diff report saved: ${reportFile}`);

  // Generate markdown summary
  const summaryFile = path.join(
    __dirname,
    "MARKETPLACE_ANALYSIS_SUMMARY.md"
  );
  generateMarkdownSummary(report, summaryFile);

  // Print summary to console
  printReportSummary(report);
}

function generateMarkdownSummary(report, outputPath) {
  let markdown = `# Marketplace Schema Diff Analysis

**Generated:** ${report.generated_at}
**Total Sites Analyzed:** ${report.total_sites}
**Baseline:** ${report.baseline_site}

---

## Executive Summary

- **Competitor-exclusive fields** (3+ sites, absent from baseline): ${report.competitor_only_fields.length}
- **Baseline-unique fields** (absent from 3+ competitors): ${report.baseline_only_fields.filter((f) => f.baseline_only).length}
- **Highest-signal facets** (filterable across most sites): ${report.facet_frequency_ranking.filter((f) => f.appears_in_n_sites >= 5).length}
- **Zero-result handling patterns** identified: ${Object.keys(report.zero_result_handling_patterns).length}

---

## 1. Competitor-Exclusive Fields (3+ Competitors, Absent from Baseline)

Ranked by frequency across competing marketplaces:

| # | Field | Frequency | Filterable | Sites |
|---|-------|-----------|-----------|-------|
`;

  report.competitor_only_fields.slice(0, 20).forEach((field, idx) => {
    markdown += `| ${idx + 1} | **${field.field_name}** | ${field.competitor_count} | ${field.is_filterable ? "Yes" : "No"} | ${field.competitor_sites.slice(0, 3).join(", ")}${field.competitor_sites.length > 3 ? " +..." : ""} |\n`;
  });

  markdown += `\n---\n\n## 2. Baseline-Unique Fields (Absent from Most Competitors)\n\n`;

  const baselineUnique = report.baseline_only_fields.filter((f) => f.baseline_only);
  if (baselineUnique.length > 0) {
    baselineUnique.forEach((field) => {
      markdown += `### ${field.field_name}\n**Hypothesis:** ${field.hypothesis_why_unique}\n\n`;
    });
  } else {
    markdown += `*No fields found that are unique to baseline.*\n\n`;
  }

  markdown += `---\n\n## 3. Highest-Signal Facets (Filters)\n\nRanked by how many sites expose as a filterable field:\n\n| Rank | Facet | Sites | Variants |\n|------|-------|-------|----------|\n`;

  report.facet_frequency_ranking.slice(0, 15).forEach((facet, idx) => {
    markdown += `| ${idx + 1} | **${facet.field}** | ${facet.appears_in_n_sites} | ${facet.control_type_variants.join(", ")} |\n`;
  });

  markdown += `\n---\n\n## 4. Object Types Modeled in Competitors\n\nNot found in baseline (Google Cloud Marketplace):\n\n`;

  report.object_type_comparison.non_baseline_object_types
    .slice(0, 10)
    .forEach((objType) => {
      markdown += `- **${objType.field}** (${objType.label}) — ${objType.frequency} sites\n  - Filterable in: ${objType.independently_filterable_in.join(", ") || "None"}\n`;
    });

  markdown += `\n---\n\n## 5. Zero-Result Handling Across All Sites\n\n| Pattern | Sites | Examples |\n|---------|-------|----------|\n`;

  report.zero_result_handling_patterns.forEach((pattern) => {
    markdown += `| ${pattern.handling_pattern} | ${pattern.site_count} | ${pattern.sites.slice(0, 2).join(", ")} |\n`;
  });

  fs.writeFileSync(outputPath, markdown);
  console.log(`✅ Markdown summary: ${outputPath}`);
}

function printReportSummary(report) {
  console.log(`\n${"=".repeat(70)}`);
  console.log(`MARKETPLACE SCHEMA DIFF ANALYSIS SUMMARY`);
  console.log(`${"=".repeat(70)}\n`);

  console.log(`📊 Sites Analyzed: ${report.total_sites}`);
  console.log(`📍 Baseline: ${report.baseline_site}\n`);

  console.log(`✨ KEY FINDINGS:\n`);

  console.log(
    `1️⃣  Competitor-Only Fields (3+ sites, absent from baseline): ${report.competitor_only_fields.length}`
  );
  report.competitor_only_fields.slice(0, 5).forEach((f) => {
    console.log(
      `    • ${f.field_name} (${f.competitor_count} sites, filterable: ${f.is_filterable})`
    );
  });

  console.log(
    `\n2️⃣  Baseline-Unique Fields: ${report.baseline_only_fields.filter((f) => f.baseline_only).length}`
  );
  report.baseline_only_fields
    .filter((f) => f.baseline_only)
    .slice(0, 5)
    .forEach((f) => {
      console.log(`    • ${f.field_name}`);
    });

  console.log(
    `\n3️⃣  Highest-Signal Facets (Filters): ${report.facet_frequency_ranking.filter((f) => f.appears_in_n_sites >= 5).length} appear in 5+ sites`
  );
  report.facet_frequency_ranking.slice(0, 5).forEach((f) => {
    console.log(
      `    • ${f.field} (${f.appears_in_n_sites} sites): ${f.control_type_variants.join(", ")}`
    );
  });

  console.log(
    `\n4️⃣  Non-Baseline Object Types: ${report.object_type_comparison.non_baseline_object_types.length}`
  );
  report.object_type_comparison.non_baseline_object_types
    .slice(0, 5)
    .forEach((o) => {
      console.log(`    • ${o.field} (${o.label}) — ${o.frequency} sites`);
    });

  console.log(
    `\n5️⃣  Zero-Result Handling Patterns: ${Object.keys(report.zero_result_handling_patterns).length}`
  );
  Object.entries(report.zero_result_handling_patterns).forEach(
    ([pattern, sites]) => {
      console.log(`    • ${pattern}: ${sites.length} sites`);
    }
  );

  console.log(`\n${"=".repeat(70)}\n`);
}

// Run
generateDiffReport().catch(console.error);
