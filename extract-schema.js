#!/usr/bin/env node
/**
 * Advanced Marketplace Schema Extractor
 * Systematically extracts all required schema elements per the spec
 */

const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const SEARCH_QUERIES = [
  "customer service agent",
  "invoice processing",
  "zbrqx",
];

async function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

class MarketplaceSchemaExtractor {
  constructor(siteConfig) {
    this.site = siteConfig;
    this.schema = {
      site_name: siteConfig.name,
      site_slug: siteConfig.slug,
      site_url: siteConfig.url,
      crawled_at: new Date().toISOString(),
      object_types: [],
      taxonomy: {
        root_categories: [],
        category_tree: [],
        depth: 0,
        multi_node_listings: false,
      },
      facets: [],
      card_schema: {
        fields: [],
        observed_on_pages: [],
      },
      detail_schema: {
        sections: [],
        all_fields: [],
      },
      trust_signals: [],
      commerce_model: {
        pricing_display: null,
        purchase_paths: [],
        primary_cta: null,
      },
      cta_ladder: [],
      search_behavior: {},
      evidence_fields: [],
      gaps_and_notes: [],
      blocked: [],
      pages_visited: [],
    };
  }

  async extractObjectTypes(page) {
    /**
     * Identify and extract object type labels
     * Look for: badges, type indicators, labels that differentiate listing kinds
     */
    return await page.evaluate(() => {
      const types = new Set();
      const details = [];

      // Strategy 1: Look for elements with type/badge/category text
      const selectors = [
        ".type-badge",
        ".object-type",
        "[data-type]",
        "[data-product-type]",
        ".badge-type",
        "span.type",
        ".chip",
        ".tag",
        "[role='img'][aria-label*='type' i]",
      ];

      selectors.forEach((selector) => {
        document.querySelectorAll(selector).forEach((el) => {
          const text = el.textContent?.trim();
          if (text && text.length > 0 && text.length < 50) {
            types.add(text);
            details.push({
              label: text,
              selector: selector,
              class_names: el.className,
              parent_tag: el.parentElement?.tagName,
            });
          }
        });
      });

      // Strategy 2: Common text patterns in marketing copy
      const bodyText = document.body.innerText;
      const patterns = [
        /\b(Agent|Service|Template|App|Integration|Connector|Workflow|Plugin|Module|Solution|Pack|Bundle)\b/g,
      ];

      patterns.forEach((pattern) => {
        const matches = bodyText.match(pattern);
        if (matches) {
          matches.forEach((m) => types.add(m));
        }
      });

      return {
        unique_types: Array.from(types),
        detailed_extraction: details,
      };
    });
  }

  async extractTaxonomy(page) {
    /**
     * Extract the full category tree/taxonomy
     * Capture: hierarchy depth, node labels, listing counts
     */
    return await page.evaluate(() => {
      const taxonomy = {
        breadcrumbs: [],
        category_lists: [],
        filters: [],
        navigation: [],
      };

      // Breadcrumbs
      const breadcrumbs = document.querySelectorAll(
        ".breadcrumb, nav.breadcrumb, [aria-label='breadcrumb']"
      );
      breadcrumbs.forEach((bc) => {
        const items = Array.from(bc.querySelectorAll("a, li, span"))
          .map((el) => ({
            text: el.textContent?.trim(),
            href: el.href || null,
          }))
          .filter((item) => item.text && item.text.length > 0);
        if (items.length > 0) {
          taxonomy.breadcrumbs.push(items);
        }
      });

      // Category lists (typically in sidebars, nav, or dedicated sections)
      const categorySelectors = [
        ".categories",
        ".category-list",
        "[data-testid*='category']",
        ".sidebar-nav",
        "nav",
        ".menu",
      ];

      categorySelectors.forEach((selector) => {
        document.querySelectorAll(selector).forEach((el) => {
          const items = Array.from(el.querySelectorAll("a, li"))
            .map((child) => ({
              text: child.textContent?.trim(),
              href: child.href || null,
              class: child.className,
            }))
            .filter((item) => item.text && item.text.length > 0 && item.text.length < 100);

          if (items.length > 0) {
            taxonomy.category_lists.push({
              selector: selector,
              items: items,
              depth: el.querySelectorAll("li li").length > 0 ? "nested" : "flat",
            });
          }
        });
      });

      return taxonomy;
    });
  }

