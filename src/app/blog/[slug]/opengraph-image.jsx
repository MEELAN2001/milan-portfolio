import { renderOgImage, ogSize, ogContentType } from '@/lib/og';
import { getPostBySlug } from '@/data/blog';

export const alt = 'QA Automation Blog article — Milan Bomjan Tamang';
export const size = ogSize;
export const contentType = ogContentType;

export default async function Image({ params }) {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) return renderOgImage();

  return renderOgImage({
    eyebrow: post.tags[0] ?? 'QA Automation',
    title: post.title,
    subtitle: post.description,
    titleFontSize: 54,
  });
}
