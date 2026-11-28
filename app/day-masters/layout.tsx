import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'The ten Day Masters of BaZi',
  description: 'Jia Wood to Gui Water: the ten BaZi Day Masters explained in plain English, with personality, love, work and growth for each.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
