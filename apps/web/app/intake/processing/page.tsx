'use client';

import { useEffect } from 'react';
import { api } from '../../../lib/api';
import { getConsultationId } from '../../../lib/session';

export default function ProcessingPage() {
  useEffect(() => {
    const id = getConsultationId();
    if (!id) return;
    void api.consultations.submit(id).then((result: unknown) => {
      sessionStorage.setItem('hospital.lastSubmit', JSON.stringify(result));
      location.href = '/intake/results';
    });
  }, []);

  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center gap-3 p-5 text-center">
      <div className="h-12 w-12 animate-spin rounded-full border-4 border-[#E3E6E5] border-t-[#12A67F]" />
      <h1 className="text-xl font-black text-[#22323A]">Эмнэлгийн санал бэлдэж байна</h1>
    </div>
  );
}
