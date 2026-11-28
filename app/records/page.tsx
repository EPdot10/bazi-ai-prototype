'use client';

import { ChevronRight, MessageCircle } from 'lucide-react';

import { AppShell } from '@/components/app-shell';
import Link from '@/components/link';
import { useLocale, useProfiles, useRecords, useSession } from '@/lib/client/store';

const MODULE_LABEL: Record<string, { en: string; zh: string; glyph: string; color: string }> = {
  bazi: { en: 'BaZi', zh: '八字', glyph: '八', color: '#c2402f' },
  ask: { en: 'Ask', zh: '问', glyph: '问', color: '#1f2a44' },
  match: { en: 'Match', zh: '合盘', glyph: '缘', color: '#a0577a' },
};

export default function RecordsPage() {
  const [locale] = useLocale();
  const zh = locale === 'zh';
  const records = useRecords();
  const { profiles } = useProfiles();
  const session = useSession();
  const list = [...records].sort((a, b) => b.updatedAt - a.updatedAt);
  return (
    <AppShell>
      <h1 className="font-serif text-4xl font-semibold text-[#1f2a44]">{zh ? '记录' : 'History'}</h1>
      <p className="mt-2 text-[#1f2a44]/70">
        {zh ? '你做过的测算和追问都在这里，点进去可以继续问。' : 'Your readings and follow-up conversations. Open any of them to keep asking.'}
      </p>
      {!session.user && list.length ? (
        <p className="mt-4 rounded-2xl border border-[#b08d4a]/40 bg-[#b08d4a]/8 p-4 text-sm text-[#1f2a44]/80">
          {zh ? '访客模式：记录只保存在这台设备的浏览器里。' : 'Guest mode: history is saved in this browser only. '}
          <Link className="font-semibold text-[#c2402f] underline-offset-4 hover:underline" href="/login?next=/records">
            {zh ? '注册账户，换设备也不丢' : 'Create an account to keep it everywhere'}
          </Link>
        </p>
      ) : null}
      {list.length === 0 ? (
        <div className="sheet mt-8 p-6">
          <p className="text-[#1f2a44]/75">{zh ? '还没有记录。从八字开始吧。' : 'Nothing here yet. Start with your BaZi chart.'}</p>
          <Link className="btn btn-seal mt-4" href="/bazi">{zh ? '去看八字' : 'Open BaZi'}</Link>
        </div>
      ) : (
        <ul className="mt-8 space-y-3">
          {list.map((r) => {
            const meta = MODULE_LABEL[r.module] ?? { en: r.module, zh: r.module, glyph: '·', color: '#1f2a44' };
            const person = profiles.find((p) => p.id === r.profileId);
            const threads = r.threads.filter((t) => t.messages.length);
            const lastQuestion = threads
              .flatMap((t) => t.messages.filter((m) => m.role === 'user'))
              .sort((a, b) => b.at - a.at)[0]?.text;
            const href = r.module === 'bazi' ? `/bazi?p=${encodeURIComponent(r.profileId ?? '')}` : `/ask?r=${encodeURIComponent(r.id)}`;
            return (
              <li key={r.id}>
                <Link className="sheet flex items-center gap-4 p-4 hover:border-[#1f2a44]/30" href={href}>
                  <span className="font-han grid size-12 shrink-0 place-items-center rounded-2xl text-2xl font-bold text-[#f6f8f2]" style={{ background: meta.color }}>{meta.glyph}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold text-[#1f2a44]">{r.title || (zh ? meta.zh : meta.en)}</span>
                    <span className="block truncate text-sm text-[#1f2a44]/60">
                      {person ? `${person.name} · ` : ''}
                      {r.bazi?.reading ? (zh ? '已解读 · ' : 'Reading · ') : ''}
                      {threads.length ? (zh ? `${threads.length} 条追问` : `${threads.length} follow-up${threads.length > 1 ? 's' : ''}`) : ''}
                    </span>
                    {lastQuestion ? (
                      <span className="mt-0.5 flex items-center gap-1.5 truncate text-sm text-[#1f2a44]/50">
                        <MessageCircle aria-hidden className="size-3.5 shrink-0" />
                        <span className="truncate">{lastQuestion}</span>
                      </span>
                    ) : null}
                  </span>
                  <span className="hidden text-xs text-[#1f2a44]/45 sm:block">{new Date(r.updatedAt).toLocaleDateString(zh ? 'zh-CN' : 'en-AU')}</span>
                  <ChevronRight aria-hidden className="size-5 shrink-0 text-[#1f2a44]/35" />
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </AppShell>
  );
}
