'use client';

import { useEffect, useState } from 'react';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { api } from '../../lib/api';
import { getConsultationId } from '../../lib/session';
import { isBookingLocked, lockMessage } from '../../lib/red-flag-lock';

const PLAN_DETAILS: Record<
  string,
  {
    promise: string;
    steps: string[];
    outcome: string;
    caution?: string;
  }
> = {
  free: {
    promise: 'Зовиураа оруулаад тохирох эмнэлэг, тасгийн эхний саналыг харна.',
    steps: ['Биеийн хэсэг ба шинж тэмдэг сонгоно', 'Динамик асуултад хариулна', 'Улаан туг шалгагдаж, эмнэлгийн санал гарна'],
    outcome: 'Эхний чиглүүлэг, эмнэлгийн жагсаалт нээгдэнэ.',
  },
  precheck: {
    promise: 'Монгол эмч/координатор таны оруулсан мэдээллийг нэг удаа урьдчилж уншина.',
    steps: ['Профайл үүсгэнэ', 'Бичиг баримт байвал upload хийнэ', 'Монгол талын урьдчилсан үнэлгээ авна'],
    outcome: 'Ямар тасаг, ямар бичиг хэрэгтэйг тодруулна.',
  },
  board: {
    promise: 'Хятад эмч + Монгол эмч + та гэсэн 3 талт онлайн зөвлөгөөний урсгал.',
    steps: [
      'Багц идэвхжсэний дараа Doctor Board хүсэлт үүсгэнэ',
      'Координатор бичиг баримтыг шалгана',
      'Монгол эмч урьдчилж уншина',
      'Хятад эмчтэй цаг тохирно',
      '3 талт онлайн зөвлөгөө хийнэ',
      'Ирэх / шинжилгээ өгөх / ажиглах / яаралтай гэсэн дүгнэлт гарна',
    ],
    outcome: 'Шанхайд ирэх шаардлагатай эсэх урьдчилсан дүгнэлт гарна.',
    caution: 'Энэ нь онош биш. Яаралтай шинж илэрвэл захиалга түгжигдэнэ.',
  },
  care: {
    promise: 'Doctor Board-ын дүгнэлтээр ирэх нь зөв гэж гарсан үед аяллын бүрэн дэмжлэг нээгдэнэ.',
    steps: [
      'Doctor Board-ын бүх алхам хийгдэнэ',
      'Дүгнэлт come бол аяллын төлөвлөгөө нээгдэнэ',
      'Захиалгын хүсэлт, очих өдөр, буудал, тосолт, орчуулагч сонгоно',
      'Төсөв CNY/MNT ханшаар тооцогдоно',
      'Аяллын горимд хятад фраз, checklist, холбоо барих мэдээлэл ашиглана',
    ],
    outcome: 'Аяллын бүрэн төлөвлөгөө, орчуулагчийн тэргүүн ээлж, 30 хоногийн follow-up.',
    caution: 'Дүгнэлт tests/watch/emergency бол аялал нээгдэхгүй бөгөөд төлбөр буцаалтын урсгал эхэлнэ.',
  },
};

