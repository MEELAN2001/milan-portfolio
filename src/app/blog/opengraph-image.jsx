import { renderOgImage, ogSize, ogContentType } from '@/lib/og';
import { site } from '@/data/site';

export const alt = `${site.name} — QA Automation Blog`;
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOgImage({
    eyebrow: 'QA Automation Blog',
    title: 'Playwright, API & Performance Testing Notes',
    subtitle: `By ${site.name} — ${site.role}`,
    titleFontSize: 62,
  });
}
