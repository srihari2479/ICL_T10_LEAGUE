import type { NewsItem, Partner } from '../../types';
import type { NewsDto, PartnerDto } from '../types';

const NEWS_CATEGORY: Record<string, NewsItem['category']> = {
  league: 'Official',
  announcement: 'Official',
  sponsor: 'Official',
  match_report: 'Matches',
  team: 'Franchise',
};
const FALLBACK_COVER = '/assets/icl/banners/announcement.webp';

/** Only https absolute URLs from the API are allowed into src/href attributes. */
export const safeHttpsUrl = (u?: string): string | undefined => (u && /^https:\/\/[^\s"'<>]+$/i.test(u) ? u : undefined);

export function mapNews(dtos: NewsDto[]): NewsItem[] {
  return dtos.map((n) => {
    // Body is plain text from the backend; it is rendered as React text nodes (never as HTML).
    const paragraphs = (n.body ?? n.summary ?? '').split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
    const words = (n.body ?? '').split(/\s+/).filter(Boolean).length;
    const when = n.publishedAt ?? n.createdAt;
    return {
      id: n._id,
      title: n.title,
      category: NEWS_CATEGORY[n.category ?? ''] ?? 'Official',
      excerpt: n.summary ?? paragraphs[0] ?? '',
      date: when ? new Date(when).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '',
      readTime: `${Math.max(1, Math.round(words / 200))} min read`,
      author: 'ICL Media Cell',
      imageUrl: safeHttpsUrl(n.coverUrl) ?? FALLBACK_COVER,
      content: paragraphs,
    };
  });
}

const PARTNER_TIER: Record<string, Partner['tier']> = {
  title: 'Title Partner',
  principal: 'Powered By',
  associate: 'Associate Partner',
  official: 'Official Partner',
  media: 'Media Partner',
  community: 'Community Partner',
};

export function mapPartners(dtos: PartnerDto[]): Partner[] {
  return [...dtos]
    .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0))
    .map((p) => ({
      id: p._id,
      name: p.name,
      tier: PARTNER_TIER[p.tier] ?? 'Official Partner',
      tagline: '',
      logo: '🤝',
      logoUrl: safeHttpsUrl(p.logoUrl),
      logoDarkUrl: safeHttpsUrl(p.logoUrl),
      website: safeHttpsUrl(p.website) ?? '#',
    }));
}
