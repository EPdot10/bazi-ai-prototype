'use client';

import { LoaderCircle } from 'lucide-react';
import { useEffect, useState } from 'react';

import { AppShell } from '@/components/app-shell';
import Link from '@/components/link';
import { afterSignIn, useLocale } from '@/lib/client/store';

export default function LoginPage() {
  const [locale] = useLocale();
  const zh = locale === 'zh';
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [next, setNext] = useState('/me');
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const target = params.get('next');
    const m = params.get('mode');
    queueMicrotask(() => {
      if (target && /^\/(?!\/)/.test(target)) setNext(target);
      if (m === 'register') setMode('register');
    });
  }, []);

  const messages: Record<string, string> = zh
    ? {
        email: '请输入有效的邮箱。',
        username: '用户名 2–24 个字符，可用字母、数字、下划线或中文。',
        password: '密码至少 8 位。',
        email_taken: '这个邮箱已经注册过了，请直接登录。',
        username_taken: '这个用户名已被使用。',
        invalid: '邮箱/用户名或密码不正确。',
        missing: '请填写邮箱/用户名和密码。',
        rate: '尝试次数太多，请几分钟后再试。',
        server: '服务暂时出错，请稍后重试。',
      }
    : {};

  async function submit(event: React.SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const response = await fetch(mode === 'register' ? '/api/auth/register' : '/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(mode === 'register' ? { email, username, password, locale } : { identifier, password }),
      });
      const body = (await response.json()) as { error?: string; code?: string };
      if (!response.ok) throw new Error((body.code && messages[body.code]) || body.error || 'Error');
      await afterSignIn();
      window.location.assign(next);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : '');
      setBusy(false);
    }
  }

  return (
    <AppShell>
      <div className="mx-auto max-w-md">
        <div className="flex rounded-full border border-[#1f2a44]/15 p-1" role="tablist">
          {(['login', 'register'] as const).map((m) => (
            <button
              aria-selected={mode === m}
              className={`flex-1 rounded-full py-2 text-sm font-semibold ${mode === m ? 'bg-[#1f2a44] text-[#f6f8f2]' : 'text-[#1f2a44]/65'}`}
              key={m}
              onClick={() => {
                setMode(m);
                setError('');
              }}
              role="tab"
              type="button"
            >
              {m === 'login' ? (zh ? '登录' : 'Sign in') : zh ? '注册' : 'Sign up'}
            </button>
          ))}
        </div>
        <h1 className="mt-8 font-serif text-4xl font-semibold text-[#1f2a44]">
          {mode === 'login' ? (zh ? '欢迎回来' : 'Welcome back') : zh ? '创建账户' : 'Create an account'}
        </h1>
        <p className="mt-2 text-[#1f2a44]/70">
          {mode === 'login'
            ? zh ? '登录后，这台设备上的档案和记录会和账户合并。' : 'Signing in merges this device’s profiles and history into your account.'
            : zh ? '你的命盘、解读和追问会保存在云端，换设备也能继续。' : 'Your charts, readings and follow-ups are saved to the cloud so you can continue on any device.'}
        </p>
        <form className="sheet mt-6 space-y-4 p-6" onSubmit={submit}>
          {mode === 'register' ? (
            <>
              <div>
                <label className="label" htmlFor="reg-email">{zh ? '邮箱' : 'Email'}</label>
                <input autoComplete="email" className="field" id="reg-email" inputMode="email" onChange={(e) => setEmail(e.target.value)} required type="email" value={email} />
              </div>
              <div>
                <label className="label" htmlFor="reg-username">{zh ? '用户名' : 'Username'}</label>
                <input autoComplete="username" className="field" id="reg-username" maxLength={24} onChange={(e) => setUsername(e.target.value)} required value={username} />
                <p className="hint">{zh ? '2–24 个字符，可用字母、数字、下划线或中文' : '2–24 letters, numbers, underscores or Chinese characters'}</p>
              </div>
            </>
          ) : (
            <div>
              <label className="label" htmlFor="login-id">{zh ? '邮箱或用户名' : 'Email or username'}</label>
              <input autoComplete="username" className="field" id="login-id" onChange={(e) => setIdentifier(e.target.value)} required value={identifier} />
            </div>
          )}
          <div>
            <label className="label" htmlFor="pw">{zh ? '密码' : 'Password'}</label>
            <input autoComplete={mode === 'register' ? 'new-password' : 'current-password'} className="field" id="pw" minLength={mode === 'register' ? 8 : 1} onChange={(e) => setPassword(e.target.value)} required type="password" value={password} />
            {mode === 'register' ? <p className="hint">{zh ? '至少 8 位。目前还不能通过邮件找回密码，请记好。' : 'At least 8 characters. Password reset by email is not available yet, so keep it safe.'}</p> : null}
          </div>
          {error ? <p className="rounded-xl bg-[#c2402f]/10 px-4 py-3 text-sm text-[#8f2b1f]" role="alert">{error}</p> : null}
          <button className="btn btn-seal w-full" disabled={busy} type="submit">
            {busy ? <LoaderCircle aria-hidden className="size-4 animate-spin" /> : null}
            {mode === 'login' ? (zh ? '登录' : 'Sign in') : zh ? '创建账户' : 'Create account'}
          </button>
          <p className="hint text-center">
            {zh ? '继续即表示你同意' : 'By continuing you agree to the '}
            <Link className="underline" href="/terms">{zh ? '使用条款' : 'terms'}</Link>
            {zh ? '和' : ' and '}
            <Link className="underline" href="/privacy">{zh ? '隐私政策' : 'privacy policy'}</Link>
          </p>
        </form>
        <p className="mt-6 text-center text-sm text-[#1f2a44]/60">
          {zh ? '不想注册？' : 'Rather not sign up? '}
          <Link className="font-medium text-[#c2402f] underline-offset-4 hover:underline" href="/bazi">{zh ? '以访客身份继续' : 'Continue as a guest'}</Link>
        </p>
      </div>
    </AppShell>
  );
}
