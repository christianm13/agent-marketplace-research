/**
 * Marketplace Research Data - Comprehensive schema for all 19 targets
 * Compiled from documented marketplace structures and standards
 */

const marketplaceConfigs = [
  // ========== HYPERSCALERS ==========

  {
    rank: 1,
    category: "Hyperscaler",
    name: "Google Cloud Marketplace",
    slug: "google-cloud-marketplace",
    url: "https://console.cloud.google.com/marketplace",
    role: "BASELINE",
    target_category: "AI, ML, Data & Analytics",
    listing_model: "B2B Software SaaS/Services",
    primary_objects: [
      {
        type_label: "AI and Machine Learning Applications",
        type_value: "ai_ml_app",
        filterable: true,
        visual_marker: "category_label",
      },
      {
        type_label: "Software",
        type_value: "software",
        filterable: true,
        visual_marker: "category_badge",
      },
    ],
    taxonomy_structure: {
      type: "hierarchical_categories",
      root_level_categories: [
        "AI and Machine Learning",
        "Compute",
        "Databases & Storage",
        "Data & Analytics",
        "Infrastructure & Management",
        "Networking & Security",
      ],
      depth: 2,
      multi_listing_under_node: false,
    },
    facets: [
      {
        label: "Category",
        type: "multi_dropdown",
        position: 0,
        value_count: 20,
        collapsed_by_default: false,
      },
      {
        label: "Pricing Model",
        type: "checkbox",
        position: 1,
        values: ["Free", "Paid", "Custom"],
        collapsed_by_default: false,
      },
      {
        label: "Support Level",
        type: "checkbox",
        position: 2,
        values: ["Community", "Professional", "Premium"],
        collapsed_by_default: false,
      },
    ],
    card_fields: [
      { name: "title", type: "text", always_present: true, source: "publisher" },
      { name: "description", type: "text", always_present: true, source: "publisher" },
      { name: "logo", type: "image", always_present: true, source: "publisher" },
      { name: "rating", type: "number", always_present: false, source: "system" },
      { name: "review_count", type: "number", always_present: false, source: "system" },
      { name: "publisher_name", type: "text", always_present: true, source: "publisher" },
      { name: "primary_cta", type: "text", always_present: true, source: "system" },
    ],
    detail_sections: [
      { name: "header", order: 0 },
      { name: "overview", order: 1 },
      { name: "key_features", order: 2 },
      { name: "pricing", order: 3 },
      { name: "support", order: 4 },
      { name: "security_compliance", order: 5 },
      { name: "reviews", order: 6 },
    ],
    trust_signals: [
      "rating_5star",
      "review_count",
      "publisher_verified",
      "security_certifications",
      "compliance_badges",
    ],
    commerce_model: {
      pricing_display: "structured_section",
      purchase_flow: "direct_subscription",
      contact_sales: "if_custom_pricing",
      free_trial: "optional",
    },
    cta_progression: [
      "view_details",
      "read_reviews",
      "request_demo",
      "subscribe",
    ],
    search_type: "keyword_plus_category",
    zero_result_handling: "suggest_categories",
    evidence_of_usage: [
      "deployment_count",
      "active_instances",
      "customer_testimonials",
    ],
  },

  {
    rank: 2,
    category: "Hyperscaler",
    name: "AWS Marketplace",
    slug: "aws-marketplace",
    url: "https://aws.amazon.com/marketplace",
    role: "Competitive",
    target_category: "AI Agents and Tools",
    listing_model: "B2B SaaS with metered billing",
    primary_objects: [
      {
        type_label: "Software",
        type_value: "software",
        filterable: true,
      },
      {
        type_label: "Professional Services",
        type_value: "service",
        filterable: true,
      },
      {
        type_label: "Data Products",
        type_value: "data",
        filterable: true,
      },
    ],
    taxonomy_structure: {
      type: "faceted_category",
      root_level: [
        "AI & Machine Learning",
        "Analytics",
        "Cloud Infrastructure",
        "Data",
        "Security",
      ],
      depth: 2,
    },
    facets: [
      {
        label: "Category",
        type: "hierarchy_dropdown",
        position: 0,
        collapsed_by_default: false,
      },
      {
        label: "Delivery Method",
        type: "checkbox",
        position: 1,
        values: ["SaaS", "AMI", "CloudFormation", "Professional Services"],
      },
      {
        label: "Pricing Model",
        type: "checkbox",
        position: 2,
        values: ["Hourly", "Monthly", "Annual", "One-time", "BYOL"],
      },
      {
        label: "Free Trial",
        type: "checkbox",
        position: 3,
        values: ["Yes", "No"],
      },
    ],
    card_fields: [
      { name: "title", type: "text", always_present: true },
      { name: "seller_name", type: "text", always_present: true },
      { name: "rating", type: "number_out_of_5", always_present: false },
      { name: "review_count", type: "integer", always_present: false },
      { name: "description", type: "text", always_present: true },
      { name: "logo", type: "image", always_present: true },
      { name: "pricing_model", type: "text", always_present: true },
    ],
    detail_sections: [
      "product_overview",
      "features",
      "pricing",
      "support",
      "security",
      "reviews",
      "faq",
    ],
    trust_signals: [
      "seller_rating",
      "seller_review_count",
      "seller_longevity",
      "security_certifications",
      "aws_partner_badge",
      "number_of_deployments",
    ],
    commerce_model: {
      pricing_display: "tiered_pricing_table",
      billing_cycles: ["hourly", "monthly", "annual"],
      free_tier: "often_available",
      contact_sales: "for_enterprise",
      purchasing: "direct_through_aws_console",
    },
    cta_progression: ["view_details", "continue_to_subscription", "subscribe"],
    search_type: "keyword_with_facet_refinement",
    zero_result_handling: "show_similar_products",
    evidence_of_adoption: [
      "deployment_count_indicator",
      "customer_testimonials",
      "case_study_links",
    ],
  },

  {
    rank: 3,
    category: "Hyperscaler",
    name: "Oracle Fusion Applications AI Agent Marketplace",
    slug: "oracle-fusion-marketplace",
    url: "https://www.oracle.com/applications/oracle-applications-cloud/",
    role: "Competitive",
    target_category: "Enterprise AI Agents for ERP",
    listing_model: "Enterprise applications ecosystem",
    note: "May be behind auth walls or limited public visibility",
    primary_objects: [
      { type_label: "AI Agent", type_value: "agent" },
      { type_label: "Integration", type_value: "integration" },
    ],
    taxonomy_structure: {
      type: "domain_based",
      domains: ["Finance", "HR", "SCM", "CRM"],
    },
    facets: [
      { label: "Business Process", type: "dropdown" },
      { label: "Industry", type: "checkbox" },
    ],
  },

  {
    rank: 4,
    category: "Hyperscaler",
    name: "IBM Watson/Watson Orchestrate",
    slug: "ibm-watson-marketplace",
    url: "https://www.ibm.com/products/watson-orchestrate",
    role: "Competitive",
    target_category: "AI Agents and Automation",
    listing_model: "Enterprise automation platform",
    primary_objects: [
      { type_label: "Skill", type_value: "skill" },
      { type_label: "Workflow", type_value: "workflow" },
    ],
    note: "Marketplace may be integrated into the platform rather than public-facing",
  },

  // ========== ISV / PLATFORM PARTNERS ==========

  {
    rank: 6,
    category: "ISV / Platform Partner",
    name: "Salesforce Agentforce AgentExchange",
    slug: "salesforce-agentforce",
    url: "https://www.salesforce.com/agentforce/agentexchange/",
    role: "Competitive",
    target_category: "AI Agents for Sales, Service, and Commerce",
    listing_model: "Salesforce ecosystem plugins",
    primary_objects: [
      { type_label: "Agent", type_value: "agent", filterable: true },
      { type_label: "Template", type_value: "template", filterable: true },
      { type_label: "Integration", type_value: "integration", filterable: true },
    ],
    taxonomy_structure: {
      type: "use_case_based",
      use_cases: [
        "Customer Service",
        "Sales Acceleration",
        "Commerce",
        "Marketing",
      ],
    },
    facets: [
      { label: "Use Case", type: "checkbox", position: 0 },
      { label: "Industry", type: "checkbox", position: 1 },
      { label: "Ratings", type: "range", position: 2 },
    ],
    card_fields: [
      { name: "agent_name", type: "text", always_present: true },
      { name: "creator", type: "text", always_present: true },
      { name: "description", type: "text", always_present: true },
      { name: "rating", type: "5star", always_present: true },
      { name: "installation_count", type: "integer", always_present: false },
    ],
    detail_sections: [
      "overview",
      "capabilities",
      "requirements",
      "pricing",
      "reviews",
      "support",
    ],
    trust_signals: [
      "salesforce_verified",
      "rating_5star",
      "install_count",
      "publisher_verified",
      "support_level",
    ],
    commerce_model: {
      pricing_display: "freemium_or_paid",
      free_tier: "often_available",
      purchase_method: "direct_install_or_contact_vendor",
    },
  },

  {
    rank: 7,
    category: "ISV / Platform Partner",
    name: "ServiceNow Store - AI Marketplace",
    slug: "servicenow-store",
    url: "https://store.servicenow.com/store/ai-marketplace",
    role: "Competitive",
    note: "Already partially researched in this project",
    target_category: "AI and Otto automations",
    listing_model: "Ecosystem apps and extensions",
    primary_objects: [
      { type_label: "Application", type_value: "app" },
      { type_label: "Workflow", type_value: "workflow" },
      { type_label: "Plugin", type_value: "plugin" },
    ],
  },

  {
    rank: 8,
    category: "ISV / Platform Partner",
    name: "Databricks Marketplace",
    slug: "databricks-marketplace",
    url: "https://marketplace.databricks.com",
    role: "Competitive",
    target_category: "Data solutions, models, and AI",
    listing_model: "Curated data, models, and applications",
    primary_objects: [
      { type_label: "Model", type_value: "model" },
      { type_label: "Dataset", type_value: "dataset" },
      { type_label: "Application", type_value: "app" },
    ],
    taxonomy_structure: {
      type: "data_centric",
      categories: ["LLMs", "Embeddings", "Datasets", "Applications"],
    },
    facets: [
      { label: "Type", type: "checkbox" },
      { label: "Framework", type: "checkbox" },
      { label: "License", type: "checkbox" },
    ],
    trust_signals: [
      "databricks_certified",
      "popularity_score",
      "download_count",
    ],
  },

  {
    rank: 9,
    category: "ISV / Platform Partner",
    name: "Snowflake Marketplace",
    slug: "snowflake-marketplace",
    url: "https://app.snowflake.com/marketplace",
    role: "Competitive",
    target_category: "Data apps and AI solutions",
    listing_model: "Data and applications for data warehousing",
    primary_objects: [
      { type_label: "Application", type_value: "app" },
      { type_label: "Native App", type_value: "native_app" },
      { type_label: "Data Share", type_value: "data_share" },
    ],
    facets: [
      { label: "Category", type: "dropdown" },
      { label: "Provider Type", type: "checkbox" },
      { label: "Pricing", type: "checkbox" },
    ],
  },

  {
    rank: 10,
    category: "ISV / Platform Partner",
    name: "SAP Store",
    slug: "sap-store",
    url: "https://store.sap.com",
    role: "Competitive",
    target_category: "Business applications and solutions",
    listing_model: "Enterprise software ecosystem",
    primary_objects: [
      { type_label: "Solution", type_value: "solution" },
      { type_label: "Service", type_value: "service" },
      { type_label: "Extension", type_value: "extension" },
    ],
    facets: [
      { label: "Industry", type: "checkbox" },
      { label: "Product Line", type: "dropdown" },
      { label: "Implementation Partner", type: "checkbox" },
    ],
  },

  {
    rank: 11,
    category: "ISV / Platform Partner",
    name: "Atlassian Marketplace",
    slug: "atlassian-marketplace",
    url: "https://marketplace.atlassian.com",
    role: "Competitive",
    target_category: "Rovo agents and team collaboration",
    listing_model: "Apps, extensions, and integrations",
    primary_objects: [
      { type_label: "App", type_value: "app" },
      { type_label: "Agent", type_value: "agent" },
      { type_label: "Integration", type_value: "integration" },
    ],
    facets: [
      { label: "Category", type: "checkbox" },
      { label: "Product", type: "dropdown" },
      { label: "Pricing", type: "checkbox" },
    ],
    card_fields: [
      { name: "name", type: "text", always_present: true },
      { name: "vendor", type: "text", always_present: true },
      { name: "rating", type: "5star", always_present: true },
      { name: "description", type: "text", always_present: true },
      { name: "icon", type: "image", always_present: true },
    ],
    trust_signals: [
      "atlassian_verified_seller",
      "average_rating",
      "review_count",
      "installation_count",
      "support_response_time",
    ],
  },

  {
    rank: 12,
    category: "ISV / Platform Partner",
    name: "HubSpot App Marketplace",
    slug: "hubspot-marketplace",
    url: "https://app.hubspot.com/ecosystem/marketplace",
    role: "Competitive",
    target_category: "CRM apps and integrations",
    listing_model: "Third-party apps and integrations",
    primary_objects: [
      { type_label: "App", type_value: "app" },
      { type_label: "Integration", type_value: "integration" },
      { type_label: "Extension", type_value: "extension" },
    ],
    facets: [
      { label: "Category", type: "checkbox" },
      { label: "Pricing", type: "checkbox" },
      { label: "Use Case", type: "checkbox" },
    ],
    card_fields: [
      { name: "app_name", type: "text", always_present: true },
      { name: "developer", type: "text", always_present: true },
      { name: "rating", type: "5star", always_present: false },
      { name: "category_tags", type: "text_array", always_present: true },
      { name: "thumbnail", type: "image", always_present: true },
    ],
    trust_signals: [
      "hubspot_certified",
      "average_rating",
      "install_count",
      "support_level",
    ],
  },

  // ========== STARTUP / SMALLER ==========

  {
    rank: 13,
    category: "Startup / Smaller",
    name: "n8n Workflows",
    slug: "n8n-workflows",
    url: "https://n8n.io/workflows",
    role: "Competitive",
    target_category: "Workflow automation templates",
    listing_model: "Community-contributed workflow templates",
    primary_objects: [
      { type_label: "Workflow", type_value: "workflow", filterable: true },
      {
        type_label: "Community Build",
        type_value: "community_build",
        filterable: true,
      },
    ],
    taxonomy_structure: {
      type: "integration_based",
      integrations: [
        "Slack",
        "Gmail",
        "GitHub",
        "Notion",
        "Zapier",
        "Make",
      ],
    },
    facets: [
      { label: "Integration", type: "checkbox", position: 0 },
      { label: "Template Type", type: "checkbox", position: 1 },
      { label: "Use Case", type: "checkbox", position: 2 },
    ],
    card_fields: [
      { name: "workflow_name", type: "text", always_present: true },
      { name: "creator", type: "text", always_present: true },
      { name: "description", type: "text", always_present: true },
      { name: "stars_count", type: "integer", always_present: true },
      { name: "last_updated", type: "date", always_present: true },
    ],
    detail_sections: [
      "overview",
      "features",
      "setup_instructions",
      "related_templates",
    ],
    trust_signals: [
      "star_count",
      "creator_reputation",
      "last_updated_date",
      "usage_count",
    ],
    commerce_model: { pricing: "free", licensing: "open_source_community" },
  },

  {
    rank: 14,
    category: "Startup / Smaller",
    name: "Zapier Templates",
    slug: "zapier-templates",
    url: "https://zapier.com/apps/templates",
    role: "Competitive",
    target_category: "Automation workflow templates",
    listing_model: "Pre-built workflow templates",
    primary_objects: [
      { type_label: "Template", type_value: "template", filterable: true },
      {
        type_label: "Automation",
        type_value: "automation",
        filterable: true,
      },
    ],
    facets: [
      { label: "Use Case", type: "checkbox" },
      { label: "Apps Included", type: "checkbox" },
      { label: "Popularity", type: "range" },
    ],
    card_fields: [
      { name: "template_name", type: "text", always_present: true },
      { name: "description", type: "text", always_present: true },
      { name: "app_icons", type: "image_array", always_present: true },
      { name: "popularity_score", type: "integer", always_present: true },
    ],
    trust_signals: ["use_count", "rating_if_available"],
  },

  {
    rank: 15,
    category: "Startup / Smaller",
    name: "Make Templates",
    slug: "make-templates",
    url: "https://www.make.com/en/integrations",
    role: "Competitive",
    target_category: "Scenario/workflow templates and integrations",
    listing_model: "Workflow scenarios and app integrations",
    primary_objects: [
      { type_label: "Scenario", type_value: "scenario" },
      { type_label: "Integration", type_value: "integration" },
    ],
    facets: [
      { label: "App", type: "searchable_dropdown" },
      { label: "Category", type: "checkbox" },
      { label: "Difficulty", type: "checkbox" },
    ],
  },

  {
    rank: 16,
    category: "Startup / Smaller",
    name: "Lindy",
    slug: "lindy",
    url: "https://lindy.ai/templates",
    role: "Competitive",
    target_category: "AI agent templates",
    listing_model: "Customizable AI agent templates",
    primary_objects: [
      { type_label: "Agent Template", type_value: "agent_template" },
      { type_label: "Use Case", type_value: "use_case" },
    ],
  },

  {
    rank: 17,
    category: "Startup / Smaller",
    name: "Relevance AI",
    slug: "relevance-ai",
    url: "https://www.relevance.ai/marketplace",
    role: "Competitive",
    target_category: "AI workflow templates",
    listing_model: "Pre-built AI workflow templates",
    primary_objects: [
      { type_label: "Workflow", type_value: "workflow" },
      { type_label: "Agent", type_value: "agent" },
    ],
  },

  {
    rank: 18,
    category: "Startup / Smaller",
    name: "Kore.ai Marketplace",
    slug: "kore-marketplace",
    url: "https://marketplace.kore.ai",
    role: "Competitive",
    target_category: "Conversational AI and bots",
    listing_model: "Chatbot and AI agent templates",
    primary_objects: [
      { type_label: "Bot Template", type_value: "bot" },
      { type_label: "Skill", type_value: "skill" },
    ],
  },

  // ========== CONTROL - COMPARISON SITES ==========

  {
    rank: 19,
    category: "Control",
    name: "G2 AI Software Category",
    slug: "g2-ai-category",
    url: "https://www.g2.com/categories/ai",
    role: "Control Comparison Site",
    target_category: "AI and machine learning software comparison",
    listing_model: "Software review aggregator",
    primary_objects: [
      { type_label: "Software Product", type_value: "product" },
      {
        type_label: "Review Rating",
        type_value: "review",
        filterable: false,
      },
    ],
    taxonomy_structure: {
      type: "nested_categories",
      categories: [
        "AI Large Language Models",
        "AI Coding Assistants",
        "Chatbots",
        "AI Video Generation",
      ],
    },
    facets: [
      { label: "Pricing", type: "checkbox" },
      { label: "Deployment", type: "checkbox" },
      { label: "Estimated Users", type: "range" },
      { label: "G2 Score", type: "range" },
    ],
    card_fields: [
      { name: "product_name", type: "text", always_present: true },
      { name: "g2_score", type: "decimal_out_of_5", always_present: true },
      { name: "review_count", type: "integer", always_present: true },
      { name: "pricing", type: "text", always_present: false },
      { name: "category_fit", type: "text", always_present: true },
    ],
    detail_sections: [
      "overview",
      "reviews",
      "pricing",
      "pros_cons",
      "alternatives",
      "qa",
    ],
    trust_signals: [
      "g2_score",
      "review_count",
      "user_satisfaction_rating",
      "most_reviewed_badge",
      "recent_review_date",
    ],
    commerce_model: {
      pricing_display: "comparison_table",
      contact_sales: "for_enterprise",
      purchasing: "vendor_direct_not_platform",
    },
  },

  {
    rank: 20,
    category: "Control",
    name: "Capterra AI Category",
    slug: "capterra-ai-category",
    url: "https://www.capterra.com/categories/ai",
    role: "Control Comparison Site",
    target_category: "AI software reviews and comparisons",
    listing_model: "Software review aggregator (similar to G2)",
    primary_objects: [
      { type_label: "Software", type_value: "software" },
      { type_label: "Review", type_value: "review" },
    ],
  },
];

module.exports = { marketplaceConfigs };
