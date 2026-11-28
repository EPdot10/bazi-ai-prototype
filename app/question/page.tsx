'use client';

import { useEffect } from 'react';

/** The old question page became the Six Yao module. */
export default function QuestionRedirect() {
  useEffect(() => {
    window.location.replace('/liuyao');
  }, []);
  return null;
}
