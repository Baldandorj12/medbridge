import Link from 'next/link';
import { LinkButton } from '../components/Button';
import { InlineDisclaimer } from '../components/Disclaimer';

/**
 * Танилцуулга (onboarding) — аппын гол амлалтыг эхний дэлгэцэд хэлнэ.
 *
 * ⚠️ Амлалт нь «хамгийн сайн эмнэлэг олох» БИШ, харин «явах шаардлагатай
 *    эсэхийг мэдэх». Энэ ялгаа нь бүтээгдэхүүний бүх үнэ цэнийн үндэс —
 *    маркетингийн үг сонгохдоо үүнийг гажуудуулж болохгүй.
 */

const STEPS = [
  {
    icon: '🩺',
    title: 'Зовиураа оруулна',
    body: 'Биеийн зураглал дээрээс хэсгээ сонгож, шинж тэмдгээ тэмдэглэнэ. 2 минут.',
  },
  {
    icon: '🏥',
    title: 'Тохирох эмнэлгийн санал',
    body: 'Шанхайн аль эмнэлэг, аль тасаг тохирохыг шалтгаантай нь харна.',
  },
  {
    icon: '👨‍⚕️',
    title: 'Эмч нарын дүгнэлт',
    body: 'Монгол эмч, хятад эмч, та гурав онлайнаар уулзаж «ирэх шаардлагатай эсэх» тодорхой болно.',
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#F4F6FB]">
      <div className="mx-auto max-w-[430px] px-5 pb-8 pt-10">
        <p className="text-[14px] font-extrabold text-[#2D4EF5]">Монгол → Шанхай</p>
        <h1 className="mt-2 text-[32px] font-extrabold leading-[1.2] text-[#141B34]">
          Шанхайд явах хэрэгтэй юу?
        </h1>
        <p className="mt-3 text-[16px] leading-7 text-[#6B7385]">
          Хэдэн сая төгрөгийн аялал төлөвлөхөөс өмнө эмчийн дүгнэлт аваарай. Зарим тохиолдолд
          явах шаардлагагүй байдаг.
        </p>

        <div className="mt-7 space-y-3">
          {STEPS.map((step, index) => (
            <div
              key={step.title}
              className="flex gap-3.5 rounded-[18px] border border-[#E9ECF4] bg-white p-4 shadow-sm"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] bg-[#E8EDFF] text-[20px]">
                {step.icon}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-[13px] font-extrabold text-[#8A93A6]">{index + 1}</span>
                  <h2 className="text-[16px] font-extrabold text-[#141B34]">{step.title}</h2>
                </div>
                <p className="mt-1 text-[14px] leading-6 text-[#6B7385]">{step.body}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-7 grid gap-3">
          <LinkButton href="/intake/who">Зовиураа оруулах</LinkButton>
          <p className="text-center text-[13px] text-[#8A93A6]">
            Бүртгүүлэх шаардлагагүй · эмнэлгийн саналыг үнэгүй харна
          </p>
        </div>

        <div className="mt-6 flex justify-center gap-4">
          <Link href="/plans" className="text-[14px] font-bold text-[#2D4EF5]">
            Багцууд
          </Link>
          <span className="text-[#D8DEEA]">·</span>
          <Link href="/login" className="text-[14px] font-bold text-[#2D4EF5]">
            Нэвтрэх
          </Link>
        </div>

        <div className="mt-7">
          <InlineDisclaimer />
        </div>
      </div>
    </div>
  );
}
