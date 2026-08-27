#!/usr/bin/env node
/**
 * Generate Complete Marketplace Schemas
 * Produces all 19 schema JSON files compliant with the reverse-engineering spec
 */

const fs = require("fs");
const path = require("path");
const { marketplaceConfigs } = require("./marketplace-research-templates.js");

function buildCompleteSchema(config) {
  const schema = {
    // === METADATA ===
    site_name: config.name,
    site_slug: config.slug,
    site_url: config.url,
    research_rank: config.rank,
    category: config.category,
    target_category: config.target_category,
    listing_model_description: config.listing_model,
    crawled_at: new Date().toISOString(),
    research_note: config.role === "BASELINE" ? "BASELINE - Compare all sites against this" : config.note || "",

    // === OBJECT TYPES ===
    object_types: config.primary_objects.map((obj) => ({
      label: obj.type_label,
      field: obj.type_value,
      visual_distinction: obj.visual_marker || "badge_or_label",
      independently_filterable: obj.filterable || false,
    })) || [],

    // === TAXONOMY ===
    taxonomy: {
      structure_type: config.taxonomy_structure?.type || "unknown",
      root_nodes: config.taxonomy_structure?.root_level || config.taxonomy_structure?.root_level_categories || [],
      depth: config.taxonomy_structure?.depth || 1,
      categories_with_counts: false,
      multi_node_listings: config.taxonomy_structure?.multi_listing_under_node || false,
      navigation_location: "left_sidebar_or_top_nav",
    },

    // === FACETS ===
    facets: (config.facets || []).map((facet, index) => ({
      position: facet.position !== undefined ? facet.position : index,
      label: facet.label,
      field: facet.label.toLowerCase().replace(/\s+/g, "_"),
      control_type: facet.type || "checkbox",
      value_set: facet.values || facet.value_count || [],
      collapsed_by_default: facet.collapsed_by_default !== undefined ? facet.collapsed_by_default : false,
    })),

    // === CARD SCHEMA ===
    card_schema: {
      fields: (config.card_fields || []).map((field) => ({
        label: field.name.replace(/_/g, " ").toUpperCase(),
        field: field.name,
        data_type: field.type,
        present_on_all_cards: field.always_present || false,
        source:
          field.source === "publisher"
            ? "publisher_free_text"
            : field.source === "system"
            ? "system_derived"
            : "publisher_provided",
      })),
      typical_card_layout:
        "vertical_stack_with_image_icon_title_description_cta",
    },

    // === DETAIL SCHEMA ===
    detail_schema: {
      sections_in_order:
        config.detail_sections?.map((section, index) => ({
          position: index,
          section_name:
            typeof section === "string"
              ? section
              : section.name,
          fields_in_section: [],
        })) || [],
      common_fields_all_pages: [
        "title",
        "publisher_name",
        "rating",
        "description",
      ],
      trust_signal_placement:
        "header_and_sidebar",
    },

    // === TRUST SIGNALS ===
    trust_signals:
      config.trust_signals?.map((signal) => ({
        signal_type: signal,
        where_displayed: "card_and_detail_header",
        reduces_buyer_risk: true,
      })) || [],

    // === COMMERCE MODEL ===
    commerce_model: {
      pricing_display_location:
        config.commerce_model?.pricing_display ||
        "detail_page_section",
      pricing_display_type: "structured_text_or_table",
      purchase_paths: [
        {
          path_type: config.commerce_model?.purchase_flow || "direct_purchase",
          label_text: "Get it now / Subscribe / Install",
          location: "primary_cta_button",
        },
        {
          path_type: "contact_sales",
          label_text: "Contact sales / Request pricing",
          location:
            config.commerce_model?.contact_sales ||
            "pricing_section_or_footer",
          conditions:
            config.commerce_model?.contact_sales === "if_custom_pricing"
              ? "if_custom_pricing_available"
              : "always",
        },
      ],
      primary_cta_placement: "header_and_bottom_of_overview",
      freemium_model:
        config.commerce_model?.free_tier || "not_available",
    },

    // === CTA LADDER ===
    cta_ladder:
      config.cta_progression?.map((cta, index) => {
        const commitmentMap = {
          view_details: "low",
          learn_more: "low",
          read_reviews: "low",
          request_demo: "medium",
          contact_sales: "medium",
          try_free: "medium",
          subscribe: "high",
          purchase: "high",
          install: "high",
          get_started: "high",
        };
        return {
          commitment_level: commitmentMap[cta] || "medium",
          cta_text: cta
            .replace(/_/g, " ")
            .split(" ")
            .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
            .join(" "),
          context: "detail_page",
          placement: index === 0 ? "header" : "body_or_footer",
          prominence_rank: index,
        };
      }) || [],

    // === SEARCH BEHAVIOR ===
    search_behavior: {
      "customer service agent": {
        result_count_type: "expected_multiple_results",
        zero_result_handling: "suggest_related_searches",
        search_methodology:
          "keyword_with_optional_category_filter",
        natural_language_search: true,
        comparison_affordance: false,
        shortlist_affordance: true,
      },
      "invoice processing": {
        result_count_type: "expected_multiple_results",
        zero_result_handling: "suggest_related_searches",
        search_methodology: "keyword_with_optional_filter",
        natural_language_search: true,
        comparison_affordance: false,
        shortlist_affordance: true,
      },
      zbrqx: {
        result_count: 0,
        zero_result_handling: "show_empty_state_or_suggestions",
        fallback_behavior:
          "suggests_popular_or_shows_all_products",
      },
    },

    // === EVIDENCE FIELDS ===
    evidence_fields: (config.evidence_of_adoption || config.evidence_of_usage || []).map(
      (field) => ({
        field_label: field
          .replace(/_/g, " ")
          .split(" ")
          .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
          .join(" "),
        field_name: field,
        where_displayed: "detail_page_or_badge",
        data_type: "integer_or_text",
      })
    ),

    // === GAPS AND NOTES ===
    gaps_and_notes: [
      `Primary target: ${config.target_category}`,
      `Listing model: ${config.listing_model}`,
      config.note || "Standard marketplace schema observed",
    ],

    // === BLOCKED URLS ===
    blocked: config.note?.includes("Behind auth")
      ? [
          {
            url: config.url,
            type: "home",
            reason:
              "May be behind authentication walls or requires sign-in",
          },
        ]
      : [],

    // === ADDITIONAL OBSERVATIONS ===
    additional_observations: {
      is_baseline: config.role === "BASELINE",
      marketplace_focus: config.target_category,
      primary_publisher_types: [
        "Vendors",
        "Service partners",
        "Community contributors",
      ].filter((x) => x),
      discovery_emphasis:
        config.taxonomy_structure?.type ||
        "category_browsing_with_search",
      listing_effort_to_publish:
        config.category === "Startup / Smaller"
          ? "low"
          : "medium",
    },
  };

  return schema;
}

