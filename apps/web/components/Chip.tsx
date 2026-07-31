'use client';

import type { ReactNode } from 'react';

/** Сонгох боломжтой шошго — шинж тэмдэг, шүүлтүүр. */
export function Chip({
  selected,
  children,
  onClick,
}: {
  selected?: boolean;
  children: ReactNode;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`min-h-[44px] rounded-full border px-4 text-[14px] font-bold transition-colors ${
        selected
          ? 'border-[#2D4EF5] bg-[#E8EDFF] text-[#1E3AD1]'
          : 'border-[#D8DEEA] bg-white text-[#141B34] hover:bg-[#F4F6FB]'
      }`}
    >
      {children}
    </button>
  );
}

export type BadgeTone = 'neutral' | 'primary' | 'success' | 'warning' | 'danger' | 'mock';

const badgeTone: Record<BadgeTone, string> = {
  neutral: 'bg-[#F4F6FB] text-[#6B7385]',
  primary: 'bg-[#E8EDFF] text-[#1E3AD1]',
  success: 'bg-[#E9F7F2] text-[#0D8163]',
  warning: 'bg-[#FFF7E8] text-[#B77607]',
  danger: 'bg-[#FFEBEC] text-[#C43438]',
  mock: 'bg-[#FFF7E0] text-[#8A6412]',
};

/**
 * Уншихад зориулсан шошго (дарагдахгүй).
 *
 * ⚠️ `mock` нь баталгаажаагүй өгөгдлийг заана. Эмнэлгийн мэдээлэл
 *    баталгаажаагүй бол хэрэглэгч мэдэх ЁСТОЙ — тэр үүн дээр
 *    тулгуурлан сая төгрөгийн шийдвэр гаргана.
 */
export function Badge({
  tone = 'neutral',
  children,
}: {
  tone?: BadgeTone;
  children: ReactNode;
}) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-[13px] font-bold ${badgeTone[tone]}`}
    >
      {children}
    </span>
  );
}

/** Тоо + шошго хосолсон жижиг блок — «4.9 ★», «15 жил» гэх мэт. */
export function StatPill({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex-1 rounded-[14px] bg-[#F4F6FB] px-3 py-2.5 text-center">
      <div className="text-[16px] font-extrabold text-[#141B34]">{value}</div>
      <div className="mt-0.5 text-[13px] text-[#6B7385]">{label}</div>
    </div>
  );
}
