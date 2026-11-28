'use client';

import Link from '@/components/link';
import { usePathname } from 'next/navigation';
import { History, Home, LayoutGrid, MessageCircle, UserRound } from 'lucide-react';
import { useEffect } from 'react';

import { Seal } from '@/components/art';
import { type Locale, refreshSession, syncProfilesWithServer, useLocale, useSession } from '@/lib/client/store';

const NAV = [
  { href: '/', en: 'Home', zh: '首页', icon: Home, match: ['/', '/today'] },
  { href: '/explore', en: 'Readings', zh: '测算', icon: LayoutGrid, match: ['/explore', '/bazi', '/match', '/question', '/day-masters', '/2027-fire-goat', '/zodiac', '/ziwei', '/love', '/liuyao', '/find', '/synthesis'] },
  { href: '/ask', en: 'Ask', zh: '问', icon: MessageCircle, match: ['/ask'] },
  { href: '/records', en: 'History', zh: '记录', icon: History, match: ['/records'] },
  { href: '/me', en: 'Me', zh: '我的', icon: UserRound, match: ['/me', '/account', '/login', '/people'] },
];

function isActive(pathname: string | null, match: string[]) {
  if (!pathname) return false;
  return match.some((m) => (m === '/' ? pathname === '/' : pathname === m || pathname.startsWith(`${m}/`)));
}

export function LocaleToggle({ locale, onChange }: { locale: Locale; onChange: (l: Locale) => void }) {
  return (
    <fieldset aria-label="Language" className="flex rounded-full border border-[#1f2a44]/18 p-0.5 text-xs font-semibold">
      {(['en', 'zh'] as const).map((value) => (
        <button
          aria-pressed={locale === value}
          className={`rounded-full px-2.5 py-1.5 transition-colors ${locale === value ? 'bg-[#1f2a44] text-[#f6f8f2]' : 'text-[#1f2a44]/60 hover:text-[#1f2a44]'}`}
          key={value}
          onClick={() => onChange(value)}
          type="button"
        >
          {value === 'en' ? 'EN' : '中文'}
        </button>
      ))}
    </fieldset>
  );
}

export function AppShell({ children, wide = false }: { children: React.ReactNode; wide?: boolean }) {
  const [locale, setLocale] = useLocale();
  const session = useSession();
  const pathname = usePathname();
  const zh = locale === 'zh';

  useEffect(() => {
    document.documentElement.lang = zh ? 'zh-Hans' : 'en';
  }, [zh]);

  useEffect(() => {
    // Merge local charts and records into the account whenever signed in.
    if (session.user) void syncProfilesWithServer();
  }, [session.user]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('signedin') === '1') {
      void refreshSession();
      params.delete('signedin');
      const query = params.toString();
      window.history.replaceState(null, '', `${window.location.pathname}${query ? `?${query}` : ''}`);
    }
  }, []);

  return (
    <div className="relative z-[1] flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 border-b border-[#1f2a44]/10 bg-[#e8ece3]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
          <Link aria-label={zh ? 'MING 首页' : 'MING home'} className="flex items-center gap-2.5" href="/">
            <Seal size={30} />
            <span className="font-serif text-[1.35rem] font-semibold tracking-[0.08em] text-[#1f2a44]">MING</span>
          </Link>
          <nav aria-label={zh ? '主导航' : 'Main'} className="hidden items-center gap-1 md:flex">
            {NAV.map((item) => {
              const active = isActive(pathname, item.match);
              return (
                <Link
                  aria-current={active ? 'page' : undefined}
                  className={`rounded-full px-3.5 py-2 text-sm font-medium transition-colors ${active ? 'bg-[#1f2a44] text-[#f6f8f2]' : 'text-[#1f2a44]/75 hover:bg-[#1f2a44]/6 hover:text-[#1f2a44]'}`}
                  href={item.href}
                  key={item.href}
                >
                  {zh ? item.zh : item.en}
                </Link>
              );
            })}
          </nav>
          <div className="flex items-center gap-2.5">
            <LocaleToggle locale={locale} onChange={setLocale} />
            {session.user ? (
              <Link className="hidden max-w-[8rem] truncate text-sm font-medium text-[#1f2a44]/75 hover:text-[#1f2a44] sm:block" href="/me">
                {session.user.username}
              </Link>
            ) : (
              <Link className="text-sm font-medium text-[#1f2a44]/75 hover:text-[#1f2a44]" href="/login">
                {zh ? '登录' : 'Sign in'}
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className={`mx-auto w-full min-w-0 flex-1 overflow-x-clip px-5 pb-28 pt-8 sm:px-8 md:pb-16 ${wide ? 'max-w-6xl' : 'max-w-3xl'}`}>{children}</main>

      <SiteFooter zh={zh} />

      <nav
        aria-label={zh ? '底部导航' : 'Bottom navigation'}
        className="fixed inset-x-0 bottom-0 z-40 border-t border-[#1f2a44]/10 bg-[#f6f8f2]/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
      >
        <ul className="grid grid-cols-5">
          {NAV.map((item) => {
            const active = isActive(pathname, item.match);
            const Icon = item.icon;
            const center = item.href === '/ask';
            return (
              <li key={item.href}>
                <Link
                  aria-current={active ? 'page' : undefined}
                  className={`flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium ${active ? 'text-[#c2402f]' : 'text-[#1f2a44]/65'}`}
                  href={item.href}
                >
                  <span className={center ? `-mt-6 grid size-12 place-items-center rounded-full shadow-[0_8px_20px_rgb(31_42_68_/_22%)] ${active ? 'bg-[#c2402f]' : 'bg-[#1f2a44]'} text-[#f6f8f2]` : ''}>
                    <Icon aria-hidden className="size-5" strokeWidth={1.8} />
                  </span>
                  {zh ? item.zh : item.en}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}

export function SiteFooter({ zh }: { zh: boolean }) {
  return (
    <footer className="border-t border-[#1f2a44]/10 pb-24 md:pb-0">
      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-10 text-sm text-[#1f2a44]/70 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-2">
            <Seal size={24} />
            <span className="font-serif text-lg font-semibold text-[#1f2a44]">MING</span>
          </div>
          <p className="mt-3 max-w-sm leading-6">
            {zh
              ? 'MING 用中国传统命理做自我反思与文化探索，不是科学预测，也不能替代医疗、法律或理财建议。'
              : 'MING uses traditional Chinese metaphysics for reflection and cultural exploration. It is not a scientific prediction, and it is not medical, legal or financial advice.'}
          </p>
        </div>
        <ul className="space-y-2">
          <li><Link className="hover:text-[#1f2a44]" href="/day-masters">{zh ? '十种日主' : 'The ten Day Masters'}</Link></li>
          <li><Link className="hover:text-[#1f2a44]" href="/2027-fire-goat">{zh ? '2027 丁未火羊年' : '2027 Fire Goat year'}</Link></li>
          <li><Link className="hover:text-[#1f2a44]" href="/what-is-bazi">{zh ? '什么是八字' : 'What is BaZi?'}</Link></li>
        </ul>
        <ul className="space-y-2">
          <li><Link className="hover:text-[#1f2a44]" href="/privacy">{zh ? '隐私政策' : 'Privacy'}</Link></li>
          <li><Link className="hover:text-[#1f2a44]" href="/terms">{zh ? '使用条款' : 'Terms'}</Link></li>
          <li><a className="hover:text-[#1f2a44]" href="mailto:hello@epdotstudio.com">hello@epdotstudio.com</a></li>
        </ul>
      </div>
    </footer>
  );
}
