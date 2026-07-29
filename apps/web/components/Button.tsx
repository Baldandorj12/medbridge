import Link from 'next/link';
import type { ButtonHTMLAttributes, ReactNode } from 'react';

type Tone = 'primary' | 'blue' | 'orange' | 'danger' | 'ghost';

const toneClass: Record<Tone, string> = {
  primary: 'bg-[#12A67F] border-[#0D8163] text-white',
  blue: 'bg-[#2AA9E0] border-[#1E8DBE] text-white',
  orange: 'bg-[#FF8A3D] border-[#DD6D22] text-white',
  danger: 'bg-[#E5484D] border-[#C43438] text-white',
  ghost: 'bg-white border-[#D2D8D6] text-[#3B4A52]',
};

export function Button({
  children,
  tone = 'primary',
  className = '',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { tone?: Tone }) {
  return (
    <button
      className={`btn-3d rounded-md border-x border-t px-5 py-3 text-center text-base font-black ${toneClass[tone]} ${className}`}
      {...props}
    >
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
    <Link
      href={href}
      className={`btn-3d rounded-md border-x border-t px-5 py-3 text-center text-base font-black ${toneClass[tone]} ${className}`}
    >
      {children}
    </Link>
  );
}
