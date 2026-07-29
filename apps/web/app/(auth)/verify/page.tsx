'use client';

import { useState } from 'react';
import { Button } from '../../../components/Button';
import { Card } from '../../../components/Card';
import { api } from '../../../lib/api';
import { getAnonymousSessionId, setAuthenticatedSession } from '../../../lib/session';

export default function VerifyPage() {
  const [code, setCode] = useState('');

  const verify = async () => {
    const phone = sessionStorage.getItem('hospital.loginPhone') ?? '';
    const result = await api.auth.verifyOtp(phone, code, getAnonymousSessionId());
    setAuthenticatedSession({
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
    });
    location.href = '/profiles';
  };

  return (
    <div className="space-y-4 p-5">
      <h1 className="text-2xl font-black text-[#22323A]">4 оронтой код</h1>
      <Card className="space-y-3">
        <input className="w-full rounded-sm border border-[#D2D8D6] p-3 text-center text-2xl font-black" maxLength={4} value={code} onChange={(event) => setCode(event.target.value)} />
        <Button onClick={verify}>Нэвтрэх</Button>
      </Card>
    </div>
  );
}