  async extractFacets(page) {
    /**
     * Extract all filter/facet controls
     * Capture: label, control type (checkbox, dropdown, radio, range), values,
     * collapsed/expanded state, position in sidebar
     */
    return await page.evaluate(() => {
      const facets = [];
      const facetElements = document.querySelectorAll(
        ".facet, .filter, [data-testid*='filter'], .sidebar-section, aside .item"
      );

      facetElements.forEach((facetEl, index) => {
        const facet = {
          position: index,
          label: facetEl.querySelector("label, .title, h3")?.textContent?.trim() || "unknown",
          control_type: "unknown",
          values: [],
          collapsed: false,
          description: null,
        };

        // Determine control type
        if (facetEl.querySelector("input[type='checkbox']")) {
          facet.control_type = "checkbox";
          facet.values = Array.from(
            facetEl.querySelectorAll("input[type='checkbox']")
          ).map((input) => ({
            label: input.parentElement?.textContent?.trim() || input.value,
            value: input.value,
            checked: input.checked,
          }));
        } else if (facetEl.querySelector("input[type='radio']")) {
          facet.control_type = "radio";
          facet.values = Array.from(
            facetEl.querySelectorAll("input[type='radio']")
          ).map((input) => ({
            label: input.parentElement?.textContent?.trim() || input.value,
            value: input.value,
            checked: input.checked,
          }));
        } else if (facetEl.querySelector("select")) {
          facet.control_type = "dropdown";
          facet.values = Array.from(
            facetEl.querySelectorAll("option")
          ).map((opt) => ({
            label: opt.textContent,
            value: opt.value,
            selected: opt.selected,
          }));
        } else if (facetEl.querySelector("input[type='range']")) {
          facet.control_type = "range";
        } else if (facetEl.querySelector("button")) {
          facet.control_type = "button_group";
          facet.values = Array.from(
            facetEl.querySelectorAll("button")
          ).map((btn) => ({
            label: btn.textContent?.trim(),
            active: btn.classList.contains("active"),
          }));
        }

        facets.push(facet);
      });

      return facets;
    });
  }

