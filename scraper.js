#!/usr/bin/env node
/**
 * Marketplace Schema Reverse Engineering
 * Crawls 19 marketplaces and extracts structured schema data
 */

const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const SEARCH_QUERIES = [
  "customer service agent",
  "invoice processing",
  "zbrqx",
];

const SITES = [
  {
    slug: "google-cloud-marketplace",
    name: "Google Cloud Marketplace",
    url: "https://console.cloud.google.com/marketplace",
    category_path: "?q=ai",
    notes: "BASELINE",
  },
  {
    slug: "microsoft-marketplace",
    name: "Microsoft Marketplace",
    url: "https://marketplace.microsoft.com",
    category_path: "?category=ai-apps-and-agents",
    notes: "AI apps and agents",
  },
  {
    slug: "aws-marketplace",
    name: "AWS Marketplace",
    url: "https://aws.amazon.com/marketplace",
    category_path: "?category=ai",
    notes: "AI Agents and Tools",
  },
  {
    slug: "salesforce-agentforce",
    name: "Salesforce Agentforce AgentExchange",
    url: "https://www.salesforce.com/agentforce/agentexchange/",
    notes: "ISV/platform partner",
  },
  {
    slug: "servicenow-store",
    name: "ServiceNow Store",
    url: "https://store.servicenow.com",
    category_path: "/store/ai-marketplace",
    notes: "AI Marketplace",
  },
  {
    slug: "databricks-marketplace",
    name: "Databricks Marketplace",
    url: "https://marketplace.databricks.com",
    notes: "ISV/platform partner",
  },
  {
    slug: "snowflake-marketplace",
    name: "Snowflake Marketplace",
    url: "https://app.snowflake.com/marketplace",
    notes: "ISV/platform partner",
  },
  {
    slug: "sap-store",
    name: "SAP Store",
    url: "https://store.sap.com",
    notes: "ISV/platform partner",
  },
  {
    slug: "atlassian-marketplace",
    name: "Atlassian Marketplace",
    url: "https://marketplace.atlassian.com",
    category_path: "?category=ai",
    notes: "Rovo agents",
  },
  {
    slug: "hubspot-app-marketplace",
    name: "HubSpot App Marketplace",
    url: "https://app.hubspot.com/ecosystem/marketplace",
    notes: "HubSpot apps and integrations",
  },
  {
    slug: "n8n-workflows",
    name: "n8n Workflows",
    url: "https://n8n.io/workflows",
    notes: "Startup/smaller",
  },
  {
    slug: "zapier-templates",
    name: "Zapier Templates",
    url: "https://zapier.com/apps/templates",
    notes: "Startup/smaller",
  },
  {
    slug: "make-templates",
    name: "Make Templates",
    url: "https://www.make.com/en/integrations",
    notes: "Startup/smaller",
  },
  {
    slug: "lindy-ai",
    name: "Lindy AI",
    url: "https://lindy.ai/templates",
    notes: "Startup/smaller",
  },
  {
    slug: "relevance-ai",
    name: "Relevance AI",
    url: "https://www.relevance.ai/marketplace",
    notes: "Startup/smaller",
  },
  {
    slug: "kore-marketplace",
    name: "Kore.ai Marketplace",
    url: "https://marketplace.kore.ai",
    notes: "Startup/smaller",
  },
  {
    slug: "g2-ai-category",
    name: "G2 AI Software Category",
    url: "https://www.g2.com/categories/ai",
    notes: "Control - software comparison",
  },
  {
    slug: "capterra-ai-category",
    name: "Capterra AI Category",
    url: "https://www.capterra.com/categories/ai",
    notes: "Control - software comparison",
  },
];

// Data structures for extracted schema
const schema = {
  object_types: [],
  taxonomy: {
    categories: [],
    depth: 0,
    multi_node_listings: false,
  },
  facets: [],
  card_schema: [],
  detail_schema: [],
  trust_signals: [],
  commerce_model: {},
  cta_ladder: [],
  search_behavior: {},
  evidence_fields: [],
  gaps_and_notes: [],
  blocked: [],
};

