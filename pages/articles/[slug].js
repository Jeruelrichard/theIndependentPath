import Head from "next/head";
import Link from "next/link";
import {
  formatDate,
  getArticleBySlug,
  getArticlesFromFeed
} from "../../lib/substack";

const FALLBACK_EMBED = "https://jeruelrichard.substack.com/embed";

function escapeHtmlAttr(value = "") {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function injectInlineSubscribe(contentHtml = "", embedUrl = "") {
  const safeEmbedUrl = escapeHtmlAttr(embedUrl);
  const inlineBlock = `
    <aside class="article-inline-subscribe">
      <p class="inline-subscribe-kicker">Enjoying this article?</p>
      <h3>Subscribe on Substack</h3>
      <iframe src="${safeEmbedUrl}" width="480" height="320" style="border:1px solid #2a2a2a; background:#111111;" frameborder="0" scrolling="no" title="Subscribe to Substack"></iframe>
    </aside>
  `;

  let paragraphCount = 0;
  const withInlineBlock = contentHtml.replace(/<\/p>/gi, (match) => {
    paragraphCount += 1;
    if (paragraphCount === 4) {
      return `${match}${inlineBlock}`;
    }
    return match;
  });

  if (paragraphCount >= 4) return withInlineBlock;
  return `${contentHtml}${inlineBlock}`;
}

export async function getStaticPaths() {
  let articles = [];
  try {
    articles = await getArticlesFromFeed();
  } catch (error) {
    console.error("Failed to build paths from Substack RSS:", error);
  }

  return {
    paths: articles.map((article) => ({
      params: { slug: article.slug }
    })),
    fallback: "blocking"
  };
}

export async function getStaticProps({ params }) {
  let article = null;
  try {
    article = await getArticleBySlug(params.slug);
  } catch (error) {
    console.error(`Failed to fetch article ${params.slug}:`, error);
  }

  if (!article) {
    return { notFound: true, revalidate: 120 };
  }

  return {
    props: {
      article,
      siteName: process.env.SITE_NAME || "The Independent Path|Jeruel Richard",
      siteUrl: process.env.SITE_URL || "https://theindependentpath-jeruelrichard.vercel.app",
      embedUrl: process.env.SUBSTACK_EMBED_URL || FALLBACK_EMBED
    },
    revalidate: 900
  };
}

export default function ArticlePage({ article, siteName, siteUrl, embedUrl }) {
  const localUrl = `${siteUrl.replace(/\/$/, "")}/articles/${article.slug}`;
  const pageTitle = `${article.title} | ${siteName}`;
  const articleHtml = injectInlineSubscribe(article.contentHtml || "", embedUrl);

  return (
    <>
      <Head>
        <title>{pageTitle}</title>
        <meta name="description" content={article.description} />
        <meta property="og:title" content={pageTitle} />
        <meta property="og:description" content={article.description} />
        <meta property="og:type" content="article" />
        <meta property="og:url" content={localUrl} />
        <link rel="canonical" href={localUrl} />
      </Head>

      <main>
        <p className="back-link">
          <Link href="/">{"<- Back to all articles"}</Link>
        </p>
        <article className="article-page">
          <header>
            <p className="article-date">{formatDate(article.publishedAt)}</p>
            <h1>{article.title}</h1>
          </header>
          <section>
            <h2 className="visually-hidden">Article</h2>
            <div
              className="article-content"
              dangerouslySetInnerHTML={{ __html: articleHtml }}
            />
          </section>
          <p>
            <a
              className="read-full-button"
              href={article.canonicalUrl}
              target="_blank"
              rel="noreferrer"
            >
              Read Full Article on Substack
            </a>
          </p>
          <section className="article-subscribe">
            <h2>Subscribe</h2>
            <p>Get new articles and ideas directly from Substack.</p>
            <iframe
              src={embedUrl}
              width="480"
              height="320"
              style={{ border: "1px solid #2a2a2a", background: "#111111" }}
              frameBorder="0"
              scrolling="no"
              title="Subscribe to Substack"
            />
          </section>
        </article>
      </main>
    </>
  );
}
