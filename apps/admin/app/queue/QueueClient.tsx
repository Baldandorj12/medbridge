'use client';

import { useState } from 'react';
import { api } from '../../lib/api';

const STAGES = [
  'submitted',
  'documentsReview',
  'mnDoctorReview',
  'schedulingCn',
  'scheduled',
  'consultationDone',
  'planReady',
] as const;

export function QueueClient() {
  const [stage, setStage] = useState<string>('');
  const [items, setItems] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const refresh = async () => {
    setLoading(true);
    setError(null);
    try {
      setItems(await api.adminBoard.queue(stage || undefined));
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="card grid">
      <div className="toolbar">
        <select value={stage} onChange={(event) => setStage(event.target.value)}>
          <option value="">Бүх төлөв</option>
          {STAGES.map((item) => (
            <option key={item} value={item}>{item}</option>
          ))}
        </select>
        <button onClick={refresh}>{loading ? 'Уншиж байна...' : 'Гараар шинэчлэх'}</button>
      </div>
      {error ? <p className="danger">{error}</p> : null}
      <div className="grid">
        {items.map((item) => (
          <a key={item.id} className="row" href={`/requests/${item.id}`}>
            <span>{item.stage}</span>
            <strong>{item.consultation?.patient?.name ?? 'Профайлгүй'}</strong>
            <small>{new Date(item.createdAt).toLocaleString('mn-MN')}</small>
          </a>
        ))}
      </div>
    </section>
  );
}