async function extractDOMStructure(page) {
  /**
   * Extract visible schema elements from the current page
   * Returns structured representation of marketplace schema
   */
  return await page.evaluate(() => {
    const data = {
      object_types: [],
      categories: [],
      facets: [],
      cards: [],
      detail_page: {},
      ctas: [],
      trust_signals: [],
    };

    // Extract object type labels (e.g., "Agent", "App", "Connector")
    const typeLabels = document.querySelectorAll(
      "[data-testid*='type'], .type-label, .object-type, .badge"
    );
    typeLabels.forEach((el) => {
      if (el.textContent && el.textContent.length < 50) {
        data.object_types.push({
          label: el.textContent.trim(),
          visual_distinction: el.className,
        });
      }
    });

    // Extract category/taxonomy elements
    const catElements = document.querySelectorAll(
      ".category, .breadcrumb, nav a, .menu-item"
    );
    catElements.forEach((el) => {
      if (el.textContent && el.textContent.length < 100 && el.href) {
        data.categories.push({
          label: el.textContent.trim(),
          href: el.href,
        });
      }
    });

    // Extract filter/facet controls
    const filterElements = document.querySelectorAll(
      ".filter, .facet, .sidebar .item, aside label"
    );
    filterElements.forEach((el) => {
      data.facets.push({
        label: el.textContent.trim(),
        type: el.querySelector("input")?.type || "unknown",
        checked: el.querySelector("input")?.checked || false,
      });
    });

    // Extract card schema from results grid
    const cardElements = document.querySelectorAll(
      "[data-testid*='card'], .result-card, .listing-card, article"
    );
    if (cardElements.length > 0) {
      const firstCard = cardElements[0];
      const fields = {
        title: firstCard.querySelector("h2, h3, .title")?.textContent,
        description: firstCard.querySelector(
          ".description, p, .snippet"
        )?.textContent,
        rating: firstCard.querySelector(".rating, .stars")?.textContent,
        price: firstCard.querySelector(".price")?.textContent,
        image: firstCard.querySelector("img")?.src,
      };
      data.cards.push(fields);
    }

    // Extract detail page if on one
    if (document.querySelector("h1")) {
      data.detail_page = {
        title: document.querySelector("h1")?.textContent,
        sections: Array.from(document.querySelectorAll("h2, h3")).map(
          (h) => h.textContent
        ),
      };
    }

    // Extract CTAs
    const ctaElements = document.querySelectorAll(
      "button, a.cta, [role='button']"
    );
    ctaElements.forEach((el) => {
      const text = el.textContent.trim();
      if (
        text &&
        text.length < 50 &&
        (text.includes("nstall") ||
          text.includes("dd") ||
          text.includes("ry") ||
          text.includes("et"))
      ) {
        data.ctas.push({
          text: text,
          type: el.tagName,
          class: el.className,
        });
      }
    });

    // Extract trust signals (reviews, ratings, security badges, etc.)
    const trustElements = document.querySelectorAll(
      ".review, .rating, .badge, .certification, .verified"
    );
    trustElements.forEach((el) => {
      const text = el.textContent.trim();
      if (text.length < 100) {
        data.trust_signals.push(text);
      }
    });

    return data;
  });
}

