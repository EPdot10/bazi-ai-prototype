'use client';

import Link from '@/components/link';
import { LoaderCircle, Mail } from 'lucide-react';
import { useEffect, useState } from 'react';

import { AppShell } from '@/components/app-shell';
import { useLocale, useSession } from '@/lib/client/store';

export default function LoginPage() {
  const [locale] = useLocale();
  const zh = locale === 'zh';
  const session = useSession();
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [error, setError] = useState('');
  const [devLink, setDevLink] = useState('');
  const [next, setNext] = useState('/me');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get('error');
    queueMicrotask(() => {
      setNext(params.get('next') ?? '/me');
      if (!code) return;
      setError(
        code === 'expired'
          ? zh ? '这个登录链接已过期或已使用过，请重新获取。' : 'That link has expired or was already used. Request a new one.'
          : zh ? '登录没有成功，请重试。' : 'Sign-in did not complete. Try again.',
      );
    });
  }, [zh]);

  async function submit(event: React.SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setState('sending');
    try {
      const response = await fetch('/api/auth/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, locale, next }),
      });
      const body = (await response.json()) as { sent?: boolean; devLink?: string; error?: string };
      if (!response.ok) throw new Error(body.error);
      if (body.devLink) setDevLink(body.devLink);
      setState('sent');
    } catch (caught) {
      setState('idle');
      setError(caught instanceof Error && caught.message ? caught.message : zh ? '发送失败，请重试。' : 'Could not send the link. Try again.');
    }
  }

  return (
    <AppShell>
      <div className="mx-auto max-w-md">
        <h1 className="font-serif text-4xl font-semibold text-[#1f2a44]">{zh ? '登录' : 'Sign in'}</h1>
        <p className="mt-2 text-[#1f2a44]/70">
          {zh ? '不需要密码。我们会把登录链接发到你的邮箱。登录后，你的命盘会在所有设备上同步。' : 'No password. We email you a sign-in link, and your charts follow you to every device.'}
        </p>
        {!session.loading && !session.authEnabled ? (
          <div className="sheet mt-8 p-6">
            <p className="font-semibold text-[#1f2a44]">{zh ? '账号登录即将开放' : 'Accounts are coming soon'}</p>
            <p className="mt-1 text-[#1f2a44]/70">
              {zh ? '目前你的命盘保存在这台设备上，所有功能都可以正常使用。' : 'For now your charts are saved on this device, and every feature works without an account.'}
            </p>
            <Link className="btn btn-seal mt-4" href="/me">{zh ? '打开我的命盘' : 'Open my chart'}</Link>
          </div>
        ) : state === 'sent' ? (
          <div className="sheet mt-8 p-6">
            <Mail aria-hidden className="size-6 text-[#c2402f]" />
            <p className="mt-3 font-semibold text-[#1f2a44]">{zh ? '请查看邮箱' : 'Check your inbox'}</p>
            <p className="mt-1 text-[#1f2a44]/70">
              {zh ? `登录链接已发送到 ${email}，20 分钟内有效。` : `We sent a link to ${email}. It works for 20 minutes.`}
            </p>
            {devLink ? (
              <a className="btn btn-ink mt-4" href={devLink}>
                {zh ? '开发模式：直接登录' : 'Development: sign in now'}
              </a>
            ) : null}
          </div>
        ) : (
          <form className="sheet mt-8 space-y-4 p-6" onSubmit={submit}>
            <div>
              <label className="label" htmlFor="login-email">{zh ? '邮箱' : 'Email'}</label>
              <input autoComplete="email" className="field" id="login-email" inputMode="email" onChange={(e) => setEmail(e.target.value)} required type="email" value={email} />
            </div>
            {error ? <p className="rounded-xl bg-[#c2402f]/10 px-4 py-3 text-sm text-[#8f2b1f]" role="alert">{error}</p> : null}
            <button className="btn btn-seal w-full" disabled={state === 'sending'} type="submit">
              {state === 'sending' ? <LoaderCircle aria-hidden className="size-4 animate-spin" /> : null}
              {zh ? '发送登录链接' : 'Email me a sign-in link'}
            </button>
            <p className="hint">
              {zh ? '登录即表示你同意' : 'By signing in you agree to the '}
              <Link className="underline" href="/terms">{zh ? '使用条款' : 'terms'}</Link>
              {zh ? '和' : ' and '}
              <Link className="underline" href="/privacy">{zh ? '隐私政策' : 'privacy policy'}</Link>
              {zh ? '。' : '.'}
            </p>
          </form>
        )}
      </div>
    </AppShell>
  );
}
