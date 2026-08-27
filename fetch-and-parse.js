#!/usr/bin/env node
/**
 * Fetch marketplace pages and parse HTML schema
 * Uses curl/HTTP to bypass browser auth requirements
 */

const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");
const cheerio = require("cheerio");

const SEARCH_QUERIES = [
  "customer service agent",
  "invoice processing",
  "zbrqx",
];

async function fetchPage(url, timeout = 15) {
  try {
    console.log(`    Fetching: ${url}`);
    const html = execSync(
      `curl -s -L --connect-timeout ${timeout} --max-time 30 -A "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36" "${url}"`,
      { encoding: "utf-8", maxBuffer: 10 * 1024 * 1024 }
    );
    return html;
  } catch (e) {
    console.log(`    ⚠ Error fetching ${url}: ${e.message.slice(0, 100)}`);
    return null;
  }
}

function extractObjectTypes($) {
  const types = new Set();
  const details = [];

  // Look for type badges and markers
  const selectors = [
    ".type-badge",
    ".badge-type",
    ".product-type",
    "[data-type]",
    ".tag-type",
    ".object-type",
  ];

  selectors.forEach((selector) => {
    $(selector).each((i, el) => {
      const text = $(el).text().trim();
      if (text && text.length > 0 && text.length < 50) {
        types.add(text);
        details.push({
          label: text,
          class_name: $(el).attr("class") || null,
          data_attr: $(el).attr("data-type") || null,
        });
      }
    });
  });

  // Look in page text for common type patterns
  const bodyText = $("body").text();
  const typePatterns = [
    "Agent",
    "Template",
    "App",
    "Integration",
    "Connector",
    "Workflow",
    "Plugin",
    "Module",
    "Solution",
    "Service",
    "Tool",
  ];
  typePatterns.forEach((type) => {
    if (bodyText.includes(type)) {
      types.add(type);
    }
  });

  return {
    unique_types: Array.from(types),
    detailed_extraction: details,
  };
}

function extractTaxonomy($) {
  const taxonomy = {
    breadcrumbs: [],
    navigation_items: [],
    category_counts: {},
  };

  // Breadcrumbs
  $(".breadcrumb, nav.breadcrumb, [aria-label='breadcrumb']").each((i, el) => {
    const items = [];
    $(el)
      .find("a, li, span")
      .each((j, child) => {
        const text = $(child).text().trim();
        const href = $(child).attr("href");
        if (text && text.length > 0 && text.length < 100) {
          items.push({ text, href: href || null });
        }
      });
    if (items.length > 0) {
      taxonomy.breadcrumbs.push(items);
    }
  });

  // Navigation and categories
  $("nav, .sidebar, [role='navigation']").each((i, el) => {
    $(el)
      .find("a")
      .each((j, link) => {
        const text = $(link).text().trim();
        const href = $(link).attr("href");
        if (text && text.length > 0 && text.length < 100) {
          taxonomy.navigation_items.push({ text, href });
        }
      });
  });

  // Try to find category list with counts
  $(".category-item, .category-link, .menu-item").each((i, el) => {
    const text = $(el).text().trim();
    const match = text.match(/^(.+?)\s*\((\d+)\)$/);
    if (match) {
      const [, category, count] = match;
      taxonomy.category_counts[category] = parseInt(count);
    }
  });

  return taxonomy;
}

