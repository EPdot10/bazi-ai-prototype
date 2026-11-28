'use client';

import { useEffect } from 'react';

/** The old Life Reading moved into the BaZi module. */
export default function ReadingRedirect() {
  useEffect(() => {
    const profile = new URLSearchParams(window.location.search).get('profile');
    window.location.replace(profile ? `/bazi?p=${encodeURIComponent(profile)}` : '/bazi');
  }, []);
  return null;
}
