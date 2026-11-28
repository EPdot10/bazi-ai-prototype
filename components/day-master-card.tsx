'use client';

import { Download, Share2 } from 'lucide-react';
import { useState } from 'react';

import { ElementMotif } from '@/components/art';
import { DAY_MASTERS, ELEMENT_META, type DayMaster, type Element } from '@/lib/content/day-masters';
import type { Locale } from '@/lib/client/store';

const ELEMENTS: Element[] = ['wood', 'fire', 'earth', 'metal', 'water'];

export function ElementBar({ balance, locale, dark = false }: { balance: Record<Element, number>; locale: Locale; dark?: boolean }) {
  const total = Math.max(1, ELEMENTS.reduce((sum, key) => sum + balance[key], 0));
  return (
    <div>
      <div className="flex h-2.5 overflow-hidden rounded-full bg-black/10">
        {ELEMENTS.map((key) =>
          balance[key] ? (
            <span key={key} style={{ width: `${(balance[key] / total) * 100}%`, background: ELEMENT_META[key].color }} />
          ) : null,
        )}
      </div>
      <ul className={`mt-2.5 grid grid-cols-5 text-center text-xs ${dark ? 'text-white/80' : 'text-[#1f2a44]/70'}`}>
        {ELEMENTS.map((key) => (
          <li key={key}>
            <span className="font-han text-sm" style={{ color: dark ? undefined : ELEMENT_META[key].color }}>
              {ELEMENT_META[key].zh}
            </span>{' '}
            {locale === 'zh' || dark ? '' : ELEMENT_META[key].en} {balance[key]}
          </li>
        ))}
      </ul>
    </div>
  );
}

function cardColors(dm: DayMaster) {
  const base = ELEMENT_META[dm.element].color;
  return { base, ink: '#f6f8f2' };
}

/** The shareable poster-style card. The giant stem is the memorable element. */
export function DayMasterCard({
  stem,
  name,
  locale,
  balance,
  compact = false,
  heading,
}: {
  heading?: string;
  stem: string;
  name?: string;
  locale: Locale;
  balance?: Record<Element, number>;
  compact?: boolean;
}) {
  const dm = DAY_MASTERS.find((item) => item.stem === stem);
  if (!dm) return null;
  const copy = dm[locale];
  const { base } = cardColors(dm);
  const zh = locale === 'zh';
  return (
    <figure
      className={`paper-grain relative isolate overflow-hidden rounded-[1.75rem] text-[#f6f8f2] shadow-[0_30px_60px_-30px_rgb(31_42_68_/_55%)] ${compact ? 'p-6' : 'p-7 sm:p-9'}`}
      style={{ background: base }}
    >
      <ElementMotif className="absolute inset-0 -z-10 h-full w-full" element={dm.element} />
      <div className="flex items-start justify-between">
        <p className="text-sm font-medium text-white/80">
          {heading ?? (name ? (zh ? `${name}的日主` : `${name}’s Day Master`) : zh ? '你的日主' : 'Your Day Master')}
        </p>
        <span className="rounded-full border border-white/35 px-2.5 py-1 text-xs text-white/85">
          {zh ? `${dm.polarity === 'yang' ? '阳' : '阴'}${ELEMENT_META[dm.element].zh}` : `${dm.polarity === 'yang' ? 'Yang' : 'Yin'} ${ELEMENT_META[dm.element].en}`}
        </span>
      </div>
      <div className={`font-han leading-none font-bold ${compact ? 'mt-2 text-[8.5rem]' : 'mt-2 text-[10rem] sm:text-[12rem]'}`} lang="zh">
        {dm.stem}
      </div>
      <figcaption>
        <p className="font-serif text-3xl font-semibold sm:text-4xl">{copy.image}</p>
        <p className="mt-1 text-sm text-white/80">
          {zh ? copy.title : `${dm.pinyin} · ${copy.title}`}
        </p>
        <p className="mt-4 max-w-sm font-serif text-xl italic leading-snug text-white/95">{copy.tagline}</p>
        <ul className="mt-5 flex flex-wrap gap-2">
          {copy.keywords.map((keyword) => (
            <li className="rounded-full bg-white/14 px-3 py-1 text-sm" key={keyword}>
              {keyword}
            </li>
          ))}
        </ul>
        {balance && !compact ? (
          <div className="mt-6 rounded-2xl bg-black/12 p-4">
            <ElementBar balance={balance} dark locale={locale} />
          </div>
        ) : null}
        <p className="mt-6 text-xs text-white/65">ming.epdotstudio.com</p>
      </figcaption>
    </figure>
  );
}

