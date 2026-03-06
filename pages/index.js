import Head from "next/head";
import Link from "next/link";
import { formatDate, getArticlesFromFeed } from "../lib/substack";

const FALLBACK_EMBED = "https://jeruelrichard.substack.com/embed";

export async function getStaticProps() {
  let articles = [];

  try {
    articles = await getArticlesFromFeed();
  } catch (error) {
    console.error("Failed to fetch Substack RSS feed:", error);
  }

  return {
    props: {
      articles,
      siteName: process.env.SITE_NAME || "The Independent Path|Jeruel Richard",
      siteDescription:
        process.env.SITE_DESCRIPTION ||
        "A guide to reclaiming high agency, questioning norms, and trading narrow pursuits for a life's mission that is bigger than yourself.",
      siteUrl: process.env.SITE_URL || "https://theindependentpath-jeruelrichard.vercel.app",
      embedUrl: process.env.SUBSTACK_EMBED_URL || FALLBACK_EMBED
    },
    revalidate: 900
  };
}

export default function Home({
  articles,
  siteName,
  siteDescription,
  siteUrl,
  embedUrl
}) {
  const pageTitle = `${siteName} | Articles`;

  return (
    <>
      <Head>
        <title>{pageTitle}</title>
        <meta name="description" content={siteDescription} />
        <meta property="og:title" content={pageTitle} />
        <meta property="og:description" content={siteDescription} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={siteUrl} />
        <link rel="canonical" href={siteUrl} />
      </Head>

      <header className="site-header">
        <div>
          <h1>{siteName}</h1>
          <p className="subtitle">{siteDescription}</p>
        </div>
        <div className="subscribe-embed">
          <iframe
            src={embedUrl}
            width="480"
            height="320"
            style={{ border: "1px solid #2a2a2a", background: "#111111" }}
            frameBorder="0"
            scrolling="no"
            title="Subscribe to Substack"
          />
        </div>
      </header>

      <main>
        <section aria-labelledby="latest-articles" className="articles-grid">
          <h2 id="latest-articles">Latest Articles</h2>
          {articles.length === 0 ? (
            <article className="article-card">
              <h3>No articles yet</h3>
              <p>
                Unable to fetch your Substack feed right now. The page will refresh on the
                next ISR rebuild.
              </p>
            </article>
          ) : (
            articles.map((article) => (
              <article className="article-card" key={article.slug}>
                <p className="article-date">{formatDate(article.publishedAt)}</p>
                <h3>
                  <Link href={`/articles/${article.slug}`}>{article.title}</Link>
                </h3>
                <p>{article.excerpt}</p>
                <a
                  className="substack-link"
                  href={article.canonicalUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  Read on Substack
                </a>
              </article>
            ))
          )}
        </section>
      </main>
    </>
  );
}
