'use client';

import Link from '@/components/link';

import { AppShell } from '@/components/app-shell';
import { recordsCollection, signOut, useLocale, useProfiles, useSession } from '@/lib/client/store';

export default function AccountPage() {
  const [locale] = useLocale();
  const zh = locale === 'zh';
  const session = useSession();
  const { profiles, remove } = useProfiles();

  async function deleteAccount() {
    if (!window.confirm(zh ? '删除账户会同时删除云端所有命盘，且无法恢复。确定吗？' : 'Deleting your account removes every chart stored in it. This cannot be undone. Continue?')) return;
    await fetch('/api/me', { method: 'DELETE' });
    for (const profile of profiles) remove(profile.id);
    recordsCollection.write([]);
    await signOut();
    window.location.assign('/');
  }

  function clearDevice() {
    if (!window.confirm(zh ? '清除这台设备上的所有命盘？' : 'Remove every chart from this device?')) return;
    for (const profile of profiles) remove(profile.id);
    recordsCollection.write([]);
  }

  return (
    <AppShell>
      <h1 className="font-serif text-4xl font-semibold text-[#1f2a44]">{zh ? '账户' : 'Account'}</h1>
      {session.loading ? null : session.user ? (
        <div className="mt-8 space-y-6">
          <div className="sheet p-6">
            <p className="text-sm text-[#1f2a44]/60">{zh ? '登录邮箱' : 'Signed in as'}</p>
            <p className="mt-1 font-semibold text-[#1f2a44]">{session.user.email}</p>
            <p className="mt-3 text-[#1f2a44]/70">{zh ? `已同步 ${profiles.length} 个命盘。` : `${profiles.length} charts synced.`}</p>
            <button
              className="btn btn-ghost mt-5"
              onClick={async () => {
                await signOut();
                window.location.assign('/');
              }}
              type="button"
            >
              {zh ? '退出登录' : 'Sign out'}
            </button>
          </div>
          <div className="rounded-2xl border border-[#c2402f]/30 p-6">
            <h2 className="font-semibold text-[#8f2b1f]">{zh ? '删除账户' : 'Delete account'}</h2>
            <p className="mt-1 text-[#1f2a44]/70">{zh ? '删除账户、所有云端命盘和登录记录。' : 'Removes your account, every stored chart and your sign-in history.'}</p>
            <button className="btn mt-4 border border-[#c2402f] text-[#8f2b1f] hover:bg-[#c2402f]/8" onClick={deleteAccount} type="button">
              {zh ? '永久删除' : 'Delete permanently'}
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-6 space-y-6">
          <p className="text-[#1f2a44]/70">
            {zh ? '你还没有登录，命盘只保存在这台设备上。' : 'You are not signed in. Your charts live on this device only.'}
          </p>
          <div className="flex flex-wrap gap-3">
            {<Link className="btn btn-seal" href="/login">{zh ? '登录' : 'Sign in'}</Link>}
            {profiles.length ? (
              <button className="btn btn-ghost" onClick={clearDevice} type="button">{zh ? '清除本机命盘' : 'Clear this device'}</button>
            ) : null}
          </div>
        </div>
      )}
    </AppShell>
  );
}
