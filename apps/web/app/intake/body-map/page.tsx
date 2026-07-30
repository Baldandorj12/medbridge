'use client';

import { useEffect, useState } from 'react';
import type { BodyRegion } from '@hospital/shared';
import { BodyMap } from '../../../components/BodyMap';
import { Button, LinkButton } from '../../../components/Button';
import { api } from '../../../lib/api';
import { setSelectedRegionId } from '../../../lib/session';

const views = ['body-front', 'body-back', 'head-front'] as const;

export default function BodyMapPage() {
  const [view, setView] = useState<(typeof views)[number]>('body-front');
  const [regions, setRegions] = useState<BodyRegion[]>([]);
  const [allRegions, setAllRegions] = useState<BodyRegion[]>([]);
  const [selected, setSelected] = useState<string[]>([]);

  useEffect(() => {
    void api.catalog.bodyRegions(view).then(setRegions);
  }, [view]);

  useEffect(() => {
    void api.catalog.bodyRegions().then(setAllRegions);
  }, []);

  const selectRegion = (region: BodyRegion) => {
    if (region.id === 'head' && view !== 'head-front') {
      setView('head-front');
    }

    setSelected((current) => {
      const next = current.includes(region.id) ? current.filter((id) => id !== region.id) : [...current, region.id];
      if (next.length > 0) setSelectedRegionId(next[next.length - 1]!);
      return next;
    });
  };

  return (
    <div className="space-y-4 p-5">
      <div>
        <h1 className="text-2xl font-black text-[#22323A]">Биеийн хэсгээ сонгоно уу</h1>
        <p className="mt-1 text-sm leading-6 text-[#5E6E76]">Зураг дээр дарж том хэсгээ сонгоно. Жижиг хэсэг хэрэгтэй бол тухайн хэсгийн ойр харагдац нээгдэнэ.</p>
      </div>
      <div className="grid grid-cols-3 gap-2">
        {views.map((item) => (
          <Button key={item} tone={view === item ? 'primary' : 'ghost'} onClick={() => setView(item)} className="px-2 text-sm">
            {item === 'body-front' ? 'Урд' : item === 'body-back' ? 'Ар' : 'Толгой'}
          </Button>
        ))}
      </div>
      <BodyMap
        view={view}
        regions={regions}
        allRegions={allRegions}
        selectedIds={selected}
        onSelect={selectRegion}
        onViewChange={setView}
      />

      {selected.length > 0 && (
        <p className="text-sm font-black text-[#0D8163]">{selected.length} бүс сонгогдсон</p>
      )}
      <LinkButton href="/intake/symptoms" className={selected.length === 0 ? 'pointer-events-none opacity-50' : ''}>
        Шинж тэмдэг сонгох
      </LinkButton>
    </div>
  );
}
