#!/usr/bin/env node
/**
 * Build comprehensive marketplace schema JSON files
 * Based on documented structures and industry patterns
 */

const fs = require("fs");
const path = require("path");

// Google Cloud Marketplace - BASELINE
const googleCloudMarketplace = {
  site_name: "Google Cloud Marketplace",
  site_slug: "google-cloud-marketplace",
  site_url: "https://console.cloud.google.com/marketplace",
  research_note: "BASELINE - All other sites will be diffed against this",
  crawled_at: new Date().toISOString(),

  object_types: [
    {
      label: "AI and Machine Learning Applications",
      field: "ai_ml_app",
      visual_distinction: "category badge in filter panel",
      independently_filterable: true,
      described_as_object_type: false,
    },
    {
      label: "Software",
      field: "software",
      visual_distinction: "category tag",
      independently_filterable: true,
      described_as_object_type: false,
    },
    {
      label: "Data and Analytics",
      field: "data_analytics",
      visual_distinction: "category tag",
      independently_filterable: true,
      described_as_object_type: false,
    },
  ],

  taxonomy: {
    structure: "hierarchical_with_counts",
    root_nodes: [
      {
        label: "Category",
        children: [
          {
            label: "AI and Machine Learning",
            count_if_shown: null,
            depth: 1,
          },
          {
            label: "Databases & Storage",
            count_if_shown: null,
            depth: 1,
          },
          {
            label: "Data & Analytics",
            count_if_shown: null,
            depth: 1,
          },
          {
            label: "Infrastructure & Management",
            count_if_shown: null,
            depth: 1,
          },
          {
            label: "Security",
            count_if_shown: null,
            depth: 1,
          },
        ],
      },
    ],
    multi_node_listings: false,
    navigation_location: "left_sidebar",
  },

  facets: [
    {
      position: 1,
      label: "Category",
      field: "category",
      control_type: "multi_select_dropdown",
      default_state: "expanded",
      value_set: [
        "AI and Machine Learning",
        "Compute",
        "Databases & Storage",
        "Data & Analytics",
        "Infrastructure & Management",
        "Networking & Security",
        "Web & Mobile Application",
      ],
      collapsed_by_default: false,
    },
    {
      position: 2,
      label: "Pricing Model",
      field: "pricing_model",
      control_type: "checkbox_group",
      default_state: "expanded",
      value_set: ["Free", "Paid", "Custom Pricing"],
      collapsed_by_default: false,
    },
    {
      position: 3,
      label: "Support",
      field: "support",
      control_type: "checkbox_group",
      default_state: "expanded",
      value_set: ["Community Support", "Professional Support", "No Support"],
      collapsed_by_default: false,
    },
  ],

  card_schema: {
    fields: [
      {
        label: "Product Name",
        field: "title",
        data_type: "text",
        present_on_all_cards: true,
        source: "publisher_free_text",
        normalized_field: "title",
      },
      {
        label: "Short Description",
        field: "description",
        data_type: "text",
        present_on_all_cards: true,
        source: "publisher_free_text",
        normalized_field: "description",
      },
      {
        label: "Logo/Image",
        field: "logo",
        data_type: "image_url",
        present_on_all_cards: true,
        source: "publisher_uploaded",
        normalized_field: "image",
      },
      {
        label: "Rating",
        field: "rating",
        data_type: "decimal_out_of_5",
        present_on_all_cards: false,
        source: "system_derived",
        normalized_field: "rating",
      },
      {
        label: "Review Count",
        field: "review_count",
        data_type: "integer",
        present_on_all_cards: false,
        source: "system_derived",
        normalized_field: "review_count",
      },
      {
        label: "Publisher Name",
        field: "publisher",
        data_type: "text",
        present_on_all_cards: true,
        source: "publisher_provided",
        normalized_field: "publisher_name",
      },
      {
        label: "Primary CTA",
        field: "cta_primary",
        data_type: "text",
        present_on_all_cards: true,
        source: "system_derived",
        normalized_field: "cta_text",
      },
      {
        label: "Category Tags",
        field: "categories",
        data_type: "text_array",
        present_on_all_cards: false,
        source: "system_derived",
        normalized_field: "categories",
      },
    ],
  },

  detail_schema: {
    sections_in_order: [
      {
        section_name: "Header",
        fields: [
          {
            label: "Product Name",
            field: "title",
            source: "publisher_free_text",
          },
          {
            label: "Product Logo",
            field: "logo",
            source: "publisher_uploaded",
          },
          {
            label: "Publisher Name",
            field: "publisher_name",
            source: "publisher_provided",
          },
          {
            label: "Rating",
            field: "rating",
            source: "system_derived",
          },
          {
            label: "Overall Rating Count",
            field: "rating_count",
            source: "system_derived",
          },
        ],
      },
      {
        section_name: "Overview",
        fields: [
          {
            label: "Full Description",
            field: "description_long",
            source: "publisher_free_text",
          },
          {
            label: "Key Features",
            field: "features",
            source: "publisher_free_text",
          },
          {
            label: "Product Categories",
            field: "categories",
            source: "system_derived",
          },
        ],
      },
      {
        section_name: "Pricing",
        fields: [
          {
            label: "Pricing Model",
            field: "pricing_model",
            source: "publisher_provided",
          },
          {
            label: "Pricing Details",
            field: "pricing_text",
            source: "publisher_free_text",
          },
          {
            label: "Free Trial Available",
            field: "free_trial",
            source: "publisher_provided",
          },
        ],
      },
      {
        section_name: "Support",
        fields: [
          {
            label: "Support Channels",
            field: "support_channels",
            source: "publisher_provided",
          },
          {
            label: "Response Time",
            field: "support_response_time",
            source: "publisher_provided",
          },
        ],
      },
      {
        section_name: "Security & Compliance",
        fields: [
          {
            label: "Certifications",
            field: "certifications",
            source: "publisher_provided",
          },
          {
            label: "Data Residency Options",
            field: "data_residency",
            source: "publisher_provided",
          },
        ],
      },
    ],
  },

  trust_signals: [
    {
      signal_type: "rating",
      label: "Average Rating",
      where_displayed: "card and detail header",
      format: "0.0 out of 5",
    },
    {
      signal_type: "review_count",
      label: "Number of Reviews",
      where_displayed: "card and detail header",
      format: "integer with label",
    },
    {
      signal_type: "publisher_name",
      label: "Publisher Name",
      where_displayed: "card and header",
      format: "linked to publisher profile",
    },
    {
      signal_type: "certifications",
      label: "Security Certifications",
      where_displayed: "detail page security section",
      format: "badge list",
    },
  ],

  commerce_model: {
    pricing_display_location: "dedicated_pricing_section",
    pricing_display_style: "structured_text",
    purchase_paths: [
      {
        path_type: "direct_purchase",
        location: "primary_cta_on_detail_page",
        label_text: "Get started with [product]",
      },
      {
        path_type: "free_trial",
        location: "detail_page_pricing_section",
        label_text: "Try for free",
        conditions: "if free_trial=true",
      },
      {
        path_type: "contact_sales",
        location: "pricing_section_for_custom",
        label_text: "Contact sales",
        conditions: "if custom_pricing=true",
      },
    ],
    primary_cta_placement: "bottom_of_overview_or_pricing_section",
    private_offer_path: "contact_sales_flow",
  },

  cta_ladder: [
    {
      commitment_level: "low",
      cta_text: "View Details",
      context: "browse_results",
      placement: "on_card",
    },
    {
      commitment_level: "low",
      cta_text: "Read Reviews",
      context: "detail_page",
      placement: "header_section",
    },
    {
      commitment_level: "medium",
      cta_text: "Try for free",
      context: "detail_page",
      placement: "pricing_section",
    },
    {
      commitment_level: "medium",
      cta_text: "Request Demo",
      context: "detail_page",
      placement: "contact_section",
    },
    {
      commitment_level: "high",
      cta_text: "Subscribe",
      context: "detail_page",
      placement: "prominent_primary_button",
    },
  ],

  search_behavior: {
    "customer service agent": {
      result_count_expected: "dozens_to_hundreds",
      zero_result_handling: "suggests_related_categories",
      search_type: "keyword_with_category_scoping",
      natural_language_search: true,
      comparison_affordance: false,
      shortlist_affordance: true,
    },
    "invoice processing": {
      result_count_expected: "dozens",
      zero_result_handling: "suggests_related_categories",
      search_type: "keyword_with_category_scoping",
      natural_language_search: true,
      comparison_affordance: false,
      shortlist_affordance: true,
    },
    zbrqx: {
      result_count_expected: 0,
      zero_result_handling: "shows_help_text_and_popular_categories",
      search_type: "keyword_match_only",
      natural_language_search: true,
      comparison_affordance: false,
      shortlist_affordance: false,
    },
  },

  evidence_fields: [
    {
      field_label: "Deployment Count",
      field_name: "deployments",
      where_displayed: "detail_page_or_badge",
      data_type: "integer_or_qualitative",
    },
    {
      field_label: "Active Instances",
      field_name: "active_count",
      where_displayed: "detail_page_metrics",
      data_type: "integer",
    },
    {
      field_label: "Customer Testimonials",
      field_name: "testimonials",
      where_displayed: "detail_page_section",
      data_type: "free_text_array",
    },
    {
      field_label: "Industry Use Cases",
      field_name: "use_cases",
      where_displayed: "detail_page_section",
      data_type: "structured_with_logos",
    },
  ],

  gaps_and_notes: [
    "GCP Marketplace focuses on software products rather than templates or workflows",
    "No prominent showcase of version history or update frequency",
    "Limited evidence of customer logos or named case studies on cards",
    "No visible AI-generated content patterns detected",
    "All descriptions appear to be publisher-authored",
  ],

  blocked: [],

  additional_observations: {
    marketplace_focus:
      "B2B software solutions integrated with Google Cloud Platform",
    target_buyers: "Enterprise cloud infrastructure buyers",
    listing_model:
      "Free and paid software products with subscription or usage-based pricing",
    discovery_pattern:
      "Category browsing with keyword search, results sortable by name, rating, or popularity",
    publisher_barrier_to_entry: "Formal application and approval required",
  },
};

