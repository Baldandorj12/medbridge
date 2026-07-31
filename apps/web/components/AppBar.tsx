'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';

/** Буцах товч + гарчиг + сонголтот баруун талын үйлдэл. */
export function AppBar({
  title,
  backHref,
  action,
}: {
  title?: string;
  backHref?: string;
  action?: ReactNode;
}) {
  return (
    <header className="sticky top-0 z-20 flex min-h-[56px] items-center gap-2 border-b border-[#E9ECF4] bg-white px-2">
      {backHref ? (
        <Link
          href={backHref}
          aria-label="Буцах"
          className="flex h-11 w-11 items-center justify-center rounded-[12px] text-[#141B34] transition-colors hover:bg-[#F4F6FB]"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </Link>
      ) : (
        <span className="w-2" />
      )}

      {title && (
        <h1 className="flex-1 truncate text-[16px] font-extrabold text-[#141B34]">{title}</h1>
      )}
      {action}
    </header>
  );
}

/**
 * Урсгалын явцын заалт — хэрэглэгч хаана байгаагаа мэдэх нь чухал.
 * Урт урсгалд (зовиур → санал → board → аялал) орхих магадлалыг бууруулна.
 */
export function ProgressBar({ step, total }: { step: number; total: number }) {
  const percent = Math.round((Math.min(step, total) / total) * 100);
  return (
    <div className="px-4 pb-2 pt-3">
      <div
        className="h-1.5 w-full overflow-hidden rounded-full bg-[#E9ECF4]"
        role="progressbar"
        aria-valuenow={step}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-label={`${total} алхмын ${step} дахь`}
      >
        <div
          className="h-full rounded-full bg-[#2D4EF5] transition-[width] duration-300"
          style={{ width: `${percent}%` }}
        />
      </div>
      <p className="mt-1.5 text-[13px] text-[#8A93A6]">
        {step} / {total} алхам
      </p>
    </div>
  );
}

/** Дэлгэцийн доод талд наалдсан үндсэн үйлдэл. */
export function StickyFooter({ children }: { children: ReactNode }) {
  return (
    <div className="sticky bottom-0 z-20 border-t border-[#E9ECF4] bg-white px-4 pb-5 pt-3">
      {children}
    </div>
  );
}
