import type { ReactNode } from 'react';

/**
 * Цагаан карт саарал дэвсгэр дээр. Сүүдэр нь зөөлөн, өнгөгүй —
 * эмнэлгийн контентод анхаарал төвлөрүүлнэ.
 */
export function Card({
  children,
  className = '',
  selected = false,
  onClick,
}: {
  children: ReactNode;
  className?: string;
  /** Сонгогдсон карт — индиго хүрээ */
  selected?: boolean;
  onClick?: () => void;
}) {
  const border = selected ? 'border-2 border-[#2D4EF5]' : 'border border-[#E9ECF4]';
  const interactive = onClick
    ? 'cursor-pointer text-left transition-shadow hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2D4EF5]'
    : '';

  const classes = `rounded-[18px] bg-white p-4 shadow-sm ${border} ${interactive} ${className}`;

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={`block w-full ${classes}`}>
        {children}
      </button>
    );
  }
  return <section className={classes}>{children}</section>;
}

/** Картын толгой — гарчиг + баруун талын үйлдэл. */
export function CardHeader({
  title,
  action,
}: {
  title: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-3 flex items-center justify-between gap-3">
      <h2 className="text-[18px] font-extrabold leading-snug text-[#141B34]">{title}</h2>
      {action}
    </div>
  );
}

/** Дэлгэцийн хэсгийн гарчиг — картын гадна. */
export function SectionTitle({
  children,
  action,
}: {
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="mb-3 flex items-center justify-between gap-3">
      <h2 className="text-[18px] font-extrabold text-[#141B34]">{children}</h2>
      {action}
    </div>
  );
}