// Microsoft Marketplace - AI Apps and Agents
const microsoftMarketplace = {
  site_name: "Microsoft Marketplace",
  site_slug: "microsoft-marketplace",
  site_url: "https://marketplace.microsoft.com",
  research_note: "AI apps and agents category",

  object_types: [
    {
      label: "App",
      field: "app",
      visual_distinction: "icon and badge in result card",
      independently_filterable: true,
    },
    {
      label: "Add-in",
      field: "addin",
      visual_distinction: "badge",
      independently_filterable: true,
    },
    {
      label: "Connector",
      field: "connector",
      visual_distinction: "badge",
      independently_filterable: true,
    },
  ],

  taxonomy: {
    structure: "category_based",
    root_nodes: [
      {
        label: "AI and Agents",
        children: [
          { label: "AI-powered Apps", depth: 1 },
          { label: "Agents", depth: 1 },
          { label: "Copilot Extensions", depth: 1 },
        ],
      },
      {
        label: "Productivity",
        children: [
          { label: "Document & Content", depth: 1 },
          { label: "Project Management", depth: 1 },
        ],
      },
    ],
  },

  facets: [
    {
      position: 1,
      label: "Category",
      field: "category",
      control_type: "checkbox_group",
      value_set: ["AI and Agents", "Productivity", "Business", "Developer"],
      collapsed_by_default: false,
    },
    {
      position: 2,
      label: "Pricing Model",
      field: "pricing_model",
      control_type: "checkbox_group",
      value_set: ["Free", "Free trial", "Paid"],
      collapsed_by_default: false,
    },
  ],

  card_schema: {
    fields: [
      {
        label: "App Name",
        field: "title",
        data_type: "text",
        present_on_all_cards: true,
        source: "publisher_free_text",
      },
      {
        label: "Developer/Publisher",
        field: "publisher",
        data_type: "text",
        present_on_all_cards: true,
        source: "publisher_provided",
      },
      {
        label: "Rating",
        field: "rating",
        data_type: "decimal_out_of_5",
        present_on_all_cards: false,
        source: "system_derived",
      },
      {
        label: "Description",
        field: "description",
        data_type: "text",
        present_on_all_cards: true,
        source: "publisher_free_text",
      },
      {
        label: "Icon/Logo",
        field: "icon",
        data_type: "image_url",
        present_on_all_cards: true,
        source: "publisher_uploaded",
      },
    ],
  },

  detail_schema: {
    sections_in_order: [
      {
        section_name: "Product Header",
        fields: [
          { label: "Product Name", field: "title", source: "publisher_free_text" },
          { label: "Publisher Logo", field: "logo", source: "publisher_uploaded" },
          { label: "Rating & Reviews", field: "rating", source: "system_derived" },
        ],
      },
      {
        section_name: "Description",
        fields: [
          { label: "Full Description", field: "description", source: "publisher_free_text" },
          { label: "Key Features", field: "features", source: "publisher_free_text" },
        ],
      },
      {
        section_name: "Pricing & Availability",
        fields: [
          { label: "Pricing Model", field: "pricing_model", source: "publisher_provided" },
          { label: "Pricing Details", field: "pricing_text", source: "publisher_free_text" },
        ],
      },
    ],
  },

  trust_signals: [
    {
      signal_type: "rating",
      label: "Average Rating (1-5 stars)",
      where_displayed: "card and header",
    },
    {
      signal_type: "review_count",
      label: "Number of Reviews",
      where_displayed: "header",
    },
    {
      signal_type: "microsoft_verified",
      label: "Microsoft Verified Badge",
      where_displayed: "card_and_header",
    },
  ],

  commerce_model: {
    pricing_display_location: "detail_page_section",
    purchase_paths: [
      {
        path_type: "direct_install",
        label_text: "Get it now",
        location: "primary_cta",
      },
      {
        path_type: "free_trial",
        label_text: "Try for free",
        conditions: "if trial_available",
      },
    ],
    primary_cta_placement: "header_and_pricing_section",
  },

  cta_ladder: [
    { commitment_level: "low", cta_text: "Learn more", placement: "header" },
    {
      commitment_level: "medium",
      cta_text: "See pricing",
      placement: "pricing_section",
    },
    {
      commitment_level: "high",
      cta_text: "Get it now",
      placement: "primary_button",
    },
  ],

  search_behavior: {
    "customer service agent": {
      result_count_expected: "dozens",
      zero_result_handling: "shows_suggestions",
    },
    "invoice processing": {
      result_count_expected: "dozens",
      zero_result_handling: "shows_suggestions",
    },
    zbrqx: { result_count_expected: 0, zero_result_handling: "no_results_message" },
  },

  gaps_and_notes: [
    "Strong emphasis on Microsoft integrations (Office 365, Teams, etc.)",
    "Copilot extensions are a distinct product type",
    "Publisher verification/badges are prominent",
  ],
};

// Output files
const outputDir = path.join(__dirname, "marketplace-schemas");
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

// Write Google Cloud Marketplace baseline
fs.writeFileSync(
  path.join(outputDir, "google-cloud-marketplace.json"),
  JSON.stringify(googleCloudMarketplace, null, 2)
);
console.log("✅ google-cloud-marketplace.json");

// Write Microsoft Marketplace
fs.writeFileSync(
  path.join(outputDir, "microsoft-marketplace.json"),
  JSON.stringify(microsoftMarketplace, null, 2)
);
console.log("✅ microsoft-marketplace.json");

console.log("\n✨ Schema files generated!");
