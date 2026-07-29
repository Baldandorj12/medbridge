'use client';

import { useEffect, useState } from 'react';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { api } from '../../lib/api';
import { getConsultationId } from '../../lib/session';
import { isBookingLocked, lockMessage } from '../../lib/red-flag-lock';

export default function PlansPage() {
  const [plans, setPlans] = useState<any[]>([]);
  const [consultationState, setConsultationState] = useState<any>(null);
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
    const subscription = await api.billing.createSubscription(planId, getConsultationId() ?? undefined);
    const payment = await api.billing.createPayment(subscription.id, crypto.randomUUID());
    alert(`Mock invoice: ${payment.invoiceUrl ?? payment.providerRef ?? payment.id}`);
  };

  return (
    <div className="space-y-4 p-5">
      <h1 className="text-2xl font-black text-[#22323A]">Багц</h1>
      {lockMessage(consultationState) ? (
        <Card className="border-[#E5484D] bg-[#FFF0E4]">
          <p className="text-sm font-black text-[#C43438]">{lockMessage(consultationState)}</p>
        </Card>
      ) : null}
      {plans.map((plan) => (
        <Card key={plan.id} className={plan.id === 'board' ? 'border-[#FF8A3D]' : ''}>
          <p className="text-xl font-black">{plan.nameMn}</p>
          <p className="mt-1 text-lg font-black text-[#12A67F]">₮{plan.priceMnt.toLocaleString('en-US')}</p>
          <ul className="mt-3 space-y-1 text-sm text-[#5E6E76]">
            {plan.features?.slice(0, 4).map((feature: any) => <li key={feature.id}>{feature.included ? '✓' : '×'} {feature.labelMn}</li>)}
          </ul>
          <Button
            tone={plan.id === 'board' ? 'orange' : 'primary'}
            className={`mt-4 w-full ${isBookingLocked(consultationState) ? 'opacity-50' : ''}`}
            onClick={() => {
              if (!isBookingLocked(consultationState)) void buy(plan.id);
            }}
            disabled={isBookingLocked(consultationState)}
          >
            {isBookingLocked(consultationState) ? 'Яаралтай үед түгжээтэй' : 'Сонгох'}
          </Button>
        </Card>
      ))}
    </div>
  );
}