async function renderCardPng(stem: string, locale: Locale, name?: string, balance?: Record<Element, number>) {
  const dm = DAY_MASTERS.find((item) => item.stem === stem)!;
  const copy = dm[locale];
  const zh = locale === 'zh';
  const W = 1080;
  const H = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;
  await Promise.all([
    document.fonts.load('700 400px "Noto Serif SC"', dm.stem),
    document.fonts.load('600 80px "Alegreya Variable"'),
    document.fonts.load('italic 50px "Alegreya Variable"'),
    document.fonts.load('500 36px "Manrope Variable"'),
  ]).catch(() => undefined);
  const base = ELEMENT_META[dm.element].color;
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, W, H);
  // motif: concentric rings for a quiet texture
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 4;
  for (let r = 120; r < 900; r += 90) {
    ctx.beginPath();
    ctx.arc(W - 160, 260, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(246,248,242,0.85)';
  ctx.font = '500 38px "Manrope Variable", sans-serif';
  ctx.fillText(name ? (zh ? `${name}的日主` : `${name}’s Day Master`) : zh ? '我的日主' : 'My Day Master', 90, 130);
  ctx.fillStyle = '#f6f8f2';
  ctx.font = '700 520px "Noto Serif SC", serif';
  ctx.fillText(dm.stem, 70, 640);
  ctx.font = '600 92px "Alegreya Variable", serif';
  ctx.fillText(copy.image, 90, 790);
  ctx.fillStyle = 'rgba(246,248,242,0.8)';
  ctx.font = '500 38px "Manrope Variable", sans-serif';
  ctx.fillText(zh ? copy.title : `${dm.pinyin} · ${copy.title}`, 92, 852);
  ctx.fillStyle = '#f6f8f2';
  ctx.font = 'italic 50px "Alegreya Variable", serif';
  const words = zh ? copy.tagline.split('') : copy.tagline.split(' ');
  let line = '';
  let y = 950;
  for (const word of words) {
    const test = line ? (zh ? line + word : `${line} ${word}`) : word;
    if (ctx.measureText(test).width > W - 180) {
      ctx.fillText(line, 92, y);
      line = word;
      y += 66;
    } else line = test;
  }
  ctx.fillText(line, 92, y);
  if (balance) {
    const total = Math.max(1, ELEMENTS.reduce((s, k) => s + balance[k], 0));
    let x = 92;
    const barW = W - 184;
    ctx.fillStyle = 'rgba(0,0,0,0.15)';
    ctx.fillRect(92, 1150, barW, 22);
    for (const key of ELEMENTS) {
      const w = (balance[key] / total) * barW;
      ctx.fillStyle = key === dm.element ? '#f6f8f2' : ELEMENT_META[key].soft;
      ctx.globalAlpha = key === dm.element ? 1 : 0.75;
      ctx.fillRect(x, 1150, w, 22);
      x += w;
    }
    ctx.globalAlpha = 1;
  }
  ctx.fillStyle = 'rgba(246,248,242,0.75)';
  ctx.font = '500 34px "Manrope Variable", sans-serif';
  ctx.fillText('ming.epdotstudio.com', 92, 1260);
  ctx.fillStyle = '#c2402f';
  ctx.fillRect(W - 170, 1190, 80, 80);
  ctx.fillStyle = '#f6f8f2';
  ctx.font = '700 52px "Noto Serif SC", serif';
  ctx.fillText('命', W - 156, 1248);
  return new Promise<Blob>((resolve, reject) => canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('render failed'))), 'image/png'));
}

export function CardActions({ stem, locale, name, balance }: { stem: string; locale: Locale; name?: string; balance?: Record<Element, number> }) {
  const [busy, setBusy] = useState(false);
  const zh = locale === 'zh';
  const dm = DAY_MASTERS.find((item) => item.stem === stem);

  async function download() {
    setBusy(true);
    try {
      const blob = await renderCardPng(stem, locale, name, balance);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ming-${dm?.slug ?? 'day-master'}.png`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 2_000);
    } finally {
      setBusy(false);
    }
  }

  async function share() {
    const text = zh
      ? `我的日主是${dm?.zh.title}「${dm?.zh.image}」。你的呢？`
      : `My Day Master is ${dm?.en.title}, ${dm?.en.image}. What's yours?`;
    const url = `${window.location.origin}/?ref=card`;
    try {
      const blob = await renderCardPng(stem, locale, name, balance);
      const file = new File([blob], 'ming-day-master.png', { type: 'image/png' });
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], text, url });
        return;
      }
      if (navigator.share) {
        await navigator.share({ text, url });
        return;
      }
    } catch {
      // user cancelled or share unavailable
      return;
    }
    await navigator.clipboard?.writeText(`${text} ${url}`);
  }

  return (
    <div className="flex flex-wrap gap-2.5">
      <button className="btn btn-ink" disabled={busy} onClick={share} type="button">
        <Share2 aria-hidden className="size-4" />
        {zh ? '分享卡片' : 'Share card'}
      </button>
      <button className="btn btn-ghost" disabled={busy} onClick={download} type="button">
        <Download aria-hidden className="size-4" />
        {zh ? '保存图片' : 'Save image'}
      </button>
    </div>
  );
}