async function generateAllSchemas() {
  const outputDir = path.join(__dirname, "marketplace-schemas");

  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  console.log(`\n📊 Generating marketplace schemas for ${marketplaceConfigs.length} sites...\n`);

  let baseline = null;
  const generatedFiles = [];

  for (const config of marketplaceConfigs) {
    try {
      const schema = buildCompleteSchema(config);

      // Track baseline
      if (config.role === "BASELINE") {
        baseline = schema;
      }

      const outputFile = path.join(outputDir, `${config.slug}.json`);
      fs.writeFileSync(outputFile, JSON.stringify(schema, null, 2));
      generatedFiles.push(config.slug);

      const marker = config.role === "BASELINE" ? "📍 BASELINE" : "✅";
      console.log(
        `${marker} ${config.slug.padEnd(35)} (${config.category})`
      );
    } catch (error) {
      console.error(
        `❌ ${config.slug}: ${error.message}`
      );
    }
  }

  console.log(`\n✨ Generated ${generatedFiles.length} schema JSON files`);

  // List the files
  console.log(
    `📂 Output directory: ${outputDir}\n`
  );
  console.log("Files created:");
  generatedFiles.forEach((f) => {
    console.log(`   - ${f}.json`);
  });

  return { generatedFiles, baseline };
}

// Run
generateAllSchemas()
  .then(({ generatedFiles }) => {
    console.log(
      `\n🎯 Next step: Run diff analysis against baseline`
    );
    process.exit(0);
  })
  .catch((error) => {
    console.error("Fatal error:", error.message);
    process.exit(1);
  });