export default function PlansPage() {
  const [plans, setPlans] = useState<any[]>([]);
  const [consultationState, setConsultationState] = useState<any>(null);
  const [activePlanId, setActivePlanId] = useState<string>('board');
  const [buyingPlanId, setBuyingPlanId] = useState<string | null>(null);
  useEffect(() => {
    void api.catalog.plans().then(setPlans);
    const raw = sessionStorage.getItem('hospital.lastSubmit');
    if (raw) setConsultationState(JSON.parse(raw));

    const consultationId = getConsultationId();
    if (consultationId) {
      void api.consultations
        .get(consultationId)
        .then((state) => setConsultationState(state))
        .catch(() => {
          // Keep the last submitted result as a conservative fallback if the network is unavailable.
        });
    }
  }, []);

  const buy = async (planId: string) => {
    setBuyingPlanId(planId);
    try {
      const subscription = await api.billing.createSubscription(planId, getConsultationId() ?? undefined);
      const payment = await api.billing.createPayment(subscription.id, crypto.randomUUID());
      alert(`Mock invoice: ${payment.invoiceUrl ?? payment.providerRef ?? payment.id}`);
    } finally {
      setBuyingPlanId(null);
    }
  };

  return (
    <div className="space-y-4 p-4 pb-8">
      <div>
        <h1 className="text-2xl font-black text-[#22323A]">Багц сонгох</h1>
        <p className="mt-1 text-sm leading-6 text-[#5E6E76]">
          Эхлээд багц дээр дараад юу багтах, дараа нь ямар алхам явагдахыг харна.
        </p>
      </div>
      {lockMessage(consultationState) ? (
        <Card className="border-[#E5484D] bg-[#FFF0E4]">
          <p className="text-sm font-black text-[#C43438]">{lockMessage(consultationState)}</p>
        </Card>
      ) : null}
      {plans.map((plan) => (
        <Card
          key={plan.id}
          className={`${plan.id === 'board' ? 'border-[#FF8A3D]' : ''} ${
            activePlanId === plan.id ? 'ring-2 ring-[#12A67F]/25' : ''
          }`}
        >
          <button type="button" className="w-full text-left" onClick={() => setActivePlanId(plan.id)}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xl font-black text-[#22323A]">{plan.nameMn}</p>
                <p className="mt-1 text-lg font-black text-[#12A67F]">
                  ₮{plan.priceMnt.toLocaleString('en-US')}
                </p>
              </div>
              <span className="rounded-sm bg-[#EEF7F4] px-2 py-1 text-xs font-black text-[#0D8163]">
                {activePlanId === plan.id ? 'Нээгдсэн' : 'Дэлгэрэнгүй'}
              </span>
            </div>
            <p className="mt-3 text-sm leading-6 text-[#5E6E76]">
              {PLAN_DETAILS[plan.id]?.promise ?? 'Багцын дэлгэрэнгүй'}
            </p>
          </button>

          {activePlanId === plan.id ? (
            <div className="mt-4 space-y-4">
              <div>
                <h2 className="text-sm font-black text-[#22323A]">Юу багтах вэ</h2>
                <ul className="mt-2 space-y-2 text-sm leading-5 text-[#3B4A52]">
                  {plan.features?.map((feature: any) => (
                    <li key={feature.id} className={feature.included ? 'font-black' : 'text-[#9AA7AD]'}>
                      <span className={feature.included ? 'text-[#12A67F]' : 'text-[#9AA7AD]'}>
                        {feature.included ? '✓' : '×'}
                      </span>{' '}
                      {feature.labelMn}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-sm bg-[#F6F8F7] p-3">
                <h2 className="text-sm font-black text-[#22323A]">Сонгосны дараа яаж явах вэ</h2>
                <ol className="mt-3 space-y-3">
                  {(PLAN_DETAILS[plan.id]?.steps ?? []).map((step, index) => (
                    <li key={step} className="flex gap-3 text-sm leading-5 text-[#3B4A52]">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#12A67F] text-xs font-black text-white">
                        {index + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="rounded-sm border border-[#E3E6E5] p-3">
                <h2 className="text-sm font-black text-[#22323A]">Гарах үр дүн</h2>
                <p className="mt-1 text-sm leading-6 text-[#5E6E76]">
                  {PLAN_DETAILS[plan.id]?.outcome}
                </p>
                {PLAN_DETAILS[plan.id]?.caution ? (
                  <p className="mt-2 text-sm font-black leading-6 text-[#C06B24]">
                    {PLAN_DETAILS[plan.id]?.caution}
                  </p>
                ) : null}
              </div>

              <Button
                tone={plan.id === 'board' ? 'orange' : 'primary'}
                className={`w-full ${isBookingLocked(consultationState) ? 'opacity-50' : ''}`}
                onClick={() => {
                  if (!isBookingLocked(consultationState)) void buy(plan.id);
                }}
                disabled={isBookingLocked(consultationState) || buyingPlanId === plan.id}
              >
                {isBookingLocked(consultationState)
                  ? 'Яаралтай үед түгжээтэй'
                  : buyingPlanId === plan.id
                    ? 'Үүсгэж байна...'
                    : `${plan.nameMn} сонгох`}
              </Button>
            </div>
          ) : null}
        </Card>
      ))}
    </div>
  );
}
