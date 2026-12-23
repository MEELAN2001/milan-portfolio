import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import { FaGithubSquare } from 'react-icons/fa';
import { site, absolute } from '@/data/site';
import { posts, getPostBySlug, formatPostDate } from '@/data/blog';
import { projects } from '@/data/projects';
import ArticleBody from '@/components/blog/ArticleBody';

export function generateStaticParams() {
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) return {};

  return {
    title: post.title,
    description: post.description,
    alternates: { canonical: `/blog/${post.slug}` },
    keywords: post.tags,
    openGraph: {
      type: 'article',
      title: post.title,
      description: post.description,
      url: absolute(`/blog/${post.slug}`),
      publishedTime: post.date,
      authors: [site.url],
      tags: post.tags,
    },
    twitter: {
      card: 'summary_large_image',
      title: post.title,
      description: post.description,
    },
  };
}

function buildJsonLd(post) {
  const personId = absolute('/#person');
  const websiteId = absolute('/#website');
  const author = { '@type': 'Person', '@id': personId, name: site.name, url: site.url };

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        '@id': absolute(`/blog/${post.slug}#breadcrumb`),
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: site.url },
          { '@type': 'ListItem', position: 2, name: 'Blog', item: absolute('/blog') },
          { '@type': 'ListItem', position: 3, name: post.title, item: absolute(`/blog/${post.slug}`) },
        ],
      },
      {
        '@type': 'BlogPosting',
        '@id': absolute(`/blog/${post.slug}#article`),
        headline: post.title,
        description: post.description,
        url: absolute(`/blog/${post.slug}`),
        datePublished: post.date,
        dateModified: post.date,
        inLanguage: 'en',
        image: absolute('/profile.jpg'),
        isPartOf: { '@id': websiteId },
        author,
        publisher: author,
        keywords: post.tags.join(', '),
        mainEntityOfPage: { '@type': 'WebPage', '@id': absolute(`/blog/${post.slug}`) },
      },
    ],
  };
}

export default async function BlogPost({ params }) {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) notFound();

  const relatedProject = post.projectId ? projects.find((p) => p.id === post.projectId) : null;

  return (
    <article className="article">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(buildJsonLd(post)) }}
      />

      <Link href="/blog" className="article-back">
        <ArrowLeft size={15} strokeWidth={2.5} />
        <span>All articles</span>
      </Link>

      <header className="article-header">
        <div className="article-meta">
          <time dateTime={post.date}>{formatPostDate(post.date)}</time>
          <span aria-hidden="true">·</span>
          <span>{post.readingTime}</span>
        </div>
        <h1>{post.title}</h1>
        <p className="article-dek">{post.description}</p>
        <div className="article-tags">
          {post.tags.map((tag) => (
            <span key={tag} className="stack-tag">{tag}</span>
          ))}
        </div>
      </header>

      <ArticleBody blocks={post.content} />

      {relatedProject && (
        <div className="article-related">
          <h2>Related project</h2>
          <p>
            This article draws on real work from <strong>{relatedProject.title}</strong> — {relatedProject.description}
          </p>
          {relatedProject.github && (
            <a href={relatedProject.github} target="_blank" rel="noopener noreferrer" className="project-link">
              <FaGithubSquare size={16} />
              <span>View on GitHub</span>
            </a>
          )}
          {relatedProject.live && (
            <a href={relatedProject.live} target="_blank" rel="noopener noreferrer" className="project-link">
              <ExternalLink size={15} strokeWidth={2} />
              <span>Live Demo</span>
            </a>
          )}
        </div>
      )}

      <footer className="article-footer">
        <p>
          Have a question about this, or need QA automation help on your project? Email{' '}
          <a href={`mailto:${site.email}`} className="about-link">{site.email}</a>.
        </p>
        <Link href="/blog" className="article-back">
          <ArrowLeft size={15} strokeWidth={2.5} />
          <span>Back to all articles</span>
        </Link>
      </footer>
    </article>
  );
}
