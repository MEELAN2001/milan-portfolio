import { site, absolute } from '@/data/site';
import { posts } from '@/data/blog';

/**
 * Bump this when the page content meaningfully changes.
 *
 * Deliberately a fixed date rather than `new Date()`: a lastModified that moves
 * on every deploy is noise, and Google learns to ignore the signal entirely.
 */
const CONTENT_LAST_UPDATED = new Date('2026-12-23');

export default function sitemap() {
  // Single-page site — fragment URLs (#about, #projects) are not separate
  // documents, so listing them here adds nothing and Google folds them into
  // the canonical root anyway. /blog and its posts are real documents, so
  // they're listed individually.
  return [
    {
      url: site.url,
      lastModified: CONTENT_LAST_UPDATED,
      changeFrequency: 'monthly',
      priority: 1,
    },
    {
      url: absolute('/blog'),
      lastModified: CONTENT_LAST_UPDATED,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    ...posts.map((post) => ({
      url: absolute(`/blog/${post.slug}`),
      lastModified: new Date(post.date),
      changeFrequency: 'monthly',
      priority: 0.7,
    })),
  ];
}