  async extractCardSchema(page) {
    /**
     * Extract the schema of listing cards in results grid
     * Capture: all visible fields, data types, visibility rules
     */
    return await page.evaluate(() => {
      const cards = document.querySelectorAll(
        "[data-testid*='card'], .result-card, .listing-card, .product-card, article[data-]"
      );

      if (cards.length === 0) {
        return { count: 0, sample_cards: [] };
      }

      const sampleCards = [];
      const fieldFrequency = {};

      Array.from(cards)
        .slice(0, 10)
        .forEach((card) => {
          const cardData = {
            title: null,
            description: null,
            image: null,
            price: null,
            rating: null,
            install_count: null,
            tags: [],
            badges: [],
            cta: null,
            links: [],
            all_text_content: card.innerText?.trim().slice(0, 500),
          };

          // Title
          const titleEl = card.querySelector(
            "h2, h3, h4, [data-testid*='title']"
          );
          if (titleEl) {
            cardData.title = titleEl.textContent?.trim();
            fieldFrequency["title"] = (fieldFrequency["title"] || 0) + 1;
          }

          // Description
          const descEl = card.querySelector(
            ".description, p, [data-testid*='description']"
          );
          if (descEl) {
            cardData.description = descEl.textContent?.trim().slice(0, 200);
            fieldFrequency["description"] = (fieldFrequency["description"] || 0) + 1;
          }

          // Image
          const imgEl = card.querySelector("img");
          if (imgEl) {
            cardData.image = imgEl.src;
            fieldFrequency["image"] = (fieldFrequency["image"] || 0) + 1;
          }

          // Price
          const priceEl = card.querySelector(".price, [data-price]");
          if (priceEl) {
            cardData.price = priceEl.textContent?.trim();
            fieldFrequency["price"] = (fieldFrequency["price"] || 0) + 1;
          }

          // Rating
          const ratingEl = card.querySelector(
            ".rating, .stars, [data-rating], [aria-label*='star']"
          );
          if (ratingEl) {
            cardData.rating = ratingEl.textContent?.trim();
            fieldFrequency["rating"] = (fieldFrequency["rating"] || 0) + 1;
          }

          // Install/Usage count
          const installEl = card.querySelector(
            "[data-testid*='install'], .install-count, .usage"
          );
          if (installEl) {
            cardData.install_count = installEl.textContent?.trim();
            fieldFrequency["install_count"] = (fieldFrequency["install_count"] || 0) + 1;
          }

          // Tags/Labels
          card.querySelectorAll(".tag, .label, .badge").forEach((tag) => {
            const text = tag.textContent?.trim();
            if (text && text.length < 50) {
              cardData.tags.push(text);
              fieldFrequency["tags"] = (fieldFrequency["tags"] || 0) + 1;
            }
          });

          // Badges
          card.querySelectorAll(".badge, [data-badge]").forEach((badge) => {
            const text = badge.textContent?.trim() || badge.alt;
            if (text) {
              cardData.badges.push(text);
              fieldFrequency["badges"] = (fieldFrequency["badges"] || 0) + 1;
            }
          });

          // CTA Button
          const ctaEl = card.querySelector(
            "button, a.cta, [role='button'][data-testid*='action']"
          );
          if (ctaEl) {
            cardData.cta = ctaEl.textContent?.trim();
            fieldFrequency["cta"] = (fieldFrequency["cta"] || 0) + 1;
          }

          // Links
          card.querySelectorAll("a").forEach((link) => {
            const href = link.href;
            const text = link.textContent?.trim();
            if (href && text && text.length < 100 && text.length > 0) {
              cardData.links.push({ text, href });
            }
          });

          sampleCards.push(cardData);
        });

      return {
        total_cards_on_page: cards.length,
        sample_cards: sampleCards,
        field_frequency: fieldFrequency,
      };
    });
  }

  async extractDetailPageSchema(page) {
    /**
     * Extract the full schema of a detail/product page
     * Capture: sections, fields, classification (free text, structured, system-derived)
     */
    return await page.evaluate(() => {
      const details = {
        page_title: document.querySelector("h1")?.textContent?.trim(),
        sections: [],
        all_fields: [],
        raw_sections_text: {},
      };

      // Get all major sections (h2, h3, main sections)
      const sectionHeaders = document.querySelectorAll(
        "h2, h3, [data-testid*='section-title'], main > div > h2"
      );

      sectionHeaders.forEach((header) => {
        const section = {
          title: header.textContent?.trim(),
          level: header.tagName.toLowerCase(),
          fields: [],
        };

        // Get content between this header and the next header or end
        let current = header.nextElementSibling;
        const content = [];

        while (
          current &&
          !current.matches("h2, h3, [data-testid*='section-title']")
        ) {
          if (
            current.tagName.match(/^(P|UL|OL|DIV|TABLE)$/i) &&
            current.textContent?.trim()
          ) {
            const text = current.textContent?.trim();
            content.push(text);

            // Try to identify fields within the content
            if (current.tagName === "DIV" || current.tagName === "SECTION") {
              current.querySelectorAll("span, p, li, td").forEach((el) => {
                const text = el.textContent?.trim();
                if (text && text.length > 0 && text.length < 200) {
                  section.fields.push({
                    text: text,
                    type: el.tagName.toLowerCase(),
                    class: el.className,
                  });
                }
              });
            }
          }
          current = current.nextElementSibling;
        }

        section.raw_content = content.join("\n").slice(0, 500);
        details.sections.push(section);
        details.raw_sections_text[section.title] = section.raw_content;
      });

      // Also capture structured data/metadata
      const metadata = {};
      document.querySelectorAll("meta").forEach((meta) => {
        if (meta.name || meta.property) {
          metadata[meta.name || meta.property] = meta.content;
        }
      });
      details.metadata = metadata;

      return details;
    });
  }

