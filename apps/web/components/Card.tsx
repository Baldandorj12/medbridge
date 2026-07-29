export function Card({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <section className={`rounded-sm border border-[#E3E6E5] bg-white p-4 ${className}`}>{children}</section>;
}
