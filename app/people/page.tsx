'use client';

import { useEffect } from 'react';

/** Profiles now live under "Me". */
export default function PeopleRedirect() {
  useEffect(() => {
    window.location.replace('/me');
  }, []);
  return null;
}