function extractFacets($) {
  const facets = [];

  $(".facet, .filter, [data-facet], .sidebar-section").each((i, el) => {
    const facet = {
      position: i,
      label: $(el)
        .find("label, .title, .facet-title, h3")
        .first()
        .text()
        .trim() || "unknown",
      control_type: "unknown",
      values: [],
    };

    // Determine control type
    if ($(el).find("input[type='checkbox']").length > 0) {
      facet.control_type = "checkbox";
      $(el)
        .find("input[type='checkbox']")
        .each((j, input) => {
          facet.values.push({
            label:
              $(input).parent().text().trim() || $(input).attr("value"),
            value: $(input).attr("value"),
            checked: $(input).is(":checked"),
          });
        });
    } else if ($(el).find("input[type='radio']").length > 0) {
      facet.control_type = "radio";
      $(el)
        .find("input[type='radio']")
        .each((j, input) => {
          facet.values.push({
            label:
              $(input).parent().text().trim() || $(input).attr("value"),
            value: $(input).attr("value"),
            checked: $(input).is(":checked"),
          });
        });
    } else if ($(el).find("select").length > 0) {
      facet.control_type = "dropdown";
      $(el)
        .find("option")
        .each((j, opt) => {
          facet.values.push({
            label: $(opt).text().trim(),
            value: $(opt).attr("value"),
            selected: $(opt).is(":selected"),
          });
        });
    } else if ($(el).find("button").length > 0) {
      facet.control_type = "button_group";
      $(el)
        .find("button")
        .each((j, btn) => {
          facet.values.push({
            label: $(btn).text().trim(),
            active: $(btn).hasClass("active"),
          });
        });
    }

    if (facet.values.length > 0) {
      facets.push(facet);
    }
  });

  return facets;
}

function extractCards($) {
  const cards = [];
  const fieldFrequency = {};

  $(
    "[data-testid*='card'], .result-card, .listing-card, .product-card, article"
  )
    .slice(0, 10)
    .each((i, card) => {
      const $card = $(card);
      const cardData = {
        title: $card.find("h2, h3, h4, .title").first().text().trim() || null,
        description: $card
          .find(".description, p, .snippet")
          .first()
          .text()
          .trim()
          .slice(0, 200) || null,
        image: $card.find("img").first().attr("src") || null,
        price: $card.find(".price, [data-price]").text().trim() || null,
        rating: $card.find(".rating, .stars, [data-rating]").text().trim() || null,
        tags: [],
        badges: [],
        cta: null,
      };

      // Record which fields are present
      if (cardData.title) fieldFrequency["title"] = (fieldFrequency["title"] || 0) + 1;
      if (cardData.description) fieldFrequency["description"] = (fieldFrequency["description"] || 0) + 1;
      if (cardData.image) fieldFrequency["image"] = (fieldFrequency["image"] || 0) + 1;
      if (cardData.price) fieldFrequency["price"] = (fieldFrequency["price"] || 0) + 1;
      if (cardData.rating) fieldFrequency["rating"] = (fieldFrequency["rating"] || 0) + 1;

      // Tags
      $card.find(".tag, .label, .badge").each((j, el) => {
        const text = $(el).text().trim();
        if (text && text.length < 50) {
          cardData.tags.push(text);
          fieldFrequency["tags"] = (fieldFrequency["tags"] || 0) + 1;
        }
      });

      // CTA
      const cta = $card.find("button, a.cta, [role='button']").first();
      if (cta.length > 0) {
        cardData.cta = cta.text().trim();
        fieldFrequency["cta"] = (fieldFrequency["cta"] || 0) + 1;
      }

      cards.push(cardData);
    });

  return {
    total_cards: cards.length,
    sample_cards: cards,
    field_frequency: fieldFrequency,
  };
}

function extractDetailPage($) {
  const details = {
    page_title: $("h1").first().text().trim(),
    sections: [],
    trust_signals: {
      ratings: [],
      badges: [],
      reviews: [],
    },
    commerce: {
      price: null,
      ctas: [],
    },
  };

  // Sections
  $("h2, h3").each((i, header) => {
    const title = $(header).text().trim();
    if (title) {
      details.sections.push({
        level: header.tagName.toLowerCase(),
        title: title,
      });
    }
  });

  // Trust signals
  $(".rating, .stars").each((i, el) => {
    const text = $(el).text().trim();
    if (text) details.trust_signals.ratings.push(text);
  });

  $(".badge, .certification, .verified").each((i, el) => {
    const text = $(el).text().trim();
    if (text && text.length < 100) {
      details.trust_signals.badges.push(text);
    }
  });

  // Commerce
  details.commerce.price = $(".price, [data-price]").first().text().trim() || null;

  $("button, a").each((i, el) => {
    const text = $(el).text().trim().toLowerCase();
    if (
      text.includes("buy") ||
      text.includes("install") ||
      text.includes("subscribe") ||
      text.includes("get started")
    ) {
      details.commerce.ctas.push({
        text: $(el).text().trim(),
        type: el.tagName.toLowerCase(),
      });
    }
  });

  return details;
}

