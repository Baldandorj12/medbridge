'use client';

import { useEffect, useState } from 'react';
import { RedFlagSheet } from '../../../components/RedFlagSheet';
import { Card } from '../../../components/Card';
import { LinkButton } from '../../../components/Button';

export default function ResultsPage() {
  const [result, setResult] = useState<any>(null);
  useEffect(() => {
    const raw = sessionStorage.getItem('hospital.lastSubmit');
    if (raw) setResult(JSON.parse(raw));
  }, []);
  if (!result) return <div className="p-5">Үр дүн олдсонгүй.</div>;
  if (result.redFlag?.severity === 'emergency') return <RedFlagSheet redFlag={result.redFlag} />;

  return (
    <div className="space-y-4 p-5">
      <h1 className="text-2xl font-black text-[#22323A]">Эмнэлгийн санал</h1>
      {result.recommendations?.map((item: any) => (
        <Card key={item.hospital.id}>
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-lg font-black">{item.hospital.nameMn}</p>
              <p className="mt-1 text-sm leading-6 text-[#5E6E76]">{item.reasonMn}</p>
            </div>
            <span className="rounded-full bg-[#E3F5EE] px-3 py-1 text-sm font-black text-[#0D8163]">#{item.rank}</span>
          </div>
        </Card>
      ))}
      <LinkButton href="/plans" tone="orange">Doctor Board багц харах</LinkButton>
    </div>
  );
}
