'use client';

import { useEffect, useState } from 'react';
import { api } from '../../../lib/api';

export default function TripModePage() {
  const [phrases, setPhrases] = useState<any[]>([]);
  useEffect(() => {
    void api.catalog.phrases().then((items: any[]) => {
      setPhrases(items);
      if ('caches' in window) void caches.open('hospital-trip-v1').then((cache) => cache.add('/api/v1/catalog/phrases').catch(() => undefined));
    });
  }, []);
  return <div className="space-y-3 p-5"><h1 className="text-2xl font-black">Аяллын горим</h1>{phrases.map((p) => <div key={p.id} className="rounded-sm border p-3"><p>{p.mn}</p><p className="text-[#2AA9E0]">{p.cn}</p></div>)}</div>;
}
