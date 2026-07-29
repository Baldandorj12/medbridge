'use client';

import { useEffect, useState } from 'react';
import { Button, LinkButton } from '../../../components/Button';
import { Card } from '../../../components/Card';
import { api } from '../../../lib/api';

export default function ProfilesPage() {
  const [patients, setPatients] = useState<any[]>([]);
  const [name, setName] = useState('Ээж');

  const load = () => {
    void api.patients.list().then(setPatients).catch(() => setPatients([]));
  };

  useEffect(load, []);

  const addMother = async () => {
    await api.patients.create({ relation: 'parent', name });
    setName('');
    load();
  };

  return (
    <div className="space-y-4 p-5">
      <h1 className="text-2xl font-black text-[#22323A]">Профайл</h1>
      <Card className="space-y-3">
        <p className="text-sm leading-6 text-[#5E6E76]">
          Нэвтэрсний дараа anonymous зовиур өөрийн профайлд холбогдоно. Энд гэр бүлийн профайл нэмээд тус бүрээр зовиур оруулж болно.
        </p>
        <div className="grid gap-2">
          {patients.map((patient) => (
            <div key={patient.id} className="rounded-sm border border-[#E3E6E5] p-3">
              <p className="font-black">{patient.name}</p>
              <p className="text-sm text-[#5E6E76]">{patient.relation}</p>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-[1fr_auto] gap-2">
          <input
            className="rounded-sm border border-[#D2D8D6] p-3"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Профайлын нэр"
          />
          <Button onClick={addMother} tone="blue">Нэмэх</Button>
        </div>
      </Card>
      <LinkButton href="/intake/who">Шинэ зовиур оруулах</LinkButton>
    </div>
  );
}