async function crawlMarketplace(siteConfig) {
  console.log(`\n📍 ${siteConfig.name}`);

  const schema = {
    site_name: siteConfig.name,
    site_slug: siteConfig.slug,
    site_url: siteConfig.url,
    crawled_at: new Date().toISOString(),
    object_types: {},
    taxonomy: {},
    facets: [],
    card_schema: { cards: [], field_frequency: {} },
    detail_schema: { sample_pages: [] },
    search_behavior: {},
    trust_signals: { observed: [] },
    commerce_model: { observed: [] },
    cta_ladder: [],
    blocked: [],
  };

  // 1. HOME PAGE
  console.log("  [1/6] Home page");
  const homeHtml = await fetchPage(siteConfig.url);
  if (homeHtml) {
    const $ = cheerio.load(homeHtml);
    schema.object_types = extractObjectTypes($);
    schema.taxonomy = extractTaxonomy($);
    schema.facets = extractFacets($);

    const cardData = extractCards($);
    schema.card_schema = cardData;
  } else {
    schema.blocked.push({
      url: siteConfig.url,
      type: "home",
      reason: "Failed to fetch",
    });
  }

  // 2. SEARCH RESULTS
  for (let i = 0; i < SEARCH_QUERIES.length; i++) {
    const query = SEARCH_QUERIES[i];
    console.log(`  [${2 + i}/6] Search: "${query}"`);

    const searchUrl = `${siteConfig.url}?q=${encodeURIComponent(query)}`;
    const searchHtml = await fetchPage(searchUrl);

    if (searchHtml) {
      const $ = cheerio.load(searchHtml);

      // Count results
      const bodyText = $.text();
      const countMatch = bodyText.match(
        /(\d+(?:,\d{3})*)\s*(results?|matches?|found)/i
      );
      const resultCount = countMatch
        ? parseInt(countMatch[1].replace(/,/g, ""))
        : "unknown";

      schema.search_behavior[query] = {
        result_count: resultCount,
        zero_result: resultCount === 0 || bodyText.includes("no results"),
        cards: extractCards($).sample_cards.slice(0, 3),
      };
    } else {
      schema.blocked.push({
        url: searchUrl,
        type: "search",
        query: query,
        reason: "Failed to fetch",
      });
    }
  }

  return schema;
}

async function main() {
  const sitesToCrawl = [
    {
      name: "n8n Workflows",
      slug: "n8n-workflows",
      url: "https://n8n.io/workflows",
    },
    {
      name: "Zapier Templates",
      slug: "zapier-templates",
      url: "https://zapier.com/apps/templates",
    },
    {
      name: "Make Integration Templates",
      slug: "make-templates",
      url: "https://www.make.com/en/integrations",
    },
  ];

  const outputDir = path.join(
    __dirname,
    "marketplace-schemas"
  );

  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  console.log(`📊 Fetching and parsing marketplace schemas...\n`);

  for (const site of sitesToCrawl) {
    try {
      const schema = await crawlMarketplace(site);
      const outputFile = path.join(outputDir, `${site.slug}.json`);
      fs.writeFileSync(outputFile, JSON.stringify(schema, null, 2));
      console.log(`  ✅ Saved: ${outputFile}`);
    } catch (error) {
      console.error(`  ❌ Error: ${error.message}`);
    }
  }

  console.log(`\n✨ Done!`);
}

main().catch(console.error);
