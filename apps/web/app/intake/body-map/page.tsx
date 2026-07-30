'use client';

import { useEffect, useState } from 'react';
import type { BodyRegion } from '@hospital/shared';
import { BodyMap } from '../../../components/BodyMap';
import { Button } from '../../../components/Button';
import { Chip } from '../../../components/Chip';
import { api } from '../../../lib/api';
import { getConsultationId, setConsultationId, setSelectedRegionId } from '../../../lib/session';

const views = ['body-front', 'body-back', 'head-front'] as const;

interface Symptom {
  id: string;
  nameMn: string;
}

export default function BodyMapPage() {
  const [view, setView] = useState<(typeof views)[number]>('body-front');
  const [regions, setRegions] = useState<BodyRegion[]>([]);
  const [allRegions, setAllRegions] = useState<BodyRegion[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [focusedRegion, setFocusedRegion] = useState<BodyRegion | null>(null);
  const [symptoms, setSymptoms] = useState<Symptom[]>([]);
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);

  useEffect(() => {
    void api.catalog.bodyRegions(view).then(setRegions);
  }, [view]);

  useEffect(() => {
    void api.catalog.bodyRegions().then(setAllRegions);
  }, []);

  useEffect(() => {
    if (!focusedRegion) {
      setSymptoms([]);
      return;
    }
    setSelectedRegionId(focusedRegion.id);
    setSelectedSymptoms([]);
    void api.catalog.symptoms(focusedRegion.id).then(setSymptoms);
  }, [focusedRegion]);

  const selectRegion = (region: BodyRegion) => {
    if (region.id === 'head' && view !== 'head-front') {
      setView('head-front');
    }
    setFocusedRegion(region);

    setSelected((current) => {
      const next = current.includes(region.id) ? current.filter((id) => id !== region.id) : [...current, region.id];
      if (next.length > 0) setSelectedRegionId(next[next.length - 1]!);
      return next;
    });
  };

  const save = async () => {
    if (!focusedRegion || selectedSymptoms.length === 0) return;
    let consultationId = getConsultationId();
    if (!consultationId) {
      const created = await api.consultations.create('findHospital');
      consultationId = String(created.consultationId);
      setConsultationId(consultationId);
    }
    await api.consultations.updateRegions(consultationId, {
      regions: [
        {
          regionId: focusedRegion.id,
          symptoms: selectedSymptoms.map((symptomId) => ({ symptomId, severity: 'moderate' as const })),
        },
      ],
    });
    location.href = '/intake/describe';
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
        onActiveRegionChange={setFocusedRegion}
      />

      <div className="rounded-sm border border-[#E3E6E5] bg-white p-4 shadow-sm">
        <h2 className="text-lg font-black text-[#22323A]">
          {focusedRegion ? `${focusedRegion.nameMn} хэсгийн зовиур` : 'Зураг дээрээс зовиуртай хэсгээ дарна уу'}
        </h2>
        <p className="mt-1 text-sm leading-5 text-[#5E6E76]">
          {focusedRegion
            ? 'Тухайн хэсэгт илэрч байгаа зовиураа сонгоно.'
            : 'Толгой дээр дарвал толгой, нүүрний ойр зураг нээгдэнэ.'}
        </p>
        {focusedRegion ? (
          symptoms.length > 0 ? (
            <div className="mt-3 flex flex-wrap gap-2">
              {symptoms.map((symptom) => (
                <Chip
                  key={symptom.id}
                  selected={selectedSymptoms.includes(symptom.id)}
                  onClick={() =>
                    setSelectedSymptoms((current) =>
                      current.includes(symptom.id)
                        ? current.filter((id) => id !== symptom.id)
                        : [...current, symptom.id],
                    )
                  }
                >
                  {symptom.nameMn}
                </Chip>
              ))}
            </div>
          ) : (
            <p className="mt-3 text-sm font-bold text-[#5E6E76]">Энэ хэсэгт одоогоор сонгох зовиур алга.</p>
          )
        ) : null}
      </div>

      <div className="grid gap-3">
        <Button onClick={save} className={!focusedRegion || selectedSymptoms.length === 0 ? 'opacity-50' : ''}>
          Хадгалаад үргэлжлүүлэх
        </Button>
      </div>
    </div>
  );
}
