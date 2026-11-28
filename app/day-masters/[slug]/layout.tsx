import type { Metadata } from 'next';

import { dayMasterBySlug } from '@/lib/content/day-masters';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> | { slug: string } }): Promise<Metadata> {
  const { slug } = await Promise.resolve(params);
  const dm = dayMasterBySlug(slug);
  if (!dm) return { title: 'Day Master' };
  return {
    title: `${dm.en.title} (${dm.stem}) Day Master: ${dm.en.image}`,
    description: `${dm.en.tagline} Personality, love, work and growth for the ${dm.en.title} Day Master in BaZi.`,
  };
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
