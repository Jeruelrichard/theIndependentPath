import Parser from "rss-parser";

const parser = new Parser({
  customFields: {
    item: ["content:encoded"]
  }
});

const FALLBACK_FEED = "https://jeruelrichard.substack.com/feed";
const DEFAULT_SITE_URL = "https://theindependentpath-jeruelrichard.vercel.app";

function stripHtml(input = "") {
  return input
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function sanitizeArticleHtml(input = "") {
  return input
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, "")
    .replace(/\son\w+="[^"]*"/gi, "")
    .replace(/\son\w+='[^']*'/gi, "")
    .replace(/javascript:/gi, "");
}

function trimText(input = "", max = 180) {
  if (!input) return "";
  if (input.length <= max) return input;
  return `${input.slice(0, max - 1).trimEnd()}...`;
}

function decodeHtmlEntities(input = "") {
  return input
    .replace(/&#8217;/g, "'")
    .replace(/&#8220;/g, '"')
    .replace(/&#8221;/g, '"')
    .replace(/&#8230;/g, "...")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

export function slugify(input = "") {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 80);
}

function parseSubstackSlug(link = "", title = "") {
  try {
    const url = new URL(link);
    const parts = url.pathname.split("/").filter(Boolean);
    const last = parts[parts.length - 1];
    if (last && last !== "p") return slugify(last);
    const maybe = parts[parts.length - 2];
    if (maybe && maybe !== "p") return slugify(maybe);
  } catch {
    // Ignore malformed URL and fallback to title-based slug.
  }
  return slugify(title);
}

export async function getArticlesFromFeed() {
  const feedUrl = process.env.SUBSTACK_FEED_URL || FALLBACK_FEED;
  const feed = await parser.parseURL(feedUrl);
  const items = Array.isArray(feed.items) ? feed.items : [];

  return items
    .filter((item) => item.link && item.title)
    .map((item) => {
      const title = decodeHtmlEntities(item.title || "Untitled");
      const rawHtml = item["content:encoded"] || item.content || item.summary || "";
      const rawBody =
        item.contentSnippet ||
        item.summary ||
        item["content:encoded"] ||
        item.content ||
        "";
      const cleanBody = decodeHtmlEntities(stripHtml(rawBody));
      const excerpt = trimText(cleanBody, 210);
      const description = trimText(cleanBody || title, 155);
      const slug = parseSubstackSlug(item.link, title);
      const publishedAt = item.isoDate || item.pubDate || null;
      const canonicalUrl = item.link;
      const siteUrl = process.env.SITE_URL || DEFAULT_SITE_URL;
      const contentHtml = sanitizeArticleHtml(rawHtml);

      return {
        slug,
        title,
        excerpt,
        description,
        contentHtml,
        publishedAt,
        canonicalUrl,
        localUrl: `${siteUrl.replace(/\/$/, "")}/articles/${slug}`
      };
    })
    .filter((item) => item.slug)
    .sort((a, b) => {
      const t1 = a.publishedAt ? new Date(a.publishedAt).getTime() : 0;
      const t2 = b.publishedAt ? new Date(b.publishedAt).getTime() : 0;
      return t2 - t1;
    });
}

export async function getArticleBySlug(slug) {
  const articles = await getArticlesFromFeed();
  return articles.find((article) => article.slug === slug) || null;
}

export function formatDate(dateValue) {
  if (!dateValue) return "Unknown date";
  const parsed = new Date(dateValue);
  if (Number.isNaN(parsed.getTime())) return "Unknown date";

  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric"
  }).format(parsed);
}
