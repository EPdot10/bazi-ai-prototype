'use client';

import { ChevronRight, LogOut } from 'lucide-react';

import { AppShell } from '@/components/app-shell';
import { CardActions, DayMasterCard } from '@/components/day-master-card';
import Link from '@/components/link';
import { PeopleManager } from '@/components/people-manager';
import { ProfileForm } from '@/components/profile-form';
import { signOut, useChart, useLocale, useProfiles, useRecords, useSession } from '@/lib/client/store';

export default function MePage() {
  const [locale] = useLocale();
  const zh = locale === 'zh';
  const { self, profiles, save } = useProfiles();
  const records = useRecords();
  const session = useSession();
  const { chart } = useChart(self);

  return (
    <AppShell wide>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-4xl font-semibold text-[#1f2a44]">{session.user ? session.user.username : zh ? '我的' : 'Me'}</h1>
          <p className="mt-1 text-sm text-[#1f2a44]/60">
            {session.user
              ? zh ? `已登录 · ${session.user.email} · 数据已同步到云端` : `Signed in · ${session.user.email} · synced to the cloud`
              : zh ? '访客模式 · 数据只保存在这台设备的浏览器里' : 'Guest mode · data is saved in this browser only'}
          </p>
        </div>
        {session.user ? (
          <button
            className="btn btn-ghost min-h-10 text-sm"
            onClick={async () => {
              await signOut();
              window.location.assign('/');
            }}
            type="button"
          >
            <LogOut aria-hidden className="size-4" />
            {zh ? '退出登录' : 'Sign out'}
          </button>
        ) : null}
      </div>

      {!session.loading && !session.user ? (
        <section className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-[1.5rem] bg-[#1f2a44] p-6 text-[#f6f8f2]">
          <div className="max-w-xl">
            <p className="font-serif text-2xl font-semibold">{zh ? '注册账户，换设备也不丢' : 'Create an account to keep everything'}</p>
            <p className="mt-1 text-white/75">
              {zh
                ? `只需邮箱、用户名和密码。注册后，这台设备上的 ${profiles.length} 个档案和 ${records.length} 条记录会自动上传。`
                : `Just an email, username and password. Your ${profiles.length} profiles and ${records.length} records on this device upload automatically.`}
            </p>
          </div>
          <div className="flex gap-2">
            <Link className="btn btn-seal" href="/login?mode=register&next=/me">{zh ? '注册' : 'Sign up'}</Link>
            <Link className="btn border border-white/30 text-white hover:bg-white/10" href="/login?next=/me">{zh ? '登录' : 'Sign in'}</Link>
          </div>
        </section>
      ) : null}

      {self ? (
        <section className="mt-8 grid items-start gap-8 lg:grid-cols-[minmax(0,22rem)_1fr]">
          <div className="space-y-4">
            {chart ? <DayMasterCard balance={chart.elementBalance} compact locale={locale} name={self.name} stem={chart.dayMaster} /> : <div className="h-80 animate-pulse rounded-[1.75rem] bg-[#1f2a44]/8" />}
            {chart ? <CardActions balance={chart.elementBalance} locale={locale} name={self.name} stem={chart.dayMaster} /> : null}
          </div>
          <div className="space-y-8">
            <nav className="grid gap-2 sm:grid-cols-2">
              {[
                { href: '/bazi', title: zh ? '我的八字' : 'My BaZi chart', desc: zh ? '完整排盘与 AI 解读' : 'Full chart and AI reading' },
                { href: '/today', title: zh ? '今日运势' : 'Today', desc: zh ? '每日简报与黄历' : 'Daily brief and almanac' },
                { href: '/match', title: zh ? '合盘' : 'Match', desc: zh ? '和别人的八字比一比' : 'Compare two charts' },
                { href: '/records', title: zh ? '记录' : 'History', desc: zh ? '测算与追问' : 'Readings and follow-ups' },
              ].map((item) => (
                <Link className="sheet flex items-center gap-3 p-4 hover:border-[#1f2a44]/30" href={item.href} key={item.href}>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold text-[#1f2a44]">{item.title}</span>
                    <span className="block text-sm text-[#1f2a44]/60">{item.desc}</span>
                  </span>
                  <ChevronRight aria-hidden className="size-4 text-[#1f2a44]/35" />
                </Link>
              ))}
            </nav>
            <PeopleManager />
          </div>
        </section>
      ) : (
        <section className="sheet mt-8 max-w-2xl p-6">
          <h2 className="font-serif text-2xl font-semibold text-[#1f2a44]">{zh ? '先建立你的档案' : 'Start with your own profile'}</h2>
          <div className="mt-5">
            <ProfileForm fixedRelation="self" locale={locale} onSubmit={(p) => void save({ ...p, relation: 'self' })} submitLabel={zh ? '保存' : 'Save'} />
          </div>
        </section>
      )}

      <section className="mt-12 flex flex-wrap gap-x-6 gap-y-2 border-t border-[#1f2a44]/10 pt-6 text-sm text-[#1f2a44]/65">
        <Link className="hover:text-[#1f2a44]" href="/account">{zh ? '账户与数据' : 'Account and data'}</Link>
        <Link className="hover:text-[#1f2a44]" href="/privacy">{zh ? '隐私政策' : 'Privacy'}</Link>
        <Link className="hover:text-[#1f2a44]" href="/terms">{zh ? '使用条款' : 'Terms'}</Link>
      </section>
    </AppShell>
  );
}
