import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { site, absolute } from '@/data/site';
import { posts, formatPostDate } from '@/data/blog';

const TITLE = 'QA Automation Blog — Playwright, API & Performance Testing Notes';
const DESCRIPTION =
  'Practical write-ups on Playwright automation frameworks, API testing with Postman, and performance testing with K6 and JMeter, from real QA engineering work.';

export const metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/blog' },
  openGraph: {
    type: 'website',
    title: TITLE,
    description: DESCRIPTION,
    url: absolute('/blog'),
  },
  twitter: {
    card: 'summary_large_image',
    title: TITLE,
    description: DESCRIPTION,
  },
};

function buildJsonLd() {
  const websiteId = absolute('/#website');
  const personId = absolute('/#person');
  const blogId = absolute('/blog#blog');

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        '@id': absolute('/blog#breadcrumb'),
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: site.url },
          { '@type': 'ListItem', position: 2, name: 'Blog', item: absolute('/blog') },
        ],
      },
      {
        '@type': 'Blog',
        '@id': blogId,
        url: absolute('/blog'),
        name: TITLE,
        description: DESCRIPTION,
        inLanguage: 'en',
        isPartOf: { '@id': websiteId },
        author: { '@id': personId },
        publisher: { '@id': personId },
        blogPost: posts.map((post) => ({
          '@type': 'BlogPosting',
          '@id': absolute(`/blog/${post.slug}#article`),
          headline: post.title,
          url: absolute(`/blog/${post.slug}`),
          datePublished: post.date,
        })),
      },
    ],
  };
}

export default function BlogIndex() {
  return (
    <section className="blog-index">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(buildJsonLd()) }}
      />

      <div className="blog-index-header">
        <span className="section-num">BLOG</span>
        <h1>Notes on QA automation, API and performance testing</h1>
        <p>
          Write-ups from real projects — Playwright frameworks, API test workflows, and performance
          testing with K6 and JMeter. Written by {site.name}, {site.role}.
        </p>
      </div>

      <div className="blog-list">
        {posts.map((post) => (
          <Link key={post.slug} href={`/blog/${post.slug}`} className="blog-card">
            <div className="blog-card-meta">
              <time dateTime={post.date}>{formatPostDate(post.date)}</time>
              <span aria-hidden="true">·</span>
              <span>{post.readingTime}</span>
            </div>
            <h2>{post.title}</h2>
            <p>{post.description}</p>
            <div className="blog-card-footer">
              <div className="blog-card-tags">
                {post.tags.map((tag) => (
                  <span key={tag} className="stack-tag">{tag}</span>
                ))}
              </div>
              <span className="blog-card-read">
                Read article <ArrowRight size={15} strokeWidth={2.5} />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
