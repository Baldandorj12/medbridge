import type { RedFlagResult } from '@hospital/shared';
import { LinkButton } from './Button';

/**
 * ⚠️ ЯАРАЛТАЙ АНХААРУУЛГЫН ДЭЛГЭЦ — PRD F-2.2
 *
 * Дизайны шийдвэрүүд, тэдгээрийн шалтгаан:
 *
 *  • ДЭЛГЭЦИЙГ БҮТНЭЭР эзэлнэ (bottom sheet биш) — хэрэглэгч санамсаргүй
 *    хааж, цааш үргэлжлүүлэх боломжгүй байх ёстой.
 *  • Хаах товч БАЙХГҮЙ — цорын ганц гарц нь ухамсартай сонголт.
 *  • «103 руу залгах» нь ХАМГИЙН том, хамгийн эхний элемент.
 *  • Аялал, цаг захиалгын холбоос энд ОГТ БАЙХГҮЙ.
 *
 * Улаан өнгө нь аппад зөвхөн энд хэрэглэгддэг — тиймээс анзаарагдана.
 */
export function RedFlagSheet({ redFlag }: { redFlag: RedFlagResult }) {
  const isEmergency = redFlag.severity === 'emergency';

  return (
    <div className="flex min-h-screen flex-col justify-center bg-[#FFEBEC] p-5">
      <div className="rounded-[24px] border-2 border-[#E5484D] bg-white p-6 shadow-lg">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#FFEBEC]">
          <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#E5484D" strokeWidth="2.4" strokeLinecap="round">
            <path d="M12 8v5" />
            <circle cx="12" cy="16.5" r="0.6" fill="#E5484D" stroke="none" />
            <path d="M10.3 3.9 2.6 17.4a2 2 0 0 0 1.7 3h15.4a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
          </svg>
        </div>

        <p className="text-[13px] font-extrabold uppercase tracking-wider text-[#C43438]">
          {isEmergency ? 'Яаралтай анхааруулга' : 'Анхааруулга'}
        </p>
        <h1 className="mt-2 text-[26px] font-extrabold leading-tight text-[#141B34]">
          {redFlag.titleMn ?? 'Яаралтай шинж илэрлээ'}
        </h1>
        <p className="mt-3 text-[16px] leading-7 text-[#141B34]">
          {redFlag.bodyMn ?? 'Ойрын яаралтай тусламжид хандана уу.'}
        </p>

        {redFlag.matchedSymptomIds.length > 0 && (
          <p className="mt-3 text-[13px] leading-6 text-[#6B7385]">
            Таны оруулсан шинж тэмдгээс үүдэн энэ анхааруулга гарлаа.
          </p>
        )}

        <div className="mt-6 grid gap-3">
          <a
            href="tel:103"
            className="inline-flex min-h-[56px] w-full items-center justify-center rounded-[14px] bg-[#E5484D] px-5 text-[18px] font-extrabold text-white shadow-sm transition-colors hover:bg-[#C43438]"
          >
            103 руу залгах
          </a>

          {/* ⚠️ Аялал, цаг захиалгын холбоос энд БАЙХГҮЙ — зориуд. */}
          <LinkButton href="/intake/results" tone="ghost">
            Эмнэлгийн саналыг харах
          </LinkButton>
        </div>

        <p className="mt-5 border-t border-[#E9ECF4] pt-4 text-[13px] leading-6 text-[#6B7385]">
          Аялал төлөвлөх, цаг захиалах боломж түр түгжигдсэн. Одоо байгаа газартаа яаралтай
          тусламж авна уу.
        </p>
      </div>
    </div>
  );
}
