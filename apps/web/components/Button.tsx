import Link from 'next/link';
import type { ButtonHTMLAttributes, ReactNode } from 'react';

/**
 * ⚠️ `danger` нь ЗӨВХӨН яаралтай эмнэлгийн үйлдэлд (103 руу залгах).
 *    Устгах, цуцлахад `ghost` ашиглана — эс тэгвэл хэрэглэгч улаанд дасаж,
 *    жинхэнэ яаралтай анхааруулгыг анзаарахгүй өнгөрнө.
 *
 * `blue`, `orange` нь хуучин нэршил — шинэ палитрт зураглагдсан.
 */
type Tone = 'primary' | 'blue' | 'orange' | 'success' | 'danger' | 'ghost';

const toneClass: Record<Tone, string> = {
  primary: 'bg-[#2D4EF5] text-white hover:bg-[#2544DB] active:bg-[#1E3AD1] shadow-sm',
  blue: 'bg-[#2D4EF5] text-white hover:bg-[#2544DB] active:bg-[#1E3AD1] shadow-sm',
  success: 'bg-[#12A67F] text-white hover:bg-[#0D8163]',
  orange: 'bg-[#F59E0B] text-white hover:bg-[#B77607]',
  danger: 'bg-[#E5484D] text-white hover:bg-[#C43438] shadow-sm',
  ghost: 'bg-white text-[#141B34] border border-[#D8DEEA] hover:bg-[#F4F6FB]',
};

/** Гар утсанд найдвартай дарахад 56px (PRD §4.5 — гол хэрэглэгч 40+ настай). */
const base =
  'inline-flex min-h-[56px] w-full items-center justify-center rounded-[14px] px-5 text-center ' +
  'text-[16px] font-extrabold leading-tight transition-colors ' +
  'disabled:cursor-not-allowed disabled:opacity-45 ' +
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2D4EF5]';

export function Button({
  children,
  tone = 'primary',
  className = '',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { tone?: Tone }) {
  return (
    <button type="button" className={`${base} ${toneClass[tone]} ${className}`} {...props}>
      {children}
    </button>
  );
}

export function LinkButton({
  href,
  children,
  tone = 'primary',
  className = '',
}: {
  href: string;
  children: ReactNode;
  tone?: Tone;
  className?: string;
}) {
  return (
    <Link href={href} className={`${base} ${toneClass[tone]} ${className}`}>
      {children}
    </Link>
  );
}

/** Мөр дотор байрлах жижиг үйлдэл — картын «Засах», «Бүгд» гэх мэт. */
export function TextButton({
  children,
  className = '',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      className={`inline-flex min-h-[44px] items-center rounded-[10px] px-3 text-[14px] font-bold text-[#2D4EF5] transition-colors hover:bg-[#E8EDFF] ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
