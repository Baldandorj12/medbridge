'use client';

export function Chip({
  selected,
  children,
  onClick,
}: {
  selected?: boolean;
  children: React.ReactNode;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full border px-4 py-2 text-sm font-black ${
        selected ? 'border-[#0D8163] bg-[#E3F5EE] text-[#0D8163]' : 'border-[#D2D8D6] bg-white text-[#3B4A52]'
      }`}
    >
      {children}
    </button>
  );
}
