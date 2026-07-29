'use client';

import { useState } from 'react';
import { api } from '../../../lib/api';

const NEXT_STAGE: Record<string, string> = {
  submitted: 'documentsReview',
  documentsReview: 'mnDoctorReview',
  mnDoctorReview: 'schedulingCn',
  schedulingCn: 'scheduled',
  scheduled: 'consultationDone',
  consultationDone: 'planReady',
};

export function RequestDetailClient({ id }: { id: string }) {
  const [request, setRequest] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState('');

  const refresh = async () => {
    setError(null);
    try {
      setRequest(await api.adminBoard.read(id));
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const advance = async () => {
    if (!request) return;
    const stage = NEXT_STAGE[request.stage];
    if (!stage) return;
    await api.adminBoard.advance(id, { stage, noteMn: note || undefined });
    await refresh();
  };

  return (
    <section className="card grid">
      <div className="toolbar">
        <button onClick={refresh}>Гараар шинэчлэх</button>
        <button onClick={advance} disabled={!request || !NEXT_STAGE[request.stage]}>
          Дараагийн шат
        </button>
      </div>
      {error ? <p className="danger">{error}</p> : null}
      <textarea value={note} onChange={(event) => setNote(event.target.value)} placeholder="Шат ахиулах тэмдэглэл" />
      {!request ? <p>Хүсэлтийг гараар шинэчилж уншина.</p> : null}
      {request ? (
        <div className="grid">
          {request.consultation?.redFlagEvents?.length ? (
            <div className="alert">Улаан тугийн үйл явдал байна</div>
          ) : null}
          <h2>{request.consultation?.patient?.name ?? 'Профайлгүй'}</h2>
          <p>Төлөв: <strong>{request.stage}</strong></p>
          <p>Нас/хүйс: {request.consultation?.patient?.birthYear ?? '—'} / {request.consultation?.patient?.sex ?? '—'}</p>
          <h3>Сонгосон бүс ба шинж тэмдэг</h3>
          {(request.consultation?.regions ?? []).map((region: any) => (
            <div key={region.id} className="row">
              <strong>{region.region?.nameMn ?? region.regionId}</strong>
              <span>{region.symptoms?.map((s: any) => `${s.symptom?.nameMn} (${s.severity ?? '—'})`).join(', ')}</span>
            </div>
          ))}
          <h3>Асуултын хариулт</h3>
          {(request.consultation?.answers ?? []).map((answer: any) => (
            <div key={answer.id} className="row">
              <span>{answer.questionId}</span>
              <strong>{answer.value}</strong>
            </div>
          ))}
          <h3>Бичиг баримт</h3>
          <p>{request.consultation?.documents?.length ?? 0} файл</p>
        </div>
      ) : null}
    </section>
  );
}
