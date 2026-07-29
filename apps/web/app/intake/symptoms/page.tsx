'use client';

import { useEffect, useState } from 'react';
import { Button, LinkButton } from '../../../components/Button';
import { Chip } from '../../../components/Chip';
import { api } from '../../../lib/api';
import { getConsultationId, getSelectedRegionId, setConsultationId } from '../../../lib/session';

interface Symptom {
  id: string;
  nameMn: string;
}

export default function SymptomsPage() {
  const [regionId, setRegionId] = useState<string | null>(null);
  const [symptoms, setSymptoms] = useState<Symptom[]>([]);
  const [selected, setSelected] = useState<string[]>([]);

  useEffect(() => {
    const region = getSelectedRegionId();
    setRegionId(region);
    if (region) void api.catalog.symptoms(region).then(setSymptoms);
  }, []);

  const save = async () => {
    if (!regionId || selected.length === 0) return;
    let id = getConsultationId();
    if (!id) {
      const created = await api.consultations.create('findHospital');
      id = String(created.consultationId);
      setConsultationId(id);
    }
    const consultationId = id;
    await api.consultations.updateRegions(consultationId, {
      regions: [{ regionId, symptoms: selected.map((symptomId) => ({ symptomId, severity: 'moderate' as const })) }],
    });
    location.href = '/intake/describe';
  };

  return (
    <div className="space-y-4 p-5">
      <h1 className="text-2xl font-black text-[#22323A]">Шинж тэмдэг</h1>
      <div className="flex flex-wrap gap-2">
        {symptoms.map((symptom) => (
          <Chip
            key={symptom.id}
            selected={selected.includes(symptom.id)}
            onClick={() => setSelected((current) => (current.includes(symptom.id) ? current.filter((id) => id !== symptom.id) : [...current, symptom.id]))}
          >
            {symptom.nameMn}
          </Chip>
        ))}
      </div>
      <div className="grid gap-3">
        <Button onClick={save} className={selected.length === 0 ? 'opacity-50' : ''}>Хадгалаад үргэлжлүүлэх</Button>
        <LinkButton href="/intake/body-map" tone="ghost">Буцах</LinkButton>
      </div>
    </div>
  );
}