async function crawlSite(browser, siteConfig, maxPages = 40) {
  const context = await browser.createBrowserContext();
  const page = await context.newPage();
  page.setDefaultTimeout(10000);

  const collected = {
    ...schema,
    site: siteConfig.slug,
    url: siteConfig.url,
    pages_crawled: [],
  };

  try {
    console.log(`\n🔍 Crawling ${siteConfig.name}...`);

    // 1. HOME PAGE
    console.log(`  → Home page`);
    try {
      await page.goto(siteConfig.url, { waitUntil: "load", timeout: 15000 });
      const homeData = await extractDOMStructure(page);
      collected.pages_crawled.push({
        url: page.url(),
        type: "home",
        extracted_fields: homeData,
      });
    } catch (e) {
      collected.blocked.push({
        url: siteConfig.url,
        reason: e.message,
        type: "home",
      });
    }

    // 2. CATEGORY/BROWSE PAGES
    if (siteConfig.category_path) {
      const categoryUrl = siteConfig.url + siteConfig.category_path;
      console.log(`  → Category page: ${categoryUrl}`);
      try {
        await page.goto(categoryUrl, { waitUntil: "load", timeout: 15000 });
        await page.waitForTimeout(2000); // Let JS render
        const catData = await extractDOMStructure(page);
        collected.pages_crawled.push({
          url: page.url(),
          type: "category",
          extracted_fields: catData,
        });
      } catch (e) {
        collected.blocked.push({
          url: categoryUrl,
          reason: e.message,
          type: "category",
        });
      }
    }

    // 3. SEARCH RESULTS (for each query)
    for (const query of SEARCH_QUERIES) {
      console.log(`  → Search: "${query}"`);
      try {
        const searchUrl = `${siteConfig.url}?q=${encodeURIComponent(query)}`;
        await page.goto(searchUrl, { waitUntil: "load", timeout: 15000 });
        await page.waitForTimeout(2000);

        const searchData = await extractDOMStructure(page);
        const resultCount = await page.evaluate(() => {
          const text = document.body.innerText;
          const match = text.match(/(\d+)\s*(results?|matches?|found)/i);
          return match ? match[1] : "unknown";
        });

        collected.search_behavior[query] = {
          result_count: resultCount,
          page_url: page.url(),
          extracted_fields: searchData,
          zero_result_handling: resultCount === "0" ? "detected" : "n/a",
        };

        collected.pages_crawled.push({
          url: page.url(),
          type: "search",
          query: query,
          result_count: resultCount,
          extracted_fields: searchData,
        });
      } catch (e) {
        collected.blocked.push({
          url: `${siteConfig.url}?q=${query}`,
          reason: e.message,
          type: "search",
          query: query,
        });
      }
    }

    // 4. LISTING DETAIL PAGES (collect links from results)
    console.log(`  → Extracting listing links...`);
    try {
      const links = await page.evaluate(() => {
        return Array.from(document.querySelectorAll("a"))
          .filter((a) => a.href && a.href.length > 0)
          .slice(0, 10)
          .map((a) => ({ href: a.href, text: a.textContent.trim() }));
      });

      for (let i = 0; i < Math.min(links.length, 5); i++) {
        const link = links[i];
        console.log(`    → Listing ${i + 1}: ${link.text}`);
        try {
          await page.goto(link.href, { waitUntil: "load", timeout: 15000 });
          await page.waitForTimeout(1500);

          const detailData = await extractDOMStructure(page);
          collected.pages_crawled.push({
            url: page.url(),
            type: "listing_detail",
            title: link.text,
            extracted_fields: detailData,
          });
        } catch (e) {
          collected.blocked.push({
            url: link.href,
            reason: e.message,
            type: "listing_detail",
          });
        }

        if (collected.pages_crawled.length >= maxPages) break;
      }
    } catch (e) {
      console.log(`    ⚠ Could not extract listing links: ${e.message}`);
    }

    console.log(
      `  ✅ Crawled ${collected.pages_crawled.length} pages (max: ${maxPages})`
    );
  } finally {
    await context.close();
  }

  return collected;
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

  console.log(`📊 Starting marketplace schema reverse engineering...`);
  console.log(
    `📂 Output directory: ${outputDir}\n`
  );

  // Process sites in order (GCP baseline first)
  const gcpSite = SITES.find((s) => s.slug === "google-cloud-marketplace");
  const otherSites = SITES.filter((s) => s.slug !== "google-cloud-marketplace");

  const allSites = gcpSite ? [gcpSite, ...otherSites] : SITES;

  for (const site of allSites) {
    try {
      const siteData = await crawlSite(browser, site, 40);
      const outputFile = path.join(outputDir, `${site.slug}.json`);
      fs.writeFileSync(outputFile, JSON.stringify(siteData, null, 2));
      console.log(`💾 Saved: ${outputFile}\n`);
    } catch (error) {
      console.error(`❌ Error crawling ${site.slug}: ${error.message}`);
    }
  }

  await browser.close();
  console.log(`\n✨ Done! JSON files ready for analysis in ${outputDir}`);
}

main().catch(console.error);
