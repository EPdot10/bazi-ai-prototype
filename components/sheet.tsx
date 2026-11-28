'use client';

import { X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

/** Bottom sheet on phones, centred panel on larger screens. */
export function Sheet({ open, onClose, title, children, label }: { open: boolean; onClose: () => void; title?: React.ReactNode; label: string; children: React.ReactNode }) {
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    panel.current?.focus();
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
      previous?.focus?.();
    };
  }, [open, onClose]);
  if (!open || typeof document === 'undefined') return null;
  return createPortal(
    <div className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center">
      <button aria-label="Close" className="absolute inset-0 bg-[#1f2a44]/45" onClick={onClose} type="button" />
      <div
        aria-label={label}
        aria-modal="true"
        className="card-reveal relative flex max-h-[90vh] w-full flex-col rounded-t-[1.75rem] bg-[#f6f8f2] shadow-2xl outline-none sm:max-w-2xl sm:rounded-[1.75rem]"
        ref={panel}
        role="dialog"
        tabIndex={-1}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#1f2a44]/10 px-5 pt-4 pb-3">
          <div className="min-w-0 flex-1">{title}</div>
          <button aria-label="Close" className="grid size-9 shrink-0 place-items-center rounded-full hover:bg-[#1f2a44]/6" onClick={onClose} type="button">
            <X aria-hidden className="size-5" />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))]">{children}</div>
      </div>
    </div>,
    document.body,
  );
}
