'use client';

import { useEffect, useState } from 'react';
import { Button } from '../../../components/Button';
import { Card } from '../../../components/Card';
import { api } from '../../../lib/api';

export default function LoginPage() {
  const [phone, setPhone] = useState('+976');
  const [sent, setSent] = useState(false);
  const [retryAt, setRetryAt] = useState<number | null>(null);
  const [, tick] = useState(0);
  const remaining = retryAt ? Math.max(0, Math.ceil((retryAt - Date.now()) / 1000)) : 0;

  useEffect(() => {
    if (!retryAt) return;
    const id = window.setInterval(() => tick((value) => value + 1), 1000);
    return () => window.clearInterval(id);
  }, [retryAt]);

  const send = async () => {
    await api.auth.requestOtp(phone);
    sessionStorage.setItem('hospital.loginPhone', phone);
    setSent(true);
    setRetryAt(Date.now() + 60_000);
  };

  return (
    <div className="space-y-4 p-5">
      <h1 className="text-2xl font-black text-[#22323A]">Нэвтрэх</h1>
      <Card className="space-y-3">
        <input className="w-full rounded-sm border border-[#D2D8D6] p-3" value={phone} onChange={(event) => setPhone(event.target.value)} />
        <Button onClick={send} className={remaining > 0 ? 'opacity-50' : ''} disabled={remaining > 0}>
          {remaining > 0 ? `${remaining} сек дараа дахин авах` : 'OTP код авах'}
        </Button>
        {sent ? <a className="block font-black text-[#12A67F]" href="/verify">Код оруулах</a> : null}
      </Card>
    </div>
  );
}
