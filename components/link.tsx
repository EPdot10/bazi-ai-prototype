import type { AnchorHTMLAttributes } from 'react';

/**
 * Plain anchor used instead of next/link. vinext's client-side RSC router
 * fails in production, so every navigation is a normal page load. Charts live
 * in localStorage, so nothing is lost between pages.
 */
export default function Link(props: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  return <a {...props} />;
}