  async extractTrustSignals(page) {
    /**
     * Extract elements that reduce buyer risk
     * Look for: reviews, ratings, install counts, badges, certifications, support terms
     */
    return await page.evaluate(() => {
      const signals = {
        ratings: [],
        reviews: [],
        badges: [],
        certifications: [],
        verification: [],
        install_counts: [],
        support_info: [],
        publisher_info: [],
        security_info: [],
      };

      // Ratings/Stars
      document.querySelectorAll(".rating, .stars, [data-rating]").forEach((el) => {
        signals.ratings.push({
          text: el.textContent?.trim(),
          class: el.className,
        });
      });

      // Reviews/Comments
      document.querySelectorAll(".review, .testimonial, [data-testid*='review']").forEach((el) => {
        const text = el.textContent?.trim();
        if (text && text.length < 300) {
          signals.reviews.push(text);
        }
      });

      // Badges/Certifications
      document.querySelectorAll(".badge, .certification, [data-badge], .verified").forEach((el) => {
        signals.badges.push({
          text: el.textContent?.trim(),
          title: el.title,
          alt: el.alt,
        });
      });

      // Verification indicators
      document.querySelectorAll("[aria-label*='verified'], .verified-badge, .verified-check").forEach((el) => {
        signals.verification.push(el.textContent?.trim());
      });

      // Install/Usage counts
      const pageText = document.body.innerText;
      const installMatch = pageText.match(
        /(\d+(?:,\d{3})*)\s*(installs?|deployed|used|downloads?|active)/i
      );
      if (installMatch) {
        signals.install_counts.push(installMatch[0]);
      }

      // Support/SLA info
      document.querySelectorAll(
        "[data-testid*='support'], .support-section, .sla"
      ).forEach((el) => {
        const text = el.textContent?.trim();
        if (text && text.length < 300) {
          signals.support_info.push(text);
        }
      });

      // Publisher tenure/info
      document.querySelectorAll(
        ".publisher-info, [data-testid*='publisher'], .vendor-info"
      ).forEach((el) => {
        const text = el.textContent?.trim();
        if (text && text.length < 200) {
          signals.publisher_info.push(text);
        }
      });

      // Security/Compliance
      document.querySelectorAll(
        ".security, .compliance, [data-testid*='security']"
      ).forEach((el) => {
        signals.security_info.push(el.textContent?.trim());
      });

      return signals;
    });
  }

  async extractCommerceModel(page) {
    /**
     * Extract pricing and purchase model
     * Look for: pricing display, purchase CTAs, private offer paths, freemium model
     */
    return await page.evaluate(() => {
      const model = {
        pricing_models: [],
        pricing_display: null,
        purchase_ctas: [],
        contact_sales_links: [],
        free_trial_offer: null,
        freemium: null,
      };

      // Pricing display
      const priceElements = document.querySelectorAll(
        ".price, [data-price], [data-testid*='price']"
      );
      priceElements.forEach((el) => {
        const text = el.textContent?.trim();
        if (text) {
          model.pricing_display = text;
        }
      });

      // Pricing/licensing info in text
      const pageText = document.body.innerText;
      if (pageText.match(/free|freemium/i)) {
        model.freemium = true;
      }
      if (pageText.match(/free trial/i)) {
        model.free_trial_offer = true;
      }

      // Contact sales / Private offer
      document.querySelectorAll("a, button").forEach((el) => {
        const text = el.textContent?.trim().toLowerCase();
        if (
          text &&
          (text.includes("contact sales") ||
            text.includes("request pricing") ||
            text.includes("request quote") ||
            text.includes("private offer"))
        ) {
          model.contact_sales_links.push({
            text: el.textContent?.trim(),
            href: el.href || null,
          });
        }

        // Purchase CTAs
        if (
          text &&
          (text.includes("buy") ||
            text.includes("subscribe") ||
            text.includes("purchase") ||
            text.includes("get started"))
        ) {
          model.purchase_ctas.push({
            text: el.textContent?.trim(),
            type: el.tagName,
            href: el.href || null,
          });
        }
      });

      return model;
    });
  }

