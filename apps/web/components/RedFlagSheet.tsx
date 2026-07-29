import type { RedFlagResult } from '@hospital/shared';
import { LinkButton } from './Button';

export function RedFlagSheet({ redFlag }: { redFlag: RedFlagResult }) {
  return (
    <div className="flex min-h-[calc(100vh-64px)] flex-col justify-center bg-[#FFF0E4] p-6">
      <div className="rounded-sm border-2 border-[#E5484D] bg-white p-5">
        <p className="text-sm font-black uppercase text-[#C43438]">Яаралтай анхааруулга</p>
        <h1 className="mt-2 text-2xl font-black text-[#22323A]">{redFlag.titleMn ?? 'Яаралтай шинж илэрлээ'}</h1>
        <p className="mt-3 text-base leading-7 text-[#3B4A52]">{redFlag.bodyMn ?? 'Ойрын яаралтай тусламжид хандана уу.'}</p>
        <div className="mt-5 grid gap-3">
          <a href="tel:103" className="btn-3d rounded-md border-x border-t border-[#C43438] bg-[#E5484D] px-5 py-3 text-center font-black text-white">
            103 руу залгах
          </a>
          <LinkButton href="/intake/results" tone="ghost">Эмнэлгийн саналыг харах</LinkButton>
        </div>
      </div>
    </div>
  );
}