  async extractCTALadder(page) {
    /**
     * Extract all CTAs ordered by commitment level
     * Lowest: View, Learn, Try
     * Medium: Request Demo, Contact Sales
     * Highest: Subscribe, Buy, Install
     */
    return await page.evaluate(() => {
      const ctas = [];

      document.querySelectorAll("a, button").forEach((el) => {
        const text = el.textContent?.trim();
        if (!text || text.length === 0 || text.length > 100) return;

        let commitment = "low";
        const href = el.href || null;
        const visible = el.offsetParent !== null;
        const prominent = el.offsetHeight > 30 || el.offsetWidth > 100;

        // Classify by commitment
        if (
          text.match(
            /view|read|learn|explore|discover|demo|browse|open/i
          )
        ) {
          commitment = "low";
        } else if (
          text.match(/try|request|contact|get started|sign up|demo/i)
        ) {
          commitment = "medium";
        } else if (
          text.match(/install|add|subscribe|buy|purchase|deploy/i)
        ) {
          commitment = "high";
        }

        ctas.push({
          text: text,
          commitment: commitment,
          href: href,
          visible: visible,
          prominent: prominent,
          type: el.tagName.toLowerCase(),
        });
      });

      // Remove duplicates and dedupe by text
      const seen = new Set();
      return ctas.filter((cta) => {
        if (seen.has(cta.text)) return false;
        seen.add(cta.text);
        return true;
      });
    });
  }

  async extractSearchBehavior(page, query) {
    /**
     * For a given search, extract:
     * - Result count
     * - Zero-result handling
     * - Suggested/scoped queries
     * - Natural language vs use-case search
     */
    return await page.evaluate((q) => {
      const behavior = {
        query: q,
        result_count: null,
        result_count_text: null,
        zero_result: false,
        zero_result_message: null,
        suggested_queries: [],
        search_type: "unknown",
        result_view_options: [],
      };

      // Try to find result count
      const text = document.body.innerText;
      const countMatch = text.match(
        /(\d+(?:,\d{3})*)\s*(results?|matches?|found|showing)/i
      );
      if (countMatch) {
        behavior.result_count = parseInt(countMatch[1].replace(/,/g, ""));
        behavior.result_count_text = countMatch[0];
      }

      // Check for zero results
      if (text.match(/no results?|not found|nothing matched|0 results/i)) {
        behavior.zero_result = true;
        const msgEl = document.querySelector(
          ".no-results, .empty-state, [data-testid*='empty']"
        );
        if (msgEl) {
          behavior.zero_result_message = msgEl.textContent?.trim();
        }
      }

      // Suggested queries (often shown for zero results or in sidebar)
      document.querySelectorAll(
        ".suggestion, [data-testid*='suggest'], .related-search"
      ).forEach((el) => {
        const text = el.textContent?.trim();
        if (text && text.length < 100) {
          behavior.suggested_queries.push(text);
        }
      });

      // View options (list, grid, etc.)
      document.querySelectorAll(".view-option, [data-testid*='view']").forEach((el) => {
        behavior.result_view_options.push({
          label: el.textContent?.trim(),
          active: el.classList.contains("active"),
        });
      });

      return behavior;
    }, query);
  }

  async crawl(browser) {
    const context = await browser.newContext();
    const page = await context.newPage();
    page.setDefaultTimeout(15000);
    page.setDefaultNavigationTimeout(15000);

    try {
      // 1. HOME PAGE
      console.log(`  [1/5] Home page...`);
      try {
        await page.goto(this.site.url, { waitUntil: "load" });
        await delay(1500);

        const homeData = {
          url: page.url(),
          type: "home",
          object_types: await this.extractObjectTypes(page),
          taxonomy: await this.extractTaxonomy(page),
          facets: await this.extractFacets(page),
          card_schema: await this.extractCardSchema(page),
          cta_ladder: await this.extractCTALadder(page),
        };

        this.schema.pages_visited.push(homeData);
        Object.assign(this.schema.object_types, homeData.object_types);
      } catch (e) {
        this.schema.blocked.push({
          url: this.site.url,
          type: "home",
          error: e.message,
        });
      }

      // 2. SEARCH RESULTS (for all 3 queries)
      for (let i = 0; i < SEARCH_QUERIES.length; i++) {
        const query = SEARCH_QUERIES[i];
        console.log(`  [${2 + i}/5] Search: "${query}"...`);

        try {
          const searchUrl = `${this.site.url}?q=${encodeURIComponent(query)}`;
          await page.goto(searchUrl, { waitUntil: "load" });
          await delay(1500);

          const searchData = await this.extractSearchBehavior(page, query);
          this.schema.search_behavior[query] = searchData;

          if (!searchData.zero_result) {
            const cardSchema = await this.extractCardSchema(page);
            this.schema.pages_visited.push({
              url: page.url(),
              type: "search",
              query: query,
              card_data: cardSchema,
            });
          }
        } catch (e) {
          this.schema.blocked.push({
            url: `${this.site.url}?q=${query}`,
            type: "search",
            query: query,
            error: e.message,
          });
        }
      }

      // 3. DETAIL PAGE (if we can find one from search results)
      console.log(`  [5/5] Detail pages...`);
      try {
        // Go back to first search
        await page.goto(`${this.site.url}?q=customer%20service%20agent`, {
          waitUntil: "load",
        });
        await delay(1500);

        // Find first result link
        const links = await page.evaluate(() => {
          return Array.from(document.querySelectorAll("a"))
            .filter((a) => a.href && a.offsetParent !== null)
            .slice(0, 5)
            .map((a) => ({ text: a.textContent?.trim(), href: a.href }));
        });

        for (let i = 0; i < Math.min(links.length, 3); i++) {
          const link = links[i];
          if (!link.href || link.href === this.site.url) continue;

          try {
            await page.goto(link.href, { waitUntil: "load" });
            await delay(1500);

            const detailData = {
              url: page.url(),
              type: "detail",
              title: link.text,
              detail_schema: await this.extractDetailPageSchema(page),
              trust_signals: await this.extractTrustSignals(page),
              commerce_model: await this.extractCommerceModel(page),
            };

            this.schema.pages_visited.push(detailData);
          } catch (e) {
            // Skip this detail page
          }
        }
      } catch (e) {
        console.log(`    ⚠ Could not extract detail pages: ${e.message}`);
      }

      await context.close();
      return this.schema;
    } catch (e) {
      await context.close();
      throw e;
    }
  }
}

async function main() {
  const browser = await chromium.launch({
    headless: true,
    executablePath: "/opt/pw-browsers/chromium",
  });

  const outputDir = path.join(
    __dirname,
    "marketplace-schemas"
  );
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  // For now, just test with Google Cloud Marketplace
  const testSite = {
    name: "Google Cloud Marketplace",
    slug: "google-cloud-marketplace",
    url: "https://console.cloud.google.com/marketplace",
  };

  console.log(`\n📊 Extracting: ${testSite.name}`);
  console.log(`🔗 URL: ${testSite.url}\n`);

  try {
    const extractor = new MarketplaceSchemaExtractor(testSite);
    const schema = await extractor.crawl(browser);

    const outputFile = path.join(outputDir, `${testSite.slug}.json`);
    fs.writeFileSync(outputFile, JSON.stringify(schema, null, 2));
    console.log(`\n✅ Saved: ${outputFile}`);
  } catch (error) {
    console.error(`\n❌ Error: ${error.message}`);
  }

  await browser.close();
}

main().catch(console.error);
